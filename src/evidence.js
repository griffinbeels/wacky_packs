import {escape as esc,dollars,link,plural} from './ui.js'
import {cents} from './model.js'

export function date(iso){
  if(!iso)return 'Date unknown'
  const [year,month,day]=iso.split('-')
  return month&&day?['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+month-1]+' '+(+day)+', '+year:year
}
export function evidence(model,key,whole=false){
  const q=model.market.quotes[key]
  if(!q)return '<p>No reliable sale found. This item stays out of the total.</p>'
  const src=model.market.sources[q.source]
  const priced=cents(q)!=null
  const count=q.samples||1
  const method=q.kind==='asking'?'Asking price only':!priced?'No close match':q.proxy?'From similar sales':count>1?'Median sale price':'One recorded sale'
  const range=q.low!=null&&q.low!==q.high?dollars(Math.round(q.low*100))+' to '+dollars(Math.round(q.high*100)):''
  return `<section class="market">
    <h3>${whole?'Full puzzle sales':'Price history'}</h3>
    ${priced?`<p><b>${method} · ${dollars(cents(q))}</b> <span class="currency">USD</span></p>
      <p>${plural(count,'sale')}${range?' from '+range:''}. Latest sale on ${date(q.date)}.</p>`:`<p><b>${method}.</b> ${whole?'':'Left out of the total.'}</p>`}
    ${q.note?'<p>'+esc(q.note)+'</p>':''}
    ${priced&&q.samples?`<details class="sale-details" data-sales="${key}">
      <summary>See ${q.proxy?'similar sales':'sale records'} (${count})</summary>
      <div class="sale-list">Loading sales…</div>
    </details>`:q.url?'<p>'+link(q.url,'Check the listing')+'</p>':''}
    ${src?`<div class="market-link">${link(src.url,src.title)}</div>`:''}
  </section>`
}

let pending
function loadSales(){
  if(window.WACKY_SALES)return Promise.resolve(window.WACKY_SALES)
  if(pending)return pending
  pending=new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src='evidence.js'
    script.onload=()=>window.WACKY_SALES?resolve(window.WACKY_SALES):reject()
    script.onerror=reject
    document.head.appendChild(script)
  })
  return pending
}
export function bindSales(dialog){
  for(const details of dialog.querySelectorAll('[data-sales]')){
    details.addEventListener('toggle',async ()=>{
      if(!details.open)return
      const el=details.querySelector('.sale-list')
      try {
        const all=await loadSales()
        const sales=all[details.dataset.sales]
        el.innerHTML=sales.map(q=>`<div class="sale"><div>${link(q.url,dollars(Math.round(q.usd*100)))} <time>${date(q.date)}</time></div>${esc(q.condition||'No grade given')}</div>`).join('')+
          '<p>Condition describes the card that sold. Some sellers reuse their listing pages.</p>'
      }catch{
        pending=null
        el.textContent='Could not load the sale details. Open the link below to check the source.'
      }
    })
  }
}

const sourceNames={
  'nslists.com':'Jeff Allender’s checklist','lostwackys.com':'Lost Wackys','wackypackages.org':'Wacky Packages archive','wackypacks.com':'Wacky Packages archive'
}
export function sources(urls){
  const distinct=Array.from(new Set(urls.filter(Boolean)))
  if(!distinct.length)return ''
  return `<details class="sources"><summary>Sources and pictures</summary>${distinct.map(url=>{
    let name=''
    try{
      const u=new URL(url)
      const domain=u.hostname.replace(/^www\./,'')
      const tail=u.pathname.split('/').filter(Boolean).pop()||''
      name=(sourceNames[domain]||domain)+' · '+decodeURIComponent(tail).replace(/\.(html?|php|jpg)$/,'').replace(/[_-]+/g,' ')
    }catch{return ''}
    return link(url,name)
  }).join('')}</details>`
}
