import {summarize,quantity} from './model.js'
import {shareURL} from './profile.js'
import {escape as esc,icon,action,plural,link} from './ui.js'

export function about(model){
  return `<div class="simple about">
    <h2>Wacky Packages</h2>
    <p>${esc(model.album.dedication)} The binder shows the cards in the order they were photographed.</p>
    <h3>Turn a page</h3>
    <p>Swipe across the binder or use the arrows. Tap the page number to jump. Choose the sort button ${icon('sort',18)} for year or price.</p>
    <h3>Look closer</h3>
    <p>Tap a card. Drag it to move the light. Use ${icon('zoom',18)} to read the small print. Flip appears when we have both sides of the same card.</p>
    <h3>Count your cards</h3>
    <p>Use + or − in the catalogue. Tap a number to type a quantity. A picture and its checklist count once. The original binder keeps the photos even if you set a count to zero.</p>
    <h3>Read the dates and prices</h3>
    <p>The year shows when the series came out. The exact day a card was printed is often unknown. Rarity describes a design in that series. A photo alone can’t confirm the condition or the paper backing.</p>
    <h3>Keep a copy</h3>
    <p>Use the person button ${icon('user',18)} to download a backup or switch names. Clearing this browser’s data can erase changes. Each device keeps its own counts.</p>
    <h3>About this album</h3>
    <p>This is a public fan project. The name question picks a binder. It offers no privacy lock. The site has no accounts. Only share a link if you want others to see the name and counts.</p>
    <p>Topps made Wacky Packages. This independent project uses the ${link('https://commons.wikimedia.org/wiki/File:Wacky_packages_logo.png','original wrapper logo')}. The worm is new artwork. The title font is ${link('https://github.com/googlefonts/bangers','Bangers')}.</p>
    <p>Card and price sources appear on each card. See also the ${link(model.album.checklistSource,'checklist archive')}.</p>
    ${model.album.repo?'<p>'+link(model.album.repo,'Make your own album on GitHub')+'</p>':''}
  </div>`
}
export function profile(p){
  return `<div class="simple">
    <h2>${esc(p.name)}’s binder</h2>
    <p>Your changes stay in this browser. Save a backup before you clear it or move to a new phone.</p>
    <div class="stack">
      ${action('download','Download backup','download','primary')}
      ${action('upload','Open a backup','upload')}
      <input type="file" id="file" accept="application/json,.json" hidden>
      ${action('switch','Switch collector','user')}
    </div>
    <p class="side-note">Enter the same name on this device to return to your binder.</p>
  </div>`
}
export function sharing(p){
  const url=shareURL(location.href,p)
  const offline=location.protocol==='file:'
  return `<div class="simple">
    <h2>Share this binder</h2>
    ${offline?'<p>Open the website to make a link that works on another device.</p>':
    `<p>Anyone with this link can see ${esc(p.name)}’s name and the current quantities. They can look through the cards and prices. They can’t change your copy.</p>
    <label class="link-field">View-only link<input readonly type="url" id="share-link" value="${esc(url)}"></label>
    <div class="stack">
      ${navigator.share?action('send','Share link','share','primary'):''}
      ${action('copy','Copy link','copy',navigator.share?'bevel':'primary')}
    </div>
    <p class="side-note">${url.length>1900?'Some apps may shorten a long link. Check that it opens. ':''}Send a new link after changing quantities.</p>`}
  </div>`
}
export function confirmRestore(model,p,next){
  const count=summarize(model,next).n
  const current=next.owner===p.owner&&p.name.toLowerCase()===next.name.toLowerCase()
  return `<div class="simple"><h2>Open this backup?</h2>
    <p>The file contains <b>${esc(next.name)}’s ${plural(count,'card')}</b>.</p>
    <p>It will replace the saved counts for ${esc(next.name)}’s ${next.owner?'photo':'personal'} binder in this browser.
      ${current?'You have '+plural(summarize(model,p).n,'card')+' here now.':'Your current binder will stay saved.'}</p>
    <div class="stack">${action('restore','Replace saved counts','upload','primary')}
      ${action('close','Cancel','close')}</div>
  </div>`
}
export function numberForm(p,c){
  return `<form class="simple" id="quantity-form"><h2>How many copies?</h2>
    <p>${esc(c.name)}</p>
    <label class="link-field">Number of copies
      <input type="number" id="amount" min="0" max="999" step="1" value="${quantity(c,p)}" inputmode="numeric" required></label>
    <p class="side-note">Enter 0 to remove this card from the count.</p>
    <div class="stack">
      <button class="primary" type="submit">${icon('check')}<span>Save quantity</span></button>
      ${action('close','Cancel','close')}
    </div>
  </form>`
}
