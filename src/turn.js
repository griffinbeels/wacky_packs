import {reduced} from './interactions.js'

// The page underneath stays still. Only the lifted sheet has two visible sides.
// Render the motion with inert copies so the new page remains the sole focus target.
function copySheet(source){
  const sheet=source.cloneNode(true)
  sheet.removeAttribute('aria-label')
  for(const button of sheet.querySelectorAll('button')){
    const print=document.createElement('span')
    print.className=button.className.replace('pocket ','')
    while(button.firstChild)print.appendChild(button.firstChild)
    button.replaceWith(print)
  }
  return sheet
}

function splitSheet(source){
  const sheet=copySheet(source)
  // Keep the original order as the nine pockets move into the three columns.
  return {cells:sheet.querySelectorAll('.pouch'),label:sheet.querySelector('.number')}
}

function layer(parent,cls){
  const el=document.createElement('div')
  el.className=cls
  parent.appendChild(el)
  return el
}

function face(hinge,sheet,column,reverse){
  const side=layer(hinge,'foil'+(reverse?' reverse':''))
  const sockets=layer(side,'sockets')
  const index=reverse?2-column:column
  for(let i=0;i<3;i++)sockets.appendChild(sheet.cells[i*3+index])
  if(index===1)side.appendChild(sheet.label)
  return layer(side,'reflection')
}

// The stiff cards stay flat. The clear plastic flexes at the two vertical seams
// as the outside edge lifts, then trails the middle column across the rings.
const rotation=[0,-2,-12,-32,-64,-104,-136,-158,-171,-178,-180]
const single=[0,-1,-5,-13,-27,-45,-66,-84,-99,-110,-115]
const inner=[0,-3,-5,-3,5,13,15,10,6,1,0]
const outer=[0,-6,-10,-5,7,18,16,13,9,4,0]

export function turn(before,book,direction){
  if(!before||!book?.animate||reduced())return
  const outgoing=before.querySelectorAll(':scope > .sleeve')
  const incoming=book.querySelectorAll(':scope > .sleeve')
  if(!incoming.length||incoming.length!==outgoing.length)return
  const spread=incoming.length===2
  const next=direction>0
  const right=spread?1:0
  const front=splitSheet(next?outgoing[right]:incoming[right])
  const back=spread?splitSheet(next?incoming[0]:outgoing[0]):null
  const rect=book.getBoundingClientRect()
  const page=incoming[right].getBoundingClientRect()
  // The outside cover has no pockets on the last odd spread.
  const sample=incoming[0]
  const content=sample.querySelector('.sockets').getBoundingClientRect()
  const axis=spread?book.clientWidth/2:book.querySelector('.rings').offsetLeft
  const gap=page.left-rect.left-book.clientLeft-axis
  const top=page.top-rect.top-book.clientTop
  const pad=content.left-sample.getBoundingClientRect().left
  const moving=layer(book,'turn')
  moving.setAttribute('aria-hidden','true')
  moving.setAttribute('inert','')
  moving.style.top=top+'px'
  moving.style.height=page.height+'px'
  // Leave the page edge visible above the desk, within the bottom of the window.
  const clearance=book.closest('.fitted')?innerHeight-page.bottom-6:43
  const lift=Math.max(22,Math.min(55,clearance))
  moving.style.perspective=Math.ceil((page.width+gap)*(1+page.height/(2*lift)))+'px'
  moving.style.setProperty('--gap',gap+'px')
  moving.style.setProperty('--pad',pad+'px')
  moving.style.setProperty('--axis',axis+'px')
  moving.style.setProperty('--sheet',page.width+'px')
  const timing={duration:spread?780:610,direction:next?'normal':'reverse',fill:'both',easing:'linear'}
  if(spread||!next){
    const resting=copySheet(outgoing[next?0:right])
    resting.classList.add('resting')
    resting.style.left=(next?axis-gap-page.width:axis+gap)+'px'
    moving.appendChild(resting)
  }
  const shadow=layer(moving,'turn-shadow')
  shadow.animate((spread?rotation:single).map((angle,i)=>({
    transform:'scaleX('+Math.cos(Math.PI*angle/180)+')',
    opacity:[0,.12,.28,.39,.46,.48,.45,.31,.22,.09,0][i]
  })),timing)

  let hinge=moving,turning
  for(let col=0;col<3;col++){
    hinge=layer(hinge,'fold column-'+col)
    hinge.style.width=(content.width/3+(col===0?gap+pad:col===2?pad:0))+'px'
    const path=[spread?rotation:single,inner,outer][col]
    const bend=hinge.animate(path.map(degrees=>({transform:'rotateY('+degrees+'deg)'})),timing)
    if(!col)turning=bend
    for(const reverse of back?[false,true]:[false]){
      const shine=face(hinge,reverse?back:front,col,reverse)
      shine.animate([
        {opacity:0,transform:'translateX(70%)'},
        {opacity:.78,transform:'translateX(0)'},
        {opacity:0,transform:'translateX(-68%)'}
      ],timing)
    }
  }
  book.classList.add('paging')
  // Keyboard navigation into the new pockets settles the sheet immediately.
  function settle(){
    book.removeEventListener('focusin',settle)
    moving.remove()
    book.classList.remove('paging')
  }
  turning.onfinish=turning.oncancel=settle
  book.addEventListener('focusin',settle)
}
