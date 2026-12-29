import {strict as assert} from 'node:assert'
import test from 'node:test'
import {fileURLToPath} from 'node:url'
import {assemble,readCollection} from '../tools/catalogue.mjs'
import {indexAlbum,summarize,eligible,setCount,quantity,filterCards,makePages} from '../src/model.js'
import {makeProfile,shareURL,fromLink,backup,restore} from '../src/profile.js'

const source=readCollection(fileURLToPath(new URL('..',import.meta.url)))
const model=indexAlbum(assemble(source).data)
test('All visible locations lead to one card and all owner quantities match photo copies',()=>{
  const p=makeProfile(model.album.owner,true)
  const summary=summarize(model,p)
  const visible=Object.values(source.frames.pages).flatMap(page=>page.slots).filter(Boolean).length
  assert.equal(visible,model.byPhoto.size)
  assert.equal(visible,summary.n+model.cards.reduce((n,c)=>n+c.copies.filter(x=>x.back).length,0))
  assert.equal(makePages(model,p).length,model.pages.length)
  assert(eligible(model.album.owner,model.album))
  assert(!eligible('Jo',{aliases:['小明']}))
  assert(eligible('小明',{aliases:['小明']}))
  assert.equal(model.cards.filter(c=>c.kind==='sticker').length,Object.keys(source.stickers).length+Object.keys(source.wants).length)
})
test('New collectors begin empty, edit locally, and can share a view without edit rights',()=>{
  const p=makeProfile('Anonymous')
  const card=filterCards(model,p,{show:'stickers'})[0]
  assert.equal(summarize(model,p).n,0)
  assert(setCount(card,p,2))
  const url=shareURL('https://example.net/collection/',p)
  const view=fromLink(new URL(url).hash,model)
  assert.equal(quantity(card,view),2)
  assert(!setCount(card,view,0))
  assert.equal(quantity(card,restore(model,backup(model,p))),2)
})
test('A bonus never takes a regular sticker price just because of its series',()=>{
  const copy=structuredClone(source)
  const first=Object.values(copy.wants)[0]
  if(!first)return
  const id=Object.keys(copy.wants)[0]
  const reference={...first,series:first.series,number:'B99'}
  delete copy.market.stickers[id]
  copy.market.stickers[first.series]={usd:1,kind:'guide'}
  copy.wants.bonus=reference
  const data=assemble(copy).data
  assert.equal(data.cards.find(c=>c.id==='bonus').price,undefined)
})

test('Both sides of the first sticker and a duplicate link to two physical copies',()=>{
  const copy=structuredClone(source)
  const design='test-two-sided-sticker'
  const sheet='9000000'
  copy.frames.pages[sheet]={slots:Array(4).fill([0,0,250,0,250,350,0,350])}
  copy.stickers[sheet+'-1']={
    id:design,name:'Two-sided sticker',series:Object.keys(copy.series)[0],
    back:sheet+'-2',backRotate:180,
    extraCopies:[{photo:sheet+'-3',back:sheet+'-4',backRotate:90}]
  }
  const m=indexAlbum(assemble(copy).data)
  const c=m.byId.get(design)
  assert.equal(quantity(c,makeProfile(m.album.owner,true)),2)
  assert.equal(m.byPhoto.get(sheet+'-2').back,true)
  assert.equal(m.byPhoto.get(sheet+'-4').index,1)
  assert.deepEqual(c.copies.map(x=>x.backRotate),[180,90])
})
