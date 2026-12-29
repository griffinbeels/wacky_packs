import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {writeFileSync,statSync} from 'node:fs'
import {join} from 'node:path'
import './photos/check.mjs'
import {assemble,readCollection} from './catalogue.mjs'

const root=fileURLToPath(new URL('..',import.meta.url))
const site=join(root,'site')
const {data,references}=assemble(readCollection(root))
const images=data.pages.flatMap(page=>page.photos).filter(Boolean)
await build({entryPoints:[join(root,'src/app.js')],bundle:true,minify:true,legalComments:'none',
  outfile:join(site,'binder.js'),target:['chrome65','safari15','firefox67'],format:'iife'})
// Plain scripts also let someone open a downloaded copy without a local server.
for(const [file,global,content] of [['catalogue','WACKY_DATA',data],['evidence','WACKY_SALES',references]]){
  const code='window.'+global+'='+JSON.stringify(content).replaceAll('<','\\u003c')+';\n'
  writeFileSync(join(site,file+'.js'),code)
}
const count=data.cards.reduce((n,c)=>n+c.copies.length,0)
console.log(data.pages.length+' pages, '+images.length+' photos, '+count+' physical cards, '+data.cards.length+' catalogue entries.')
console.log('Browser code '+Math.round(statSync(join(site,'binder.js')).size/1024)+' KiB. Sales load only when requested.')
