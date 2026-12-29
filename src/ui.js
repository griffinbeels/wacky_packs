export function escape(value) {
  return String(value==null?'':value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
}

const paths = {
  binder:'<rect x="3" y="3" width="17" height="18" rx="2"/><path d="M8 3v18M2 8h3m-3 8h3m6-9h6m-6 4h4"/>',
  catalogue:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  puzzle:'<path d="M3 4h6a3 3 0 1 1 6 0h5v6a3 3 0 1 1 0 5v6h-6a3 3 0 1 0-5 0H3v-6a3 3 0 1 0 0-5z"/>',
  dollar:'<circle cx="12" cy="12" r="10"/><path d="M15.5 8H10a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8.5M12 6v12"/>',
  plus:'<path d="M5 12h14M12 5v14"/>', minus:'<path d="M5 12h14"/>',
  right:'<path d="m9 5 7 7-7 7"/>',left:'<path d="m15 5-7 7 7 7"/>',
  arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',down:'<path d="m6 9 6 6 6-6"/>',
  pen:'<path d="m3 21 1-6L16.5 2.5a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20zM14 5l5 5M4 15l5 5"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2z"/>',
  share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-4m0 10-6-4"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  eye:'<path d="M2 12C6 3 18 3 22 12 18 21 6 21 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  save:'<path d="M4 3h13l4 4v14H3V3zM7 3v6h9V3M8 21v-8h8v8"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5"/>',
  upload:'<path d="M12 16V4M6 10l6-6 6 6M3 16v5h18v-5"/>',
  close:'<path d="M5 5l14 14M5 19 19 5"/>',
  check:'<path d="m3 12 6 6L21 5"/>',
  flip:'<path d="m8 6-5 5 5 5M4 11h10a6 6 0 0 1 0 12M14 18V2h7v7"/>',
  turn:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
  zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6M10 7v6"/>',
  motion:'<rect x="6" y="3" width="12" height="18" rx="2" transform="rotate(20 12 12)"/><path d="M2 9q-2 5 0 8m20-3q2-5 0-8m-13 11 2 .7"/>',
  light:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  link:'<path d="m10 14 4-4m-5 0-3 3a4 4 0 0 0 6 6l3-3m0-2 3-3a4 4 0 0 0-6-6L9 8"/>',
  external:'<path d="M13 3h8v8m0-8L11 13m-2-8H4v15h15v-5"/>',
  sort:'<path d="M4 6h10M4 11h7m-7 5h4m10-13v17m-4-4 4 4 4-4"/>',
  filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  help:'<circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 3v.1"/>',
  heart:'<path d="M12 21C10 18 2 14 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 6-8 10-10 13Z" fill="currentColor"/>',
  star:'<path d="m12 2 3 6 7 1-5 5 1.5 7-6.5-3-6.5 3L7 14 2 9l7-1z" fill="currentColor"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 15H3V3h12v1"/>',
  expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  mail:'<path d="M2 5h20v14H2zM2 5l10 9 10-9"/>'
}
export const icon=(name,size=21)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`
export const link=(url,title)=>/^https?:\/\//i.test(url)?`<a href="${escape(url)}" rel="noopener noreferrer" target="_blank">${escape(title)} ${icon('external',15)}</a>`:''
export const plural=(count,what,more=what+'s')=>count+' '+(count===1?what:more)
export const dollars=cents=>cents==null?'—':'$'+(cents/100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,',')
export const photoSrc=(id,full=false)=>'photos/'+(full?'':'t/')+id+'.webp'
export const thumb=(id,alt='',cls='')=>`<img class="${cls}" src="${photoSrc(id)}" alt="${escape(alt)}" width="250" height="350" decoding="async" draggable="false">`
export const action=(cmd,title,art,cls='bevel',text=true,extra='')=>`<button class="${cls}" type="button" data-act="${cmd}" aria-label="${escape(title)}" title="${escape(title)}" ${extra}>${art?icon(art):''}${text?'<span>'+escape(title)+'</span>':''}</button>`
export function announce(value,toast=false) {
  document.getElementById('messages').textContent=value
  if (!toast) return
  const el=document.getElementById('toast')
  el.hidden=false
  el.textContent=value
  clearTimeout(announce.timer)
  announce.timer=setTimeout(()=>{el.hidden=true},3700)
}
export function countControl(card,quantity,readonly=false) {
  if(readonly) return `<strong class="noedit">${plural(quantity,'copy','copies')}</strong>`
  return `<div class="counter" role="group" aria-label="${escape(card.name)} quantity" data-for="${card.id}">
    ${action('less','Remove one '+card.name,'minus','step',false,quantity<=0?'disabled':'')}
    <button class="amount" data-act="quantity" aria-label="${escape(card.name)} quantity, ${quantity}. Enter a number.">${quantity}</button>
    ${action('more','Add one '+card.name,'plus','step',false,quantity>=999?'disabled':'')}
  </div>`
}
