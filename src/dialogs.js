import {escape as esc,icon,action,announce,link} from './ui.js'
import {cardRoom,cardPhoto,art,cardTotal} from './card.js'
import {boardRoom,picture} from './collection.js'
import {bindSales} from './evidence.js'
import {bindTilt} from './tilt.js'
import {about,profile,sharing,confirmRestore,numberForm} from './settings.js'
import {quantity} from './model.js'
import {seriesIndex} from './album.js'
import {animate,flip} from './interactions.js'

const $=id=>document.getElementById(id)
const focusable='button:not(:disabled),select,input:not([hidden]),textarea,a[href],summary'
function arrange(el){
  if(!el)return
  const tiles=el.querySelectorAll('.tile')
  tiles.forEach((tile,i)=>{
    const x=i%3-1,y=Math.floor(i/3)-1
    animate(tile,[
      {transform:`translate(${x*17}%,${y*17}%) rotate(${(i%2?1:-1)*8}deg) scale(.72)`,opacity:.44},
      {transform:'translate(0,0) rotate(0) scale(1)',opacity:1}
    ],540,37*((i*7)%9))
  })
}
function showZoom(model,p,view){
  let image
  if(view.full)image=`<img class="full-puzzle" src="${esc(view.board.preview.file)}" alt="${esc(view.board.name)} complete puzzle">`
  else if(view.board)image=picture(model,p,view.board).split('photos/t/').join('photos/')
  else{
    const card=model.byId.get(view.loc.id)
    const {photo,angle}=cardPhoto(card,view.loc)
    image=art(photo,angle,card.name)
  }
  return `<section class="magnify">
    <div class="magnify-tools">
      ${action('smaller','Zoom out','minus','tool',false)}
      <button data-act="fit" class="bevel" aria-label="Fit picture to screen">Fit</button>
      ${action('larger','Zoom in','plus','tool',false)}
      <span id="zoom-label">100%</span>
      ${view.full?link(view.board.preview.source,'Source'):''}
    </div>
    <div class="pan" tabindex="0" aria-label="Scroll to inspect the enlarged picture"><div id="zoom-photo">${image}</div></div>
  </section>`
}

export function dialogs(model,getProfile,refresh){
  const layer=$('layer'),root=$('root')
  const stack=[]
  const token=String(Date.now())
  let tilt,trigger,priorOverflow='',lastPress=null
  const active=()=>stack[stack.length-1]
  const content=()=>layer.querySelector('.body')
  function zoom(to){
    const pic=$('zoom-photo')
    if(!pic)return
    const area=pic.parentElement
    const wide=!!pic.querySelector('.wide,.landscape')
    const scan=pic.querySelector('.full-puzzle')
    const ratio=scan?.naturalWidth?scan.naturalWidth/scan.naturalHeight:wide?1.4:5/7
    const w=Math.min(area.clientWidth-24,(area.clientHeight-24)*ratio)
    const a=(area.scrollLeft+area.clientWidth/2)/area.scrollWidth
    const b=(area.scrollTop+area.clientHeight/2)/area.scrollHeight
    const level=active().level=Math.max(1,Math.min(5,to))
    pic.style.width=Math.max(1,w*level)+'px'
    $('zoom-label').textContent=(level*100)+'%'
    layer.querySelector('[data-act=smaller]').disabled=level<=1
    layer.querySelector('[data-act=larger]').disabled=level>=5
    area.scrollLeft=area.scrollWidth*a-area.clientWidth/2
    area.scrollTop=area.scrollHeight*b-area.clientHeight/2
  }
  function dragPan(pan){
    let point
    pan.onpointerdown=e=>{
      if(e.pointerType==='touch'||e.button!==0)return
      point={x:e.clientX,y:e.clientY,left:pan.scrollLeft,top:pan.scrollTop}
      pan.setPointerCapture?.(e.pointerId)
    }
    pan.onpointermove=e=>{
      if(!point)return
      pan.scrollLeft=point.left+point.x-e.clientX
      pan.scrollTop=point.top+point.y-e.clientY
    }
    pan.onlostpointercapture=pan.onpointerup=pan.onpointercancel=()=>{point=null}
  }
  function stop(){
    tilt?.destroy()
    tilt=null
  }
  function render(back=false,focusAct='',focusId=''){
    stop()
    const view=active()
    const p=getProfile()
    const card=view.loc?model.byId.get(view.loc.id):null
    let body,title,symbol='binder'
    switch(view.kind){
      case 'card':body=cardRoom(model,p,view);title=card.name;symbol='zoom';break
      case 'puzzle':body=boardRoom(model,p,view.board);title=view.board.name;symbol='puzzle';break
      case 'zoom':body=showZoom(model,p,view);title=view.full?view.board.name+' · Full puzzle':view.board?.name||card.name;symbol='zoom';break
      case 'checklists':body=seriesIndex(model,p,view.series);title='Sticker checklists';symbol='list';break
      case 'about':body=about(model);title='Album help';symbol='help';break
      case 'profile':body=profile(p);title='My binder';symbol='user';break
      case 'share':body=sharing(p);title='Share';symbol='share';break
      case 'restore':body=confirmRestore(model,p,view.restored);title='Open a backup';symbol='upload';break
      case 'quantity':body=numberForm(p,view.card);title='Edit quantity';symbol='pen';break
    }
    const closeTitle=stack.length>1?'Go back':'Close'
    const nested=!!content() && !layer.querySelector('.closing')
    layer.innerHTML=`<div class="shade${nested?' steady':''}">
      <div class="window dialog ${view.kind}-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" tabindex="-1">
        <div class="bar"><span id="dialog-title">${icon(symbol,22)}<span>${esc(title)}</span></span>
          ${action('close',closeTitle,stack.length>1?'left':'close','tool',false)}</div>
        <div class="body" tabindex="0">${body}</div>
      </div>
    </div>`
    bindSales(layer)
    const target=content()
    if(view.kind==='card')tilt=bindTilt(layer.querySelector('.stage'))
    if(view.kind==='puzzle'&&!back)arrange(layer.querySelector('.mosaic'))
    if(view.kind==='zoom'){
      dragPan(layer.querySelector('.pan'))
      zoom(view.level||2)
      if(view.full){
        const scan=layer.querySelector('.full-puzzle')
        const show=()=>{
          if(!scan.isConnected||active()!==view)return
          zoom(view.level)
          animate(scan,[{transform:'scale(.84) rotate(-3deg)',opacity:.4},{transform:'scale(1) rotate(0deg)',opacity:1}],390)
        }
        if(scan.naturalWidth)show()
        else scan.onload=show
      }
    }
    if(back)target.scrollTop=view.scroll||0
    const identity=focusId?'[data-id="'+focusId+'"]':''
    const next=layer.querySelector('[data-act="'+focusAct+'"]'+identity+':not(:disabled)')
    if(view.kind==='quantity'){
      $('amount').focus();$('amount').select()
    }else (next||layer.querySelector('[role=dialog]')).focus({preventScroll:true})
    if(!back&&!focusAct)animate(layer.querySelector('.dialog'),[
      {transform:'translateY(14px) scale(.96)',opacity:.94},{transform:'translateY(0) scale(1)',opacity:1}
    ],240)
  }
  // A tap or click does not focus the button in every browser.
  function open(view,source=document.activeElement){
    if(!stack.length){
      trigger=source
      priorOverflow=document.body.style.overflow
      root.setAttribute('aria-hidden','true')
      root.setAttribute('inert','')
      document.body.style.overflow='hidden'
    }else{
      active().scroll=content().scrollTop
      active().returnAct=source?.dataset.act
      active().returnId=source?.dataset.id
    }
    if(view.kind==='puzzle'&&stack.some(v=>v.kind==='puzzle'&&v.board===view.board)){
      close()
      return
    }
    stack.push(view)
    try{
      history.pushState({albumDialog:token,level:stack.length},'',location.href)
      view.inHistory=true
    }catch{}
    render()
  }
  function hideTo(depth){
    if(depth>=stack.length)return
    stack.length=depth
    if(depth){render(true,active().returnAct,active().returnId);return}
    stop()
    const shade=layer.firstElementChild
    shade.classList.add('closing')
    shade.setAttribute('inert','')
    const exit=animate(shade,[{opacity:1},{opacity:0}],135)
    if(exit)exit.onfinish=()=>shade.remove()
    else shade.remove()
    document.body.style.overflow=priorOverflow
    root.removeAttribute('aria-hidden')
    root.removeAttribute('inert')
    refresh()
    let target=trigger
    if(!target?.isConnected&&trigger?.dataset.id)target=root.querySelector('[data-id="'+trigger.dataset.id+'"]')
    // A quantity edit can move a puzzle between groups or remove a filtered row.
    if(!target?.getClientRects().length)target=root.querySelector('.choice[aria-pressed="true"],#query')||root.querySelector('[aria-current]')
    target?.focus({preventScroll:true})
    trigger=null
  }
  function close(all=false){
    if(!stack.length)return
    const depth=all?0:stack.length-1
    const steps=stack.slice(depth).filter(x=>x.inHistory).length
    hideTo(depth)
    if(steps && history.state?.albumDialog===token)history.go(-steps)
  }
  function move(step){
    const view=active()
    if(view?.kind!=='card'||!view.sequence[view.i+step])return
    view.i+=step
    view.loc={...view.sequence[view.i]}
    view.scroll=0
    render(false,step<0?'prior':'following')
    animate(layer.querySelector('.stand'),[{opacity:.35,transform:'translateX('+(step*23)+'px)'},{opacity:1,transform:'none'}],260)
    announce(model.byId.get(view.loc.id).name)
  }
  function handle(act,source){
    const view=active()
    if(!view)return
    if(act==='following'||act==='prior'){move(act==='following'?1:-1);return}
    if(act==='motion'){tilt?.toggle();return}
    if(act==='shine'){tilt?.play();return}
    if(act==='assemble'){arrange(layer.querySelector('.mosaic'));return}
    if(act==='flip'||act==='rotate'){
      const loc=view.loc
      const before=layer.querySelector('.card-pad')
      if(act==='flip'){loc.back=!loc.back;loc.spin=0}
      else loc.spin=((loc.spin||0)+90)%360
      view.scroll=content().scrollTop
      render(true,act)
      const el=layer.querySelector('.card-pad')
      if(act==='flip'){
        flip(before,el,loc.back?1:-1)
        announce(loc.back?'Back of card':'Front of card')
      }else animate(el,[{transform:'rotate(-90deg) scale(.78)'},{transform:'none'}],360)
    }else if(act==='zoom'||act==='expand-puzzle'){
      open({kind:'zoom',loc:view.loc,board:view.board},source)
    }else if(act==='larger'||act==='smaller'||act==='fit'){
      zoom(act==='fit'?1:view.level+(act==='larger' ? .5 : -.5))
    }
  }
  function change(id,value){
    if(id!=='copy-menu')return
    const view=active()
    view.loc={id:view.loc.id,index:+value}
    render()
    $('copy-menu').focus({preventScroll:true})
  }
  function update(c){
    if(active()?.kind!=='card'||active().loc.id!==c.id)return
    const p=getProfile()
    $('card-total').textContent=cardTotal(model,p,c)
    const extra=$('added-sales')
    if(extra)extra.hidden=quantity(c,p)<=c.copies.length
  }
  window.addEventListener('resize',()=>{if(active()?.kind==='zoom')zoom(active().level)})
  window.addEventListener('popstate',e=>hideTo(e.state?.albumDialog===token?e.state.level:0))
  layer.addEventListener('pointerdown',e=>{lastPress=e.target})
  layer.addEventListener('click',e=>{
    if(e.target.classList.contains('shade')&&lastPress===e.target)close()
    if(e.target.id==='share-link')e.target.select()
  })
  document.addEventListener('keydown',e=>{
    if(!active() || e.defaultPrevented)return
    if(e.key==='Escape'){e.preventDefault();close();return}
    if(e.key==='Tab'){
      const controls=Array.from(layer.querySelectorAll(focusable)).filter(el=>el.getClientRects().length)
      const first=controls[0],last=controls[controls.length-1]
      const at=document.activeElement
      if(!layer.contains(at)||at.matches('[role=dialog]')||(e.shiftKey&&at===first)||(!e.shiftKey&&at===last)){
        e.preventDefault();(e.shiftKey?last:first).focus()
      }
    }else if(active().kind==='card'&&!e.target.matches('input,select,textarea')&&!e.metaKey&&!e.altKey&&!e.ctrlKey){
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
    }
  })
  function sync(){
    if(!active())return
    active().scroll=content().scrollTop
    if(active().kind!=='quantity')render(true)
  }
  return {active,open,close:()=>close(),dismiss:()=>close(true),handle,change,update,sync}
}
