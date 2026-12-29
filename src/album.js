import {filterCards,quantity,makePages,quoteFor,cents,subtotal} from './model.js'
import {escape as esc,icon,thumb,action,dollars,plural,countControl} from './ui.js'
import {brand,mascot} from './welcome.js'

export const routes={
  binder:['Binder','binder'],catalogue:['Catalogue','catalogue'],puzzles:['Puzzles','puzzle'],value:['Value','dollar']
}
const sortChoices=[
  ['binder','Binder order'],['high','Price ↓ High first'],['low','Price ↑ Low first'],
  ['oldest','Year ↑ Old first'],['newest','Year ↓ New first'],['name','Name A–Z']
]

export function select(id,label,choices,chosen,css='',art='') {
  return `<label class="select ${css}">${art?icon(art,20):''}<select id="${id}" aria-label="${esc(label)}">${choices.map(([key,text])=>
    `<option value="${esc(key)}"${String(key)===String(chosen)?' selected':''}>${esc(text)}</option>`).join('')}</select>${icon('down',18)}</label>`
}

export function stats(s){
  return `<span><b>${plural(s.n,'card')}</b></span><span>${plural(s.complete,'puzzle')} complete</span><span>${s.priced?'<b>'+dollars(s.cost)+'</b> est.':'No estimate'}</span>`
}

export function shell(model,p,s,tab,content,temporary){
  const name=esc(p.name)
  const tabs=Object.entries(routes).map(([key,[name,art]])=>
    action(key,name,art,'tab '+key+'-tab',true,key===tab?'aria-current="page"':''))
  return `<main class="album window">
    <div class="bar app-bar">
      <span>${icon('binder',23)} <span>Wacky Packages <span class="long-title">Sticker Album</span></span>${p.readOnly?`<span class="read-mode">${icon('eye',17)} View only</span>`:''}</span>
      <div class="tools">
        ${action('share','Share','share','tool share')}
        ${p.readOnly?action('my','My binder','user','tool me'):action('profile','My binder and backups','user','tool',false)}
        ${action('about','Help and credits','help','tool',false)}
      </div>
    </div>
    <header class="mast rays">
      <div class="speckle"></div>${brand}
      <span class="twinkle a"></span><span class="twinkle b"></span>
      <div class="greeting">
        <h1>${p.readOnly?name+'’s binder':'Welcome '+name+'!'}</h1>
        <div class="quick" id="quick">${stats(s)}</div>
      </div>
      ${mascot}
    </header>
    ${!p.readOnly?`<aside class="notice" id="storage-notice"${temporary?'':' hidden'}>This browser cannot save changes. ${action('download','Save a backup','download','textlink')}</aside>`:''}
    ${p.readOnly?`<aside class="readonly">${icon('eye',19)} You’re viewing a shared binder. ${action('my','Open mine','arrow','textlink')}</aside>`:''}
    <nav class="tabs" aria-label="Sections">
      <div class="tab-pair">${tabs.slice(0,2).join('')}</div>
      <div class="tab-pair">${tabs.slice(2).join('')}</div>
    </nav>
    <section id="panel" class="panel ${tab}-view" aria-label="${routes[tab][0]}">${content}</section>
    <footer class="statusline">
      <span>${p.owner?icon('heart',16):icon('save',16)} ${p.owner?esc(model.album.dedication):p.readOnly?'Only the owner can edit their copy.':'Your binder saves in this browser.'}</span>
      ${action('about','Help','help','textlink')}<i></i>
    </footer>
  </main>`
}

function placeholder(c){
  return `<span class="card-label">${icon(c.kind==='sticker'?'star':'puzzle',22)}<b>${esc(c.name)}</b><small>${esc(c.set.year)}</small></span>`
}
export function cardButton(c,loc,n,slot=''){
  const photo=loc.photo,copy=c.copies[loc.index],active=n>loc.index
  const title=c.name+(loc.back?c.pos?' · Checklist':' · Back':'')+(c.copies.length>1?' · Copy '+(loc.index+1):'')
  const rotation=loc.back?copy.backRotate:copy?.rotate||0
  return `<button class="pocket print${active?'':' absent'}" data-act="card" data-id="${c.id}" data-photo="${photo||''}" title="${esc(title)}" aria-label="${esc((slot?slot+'. ':'')+title)}. ${plural(n,'copy','copies')}.">
    ${photo?thumb(photo,'',rotation===180?'upside':''):placeholder(c)}
    ${n>1&&active?'<span class="badge">×'+n+'</span>':''}
    ${active?'':'<span class="badge">Removed</span>'}
  </button>`
}
function sleeve(model,p,page,index){
  const label=(page.added?'Added cards':page.extra?'Extra cards':'Page')+' '+(index+1)
  return `<section class="sleeve" aria-label="${label}">
    <div class="sockets">${page.slots.map((loc,i)=>`<div class="pouch">${loc?cardButton(model.byId.get(loc.id),loc,quantity(model.byId.get(loc.id),p),'Pocket '+(i+1)):''}</div>`).join('')}</div>
    <div class="number"><span>${label}</span></div>
  </section>`
}
export function empty(model,p){
  if(p.readOnly)return `<section class="blank">${mascot}
    <div><h2>This binder is empty.</h2>
      <p>You can browse the catalogue or open your own binder.</p>
      ${action('catalogue','Browse cards','catalogue','primary')}
      ${action('my','Open mine','user','textlink')}</div>
  </section>`
  return `<section class="blank">
    ${mascot}
    <div><h2>Ready for your first card?</h2>
    <p>Find your cards in the catalogue. Tap <strong>+</strong> to add each one.</p>
    ${action('catalogue','Browse cards','catalogue','primary')}
    ${!p.owner&&!p.readOnly?action('visit','View '+model.album.owner+'’s binder','eye','textlink'):''}
    </div>
  </section>`
}
export function binder(model,p,state){
  const pages=makePages(model,p,state.order)
  state.pageMax=pages.length
  if(!pages.length){state.page=0;return empty(model,p)}
  const step=state.spread?2:1
  let index=Math.min(pages.length-1,Math.max(0,state.page||0))
  index-=index%step
  state.page=index
  const short=window.innerWidth/parseFloat(getComputedStyle(document.documentElement).fontSize)<23
  const choices=[]
  for(let i=0;i<pages.length;i+=step){
    const end=step===2&&pages[i+1]?'–'+(i+2):''
    const label=pages[i].extra?'Extras ':pages[i].added?'Added ':end?'Pages ':'Page '
    choices.push([i,(short?'':label)+(i+1)+end+(state.spread?' of ':short?'/':' / ')+pages.length])
  }
  const controls=`<div class="page-steps">
    ${action('prev','Previous page','left','bevel',false,index?'':'disabled')}
    ${select('jump','Go to page',choices,index,'jump')}
    ${action('next','Next page','right','bevel',false,index+step>=pages.length?'disabled':'')}
  </div>`
  const visible=pages.slice(index,index+step)
  const spread=state.spread&&pages.length>1
  return `<div class="book-tools">
    <div class="sorter">${select('book-sort','Sort the binder',sortChoices,state.order,'sort','sort')}</div>
    ${controls}
    <div class="find">${action('find','Find a card','search','bevel')}</div>
  </div>
  <div class="desk">
    <div class="book ${spread?'spread':'single'}" id="book">
      <div class="rings" aria-hidden="true"><i></i><i></i><i></i></div>
      ${visible.map((page,i)=>sleeve(model,p,page,index+i)).join('')}
      ${spread&&visible.length===1?`<div class="sleeve end-paper" aria-hidden="true">${brand}</div>`:''}
    </div>
  </div>
  <div class="hint">${icon('zoom',20)} <span>Tap a card to see it up close. <span class="swipe-hint">Swipe to turn the page.</span></span></div>`
}

function seriesRows(model,p){
  return Object.keys(model.series).map(id=>{
    const cards=model.cards.filter(c=>c.series===id&&c.kind==='sticker')
    const count=cards.filter(c=>quantity(c,p)>0).length
    return {id,set:model.series[id],count,n:cards.length}
  }).filter(s=>s.n)
}
export function checklistLabel(model,p,series){
  const rows=seriesRows(model,p)
  const focus=rows.find(s=>s.id===series)
  const full=rows.filter(r=>r.count===r.n)
  const badge=focus?esc(focus.set.name)+' · '+focus.count+' of '+focus.n:
    full.length===1?esc(full[0].set.name)+' complete!':full.length?full.length+' sets complete!':''
  return `${icon('list',19)} <span>Sticker checklists</span>${badge?' <small>'+(focus&&focus.n!==focus.count?'':icon('check',16))+' '+badge+'</small>':''}`
}
export function seriesIndex(model,p,series){
  const set=model.series[series]
  return `<div class="simple">
    ${set?`<h2>${esc(set.name)} · ${set.year}</h2><p>${esc(set.history)}</p><p>${esc(set.rarity)}</p>`:''}
    <p>Each design counts once. Choose a series to see all its stickers.</p>
    <div class="checklist-grid">${seriesRows(model,p).map(({id,set,count,n})=>`<button class="set-meter" data-act="filter" data-series="${id}" data-show="stickers">
      <span>${esc(set.name)} · ${set.year}</span><b>${count===n?icon('check',17):''} ${count} / ${n}</b>
      <i><u style="width:${100*count/n}%"></u></i>
    </button>`).join('')}</div></div>`
}
export function catalogue(model,p,f){
  const sets=[['','All series'],...Object.entries(model.series).map(([id,s])=>[id,s.name+' · '+s.year])]
  if(model.cards.some(c=>!c.series))sets.push(['other','Series unknown'])
  const filters=[['all','All cards'],['owned','In my binder'],['missing','Missing'],['extras','Duplicates'],['stickers','Stickers'],['pieces','Puzzle cards'],['unknown','Unpriced in binder']]
  if(p.readOnly)filters[1][1]='In the binder'
  return `<div class="filters">
    <label class="field search">${icon('search')}<input type="search" id="query" placeholder="Find a card or product" aria-label="Search names, brands or years" value="${esc(f.query)}" autocomplete="off"></label>
    ${select('series','Filter by series',sets,f.series,'sets')}
    ${select('show','Show cards',filters,f.show,'show','filter')}
    ${select('order','Sort the catalogue',sortChoices,f.order,'sort','sort')}
    </div>
    <div id="results">
      <div class="result-top">
        <button id="checklists" data-act="checklists" aria-haspopup="dialog">${checklistLabel(model,p,f.series)}</button>
        <div id="pager"></div>${action('reset-filters','Reset','turn','textlink')}
      </div>
      <div id="cards"></div><div class="result-bottom"></div>
    </div>`
}
export function results(model,p,f){
  const cards=filterCards(model,p,f)
  const size=f.size
  if(f.start>=cards.length)f.start=Math.floor((cards.length-1)/size)*size
  f.start=Math.max(0,f.start)
  const rows=cards.slice(f.start,f.start+size)
  const n=cards.length
  f.nextId=cards[f.start+rows.length]?.id
  const paged=n>size || f.start>0
  const count=paged?(f.start+1)+'–'+(f.start+rows.length)+' of '+n+' cards':plural(n,'card')
  const pager=paged?`<div class="list-pager">${action('back-list','Previous cards','left','bevel',false,f.start?'':'disabled')}<span>${count}</span>${action('more-list','Next cards','right','bevel',false,f.start+size<n?'':'disabled')}</div>`:`<strong>${count}</strong>`
  const entries=n?rows.map(c=>entry(model,p,c,f.show)).join(''):
    `<div class="no-results"><h2>No matches</h2><p>Try part of the name or clear the filters.</p>${action('reset-filters','Show all cards','turn','bevel')}</div>`
  return {pager,entries,count,paged}
}
export function entry(model,p,c,show){
  const n=quantity(c,p)
  const unpriced=show==='unknown'
  const index=unpriced?Math.max(0,c.copies.findIndex((_,i)=>i<n && cents(quoteFor(model,c,i,p))==null)):0
  const copy=c.copies[index]
  const target='data-id="'+c.id+'" data-photo="'+(index?copy?.photo||'':'')+'"'
  const tag=c.pos?'Piece '+c.pos:c.number?'#'+c.number:''
  return `<article class="entry" data-entry="${c.id}">
    <button class="row-photo" aria-label="Inspect ${esc(c.name)}" data-act="card" ${target}>
      ${copy?thumb(copy.photo,'',copy.rotate===180?'upside':''):`<span class="no-photo">${icon(c.kind==='sticker'?'list':'puzzle',29)}<small>No photo</small></span>`}
    </button>
    <div class="row-details">
      <button class="card-title" data-act="card" ${target}>${esc(c.name)}</button>
      <div class="card-set">${esc(c.set.name)}${tag&&!c.pos?' · '+esc(tag):''}${c.set.year?' · '+c.set.year:''}</div>
      <div class="row-controls">
        <div class="unit" data-unit="${c.id}" data-index="${index}">${unitLabel(model,c,n,p,index)}</div>
        ${countControl(c,n,p.readOnly)}
      </div>
    </div>
  </article>`
}
export function unitLabel(model,c,n,p,index=0){
  const price=cents(quoteFor(model,c,index,p))
  if(price==null)return '<span class="unpriced">Unpriced</span>'
  const row=subtotal(model,c,n,p)
  const basis=n>1 && (row.priced<n || row.cost!==n*price)?'copy 1':'each'
  return '<b>'+dollars(price)+'</b> <small>'+basis+'</small>'
}
