// The physical album may contain two sides of one card or several copies of a design.
export const posNames=['','Top left','Top middle','Top right','Middle left','Center','Middle right','Bottom left','Bottom middle','Bottom right']
export function indexAlbum(data) {
  const byId=new Map(), byPhoto=new Map()
  const pages=new Map(data.pages.map((page,i)=>[page.id,i]))
  for (let i=0;i<data.cards.length;i++) {
    const card=data.cards[i]
    byId.set(card.id,card)
    card.slot=i
    card.set=data.series[card.series] || {name:'Series unknown',released:'Date unknown'}
    card.board=data.boards[card.puzzle]
    card.words=normalize([card.name,card.product,card.variant,card.number,card.set.name,card.set.year,card.board?.name,
      card.pos && posNames[card.pos],card.kind,card.puzzle?'puzzle checklist':''].filter(Boolean).join(' '))
    card.copies.forEach((copy,index)=>{
      for(const photo of [copy.photo,copy.back].filter(Boolean)) {
        const [page,slot]=photo.split('-')
        byPhoto.set(photo,{id:card.id,photo,index,back:photo===copy.back,page:pages.get(page),slot:+slot})
      }
    })
  }
  const boards=Object.keys(data.boards).map(id=>({
    id,...data.boards[id],preview:data.previews?.[id],cards:posNames.slice(1).map((_,i)=>byId.get(id+'-'+(i+1))),
    list:byId.get(id+'-list')
  }))
  const modern=[]
  for(const id of Object.keys(data.album.stickersWithPuzzles||{})){
    const family=data.album.stickersWithPuzzles[id]
    const titles=data.cards.filter(c=>c.series===id)
    for(const color of Object.keys(family.boards)){
      const members=family.boards[color].map(n=>titles.find(c=>c.number===String(n)))
      const key=id+'-'+color.toLowerCase()
      modern.push({id:key,preview:data.previews?.[key],series:id,color,name:family.names?.[color]||color,members})
    }
  }
  return {...data,byId,byPhoto,boards,modern}
}

export function normalize(value) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u0000-\u002f\u003a-\u0040\u005b-\u0060\u007b-\u009f\u2000-\u206f\u3000-\u303f]/g,'')
}
export function eligible(name,album) {
  const key=normalize(name)
  return album.aliases.map(normalize).some(alias=>alias && key.includes(alias))
}

export function initialCount(card,owner) {
  return owner?card.copies.length:0
}
export function quantity(card,profile) {
  return profile.counts[card.id]??initialCount(card,profile.owner)
}
export function setCount(card,profile,n) {
  if(!Number.isInteger(n)||n<0||n>999||profile.readOnly) return false
  if(n===initialCount(card,profile.owner)) delete profile.counts[card.id]
  else profile.counts[card.id]=n
  return true
}
export function priceKey(card,index=0,profile) {
  const photographed=profile?.owner!==false && card.copies[index]
  return photographed && photographed.price || card.price
}
export function quoteFor(model,card,index=0,profile) {
  return model.market.quotes[priceKey(card,index,profile)]
}
export const cents=q=>q && Number.isFinite(q.usd) && q.kind!=='asking'?Math.round(q.usd*100):null
export function subtotal(model,card,n,profile) {
  const row={n,priced:0,proxy:0,proxyCost:0,cost:0,older:0}
  const add=(q,count)=>{
    const price=cents(q)
    if(price==null)return
    row.cost+=price*count
    row.priced+=count
    if(q.proxy || q.kind==='guide'){row.proxy+=count;row.proxyCost+=price*count}
    if(q.date && Number(q.date.slice(0,4))<Number(model.market.asOf.slice(0,4)))row.older+=count
  }
  for(let i=0;i<Math.min(n,card.copies.length);i++) add(quoteFor(model,card,i,profile),1)
  if(n>card.copies.length) add(model.market.quotes[card.price],n-card.copies.length)
  return row
}

export function boardStatus(model,board,profile) {
  const counts=board.cards.map(card=>quantity(card,profile))
  const complete=Math.min(...counts)
  const missing=counts.map((n,i)=>n?0:i+1).filter(Boolean)
  const values=board.cards.map(c=>cents(quoteFor(model,c,0,profile)))
  const singles=values.every(n=>n!=null)?values.reduce((a,b)=>a+b,0):null
  const whole=cents(model.market.quotes[board.price])
  const owned=counts.reduce((a,b)=>a+b,0), slots=9-missing.length
  const unplaced=board.list?quantity(board.list,profile):0
  const pricedPieces=board.cards.reduce((sum,card,i)=>sum+subtotal(model,card,counts[i],profile).cost,0)
  const matched=board.cards.reduce((sum,card,i)=>sum+subtotal(model,card,counts[i],profile).priced,0)
  // For each full set, exchange nine specific copies for the set price, leaving extras alone.
  const exchanged=board.cards.reduce((sum,card)=>sum+subtotal(model,card,complete,profile).cost,0)
  const replaced=board.cards.reduce((sum,card)=>sum+subtotal(model,card,complete,profile).priced,0)
  const difference=whole!=null && singles!=null?whole-singles:null
  return {board,slots,complete,owned,missing,unplaced,whole,singles,difference,pricedPieces,matched,
    adjustment:whole!=null?complete*whole-exchanged:0,adjustedCount:whole!=null?9*complete-replaced:0}
}

export function summarize(model,profile){
  const result={n:0,priced:0,cost:0,proxy:0,proxyCost:0,older:0,stickers:0,types:0,extra:0,bySeries:{},unpriced:[]}
  for(const card of model.cards){
    const n=quantity(card,profile)
    if(!n)continue
    const row=subtotal(model,card,n,profile)
    if(card.kind==='sticker')result.stickers+=n
    if(row.priced<n)result.unpriced.push({card,count:n-row.priced})
    result.types++
    result.extra+=n-1
    const id=card.series||'other'
    const group=result.bySeries[id] || (result.bySeries[id]={...card.set,n:0,priced:0,cost:0,proxy:0,proxyCost:0,older:0,id})
    for(const key of Object.keys(row)){group[key]+=row[key];result[key]+=row[key]}
  }
  result.puzzles=model.boards.map(b=>boardStatus(model,b,profile))
  result.complete=result.puzzles.filter(p=>p.complete>0).length+
    model.modern.filter(board=>board.members.every(c=>quantity(c,profile)>0)).length
  result.grouped=result.puzzles.reduce((s,p)=>s+p.adjustment,result.cost)
  result.groupedCount=result.puzzles.reduce((s,p)=>s+p.adjustedCount,result.priced)
  return result
}

const compareNames=new Intl.Collator('en',{numeric:true}).compare
export function filterCards(model,profile,{query='',series='',order='binder',show='all'}={}){
  const words=query.trim().split(/\s+/).map(normalize)
  const price=card=>cents(quoteFor(model,card,0,profile))
  const list=model.cards.filter(c=>{
    if(series && series!==(c.series||'other'))return false
    const n=quantity(c,profile)
    if(show==='owned'&&!n || show==='missing'&&n || show==='extras'&&n<2 ||
      show==='stickers'&&c.kind!=='sticker' || show==='pieces'&&c.kind==='sticker' ||
      show==='unknown'&&!(n && subtotal(model,c,n,profile).priced<n))return false
    return words.every(w=>c.words.includes(w))
  })
  if(order==='binder')return list
  const dir=order==='high'||order==='newest'?-1:1
  const year=order==='oldest'||order==='newest'
  return list.sort((a,b)=>{
    const x=year?a.set.year:price(a),y=year?b.set.year:price(b)
    if(order!=='name'){
      if(x!==y) return x==null?1:y==null?-1:(x-y)*dir
      if(year&&a.series!==b.series)return Object.keys(model.series).indexOf(a.series)-Object.keys(model.series).indexOf(b.series)
    }
    return compareNames(a.name,b.name)||a.slot-b.slot
  })
}
export function makePages(model,profile,order='binder') {
  const pages=profile.owner&&order==='binder'?model.pages.map(p=>({
    id:p.id,extra:p.extra,slots:p.photos.map(photo=>model.byPhoto.get(photo)||null)
  })):[]
  const cards=filterCards(model,profile,{show:'owned',order}).filter(c=>!pages.length||!c.copies.length)
  for(let i=0;i<cards.length;i+=9){
    const tail=cards.slice(i,i+9).map(c=>({id:c.id,photo:c.copies[0]?.photo,index:0,back:false}))
    while(tail.length<9)tail.push(null)
    pages.push({slots:tail,added:!!(profile.owner&&order==='binder')})
  }
  return pages
}
