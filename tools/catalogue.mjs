// Join evidence once. Each side of each photographed card must be accounted for.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

export function readCollection(root) {
  const names = ['album','frames','stickers','series','puzzles','previews','unplaced','wants','market']
  return Object.fromEntries(names.map(key => [
    key, JSON.parse(readFileSync(join(root,'collection',key+'.json'),'utf8'))
  ]))
}

const validKey = /^[a-z0-9][a-z0-9-]*$/
const validRotation = angle => [0,90,180,270].includes(angle ?? 0)

export function assemble({album,frames,stickers,series,puzzles,previews={},unplaced,wants,market}) {
  assert.equal(album.schema, 1)
  assert.equal(frames.version, 1)
  assert.equal(market.currency, 'USD')
  assert(album.owner && album.question && album.aliases?.length, 'Missing personal greeting')
  assert(validKey.test(album.id))
  const pages = Object.keys(frames.pages).map(id => {
    const slots = frames.pages[id].slots
    assert(slots.length && slots.length <= 9, 'Page '+id+' needs one to nine pockets.')
    const photos = Array.from({length:9},(_,i)=>slots[i]?id+'-'+(i+1):null)
    return {id, extra: album.extras.includes(id), photos}
  })
  const expected = pages.flatMap(p=>p.photos).filter(Boolean)
  const remaining = new Set(expected)
  const order = new Map(expected.map((value,i)=>[value,i]))
  const cards = []
  const cardIDs = new Set()
  const references = {}
  const quotes = {}
  for(const [prefix,table] of [['s',market.stickers],['p',market.pieces],['a',market.puzzles]]){
    for(const [id,entry] of Object.entries(table)){
      const key=prefix+'-'+id
      const {comparables, ...details} = entry
      assert(['sold','guide','asking'].includes(entry.kind) || entry.usd == null,'Unknown pricing method '+key)
      assert(entry.usd === null || (Number.isFinite(entry.usd) && entry.usd >= 0),'Invalid dollars '+key)
      assert(!entry.source || market.sources[entry.source], 'Missing market source '+entry.source)
      if(comparables?.length) references[key] = comparables
      quotes[key] = details
    }
  }
  const first = (...ids) => ids.find(id=>quotes[id])
  function add(card) {
    const {id,name,series:group,copies} = card
    if (group) assert(validKey.test(group),'Invalid series ID '+group)
    assert(validKey.test(id) && !cardIDs.has(id),'Duplicate or invalid ID '+id)
    assert(typeof name==='string' && name.trim() && (!group || series[group]),'Unknown name or series for '+id)
    cardIDs.add(id)
    for (const copy of copies) {
      assert(validRotation(copy.rotate) && validRotation(copy.backRotate))
      assert(copy.photo, 'Missing photo ID for '+id)
      for (const photo of [copy.photo,copy.back].filter(Boolean)) {
        assert(remaining.delete(photo), 'Photo '+photo+' is missing from the map or used more than once.')
      }
    }
    card.order = Math.min(...copies.flatMap(c=>[c.photo,c.back].filter(Boolean).map(p=>order.get(p))),1e7)
    cards.push(card)
  }

  for (const [photo,s] of Object.entries(stickers)) {
    const {id,rotate=0,back,backRotate,extraCopies=[],...data}=s
    // When the design has a stable checklist ID its general rate is independent
    // of a discount or special cut on the photographed copy.
    const price=first('s-'+(id||photo),/^[0-9]+$/.test(s.number)?'s-'+s.series:null)
    const copies=[{photo,rotate,back,backRotate},...extraCopies].map(c=>({
      ...c,price:first('s-'+c.photo,price)
    }))
    add({...data,id:id||photo,kind:'sticker',copies,price})
  }
  for (const [id,s] of Object.entries(wants)) {
    add({...s,id,kind:'sticker',copies:[],price:first('s-'+id,/^[0-9]+$/.test(s.number)?'s-'+s.series:null)})
  }
  const boards = {}
  for (const [id,p] of Object.entries(puzzles)) {
    const {pieces,unplaced:lists=[],...info} = p
    boards[id]={...info,price:first('a-'+id)}
    assert(series[p.series],'Unknown puzzle series '+p.series)
    for (let pos=1;pos<=9;pos++) {
      const key=id+'-'+pos
      const price=first('p-'+key,'p-'+id)
      const copies=(pieces[pos]||[]).map((c,i)=>({
        rotate:p.wide?90:0,...(c.back?{backRotate:270}:{}),...c,
        price:i?first('p-'+c.photo,'p-'+id):first('p-'+c.photo,'p-'+key,'p-'+id)
      }))
      add({id:key, name:p.name+' · '+pos, series:p.series, kind:'piece', puzzle:id, pos,
        short:p.wide?pos>=7:pos%3===0, copies, price})
    }
    if(lists.length) {
      const copies=lists.map(c=>({...c,price:first('p-'+c.photo,'p-'+id+'-0','p-'+id)}))
      add({id:id+'-list',name:p.name+' checklist',series:p.series,kind:'checklist',puzzle:id,
        copies,price:first('p-'+id+'-0','p-'+id)})
    }
  }
  for(const [id,c] of Object.entries(unplaced)) {
    add({...c,id,kind:'unknown',copies:[{photo:id,rotate:0}],confidence:'uncertain'})
  }
  assert.equal(remaining.size,0,'Uncatalogued photos: '+[...remaining].join(', '))
  const boardIds=new Set(Object.keys(boards))
  for (const [id,family] of Object.entries(album.stickersWithPuzzles||{})){
    assert(series[id],'Missing sticker family '+id)
    const members = new Set(cards.filter(c=>c.series===id && c.number).map(c=>c.number))
    const used = new Set()
    for(const [name,numbers] of Object.entries(family.boards)){
      boardIds.add(id+'-'+name.toLowerCase())
      assert(Array.isArray(numbers)&&numbers.length===9,'Invalid '+name+' puzzle layout in '+id)
      for(const number of numbers){
        assert(members.has(String(number))&&!used.has(String(number)),'Unknown or repeated '+id+' number '+number)
        used.add(String(number))
      }
    }
  }
  for(const [id,art] of Object.entries(previews)){
    assert(validKey.test(id)&&boardIds.has(id),'Unknown puzzle preview '+id)
    assert.equal(art.file,'art/puzzles/'+id+'.jpg','Invalid puzzle image path')
    assert(/^https:\/\//.test(art.source),'Missing puzzle picture source '+id)
  }
  for(const id of album.cover) assert(order.has(id),'Missing cover photo '+id)
  cards.sort((a,b)=>a.order-b.order)
  const {asOf,currency,sources}=market
  for(const item of Object.values(sources)) if(item.url) assert(/^https?:\/\//.test(item.url))
  return {data:{album,pages,cards,series,boards,previews,market:{asOf,currency,sources,quotes}},references}
}

// Plain scripts also let someone open a downloaded copy without a local server.
export function catalogueScripts({data,references}){
  const script=(name,value)=>'window.'+name+'='+JSON.stringify(value).replaceAll('<','\\u003c')+';\n'
  return {
    'catalogue.js': script('WACKY_DATA',data),
    'evidence.js': script('WACKY_SALES',references)
  }
}

export function writeCatalogue(site,album){
  for(const [file,code] of Object.entries(catalogueScripts(album))){
    writeFileSync(join(site,file),code)
  }
}
