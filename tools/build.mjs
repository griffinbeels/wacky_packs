import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
import {statSync} from 'node:fs'
import {join} from 'node:path'
import './photos/check.mjs'
import {assemble,readCollection,writeCatalogue} from './catalogue.mjs'

const root=fileURLToPath(new URL('..',import.meta.url))
const site=join(root,'site')
const {data,references}=assemble(readCollection(root))
for(const {file} of Object.values(data.previews)){
  if(!statSync(join(site,file)).size)throw Error('Empty puzzle preview '+file)
}
const images=data.pages.flatMap(page=>page.photos).filter(Boolean)
await build({entryPoints:[join(root,'src/app.js')],bundle:true,minify:true,legalComments:'none',
  outfile:join(site,'binder.js'),target:['chrome65','safari15','firefox67'],format:'iife'})
writeCatalogue(site,{data,references})
const count=data.cards.reduce((n,c)=>n+c.copies.length,0)
console.log(data.pages.length+' pages, '+images.length+' photos, '+count+' physical cards, '+data.cards.length+' catalogue entries.')
console.log('Browser code '+Math.round(statSync(join(site,'binder.js')).size/1024)+' KiB. Sales load only when requested.')
