import {quantity,quoteFor,priceKey,subtotal,cents,posNames} from './model.js'
import {escape as esc,icon,action,dollars,plural,photoSrc,countControl} from './ui.js'
import {select} from './album.js'
import {evidence,sources} from './evidence.js'
import {reduced} from './interactions.js'

export function art(photo,angle,name,full=true){
  return `<span class="rotated ${angle%180?'wide':''}"><img class="art rot${angle||0}" draggable="false"
    src="${photoSrc(photo,full)}" width="750" height="1050" alt="${esc(name)}"></span>`
}
export function cardPhoto(c,loc){
  const copy=c.copies[loc.index]
  const angle=loc.back?copy?.backRotate:copy?.rotate
  return {photo:loc.back?copy?.back:copy?.photo,angle:((angle||0)+(loc.spin||0))%360}
}

function stage(model,p,c,view){
  const {loc,sequence,i}=view
  const copy=c.copies[loc.index]
  const {photo,angle}=cardPhoto(c,loc)
  const spot=model.byPhoto.get(photo)
  const where=spot?'Page '+(spot.page+1)+' · Pocket '+spot.slot:''
  const copies=c.copies.length>1?select('copy-menu','Select a photographed copy',c.copies.map((x,i)=>[i,
    'Copy '+(i+1)+' of '+c.copies.length+(x.marked?' · Marked':x.uncertain?' · Check back':'')]),loc.index):''
  const buttons=photo?`<div class="image-controls">
    ${copy?.back?action('flip','Flip','flip','bevel'):''}
    ${action('rotate','Turn the card','turn','bevel',false)}
    ${action('zoom','Zoom in','zoom','bevel',false)}
    ${!reduced()?action('shine','Move the light','light','bevel',false):''}
    ${window.DeviceOrientationEvent&&window.isSecureContext&&navigator.maxTouchPoints?action('motion','Tilt with your phone','motion','bevel',false,'aria-pressed="false"'):''}
  </div>`:''
  return `<div class="stage">
    <div class="stage-head">
      ${sequence.length>1?action('prior','Previous card','left','tool',false,i<=0?'disabled':''):''}
      <span>${spot?(p.owner?'':'Sample · ')+where:sequence.length>1?(i+1)+' / '+sequence.length:'Checklist entry'}</span>
      ${sequence.length>1?action('following','Next card','right','tool',false,i>=sequence.length-1?'disabled':''):''}
    </div>
    <div class="stand${copy?.back?' paired':''}">
      ${photo?`<div class="card-pad ${angle%180?'sideways':''}">
        <div class="specimen">
          ${art(photo,angle,c.name+(loc.back?c.pos?', checklist side':', back':''))}
          <div class="laminate"><div class="glare"></div></div>
        </div>
      </div>`:
      `<div class="no-image">${icon(c.pos?'puzzle':'list',42)}<b class="display">${esc(c.name)}</b>There is no photo for this card.</div>`}
    </div>
    ${buttons}
    ${photo?`<p class="drag-help">Drag the card to change the light.</p>`:''}
    ${copies?`<div class="copy-choices">${copies}</div>`:''}
  </div>`
}
export function cardTotal(model,p,c){
  const n=quantity(c,p)
  if(!n)return p.readOnly?'Outside this binder.':'Tap + to add this card.'
  const row=subtotal(model,c,n,p)
  return row.priced?
    dollars(row.cost)+' for '+(row.priced===n?plural(n,'copy','copies'):row.priced+' of '+n+' copies'):
    'No price for '+plural(n,'copy','copies')+'.'
}

function facts(model,p,c,copy){
  const rare=c.rarity||(c.pos?c.short?'Printed less often':'Regular print':'')
  const variant=copy?.variant||c.variant
  const product=c.product||c.board?.product
  const badges=[c.number?'#'+c.number:null,rare,variant,c.pos?posNames[c.pos]:null,
    copy?.marked?'Handwritten marks':null,copy?.uncertain||c.confidence==='uncertain'?'Check the back':
    c.confidence==='likely'?'Likely edition':null].filter(Boolean)
  const puzzle=c.board
  const set=c.set
  return `<section class="card-about">
    ${badges.length?`<div class="tags">${badges.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`:''}
    ${product?`<p><b>Based on</b> ${esc(product)}</p>`:''}
    ${c.note?`<p>${esc(c.note)}</p>`:''}
    ${copy?.note?`<p>${esc(copy.note)}</p>`:''}
    ${copy&&!copy.back&&c.kind==='sticker'?'<p class="side-note">Only the sticker front was photographed.</p>':''}
    ${puzzle?`<p>${esc(puzzle.story)}</p>
      ${c.pos?`<p>Piece ${c.pos} goes at the ${posNames[c.pos].toLowerCase()}. ${c.short?'Fewer copies of this position fit on the printing sheet.':''}</p>`:
      '<p>The picture side is hidden. This card counts toward the binder but cannot fill a known puzzle position.</p>'}
      ${copy?.back?'<p>The checklist and the picture are on the same card. Both photos count as one copy.</p>':''}
      ${action('puzzle','See '+puzzle.name,'puzzle','textlink',true,'data-id="'+c.puzzle+'"')}`:''}
    </section>
    ${set.history?`<section class="history"><h3>${esc(set.name)}</h3>
      <p>${esc(set.history)}</p>${set.rarity?'<p>'+esc(set.rarity)+'</p>':''}
      ${action('filter','All cards in this series','catalogue','textlink',true,'data-series="'+c.series+'"')}</section>`:''}
    ${sources([...(c.sources||[]),...(set.sources||[]),puzzle?.url,puzzle?model.album.printingSource:null])}`
}

export function cardRoom(model,p,view){
  const c=model.byId.get(view.loc.id)
  const copy=c.copies[view.loc.index]
  const n=quantity(c,p)
  const key=priceKey(c,view.loc.index,p)
  const q=quoteFor(model,c,view.loc.index,p)
  const reference=cents(q)
  const title=p.owner&&(c.copies.length>1||key!==c.price)?'This photo':'Each'
  return `<div class="inspector">
    ${stage(model,p,c,view)}
    <div class="notes">
      <div class="series-year">${esc(c.set.name)} · ${esc(c.set.released)}</div>
      <h2>${esc(c.name)}</h2>
      <div class="counted">
        <div class="each"><strong>${reference==null?'Unpriced':dollars(reference)}</strong>
          <small>${reference==null?'No match':title+' · '+(q.proxy?'Estimate':'USD')}</small>
        </div>
        <div class="count-block">${countControl(c,n,p.readOnly)}</div>
      </div>
      <div class="card-total" id="card-total">${esc(cardTotal(model,p,c))}</div>
      ${!p.owner&&copy?`<p class="side-note">This example photo is from ${esc(model.album.owner)}’s binder. Your quantity is separate.</p>`:''}
      ${facts(model,p,c,copy)}
      ${evidence(model,key)}
      ${p.owner&&key!==c.price?`<section id="added-sales"${n<=c.copies.length?' hidden':''}>
        <h3>Extra copies</h3>
        <p>Copies you add beyond the photos use the standard price for this design.</p>
        ${evidence(model,c.price)}
      </section>`:''}
    </div>
  </div>`
}
