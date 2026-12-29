import {quantity,boardStatus,filterCards,quoteFor,cents,posNames} from './model.js'
import {escape as esc,thumb,link,plural,icon,dollars,action} from './ui.js'
import {empty} from './album.js'
import {date,evidence} from './evidence.js'

export function picture(model,p,board,interactive=false){
  return `<span class="mosaic ${board.wide?'landscape':''}">
  ${board.cards.map(c=>{
    const n=quantity(c,p)
    const copy=c.copies[0]
    const label=esc(c.name+', '+posNames[c.pos]+'. '+(n?plural(n,'copy','copies'):'Missing'))
    const type=interactive?'button':'span'
    return `<${type} ${interactive?`data-act="card" data-id="${c.id}" title="${label}" aria-label="${label}"`:''} class="tile ${n?'owned':'empty'}">
      ${copy&&n?thumb(copy.photo,'','art rot'+(copy.rotate||0)):
        `<span class="tile-num">${n?icon('check',18):''} ${c.pos}</span>`}
    </${type}>`
  }).join('')}</span>`
}
function progress(s){
  return `<span class="seal ${s.complete?'done':''}">${s.complete?icon('check',17)+'<span>Complete</span>':s.slots+' / 9'}</span>`
}
function amounts(s){
  return `<div class="amounts">
    <div><span>9 singles</span> <b>${dollars(s.singles)}</b></div>
    <div><span>Full puzzle</span> <b>${dollars(s.whole)}</b></div>
  </div>`
}
function reveal(board){
  return `<button type="button" data-act="reveal" data-id="${board.id}" class="bevel reveal"
    aria-label="Show full puzzle for ${esc(board.name)}">${icon('eye')}<span>Show full puzzle</span></button>`
}
function needsPicture(s){
  return s.board.preview&&(!s.complete||s.board.cards.some(c=>!c.copies.length))
}
function tile(model,p,s){
  const {board}=s
  const set=model.series[board.series]
  const series=esc(set.name).replace(/^Original /,'<span class="original">Original </span>')
  return `<article class="board-card">
    <button data-act="puzzle" data-id="${board.id}" class="board-link" aria-label="Open ${esc(board.name)}, ${s.slots} of 9">
      <span class="board-art">${picture(model,p,board)}</span>
      <span class="board-caption"><span class="board-name display">${esc(board.name)}</span>${progress(s)}</span>
      <span class="series-year"><span>${series} · ${set.year}</span>${icon('right',17)}</span>
    </button>
    ${needsPicture(s)?reveal(board):amounts(s)}
  </article>`
}
function modern(model,p){
  const groups=model.album.stickersWithPuzzles||{}
  return Object.keys(groups).map(id=>{
    const family=groups[id]
    const set=model.series[id]
    return `<section class="modern">
      <h2>${esc(set.name)} · ${set.year}</h2>
      <p>The ${link(family.source,'sticker numbers')} show where each back fits. Each sticker counts once.</p>
      <div class="number-puzzles">${model.modern.filter(b=>b.series===id).map(board=>{
        const {color,name,members}=board
        const filled=members.filter(c=>quantity(c,p)>0).length
        return `<div>
          <h3>${esc(name)}</h3><small>${esc(color)} puzzle · ${filled} of 9</small>
          <div class="number-board">${members.map(c=>{
            const n=quantity(c,p)
            return `<button data-act="card" data-id="${c.id}" aria-label="${esc(c.name+', #'+c.number+(n?', in binder':', missing'))}" class="${n?'got':''}">${n?icon('check',17):''}#${esc(c.number)}</button>`
          }).join('')}</div>
          ${board.preview?reveal(board):''}
        </div>`
      }).join('')}</div>
    </section>`
  }).join('')
}
// Keep the overview and its detail lists in the same place while switching groups.
function sections(title,groups,current){
  const items=groups.filter(Boolean)
  const selected=items.some(([key])=>current===key)?current:items[0][0]
  return `<div class="section-intro"><h2>${title}</h2>
    ${items.length>1?`<div class="section-choices" role="group" aria-label="${esc(title)}">${items.map(([key,name])=>
      action('section',name,null,'choice',true,'data-key="'+key+'" aria-pressed="'+(key===selected)+'"')).join('')}</div>`:''}
    </div>
    ${items.map(([key,,content])=>`<div class="chapter ${key}" data-section="${key}"${key===selected?'':' hidden'}>${content}</div>`).join('')}`
}
export function puzzles(model,p,s,current){
  const sorted=s.puzzles.slice().sort((a,b)=>Number(!!b.complete)-Number(!!a.complete)||b.slots-a.slots||Number(!!b.unplaced)-Number(!!a.unplaced))
  const known=sorted.filter(row=>row.slots || row.unplaced)
  const unseen=sorted.filter(row=>!row.slots&&!row.unplaced)
  const others=model.cards.filter(c=>c.kind==='unknown'&&quantity(c,p))
  const grid=items=>`<div class="board-grid" data-columns="${Math.min(5,Math.max(2,Math.ceil(items.length/2)))}">${items.map(row=>tile(model,p,row)).join('')}</div>`
  const first=known.length?known:sorted
  return sections('Nine cards, one picture!',[
    ['vintage',(known.length?'In binder':'Vintage')+' ('+first.length+')',grid(first)],
    known.length&&unseen.length&&['remaining','Other vintage ('+unseen.length+')',grid(unseen)],
    model.modern.length&&['backs','Sticker backs ('+model.modern.length+')',modern(model,p)],
    others.length&&['unplaced','Unplaced ('+others.length+')',`<aside class="mystery"><h3>Where do these go?</h3><p>Both sides would help place these blue pieces.</p>
      ${others.map(c=>`<button data-act="card" data-id="${c.id}">${thumb(c.copies[0].photo)}<span>${esc(c.name)} ${icon('right',16)}</span></button>`).join('')}
    </aside>`]
  ],current)
}
export function boardRoom(model,p,board){
  const s=boardStatus(model,board,p)
  const set=model.series[board.series]
  const delta=s.difference
  const extras=s.owned-s.slots
  const checklist=board.list
  return `<div class="joined">
    <section class="assembly">
      ${picture(model,p,board,true)}
      <div class="assembly-actions">${needsPicture(s)?reveal(board):action('assemble','Put it together','puzzle','bevel')}
        ${action('expand-puzzle','Zoom in','zoom','bevel',false)}</div>
      <p>Tap a square to see that piece.</p>
    </section>
    <div class="notes">
      <div class="series-year">${esc(set.name)} · ${esc(set.released)}</div>
      <div class="board-caption"><h2>${esc(board.name)}</h2>${progress(s)}</div>
      <p>${esc(board.story)}</p>
      <section class="checklist">
        <h3>${s.complete?plural(s.complete,'full puzzle'):s.slots+' of 9 pieces'}</h3>
        ${s.missing.length?`<p>Still needed</p><div class="missing">${s.missing.map(n=>action('card',n+' · '+posNames[n],null,'bevel',true,'data-id="'+board.cards[n-1].id+'"')).join('')}</div>`:''}
        ${extras?`<p>${plural(extras,'extra piece')} beyond the first copy of each position.</p>`:''}
        ${checklist&&(s.unplaced||!p.readOnly)?action('card',s.unplaced?plural(s.unplaced,'checklist')+' with hidden art':'Add a checklist with hidden art','list','textlink',true,'data-id="'+checklist.id+'"'):''}
        ${p.owner&&board.note?'<p>'+esc(board.note)+'</p>':''}
        <p>${link(board.url,'See the collector’s reference')}</p>
      </section>
      <section class="comparison">
        <h3>What could one set bring?</h3>
        ${amounts(s)}
        ${delta!=null?`<p>${!delta?'Both estimates are the same.':'A full puzzle’s estimated price is <b>'+dollars(Math.abs(delta))+' '+(delta>0?'more':'less')+'</b> than the nine single prices added up.'}</p>`:''}
        <p>${s.complete?'This compares one of each piece. Extras stay separate.':'These are reference prices for all nine positions. Missing pieces stay out of your total.'}</p>
        ${s.owned?`<p>The ${s.matched} priced pieces here add up to <b>${dollars(s.pricedPieces)}</b>, including extras.</p>`:''}
      </section>
      ${evidence(model,board.price,true)}
      <details><summary>All nine single prices</summary>
        ${board.cards.map(c=>`<button class="piece-price" data-act="card" data-id="${c.id}"><span>${c.pos} · ${posNames[c.pos]}</span><b>${dollars(cents(quoteFor(model,c,0,p)))} ${icon('right',16)}</b></button>`).join('')}
      </details>
    </div>
  </div>`
}
function auctionNotes(model){
  const sales=model.album.auctionNotes
  if(!sales?.length)return ''
  return `<section class="auction"><h3>What did other collections sell for?</h3>
    <p>Each group had different cards and wear. These auction results give context. They stay out of this binder’s estimate.</p>
    ${sales.map(a=>`<div class="lot"><b>${dollars(Math.round(a.usd*100))}</b> ${esc(a.note)}<br>${link(a.url,a.venue+' · '+date(a.date))}</div>`).join('')}
    </section>`
}

function priceTables(rows,headings,rowHtml){
  const split=rows.length>5?Math.ceil(rows.length/2):rows.length
  const groups=[rows.slice(0,split),rows.slice(split)].filter(group=>group.length)
  const header=headings.map(name=>`<span>${name}</span>`).join('')
  return `<div class="price-tables">${groups.map(group=>`<div class="price-table">
    <div class="price-head">${header}</div>
    ${group.map(rowHtml).join('')}
  </div>`).join('')}</div>`
}

function seriesTotals(rows){
  return priceTables(rows,['Series','Priced','Singles'],row=>
    `<button data-act="filter" data-show="owned" data-series="${row.id}">
      <span>${esc(row.name)}</span><span>${row.priced} / ${row.n}</span><span>${dollars(row.priced?row.cost:null)} ${icon('right',16)}</span></button>`)
}

export function value(model,p,s,current){
  if(!s.n)return empty(model,p)
  const series=Object.values(s.bySeries).sort((a,b)=>b.cost-a.cost)
  const high=filterCards(model,p,{order:'high',show:'owned'}).filter(c=>cents(quoteFor(model,c,0,p))!=null).slice(0,4)
  const complete=s.puzzles.filter(row=>row.complete&&row.whole!=null)
  const direct=s.priced-s.proxy
  const lines=[
    direct?plural(direct,'card')+(direct===1?' has':' have')+' matching sales ('+dollars(s.cost-s.proxyCost)+').':'',
    s.proxy?s.proxy+(s.proxy===1?' uses':' use')+' similar sales ('+dollars(s.proxyCost)+').':'',
    s.older?s.older+(s.older===1?' relies':' rely')+' on sales before '+model.market.asOf.slice(0,4)+'.':''
  ].filter(Boolean)
  const overview=`<div class="value-columns">
    <div>
      <div class="totals">
        <section><h3>Sold one by one</h3><strong>${s.priced?dollars(s.cost):'—'}</strong><p>${s.priced} of ${plural(s.n,'card')} priced</p></section>
        ${complete.length?`<section><h3>With whole puzzles</h3><strong>${dollars(s.grouped)}</strong><p>${plural(complete.reduce((n,row)=>n+row.complete,0),'complete set')} counted together</p></section>`:''}
      </div>
      <p class="composition">${plural(s.stickers,'sticker')} and ${plural(s.n-s.stickers,'puzzle card')}. Prices in US dollars, checked ${date(model.market.asOf)}.</p>
      ${lines.length?`<p class="explain">${lines.join(' ')}</p>`:''}
      ${s.unpriced.length?action('filter','See '+plural(s.n-s.priced,'unpriced card'),'search','textlink',true,'data-show="unknown"'):''}
    </div>
    <div>
      ${high.length?`<h3>Highest single prices</h3><div class="top-cards">${high.map(c=>`<button data-act="card" data-id="${c.id}">
        ${c.copies.length?thumb(c.copies[0].photo):icon('list',42)}<span>${esc(c.name)}</span><b>${dollars(cents(quoteFor(model,c,0,p)))}</b>
      </button>`).join('')}</div>${action('filter','See all by price','sort','textlink',true,'data-show="owned" data-order="high"')}`:''}
      <p class="caution">One offer for this binder may be lower. Most prices come from one Wacky Mall seller. Wear, writing and backs can change the price.</p>
    </div>
  </div>`
  const compare=`<section class="compare-sets">
    <p>The second estimate replaces each set of nine with one whole-puzzle price. Extra pieces still count on their own.</p>
    ${priceTables(complete,['Picture','9 singles','Full set'],row=>
      `<button data-act="puzzle" data-id="${row.board.id}"><span>${esc(row.board.name)}</span><span>${dollars(row.singles)}</span><span>${dollars(row.whole)} ${icon('right',16)}</span></button>`)}
    </section>`
  const method=`<div class="value-columns">
    <section><h3>How the estimate works</h3>
      <p>We use the middle price of the recorded sales. Two middle prices get averaged. Open a card for the dates and sources. The prices stay fixed until the next review.</p>
      <p>We count each card once, even if both sides have a photo. An extra copy adds another price. We leave unpriced cards out of the total.</p>
      <p>Photos cannot tell us an exact grade. Prices leave out shipping, fees and taxes.</p>
      ${p.owner?'<p>The photographed copies come first. Lowering the count removes the last copy first. Additional puzzle pieces use the usual rate for that position.</p>':''}
    </section>
    ${auctionNotes(model)}
  </div>`
  return sections('What’s in this binder?',[
    ['summary','Overview',overview],
    ['series-totals','By series',seriesTotals(series)],
    complete.length&&['puzzle-prices','Puzzle prices',compare],
    ['guide','Price guide',method]
  ],current)
}
