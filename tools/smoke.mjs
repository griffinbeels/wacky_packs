// Exercise the public entry point with an isolated temporary browser profile.
import {chromium} from 'playwright-core'
import {strict as assert} from 'node:assert'
import {existsSync,mkdirSync} from 'node:fs'
import {preview} from './serve.mjs'

const binaries=[
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser',
  process.env.PROGRAMFILES+'\\Google\\Chrome\\Application\\chrome.exe',
  chromium.executablePath()
]
const executablePath=binaries.find(p=>p&&existsSync(p))
assert(executablePath,'Install Chrome or set CHROME_PATH to a Chromium browser.')
const errors=[],requests=new Set()
const snap=process.env.ALBUM_SCREENSHOTS
const remote=process.env.ALBUM_URL
const local=remote?null:await preview(0,'/wacky_packs/')
const url=remote||local.url
let browser
const a=act=>'[data-act="'+act+'"]'
function monitor(page){
  page.setDefaultTimeout(remote?20000:6000)
  page.on('console',msg=>{if(['error','warning'].includes(msg.type()))errors.push(msg.type()+' '+msg.text())})
  page.on('pageerror',err=>errors.push(err.message))
  page.on('response',r=>{
    requests.add(r.url())
    if(r.status()>=400)errors.push(r.status()+' '+r.url())
  })
  page.on('requestfailed',r=>{
    const why=r.failure()?.errorText
    // Navigating away while an image decodes cancels the old request.
    if(why==='net::ERR_ABORTED'&&r.resourceType()==='image')return
    errors.push(why+' '+r.url())
  })
  return page
}
async function newPage(width,height,options={}){
  return monitor(await browser.newPage({viewport:{width,height},hasTouch:width<800,isMobile:width<800,...options}))
}
async function photo(page,id){
  if(!snap)return
  mkdirSync(snap,{recursive:true})
  await page.evaluate(()=>document.fonts.ready)
  await page.waitForTimeout(410)
  await page.screenshot({path:snap+'/'+id+'.png'})
}
async function layout(page,id){
  // Measure final touch targets after the entrance animation settles.
  await page.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{}))))
  const info=await page.evaluate(()=>{
    const clientWidth=document.documentElement.clientWidth
    const dialog=document.querySelector('.dialog .body')
    const problems=[]
    if(document.body.scrollWidth>clientWidth+1)problems.push('body extends past the screen')
    if(dialog&&dialog.scrollWidth>dialog.clientWidth+2)problems.push('dialog scrolls sideways')
    const root=dialog||document.querySelector('#root')
    for(const e of root.querySelectorAll('button,select,input')){
      if(!e.getClientRects().length||e.closest('.pan'))continue
      const r=e.getBoundingClientRect()
      if(r.left< -2||r.right>clientWidth+2)problems.push(e.outerHTML.slice(0,92)+' outside viewport')
      if((r.height<43.95||r.width<43.95)&&e.closest('.counter,.tabs,.tools,.book-tools,.image-controls,.stage-head'))problems.push('Small '+e.outerHTML.slice(0,55))
    }
    return problems
  })
  assert.deepEqual(info,[],id)
  await photo(page,id)
}
async function ready(page,selector){
  await page.waitForSelector(selector)
  await page.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all([...document.images].map(img=>img.decode().catch(()=>null)))
  })
  const missing=await page.evaluate(()=>Array.from(document.images).filter(img=>!img.naturalWidth).map(img=>img.src))
  assert.deepEqual(missing,[])
}
async function greet(page,name='Kimmery',answer='mom'){
  await page.goto(url)
  await ready(page,'#your-name')
  await page.fill('#your-name',name)
  await page.click('.open-book')
  if(answer){
    assert.match(await page.innerText('#hello'),/Are you Griffin's mom/)
    await page.click(a(answer))
  }
  await ready(page,'.tabs')
}
async function close(page){
  await page.locator('.dialog '+a('close')).first().click()
  await page.waitForFunction(()=>!history.state?.albumDialog||history.state.level===1)
}
async function mobile(){
  const page=await newPage(375,740)
  await page.goto(url)
  await layout(page,'phone-welcome')
  await page.fill('#your-name','  a KIMberly  ')
  await page.click('.open-book')
  await layout(page,'phone-question')
  await page.click(a('mom'))
  await ready(page,'#book')
  assert.equal(await page.innerText('.mast h1'),'Welcome Kim!')
  assert.match(await page.innerText('#quick'),/324 cards.+4 puzzles complete.+569\.05/s)
  assert.equal(await page.locator('.pocket').count(),9)
  assert.equal(await page.locator('#jump option').count(),41)
  assert.equal(await page.locator('#book img').first().getAttribute('src'),'photos/t/6148-1.webp')
  assert(![...requests].some(h=>h.endsWith('/evidence.js')||h.match(/\/photos\/\d/)),'Detail content loaded on entry')
  await layout(page,'phone-binder')
  await page.tap(a('next'))
  assert.equal(await page.inputValue('#jump'),'1')
  await page.tap(a('prev'))
  assert.equal(await page.inputValue('#jump'),'0')
  const session=await page.context().newCDPSession(page)
  const box=await page.locator('#book').boundingBox()
  const y=box.y+90
  for(const [type,x] of [['touchStart',285],['touchMove',220],['touchMove',110],['touchEnd',0]]){
    await session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]})
  }
  await page.waitForFunction(()=>document.querySelector('#jump')?.value==='1')
  await page.reload()
  assert.equal(await page.inputValue('#jump'),'1')
  await page.selectOption('#jump','40')
  assert.equal(await page.locator('.pocket').count(),8)
  await page.selectOption('#book-sort','high')
  assert.equal(await page.locator('.pocket').first().getAttribute('data-id'),'6148-1')
  await page.selectOption('#book-sort','newest')
  assert.match(await page.locator('.pocket img').first().getAttribute('src'),/619[012]-/)
  await page.selectOption('#book-sort','binder')
  await page.selectOption('#jump','0')
  await page.tap('.pocket[data-id="6148-1"]')
  await ready(page,'.specimen img')
  await layout(page,'phone-card')
  assert.match(await page.innerText('.notes'),/Early printing/)
  const pad=await page.locator('.card-pad').boundingBox()
  const tx=pad.x+pad.width*.4,ty=pad.y+pad.height*.4
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:tx,y:ty}]})
  await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:tx+52,y:ty+31}]})
  await page.waitForFunction(()=>+document.querySelector('.glare').style.opacity>.12)
  await photo(page,'phone-drag')
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await page.waitForFunction(()=>document.querySelector('.glare').style.opacity==='0')
  if(await page.locator(a('motion')).count()){
    await page.tap(a('motion'))
    await page.waitForSelector(a('motion')+'[aria-pressed=true]')
    await page.evaluate(()=>{
      for(const [beta,gamma] of [[15,0],[27,17]])window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{beta,gamma}))
    })
    await page.waitForFunction(()=>+document.querySelector('.glare').style.opacity>.1)
    await page.tap(a('motion'))
    await page.evaluate(()=>{DeviceOrientationEvent.requestPermission=async()=>'denied'})
    await page.tap(a('motion'))
    await page.waitForFunction(()=>document.getElementById('toast').textContent.includes('No tilt signal'))
  }
  await page.tap(a('rotate'))
  assert.equal(await page.locator('.rotated.wide').count(),1)
  await page.tap(a('zoom'))
  await ready(page,'#zoom-photo')
  await page.tap(a('larger'))
  assert.equal(await page.innerText('#zoom-label'),'250%')
  await photo(page,'phone-zoom')
  await page.goBack()
  await ready(page,'.specimen')
  await page.tap('.dialog '+a('more'))
  assert.equal(await page.innerText('.dialog .amount'),'2')
  await page.tap('.dialog '+a('quantity'))
  await page.fill('#amount','3')
  await page.click('#quantity-form [type=submit]')
  await page.waitForFunction(()=>document.querySelector('.dialog .amount')?.textContent==='3')
  await page.tap('.dialog '+a('less'))
  assert.match(await page.innerText('#card-total'),/140\.00 for 2/)
  await page.click('.sale-details summary')
  await ready(page,'.sale a')
  assert.equal(await page.locator('.sale').count(),5)
  await page.goBack()
  await ready(page,'#book')
  await page.reload()
  assert.match(await page.innerText('#quick'),/325 cards.+639\.05/s)
  await page.click(a('share'))
  await layout(page,'phone-share')
  const link=await page.inputValue('#share-link')
  assert(link.startsWith(url+'#view='))
  await close(page)
  const friend=await newPage(360,640)
  await greet(friend,'Kim','other')
  assert.match(await friend.innerText('#quick'),/0 cards/)
  await friend.goto(link)
  await ready(friend,'.readonly')
  assert.match(await friend.innerText('#quick'),/325 cards/)
  await friend.tap(a('catalogue'))
  assert.equal(await friend.locator('.counter').count(),0)
  await friend.tap('.readonly '+a('my'))
  assert.match(await friend.innerText('#quick'),/0 cards/)
  await friend.close()
  await page.click(a('profile'))
  const download=page.waitForEvent('download')
  await page.click(a('download'))
  const file=await (await download).path()
  await close(page)
  await page.click(a('catalogue'))
  await page.click('[data-for="6148-1"] '+a('less'))
  assert.match(await page.innerText('#quick'),/324 cards/)
  await page.click(a('profile'))
  await page.setInputFiles('#file',file)
  await page.waitForSelector(a('restore'))
  await page.click('.simple '+a('close'))
  assert.match(await page.innerText('#quick'),/324 cards/)
  await page.setInputFiles('#file',file)
  await page.click(a('restore'))
  await page.waitForFunction(()=>document.querySelector('#quick').textContent.includes('325 cards'))
  await page.close()
  console.log('Phone entry, touch, page memory, motion, zoom, sales, sharing and backup passed.')
}
async function desktop(){
  const page=await newPage(1440,900)
  await greet(page,'Kim')
  assert.equal(await page.locator('.pocket').count(),18)
  await layout(page,'wide-binder')
  await page.keyboard.press('ArrowRight')
  assert.equal(await page.inputValue('#jump'),'2')
  await page.keyboard.press('ArrowLeft')
  await page.click(a('catalogue'))
  await ready(page,'.entry')
  await layout(page,'wide-catalogue')
  assert.match(await page.innerText('#checklists summary'),/Original Series 2 complete/)
  await page.fill('#query','kool aid')
  assert.match(await page.innerText('#results'),/Kook-Aid/)
  await page.fill('#query','')
  await page.selectOption('#series','os1')
  await page.selectOption('#show','missing')
  const thirteenth=await page.evaluate(()=>{
    const cards=window.WACKY_DATA.cards
    return cards.filter(c=>c.series==='os1'&&!c.copies.length)[12].id
  })
  await page.locator('.entry '+a('more')).first().click()
  await page.locator(a('more-list')).first().click()
  assert.equal(await page.locator('.entry').first().getAttribute('data-entry'),thirteenth)
  await page.locator(a('reset-filters')).first().click()
  await page.selectOption('#order','oldest')
  assert.match(await page.locator('.card-set').first().innerText(),/1973/)
  await page.selectOption('#order','newest')
  assert.match(await page.locator('.card-set').first().innerText(),/2005/)
  await page.selectOption('#order','high')
  assert.equal(await page.locator('.card-title').first().innerText(),'Choke Wagon')
  await page.locator('.card-title').first().click()
  await layout(page,'wide-detail')
  await page.keyboard.press('ArrowRight')
  assert.notEqual(await page.innerText('#dialog-title'),'Choke Wagon')
  await page.keyboard.press('Escape')
  await page.waitForSelector('.dialog',{state:'hidden'})
  await page.click(a('puzzles'))
  await ready(page,'.board-grid')
  await layout(page,'wide-puzzles')
  assert.equal(await page.locator('.board-grid .seal.done').count(),4)
  await page.click('[data-act=puzzle][data-id=worm]')
  await ready(page,'.assembly')
  await layout(page,'wide-worm')
  await page.click('.assembly [data-id=worm-1]')
  await page.click(a('flip'))
  assert.match(await page.locator('.specimen img').getAttribute('src'),/6180-3/)
  await page.selectOption('#copy-menu','1')
  assert.equal(await page.locator(a('flip')).count(),0)
  await page.goBack()
  await ready(page,'.assembly')
  await page.click(a('expand-puzzle'))
  await ready(page,'#zoom-photo')
  assert.equal(await page.locator('#zoom-photo img').count(),9)
  await page.keyboard.press('Escape')
  await page.waitForSelector('.assembly')
  await close(page)
  await page.click(a('value'))
  await ready(page,'.totals')
  await layout(page,'wide-value')
  await page.click('[data-show=unknown]')
  await page.click('[data-entry=big-baddy-9] .card-title')
  assert.match(await page.innerText('.each'),/Unpriced/)
  assert.match(await page.locator('.specimen img').getAttribute('src'),/6169-5/)
  await close(page)
  await page.click(a('binder'))
  await page.selectOption('#jump','28')
  await page.click('[data-photo="6177-1"]')
  await page.click(a('flip'))
  await close(page)
  await page.click('[data-photo="6177-1"]')
  assert.match(await page.locator('.specimen img').getAttribute('src'),/6177-1/)
  await close(page)
  await page.close()
  console.log('Desktop spreads, keyboard, catalogue, puzzles, unpriced copies and value passed.')
}
async function guests(){
  const page=await newPage(320,568,{reducedMotion:'reduce'})
  await page.goto(url)
  await layout(page,'small-welcome')
  await page.fill('#your-name','Sam')
  await page.click('.open-book')
  await layout(page,'small-empty')
  await page.click('.blank '+a('catalogue'))
  await layout(page,'small-catalogue')
  await page.fill('#query','Choke Wagon')
  await page.click('.entry '+a('more'))
  await page.click('.entry '+a('more'))
  await page.reload()
  assert.match(await page.innerText('#quick'),/2 cards/)
  await page.click('.pocket')
  assert.equal(await page.locator(a('shine')).count(),0)
  await layout(page,'small-detail')
  await close(page)
  await page.click(a('profile'));await page.click(a('switch'))
  await page.fill('#your-name','Kim');await page.click('.open-book');await page.click(a('mom'))
  await layout(page,'small-binder')
  for(const name of ['catalogue','puzzles','value']){
    await page.click(a(name));await layout(page,'small-'+name)
  }
  await page.close()
  const limited=await newPage(360,660)
  await limited.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage denied')}}))
  await greet(limited,'Kim')
  await limited.waitForSelector('.notice')
  await limited.click(a('catalogue'))
  await limited.locator(a('more')).first().click()
  assert.match(await limited.innerText('#quick'),/325 cards/)
  await limited.close()
  console.log('Small screens, empty binders, reduced motion and storage denial passed.')
}
try{
  browser=await chromium.launch({headless:true,executablePath})
  for(const test of [mobile,desktop,guests]){
    try{await test()}catch(err){console.error(test.name,err);errors.push(test.name+' failed')}
  }
  assert.deepEqual(errors,[])
  console.log('Browser verified '+url+' · '+requests.size+' unique resources, zero console, page or request errors.')
}finally{
  await browser?.close()
  local?.server.close()
}
