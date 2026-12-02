import { inflateSync } from 'node:zlib'
import { RightsError } from '../sources/registry.mjs'

export const maxBytes = 4 * 1024 * 1024
const signature = Buffer.from('89504e470d0a1a0a','hex')
const invalid = message => { throw new RightsError('unsupported_format',message) }
const crcTable = Array.from({length:256},(_,i)=>{
  for(let j=0;j<8;j++) i=(i>>>1)^((i&1)?0xedb88320:0)
  return i>>>0
})
function crc(bytes) {
  let sum=0xffffffff
  for(const byte of bytes) sum=(sum>>>8)^crcTable[(sum^byte)&255]
  return (sum^0xffffffff)>>>0
}
function paeth(a,b,c) {
  const p=a+b-c
  const pa=Math.abs(p-a), pb=Math.abs(p-b), pc=Math.abs(p-c)
  return pa<=pb&&pa<=pc?a:pb<=pc?b:c
}

export function parsePng(bytes) {
  if (!bytes.subarray(0,8).equals(signature)) invalid('Expected a PNG signature')
  let width=0,height=0,channels=0,offset=8,ended=false
  const data=[]
  while(offset+12<=bytes.length) {
    const length=bytes.readUInt32BE(offset)
    const end=offset+12+length
    if(end>bytes.length) invalid('Truncated PNG')
    const type=bytes.toString('ascii',offset+4,offset+8)
    const chunk=bytes.subarray(offset+8,end-4)
    if(crc(bytes.subarray(offset+4,end-4))!==bytes.readUInt32BE(end-4)) invalid('Invalid PNG checksum')
    if(offset===8 && type!=='IHDR') invalid('Missing PNG header')
    if(type==='IHDR') {
      if(offset!==8 || length!==13) invalid('Invalid PNG header')
      width=chunk.readUInt32BE(0);height=chunk.readUInt32BE(4)
      if (!width || !height) invalid('Empty PNG image')
      if(width>4096 || height>4096 || width*height>8_000_000) throw new RightsError('limit_exceeded','PNG pixel limit exceeded')
      channels=({0:1,2:3,4:2,6:4})[chunk[9]]
      if(!channels || chunk[8]!==8 || chunk[10] || chunk[11] || chunk[12]) invalid('Only non-interlaced 8-bit grayscale or RGB PNG is supported')
    } else if(type==='IDAT') data.push(chunk)
    else if(type==='IEND') {
      if(length || end!==bytes.length || !data.length) invalid('Invalid PNG end')
      ended=true;break
    } else {
      const simpleChunks = {sRGB:1,gAMA:4,cHRM:32,pHYs:9}
      if(data.length || !Object.hasOwn(simpleChunks,type) || simpleChunks[type]!==length) invalid('Unsupported PNG chunk')
    }
    offset=end
  }
  if(!ended) invalid('PNG end is missing')
  const rowSize=width*channels
  const expected=(rowSize+1)*height
  const compressed=Buffer.concat(data)
  let raw
  try {
    /** @type {{ buffer: Buffer, engine: { bytesWritten: number } }} */
    const decoded=/** @type {any} */(inflateSync(compressed,{maxOutputLength:expected,info:true}))
    if(decoded.engine.bytesWritten!==compressed.length) invalid('Unexpected data after PNG compressed stream')
    raw=decoded.buffer
  }
  catch { invalid('Invalid PNG compressed data') }
  if(raw.length!==expected) invalid('PNG scanline size does not match header')
  const pixels=Buffer.alloc(rowSize*height)
  for(let row=0;row<height;row++) {
    const source=row*(rowSize+1)
    const filter=raw[source]
    if(filter>4) invalid('Invalid PNG filter')
    for(let col=0;col<rowSize;col++) {
      const dest=row*rowSize+col
      const left=col>=channels?pixels[dest-channels]:0
      const above=row?pixels[dest-rowSize]:0
      const diagonal=row&&col>=channels?pixels[dest-rowSize-channels]:0
      const delta=filter===0?0:filter===1?left:filter===2?above:filter===3?(left+above)>>>1:paeth(left,above,diagonal)
      pixels[dest]=raw[source+1+col]+delta
    }
  }
  return {width,height,channels,pixels}
}

export function parseDesign(bytes) {
  let data
  try { data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)) }
  catch { invalid('Invalid design JSON') }
  if (!data || typeof data.version!=='string' || !data.version || !Array.isArray(data.nodes) || !data.nodes.length) invalid('Expected versioned design node data')
  if(data.nodes.length>2000) throw new RightsError('limit_exceeded','Design node limit exceeded')
  const known=new Set()
  for(const node of data.nodes) {
    if(!node || typeof node.id!=='string' || !node.id || known.has(node.id) || typeof node.type!=='string' ||
        (node.parentId!==undefined&&!known.has(node.parentId))) invalid('Design nodes must have unique IDs and parents in document order')
    if(node.bounds!==undefined && (!node.bounds || !['x','y','width','height'].every(key=>Number.isFinite(node.bounds[key])) ||
       node.bounds.width<0 || node.bounds.height<0)) invalid('Invalid design node bounds')
    known.add(node.id)
  }
  if(data.viewport!==undefined && (!data.viewport || !['width','height'].every(key=>
    Number.isSafeInteger(data.viewport[key]) && data.viewport[key]>0 && data.viewport[key]<=16384))) invalid('Invalid design viewport')
  return data
}

export function verifyFile(bytes,mime) {
  if(bytes.length>maxBytes) throw new RightsError('limit_exceeded','Asset byte limit exceeded')
  if(mime==='image/png') { parsePng(bytes);return 'image' }
  if(mime==='application/json') { parseDesign(bytes);return 'design' }
  invalid('Supported formats are PNG and versioned design JSON')
}

export function decodeUpload(encoded) {
  if(encoded.length>Math.ceil(maxBytes/3)*4) throw new RightsError('limit_exceeded','Asset byte limit exceeded')
  if(encoded.length%4 || !/^[a-zA-Z0-9+/]+={0,2}$/.test(encoded)) invalid('Invalid base64 upload')
  const bytes=Buffer.from(encoded,'base64')
  if(bytes.toString('base64')!==encoded) invalid('Non-canonical base64 upload')
  return bytes
}
