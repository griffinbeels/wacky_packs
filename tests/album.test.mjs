import test from 'node:test'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {blankCollection} from '../tools/blank-collection.mjs'
import {assemble,readCollection} from '../tools/catalogue.mjs'
import {indexAlbum,eligible,quantity,setCount,makePages,filterCards,summarize,boardStatus,subtotal,cents,quoteFor} from '../src/model.js'
import {makeProfile,profiles,fromLink,shareURL,restore,backup} from '../src/profile.js'
const source=readCollection(fileURLToPath(new URL('..',import.meta.url)))
const model=indexAlbum(assemble(source).data)
const photoAlbum=()=>makeProfile('Kim',true)
const card=id=>model.byId.get(id)

test('The starter keeps ordinary sales and excludes photo-specific prices',()=>{
  const output=blankCollection(source,'Alex')
  assert.deepEqual(output.market.stickers['os4-choke-wagon'], source.market.stickers['6148-1'])
  assert.equal(output.market.stickers['os1-weakies'].usd, 2.25)
  assert.equal(output.market.stickers['os5-cram'].usd, 1.75)
  assert.equal(output.market.stickers['ans2-easy-burn'].usd, null)
  assert.deepEqual(output.market.pieces['hookey-8'], source.market.pieces['hookey-8'])
})

test('Photo accounting and uncertain positions stay visible',()=>{
  const p=photoAlbum()
  const shots=makePages(model,p).flatMap(page=>page.slots).filter(Boolean)
  assert.equal(shots.length,368)
  assert.equal(shots.filter(s=>s.back).length,44)
  assert.equal(new Set(shots.map(s=>s.id+':'+s.index)).size,324)
  assert.equal(shots[0].id,'6148-1')
  assert.equal(shots[shots.length-1].id,'6192-9')
  assert.equal(model.byPhoto.get('6175-1').id,model.byPhoto.get('6176-3').id)
  assert.notEqual(model.byPhoto.get('6185-1').id,model.byPhoto.get('6186-3').id)
  assert.deepEqual(card('worm-3').copies[0].variant,'Mess Clairoil and Windhex')
  assert.equal(card('6168-4').copies[0].rotate,270)
  assert.equal(card('6169-3').kind,'unknown')
  assert.equal(card('6162-6').kind,'unknown')
  assert.equal(card('wb1-kook-aid').series,'wb1')
  assert.equal(quantity(card('worm-5'),p),6)
})
test('Photo values are in cents, excluded prices stay unknown, whole pictures replace just 36 pieces',()=>{
  const p=photoAlbum(),s=summarize(model,p)
  assert.deepEqual([s.n,s.stickers,s.priced,s.proxy,s.older,s.extra],[324,212,317,78,99,57])
  assert.equal(s.unpriced.reduce((a,x)=>a+x.count,0),7)
  assert.equal(s.complete,4)
  assert.deepEqual(s.puzzles.filter(b=>b.complete).map(b=>[b.board.id,b.singles,b.whole]),[
    ['worm',1755,1500],['big-baddy',995,1497],['mold-rush',1845,1499],['hookey',1855,1250]
  ])
  assert.equal(s.cost,56905)
  assert.equal(s.proxyCost,10030)
  assert.equal(s.grouped,56905-(1755+995+1845+1855)+(1500+1497+1499+1250))
  assert.equal(s.groupedCount,317)
  assert.deepEqual(s.puzzles.find(b=>b.board.id==='boozo').missing,[3,6])
  assert.equal(cents({kind:'asking',usd:400}),null)
  assert.equal(cents(quoteFor(model,card('big-baddy-9'),1,p)),null)
  assert.equal(cents(quoteFor(model,card('6148-1'))),7000)
  assert.equal(cents(quoteFor(model,card('os1-minute-lice'))),null)
  assert.equal(cents(quoteFor(model,card('6190-4'))),null)
  setCount(card('6148-1'),p,2)
  assert.equal(summarize(model,p).cost,63905)
})
test('Every listed design is searchable, sorted, and available to a new collector',()=>{
  const p=photoAlbum(),newbie=makeProfile('Alison')
  assert.equal(filterCards(model,p,{show:'stickers'}).length,396)
  assert.equal(filterCards(model,p,{show:'missing',series:'os2'}).filter(c=>c.kind==='sticker').length,0)
  assert.equal(filterCards(model,p,{show:'stickers',series:'os2'}).length,33)
  assert.equal(filterCards(model,p,{query:'kool aid'}).some(c=>c.id==='wb1-kook-aid'),true)
  assert.equal(filterCards(model,p,{show:'unknown'}).length,7)
  assert.equal(filterCards(model,p,{order:'high',show:'owned'})[0].name,'Choke Wagon')
  assert.equal(filterCards(model,p,{order:'newest'})[0].set.year,2005)
  assert.equal(filterCards(model,p,{order:'oldest'})[0].set.year,1973)
  assert.equal(cents(quoteFor(model,filterCards(model,p,{order:'low'}).at(-1))),null)
  assert.equal(makePages(model,newbie).length,0)
  assert.equal(makePages(model,p,'high').flatMap(x=>x.slots).filter(Boolean).length,267)
  const extra=filterCards(model,p,{show:'missing'})[0]
  setCount(extra,p,3)
  assert.equal(makePages(model,p).at(-1).slots[0].id,extra.id)
  assert.equal(makePages(model,p).length,42)
  assert.equal(quantity(extra,newbie),0)
})
test('A collector has their own prices for puzzle pieces and extra copies',()=>{
  const p=makeProfile('Kim'),owner=photoAlbum()
  assert.equal(summarize(model,p).n,0)
  const board=model.boards.find(b=>b.id==='big-baddy')
  for(const c of board.cards)setCount(c,p,2)
  const total=summarize(model,p)
  assert.equal(total.priced,18)
  assert.equal(total.grouped,2*1497)
  assert.equal(total.complete,1)
  assert.equal(boardStatus(model,board,p).complete,2)
  assert.equal(subtotal(model,card('hookey-8'),1,p).cost,180)
  assert.equal(subtotal(model,card('hookey-8'),1,owner).cost,45)
  assert.equal(subtotal(model,card('hookey-8'),4,owner).cost,45+165*2+180)
  setCount(board.cards[0],p,0)
  assert.equal(summarize(model,p).complete,0)
  assert.equal(summarize(model,p).cost,summarize(model,p).grouped)
})
test('Numbered sticker backs can finish a picture without adding to the card count',()=>{
  const p=makeProfile('Joy')
  for(const num of [8,34,23,11,52,5,50,29,13]){
    setCount(model.cards.find(c=>c.series==='ans2'&&c.number===String(num)),p,1)
  }
  const total=summarize(model,p)
  assert.equal(total.complete,1)
  assert.equal(total.n,9)
  assert.equal(total.cost,total.grouped)
})
test('Every known puzzle has a finished reference picture independent of the cards',()=>{
  const boards=model.boards.concat(model.modern)
  assert.equal(boards.length,13)
  assert.equal(new Set(boards.map(b=>b.preview.file)).size,boards.length)
  for(const board of boards)assert.match(board.preview.source,/^https:\/\//)
  const without=indexAlbum(assemble({...source,previews:{}}).data)
  for(const p of [photoAlbum(),makeProfile('River')]){
    const summary=data=>{
      const {n,complete,cost,grouped}=summarize(data,p)
      return [n,complete,cost,grouped]
    }
    assert.deepEqual(summary(model),summary(without))
  }
})
test('The builder rejects duplicate photos, missing references and malformed puzzle maps',()=>{
  const broken=structuredClone(source)
  broken.puzzles.worm.pieces[4][0].photo='6148-1'
  assert.throws(()=>assemble(broken),/used more than once/)
  const incomplete=structuredClone(source)
  incomplete.album.stickersWithPuzzles.ans2.boards.Green[0]=999
  assert.throws(()=>assemble(incomplete),/ans2|999/)
  const short=structuredClone(source)
  short.frames.pages['6200']={slots:[[[0,0],[1,0],[1,1],[0,1]]]}
  short.unplaced['6200-1']={name:'Loose piece'}
  assert.equal(assemble(short).data.pages.at(-1).photos.length,9)
})
test('Greeting, separate copies, link safety and backup round trips',()=>{
  for(const name of ['KIM',' Kimmery ','Joy-Kimberly','kÍm'])assert(eligible(name,model.album))
  assert(!eligible('Griffin',model.album))
  const p=photoAlbum(),guest=makeProfile('Kimmery 🌸')
  const root='https://example.org/album/'
  assert.equal(shareURL(root+'?a=b#abc',p),root+'#album')
  for(const q of [p,guest]){
    setCount(card('worm-2'),q,0)
    setCount(card('6148-1'),q,50)
    assert(!setCount(card('6148-1'),q,-1))
    assert(!setCount(card('6148-1'),q,1000))
    assert(!setCount(card('6148-1'),q,2.6))
    assert.deepEqual(restore(model,backup(model,q)),q)
    const other=fromLink(new URL(shareURL(root,q)).hash,model)
    assert(other.readOnly)
    assert(!setCount(card('6148-1'),other,4))
    assert.deepEqual(summarize(model,other),summarize(model,q))
  }
  assert.throws(()=>fromLink('#view=@@',model))
  assert.throws(()=>restore(model,{...backup(model,p),album:'elsewhere'}))
  assert.throws(()=>restore(model,{...backup(model,p),name:'Joe',owner:true}))
  assert.throws(()=>restore(model,{...backup(model,p),items:{bogus:1}}))
})
test('Storage unavailable, two names, and page turns in two tabs',()=>{
  const values=new Map()
  global.localStorage={setItem:(k,v)=>values.set(k,v),getItem:k=>values.get(k)}
  const a=profiles(model,()=>{}),b=profiles(model,()=>{})
  const left=a.load('Kim',true),right=b.load('Kim',true)
  setCount(card('6148-1'),left,2)
  a.save(left,{cardId:'6148-1'})
  right.page=4
  b.save(right,{page:true})
  assert.equal(profiles(model,()=>{}).current().page,4)
  assert.equal(quantity(card('6148-1'),profiles(model,()=>{}).current()),2)
  assert.equal(quantity(card('6148-1'),a.load('Kim',false)),0)
  assert.equal(quantity(card('6148-1'),b.load('Kim',true)),2)
  let warns=0
  global.localStorage={setItem(){throw Error('blocked')},getItem(){throw Error('blocked')}}
  const temp=profiles(model,()=>warns++)
  temp.load('Jill',false)
  assert(temp.isTemporary()&&warns)
  assert.equal(temp.current().name,'Jill')
  delete global.localStorage
})

test('A save failure in one binder survives a completed save to a different binder',()=>{
  const c=card('6148-1'),values=new Map(),messages=[]
  let denyAlice=false
  global.localStorage={
    getItem:k=>values.get(k),
    setItem(k,v){
      if(denyAlice && k.endsWith('reader-alice'))throw new Error('out of space')
      values.set(k,v)
    }
  }
  try{
    const session=profiles(model,m=>messages.push(m))
    const alice=session.load('Alice',false)
    setCount(c,alice,2);session.save(alice,{cardId:c.id})
    denyAlice=true
    setCount(c,alice,10);session.save(alice,{cardId:c.id})
    assert.equal(session.isTemporary(),true)
    assert.equal(session.load('Bob',false).name,'Bob')
    assert.equal(session.isTemporary(),false)
    const recovered=session.load('Alice',false)
    assert.equal(quantity(c,recovered),10)
    assert.equal(session.isTemporary(),true)
    denyAlice=false
    session.save(recovered)
    assert.equal(session.isTemporary(),false)
    assert.equal(quantity(c,profiles(model,()=>{}).current()),10)
    assert(messages.length>0)
  }finally{delete global.localStorage}
})

test('Only a pictured copy gets its own damage or printing adjustment',()=>{
  const p=photoAlbum(),reader=makeProfile('Sam')
  const cases=[['6148-7',75,225],['6165-9',225,175],['6149-1',null,263],['6175-3',50,185]]
  for(const [photo,own,regular] of cases){
    const c=model.byId.get(model.byPhoto.get(photo).id)
    assert.equal(cents(quoteFor(model,c,0,p)),own)
    assert.equal(cents(quoteFor(model,c,0,reader)),regular)
    assert.equal(subtotal(model,c,2,p).cost,(own||0)+regular)
    assert.equal(subtotal(model,c,3,reader).cost,regular*3)
  }
})
