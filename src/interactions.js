import {announce} from './ui.js'
const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)')
export const reduced=()=>motionPreference.matches
export function animate(el,frames,ms=280,delay=0){
  if(!el || !el.animate || reduced())return
  return el.animate(frames,{duration:ms,easing:'cubic-bezier(.3,0,.22,1)',fill:'backwards',delay})
}
export function turn(direction){
  const el=document.getElementById('book')
  if(!el)return
  const leaves=el.querySelectorAll('.sleeve')
  const leaf=leaves[direction>0?leaves.length-1:0]
  leaf.style.transformOrigin=direction<0?'right center':'left center'
  animate(leaf,[
    {transform:'perspective(1400px) rotateY('+(-65*direction)+'deg)',opacity:.25},
    {transform:'perspective(1400px) rotateY('+(3*direction)+'deg)',opacity:1,offset:.8},
    {transform:'perspective(1400px) rotateY(0)',opacity:1}
  ],380)
}
// Keep the old photo on screen until the new side faces the reader.
export function flip(before,after,direction){
  if(!before||!after?.animate||reduced())return
  const side=before.querySelector('.rotated')
  before.textContent=''
  before.appendChild(side)
  before.classList.add('outgoing')
  before.setAttribute('aria-hidden','true')
  after.parentNode.appendChild(before)
  const angle=direction*89.9
  const flat='perspective(980px) rotateY(0deg) scale(1)'
  const edge=a=>'perspective(980px) rotateY('+a+'deg) scale(.79)'
  const half=190
  const outgoing=before.animate([{transform:flat,opacity:1},{transform:edge(angle),opacity:1}],
    {duration:half,easing:'ease-in'})
  outgoing.onfinish=()=>before.remove()
  after.animate([{transform:edge(-angle),opacity:0},{transform:edge(-angle*.94),opacity:1,offset:.04},{transform:flat,opacity:1}],
    {duration:half+40,delay:half,easing:'ease-out',fill:'backwards'})
}
export function pop(el){
  animate(el,[{transform:'scale(1)'},{transform:'scale(1.26)'},{transform:'scale(1)'}],300)
}
export function onSwipe(root,change){
  let start=null,ignoreClick=0
  root.addEventListener('touchstart',event=>{
    const point=event.touches[0]
    start=event.touches.length===1&&event.target.closest('#book')?{x:point.clientX,y:point.clientY}:null
  },{passive:true})
  root.addEventListener('touchcancel',()=>{start=null},{passive:true})
  root.addEventListener('touchend',event=>{
    if(!start)return
    const point=event.changedTouches[0]
    const dx=point.clientX-start.x,dy=point.clientY-start.y
    start=null
    if(Math.abs(dx)>54&&Math.abs(dx)>1.65*Math.abs(dy)){
      ignoreClick=Date.now()+330
      change(dx<0?1:-1)
    }
  },{passive:true})
  root.addEventListener('click',e=>{
    if(Date.now()<ignoreClick&&e.target.closest('.pocket')){e.preventDefault();e.stopImmediatePropagation()}
  },true)
}
export function copyLink(input){
  const fallback=()=>{
    input.focus()
    input.select()
    input.setSelectionRange(0,input.value.length)
    try{if(document.execCommand('copy')){announce('Link copied.',true);return}}catch{}
    announce('Select Copy to keep this link.',true)
  }
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(input.value).then(()=>announce('Link copied.',true),fallback)
  else fallback()
}
