(()=>{var _=["","Top left","Top middle","Top right","Middle left","Center","Middle right","Bottom left","Bottom middle","Bottom right"];function Je(e){var a,l;let s=new Map,t=new Map,n=new Map(e.pages.map((i,d)=>[i.id,d]));for(let i=0;i<e.cards.length;i++){let d=e.cards[i];s.set(d.id,d),d.slot=i,d.set=e.series[d.series]||{name:"Series unknown",released:"Date unknown"},d.board=e.boards[d.puzzle],d.words=ye([d.name,d.product,d.variant,d.number,d.set.name,d.set.year,(a=d.board)==null?void 0:a.name,d.pos&&_[d.pos],d.kind,d.puzzle?"puzzle checklist":""].filter(Boolean).join(" ")),d.copies.forEach((p,u)=>{for(let b of[p.photo,p.back].filter(Boolean)){let[$,k]=b.split("-");t.set(b,{id:d.id,photo:b,index:u,back:b===p.back,page:n.get($),slot:+k})}})}let r=Object.keys(e.boards).map(i=>({id:i,...e.boards[i],cards:_.slice(1).map((d,p)=>s.get(i+"-"+(p+1))),list:s.get(i+"-list")})),o=[];for(let i of Object.keys(e.album.stickersWithPuzzles||{})){let d=e.album.stickersWithPuzzles[i],p=e.cards.filter(u=>u.series===i);for(let u of Object.keys(d.boards)){let b=d.boards[u].map($=>p.find(k=>k.number===String($)));o.push({series:i,color:u,name:((l=d.names)==null?void 0:l[u])||u,members:b})}}return{...e,byId:s,byPhoto:t,boards:r,modern:o}}function ye(e){return e.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[\u0000-\u002f\u003a-\u0040\u005b-\u0060\u007b-\u009f\u2000-\u206f\u3000-\u303f]/g,"")}function Ve(e,s){let t=ye(e);return s.aliases.map(ye).some(n=>n&&t.includes(n))}function Xe(e,s){return s?e.copies.length:0}function L(e,s){var t;return(t=s.counts[e.id])!=null?t:Xe(e,s.owner)}function Ze(e,s,t){return!Number.isInteger(t)||t<0||t>999||s.readOnly?!1:(t===Xe(e,s.owner)?delete s.counts[e.id]:s.counts[e.id]=t,!0)}function ze(e,s=0,t){let n=(t==null?void 0:t.owner)!==!1&&e.copies[s];return n&&n.price||e.price}function U(e,s,t=0,n){return e.market.quotes[ze(s,t,n)]}var I=e=>e&&Number.isFinite(e.usd)&&e.kind!=="asking"?Math.round(e.usd*100):null;function K(e,s,t,n){let r={n:t,priced:0,proxy:0,cost:0,older:0},o=(a,l)=>{let i=I(a);i!=null&&(r.cost+=i*l,r.priced+=l,(a.proxy||a.kind==="guide")&&(r.proxy+=l),a.date&&Number(a.date.slice(0,4))<Number(e.market.asOf.slice(0,4))&&(r.older+=l))};for(let a=0;a<Math.min(t,s.copies.length);a++)o(U(e,s,a,n),1);return t>s.copies.length&&o(e.market.quotes[s.price],t-s.copies.length),r}function Se(e,s,t){let n=s.cards.map(w=>L(w,t)),r=Math.min(...n),o=n.map((w,j)=>w?0:j+1).filter(Boolean),a=s.cards.map(w=>I(U(e,w,0,t))),l=a.every(w=>w!=null)?a.reduce((w,j)=>w+j,0):null,i=I(e.market.quotes[s.price]),d=n.reduce((w,j)=>w+j,0),p=9-o.length,u=s.list?L(s.list,t):0,b=s.cards.reduce((w,j,F)=>w+K(e,j,n[F],t).cost,0),$=s.cards.reduce((w,j,F)=>w+K(e,j,n[F],t).priced,0),k=s.cards.reduce((w,j)=>w+K(e,j,r,t).cost,0),x=s.cards.reduce((w,j)=>w+K(e,j,r,t).priced,0),O=i!=null&&l!=null?i-l:null;return{board:s,slots:p,complete:r,owned:d,missing:o,unplaced:u,whole:i,singles:l,difference:O,pricedPieces:b,matched:$,adjustment:i!=null?r*i-k:0,adjustedCount:i!=null?9*r-x:0}}function Q(e,s){let t={n:0,priced:0,cost:0,proxy:0,older:0,stickers:0,types:0,extra:0,bySeries:{},unpriced:[]};for(let n of e.cards){let r=L(n,s);if(!r)continue;let o=K(e,n,r,s);n.kind==="sticker"&&(t.stickers+=r),o.priced<r&&t.unpriced.push({card:n,count:r-o.priced}),t.types++,t.extra+=r-1;let a=n.series||"other",l=t.bySeries[a]||(t.bySeries[a]={...n.set,n:0,priced:0,cost:0,proxy:0,older:0,id:a});for(let i of Object.keys(o))l[i]+=o[i],t[i]+=o[i]}return t.puzzles=e.boards.map(n=>Se(e,n,s)),t.complete=t.puzzles.filter(n=>n.complete>0).length+e.modern.filter(n=>n.members.every(r=>L(r,s)>0)).length,t.grouped=t.puzzles.reduce((n,r)=>n+r.adjustment,t.cost),t.groupedCount=t.puzzles.reduce((n,r)=>n+r.adjustedCount,t.priced),t}function Z(e,s,{query:t="",series:n="",order:r="binder",show:o="all"}={}){let a=t.trim().split(/\s+/).map(ye),l=u=>I(U(e,u,0,s)),i=e.cards.filter(u=>{if(n&&n!==(u.series||"other"))return!1;let b=L(u,s);return o==="owned"&&!b||o==="missing"&&b||o==="extras"&&b<2||o==="stickers"&&u.kind!=="sticker"||o==="pieces"&&u.kind==="sticker"||o==="unknown"&&!(b&&K(e,u,b,s).priced<b)?!1:a.every($=>u.words.includes($))});if(r==="binder")return i;let d=r==="high"||r==="newest"?-1:1,p=r==="oldest"||r==="newest";return i.sort((u,b)=>{let $=p?u.set.year:l(u),k=p?b.set.year:l(b);if(r!=="name"){if($!==k)return $==null?1:k==null?-1:($-k)*d;if(p&&u.series!==b.series)return Object.keys(e.series).indexOf(u.series)-Object.keys(e.series).indexOf(b.series)}return u.name.localeCompare(b.name,"en",{numeric:!0})||u.slot-b.slot})}function ve(e,s,t="binder"){let n=s.owner&&t==="binder"?e.pages.map(o=>({id:o.id,extra:o.extra,slots:o.photos.map(a=>e.byPhoto.get(a)||null)})):[],r=Z(e,s,{show:"owned",order:t}).filter(o=>!n.length||!o.copies.length);for(let o=0;o<r.length;o+=9){let a=r.slice(o,o+9).map(l=>{var i;return{id:l.id,photo:(i=l.copies[0])==null?void 0:i.photo,index:0,back:!1}});for(;a.length<9;)a.push(null);n.push({slots:a,added:!!(s.owner&&t==="binder")})}return n}function Me(e,s=!1){return{v:1,name:e.trim(),owner:s,counts:{},page:0}}function Te(e,s){return!e||e.v!==1||typeof e.name!="string"||!e.name.trim()||e.name.length>36||typeof e.owner!="boolean"||e.owner&&e.name!==s.album.owner||e.page!=null&&(!Number.isSafeInteger(e.page)||e.page<0)||!e.counts||typeof e.counts!="object"||Array.isArray(e.counts)?!1:Object.keys(e.counts).every(t=>s.byId.has(t)&&Number.isInteger(e.counts[t])&&e.counts[t]>=0&&e.counts[t]<=999)}function Ge(e,s){let t="wp:"+e.album.id+":1:",n=p=>t+(p.owner?"owner":"reader-"+p.name.trim().toLowerCase()),r=!1,o=new Map,a=new Set;function l(p){if(r&&o.has(p))return o.get(p);try{return localStorage.getItem(p)}catch(u){return r=!0,o.get(p)}}function i(p){if(!p||!p.startsWith(t))return null;let u=l(p);if(!u)return null;let b;try{b=JSON.parse(u)}catch(O){}let $=O=>Te(O,e)&&n(O)===p&&!O.readOnly;if($(b))return b;if(!a.has(p)){try{localStorage.setItem(p+":previous:"+Date.now(),u)}catch(O){r=!0,a.add(p)}s("This binder came from another version. Check your counts before saving a backup.")}if(!(b!=null&&b.counts)||typeof b.counts!="object")return null;let k={};for(let O of Object.keys(b.counts))e.byId.has(O)&&(k[O]=b.counts[O]);let x={...b,counts:k};return $(x)?x:null}function d(p,u){if(!p||p.readOnly)return;let b=n(p);if(u){let k=i(b);if(k){if(u.cardId){let x=u.cardId;x in p.counts?k.counts[x]=p.counts[x]:delete k.counts[x],p.page=k.page}p.counts=k.counts}}let $=JSON.stringify(p);o.set(b,$),u||o.set(t+"current",b);try{if(a.has(b))throw Error();localStorage.setItem(b,$),u||localStorage.setItem(t+"current",b),r=!1}catch(k){r=!0,s("This browser could not save your binder. Download a copy before leaving.")}}return{current:()=>i(l(t+"current")),load(p,u){let b=Me(u?e.album.owner:p,u),$=i(n(b))||b;return d($),$},changed(p,u){if(!p||p.readOnly||n(p)!==u)return null;let b=i(u);return b&&JSON.stringify(b.counts)!==JSON.stringify(p.counts)?b:null},save:d,isTemporary:()=>r}}function Qe(e,s){var n;let t={};for(let r of e.cards){let o=(n=s.counts[r.id])!=null?n:s.owner?r.copies.length:0;o&&(t[r.id]=o)}return{v:1,album:e.album.id,name:s.name,owner:s.owner,items:t}}function et(e,s){if(!s||s.album!==e.album.id||!Te({...s,counts:s.items},e))throw new Error("This file does not match this album. Your binder is unchanged.");let t=Me(s.name,s.owner);for(let n of e.cards){let r=s.items[n.id]||0;r!==(t.owner?n.copies.length:0)&&(t.counts[n.id]=r)}return t}function tt(e,s){let t=e.split("#")[0].split("?")[0];if(s.owner&&!Object.keys(s.counts).length)return t+"#album";let n=JSON.stringify([1,s.name,s.owner,s.counts]),r=new TextEncoder().encode(n),o="";for(let a of r)o+=String.fromCharCode(a);return t+"#view="+btoa(o).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}function Ce(e,s){if(e==="#album"||e==="#"+encodeURIComponent(s.album.owner.toLowerCase()))return{...Me(s.album.owner,!0),readOnly:!0};if(!e.startsWith("#view="))return null;try{if(e.length>64e3)throw Error();let t=atob(e.slice(6).replace(/-/g,"+").replace(/_/g,"/")),n=Uint8Array.from(t,d=>d.charCodeAt(0)),[r,o,a,l]=JSON.parse(new TextDecoder().decode(n)),i={v:r,name:o,owner:a,counts:l,page:0,readOnly:!0};if(Te(i,s))return i}catch(t){}throw new Error("This shared link is incomplete. Ask for a new link.")}function h(e){return String(e==null?"":e).replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s])}var Et={binder:'<rect x="3" y="3" width="17" height="18" rx="2"/><path d="M8 3v18M2 8h3m-3 8h3m6-9h6m-6 4h4"/>',catalogue:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',puzzle:'<path d="M3 4h6a3 3 0 1 1 6 0h5v6a3 3 0 1 1 0 5v6h-6a3 3 0 1 0-5 0H3v-6a3 3 0 1 0 0-5z"/>',dollar:'<circle cx="12" cy="12" r="10"/><path d="M15.5 8H10a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8.5M12 6v12"/>',plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',right:'<path d="m9 5 7 7-7 7"/>',left:'<path d="m15 5-7 7 7 7"/>',arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',down:'<path d="m6 9 6 6 6-6"/>',pen:'<path d="m3 21 1-6L16.5 2.5a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20zM14 5l5 5M4 15l5 5"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2z"/>',share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-4m0 10-6-4"/>',search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',eye:'<path d="M2 12C6 3 18 3 22 12 18 21 6 21 2 12Z"/><circle cx="12" cy="12" r="3"/>',save:'<path d="M4 3h13l4 4v14H3V3zM7 3v6h9V3M8 21v-8h8v8"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5"/>',upload:'<path d="M12 16V4M6 10l6-6 6 6M3 16v5h18v-5"/>',close:'<path d="M5 5l14 14M5 19 19 5"/>',check:'<path d="m3 12 6 6L21 5"/>',flip:'<path d="m8 6-5 5 5 5M4 11h10a6 6 0 0 1 0 12M14 18V2h7v7"/>',turn:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6M10 7v6"/>',motion:'<rect x="6" y="3" width="12" height="18" rx="2" transform="rotate(20 12 12)"/><path d="M2 9q-2 5 0 8m20-3q2-5 0-8m-13 11 2 .7"/>',light:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',link:'<path d="m10 14 4-4m-5 0-3 3a4 4 0 0 0 6 6l3-3m0-2 3-3a4 4 0 0 0-6-6L9 8"/>',external:'<path d="M13 3h8v8m0-8L11 13m-2-8H4v15h15v-5"/>',sort:'<path d="M4 6h10M4 11h7m-7 5h4m10-13v17m-4-4 4 4 4-4"/>',filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',help:'<circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 3v.1"/>',heart:'<path d="M12 21C10 18 2 14 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 6-8 10-10 13Z" fill="currentColor"/>',star:'<path d="m12 2 3 6 7 1-5 5 1.5 7-6.5-3-6.5 3L7 14 2 9l7-1z" fill="currentColor"/>',list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2"/>',copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 15H3V3h12v1"/>',expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',mail:'<path d="M2 5h20v14H2zM2 5l10 9 10-9"/>'},v=(e,s=21)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${Et[e]}</svg>`,D=(e,s)=>/^https?:\/\//i.test(e)?`<a href="${h(e)}" rel="noopener noreferrer" target="_blank">${h(s)} ${v("external",15)}</a>`:"",A=(e,s,t=s+"s")=>e+" "+(e===1?s:t),q=e=>e==null?"\u2014":"$"+(e/100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,","),Le=(e,s=!1)=>"photos/"+(s?"":"t/")+e+".webp",J=(e,s="",t="")=>`<img class="${t}" src="${Le(e)}" alt="${h(s)}" width="250" height="350" decoding="async" draggable="false">`,g=(e,s,t,n="bevel",r=!0,o="")=>`<button class="${n}" type="button" data-act="${e}" aria-label="${h(s)}" title="${h(s)}" ${o}>${t?v(t):""}${r?"<span>"+h(s)+"</span>":""}</button>`;function S(e,s=!1){if(document.getElementById("messages").textContent=e,!s)return;let t=document.getElementById("toast");t.hidden=!1,t.textContent=e,clearTimeout(S.timer),S.timer=setTimeout(()=>{t.hidden=!0},3700)}function $e(e,s,t=!1){return t?`<strong class="noedit">${A(s,"copy","copies")}</strong>`:`<div class="counter" role="group" aria-label="${h(e.name)} quantity" data-for="${e.id}">
    ${g("less","Remove one "+e.name,"minus","step",!1,s<=0?"disabled":"")}
    <button class="amount" data-act="quantity" aria-label="${h(e.name)} quantity, ${s}. Enter a number.">${s}</button>
    ${g("more","Add one "+e.name,"plus","step",!1,s>=999?"disabled":"")}
  </div>`}var qe='<img class="logo" src="art/wacky-packages.png" width="288" height="272" alt="Wacky Packages">',ke='<img class="worm" src="art/worm.webp" width="458" height="458" alt="">';function st(e,s=!1,t=""){let{album:n}=e;return`<main class="splash">
    <div class="fan" aria-hidden="true">${matchMedia("(min-width:901px)").matches?n.cover.map(o=>J(o)).join(""):""}</div>
    <section class="window invite" role="dialog" aria-modal="true" aria-labelledby="hello">
      <div class="bar"><span>${v("binder",23)} Wacky Packages Sticker Album</span>${g("about","About this album","help","tool",!1)}</div>
      <div class="inside">
        <div class="cover rays">
          <div class="wire"><i></i><i></i><i></i></div>
          <div class="speckle"></div>
          ${qe}
          <span class="cover-title">Sticker Album</span>
          ${ke}
          <span class="twinkle a"></span><span class="twinkle b"></span><span class="twinkle c"></span>
          <span class="twinkle d"></span>
        </div>
        <div class="sign-in">
          <div class="eyebrow">${v("star",14)} <b>Collector\u2019s Club</b> ${v("star",14)}</div>
          ${s?`<h1 id="hello" tabindex="-1">${h(n.question)}</h1>
            <p>Choose Yes to open ${h(n.owner)}\u2019s collection. Choose No for your own binder.</p>
            <div class="answers">
              ${g("mom","Yes","check","primary")}
              ${g("other","No","user","bevel")}
            </div>
            ${g("back-name","Change name","left","textlink")}`:`<h1 id="hello">What\u2019s your name?</h1>
          <form id="name-form">
            <label class="field" for="your-name">${v("pen",23)}
              <input id="your-name" type="text" name="name" maxlength="36" autocomplete="given-name" autocapitalize="words" enterkeyhint="go" required placeholder="Your first name" value="${h(t)}">
            </label>
            <button class="primary open-book" type="submit">Open my binder ${v("arrow",25)}</button>
          </form>
          <div class="or"><span>or</span></div>
          ${g("visit","View "+n.owner+"\u2019s binder","eye","textlink visitor")}`}
        </div>
      </div>
      <div class="statusline">${v("save",17)} <span>Your binder saves on this device.</span><i></i></div>
    </section>
  </main>`}var se={binder:["Binder","binder"],catalogue:["Catalogue","catalogue"],puzzles:["Puzzles","puzzle"],value:["Value","dollar"]},nt=[["binder","Binder order"],["high","Price \u2193 High first"],["low","Price \u2191 Low first"],["oldest","Year \u2191 Old first"],["newest","Year \u2193 New first"],["name","Name A\u2013Z"]];function te(e,s,t,n,r="",o=""){return`<label class="select ${r}">${o?v(o,20):""}<select id="${e}" aria-label="${h(s)}">${t.map(([a,l])=>`<option value="${h(a)}"${String(a)===String(n)?" selected":""}>${h(l)}</option>`).join("")}</select>${v("down",18)}</label>`}function Ae(e){return`<b>${A(e.n,"card")}</b><i></i>${A(e.complete,"puzzle")} complete<i></i>${e.priced?"<b>"+q(e.cost)+"</b> est.":"No estimate"}`}function rt(e,s,t,n,r,o){let a=h(s.name);return`<main class="album window">
    <div class="bar app-bar">
      <span>${v("binder",23)} <span>Wacky Packages <span class="long-title">Sticker Album</span></span></span>
      <div class="tools">
        ${g("share","Share","share","tool share")}
        ${s.readOnly?g("my","My binder","user","tool me"):g("profile","My binder and backups","user","tool",!1)}
        ${g("about","Help and credits","help","tool",!1)}
      </div>
    </div>
    <header class="mast rays">
      <div class="speckle"></div>${qe}
      <span class="twinkle a"></span><span class="twinkle b"></span>
      <div class="greeting">
        <h1>${s.readOnly?a+"\u2019s binder":"Welcome "+a+"!"}</h1>
        <div class="quick" id="quick">${Ae(t)}</div>
      </div>
      ${ke}
    </header>
    ${o&&!s.readOnly?`<aside class="notice">This browser cannot save changes. ${g("download","Save a backup","download","textlink")}</aside>`:""}
    ${s.readOnly?`<aside class="readonly">${v("eye",19)} You\u2019re viewing a shared binder. ${g("my","Open mine","arrow","textlink")}</aside>`:""}
    <nav class="tabs" aria-label="Sections">${Object.entries(se).map(([l,[i,d]])=>g(l,i,d,"tab "+l+"-tab",!0,l===n?'aria-current="page"':"")).join("")}</nav>
    <section id="panel" class="panel ${n}-view" aria-label="${se[n][0]}">${r}</section>
    <footer class="statusline">
      <span>${s.owner?v("heart",16):v("save",16)} ${s.owner?h(e.album.dedication):s.readOnly?"Only the owner can edit their copy.":"Your binder saves in this browser."}</span>
      ${g("about","Help","help","textlink")}<i></i>
    </footer>
  </main>`}function Pt(e){return`<span class="card-label">${v(e.kind==="sticker"?"star":"puzzle",22)}<b>${h(e.name)}</b><small>${h(e.set.year)}</small></span>`}function It(e,s,t,n=""){let r=s.photo,o=e.copies[s.index],a=t>s.index,l=e.name+(s.back?" \xB7 Checklist":"")+(e.copies.length>1?" \xB7 Copy "+(s.index+1):""),i=s.back?o.backRotate:(o==null?void 0:o.rotate)||0;return`<button class="pocket${a?"":" absent"}" data-act="card" data-id="${e.id}" data-photo="${r||""}" title="${h(l)}" aria-label="${h((n?n+". ":"")+l)}. ${A(t,"copy","copies")}.">
    ${r?J(r,"",i===180?"upside":""):Pt(e)}
    ${t>1&&a?'<span class="badge">\xD7'+t+"</span>":""}
    ${a?"":'<span class="badge">Removed</span>'}
  </button>`}function Nt(e,s,t,n){let r=(t.added?"Added cards":t.extra?"Extra cards":"Page")+" "+(n+1);return`<section class="sleeve" aria-label="${r}">
    <div class="sockets">${t.slots.map((o,a)=>`<div class="pouch">${o?It(e.byId.get(o.id),o,L(e.byId.get(o.id),s),"Pocket "+(a+1)):""}</div>`).join("")}</div>
    <div class="number"><span>${r}</span></div>
  </section>`}function Oe(e,s){return`<section class="blank">
    ${ke}
    <div><h2>Ready for your first card?</h2>
    <p>Find your cards in the catalogue. Tap <strong>+</strong> to add each one.</p>
    ${g("catalogue","Browse cards","catalogue","primary")}
    ${!s.owner&&!s.readOnly?g("visit","View "+e.album.owner+"\u2019s binder","eye","textlink"):""}
    </div>
  </section>`}function je(e,s,t){let n=ve(e,s,t.order);if(!n.length)return Oe(e,s);let r=t.spread?2:1,o=Math.min(n.length-1,Math.max(0,t.page||0));o-=o%r,t.page=o,t.pageMax=n.length;let a=[];for(let d=0;d<n.length;d+=r){let p=r===2&&n[d+1]?"\u2013"+(d+2):"",u=n[d].extra?"Extras ":n[d].added?"Added ":p?"Pages ":"Page ";a.push([d,(t.spread||window.innerWidth>=370?u:"")+(d+1)+p+(t.spread?" of ":" / ")+n.length])}let l=`<div class="page-steps">
    ${g("prev","Previous page","left","bevel",!1,o?"":"disabled")}
    ${te("jump","Go to page",a,o,"jump")}
    ${g("next","Next page","right","bevel",!1,o+r>=n.length?"disabled":"")}
  </div>`,i=n.slice(o,o+r);return`<div class="book-tools">
    <div class="sorter">${te("book-sort","Sort the binder",nt,t.order,"sort","sort")}</div>
    ${l}
    <div class="find">${g("find","Find a card","search","bevel")}</div>
  </div>
  <div class="desk">
    <div class="book ${i.length===2?"spread":"single"}" id="book">
      <div class="rings" aria-hidden="true"><i></i><i></i><i></i></div>
      ${i.map((d,p)=>Nt(e,s,d,o+p)).join("")}
    </div>
  </div>
  <div class="hint">${v("zoom",20)} <span>Tap a card to see it up close. <span class="swipe-hint">Swipe to turn the page.</span></span></div>`}var ee=12;function Ee(e,s){let t=Object.keys(e.series).map(o=>{let a=e.cards.filter(i=>i.series===o&&i.kind==="sticker"),l=a.filter(i=>L(i,s)>0).length;return{id:o,set:e.series[o],count:l,n:a.length}}).filter(o=>o.n),n=t.filter(o=>o.count===o.n),r=n.length===1?h(n[0].set.name)+" complete!":n.length?n.length+" sets complete!":"";return`<summary>Sticker checklists ${r?"<span>"+v("check",16)+" "+r+"</span>":""}</summary>
    <p>Each design counts once. Choose a series to see all its stickers.</p>
    <div class="checklist-grid">${t.map(({id:o,set:a,count:l,n:i})=>`<button class="set-meter" data-act="filter" data-series="${o}" data-show="stickers">
      <span>${h(a.name)} \xB7 ${a.year}</span><b>${l===i?v("check",17):""} ${l} / ${i}</b>
      <i><u style="width:${100*l/i}%"></u></i>
    </button>`).join("")}</div>`}function ot(e,s,t){let n=[["","All series"],...Object.entries(e.series).map(([o,a])=>[o,a.name+" \xB7 "+a.year])];e.cards.some(o=>!o.series)&&n.push(["other","Series unknown"]);let r=[["all","All cards"],["owned","In my binder"],["missing","Missing"],["extras","Duplicates"],["stickers","Stickers"],["pieces","Puzzle cards"],["unknown","Unpriced in binder"]];return s.readOnly&&(r[1][1]="In the binder"),`<div class="filters">
    <label class="field search">${v("search")}<input type="search" id="query" placeholder="Find a card or product" aria-label="Search names, brands or years" value="${h(t.query)}" autocomplete="off"></label>
    ${te("series","Filter by series",n,t.series,"sets")}
    ${te("show","Show cards",r,t.show,"show","filter")}
    ${te("order","Sort the catalogue",nt,t.order,"sort","sort")}
    </div><details id="checklists" class="series-summary">${Ee(e,s)}</details><div id="results">${Pe(e,s,t)}</div>`}function Pe(e,s,t){var p;let n=Z(e,s,t);t.start>=n.length&&(t.start=Math.floor((n.length-1)/ee)*ee),t.start=Math.max(0,t.start);let r=n.slice(t.start,t.start+ee),o=n.length;t.nextId=(p=n[t.start+r.length])==null?void 0:p.id;let a=o>ee||t.start>0,l=a?t.start+1+"\u2013"+(t.start+r.length)+" of "+o+" cards":A(o,"card"),i="";if(t.series&&e.series[t.series]){let u=e.series[t.series],b=e.cards.filter(k=>k.kind==="sticker"&&k.series===t.series),$=b.filter(k=>L(k,s)>0).length;i=`<details class="series-summary"><summary>${h(u.name)} \xB7 <span id="set-count">${$}</span> of ${b.length} sticker designs</summary><p>${h(u.history)}</p><p>${h(u.rarity)}</p></details>`}let d=a?`<div class="list-pager">${g("back-list","Previous cards","left","bevel",!1,t.start?"":"disabled")}<span>${l}</span>${g("more-list","Next cards","right","bevel",!1,t.start+ee<o?"":"disabled")}</div>`:`<strong>${l}</strong>`;return`${i}<div class="result-top"><span class="help-copy">${s.readOnly?"Select a card to see its story.":"Use + and \u2212 to count copies."}</span>${d}${g("reset-filters","Reset","turn","textlink")}</div>
    ${o?`<div class="entry-list">${r.map(u=>Wt(e,s,u,t.show)).join("")}</div>`:`<div class="no-results"><h2>No matches</h2><p>Try part of the name or clear the filters.</p>${g("reset-filters","Show all cards","turn","bevel")}</div>`}
    ${a?`<div class="result-bottom">${d}</div>`:""}`}function Wt(e,s,t,n){let r=L(t,s),a=n==="unknown"?Math.max(0,t.copies.findIndex((p,u)=>u<r&&I(U(e,t,u,s))==null)):0,l=t.copies[a],i='data-id="'+t.id+'" data-photo="'+(a&&(l==null?void 0:l.photo)||"")+'"',d=t.pos?"Piece "+t.pos:t.number?"#"+t.number:"";return`<article class="entry" data-entry="${t.id}">
    <button class="row-photo" aria-label="Inspect ${h(t.name)}" data-act="card" ${i}>
      ${l?J(l.photo,"",l.rotate===180?"upside":""):`<span class="no-photo">${v(t.kind==="sticker"?"list":"puzzle",29)}<small>No photo</small></span>`}
    </button>
    <div class="row-details">
      <button class="card-title" data-act="card" ${i}>${h(t.name)}</button>
      <div class="card-set">${h(t.set.name)}${d&&!t.pos?" \xB7 "+h(d):""}${t.set.year?" \xB7 "+t.set.year:""}</div>
      <div class="row-controls">
        <div class="unit" data-unit="${t.id}" data-index="${a}">${Ie(e,t,r,s,a)}</div>
        ${$e(t,r,s.readOnly)}
      </div>
    </div>
  </article>`}function Ie(e,s,t,n,r=0){let o=I(U(e,s,r,n));if(o==null)return'<span class="unpriced">Unpriced</span>';let a=K(e,s,t,n),l=t>1&&(a.priced<t||a.cost!==t*o)?"copy 1":"each";return"<b>"+q(o)+"</b> <small>"+l+"</small>"}var Yt=window.matchMedia("(prefers-reduced-motion: reduce)"),ne=()=>Yt.matches;function re(e,s,t=280,n=0){if(!(!e||!e.animate||ne()))return e.animate(s,{duration:t,easing:"cubic-bezier(.3,0,.22,1)",fill:"backwards",delay:n})}function Ne(e){let s=document.getElementById("book");if(!s)return;let t=s.querySelectorAll(".sleeve"),n=t[e>0?t.length-1:0];n.style.transformOrigin=e<0?"right center":"left center",re(n,[{transform:"perspective(1400px) rotateY("+-65*e+"deg)",opacity:.25},{transform:"perspective(1400px) rotateY("+3*e+"deg)",opacity:1,offset:.8},{transform:"perspective(1400px) rotateY(0)",opacity:1}],380)}function at(e){re(e,[{transform:"scale(1)"},{transform:"scale(1.26)",color:"#ad171c"},{transform:"scale(1)"}],300)}function it(e,s){let t=null,n=0;e.addEventListener("touchstart",r=>{let o=r.touches[0];t=r.touches.length===1&&r.target.closest("#book")?{x:o.clientX,y:o.clientY}:null},{passive:!0}),e.addEventListener("touchcancel",()=>{t=null},{passive:!0}),e.addEventListener("touchend",r=>{if(!t)return;let o=r.changedTouches[0],a=o.clientX-t.x,l=o.clientY-t.y;t=null,Math.abs(a)>54&&Math.abs(a)>1.65*Math.abs(l)&&(n=Date.now()+330,s(a<0?1:-1))},{passive:!0}),e.addEventListener("click",r=>{Date.now()<n&&r.target.closest(".pocket")&&(r.preventDefault(),r.stopImmediatePropagation())},!0)}function We(e){var t;let s=()=>{e.focus(),e.select(),e.setSelectionRange(0,e.value.length);try{if(document.execCommand("copy")){S("Link copied.",!0);return}}catch(n){}S("Select Copy to keep this link.",!0)};(t=navigator.clipboard)!=null&&t.writeText?navigator.clipboard.writeText(e.value).then(()=>S("Link copied.",!0),s):s()}function he(e){if(!e)return"Date unknown";let[s,t,n]=e.split("-");return t&&n?["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+t-1]+" "+ +n+", "+s:s}function we(e,s,t=!1){let n=e.market.quotes[s];if(!n)return"<p>No reliable sale found. This item stays out of the total.</p>";let r=e.market.sources[n.source],o=I(n)!=null,a=n.samples||1,l=n.kind==="asking"?"Asking price only":o?n.proxy?"From similar sales":a>1?"Median sale price":"One recorded sale":"No close match",i=n.low!=null&&n.low!==n.high?q(Math.round(n.low*100))+" to "+q(Math.round(n.high*100)):"";return`<section class="market">
    <h3>${t?"Full puzzle sales":"Price history"}</h3>
    ${o?`<p><b>${l} \xB7 ${q(I(n))}</b> <span class="currency">USD</span></p>
      <p>${A(a,"sale")}${i?" from "+i:""}. Latest sale on ${he(n.date)}.</p>`:`<p><b>${l}.</b> ${t?"":"Left out of the total."}</p>`}
    ${n.note?"<p>"+h(n.note)+"</p>":""}
    ${o&&n.samples?`<details class="sale-details" data-sales="${s}">
      <summary>See ${n.proxy?"similar sales":"sale records"} (${a})</summary>
      <div class="sale-list">Loading sales\u2026</div>
    </details>`:n.url?"<p>"+D(n.url,"Check the listing")+"</p>":""}
    ${r?`<div class="market-link">${D(r.url,r.title)}</div>`:""}
  </section>`}var pe;function Ht(){return window.WACKY_SALES?Promise.resolve(window.WACKY_SALES):pe||(pe=new Promise((e,s)=>{let t=document.createElement("script");t.src="evidence.js",t.onload=()=>window.WACKY_SALES?e(window.WACKY_SALES):s(),t.onerror=s,document.head.appendChild(t)}),pe)}function ct(e){for(let s of e.querySelectorAll("[data-sales]"))s.addEventListener("toggle",async()=>{if(!s.open)return;let t=s.querySelector(".sale-list");try{let r=(await Ht())[s.dataset.sales];t.innerHTML=r.map(o=>`<div class="sale"><div>${D(o.url,q(Math.round(o.usd*100)))} <time>${he(o.date)}</time></div>${h(o.condition||"No grade given")}</div>`).join("")+"<p>Condition describes the card that sold. Some sellers reuse their listing pages.</p>"}catch(n){pe=null,t.textContent="Could not load the sale details. Open the link below to check the source."}})}var Bt={"nslists.com":"Jeff Allender\u2019s checklist","lostwackys.com":"Lost Wackys","wackypackages.org":"Wacky Packages archive","wackypacks.com":"Wacky Packages archive"};function lt(e){let s=Array.from(new Set(e.filter(Boolean)));return s.length?`<details class="sources"><summary>Sources and pictures</summary>${s.map(t=>{let n="";try{let r=new URL(t),o=r.hostname.replace(/^www\./,""),a=r.pathname.split("/").filter(Boolean).pop()||"";n=(Bt[o]||o)+" \xB7 "+decodeURIComponent(a).replace(/\.(html?|php|jpg)$/,"").replace(/[_-]+/g," ")}catch(r){return""}return D(t,n)}).join("")}</details>`:""}function xe(e,s,t,n=!1){return`<span class="mosaic ${t.wide?"landscape":""}">
  ${t.cards.map(r=>{let o=L(r,s),a=r.copies[0],l=h(r.name+", "+_[r.pos]+". "+(o?A(o,"copy","copies"):"Missing")),i=n?"button":"span";return`<${i} ${n?`data-act="card" data-id="${r.id}" title="${l}" aria-label="${l}"`:""} class="tile ${o?"owned":"empty"}">
      ${a&&o?J(a.photo,"","art rot"+(a.rotate||0)):`<span class="tile-num">${o?v("check",18):""} ${r.pos}</span>`}
    </${i}>`}).join("")}</span>`}function dt(e){return`<span class="seal ${e.complete?"done":""}">${e.complete?v("check",17)+" Complete":e.slots+" / 9"}</span>`}function ut(e){return`<div class="amounts">
    <div><span>9 singles</span> <b>${q(e.singles)}</b></div>
    <div><span>Full puzzle</span> <b>${q(e.whole)}</b></div>
  </div>`}function Dt(e,s,t){let{board:n}=t;return`<article class="board-card">
    <button data-act="puzzle" data-id="${n.id}" class="board-link" aria-label="Open ${h(n.name)}, ${t.slots} of 9">
      <span class="board-art">${xe(e,s,n)}</span>
      <span class="board-caption"><span class="board-name display">${h(n.name)}</span>${dt(t)}</span>
      <span class="series-year">${h(e.series[n.series].name)} \xB7 ${e.series[n.series].year} ${v("right",17)}</span>
    </button>
    ${ut(t)}
  </article>`}function Rt(e,s){let t=e.album.stickersWithPuzzles||{};return Object.keys(t).map(n=>{let r=t[n],o=e.series[n];return`<section class="modern">
      <h2>${h(o.name)} \xB7 ${o.year}</h2>
      <p>These puzzle pieces are on sticker backs. We used the ${D(r.source,"printed numbers")} to place them. The photos show the fronts. Each sticker counts once.</p>
      <div class="number-puzzles">${e.modern.filter(a=>a.series===n).map(({color:a,name:l,members:i})=>{let d=i.filter(p=>L(p,s)>0).length;return`<div>
          <h3>${h(l)}</h3><small>${h(a)} puzzle \xB7 ${d} of 9</small>
          <div class="number-board">${i.map(p=>{let u=L(p,s);return`<button data-act="card" data-id="${p.id}" aria-label="${h(p.name+", #"+p.number+(u?", in binder":", missing"))}" class="${u?"got":""}">${u?v("check",17):""}#${h(p.number)}</button>`}).join("")}</div>
        </div>`}).join("")}</div>
    </section>`}).join("")}function pt(e,s,t){let n=t.puzzles.slice().sort((i,d)=>+!!d.complete-+!!i.complete||d.slots-i.slots||+!!d.unplaced-+!!i.unplaced),r=n.filter(i=>i.slots||i.unplaced),o=n.filter(i=>!i.slots&&!i.unplaced),a=e.cards.filter(i=>i.kind==="unknown"&&L(i,s)),l=i=>`<div class="board-grid">${i.map(d=>Dt(e,s,d)).join("")}</div>`;return`<div class="section-intro"><h2>Nine cards, one picture!</h2>
    <p>Turn over nine checklists and line them up. Tap a puzzle to see the pieces, the gaps and the prices.</p></div>
    ${r.length?l(r):l(n)}
    ${a.length?`<aside class="mystery"><h3>Where do these go?</h3><p>Both sides would help place these blue pieces.</p>
      ${a.map(i=>`<button data-act="card" data-id="${i.id}">${J(i.copies[0].photo)}<span>${h(i.name)} ${v("right",16)}</span></button>`).join("")}
    </aside>`:""}
    ${r.length&&o.length?`<details class="absent-boards"><summary>Other vintage puzzles (${o.length})</summary>${l(o)}</details>`:""}
    ${Rt(e,s)}`}function ht(e,s,t){let n=Se(e,t,s),r=e.series[t.series],o=n.difference,a=n.owned-n.slots,l=t.list;return`<div class="joined">
    <section class="assembly">
      ${xe(e,s,t,!0)}
      <div class="assembly-actions">${g("assemble","Put it together","puzzle","bevel")}
        ${g("expand-puzzle","Zoom in","zoom","bevel",!1)}</div>
      <p>Tap a square to see that piece.</p>
    </section>
    <div class="notes">
      <div class="series-year">${h(r.name)} \xB7 ${h(r.released)}</div>
      <div class="board-caption"><h2>${h(t.name)}</h2>${dt(n)}</div>
      <p>${h(t.story)}</p>
      <section class="checklist">
        <h3>${n.complete?A(n.complete,"full puzzle"):n.slots+" of 9 pieces"}</h3>
        ${n.missing.length?`<p>Still needed</p><div class="missing">${n.missing.map(i=>g("card",i+" \xB7 "+_[i],null,"bevel",!0,'data-id="'+t.cards[i-1].id+'"')).join("")}</div>`:""}
        ${a?`<p>${A(a,"extra piece")} beyond the first copy of each position.</p>`:""}
        ${l&&(n.unplaced||!s.readOnly)?g("card",n.unplaced?A(n.unplaced,"checklist")+" with hidden art":"Add a checklist with hidden art","list","textlink",!0,'data-id="'+l.id+'"'):""}
        ${s.owner&&t.note?"<p>"+h(t.note)+"</p>":""}
        <p>${D(t.url,"See the collector\u2019s reference")}</p>
      </section>
      <section class="comparison">
        <h3>What could one set bring?</h3>
        ${ut(n)}
        ${o!=null?`<p>${o?"A full puzzle sold for about <b>"+q(Math.abs(o))+" "+(o>0?"more":"less")+"</b> than the nine single prices added up.":"Both estimates are the same."}</p>`:""}
        <p>${n.complete?"This compares one of each piece. Extras stay separate.":"These are reference prices for all nine positions. Missing pieces stay out of your total."}</p>
        ${n.owned?`<p>The ${n.matched} priced pieces here add up to <b>${q(n.pricedPieces)}</b>, including extras.</p>`:""}
      </section>
      ${we(e,t.price,!0)}
      <details><summary>All nine single prices</summary>
        ${t.cards.map(i=>`<button class="piece-price" data-act="card" data-id="${i.id}"><span>${i.pos} \xB7 ${_[i.pos]}</span><b>${q(I(U(e,i,0,s)))} ${v("right",16)}</b></button>`).join("")}
      </details>
    </div>
  </div>`}function Ft(e){let s=e.album.auctionNotes;return s!=null&&s.length?`<details class="auction"><summary>What did other collections sell for?</summary>
    <p>Each group had different cards and wear. These auction results give context. They stay out of this binder\u2019s estimate.</p>
    ${s.map(t=>`<div class="lot"><b>${q(Math.round(t.usd*100))}</b> ${h(t.note)}<br>${D(t.url,t.venue+" \xB7 "+he(t.date))}</div>`).join("")}
    </details>`:""}function mt(e,s,t){if(!t.n)return Oe(e,s);let n=Object.values(t.bySeries).sort((a,l)=>l.cost-a.cost),r=Z(e,s,{order:"high",show:"owned"}).filter(a=>I(U(e,a,0,s))!=null).slice(0,4),o=t.puzzles.filter(a=>a.complete&&a.whole!=null);return`<div class="section-intro"><h2>What\u2019s in this binder?</h2>
    <p>${A(t.stickers,"sticker")} and ${A(t.n-t.stickers,"puzzle card")}. Prices in US dollars, checked ${he(e.market.asOf)}.</p>
    </div>
    <div class="value-columns">
      <div>
        <div class="totals">
          <section><h3>Sold one by one</h3><strong>${t.priced?q(t.cost):"\u2014"}</strong><p>${t.priced} of ${t.n} cards priced</p></section>
          ${o.length?`<section><h3>With whole puzzles</h3><strong>${q(t.grouped)}</strong><p>${A(o.reduce((a,l)=>a+l.complete,0),"complete set")} counted together</p></section>`:""}
        </div>
        <p class="explain">${t.priced-t.proxy} cards have matching sales. ${t.proxy} use similar sales. ${t.older} rely on sales before ${e.market.asOf.slice(0,4)}.</p>
        ${t.unpriced.length?g("filter","See "+(t.n-t.priced)+" without prices","search","textlink",!0,'data-show="unknown"'):""}
        <p class="caution">One offer for this binder may be lower. Most prices come from one Wacky Mall seller. Wear, writing and backs can change the price.</p>
        ${Ft(e)}
        <details class="method"><summary>How the estimate works</summary>
          <p>We use the middle price of the recorded sales. Two middle prices get averaged. Open a card for the dates and sources. The prices stay fixed until the next review.</p>
          <p>We count each card once. The sticker side and checklist side can both have a photo. An extra copy adds another price. No price means we leave that card out.</p>
          <p>These photos cannot tell us an exact grade. Prices leave out shipping, fees and taxes.</p>
          ${s.owner?"<p>The photographed copies come first. Lowering the count removes the last copy first. Additional puzzle pieces use the usual rate for that position.</p>":""}
        </details>
        ${o.length?`<section class="compare-sets"><h2>Puzzle prices</h2>
          <p>The second estimate replaces each set of nine with one whole-puzzle price. Extra pieces still count on their own.</p>
          <div class="price-table">
            <div class="price-head"><span>Picture</span><span>9 singles</span><span>Full set</span></div>
            ${o.map(a=>`<button data-act="puzzle" data-id="${a.board.id}"><span>${h(a.board.name)}</span><span>${q(a.singles)}</span><span>${q(a.whole)} ${v("right",16)}</span></button>`).join("")}
          </div></section>`:""}
      </div>
      <div>
        ${r.length?`<h3>Highest single prices</h3><div class="top-cards">${r.map(a=>`<button data-act="card" data-id="${a.id}">
          ${a.copies.length?J(a.copies[0].photo):v("list",42)}<span>${h(a.name)}</span><b>${q(I(U(e,a,0,s)))}</b>
        </button>`).join("")}</div>${g("filter","See all by price","sort","textlink",!0,'data-show="owned" data-order="high"')}`:""}
        <h3 class="series-header">Totals by series</h3>
        <div class="price-table series-table">
          <div class="price-head"><span>Series</span><span>Priced</span><span>Singles</span></div>
          ${n.map(a=>`<button data-act="filter" data-show="owned" data-series="${a.id}">
          <span>${h(a.name)}</span><span>${a.priced} / ${a.n}</span><span>${q(a.priced?a.cost:null)} ${v("right",16)}</span></button>`).join("")}
        </div>
      </div>
    </div>`}function Ye(e,s,t,n=!0){return`<span class="rotated ${s%180?"wide":""}"><img class="art rot${s||0}" draggable="false"
    src="${Le(e,n)}" width="750" height="1050" alt="${h(t)}"></span>`}function He(e,s){let t=e.copies[s.index],n=s.back?t==null?void 0:t.backRotate:t==null?void 0:t.rotate;return{photo:s.back?t==null?void 0:t.back:t==null?void 0:t.photo,angle:((n||0)+(s.spin||0))%360}}function Ut(e,s,t,n){let{loc:r,sequence:o,i:a}=n,l=t.copies[r.index],{photo:i,angle:d}=He(t,r),p=e.byPhoto.get(i),u=p?"Page "+(p.page+1)+" \xB7 Pocket "+p.slot:"",b=t.copies.length>1?te("copy-menu","Select a photographed copy",t.copies.map((k,x)=>[x,"Copy "+(x+1)+" of "+t.copies.length+(k.marked?" \xB7 Marked":k.uncertain?" \xB7 Check back":"")]),r.index):"",$=i?`<div class="image-controls">
    ${l!=null&&l.back?g("flip",r.back?"Picture":"Flip","flip","bevel"):""}
    ${g("rotate","Turn the card","turn","bevel",!1)}
    ${g("zoom","Zoom in","zoom","bevel",!1)}
    ${ne()?"":g("shine","Move the light","light","bevel",!1)}
    ${window.DeviceOrientationEvent&&window.isSecureContext&&navigator.maxTouchPoints?g("motion","Tilt with your phone","motion","bevel",!1,'aria-pressed="false"'):""}
  </div>`:"";return`<div class="stage">
    <div class="stage-head">
      ${o.length>1?g("prior","Previous card","left","tool",!1,a<=0?"disabled":""):""}
      <span>${p?(s.owner?"":"Sample \xB7 ")+u:o.length>1?a+1+" / "+o.length:"Checklist entry"}</span>
      ${o.length>1?g("following","Next card","right","tool",!1,a>=o.length-1?"disabled":""):""}
    </div>
    <div class="stand">
      ${i?`<div class="card-pad ${d%180?"sideways":""}">
        <div class="specimen">
          ${Ye(i,d,t.name+(r.back?", checklist side":""))}
          <div class="laminate"><div class="glare"></div></div>
        </div>
      </div>`:`<div class="no-image">${v(t.pos?"puzzle":"list",42)}<b class="display">${h(t.name)}</b>There is no photo for this card.</div>`}
    </div>
    ${$}
    ${i?'<p class="drag-help">Drag the card to change the light.</p>':""}
    ${b?`<div class="copy-choices">${b}</div>`:""}
  </div>`}function Be(e,s,t){let n=L(t,s);if(!n)return s.readOnly?"Outside this binder.":"Tap + to add this card.";let r=K(e,t,n,s);return r.priced?q(r.cost)+" for "+(r.priced===n?A(n,"copy","copies"):r.priced+" of "+n+" copies"):"No price for "+A(n,"copy","copies")+"."}function Kt(e,s,t,n){var p;let r=t.rarity||(t.pos?t.short?"Printed less often":"Regular print":""),o=(n==null?void 0:n.variant)||t.variant,a=t.product||((p=t.board)==null?void 0:p.product),l=[t.number?"#"+t.number:null,r,o,t.pos?_[t.pos]:null,n!=null&&n.marked?"Handwritten marks":null,n!=null&&n.uncertain||t.confidence==="uncertain"?"Check the back":t.confidence==="likely"?"Likely edition":null].filter(Boolean),i=t.board,d=t.set;return`<section class="card-about">
    ${l.length?`<div class="tags">${l.map(u=>`<span>${h(u)}</span>`).join("")}</div>`:""}
    ${a?`<p><b>Based on</b> ${h(a)}</p>`:""}
    ${t.note?`<p>${h(t.note)}</p>`:""}
    ${n!=null&&n.note?`<p>${h(n.note)}</p>`:""}
    ${n&&!n.back&&t.kind==="sticker"?'<p class="side-note">Only the sticker front was photographed.</p>':""}
    ${i?`<p>${h(i.story)}</p>
      ${t.pos?`<p>Piece ${t.pos} goes at the ${_[t.pos].toLowerCase()}. ${t.short?"Fewer copies of this position fit on the printing sheet.":""}</p>`:"<p>The picture side is hidden. This card counts toward the binder but cannot fill a known puzzle position.</p>"}
      ${n!=null&&n.back?"<p>The checklist and the picture are on the same card. Both photos count as one copy.</p>":""}
      ${g("puzzle","See "+i.name,"puzzle","textlink",!0,'data-id="'+t.puzzle+'"')}`:""}
    </section>
    ${d.history?`<section class="history"><h3>${h(d.name)}</h3>
      <p>${h(d.history)}</p>${d.rarity?"<p>"+h(d.rarity)+"</p>":""}
      ${g("filter","All cards in this series","catalogue","textlink",!0,'data-series="'+t.series+'"')}</section>`:""}
    ${lt([...t.sources||[],...d.sources||[],i==null?void 0:i.url,i?e.album.printingSource:null])}`}function ft(e,s,t){let n=e.byId.get(t.loc.id),r=n.copies[t.loc.index],o=L(n,s),a=ze(n,t.loc.index,s),l=U(e,n,t.loc.index,s),i=I(l),d=s.owner&&n.copies.length>1?"This photo":"Each";return`<div class="inspector">
    ${Ut(e,s,n,t)}
    <div class="notes">
      <div class="series-year">${h(n.set.name)} \xB7 ${h(n.set.released)}</div>
      <h2>${h(n.name)}</h2>
      <div class="counted">
        <div class="each"><strong>${i==null?"Unpriced":q(i)}</strong>
          <small>${i==null?"No match":d+" \xB7 "+(l.proxy?"Estimate":"USD")}</small>
        </div>
        <div class="count-block">${$e(n,o,s.readOnly)}</div>
      </div>
      <div class="card-total" id="card-total">${h(Be(e,s,n))}</div>
      ${!s.owner&&r?`<p class="side-note">This example photo is from ${h(e.album.owner)}\u2019s binder. Your quantity is separate.</p>`:""}
      ${Kt(e,s,n,r)}
      ${we(e,a)}
    </div>
  </div>`}var bt=e=>Math.max(-1,Math.min(1,e));function gt(e){let s=e.querySelector(".specimen"),t=e.querySelector(".glare"),n=e.querySelector("[data-act=motion]"),r=0,o=0,a=0,l=0,i=0,d=null,p=null,u=!1,b=null,$=!1,k=0,x=0;function O(c){if($)return;if(i=0,x){let z=Math.min(1,Math.max(0,(c-x)/1050));a=-Math.sin(2*Math.PI*z)*.94,l=Math.sin(Math.PI*z)*.64,z>=1&&(x=0,a=l=0)}r+=(a-r)*.27,o+=(l-o)*.27,Math.abs(a-r)<.003&&(r=a),Math.abs(l-o)<.003&&(o=l);let f=Math.min(1,Math.sqrt(r*r+o*o)),m=ne()?0:1;s.style.transform="perspective(1050px) rotateX("+-o*13*m+"deg) rotateY("+r*17*m+"deg) translateZ("+f*14*m+"px)",t.style.opacity=String(f*.63),t.style.transform="translate("+r*28+"%,"+o*27+"%) rotate("+(r*17-30)+"deg)",(x||r!==a||o!==l)&&(i=requestAnimationFrame(O))}function w(c,f){a=bt(c),l=bt(f),!i&&!$&&(i=requestAnimationFrame(O))}function j(c){if(p){if(c.pointerId!==p.id)return;let f=(c.clientX-p.x)/d.width,m=(c.clientY-p.y)/d.height;w(p.a+f*2.55,p.b+m*2.55)}else c.pointerType==="mouse"&&!u&&!ne()&&(x=0,d=d||W.getBoundingClientRect(),w((c.clientX-d.left)/d.width*2-1,(c.clientY-d.top)/d.height*2-1))}function F(){p=null,d=null,!u&&!x&&w(0,0)}let W=e.querySelector(".card-pad");if(!W)return{destroy(){},toggle(){},play(){}};W.onpointerdown=c=>{var f;p||c.button>0||(x=0,d=W.getBoundingClientRect(),p={id:c.pointerId,x:c.clientX,y:c.clientY,a:r,b:o},(f=W.setPointerCapture)==null||f.call(W,c.pointerId))},W.onpointermove=j,W.onpointerleave=()=>{p||F()},W.onlostpointercapture=W.onpointercancel=W.onpointerup=F;function be(c){var P,B,E;if(!u||p||x||!Number.isFinite(c.beta)||!Number.isFinite(c.gamma))return;clearTimeout(k);let f=(E=(B=(P=screen.orientation)==null?void 0:P.angle)!=null?B:window.orientation)!=null?E:0;(!b||f!==b.angle)&&(b={angle:f,b:c.beta,g:c.gamma});let m=f*Math.PI/180,z=(c.gamma-b.g)/26,H=(c.beta-b.b)/26;w(Math.cos(m)*z+Math.sin(m)*H,Math.cos(m)*H-Math.sin(m)*z)}function ce(){clearTimeout(k),window.removeEventListener("deviceorientation",be),b=null,u=!1,n&&n.setAttribute("aria-pressed","false"),w(0,0)}function ge(){document.hidden&&(x=0,ce())}document.addEventListener("visibilitychange",ge);function le(){ce(),S("No tilt signal. Drag the card to move the light.",!0)}return{play(){if(ne()){S("Drag the card to move the light.",!0);return}x=performance.now()||1,w(0,0)},async toggle(){if(u){ce(),S("Phone tilt off.",!0);return}let c=window.DeviceOrientationEvent;if(!c||!window.isSecureContext){le();return}try{if(c.requestPermission&&await c.requestPermission()!=="granted"){le();return}if($)return;x=0,b=null,u=!0,n.setAttribute("aria-pressed","true"),window.addEventListener("deviceorientation",be),k=setTimeout(le,2500),S("Tilt your phone to move the light.",!0)}catch(f){$||le()}},destroy(){$=!0,ce(),cancelAnimationFrame(i),document.removeEventListener("visibilitychange",ge)}}}function yt(e){return`<div class="simple about">
    <h2>Wacky Packages</h2>
    <p>${h(e.album.dedication)} The binder shows the cards in the order they were photographed.</p>
    <h3>Turn a page</h3>
    <p>Swipe across the binder or use the arrows. Tap the page number to jump. Choose the sort button ${v("sort",18)} for year or price.</p>
    <h3>Look closer</h3>
    <p>Tap a card. Drag it to move the light. Use ${v("zoom",18)} to read the small print. Flip appears when we have both sides of the same card.</p>
    <h3>Count your cards</h3>
    <p>Use + or \u2212 in the catalogue. Tap a number to type a quantity. A picture and its checklist count once. The original binder keeps the photos even if you set a count to zero.</p>
    <h3>Keep a copy</h3>
    <p>Use the person button ${v("user",18)} to download a backup or switch names. Clearing this browser\u2019s data can erase changes. Each device keeps its own counts.</p>
    <h3>About this album</h3>
    <p>This is a public fan project. The name question picks a binder. It offers no privacy lock. The site has no accounts. Only share a link if you want others to see the name and counts.</p>
    <p>Topps made Wacky Packages. This independent project uses the ${D("https://commons.wikimedia.org/wiki/File:Wacky_packages_logo.png","original wrapper logo")}. The worm is new artwork. The title font is ${D("https://github.com/googlefonts/bangers","Bangers")}.</p>
    <p>Card and price sources appear on each card. See also the ${D(e.album.checklistSource,"checklist archive")}.</p>
    ${e.album.repo?"<p>"+D(e.album.repo,"Make your own album on GitHub")+"</p>":""}
  </div>`}function vt(e){return`<div class="simple">
    <h2>${h(e.name)}\u2019s binder</h2>
    <p>Your changes stay in this browser. Save a backup before you clear it or move to a new phone.</p>
    <div class="stack">
      ${g("download","Download backup","download","primary")}
      ${g("upload","Open a backup","upload")}
      <input type="file" id="file" accept="application/json,.json" hidden>
      ${g("switch","Switch collector","user")}
    </div>
    <p class="side-note">Enter the same name on this device to return to your binder.</p>
  </div>`}function $t(e){let s=tt(location.href,e);return`<div class="simple">
    <h2>Share this binder</h2>
    ${location.protocol==="file:"?"<p>Open the website to make a link that works on another device.</p>":`<p>Anyone with this link can see ${h(e.name)}\u2019s name and the current quantities. They can look through the cards and prices. They can\u2019t change your copy.</p>
    <label class="link-field">View-only link<input readonly type="url" id="share-link" value="${h(s)}"></label>
    <div class="stack">
      ${navigator.share?g("send","Share link","share","primary"):""}
      ${g("copy","Copy link","copy",navigator.share?"bevel":"primary")}
    </div>
    <p class="side-note">${s.length>1900?"Some apps may shorten a long link. Check that it opens. ":""}Send a new link after changing quantities.</p>`}
  </div>`}function kt(e,s,t){let n=Q(e,t).n,r=t.owner===s.owner&&s.name.toLowerCase()===t.name.toLowerCase();return`<div class="simple"><h2>Open this backup?</h2>
    <p>The file contains <b>${h(t.name)}\u2019s ${A(n,"card")}</b>.</p>
    <p>It will replace the saved counts for ${h(t.name)}\u2019s ${t.owner?"photo":"personal"} binder in this browser.
      ${r?"You have "+A(Q(e,s).n,"card")+" here now.":"Your current binder will stay saved."}</p>
    <div class="stack">${g("restore","Replace saved counts","upload","primary")}
      ${g("close","Cancel","close")}</div>
  </div>`}function wt(e,s){return`<form class="simple" id="quantity-form"><h2>How many copies?</h2>
    <p>${h(s.name)}</p>
    <label class="link-field">Number of copies
      <input type="number" id="amount" min="0" max="999" step="1" value="${L(s,e)}" inputmode="numeric" required></label>
    <p class="side-note">Enter 0 to remove this card from the count.</p>
    <div class="stack">
      <button class="primary" type="submit">${v("check")}<span>Save quantity</span></button>
      ${g("close","Cancel","close")}
    </div>
  </form>`}var G=e=>document.getElementById(e),_t="button:not(:disabled),select,input:not([hidden]),textarea,a[href],summary";function xt(e){if(!e)return;e.querySelectorAll(".tile").forEach((t,n)=>{let r=n%3-1,o=Math.floor(n/3)-1;re(t,[{transform:`translate(${r*35}%,${o*35}%) rotate(${(n%2?1:-1)*11}deg) scale(.83)`,opacity:.44},{transform:"translate(0,0) rotate(0) scale(1)",opacity:1}],540,37*(n*7%9))})}function Jt(e,s,t){let n;if(t.board)n=xe(e,s,t.board).split("photos/t/").join("photos/");else{let r=e.byId.get(t.loc.id),{photo:o,angle:a}=He(r,t.loc);n=Ye(o,a,r.name)}return`<section class="magnify">
    <div class="magnify-tools">
      ${g("smaller","Zoom out","minus","tool",!1)}
      <button data-act="fit" class="bevel" aria-label="Fit picture to screen">Fit</button>
      ${g("larger","Zoom in","plus","tool",!1)}
      <span id="zoom-label">100%</span>
    </div>
    <div class="pan" tabindex="0" aria-label="Scroll to inspect the enlarged picture"><div id="zoom-photo">${n}</div></div>
  </section>`}function zt(e,s,t){let n=G("layer"),r=G("root"),o=[],a=String(Date.now()),l,i,d="",p=null,u=()=>o[o.length-1],b=()=>n.querySelector(".body");function $(c){let f=G("zoom-photo");if(!f)return;let m=f.parentElement,z=!!f.querySelector(".wide,.landscape"),H=Math.min(m.clientWidth-20,(m.clientHeight-20)*(z?1.4:5/7)),P=(m.scrollLeft+m.clientWidth/2)/m.scrollWidth,B=(m.scrollTop+m.clientHeight/2)/m.scrollHeight,E=u().level=Math.max(1,Math.min(5,c));f.style.width=Math.max(1,H*E)+"px",G("zoom-label").textContent=E*100+"%",n.querySelector("[data-act=smaller]").disabled=E<=1,n.querySelector("[data-act=larger]").disabled=E>=5,m.scrollLeft=m.scrollWidth*P-m.clientWidth/2,m.scrollTop=m.scrollHeight*B-m.clientHeight/2}function k(c){let f;c.onpointerdown=m=>{var z;m.pointerType==="touch"||m.button!==0||(f={x:m.clientX,y:m.clientY,left:c.scrollLeft,top:c.scrollTop},(z=c.setPointerCapture)==null||z.call(c,m.pointerId))},c.onpointermove=m=>{f&&(c.scrollLeft=f.left+f.x-m.clientX,c.scrollTop=f.top+f.y-m.clientY)},c.onlostpointercapture=c.onpointerup=c.onpointercancel=()=>{f=null}}function x(){l==null||l.destroy(),l=null}function O(c=!1,f=""){var _e;x();let m=u(),z=s(),H=m.loc?e.byId.get(m.loc.id):null,P,B,E="binder";switch(m.kind){case"card":P=ft(e,z,m),B=H.name,E="zoom";break;case"puzzle":P=ht(e,z,m.board),B=m.board.name,E="puzzle";break;case"zoom":P=Jt(e,z,m),B=((_e=m.board)==null?void 0:_e.name)||H.name,E="zoom";break;case"about":P=yt(e),B="Album help",E="help";break;case"profile":P=vt(z),B="My binder",E="user";break;case"share":P=$t(z),B="Share",E="share";break;case"restore":P=kt(e,z,m.restored),B="Open a backup",E="upload";break;case"quantity":P=wt(z,m.card),B="Edit quantity",E="pen";break}let At=o.length>1?"Go back":"Close";n.innerHTML=`<div class="shade">
      <div class="window dialog ${m.kind}-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" tabindex="-1">
        <div class="bar"><span id="dialog-title">${v(E,22)}<span>${h(B)}</span></span>
          ${g("close",At,o.length>1?"left":"close","tool",!1)}</div>
        <div class="body" tabindex="0">${P}</div>
      </div>
    </div>`,ct(n);let Ot=b();m.kind==="card"&&(l=gt(n.querySelector(".stage"))),m.kind==="puzzle"&&!c&&xt(n.querySelector(".mosaic")),m.kind==="zoom"&&(k(n.querySelector(".pan")),$(m.level||2)),c&&(Ot.scrollTop=m.scroll||0);let jt=n.querySelector('[data-act="'+f+'"]:not(:disabled)');m.kind==="quantity"?(G("amount").focus(),G("amount").select()):(jt||n.querySelector("[role=dialog]")).focus({preventScroll:!0}),!c&&!f&&re(n.querySelector(".dialog"),[{transform:"translateY(16px) scale(.945)",opacity:.3},{transform:"translateY(0) scale(1)",opacity:1}],255)}function w(c){var f;if(o.length?(u().scroll=b().scrollTop,u().returnAct=(f=document.activeElement)==null?void 0:f.dataset.act):(i=document.activeElement,d=document.body.style.overflow,r.setAttribute("aria-hidden","true"),r.setAttribute("inert",""),document.body.style.overflow="hidden"),c.kind==="puzzle"&&o.some(m=>m.kind==="puzzle"&&m.board===c.board)){F();return}o.push(c);try{history.pushState({albumDialog:a,level:o.length},"",location.href),c.inHistory=!0}catch(m){}O()}function j(c){var f;if(!(c>=o.length)){if(o.length=c,c){O(!0,u().returnAct||"");return}x(),n.innerHTML="",document.body.style.overflow=d,r.removeAttribute("aria-hidden"),r.removeAttribute("inert"),t(),i!=null&&i.isConnected?i.focus({preventScroll:!0}):i!=null&&i.dataset.id&&((f=r.querySelector('[data-id="'+i.dataset.id+'"]'))==null||f.focus({preventScroll:!0})),i=null}}function F(c=!1){var z;if(!o.length)return;let f=c?0:o.length-1,m=o.slice(f).filter(H=>H.inHistory).length;j(f),m&&((z=history.state)==null?void 0:z.albumDialog)===a&&history.go(-m)}function W(c){let f=u();(f==null?void 0:f.kind)!=="card"||!f.sequence[f.i+c]||(f.i+=c,f.loc={...f.sequence[f.i]},f.scroll=0,O(!1,c<0?"prior":"following"),re(n.querySelector(".stand"),[{opacity:.35,transform:"translateX("+c*23+"px)"},{opacity:1,transform:"none"}],260),S(e.byId.get(f.loc.id).name))}function be(c){let f=u();if(f){if(c==="following"||c==="prior"){W(c==="following"?1:-1);return}if(c==="motion"){l==null||l.toggle();return}if(c==="shine"){l==null||l.play();return}if(c==="assemble"){xt(n.querySelector(".mosaic"));return}if(c==="flip"||c==="rotate"){let m=f.loc;c==="flip"?(m.back=!m.back,m.spin=0):m.spin=((m.spin||0)+90)%360,f.scroll=b().scrollTop,O(!0,c);let z=n.querySelector(".card-pad");re(z,[{transform:c==="flip"?"perspective(850px) rotateY(-86deg)":"rotate(-90deg) scale(.78)"},{transform:"none"}],360),c==="flip"&&S(m.back?"Checklist side":"Picture side")}else c==="zoom"||c==="expand-puzzle"?w({kind:"zoom",loc:f.loc,board:f.board}):(c==="larger"||c==="smaller"||c==="fit")&&$(c==="fit"?1:f.level+(c==="larger"?.5:-.5))}}function ce(c,f){if(c!=="copy-menu")return;let m=u();m.loc={id:m.loc.id,index:+f},O(),G("copy-menu").focus({preventScroll:!0})}function ge(c){var f;((f=u())==null?void 0:f.kind)==="card"&&u().loc.id===c.id&&(G("card-total").textContent=Be(e,s(),c))}window.addEventListener("resize",()=>{var c;((c=u())==null?void 0:c.kind)==="zoom"&&$(u().level)}),window.addEventListener("popstate",c=>{var f;return j(((f=c.state)==null?void 0:f.albumDialog)===a?c.state.level:0)}),n.addEventListener("pointerdown",c=>{p=c.target}),n.addEventListener("click",c=>{c.target.classList.contains("shade")&&p===c.target&&F(),c.target.id==="share-link"&&c.target.select()}),document.addEventListener("keydown",c=>{if(!(!u()||c.defaultPrevented)){if(c.key==="Escape"){c.preventDefault(),F();return}if(c.key==="Tab"){let f=Array.from(n.querySelectorAll(_t)).filter(P=>P.getClientRects().length),m=f[0],z=f[f.length-1],H=document.activeElement;(!n.contains(H)||H.matches("[role=dialog]")||c.shiftKey&&H===m||!c.shiftKey&&H===z)&&(c.preventDefault(),(c.shiftKey?z:m).focus())}else u().kind==="card"&&!c.target.matches("input,select,textarea")&&!c.metaKey&&!c.altKey&&!c.ctrlKey&&(c.key==="ArrowRight"||c.key==="ArrowLeft")&&(c.preventDefault(),W(c.key==="ArrowRight"?1:-1))}});function le(){u()&&(u().scroll=b().scrollTop,u().kind!=="quantity"&&O(!0))}return{active:u,open:w,close:()=>F(),dismiss:()=>F(!0),handle:be,change:ce,update:ge,sync:le}}var M=Je(window.WACKY_DATA),me=document.getElementById("root"),V=Ge(M,e=>S(e,!0)),Mt=matchMedia("(min-width:840px)"),Fe=()=>({query:"",series:"",order:"binder",show:"all",start:0}),N={spread:Mt.matches,page:0,order:"binder"},y,R="binder",Y=Fe(),ie=!1,oe="",Re,ue=!1,T=zt(M,()=>y,Vt),C=e=>document.getElementById(e),de=(e,s=me)=>s.querySelector('[data-act="'+e+'"]'),fe=e=>e==null?void 0:e.focus({preventScroll:!0});function Tt(){let e;try{e=Ce(location.hash,M)}catch(s){S(s.message,!0)}ae(e||V.current())}function ae(e,s=!1){y=e,oe="",ie=s,R="binder",Y=Fe(),N.page=Number.isInteger(e==null?void 0:e.page)?e.page:0,N.order="binder",ue=!1,X(),window.scrollTo(0,0)}function X(){if(!y){me.innerHTML=st(M,ie,oe),document.title="Wacky Packages Sticker Album",ie&&fe(C("hello"));return}let e=Q(M,y),s=R==="binder"?je(M,y,N):R==="catalogue"?ot(M,y,Y):R==="puzzles"?pt(M,y,e):mt(M,y,e);me.innerHTML=rt(M,y,e,R,s,V.isTemporary()),document.title=y.name+"\u2019s "+se[R][0]+" \xB7 Wacky Packages"}function Vt(){ue&&(ue=!1,X())}function Ct(e){if(!y||!se[e])return;let s=R!==e;R=e,X(),window.scrollTo(0,0),s&&(fe(de(e)),S(se[e][0]))}function Ue(e){!y||R!=="catalogue"||(C("results").innerHTML=Pe(M,y,Y),e&&fe(de(e,C("results"))),S(C("results").querySelector(".result-top").innerText))}function Lt(e,s){if(!y||R!=="binder"||T.active()||e<0||e>=N.pageMax||e===N.page)return;let t=Math.sign(e-N.page);if(N.page=e,C("panel").innerHTML=je(M,y,N),N.order==="binder"&&(y.page=N.page,V.save(y,{page:!0})),Ne(t),s){let n=s==="jump"?C("jump"):de(s);fe(n!=null&&n.disabled?C("jump"):n)}S(C("jump").selectedOptions[0].text)}function Ke(e,s){Lt(N.page+e*(N.spread?2:1),s)}function De(e){Y={...Fe(),...e},Ct("catalogue")}function Xt(e,s){let t=Q(M,y);C("quick").innerHTML=Ae(t);for(let n of document.querySelectorAll('[data-for="'+e.id+'"]')){let r=de("quantity",n);r.textContent=s,r.setAttribute("aria-label",e.name+" quantity, "+s+". Enter a number."),de("less",n).disabled=s===0,de("more",n).disabled=s===999,at(r)}for(let n of document.querySelectorAll('[data-unit="'+e.id+'"]'))n.innerHTML=Ie(M,e,s,y,+n.dataset.index);C("checklists")&&(C("checklists").innerHTML=Ee(M,y)),C("set-count")&&(C("set-count").textContent=M.cards.filter(n=>n.kind==="sticker"&&n.series===Y.series&&L(n,y)>0).length),T.active()&&(ue=!0),T.update(e,s,t)}function qt(e,s){if(!y||y.readOnly||!e)return;let t=L(e,y),n=e.puzzle?Q(M,y).puzzles.find(o=>o.board.id===e.puzzle):null;if(!Ze(e,y,s))return;V.save(y,{cardId:e.id}),Xt(e,s);let r=n&&s===1&&t===0&&n.missing.length===1&&n.missing[0]===e.pos;S(r?e.board.name+" is complete!":e.name+" \xB7 "+s+(s===1?" copy":" copies"),r)}function St(e){T.dismiss();try{history.replaceState(null,"",location.href.split("#")[0]+e)}catch(s){}ae(e?Ce(e,M):V.current())}function Zt(){let e=new Blob([JSON.stringify(Qe(M,y),null,2)],{type:"application/json"}),s=document.createElement("a");s.href=URL.createObjectURL(e),s.download="wacky-binder-"+new Date().toISOString().slice(0,10)+".json",document.body.appendChild(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(s.href),3500)}function Gt(e){if(!e)return;if(e.size>1024*1024){S("Choose a small binder backup file.",!0);return}let s=new FileReader;s.onload=()=>{try{let t=et(M,JSON.parse(s.result));T.open({kind:"restore",restored:t})}catch(t){S("This backup does not fit this album. Your binder is unchanged.",!0)}},s.onerror=()=>S("Could not open that file. Your binder is unchanged.",!0),s.readAsText(e)}function Qt(e){let s=e.dataset.id,t={id:s,index:0,...M.byPhoto.get(e.dataset.photo)},n,r=T.active();(r==null?void 0:r.kind)==="puzzle"?n=r.board.cards.concat(r.board.list||[]).map(a=>({id:a.id,index:0})):R==="binder"?n=ve(M,y,N.order).reduce((a,l)=>a.concat(l.slots.filter(Boolean)),[]):R==="catalogue"?n=Z(M,y,Y).map(a=>({id:a.id,index:0})):n=[t];let o=n.findIndex(a=>a.id===s&&(!t.photo||a.photo===t.photo));o<0&&(n=[t],o=0),T.open({kind:"card",sequence:n,i:o,loc:t})}document.addEventListener("submit",e=>{if(e.preventDefault(),e.target.id==="name-form"){if(oe=C("your-name").value.trim(),!oe){S("Type your first name to open your binder.",!0),C("your-name").focus();return}if(Ve(oe,M.album)){ie=!0,X();return}ae(V.load(oe,!1))}else if(e.target.id==="quantity-form"){let s=C("amount").valueAsNumber;Number.isInteger(s)&&s>=0&&s<=999&&(qt(T.active().card,s),T.close())}});document.addEventListener("click",async e=>{let s=e.target.closest("[data-act]");if(!s||s.disabled||e.defaultPrevented)return;let{act:t,id:n}=s.dataset;if(!(T.active()&&me.contains(s))){if(t==="about"){T.open({kind:"about"});return}if(t==="visit"){St("#album");return}if(t==="my"){St("");return}if(t==="mom"||t==="other"){ae(V.load(oe,t==="mom"));return}if(t==="back-name"){ie=!1,X(),C("your-name").focus();return}if(t==="close"){T.close();return}if(y){if(se[t]){Ct(t);return}if(t==="profile"||t==="share"){T.open({kind:t});return}if(t==="switch"){Re=y,T.dismiss(),ae(null),C("your-name").focus();return}if(t==="download"){Zt();return}if(t==="upload"){C("file").click();return}if(t==="restore"){let r=T.active().restored;V.save(r),T.dismiss(),ae(r),S("Your backup is open.",!0);return}if(t==="copy"){We(C("share-link"));return}if(t==="send"){try{await navigator.share({title:y.name+"\u2019s Wacky Packages binder",url:C("share-link").value})}catch(r){r.name!=="AbortError"&&We(C("share-link"))}return}if(t==="find"){De({show:"owned"}),C("query").focus();return}if(t==="reset-filters"){De({});return}if(t==="prev"||t==="next"){Ke(t==="next"?1:-1,t);return}if(t==="more-list"||t==="back-list"){let r=t==="more-list"&&Y.nextId?Z(M,y,Y).findIndex(o=>o.id===Y.nextId):-1;Y.start=r>=0?r:Y.start+(t==="more-list"?1:-1)*ee,Ue(t),C("results").scrollIntoView({block:"start"});return}if(t==="less"||t==="more"||t==="quantity"){let r=M.byId.get(s.closest("[data-for]").dataset.for);t==="quantity"?T.open({kind:"quantity",card:r}):qt(r,L(r,y)+(t==="more"?1:-1));return}if(t==="card"){Qt(s);return}if(t==="puzzle"){T.open({kind:"puzzle",board:M.boards.find(r=>r.id===n)});return}if(t==="filter"){T.dismiss(),De({series:s.dataset.series||"",show:s.dataset.show||"all",order:s.dataset.order||"binder"});return}T.handle(t,s)}}});document.addEventListener("input",e=>{e.target.id==="query"&&(Y.query=e.target.value,Y.start=0,Ue())});document.addEventListener("change",e=>{let{id:s,value:t}=e.target;s==="jump"?Lt(+t,"jump"):s==="book-sort"?(N.order=t,N.page=t==="binder"?y.page:0,X(),Ne(1),fe(C("book-sort"))):["series","show","order"].includes(s)?(Y[s]=t,Y.start=0,Ue()):s==="file"?(Gt(e.target.files[0]),e.target.value=""):T.change(s,t)});document.addEventListener("keydown",e=>{if(!(e.defaultPrevented||T.active()||e.metaKey||e.altKey||e.ctrlKey)&&(e.key==="Escape"&&!y&&(ie?(ie=!1,X(),C("your-name").focus()):Re&&ae(Re)),!(!y||R!=="binder"||e.target.matches("input,textarea,select"))&&(e.key==="ArrowLeft"||e.key==="ArrowRight"))){e.preventDefault();let s=e.key==="ArrowLeft"?-1:1;Ke(s,s>0?"next":"prev")}});it(me,Ke);Mt.addListener(e=>{N.spread=e.matches,y&&R==="binder"&&!T.active()?X():y&&(ue=!0)});window.addEventListener("storage",e=>{let s=V.changed(y,e.key);s&&(y.counts=s.counts,T.active()?(ue=!0,T.sync()):X(),S("Another tab updated this binder."))});window.addEventListener("hashchange",()=>{T.dismiss(),Tt()});Tt();})();
