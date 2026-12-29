import {escape,icon,thumb,action} from './ui.js'
export const brand = '<img class="logo" src="art/wacky-packages.png" width="288" height="272" alt="Wacky Packages">'
export const mascot = '<img class="worm" src="art/worm.webp" width="458" height="458" alt="">'

export function welcome(data,confirm=false,previous='',returnName='') {
  const {album}=data
  const covers=matchMedia('(min-width:901px)').matches?album.cover.map(id=>thumb(id)).join(''):''
  return `<main class="splash">
    <div class="fan" aria-hidden="true">${covers}</div>
    <section class="window invite" role="dialog" aria-modal="true" aria-labelledby="hello">
      <div class="bar"><span>${icon('binder',23)} Wacky Packages Sticker Album</span>${action('about','About this album','help','tool',false)}</div>
      <div class="inside">
        <div class="cover rays">
          <div class="wire"><i></i><i></i><i></i></div>
          <div class="speckle"></div>
          ${brand}
          <span class="cover-title">Sticker Album</span>
          ${mascot}
          <span class="twinkle a"></span><span class="twinkle b"></span><span class="twinkle c"></span>
          <span class="twinkle d"></span>
        </div>
        <div class="sign-in">
          <div class="eyebrow">${icon('star',14)} <b>Collector’s Club</b> ${icon('star',14)}</div>
          ${confirm?`<h1 id="hello" tabindex="-1">${escape(album.question)}</h1>
            <p>Choose Yes to open ${escape(album.owner)}’s collection. Choose No for your own binder.</p>
            <div class="answers">
              ${action('mom','Yes','check','primary')}
              ${action('other','No','user','bevel')}
            </div>
            ${action('back-name','Change name','left','textlink')}`:
          `<h1 id="hello">What’s your name?</h1>
          <form id="name-form">
            <label class="field" for="your-name">${icon('pen',23)}
              <input id="your-name" type="text" name="name" maxlength="36" autocomplete="given-name" autocapitalize="words" enterkeyhint="go" required placeholder="Your first name" value="${escape(previous)}">
            </label>
            <button class="primary open-book" type="submit">Open my binder ${icon('arrow',25)}</button>
          </form>
          <div class="or"><span>or</span></div>
          ${returnName?action('resume','Back to '+returnName+'’s binder','left','textlink visitor'):action('visit','View '+album.owner+'’s binder','eye','textlink visitor')}`}
        </div>
      </div>
      <div class="statusline">${icon('save',17)} <span>Your binder saves on this device.</span><i></i></div>
    </section>
  </main>`
}
