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

async function generalAlbum(){
  const page=await newPage(375,740)
  await page.goto(url)
  await ready(page,'#your-name')
  const album=await page.evaluate(()=>window.WACKY_DATA.album)
  await page.fill('#your-name',album.owner)
  await page.click('.open-book')
  assert.equal(await page.textContent('#hello'),album.question)
  await page.click(a('mom'))
  await ready(page,'.tabs')
  assert.equal(await page.textContent('.mast h1'),'Welcome '+album.owner+'!')
  await layout(page,'album-open')
  await page.click(a('catalogue'))
  await ready(page,'.entry')
  const count=()=>page.locator('.entry .amount').first().textContent().then(Number)
  const n=await count()
  await page.locator('.entry '+a('more')).first().click()
  assert.equal(await count(),n+1)
  await page.locator('.entry '+a('less')).first().click()
  assert.equal(await count(),n)
  for(const section of ['puzzles','value','binder']){
    await page.click(a(section))
    await layout(page,'album-'+section)
  }
  await page.click(a('share'))
  const link=await page.inputValue('#share-link')
  await page.goto(link)
  await ready(page,'.readonly')
  assert.equal(await page.locator('.counter').count(),0)
  await page.close()
  console.log('Personal greeting, catalogue, pages, value, puzzles and link passed.')
}

try{
  browser=await chromium.launch({headless:true,executablePath})
  const suite=new URL('./smoke-fixture.mjs',import.meta.url)
  const tests=existsSync(suite)?(await import(suite.href)).scenarios({newPage,url,a,photo,ready,layout,requests}):[generalAlbum]
  for(const test of tests){
    try{await test()}catch(err){console.error(test.name,err);errors.push(test.name+' failed')}
  }
  assert.deepEqual(errors,[])
  console.log('Browser verified '+url+' · '+requests.size+' unique resources, zero console, page or request errors.')
}finally{
  await browser?.close()
  local?.server.close()
}
