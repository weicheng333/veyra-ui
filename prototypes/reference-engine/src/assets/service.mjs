import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { validateOperationInput, validateOperationOutput } from '../contracts.mjs'
import { RightsError, transaction } from '../sources/registry.mjs'
import { decodeUpload, maxBytes, verifyFile } from './formats.mjs'

const schema = readFileSync(new URL('../../storage/040-assets.sql',import.meta.url),'utf8')
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
const uriPrefix = 'urn:veyrui:delivery:'
const host = scope => {
  if (!scope.hostId) throw new RightsError('unauthenticated','A trusted local host is required')
  return scope.hostId
}
const ids = scope => [scope.workspaceId,scope.projectId]
const actionError = () => new RightsError('asset_unavailable','Asset bytes are unavailable')

export function createAssetService(db,{ projects,rights,fetchAsset,now=Date.now }) {
  db.exec(schema)
  const temporary = new Map()
  const lookup = db.prepare('SELECT * FROM e40_assets WHERE workspace_id=? AND project_id=? AND asset_id=?')
  const insert = db.prepare('INSERT INTO e40_assets VALUES (?,?,?,?,?,?,?,?,?)')
  const receipt = db.prepare('SELECT * FROM e40_asset_receipts WHERE workspace_id=? AND project_id=? AND owner_id=? AND key=?')
  const saveReceipt = db.prepare('INSERT INTO e40_asset_receipts VALUES (?,?,?,?,?,?)')
  const issue = db.prepare('INSERT INTO e40_deliveries VALUES (?,?,?,?,?,?,?,?,?,?,?,0)')
  const delivery = db.prepare('SELECT * FROM e40_deliveries WHERE token_hash=? AND workspace_id=? AND project_id=? AND owner_id=? AND host_id=? AND kind=?')
  const redeem = db.prepare('UPDATE e40_deliveries SET used=1 WHERE token_hash=? AND used=0')
  const update = db.prepare('UPDATE e40_assets SET body=?, bytes=? WHERE workspace_id=? AND project_id=? AND asset_id=?')
  const removeTickets = db.prepare('DELETE FROM e40_deliveries WHERE workspace_id=? AND project_id=? AND asset_id=?')
  const list = db.prepare('SELECT * FROM e40_assets WHERE workspace_id=? AND (? IS NULL OR project_id=?)')
  const expire = db.prepare('DELETE FROM e40_deliveries WHERE expires<=?')

  function tempKey(scope,id) { return JSON.stringify([...ids(scope),id]) }
  function trimTemporary() {
    for(const [key,entry] of temporary) if (entry.until<=now()) temporary.delete(key)
  }
  const temporarySweep=setInterval(trimTemporary,10_000)
  temporarySweep.unref()
  function rowFor(scope,id) {
    const row = lookup.get(...ids(scope),id)
    if(!row) throw new RightsError('not_found','Asset not found in this project')
    return row
  }
  const body = row => JSON.parse(String(row.body))
  const targetOf = row => JSON.parse(String(row.target))
  function authorize(scope,id,revision,action) {
    projects.assertProjectAccess(scope)
    const row=rowFor(scope,id), asset=body(row)
    if(revision!==undefined && asset.revision!==revision) throw new RightsError('stale_resource','Asset revision changed')
    if(asset.status==='revoked') throw new RightsError('revoked','Asset was revoked')
    if(asset.status!=='ready') throw actionError()
    rights.assertUseInTransaction(scope,targetOf(row),action,Number(row.decision_revision))
    return { row,asset }
  }
  function readable(scope,row,asset) {
    trimTemporary()
    const cached = row.bytes && Buffer.from(row.bytes)
    if(cached) rights.assertUseInTransaction(scope,targetOf(row),'cache',Number(row.decision_revision))
    const bytes=cached || temporary.get(tempKey(scope,asset.id))?.bytes
    if(!bytes || digest(bytes)!==asset.digest) throw actionError()
    return bytes
  }
  function status(scope,row,value) {
    const asset=body(row)
    if(asset.status===value || asset.status==='deleted') return asset
    const next={...asset,status:value}
    update.run(JSON.stringify(next),null,...ids(scope),asset.id)
    removeTickets.run(...ids(scope),asset.id)
    return next
  }
  function clearTemporary(workspaceId,projectId,assetId = undefined) {
    for(const key of temporary.keys()) {
      const [workspace,project,id]=JSON.parse(key)
      if(workspace===workspaceId && (!projectId || project===projectId) && (!assetId || id===assetId)) {
        temporary.delete(key)
      }
    }
  }
  async function importAsset(scope,{origin,rightsEvidence},key) {
    if(origin.upload?.length>Math.ceil(maxBytes/3)*4) throw new RightsError('limit_exceeded','Asset byte limit exceeded')
    const requestDigest=digest(JSON.stringify([origin.sourceId,Object.hasOwn(origin,'upload'),origin.upload?digest(origin.upload):origin.externalId,
      origin.declaredMime ?? origin.sourceRevision,rightsEvidence.kind,rightsEvidence.evidenceRef,
      [...rightsEvidence.declaredUses].sort(),rightsEvidence.statement]))
    if(key!==undefined && (typeof key!=='string'||!key)) throw new RightsError('invalid_input','Invalid idempotency key')
    const boundKey=[...ids(scope),scope.ownerId,key]
    function replay() {
      if(key===undefined) return undefined
      const saved=receipt.get(...boundKey)
      if(!saved) return undefined
      if(saved.request_digest!==requestDigest) throw new RightsError('conflict','Asset idempotency key changed')
      const {row,asset}=authorize(scope,String(saved.asset_id),1,'inspect')
      readable(scope,row,asset)
      return asset
    }
    const previous=transaction(db,()=>{projects.assertProjectAccess(scope,{write:true});return replay()},false)
    if(previous) return previous

    const id=randomUUID()
    const target={sourceId:origin.sourceId,assetRef:id,assetRevision:1}
    const upload=Object.hasOwn(origin,'upload')
    const sourceAccess=rights.registry.authorizeImport(scope,{origin,rightsEvidence})
    if(!upload) {
      if(!origin.sourceRevision) throw new RightsError('invalid_input','External import requires a pinned revision')
      Object.assign(target,{externalId:origin.externalId,sourceRevision:origin.sourceRevision})
    }
    function grant() {
      const allowed=rights.previewAssetGrantInTransaction(scope,target,rightsEvidence)
      if(!allowed.actions.includes('inspect')) throw new RightsError('forbidden','Asset inspection is required before import')
      return allowed
    }
    transaction(db,grant,false)

    let bytes,mime
    if(upload) {
      bytes=decodeUpload(origin.upload);mime=origin.declaredMime
    } else {
      if(typeof fetchAsset!=='function') throw new RightsError('source_unavailable','No trusted file connector is configured')
      const supplied=await fetchAsset(Object.freeze({...scope}),Object.freeze({...origin}),{
        source:sourceAccess.source,limit:maxBytes,
      })
      if(!supplied || !Buffer.isBuffer(supplied.bytes) || supplied.sourceRevision!==origin.sourceRevision) {
        throw new RightsError('stale_resource','Connector did not return the requested immutable revision')
      }
      if(supplied.bytes.length>maxBytes) throw new RightsError('limit_exceeded','Asset byte limit exceeded')
      bytes=Buffer.from(supplied.bytes);mime=supplied.mime
    }
    const kind=verifyFile(bytes,mime)
    let transient = false
    const saved = transaction(db,()=>{
      projects.assertProjectAccess(scope,{write:true})
      const again=replay()
      if(again) return again
      const live=grant()
      const keep=live.actions.includes('cache')
      if(!keep) {
        transient = true
        trimTemporary()
        if(temporary.size>=16) throw new RightsError('limit_exceeded','Temporary asset retention limit reached')
      }
      const {decision,revision:decisionRevision}=rights.recordDecisionInTransaction(scope,target,rightsEvidence,0)
      if(!decision.rights.actions.includes('inspect') || (keep && !decision.rights.actions.includes('cache'))) {
        throw new RightsError('forbidden','Asset authorization changed during import')
      }
      const asset=validateOperationOutput('asset_import',{
        id,revision:1,status:'ready',projectId:scope.projectId,kind,sourceId:origin.sourceId,
        mime,sizeBytes:bytes.length,digest:digest(bytes),decision,createdAt:new Date(now()).toISOString(),
      })
      insert.run(...ids(scope),id,asset.revision,asset.sourceId,JSON.stringify({...asset,status:'pending'}),
        JSON.stringify(target),decisionRevision,keep?bytes:null)
      update.run(JSON.stringify(asset),keep?bytes:null,...ids(scope),id)
      if(key!==undefined) saveReceipt.run(...boundKey,requestDigest,id)
      return asset
    })
    if(transient) temporary.set(tempKey(scope,id),{bytes,until:now()+300_000})
    return saved
  }

  function issueFor(scope,asset,kind) {
    expire.run(now())
    const token=randomBytes(32).toString('base64url')
    const expires=now()+(kind==='ticket'?60_000:300_000)
    issue.run(digest(token),...ids(scope),scope.ownerId,host(scope),asset.id,asset.revision,asset.digest,asset.mime,kind,expires)
    return {token,expires}
  }
  function resolveDelivery(scope,token,kind) {
    const row=delivery.get(digest(token),...ids(scope),scope.ownerId,host(scope),kind)
    if(!row || row.used || Number(row.expires)<=now()) throw actionError()
    const found=authorize(scope,String(row.asset_id),Number(row.revision),'sendToHost')
    if(row.digest!==found.asset.digest || row.mime!==found.asset.mime) throw actionError()
    return found
  }
  function inline(scope,asset,bytes) {
    return {asset:{id:asset.id,revision:asset.revision},mime:asset.mime,digest:asset.digest,
      data:bytes.toString('base64'),receipt:issueFor(scope,asset,'receipt').token}
  }

  return {
    execute(operation,input,scope,{idempotencyKey=undefined}={}) {
      try { validateOperationInput(operation,input) }
      catch { throw new RightsError('invalid_input','Asset input does not match approved contract') }
      if(operation==='asset_import') return importAsset(scope,input,idempotencyKey)
      return transaction(db,()=>{
        if(operation==='asset_inspect') return validateOperationOutput(operation,authorize(scope,input.assetRef,undefined,'inspect').asset)
        if(operation==='asset_get') {
          const {row,asset}=authorize(scope,input.assetRef,input.revision,'sendToHost')
          const bytes=readable(scope,row,asset)
          for(const accepted of input.accepted) {
            if(accepted==='inline' && asset.kind==='image') return validateOperationOutput(operation,{mode:'inline',...inline(scope,asset,bytes)})
            if(accepted==='resource') {
              const ticket=issueFor(scope,asset,'ticket')
              return validateOperationOutput(operation,{mode:'resource',asset:{id:asset.id,revision:asset.revision},
                mime:asset.mime,digest:asset.digest,uri:uriPrefix+ticket.token,expiresAt:new Date(ticket.expires).toISOString()})
            }
          }
          throw new RightsError('delivery_unsupported','No requested delivery mode supports this asset')
        }
        if(operation==='asset_redeem') {
          const token=input.ticket.startsWith(uriPrefix)?input.ticket.slice(uriPrefix.length):input.ticket
          const {row,asset}=resolveDelivery(scope,token,'ticket')
          const bytes=readable(scope,row,asset)
          if(redeem.run(digest(token)).changes!==1) throw actionError()
          return validateOperationOutput(operation,inline(scope,asset,bytes))
        }
        throw new RightsError('invalid_input','Unknown asset operation')
      },operation!=='asset_inspect')
    },
    readForAnalysisInTransaction(scope,id,revision) {
      const {row,asset}=authorize(scope,id,revision,'inspect')
      return {asset,bytes:readable(scope,row,asset),target:targetOf(row)}
    },
    verifyReceiptInTransaction(scope,token,id,revision) {
      const {asset}=resolveDelivery(scope,token,'receipt')
      if(asset.id!==id || asset.revision!==revision) throw actionError()
      return asset
    },
    resolveBindingInTransaction(scope,id) {
      const row=lookup.get(...ids(scope),id)
      if(!row) return undefined
      const asset=body(row)
      return {asset,target:targetOf(row),assetDecisionRevision:Number(row.decision_revision)}
    },
    assertUseInTransaction(scope,locator,action) {
      if(!lookup.get(...ids(scope),locator.assetRef)) return undefined
      const {asset}=authorize(scope,locator.assetRef,locator.assetRevision,action)
      return asset.sourceId===locator.sourceId
    },
    transition(scope,id,value) {
      const asset=transaction(db,()=>{
        projects.assertProjectAccess(scope,{write:true})
        const row=rowFor(scope,id)
        const current=body(row).status
        const allowed={pending:['failed','deleted'],ready:['stale','revoked','deleted'],
          failed:['deleted'],stale:['revoked','deleted'],revoked:['deleted'],deleted:[]}
        if(value!==current && !allowed[current]?.includes(value)) throw new RightsError('conflict','Invalid asset status transition')
        if(value==='deleted') {
          const linked=db.prepare(`SELECT 1 FROM e24_items i JOIN e24_bindings b
          ON i.workspace_id=b.workspace_id AND i.item_id=b.item_id AND i.revision=b.item_revision
          WHERE i.workspace_id=? AND b.project_id=? AND json_extract(i.body,'$.assetRef')=?
          AND json_extract(b.body,'$.status')='active'`).get(...ids(scope),id)
          if(linked) throw new RightsError('conflict','Asset still has an active reference')
        }
        return status(scope,row,value)
      })
      if(asset.status!=='ready') clearTemporary(scope.workspaceId,scope.projectId,id)
      return asset
    },
    clearTemporary,
    purgeInTransaction(workspaceId,projectId=null) {
      let count=0
      for(const row of list.all(workspaceId,projectId,projectId)) {
        if(body(row).status==='deleted') continue
        status({workspaceId,projectId:String(row.project_id)},row,'deleted')
        count++
      }
      return count
    },
    close(){clearInterval(temporarySweep);temporary.clear()},
  }
}
