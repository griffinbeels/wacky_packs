// The desktop window stays in place. Phones and large text use the natural document height.
export function fitWindow(frame){
  const normalText=parseFloat(getComputedStyle(document.documentElement).fontSize)<=18
  const fit=normalText&&innerWidth>=840&&innerHeight>=580
  frame.classList.toggle('fitted',fit)
  if(fit&&frame.querySelector('#panel').clientHeight<250)frame.classList.remove('fitted')
}

export function fitBook(book){
  if(!book)return
  book.style.width=''
  if(!book.closest('.fitted'))return
  // Measure the real cover, ring gap and sleeve borders. Only the pockets grow with width.
  const desk=book.parentNode
  const style=getComputedStyle(desk)
  const available=desk.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)
  const room=available-book.offsetHeight
  const leaves=book.classList.contains('spread')?2:1
  if(room<0)book.style.width=Math.floor(book.offsetWidth+room*leaves/1.395)+'px'
}

export function fitCards(list){
  const area=list.parentNode
  if(!list.closest('.fitted')){
    list.removeAttribute('style')
    return 12
  }
  const gap=10
  const width=area.clientWidth
  const height=area.clientHeight-area.querySelector('.result-top').offsetHeight
  const scale=parseFloat(getComputedStyle(list).fontSize)/16
  const columns=Math.max(1,Math.min(4,Math.floor((width+gap)/(311*scale+gap))))
  const rows=Math.max(1,Math.min(5,Math.floor((height+gap)/(128*scale+gap))))
  const columnWidth=(width+gap)/columns-gap
  const rowHeight=(height+gap)/rows-gap
  const photo=Math.floor(Math.min((rowHeight-16)/1.4,columnWidth-238*scale,118))
  list.style.gridTemplateColumns='repeat('+columns+',minmax(0,1fr))'
  list.style.gridTemplateRows='repeat('+rows+',minmax(0,1fr))'
  list.style.setProperty('--thumb',photo+'px')
  return rows*columns
}
