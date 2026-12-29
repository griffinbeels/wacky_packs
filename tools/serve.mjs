import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname,resolve,sep} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'

const root = fileURLToPath(new URL('../site/',import.meta.url))
const types = {'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json',
  '.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.ttf':'font/ttf','.woff2':'font/woff2'}
export function preview(port=0, prefix='/') {
  const server=createServer(async(req,res)=>{
    try {
      const url=new URL(req.url,'http://localhost')
      if(!url.pathname.startsWith(prefix)) throw Error()
      const file=resolve(root,decodeURIComponent(url.pathname.slice(prefix.length)) || 'index.html')
      if(!file.startsWith(resolve(root)+sep)||!types[extname(file)]) throw Error()
      const bytes=await readFile(file)
      res.writeHead(200,{'content-type':types[extname(file)],'cache-control':'no-cache'})
      res.end(bytes)
    } catch {
      res.writeHead(404).end('Page not found')
    }
  })
  return new Promise((ok,fail)=>{
    server.once('error',fail)
    server.listen(port,'127.0.0.1',()=>ok({server,url:'http://127.0.0.1:'+server.address().port+prefix}))
  })
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const {url}=await preview(Number(process.env.PORT||4917))
  console.log('Wacky Packages is ready at '+url)
}
