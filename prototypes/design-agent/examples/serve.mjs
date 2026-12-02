import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
const root=new URL('../../../',import.meta.url)
const prefix='/prototypes/design-agent/examples/'
const paths=new Map([
  ['/',[prefix+'music/index.html','text/html']],
  ...['music','finance'].flatMap(name=>[
    [prefix+name+'/',[prefix+name+'/index.html','text/html']],
    [prefix+name+'/index.html',[prefix+name+'/index.html','text/html']],
    [prefix+name+'/main.mjs',[prefix+name+'/main.mjs','text/javascript']],
  ]),
  [prefix+'music/music.css',[prefix+'music/music.css','text/css']],
  [prefix+'preview.css',[prefix+'preview.css','text/css']],
  ['/packages/theme-flat-glass/css/index.css',['/packages/theme-flat-glass/css/index.css','text/css']],
  ['/packages/theme-flat-glass/css/@veyra-ui/core/css',['/packages/core/css/index.css','text/css']],
])
const port=Number(process.argv[2]??5193)
createServer(async (request,response)=>{
  const path=new URL(request.url,'http://127.0.0.1').pathname
  if(path==='/') {
    response.writeHead(302,{Location:prefix+'music/'}).end()
    return
  }
  const target=paths.get(path)
  if(request.method!=='GET'||!target) {response.writeHead(404).end();return}
  try {
    const [file,type]=target
    const contents=await readFile(new URL(file.slice(1),root))
    response.writeHead(200,{'content-type':type+'; charset=utf-8'}).end(contents)
  } catch {response.writeHead(500).end()}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+prefix+'music/'))
