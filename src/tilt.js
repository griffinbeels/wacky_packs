// Move only the selected photograph. Stop painting once the paper comes to rest.
import {announce} from './ui.js'
import {reduced} from './interactions.js'

const clamp=v=>Math.max(-1,Math.min(1,v))
export function bindTilt(stage){
  const card=stage.querySelector('.specimen')
  const light=stage.querySelector('.glare')
  const button=stage.querySelector('[data-act=motion]')
  let x=0,y=0,tX=0,tY=0,frame=0,box=null,press=null,sensor=false,origin=null
  let stopped=false,watch=0,sweep=0

  function draw(time){
    if(stopped)return
    frame=0
    if(sweep){
      const progress=Math.min(1,Math.max(0,(time-sweep)/1050))
      tX=-Math.sin(2*Math.PI*progress)*.94
      tY=Math.sin(Math.PI*progress)*.64
      if(progress>=1){sweep=0;tX=tY=0}
    }
    x+=(tX-x)*.27
    y+=(tY-y)*.27
    if(Math.abs(tX-x)<.003)x=tX
    if(Math.abs(tY-y)<.003)y=tY
    const strength=Math.min(1,Math.sqrt(x*x+y*y))
    const factor=reduced()?0:1
    card.style.transform='perspective(1050px) rotateX('+(-y*13*factor)+'deg) rotateY('+(x*17*factor)+'deg) translateZ('+(strength*14*factor)+'px)'
    card.style.boxShadow=(-6*x)+'px '+(7-5*y)+'px '+(13+strength*12)+'px #030c329e,0 0 0 1px #29212b'
    light.style.opacity=String(strength*.63)
    light.style.transform='translate('+x*28+'%,'+y*27+'%) rotate('+(x*17-30)+'deg)'
    if(sweep||x!==tX||y!==tY)frame=requestAnimationFrame(draw)
  }
  function target(a,b){
    tX=clamp(a);tY=clamp(b)
    if(!frame&&!stopped)frame=requestAnimationFrame(draw)
  }
  function glide(e){
    if(press){
      if(e.pointerId!==press.id)return
      const dx=(e.clientX-press.x)/box.width,dy=(e.clientY-press.y)/box.height
      target(press.a+dx*2.55,press.b+dy*2.55)
    }else if(e.pointerType==='mouse'&&!sensor&&!reduced()){
      sweep=0
      box=box||surface.getBoundingClientRect()
      target((e.clientX-box.left)/box.width*2-1,(e.clientY-box.top)/box.height*2-1)
    }
  }
  function release(){
    press=null
    box=null
    if(!sensor&&!sweep)target(0,0)
  }
  const surface=stage.querySelector('.card-pad')
  if(!surface)return {destroy(){},toggle(){},play(){}}
  surface.onpointerdown=e=>{
    if(press||e.button>0)return
    sweep=0
    box=surface.getBoundingClientRect()
    press={id:e.pointerId,x:e.clientX,y:e.clientY,a:x,b:y}
    surface.setPointerCapture?.(e.pointerId)
  }
  surface.onpointermove=glide
  surface.onpointerleave=()=>{if(!press)release()}
  surface.onlostpointercapture=surface.onpointercancel=surface.onpointerup=release
  function orient(e){
    if(!sensor || press || sweep || !Number.isFinite(e.beta) || !Number.isFinite(e.gamma))return
    clearTimeout(watch)
    const angle=screen.orientation?.angle??window.orientation??0
    if(!origin||angle!==origin.angle)origin={angle,b:e.beta,g:e.gamma}
    const a=angle*Math.PI/180
    const horizontal=(e.gamma-origin.g)/26
    const vertical=(e.beta-origin.b)/26
    target(Math.cos(a)*horizontal+Math.sin(a)*vertical,Math.cos(a)*vertical-Math.sin(a)*horizontal)
  }
  function off(){
    clearTimeout(watch)
    window.removeEventListener('deviceorientation',orient)
    origin=null
    sensor=false
    if(button)button.setAttribute('aria-pressed','false')
    target(0,0)
  }
  function hide(){
    if(document.hidden){sweep=0;off()}
  }
  document.addEventListener('visibilitychange',hide)
  function unavailable(){
    off()
    announce('No tilt signal. Drag the card to move the light.',true)
  }
  return {
    play(){
      if(reduced()){announce('Drag the card to move the light.',true);return}
      sweep=performance.now()||1
      target(0,0)
    },
    async toggle(){
      if(sensor){off();announce('Phone tilt off.',true);return}
      const orientation=window.DeviceOrientationEvent
      if(!orientation||!window.isSecureContext){unavailable();return}
      try{
        if(orientation.requestPermission&&(await orientation.requestPermission())!=='granted'){
          unavailable();return
        }
        if(stopped)return
        sweep=0
        origin=null
        sensor=true
        button.setAttribute('aria-pressed','true')
        window.addEventListener('deviceorientation',orient)
        watch=setTimeout(unavailable,2500)
        announce('Tilt your phone to move the light.',true)
      }catch{if(!stopped)unavailable()}
    },
    destroy(){
      stopped=true
      off()
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',hide)
    }
  }
}
