import { createHash,randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { validateOperationInput,validateOperationOutput,validateContract } from '../contracts.mjs'
import { RightsError,transaction } from '../sources/registry.mjs'
import { maxBytes } from '../assets/formats.mjs'
import { designFindings,imageFindings,mapHostFindings } from './findings.mjs'
import { canonicalJson } from '../jobs/storage.mjs'

const schema=readFileSync(new URL('../../storage/041-analysis.sql',import.meta.url),'utf8')
const ids=scope=>[scope.workspaceId,scope.projectId]
const hash=text=>createHash('sha256').update(text).digest('hex')
const body=row=>JSON.parse(String(row.body))
const missing=()=>new RightsError('not_found','Analysis is unavailable in the current project')

export function createAnalysisService(db,{projects,references,assets,loadDesignStructure}) {
  db.exec(schema)
  const latest=db.prepare(`SELECT * FROM e41_analyses WHERE workspace_id=? AND project_id=?
    AND item_id=? AND item_revision=? AND mode=? ORDER BY revision DESC LIMIT 1`)
  const get=db.prepare('SELECT * FROM e41_analyses WHERE workspace_id=? AND project_id=? AND analysis_id=? AND revision=?')
  const head=db.prepare('SELECT max(revision) AS revision FROM e41_analyses WHERE workspace_id=? AND project_id=? AND analysis_id=?')
  const insert=db.prepare('INSERT INTO e41_analyses VALUES (?,?,?,?,?,?,?,?,?)')
  const bound=db.prepare('SELECT * FROM e41_receipt_bindings WHERE token_hash=?')
  const bind=db.prepare('INSERT INTO e41_receipt_bindings VALUES (?,?,?,?,?)')
  const receipt=db.prepare('SELECT * FROM e41_operation_receipts WHERE workspace_id=? AND project_id=? AND owner_id=? AND key=?')
  const saveReceipt=db.prepare('INSERT INTO e41_operation_receipts VALUES (?,?,?,?,?,?,?)')

  function access(scope,itemRef,mode) {
    const use=references.assertUseInTransaction(scope,itemRef,'inspect')
    if(mode==='visual') references.assertUseInTransaction(scope,itemRef,'sendToHost')
    return use
  }

  function readInTransaction(scope,id,revision) {
    const row=get.get(...ids(scope),id,revision)
    if(!row) throw missing()
    const analysis=body(row)
    if(analysis.status==='stale') throw new RightsError('stale_resource','Analysis evidence is stale')
    const {item}=access(scope,analysis.item,String(row.mode))
    if(item.assetRef) assets.readForAnalysisInTransaction(scope,item.assetRef,item.assetRevision)
    return {row,analysis}
  }

  return {
    readInTransaction(scope,ref) {
      return readInTransaction(scope,ref.id,ref.revision).analysis
    },
    async extract(scope,input,{idempotencyKey=undefined}={}) {
      try { validateOperationInput('reference_extract',input) }
      catch {throw new RightsError('invalid_input','Extraction input does not match approved contract')}
      if(idempotencyKey!==undefined && (typeof idempotencyKey!=='string'||!idempotencyKey)) throw new RightsError('invalid_input','Invalid analysis idempotency key')
      const fingerprint=hash(canonicalJson(input,scope.requestId))
      const key=[...ids(scope),scope.ownerId,idempotencyKey]
      const preflight=transaction(db,()=>{
        projects.assertProjectAccess(scope,{write:true})
        return access(scope,input.item,input.mode)
      },false)
      let structured
      if(input.mode==='structure' && !preflight.item.assetRef && typeof loadDesignStructure==='function') {
        try { structured=await loadDesignStructure(Object.freeze({...scope}),preflight.item,preflight.target) }
        catch (error) {
          if (!['not_found','source_unavailable'].includes(error.code)) throw error
        }
      }

      return transaction(db,()=>{
        projects.assertProjectAccess(scope,{write:true})
        const live=access(scope,input.item,input.mode)
        const {item}=live
        if(live.authorizationRevision!==preflight.authorizationRevision) throw new RightsError('stale_resource','Evidence authorization changed during extraction')

        let evidence,method
        if(item.assetRef) {
          const {asset,bytes}=assets.readForAnalysisInTransaction(scope,item.assetRef,item.assetRevision)
          if(asset.digest!==item.digest) throw new RightsError('stale_resource','Reference does not match the Asset digest')
          if(input.mode==='visual' || input.deliveryReceipt) {
            assets.verifyReceiptInTransaction(scope,input.deliveryReceipt,asset.id,asset.revision)
            const token=hash(input.deliveryReceipt)
            const claim=bound.get(token)
            if(claim && (claim.workspace_id!==scope.workspaceId || claim.project_id!==scope.projectId ||
                claim.item_id!==item.id || claim.item_revision!==item.revision)) {
              throw new RightsError('validation_failed','Receipt is already bound to another reference revision')
            }
            if(!claim) bind.run(token,...ids(scope),item.id,item.revision)
          }
          evidence=asset.kind==='image'?imageFindings(bytes):designFindings(bytes)
          if(asset.kind==='image' && input.hostFindings?.length && !input.deliveryReceipt) {
            throw new RightsError('validation_failed','Image proposals require a delivery receipt')
          }
          method=asset.kind==='image'?'png-observation-v1':'ordered-design-nodes-v1'
        } else if(input.mode==='visual' || input.deliveryReceipt) {
          throw new RightsError('validation_failed','Visual extraction requires a bound Asset and matching receipt')
        } else if(structured) {
          if(!item.sourceRevision || structured.version!==item.sourceRevision) throw new RightsError('stale_resource','Structured source revision does not match the reference')
          const bytes=Buffer.from(JSON.stringify(structured))
          if(bytes.length>maxBytes) throw new RightsError('limit_exceeded','Structured evidence byte limit exceeded')
          evidence=designFindings(bytes)
          method='authorized-source-nodes-v1'
        } else {
          method='metadata-only'
          evidence={findings:[],limitations:['No authorized image bytes or structured nodes were available. Layout and interaction were not observed.']}
        }

        if(input.hostFindings?.length) {
          evidence.findings.push(...mapHostFindings(input.hostFindings,evidence,scope.hostId))
          evidence.limitations.push('Host proposals are inferred. Engine observations are tied to authorized byte evidence.')
          method+='-with-host-proposals'
        }

        const saved=idempotencyKey===undefined?undefined:receipt.get(...key)
        if(saved) {
          if(saved.fingerprint!==fingerprint) throw new RightsError('conflict','Analysis idempotency key changed')
          return validateOperationOutput('reference_extract',readInTransaction(scope,String(saved.analysis_id),Number(saved.revision)).analysis)
        }
        const prior=latest.get(...ids(scope),item.id,item.revision,input.mode)
        const previous=prior && body(prior)
        const contentHash=hash(canonicalJson({fingerprint,method,findings:evidence.findings,
          viewport:evidence.viewport??null,limitations:evidence.limitations},scope.requestId))
        let analysis
        if(prior && prior.fingerprint===contentHash && previous.status!=='stale') analysis=previous
        else {
          analysis=validateOperationOutput('reference_extract',{
            id:previous?.id??randomUUID(),revision:(previous?.revision??0)+1,status:'draft',
            item:input.item,method,findings:evidence.findings,limitations:evidence.limitations,
            ...(evidence.viewport?{viewport:evidence.viewport}:{}),
            ...(input.deliveryReceipt?{deliveryReceipt:input.deliveryReceipt}:{}),
          })
          insert.run(...ids(scope),analysis.id,item.id,item.revision,input.mode,analysis.revision,contentHash,JSON.stringify(analysis))
        }
        if(idempotencyKey!==undefined) saveReceipt.run(...key,fingerprint,analysis.id,analysis.revision)
        return analysis
      })
    },
    read(scope,ref) {
      validateContract('Ref',ref)
      return transaction(db,()=>readInTransaction(scope,ref.id,ref.revision).analysis,false)
    },
    review(scope,ref) {
      validateContract('Ref',ref)
      return transaction(db,()=>{
        projects.assertProjectAccess(scope,{write:true})
        const {row,analysis}=readInTransaction(scope,ref.id,ref.revision)
        if(head.get(...ids(scope),ref.id).revision!==ref.revision || analysis.status!=='draft') {
          throw new RightsError('conflict','Only the current draft can be reviewed')
        }
        const reviewed=validateContract('ReferenceAnalysis',{...analysis,status:'reviewed',revision:analysis.revision+1})
        insert.run(...ids(scope),reviewed.id,analysis.item.id,analysis.item.revision,row.mode,reviewed.revision,row.fingerprint,JSON.stringify(reviewed))
        return reviewed
      })
    },
    compareViewports(scope,first,second) {
      validateContract('Ref',first);validateContract('Ref',second)
      return transaction(db,()=>{
        const a=readInTransaction(scope,first.id,first.revision).analysis
        const b=readInTransaction(scope,second.id,second.revision).analysis
        if(!a.viewport || !b.viewport) throw new RightsError('validation_failed','Both analyses require observed viewports')
        const aItem=references.assertUseInTransaction(scope,a.item,'inspect').item
        const bItem=references.assertUseInTransaction(scope,b.item,'inspect').item
        const sameTree=aItem.sourceId===bItem.sourceId && aItem.externalId && aItem.externalId===bItem.externalId &&
          aItem.sourceRevision && aItem.sourceRevision===bItem.sourceRevision
        const secondNodes=new Set(b.findings.filter(f=>f.kind==='node').map(f=>f.locator))
        const matches=sameTree?a.findings.filter(f=>f.kind==='node' && secondNodes.has(f.locator)).map(f=>f.locator):[]
        return {first:{ref:first,viewport:a.viewport},second:{ref:second,viewport:b.viewport},matches,
          limitations:['Matching source nodes can be located in both observations. Responsive rules and breakpoint thresholds are unverified.']}
      },false)
    },
  }
}
