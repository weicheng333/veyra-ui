import { parseDesign,parsePng } from '../assets/formats.mjs'
import { RightsError } from '../sources/registry.mjs'

export const nodeLocator = id => 'node:' + encodeURIComponent(id)
const pixel = (x,y,width,height) => `pixel:${x},${y},${width},${height}`
const observed = (kind,value,locator) => ({kind,value,origin:'observed',locator,author:'reference-engine'})

export function imageFindings(bytes) {
  const {width,height,channels,pixels}=parsePng(bytes)
  const viewport={width,height}
  const findings=[
    observed('viewport',viewport,pixel(0,0,width,height)),
    observed('image-boundary',{x:0,y:0,width,height},pixel(0,0,width,height)),
  ]
  // Report only bands whose rows each contain exactly one identical pixel value.
  let start=0, previous=null
  const stride=width*channels
  for(let y=0;y<=height;y++) {
    let color=null
    if(y<height) {
      const row=pixels.subarray(y*stride,(y+1)*stride)
      const first=row.subarray(0,channels)
      let uniform=true
      for(let i=channels;i<row.length;i++) if(row[i]!==first[i%channels]) {uniform=false;break}
      if(uniform) color=first.toString('hex')
    }
    if(color!==previous) {
      if(previous!==null && y-start>=3 && findings.length<34) {
        const bounds={x:0,y:start,width,height:y-start}
        findings.push(observed('uniform-pixel-band',{bounds,color:previous},pixel(0,start,width,y-start)))
      }
      start=y;previous=color
    }
  }
  return {
    viewport,findings,
    limitations:['Single supplied viewport. Other breakpoints and responsive behavior are unverified.',
      'Pixel extraction does not confirm text, component meaning or interaction behavior.'],
  }
}

export function designFindings(bytes) {
  const data=parseDesign(bytes)
  const findings=[observed('source-version',data.version,'document')]
  const nodeIds=new Set(data.nodes.map(node=>node.id))
  if(data.viewport) findings.push(observed('viewport',{width:data.viewport.width,height:data.viewport.height},'document'))
  for(const [order,node] of data.nodes.entries()) {
    const locator=nodeLocator(node.id)
    const value={id:node.id,type:node.type,order}
    if(node.parentId!==undefined) value.parentId=node.parentId
    if(typeof node.name==='string') value.name=node.name
    if(node.bounds) value.bounds={x:node.bounds.x,y:node.bounds.y,width:node.bounds.width,height:node.bounds.height}
    if(typeof node.componentId==='string') value.componentId=node.componentId
    for(const field of ['layout','constraints']) {
      if(node[field] && typeof node[field]==='object') {
        value[field]=Object.fromEntries(Object.entries(node[field]).filter(([,item])=>
          ['string','number','boolean'].includes(typeof item)))
      }
    }
    findings.push(observed('node',value,locator))
    if(typeof node.text==='string' && node.text) findings.push(observed('text',node.text,locator))
    const links=Array.isArray(node.interactions)?node.interactions.filter(link=>link &&
      typeof link.trigger==='string' && nodeIds.has(link.targetId)).slice(0,32):[]
    for(const link of links) findings.push(observed('prototype-link',{trigger:link.trigger,targetId:link.targetId},locator))
  }
  return {viewport:data.viewport && {width:data.viewport.width,height:data.viewport.height},findings,
    limitations:['Only the supplied node fields and local prototype edges are observed. Other viewports and interactions are unverified.']}
}

export function mapHostFindings(hostFindings,evidence,hostId) {
  if(hostFindings.length>100) throw new RightsError('limit_exceeded','Too many host findings')
  const validNodes=new Set(evidence.findings.map(item=>item.locator))
  return hostFindings.map(finding=>{
    const match=finding.locator.match(/^pixel:(\d+),(\d+),(\d+),(\d+)$/)
    const [x,y,w,h]=match ? match.slice(1).map(Number) : []
    const inBounds=evidence.viewport && match && w>0 && h>0 &&
      x+w<=evidence.viewport.width && y+h<=evidence.viewport.height
    if(!inBounds && !validNodes.has(finding.locator)) {
      throw new RightsError('validation_failed','Finding locator does not match the authorized evidence')
    }
    // Host propositions are not independently verified by deterministic extraction.
    return {...finding,origin:'inferred',author:'host:'+hostId}
  })
}
