import {indexAlbum,eligible,summarize,filterCards,quantity,setCount,makePages} from './model.js'
import {profiles,fromLink,backup,restore} from './profile.js'
import {welcome} from './welcome.js'
import {routes,shell,binder,catalogue,results,stats,unitLabel,checklistLabel} from './album.js'
import {fitWindow,fitBook,fitCards} from './layout.js'
import {announce} from './ui.js'
import {turn} from './turn.js'
import {pop,onSwipe,copyLink} from './interactions.js'
import {puzzles,value} from './collection.js'
import {dialogs} from './dialogs.js'

const model=indexAlbum(window.WACKY_DATA)
const root=document.getElementById('root')
const store=profiles(model,message=>announce(message,true))
const wide=matchMedia('(min-width:840px)')
const fresh=()=>({query:'',series:'',order:'binder',show:'all',start:0})
const book={spread:wide.matches,page:0,order:'binder'}
let p,tab='binder',section='',filters=fresh(),answer=false,pending='',previous,dirty=false
const ui=dialogs(model,()=>p,refresh)
const $=id=>document.getElementById(id)
const find=(cmd,scope=root)=>scope.querySelector('[data-act="'+cmd+'"]')
const focus=el=>el?.focus({preventScroll:true})

function begin(){
  let selected
  try{selected=fromLink(location.hash,model)}catch(err){announce(err.message,true)}
  load(selected || store.current())
}
function load(profile,ask=false){
  p=profile
  if(p)previous=null
  pending=''
  answer=ask
  tab='binder'
  section=''
  filters=fresh()
  book.page=Number.isInteger(profile?.page)?profile.page:0
  book.order='binder'
  dirty=false
  render()
  window.scrollTo(0,0)
}
function render(){
  if(!p){
    root.innerHTML=welcome(model,answer,pending,previous?.name)
    document.title='Wacky Packages Sticker Album'
    if(answer)focus($('hello'))
    return
  }
  const totals=summarize(model,p)
  const panel=tab==='binder'?binder(model,p,book):tab==='catalogue'?catalogue(model,p,filters):
    tab==='puzzles'?puzzles(model,p,totals,section):value(model,p,totals,section)
  root.innerHTML=shell(model,p,totals,tab,panel,store.isTemporary())
  layout(true)
  document.title=p.name+'’s '+routes[tab][0]+' · Wacky Packages'
}
function layout(initial=false){
  if(!p)return
  fitWindow(root.firstElementChild)
  if(tab==='binder')fitBook($('book'))
  if(tab==='catalogue'){
    const size=fitCards($('cards'))
    if(initial||size!==filters.size){
      if(filters.size&&size!==filters.size)filters.start=Math.floor(filters.start/size)*size
      filters.size=size
      search('',false)
    }
  }
}
function refresh(){
  if(!dirty)return
  dirty=false
  render()
}
function go(target){
  if(!p || !routes[target])return
  const changed=tab!==target
  if(changed)section=''
  tab=target
  render()
  window.scrollTo(0,0)
  if(changed){
    focus(find(target))
    announce(routes[target][0])
  }
}
function search(keepFocus,speak=true){
  if(!p||tab!=='catalogue')return
  const {pager,entries,count,paged}=results(model,p,filters)
  $('pager').innerHTML=pager
  $('cards').innerHTML=entries
  $('cards').className='entry-list'
  const bottom=$('results').querySelector('.result-bottom')
  bottom.innerHTML=paged?pager:''
  if(keepFocus){
    const button=find(keepFocus,$('pager'))
    focus(button&&!button.disabled?button:$('pager').querySelector('button:enabled')||$('query'))
  }
  if(speak)announce(count)
}
function page(newPage,source){
  if(!p||tab!=='binder'||ui.active()||newPage<0||newPage>=book.pageMax||newPage===book.page)return
  const direction=Math.sign(newPage-book.page)
  const before=$('book')
  book.page=newPage
  $('panel').innerHTML=binder(model,p,book)
  fitBook($('book'))
  if(book.order==='binder'){
    p.page=book.page
    store.save(p,{page:true})
  }
  turn(before,$('book'),direction)
  if(source){
    const el=source==='jump'?$('jump'):find(source)
    focus(el?.disabled?$('jump'):el)
  }
  announce($('jump').selectedOptions[0].text)
}
function roll(n,source){
  page(book.page+n*(book.spread?2:1),source)
}
function catalogueWith(args){
  filters={...fresh(),...args}
  go('catalogue')
}

function updateCounts(c,n){
  const tally=summarize(model,p)
  $('quick').innerHTML=stats(tally)
  for(const control of document.querySelectorAll('[data-for="'+c.id+'"]')){
    const value=find('quantity',control)
    value.textContent=n
    value.setAttribute('aria-label',c.name+' quantity, '+n+'. Enter a number.')
    find('less',control).disabled=n===0
    find('more',control).disabled=n===999
    pop(value)
  }
  for(const target of document.querySelectorAll('[data-unit="'+c.id+'"]'))target.innerHTML=unitLabel(model,c,n,p,+target.dataset.index)
  if($('checklists'))$('checklists').innerHTML=checklistLabel(model,p,filters.series)
  if(ui.active())dirty=true
  // Never let filtering move the next +/- under a finger that is still tapping.
  ui.update(c,n,tally)
}
function setQuantity(c,n){
  if(!p||p.readOnly||!c)return
  const before=quantity(c,p)
  const old=c.puzzle?summarize(model,p).puzzles.find(item=>item.board.id===c.puzzle):null
  if(!setCount(c,p,n))return
  const wasTemporary=store.isTemporary()
  store.save(p,{cardId:c.id})
  if(wasTemporary!==store.isTemporary()){
    const notice=$('storage-notice')
    if(notice)notice.hidden=!store.isTemporary()
  }
  updateCounts(c,n)
  const finished=old && n===1 && before===0 && old.missing.length===1 && old.missing[0]===c.pos
  announce(finished?c.board.name+' is complete!':c.name+' · '+n+(n===1?' copy':' copies'),finished)
}
function startSharingView(hash){
  // File downloads also work without permission to change the browser URL.
  ui.dismiss()
  try{history.replaceState(null,'',location.href.split('#')[0]+hash)}catch{}
  load(hash?fromLink(hash,model):store.current())
}
function download(){
  const blob=new Blob([JSON.stringify(backup(model,p),null,2)],{type:'application/json'})
  const el=document.createElement('a')
  el.href=URL.createObjectURL(blob)
  el.download='wacky-binder-'+new Date().toISOString().slice(0,10)+'.json'
  document.body.appendChild(el);el.click();el.remove()
  setTimeout(()=>URL.revokeObjectURL(el.href),3500)
}
function upload(file){
  if(!file)return
  if(file.size>1024*1024){announce('Choose a small binder backup file.',true);return}
  const reader=new FileReader()
  reader.onload=()=>{
    try{
      const restored=restore(model,JSON.parse(reader.result))
      ui.open({kind:'restore',restored})
    }catch{announce('This backup does not fit this album. Your binder is unchanged.',true)}
  }
  reader.onerror=()=>announce('Could not open that file. Your binder is unchanged.',true)
  reader.readAsText(file)
}
function openCard(button){
  const id=button.dataset.id
  const loc={id,index:0,...model.byPhoto.get(button.dataset.photo)}
  let sequence
  const parent=ui.active()
  if(parent?.kind==='puzzle')sequence=parent.board.cards.concat(parent.board.list||[]).map(c=>({id:c.id,index:0}))
  else if(tab==='binder')sequence=makePages(model,p,book.order).reduce((a,b)=>a.concat(b.slots.filter(Boolean)),[])
  else if(tab==='catalogue')sequence=filterCards(model,p,filters).map(c=>({id:c.id,index:0}))
  else sequence=[loc]
  let i=sequence.findIndex(x=>x.id===id&&(!loc.photo||x.photo===loc.photo))
  if(i<0){sequence=[loc];i=0}
  ui.open({kind:'card',sequence,i,loc},button)
}
document.addEventListener('submit',event=>{
  event.preventDefault()
  if(event.target.id==='name-form'){
    pending=$('your-name').value.trim()
    if(!pending){announce('Enter a name.',true);$('your-name').focus();return}
    if(eligible(pending,model.album)){answer=true;render();return}
    load(store.load(pending,false))
  }else if(event.target.id==='quantity-form'){
    const n=$('amount').valueAsNumber
    if(Number.isInteger(n)&&n>=0&&n<=999){setQuantity(ui.active().card,n);ui.close()}
  }
})
document.addEventListener('click',async event=>{
  const el=event.target.closest('[data-act]')
  if(!el||el.disabled||event.defaultPrevented)return
  const {act,id}=el.dataset
  if(ui.active()&&root.contains(el))return
  if(act==='about'){ui.open({kind:'about'},el);return}
  if(act==='visit'){startSharingView('#album');return}
  if(act==='resume'){load(previous);return}
  if(act==='my'){startSharingView('');return}
  if(act==='mom'||act==='other'){load(store.load(pending,act==='mom'));return}
  if(act==='back-name'){answer=false;render();$('your-name').focus();return}
  if(act==='close'){ui.close();return}
  if(!p)return
  if(routes[act]){go(act);return}
  if(act==='profile'||act==='share'){ui.open({kind:act},el);return}
  if(act==='switch'){
    previous=p
    ui.dismiss()
    load(null)
    $('your-name').focus()
    return
  }
  if(act==='download'){download();return}
  if(act==='upload'){$('file').click();return}
  if(act==='restore'){
    const next=ui.active().restored
    store.save(next)
    ui.dismiss();load(next)
    announce('Your backup is open.',true);return
  }
  if(act==='copy'){copyLink($('share-link'));return}
  if(act==='send'){
    try{await navigator.share({title:p.name+'’s Wacky Packages binder',url:$('share-link').value})}
    catch(err){if(err.name!=='AbortError')copyLink($('share-link'))}
    return
  }
  if(act==='checklists'){ui.open({kind:'checklists',series:filters.series},el);return}
  if(act==='find'){catalogueWith({show:'owned'});$('query').focus();return}
  if(act==='reset-filters'){catalogueWith({});return}
  if(act==='prev'||act==='next'){roll(act==='next'?1:-1,act);return}
  if(act==='more-list'||act==='back-list'){
    const next=act==='more-list'&&filters.nextId?
      filterCards(model,p,filters).findIndex(c=>c.id===filters.nextId):-1
    filters.start=next>=0?next:filters.start+(act==='more-list'?1:-1)*filters.size
    search(act)
    if(!root.querySelector('.fitted'))$('results').scrollIntoView({block:'start'})
    return
  }
  if(act==='less'||act==='more'||act==='quantity'){
    const c=model.byId.get(el.closest('[data-for]').dataset.for)
    if(act==='quantity')ui.open({kind:'quantity',card:c},el)
    else setQuantity(c,quantity(c,p)+(act==='more'?1:-1))
    return
  }
  if(act==='card'){openCard(el);return}
  if(act==='section'){
    section=el.dataset.key
    for(const button of root.querySelectorAll('.choice'))button.setAttribute('aria-pressed',String(el===button))
    for(const group of root.querySelectorAll('[data-section]'))group.hidden=group.dataset.section!==section
    return
  }
  if(act==='reveal'){
    const board=model.boards.concat(model.modern).find(b=>b.id===id)
    if(board?.preview)ui.open({kind:'zoom',board,level:1,full:true},el)
    return
  }
  if(act==='puzzle'){ui.open({kind:'puzzle',board:model.boards.find(b=>b.id===id)},el);return}
  if(act==='filter'){
    ui.dismiss()
    catalogueWith({series:el.dataset.series||'',show:el.dataset.show||'all',order:el.dataset.order||'binder'})
    return
  }
  ui.handle(act,el)
})
document.addEventListener('input',event=>{
  if(event.target.id==='query'){filters.query=event.target.value;filters.start=0;search()}
})
document.addEventListener('change',event=>{
  const {id,value}=event.target
  if(id==='jump')page(+value,'jump')
  else if(id==='book-sort'){
    book.order=value;book.page=value==='binder'?p.page:0
    render();focus($('book-sort'))
  }else if(['series','show','order'].includes(id)){
    filters[id]=value;filters.start=0
    if(id==='series')$('checklists').innerHTML=checklistLabel(model,p,value)
    search()
  }else if(id==='file'){upload(event.target.files[0]);event.target.value=''}
  else ui.change(id,value)
})
document.addEventListener('keydown',event=>{
  if(event.defaultPrevented||ui.active()||event.metaKey||event.altKey||event.ctrlKey)return
  if(event.key==='Escape'&&!p){
    if(answer){answer=false;render();$('your-name').focus()}
    else if(previous)load(previous)
  }
  if(!p||tab!=='binder'||event.target.matches('input,textarea,select'))return
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
    event.preventDefault()
    const dir=event.key==='ArrowLeft'?-1:1
    roll(dir,dir>0?'next':'prev')
  }
})
onSwipe(root,roll)
wide.addListener(event=>{
  book.spread=event.matches
  if(p&&tab==='binder'&&!ui.active())render()
  else if(p)dirty=true
})
let resize
window.addEventListener('resize',()=>{
  cancelAnimationFrame(resize)
  resize=requestAnimationFrame(()=>layout())
})
window.addEventListener('storage',e=>{
  const latest=store.changed(p,e.key)
  if(!latest)return
  p.counts=latest.counts
  if(ui.active()){
    dirty=true
    ui.sync()
  }else render()
  announce('Another tab updated this binder.')
})
window.addEventListener('hashchange',()=>{ui.dismiss();begin()})
begin()
