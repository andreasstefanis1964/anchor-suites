import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {render} from './worker.mjs'
createServer((req,res)=>{
 if(req.url==="/logo.webp"||/^\/photos\/[0-7]\.webp$/.test(req.url)){
  res.setHeader('content-type','image/webp')
  return res.end(readFileSync('.'+req.url))
 }
 res.setHeader('content-type','text/html;charset=utf-8')
 res.end(render({},req.url.startsWith('/en')))
}).listen(4188,'127.0.0.1')
