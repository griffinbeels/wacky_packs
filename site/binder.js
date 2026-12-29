(()=>{var J=["","Top left","Top middle","Top right","Middle left","Center","Middle right","Bottom left","Bottom middle","Bottom right"];function Je(e){var i,l;let s=new Map,t=new Map,n=new Map(e.pages.map((a,d)=>[a.id,d]));for(let a=0;a<e.cards.length;a++){let d=e.cards[a];s.set(d.id,d),d.slot=a,d.set=e.series[d.series]||{name:"Series unknown",released:"Date unknown"},d.board=e.boards[d.puzzle],d.words=ke([d.name,d.product,d.variant,d.number,d.set.name,d.set.year,(i=d.board)==null?void 0:i.name,d.pos&&J[d.pos],d.kind,d.puzzle?"puzzle checklist":""].filter(Boolean).join(" ")),d.copies.forEach((f,h)=>{for(let y of[f.photo,f.back].filter(Boolean)){let[S,b]=y.split("-");t.set(y,{id:d.id,photo:y,index:h,back:y===f.back,page:n.get(S),slot:+b})}})}let r=Object.keys(e.boards).map(a=>({id:a,...e.boards[a],cards:J.slice(1).map((d,f)=>s.get(a+"-"+(f+1))),list:s.get(a+"-list")})),o=[];for(let a of Object.keys(e.album.stickersWithPuzzles||{})){let d=e.album.stickersWithPuzzles[a],f=e.cards.filter(h=>h.series===a);for(let h of Object.keys(d.boards)){let y=d.boards[h].map(S=>f.find(b=>b.number===String(S)));o.push({series:a,color:h,name:((l=d.names)==null?void 0:l[h])||h,members:y})}}return{...e,byId:s,byPhoto:t,boards:r,modern:o}}function ke(e){return e.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[\u0000-\u002f\u003a-\u0040\u005b-\u0060\u007b-\u009f\u2000-\u206f\u3000-\u303f]/g,"")}function Ve(e,s){let t=ke(e);return s.aliases.map(ke).some(n=>n&&t.includes(n))}function Xe(e,s){return s?e.copies.length:0}function q(e,s){var t;return(t=s.counts[e.id])!=null?t:Xe(e,s.owner)}function Ze(e,s,t){return!Number.isInteger(t)||t<0||t>999||s.readOnly?!1:(t===Xe(e,s.owner)?delete s.counts[e.id]:s.counts[e.id]=t,!0)}function Se(e,s=0,t){let n=(t==null?void 0:t.owner)!==!1&&e.copies[s];return n&&n.price||e.price}function U(e,s,t=0,n){return e.market.quotes[Se(s,t,n)]}var W=e=>e&&Number.isFinite(e.usd)&&e.kind!=="asking"?Math.round(e.usd*100):null;function _(e,s,t,n){let r={n:t,priced:0,proxy:0,proxyCost:0,cost:0,older:0},o=(i,l)=>{let a=W(i);a!=null&&(r.cost+=a*l,r.priced+=l,(i.proxy||i.kind==="guide")&&(r.proxy+=l,r.proxyCost+=a*l),i.date&&Number(i.date.slice(0,4))<Number(e.market.asOf.slice(0,4))&&(r.older+=l))};for(let i=0;i<Math.min(t,s.copies.length);i++)o(U(e,s,i,n),1);return t>s.copies.length&&o(e.market.quotes[s.price],t-s.copies.length),r}function Me(e,s,t){let n=s.cards.map($=>q($,t)),r=Math.min(...n),o=n.map(($,L)=>$?0:L+1).filter(Boolean),i=s.cards.map($=>W(U(e,$,0,t))),l=i.every($=>$!=null)?i.reduce(($,L)=>$+L,0):null,a=W(e.market.quotes[s.price]),d=n.reduce(($,L)=>$+L,0),f=9-o.length,h=s.list?q(s.list,t):0,y=s.cards.reduce(($,L,B)=>$+_(e,L,n[B],t).cost,0),S=s.cards.reduce(($,L,B)=>$+_(e,L,n[B],t).priced,0),b=s.cards.reduce(($,L)=>$+_(e,L,r,t).cost,0),w=s.cards.reduce(($,L)=>$+_(e,L,r,t).priced,0),x=a!=null&&l!=null?a-l:null;return{board:s,slots:f,complete:r,owned:d,missing:o,unplaced:h,whole:a,singles:l,difference:x,pricedPieces:y,matched:S,adjustment:a!=null?r*a-b:0,adjustedCount:a!=null?9*r-w:0}}function ne(e,s){let t={n:0,priced:0,cost:0,proxy:0,proxyCost:0,older:0,stickers:0,types:0,extra:0,bySeries:{},unpriced:[]};for(let n of e.cards){let r=q(n,s);if(!r)continue;let o=_(e,n,r,s);n.kind==="sticker"&&(t.stickers+=r),o.priced<r&&t.unpriced.push({card:n,count:r-o.priced}),t.types++,t.extra+=r-1;let i=n.series||"other",l=t.bySeries[i]||(t.bySeries[i]={...n.set,n:0,priced:0,cost:0,proxy:0,proxyCost:0,older:0,id:i});for(let a of Object.keys(o))l[a]+=o[a],t[a]+=o[a]}return t.puzzles=e.boards.map(n=>Me(e,n,s)),t.complete=t.puzzles.filter(n=>n.complete>0).length+e.modern.filter(n=>n.members.every(r=>q(r,s)>0)).length,t.grouped=t.puzzles.reduce((n,r)=>n+r.adjustment,t.cost),t.groupedCount=t.puzzles.reduce((n,r)=>n+r.adjustedCount,t.priced),t}var It=new Intl.Collator("en",{numeric:!0}).compare;function G(e,s,{query:t="",series:n="",order:r="binder",show:o="all"}={}){let i=t.trim().split(/\s+/).map(ke),l=h=>W(U(e,h,0,s)),a=e.cards.filter(h=>{if(n&&n!==(h.series||"other"))return!1;let y=q(h,s);return o==="owned"&&!y||o==="missing"&&y||o==="extras"&&y<2||o==="stickers"&&h.kind!=="sticker"||o==="pieces"&&h.kind==="sticker"||o==="unknown"&&!(y&&_(e,h,y,s).priced<y)?!1:i.every(S=>h.words.includes(S))});if(r==="binder")return a;let d=r==="high"||r==="newest"?-1:1,f=r==="oldest"||r==="newest";return a.sort((h,y)=>{let S=f?h.set.year:l(h),b=f?y.set.year:l(y);if(r!=="name"){if(S!==b)return S==null?1:b==null?-1:(S-b)*d;if(f&&h.series!==y.series)return Object.keys(e.series).indexOf(h.series)-Object.keys(e.series).indexOf(y.series)}return It(h.name,y.name)||h.slot-y.slot})}function we(e,s,t="binder"){let n=s.owner&&t==="binder"?e.pages.map(o=>({id:o.id,extra:o.extra,slots:o.photos.map(i=>e.byPhoto.get(i)||null)})):[],r=G(e,s,{show:"owned",order:t}).filter(o=>!n.length||!o.copies.length);for(let o=0;o<r.length;o+=9){let i=r.slice(o,o+9).map(l=>{var a;return{id:l.id,photo:(a=l.copies[0])==null?void 0:a.photo,index:0,back:!1}});for(;i.length<9;)i.push(null);n.push({slots:i,added:!!(s.owner&&t==="binder")})}return n}function Te(e,s=!1){return{v:1,name:e.trim(),owner:s,counts:{},page:0}}function Ce(e,s){return!e||e.v!==1||typeof e.name!="string"||!e.name.trim()||e.name.length>36||typeof e.owner!="boolean"||e.owner&&e.name!==s.album.owner||e.page!=null&&(!Number.isSafeInteger(e.page)||e.page<0)||!e.counts||typeof e.counts!="object"||Array.isArray(e.counts)?!1:Object.keys(e.counts).every(t=>s.byId.has(t)&&Number.isInteger(e.counts[t])&&e.counts[t]>=0&&e.counts[t]<=999)}function Ge(e,s){let t="wp:"+e.album.id+":1:",n=b=>t+(b.owner?"owner":"reader-"+b.name.trim().toLowerCase()),r=t+"current",o="",i=new Map,l=new Set,a=new Set;function d(b){if(a.has(b))return i.get(b);try{return localStorage.getItem(b)}catch(w){return a.add(b),i.get(b)}}function f(b,w){i.set(b,w);try{if(l.has(b))throw Error();localStorage.setItem(b,w),a.delete(b)}catch(x){a.add(b)}}let h=()=>a.has(o)||a.has(r);function y(b){if(!b||!b.startsWith(t))return null;let w=d(b);if(!w)return null;let x;try{x=JSON.parse(w)}catch(E){}let $=E=>Ce(E,e)&&n(E)===b&&!E.readOnly;if($(x))return x;if(!l.has(b)){try{localStorage.setItem(b+":previous:"+Date.now(),w)}catch(E){a.add(b),l.add(b)}s("This binder came from another version. Check your counts before saving a backup.")}if(!(x!=null&&x.counts)||typeof x.counts!="object")return null;let L={};for(let E of Object.keys(x.counts))e.byId.has(E)&&(L[E]=x.counts[E]);let B={...x,counts:L};return $(B)?B:null}function S(b,w){if(!b||b.readOnly)return;let x=n(b);if(w){let $=y(x);if($){if(w.cardId){let L=w.cardId;L in b.counts?$.counts[L]=b.counts[L]:delete $.counts[L],b.page=$.page}b.counts=$.counts}}o=x,f(x,JSON.stringify(b)),(!w||a.has(r))&&f(r,x),h()&&s("This browser could not save your binder. Download a copy before leaving.")}return{current:()=>(o=d(r),y(o)),load(b,w){let x=Te(w?e.album.owner:b,w),$=y(n(x))||x;return S($),$},changed(b,w){if(!b||b.readOnly||n(b)!==w)return null;let x=y(w);return x&&JSON.stringify(x.counts)!==JSON.stringify(b.counts)?x:null},save:S,isTemporary:h}}function Qe(e,s){var n;let t={};for(let r of e.cards){let o=(n=s.counts[r.id])!=null?n:s.owner?r.copies.length:0;o&&(t[r.id]=o)}return{v:1,album:e.album.id,name:s.name,owner:s.owner,items:t}}function et(e,s){if(!s||s.album!==e.album.id||!Ce({...s,counts:s.items},e))throw new Error("This file does not match this album. Your binder is unchanged.");let t=Te(s.name,s.owner);for(let n of e.cards){let r=s.items[n.id]||0;r!==(t.owner?n.copies.length:0)&&(t.counts[n.id]=r)}return t}function tt(e,s){let t=e.split("#")[0].split("?")[0];if(s.owner&&!Object.keys(s.counts).length)return t+"#album";let n=JSON.stringify([1,s.name,s.owner,s.counts]),r=new TextEncoder().encode(n),o="";for(let i of r)o+=String.fromCharCode(i);return t+"#view="+btoa(o).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}function Le(e,s){if(e==="#album"||e==="#"+encodeURIComponent(s.album.owner.toLowerCase()))return{...Te(s.album.owner,!0),readOnly:!0};if(!e.startsWith("#view="))return null;try{if(e.length>64e3)throw Error();let t=atob(e.slice(6).replace(/-/g,"+").replace(/_/g,"/")),n=Uint8Array.from(t,d=>d.charCodeAt(0)),[r,o,i,l]=JSON.parse(new TextDecoder().decode(n)),a={v:r,name:o,owner:i,counts:l,page:0,readOnly:!0};if(Ce(a,s))return a}catch(t){}throw new Error("This shared link is incomplete. Ask for a new link.")}function u(e){return String(e==null?"":e).replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s])}var Nt={binder:'<rect x="3" y="3" width="17" height="18" rx="2"/><path d="M8 3v18M2 8h3m-3 8h3m6-9h6m-6 4h4"/>',catalogue:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',puzzle:'<path d="M3 4h6a3 3 0 1 1 6 0h5v6a3 3 0 1 1 0 5v6h-6a3 3 0 1 0-5 0H3v-6a3 3 0 1 0 0-5z"/>',dollar:'<circle cx="12" cy="12" r="10"/><path d="M15.5 8H10a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8.5M12 6v12"/>',plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',right:'<path d="m9 5 7 7-7 7"/>',left:'<path d="m15 5-7 7 7 7"/>',arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',down:'<path d="m6 9 6 6 6-6"/>',pen:'<path d="m3 21 1-6L16.5 2.5a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20zM14 5l5 5M4 15l5 5"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2z"/>',share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-4m0 10-6-4"/>',search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',eye:'<path d="M2 12C6 3 18 3 22 12 18 21 6 21 2 12Z"/><circle cx="12" cy="12" r="3"/>',save:'<path d="M4 3h13l4 4v14H3V3zM7 3v6h9V3M8 21v-8h8v8"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5"/>',upload:'<path d="M12 16V4M6 10l6-6 6 6M3 16v5h18v-5"/>',close:'<path d="M5 5l14 14M5 19 19 5"/>',check:'<path d="m3 12 6 6L21 5"/>',flip:'<path d="m8 6-5 5 5 5M4 11h10a6 6 0 0 1 0 12M14 18V2h7v7"/>',turn:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6M10 7v6"/>',motion:'<rect x="6" y="3" width="12" height="18" rx="2" transform="rotate(20 12 12)"/><path d="M2 9q-2 5 0 8m20-3q2-5 0-8m-13 11 2 .7"/>',light:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',link:'<path d="m10 14 4-4m-5 0-3 3a4 4 0 0 0 6 6l3-3m0-2 3-3a4 4 0 0 0-6-6L9 8"/>',external:'<path d="M13 3h8v8m0-8L11 13m-2-8H4v15h15v-5"/>',sort:'<path d="M4 6h10M4 11h7m-7 5h4m10-13v17m-4-4 4 4 4-4"/>',filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',help:'<circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 3v.1"/>',heart:'<path d="M12 21C10 18 2 14 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 6-8 10-10 13Z" fill="currentColor"/>',star:'<path d="m12 2 3 6 7 1-5 5 1.5 7-6.5-3-6.5 3L7 14 2 9l7-1z" fill="currentColor"/>',list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2"/>',copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 15H3V3h12v1"/>',expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',mail:'<path d="M2 5h20v14H2zM2 5l10 9 10-9"/>'},k=(e,s=21)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${Nt[e]}</svg>`,D=(e,s)=>/^https?:\/\//i.test(e)?`<a href="${u(e)}" rel="noopener noreferrer" target="_blank">${u(s)} ${k("external",15)}</a>`:"",j=(e,s,t=s+"s")=>e+" "+(e===1?s:t),A=e=>e==null?"\u2014":"$"+(e/100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,","),qe=(e,s=!1)=>"photos/"+(s?"":"t/")+e+".webp",V=(e,s="",t="")=>`<img class="${t}" src="${qe(e)}" alt="${u(s)}" width="250" height="350" decoding="async" draggable="false">`,g=(e,s,t,n="bevel",r=!0,o="")=>`<button class="${n}" type="button" data-act="${e}" aria-label="${u(s)}" title="${u(s)}" ${o}>${t?k(t):""}${r?"<span>"+u(s)+"</span>":""}</button>`;function M(e,s=!1){if(document.getElementById("messages").textContent=e,!s)return;let t=document.getElementById("toast");t.hidden=!1,t.textContent=e,clearTimeout(M.timer),M.timer=setTimeout(()=>{t.hidden=!0},3700)}function xe(e,s,t=!1){return t?`<strong class="noedit">${j(s,"copy","copies")}</strong>`:`<div class="counter" role="group" aria-label="${u(e.name)} quantity" data-for="${e.id}">
    ${g("less","Remove one "+e.name,"minus","step",!1,s<=0?"disabled":"")}
    <button class="amount" data-act="quantity" aria-label="${u(e.name)} quantity, ${s}. Enter a number.">${s}</button>
    ${g("more","Add one "+e.name,"plus","step",!1,s>=999?"disabled":"")}
  </div>`}var Ae='<img class="logo" src="art/wacky-packages.png" width="288" height="272" alt="Wacky Packages">',he='<img class="worm" src="art/worm.webp" width="458" height="458" alt="">';function st(e,s=!1,t="",n=""){let{album:r}=e;return`<main class="splash">
    <div class="fan" aria-hidden="true">${matchMedia("(min-width:901px)").matches?r.cover.map(i=>V(i)).join(""):""}</div>
    <section class="window invite" role="dialog" aria-modal="true" aria-labelledby="hello">
      <div class="bar"><span>${k("binder",23)} Wacky Packages Sticker Album</span>${g("about","About this album","help","tool",!1)}</div>
      <div class="inside">
        <div class="cover rays">
          <div class="wire"><i></i><i></i><i></i></div>
          <div class="speckle"></div>
          ${Ae}
          <span class="cover-title">Sticker Album</span>
          ${he}
          <span class="twinkle a"></span><span class="twinkle b"></span><span class="twinkle c"></span>
          <span class="twinkle d"></span>
        </div>
        <div class="sign-in">
          <div class="eyebrow">${k("star",14)} <b>Collector\u2019s Club</b> ${k("star",14)}</div>
          ${s?`<h1 id="hello" tabindex="-1">${u(r.question)}</h1>
            <p>Choose Yes to open ${u(r.owner)}\u2019s collection. Choose No for your own binder.</p>
            <div class="answers">
              ${g("mom","Yes","check","primary")}
              ${g("other","No","user","bevel")}
            </div>
            ${g("back-name","Change name","left","textlink")}`:`<h1 id="hello">What\u2019s your name?</h1>
          <form id="name-form">
            <label class="field" for="your-name">${k("pen",23)}
              <input id="your-name" type="text" name="name" maxlength="36" autocomplete="given-name" autocapitalize="words" enterkeyhint="go" required placeholder="Your first name" value="${u(t)}">
            </label>
            <button class="primary open-book" type="submit">Open my binder ${k("arrow",25)}</button>
          </form>
          <div class="or"><span>or</span></div>
          ${n?g("resume","Back to "+n+"\u2019s binder","left","textlink visitor"):g("visit","View "+r.owner+"\u2019s binder","eye","textlink visitor")}`}
        </div>
      </div>
      <div class="statusline">${k("save",17)} <span>Your binder saves on this device.</span><i></i></div>
    </section>
  </main>`}var ae={binder:["Binder","binder"],catalogue:["Catalogue","catalogue"],puzzles:["Puzzles","puzzle"],value:["Value","dollar"]},nt=[["binder","Binder order"],["high","Price \u2193 High first"],["low","Price \u2191 Low first"],["oldest","Year \u2191 Old first"],["newest","Year \u2193 New first"],["name","Name A\u2013Z"]];function oe(e,s,t,n,r="",o=""){return`<label class="select ${r}">${o?k(o,20):""}<select id="${e}" aria-label="${u(s)}">${t.map(([i,l])=>`<option value="${u(i)}"${String(i)===String(n)?" selected":""}>${u(l)}</option>`).join("")}</select>${k("down",18)}</label>`}function Oe(e){return`<span><b>${j(e.n,"card")}</b></span><span>${j(e.complete,"puzzle")} complete</span><span>${e.priced?"<b>"+A(e.cost)+"</b> est.":"No estimate"}</span>`}function rt(e,s,t,n,r,o){let i=u(s.name),l=Object.entries(ae).map(([a,[d,f]])=>g(a,d,f,"tab "+a+"-tab",!0,a===n?'aria-current="page"':""));return`<main class="album window">
    <div class="bar app-bar">
      <span>${k("binder",23)} <span>Wacky Packages <span class="long-title">Sticker Album</span></span></span>
      <div class="tools">
        ${g("share","Share","share","tool share")}
        ${s.readOnly?g("my","My binder","user","tool me"):g("profile","My binder and backups","user","tool",!1)}
        ${g("about","Help and credits","help","tool",!1)}
      </div>
    </div>
    <header class="mast rays">
      <div class="speckle"></div>${Ae}
      <span class="twinkle a"></span><span class="twinkle b"></span>
      <div class="greeting">
        <h1>${s.readOnly?i+"\u2019s binder":"Welcome "+i+"!"}</h1>
        <div class="quick" id="quick">${Oe(t)}</div>
      </div>
      ${he}
    </header>
    ${s.readOnly?"":`<aside class="notice" id="storage-notice"${o?"":" hidden"}>This browser cannot save changes. ${g("download","Save a backup","download","textlink")}</aside>`}
    ${s.readOnly?`<aside class="readonly">${k("eye",19)} You\u2019re viewing a shared binder. ${g("my","Open mine","arrow","textlink")}</aside>`:""}
    <nav class="tabs" aria-label="Sections">
      <div class="tab-pair">${l.slice(0,2).join("")}</div>
      <div class="tab-pair">${l.slice(2).join("")}</div>
    </nav>
    <section id="panel" class="panel ${n}-view" aria-label="${ae[n][0]}">${r}</section>
    <footer class="statusline">
      <span>${s.owner?k("heart",16):k("save",16)} ${s.owner?u(e.album.dedication):s.readOnly?"Only the owner can edit their copy.":"Your binder saves in this browser."}</span>
      ${g("about","Help","help","textlink")}<i></i>
    </footer>
  </main>`}function Wt(e){return`<span class="card-label">${k(e.kind==="sticker"?"star":"puzzle",22)}<b>${u(e.name)}</b><small>${u(e.set.year)}</small></span>`}function Yt(e,s,t,n=""){let r=s.photo,o=e.copies[s.index],i=t>s.index,l=e.name+(s.back?e.pos?" \xB7 Checklist":" \xB7 Back":"")+(e.copies.length>1?" \xB7 Copy "+(s.index+1):""),a=s.back?o.backRotate:(o==null?void 0:o.rotate)||0;return`<button class="pocket${i?"":" absent"}" data-act="card" data-id="${e.id}" data-photo="${r||""}" title="${u(l)}" aria-label="${u((n?n+". ":"")+l)}. ${j(t,"copy","copies")}.">
    ${r?V(r,"",a===180?"upside":""):Wt(e)}
    ${t>1&&i?'<span class="badge">\xD7'+t+"</span>":""}
    ${i?"":'<span class="badge">Removed</span>'}
  </button>`}function Bt(e,s,t,n){let r=(t.added?"Added cards":t.extra?"Extra cards":"Page")+" "+(n+1);return`<section class="sleeve" aria-label="${r}">
    <div class="sockets">${t.slots.map((o,i)=>`<div class="pouch">${o?Yt(e.byId.get(o.id),o,q(e.byId.get(o.id),s),"Pocket "+(i+1)):""}</div>`).join("")}</div>
    <div class="number"><span>${r}</span></div>
  </section>`}function Ee(e,s){return s.readOnly?`<section class="blank">${he}
    <div><h2>This binder is empty.</h2>
      <p>You can browse the catalogue or open your own binder.</p>
      ${g("catalogue","Browse cards","catalogue","primary")}
      ${g("my","Open mine","user","textlink")}</div>
  </section>`:`<section class="blank">
    ${he}
    <div><h2>Ready for your first card?</h2>
    <p>Find your cards in the catalogue. Tap <strong>+</strong> to add each one.</p>
    ${g("catalogue","Browse cards","catalogue","primary")}
    ${!s.owner&&!s.readOnly?g("visit","View "+e.album.owner+"\u2019s binder","eye","textlink"):""}
    </div>
  </section>`}function je(e,s,t){let n=we(e,s,t.order);if(t.pageMax=n.length,!n.length)return t.page=0,Ee(e,s);let r=t.spread?2:1,o=Math.min(n.length-1,Math.max(0,t.page||0));o-=o%r,t.page=o;let i=window.innerWidth/parseFloat(getComputedStyle(document.documentElement).fontSize)<23,l=[];for(let f=0;f<n.length;f+=r){let h=r===2&&n[f+1]?"\u2013"+(f+2):"",y=n[f].extra?"Extras ":n[f].added?"Added ":h?"Pages ":"Page ";l.push([f,(i?"":y)+(f+1)+h+(t.spread?" of ":i?"/":" / ")+n.length])}let a=`<div class="page-steps">
    ${g("prev","Previous page","left","bevel",!1,o?"":"disabled")}
    ${oe("jump","Go to page",l,o,"jump")}
    ${g("next","Next page","right","bevel",!1,o+r>=n.length?"disabled":"")}
  </div>`,d=n.slice(o,o+r);return`<div class="book-tools">
    <div class="sorter">${oe("book-sort","Sort the binder",nt,t.order,"sort","sort")}</div>
    ${a}
    <div class="find">${g("find","Find a card","search","bevel")}</div>
  </div>
  <div class="desk">
    <div class="book ${d.length===2?"spread":"single"}" id="book">
      <div class="rings" aria-hidden="true"><i></i><i></i><i></i></div>
      ${d.map((f,h)=>Bt(e,s,f,o+h)).join("")}
    </div>
  </div>
  <div class="hint">${k("zoom",20)} <span>Tap a card to see it up close. <span class="swipe-hint">Swipe to turn the page.</span></span></div>`}var re=12;function Pe(e,s){let t=Object.keys(e.series).map(o=>{let i=e.cards.filter(a=>a.series===o&&a.kind==="sticker"),l=i.filter(a=>q(a,s)>0).length;return{id:o,set:e.series[o],count:l,n:i.length}}).filter(o=>o.n),n=t.filter(o=>o.count===o.n),r=n.length===1?u(n[0].set.name)+" complete!":n.length?n.length+" sets complete!":"";return`<summary>Sticker checklists ${r?"<span>"+k("check",16)+" "+r+"</span>":""}</summary>
    <p>Each design counts once. Choose a series to see all its stickers.</p>
    <div class="checklist-grid">${t.map(({id:o,set:i,count:l,n:a})=>`<button class="set-meter" data-act="filter" data-series="${o}" data-show="stickers">
      <span>${u(i.name)} \xB7 ${i.year}</span><b>${l===a?k("check",17):""} ${l} / ${a}</b>
      <i><u style="width:${100*l/a}%"></u></i>
    </button>`).join("")}</div>`}function ot(e,s,t){let n=[["","All series"],...Object.entries(e.series).map(([o,i])=>[o,i.name+" \xB7 "+i.year])];e.cards.some(o=>!o.series)&&n.push(["other","Series unknown"]);let r=[["all","All cards"],["owned","In my binder"],["missing","Missing"],["extras","Duplicates"],["stickers","Stickers"],["pieces","Puzzle cards"],["unknown","Unpriced in binder"]];return s.readOnly&&(r[1][1]="In the binder"),`<div class="filters">
    <label class="field search">${k("search")}<input type="search" id="query" placeholder="Find a card or product" aria-label="Search names, brands or years" value="${u(t.query)}" autocomplete="off"></label>
    ${oe("series","Filter by series",n,t.series,"sets")}
    ${oe("show","Show cards",r,t.show,"show","filter")}
    ${oe("order","Sort the catalogue",nt,t.order,"sort","sort")}
    </div><details id="checklists" class="series-summary">${Pe(e,s)}</details><div id="results">${Ie(e,s,t)}</div>`}function Ie(e,s,t){var f;let n=G(e,s,t);t.start>=n.length&&(t.start=Math.floor((n.length-1)/re)*re),t.start=Math.max(0,t.start);let r=n.slice(t.start,t.start+re),o=n.length;t.nextId=(f=n[t.start+r.length])==null?void 0:f.id;let i=o>re||t.start>0,l=i?t.start+1+"\u2013"+(t.start+r.length)+" of "+o+" cards":j(o,"card"),a="";if(t.series&&e.series[t.series]){let h=e.series[t.series],y=e.cards.filter(b=>b.kind==="sticker"&&b.series===t.series),S=y.filter(b=>q(b,s)>0).length;a=`<details class="series-summary"><summary>${u(h.name)} \xB7 <span id="set-count">${S}</span> of ${y.length} sticker designs</summary><p>${u(h.history)}</p><p>${u(h.rarity)}</p></details>`}let d=i?`<div class="list-pager">${g("back-list","Previous cards","left","bevel",!1,t.start?"":"disabled")}<span>${l}</span>${g("more-list","Next cards","right","bevel",!1,t.start+re<o?"":"disabled")}</div>`:`<strong>${l}</strong>`;return`${a}<div class="result-top"><span class="help-copy">${s.readOnly?"Select a card to see its story.":"Use + and \u2212 to count copies."}</span>${d}${g("reset-filters","Reset","turn","textlink")}</div>
    ${o?`<div class="entry-list">${r.map(h=>Rt(e,s,h,t.show)).join("")}</div>`:`<div class="no-results"><h2>No matches</h2><p>Try part of the name or clear the filters.</p>${g("reset-filters","Show all cards","turn","bevel")}</div>`}
    ${i?`<div class="result-bottom">${d}</div>`:""}`}function Rt(e,s,t,n){let r=q(t,s),i=n==="unknown"?Math.max(0,t.copies.findIndex((f,h)=>h<r&&W(U(e,t,h,s))==null)):0,l=t.copies[i],a='data-id="'+t.id+'" data-photo="'+(i&&(l==null?void 0:l.photo)||"")+'"',d=t.pos?"Piece "+t.pos:t.number?"#"+t.number:"";return`<article class="entry" data-entry="${t.id}">
    <button class="row-photo" aria-label="Inspect ${u(t.name)}" data-act="card" ${a}>
      ${l?V(l.photo,"",l.rotate===180?"upside":""):`<span class="no-photo">${k(t.kind==="sticker"?"list":"puzzle",29)}<small>No photo</small></span>`}
    </button>
    <div class="row-details">
      <button class="card-title" data-act="card" ${a}>${u(t.name)}</button>
      <div class="card-set">${u(t.set.name)}${d&&!t.pos?" \xB7 "+u(d):""}${t.set.year?" \xB7 "+t.set.year:""}</div>
      <div class="row-controls">
        <div class="unit" data-unit="${t.id}" data-index="${i}">${Ne(e,t,r,s,i)}</div>
        ${xe(t,r,s.readOnly)}
      </div>
    </div>
  </article>`}function Ne(e,s,t,n,r=0){let o=W(U(e,s,r,n));if(o==null)return'<span class="unpriced">Unpriced</span>';let i=_(e,s,t,n),l=t>1&&(i.priced<t||i.cost!==t*o)?"copy 1":"each";return"<b>"+A(o)+"</b> <small>"+l+"</small>"}var Ht=window.matchMedia("(prefers-reduced-motion: reduce)"),Q=()=>Ht.matches;function ee(e,s,t=280,n=0){if(!(!e||!e.animate||Q()))return e.animate(s,{duration:t,easing:"cubic-bezier(.3,0,.22,1)",fill:"backwards",delay:n})}function We(e){let s=document.getElementById("book");if(!s)return;let t=s.querySelectorAll(".sleeve"),n=t[e>0?t.length-1:0];n.style.transformOrigin=e<0?"right center":"left center",ee(n,[{transform:"perspective(1400px) rotateY("+-65*e+"deg)",opacity:.25},{transform:"perspective(1400px) rotateY("+3*e+"deg)",opacity:1,offset:.8},{transform:"perspective(1400px) rotateY(0)",opacity:1}],380)}function at(e,s,t){if(!e||!(s!=null&&s.animate)||Q())return;let n=e.querySelector(".rotated");e.textContent="",e.appendChild(n),e.classList.add("outgoing"),e.setAttribute("aria-hidden","true"),s.parentNode.appendChild(e);let r=t*89.9,o="perspective(980px) rotateY(0deg) scale(1)",i=d=>"perspective(980px) rotateY("+d+"deg) scale(.79)",l=190,a=e.animate([{transform:o,opacity:1},{transform:i(r),opacity:1}],{duration:l,easing:"ease-in"});a.onfinish=()=>e.remove(),s.animate([{transform:i(-r),opacity:0},{transform:i(-r*.94),opacity:1,offset:.04},{transform:o,opacity:1}],{duration:l+40,delay:l,easing:"ease-out",fill:"backwards"})}function it(e){ee(e,[{transform:"scale(1)"},{transform:"scale(1.26)"},{transform:"scale(1)"}],300)}function ct(e,s){let t=null,n=0;e.addEventListener("touchstart",r=>{let o=r.touches[0];t=r.touches.length===1&&r.target.closest("#book")?{x:o.clientX,y:o.clientY}:null},{passive:!0}),e.addEventListener("touchcancel",()=>{t=null},{passive:!0}),e.addEventListener("touchend",r=>{if(!t)return;let o=r.changedTouches[0],i=o.clientX-t.x,l=o.clientY-t.y;t=null,Math.abs(i)>54&&Math.abs(i)>1.65*Math.abs(l)&&(n=Date.now()+330,s(i<0?1:-1))},{passive:!0}),e.addEventListener("click",r=>{Date.now()<n&&r.target.closest(".pocket")&&(r.preventDefault(),r.stopImmediatePropagation())},!0)}function Ye(e){var t;let s=()=>{e.focus(),e.select(),e.setSelectionRange(0,e.value.length);try{if(document.execCommand("copy")){M("Link copied.",!0);return}}catch(n){}M("Select Copy to keep this link.",!0)};(t=navigator.clipboard)!=null&&t.writeText?navigator.clipboard.writeText(e.value).then(()=>M("Link copied.",!0),s):s()}function fe(e){if(!e)return"Date unknown";let[s,t,n]=e.split("-");return t&&n?["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+t-1]+" "+ +n+", "+s:s}function be(e,s,t=!1){let n=e.market.quotes[s];if(!n)return"<p>No reliable sale found. This item stays out of the total.</p>";let r=e.market.sources[n.source],o=W(n)!=null,i=n.samples||1,l=n.kind==="asking"?"Asking price only":o?n.proxy?"From similar sales":i>1?"Median sale price":"One recorded sale":"No close match",a=n.low!=null&&n.low!==n.high?A(Math.round(n.low*100))+" to "+A(Math.round(n.high*100)):"";return`<section class="market">
    <h3>${t?"Full puzzle sales":"Price history"}</h3>
    ${o?`<p><b>${l} \xB7 ${A(W(n))}</b> <span class="currency">USD</span></p>
      <p>${j(i,"sale")}${a?" from "+a:""}. Latest sale on ${fe(n.date)}.</p>`:`<p><b>${l}.</b> ${t?"":"Left out of the total."}</p>`}
    ${n.note?"<p>"+u(n.note)+"</p>":""}
    ${o&&n.samples?`<details class="sale-details" data-sales="${s}">
      <summary>See ${n.proxy?"similar sales":"sale records"} (${i})</summary>
      <div class="sale-list">Loading sales\u2026</div>
    </details>`:n.url?"<p>"+D(n.url,"Check the listing")+"</p>":""}
    ${r?`<div class="market-link">${D(r.url,r.title)}</div>`:""}
  </section>`}var me;function Dt(){return window.WACKY_SALES?Promise.resolve(window.WACKY_SALES):me||(me=new Promise((e,s)=>{let t=document.createElement("script");t.src="evidence.js",t.onload=()=>window.WACKY_SALES?e(window.WACKY_SALES):s(),t.onerror=s,document.head.appendChild(t)}),me)}function lt(e){for(let s of e.querySelectorAll("[data-sales]"))s.addEventListener("toggle",async()=>{if(!s.open)return;let t=s.querySelector(".sale-list");try{let r=(await Dt())[s.dataset.sales];t.innerHTML=r.map(o=>`<div class="sale"><div>${D(o.url,A(Math.round(o.usd*100)))} <time>${fe(o.date)}</time></div>${u(o.condition||"No grade given")}</div>`).join("")+"<p>Condition describes the card that sold. Some sellers reuse their listing pages.</p>"}catch(n){me=null,t.textContent="Could not load the sale details. Open the link below to check the source."}})}var Ft={"nslists.com":"Jeff Allender\u2019s checklist","lostwackys.com":"Lost Wackys","wackypackages.org":"Wacky Packages archive","wackypacks.com":"Wacky Packages archive"};function dt(e){let s=Array.from(new Set(e.filter(Boolean)));return s.length?`<details class="sources"><summary>Sources and pictures</summary>${s.map(t=>{let n="";try{let r=new URL(t),o=r.hostname.replace(/^www\./,""),i=r.pathname.split("/").filter(Boolean).pop()||"";n=(Ft[o]||o)+" \xB7 "+decodeURIComponent(i).replace(/\.(html?|php|jpg)$/,"").replace(/[_-]+/g," ")}catch(r){return""}return D(t,n)}).join("")}</details>`:""}function ze(e,s,t,n=!1){return`<span class="mosaic ${t.wide?"landscape":""}">
  ${t.cards.map(r=>{let o=q(r,s),i=r.copies[0],l=u(r.name+", "+J[r.pos]+". "+(o?j(o,"copy","copies"):"Missing")),a=n?"button":"span";return`<${a} ${n?`data-act="card" data-id="${r.id}" title="${l}" aria-label="${l}"`:""} class="tile ${o?"owned":"empty"}">
      ${i&&o?V(i.photo,"","art rot"+(i.rotate||0)):`<span class="tile-num">${o?k("check",18):""} ${r.pos}</span>`}
    </${a}>`}).join("")}</span>`}function ut(e){return`<span class="seal ${e.complete?"done":""}">${e.complete?k("check",17)+" Complete":e.slots+" / 9"}</span>`}function pt(e){return`<div class="amounts">
    <div><span>9 singles</span> <b>${A(e.singles)}</b></div>
    <div><span>Full puzzle</span> <b>${A(e.whole)}</b></div>
  </div>`}function Ut(e,s,t){let{board:n}=t;return`<article class="board-card">
    <button data-act="puzzle" data-id="${n.id}" class="board-link" aria-label="Open ${u(n.name)}, ${t.slots} of 9">
      <span class="board-art">${ze(e,s,n)}</span>
      <span class="board-caption"><span class="board-name display">${u(n.name)}</span>${ut(t)}</span>
      <span class="series-year">${u(e.series[n.series].name)} \xB7 ${e.series[n.series].year} ${k("right",17)}</span>
    </button>
    ${pt(t)}
  </article>`}function Kt(e,s){let t=e.album.stickersWithPuzzles||{};return Object.keys(t).map(n=>{let r=t[n],o=e.series[n];return`<section class="modern">
      <h2>${u(o.name)} \xB7 ${o.year}</h2>
      <p>These puzzle pieces are on sticker backs. We used the ${D(r.source,"printed numbers")} to place them. Each sticker counts once.</p>
      <div class="number-puzzles">${e.modern.filter(i=>i.series===n).map(({color:i,name:l,members:a})=>{let d=a.filter(f=>q(f,s)>0).length;return`<div>
          <h3>${u(l)}</h3><small>${u(i)} puzzle \xB7 ${d} of 9</small>
          <div class="number-board">${a.map(f=>{let h=q(f,s);return`<button data-act="card" data-id="${f.id}" aria-label="${u(f.name+", #"+f.number+(h?", in binder":", missing"))}" class="${h?"got":""}">${h?k("check",17):""}#${u(f.number)}</button>`}).join("")}</div>
        </div>`}).join("")}</div>
    </section>`}).join("")}function ht(e,s,t){let n=t.puzzles.slice().sort((a,d)=>+!!d.complete-+!!a.complete||d.slots-a.slots||+!!d.unplaced-+!!a.unplaced),r=n.filter(a=>a.slots||a.unplaced),o=n.filter(a=>!a.slots&&!a.unplaced),i=e.cards.filter(a=>a.kind==="unknown"&&q(a,s)),l=a=>`<div class="board-grid">${a.map(d=>Ut(e,s,d)).join("")}</div>`;return`<div class="section-intro"><h2>Nine cards, one picture!</h2>
    <p>Turn over nine checklists and line them up. Tap a puzzle to see the pieces, the gaps and the prices.</p></div>
    ${r.length?l(r):l(n)}
    ${i.length?`<aside class="mystery"><h3>Where do these go?</h3><p>Both sides would help place these blue pieces.</p>
      ${i.map(a=>`<button data-act="card" data-id="${a.id}">${V(a.copies[0].photo)}<span>${u(a.name)} ${k("right",16)}</span></button>`).join("")}
    </aside>`:""}
    ${r.length&&o.length?`<details class="absent-boards"><summary>Other vintage puzzles (${o.length})</summary>${l(o)}</details>`:""}
    ${Kt(e,s)}`}function mt(e,s,t){let n=Me(e,t,s),r=e.series[t.series],o=n.difference,i=n.owned-n.slots,l=t.list;return`<div class="joined">
    <section class="assembly">
      ${ze(e,s,t,!0)}
      <div class="assembly-actions">${g("assemble","Put it together","puzzle","bevel")}
        ${g("expand-puzzle","Zoom in","zoom","bevel",!1)}</div>
      <p>Tap a square to see that piece.</p>
    </section>
    <div class="notes">
      <div class="series-year">${u(r.name)} \xB7 ${u(r.released)}</div>
      <div class="board-caption"><h2>${u(t.name)}</h2>${ut(n)}</div>
      <p>${u(t.story)}</p>
      <section class="checklist">
        <h3>${n.complete?j(n.complete,"full puzzle"):n.slots+" of 9 pieces"}</h3>
        ${n.missing.length?`<p>Still needed</p><div class="missing">${n.missing.map(a=>g("card",a+" \xB7 "+J[a],null,"bevel",!0,'data-id="'+t.cards[a-1].id+'"')).join("")}</div>`:""}
        ${i?`<p>${j(i,"extra piece")} beyond the first copy of each position.</p>`:""}
        ${l&&(n.unplaced||!s.readOnly)?g("card",n.unplaced?j(n.unplaced,"checklist")+" with hidden art":"Add a checklist with hidden art","list","textlink",!0,'data-id="'+l.id+'"'):""}
        ${s.owner&&t.note?"<p>"+u(t.note)+"</p>":""}
        <p>${D(t.url,"See the collector\u2019s reference")}</p>
      </section>
      <section class="comparison">
        <h3>What could one set bring?</h3>
        ${pt(n)}
        ${o!=null?`<p>${o?"A full puzzle\u2019s estimated price is <b>"+A(Math.abs(o))+" "+(o>0?"more":"less")+"</b> than the nine single prices added up.":"Both estimates are the same."}</p>`:""}
        <p>${n.complete?"This compares one of each piece. Extras stay separate.":"These are reference prices for all nine positions. Missing pieces stay out of your total."}</p>
        ${n.owned?`<p>The ${n.matched} priced pieces here add up to <b>${A(n.pricedPieces)}</b>, including extras.</p>`:""}
      </section>
      ${be(e,t.price,!0)}
      <details><summary>All nine single prices</summary>
        ${t.cards.map(a=>`<button class="piece-price" data-act="card" data-id="${a.id}"><span>${a.pos} \xB7 ${J[a.pos]}</span><b>${A(W(U(e,a,0,s)))} ${k("right",16)}</b></button>`).join("")}
      </details>
    </div>
  </div>`}function _t(e){let s=e.album.auctionNotes;return s!=null&&s.length?`<details class="auction"><summary>What did other collections sell for?</summary>
    <p>Each group had different cards and wear. These auction results give context. They stay out of this binder\u2019s estimate.</p>
    ${s.map(t=>`<div class="lot"><b>${A(Math.round(t.usd*100))}</b> ${u(t.note)}<br>${D(t.url,t.venue+" \xB7 "+fe(t.date))}</div>`).join("")}
    </details>`:""}function ft(e,s,t){if(!t.n)return Ee(e,s);let n=Object.values(t.bySeries).sort((a,d)=>d.cost-a.cost),r=G(e,s,{order:"high",show:"owned"}).filter(a=>W(U(e,a,0,s))!=null).slice(0,4),o=t.puzzles.filter(a=>a.complete&&a.whole!=null),i=t.priced-t.proxy,l=[i?j(i,"card")+(i===1?" has":" have")+" matching sales ("+A(t.cost-t.proxyCost)+").":"",t.proxy?t.proxy+(t.proxy===1?" uses":" use")+" similar sales ("+A(t.proxyCost)+").":"",t.older?t.older+(t.older===1?" relies":" rely")+" on sales before "+e.market.asOf.slice(0,4)+".":""].filter(Boolean);return`<div class="section-intro"><h2>What\u2019s in this binder?</h2>
    <p>${j(t.stickers,"sticker")} and ${j(t.n-t.stickers,"puzzle card")}. Prices in US dollars, checked ${fe(e.market.asOf)}.</p>
    </div>
    <div class="value-columns">
      <div>
        <div class="totals">
          <section><h3>Sold one by one</h3><strong>${t.priced?A(t.cost):"\u2014"}</strong><p>${t.priced} of ${j(t.n,"card")} priced</p></section>
          ${o.length?`<section><h3>With whole puzzles</h3><strong>${A(t.grouped)}</strong><p>${j(o.reduce((a,d)=>a+d.complete,0),"complete set")} counted together</p></section>`:""}
        </div>
        <p class="explain">${l.join(" ")}</p>
        ${t.unpriced.length?g("filter","See "+j(t.n-t.priced,"unpriced card"),"search","textlink",!0,'data-show="unknown"'):""}
        <p class="caution">One offer for this binder may be lower. Most prices come from one Wacky Mall seller. Wear, writing and backs can change the price.</p>
        ${_t(e)}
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
            ${o.map(a=>`<button data-act="puzzle" data-id="${a.board.id}"><span>${u(a.board.name)}</span><span>${A(a.singles)}</span><span>${A(a.whole)} ${k("right",16)}</span></button>`).join("")}
          </div></section>`:""}
      </div>
      <div>
        ${r.length?`<h3>Highest single prices</h3><div class="top-cards">${r.map(a=>`<button data-act="card" data-id="${a.id}">
          ${a.copies.length?V(a.copies[0].photo):k("list",42)}<span>${u(a.name)}</span><b>${A(W(U(e,a,0,s)))}</b>
        </button>`).join("")}</div>${g("filter","See all by price","sort","textlink",!0,'data-show="owned" data-order="high"')}`:""}
        <h3 class="series-header">Totals by series</h3>
        <div class="price-table series-table">
          <div class="price-head"><span>Series</span><span>Priced</span><span>Singles</span></div>
          ${n.map(a=>`<button data-act="filter" data-show="owned" data-series="${a.id}">
          <span>${u(a.name)}</span><span>${a.priced} / ${a.n}</span><span>${A(a.priced?a.cost:null)} ${k("right",16)}</span></button>`).join("")}
        </div>
      </div>
    </div>`}function Be(e,s,t,n=!0){return`<span class="rotated ${s%180?"wide":""}"><img class="art rot${s||0}" draggable="false"
    src="${qe(e,n)}" width="750" height="1050" alt="${u(t)}"></span>`}function Re(e,s){let t=e.copies[s.index],n=s.back?t==null?void 0:t.backRotate:t==null?void 0:t.rotate;return{photo:s.back?t==null?void 0:t.back:t==null?void 0:t.photo,angle:((n||0)+(s.spin||0))%360}}function Jt(e,s,t,n){let{loc:r,sequence:o,i}=n,l=t.copies[r.index],{photo:a,angle:d}=Re(t,r),f=e.byPhoto.get(a),h=f?"Page "+(f.page+1)+" \xB7 Pocket "+f.slot:"",y=t.copies.length>1?oe("copy-menu","Select a photographed copy",t.copies.map((b,w)=>[w,"Copy "+(w+1)+" of "+t.copies.length+(b.marked?" \xB7 Marked":b.uncertain?" \xB7 Check back":"")]),r.index):"",S=a?`<div class="image-controls">
    ${l!=null&&l.back?g("flip","Flip","flip","bevel"):""}
    ${g("rotate","Turn the card","turn","bevel",!1)}
    ${g("zoom","Zoom in","zoom","bevel",!1)}
    ${Q()?"":g("shine","Move the light","light","bevel",!1)}
    ${window.DeviceOrientationEvent&&window.isSecureContext&&navigator.maxTouchPoints?g("motion","Tilt with your phone","motion","bevel",!1,'aria-pressed="false"'):""}
  </div>`:"";return`<div class="stage">
    <div class="stage-head">
      ${o.length>1?g("prior","Previous card","left","tool",!1,i<=0?"disabled":""):""}
      <span>${f?(s.owner?"":"Sample \xB7 ")+h:o.length>1?i+1+" / "+o.length:"Checklist entry"}</span>
      ${o.length>1?g("following","Next card","right","tool",!1,i>=o.length-1?"disabled":""):""}
    </div>
    <div class="stand${l!=null&&l.back?" paired":""}">
      ${a?`<div class="card-pad ${d%180?"sideways":""}">
        <div class="specimen">
          ${Be(a,d,t.name+(r.back?t.pos?", checklist side":", back":""))}
          <div class="laminate"><div class="glare"></div></div>
        </div>
      </div>`:`<div class="no-image">${k(t.pos?"puzzle":"list",42)}<b class="display">${u(t.name)}</b>There is no photo for this card.</div>`}
    </div>
    ${S}
    ${a?'<p class="drag-help">Drag the card to change the light.</p>':""}
    ${y?`<div class="copy-choices">${y}</div>`:""}
  </div>`}function He(e,s,t){let n=q(t,s);if(!n)return s.readOnly?"Outside this binder.":"Tap + to add this card.";let r=_(e,t,n,s);return r.priced?A(r.cost)+" for "+(r.priced===n?j(n,"copy","copies"):r.priced+" of "+n+" copies"):"No price for "+j(n,"copy","copies")+"."}function Vt(e,s,t,n){var f;let r=t.rarity||(t.pos?t.short?"Printed less often":"Regular print":""),o=(n==null?void 0:n.variant)||t.variant,i=t.product||((f=t.board)==null?void 0:f.product),l=[t.number?"#"+t.number:null,r,o,t.pos?J[t.pos]:null,n!=null&&n.marked?"Handwritten marks":null,n!=null&&n.uncertain||t.confidence==="uncertain"?"Check the back":t.confidence==="likely"?"Likely edition":null].filter(Boolean),a=t.board,d=t.set;return`<section class="card-about">
    ${l.length?`<div class="tags">${l.map(h=>`<span>${u(h)}</span>`).join("")}</div>`:""}
    ${i?`<p><b>Based on</b> ${u(i)}</p>`:""}
    ${t.note?`<p>${u(t.note)}</p>`:""}
    ${n!=null&&n.note?`<p>${u(n.note)}</p>`:""}
    ${n&&!n.back&&t.kind==="sticker"?'<p class="side-note">Only the sticker front was photographed.</p>':""}
    ${a?`<p>${u(a.story)}</p>
      ${t.pos?`<p>Piece ${t.pos} goes at the ${J[t.pos].toLowerCase()}. ${t.short?"Fewer copies of this position fit on the printing sheet.":""}</p>`:"<p>The picture side is hidden. This card counts toward the binder but cannot fill a known puzzle position.</p>"}
      ${n!=null&&n.back?"<p>The checklist and the picture are on the same card. Both photos count as one copy.</p>":""}
      ${g("puzzle","See "+a.name,"puzzle","textlink",!0,'data-id="'+t.puzzle+'"')}`:""}
    </section>
    ${d.history?`<section class="history"><h3>${u(d.name)}</h3>
      <p>${u(d.history)}</p>${d.rarity?"<p>"+u(d.rarity)+"</p>":""}
      ${g("filter","All cards in this series","catalogue","textlink",!0,'data-series="'+t.series+'"')}</section>`:""}
    ${dt([...t.sources||[],...d.sources||[],a==null?void 0:a.url,a?e.album.printingSource:null])}`}function bt(e,s,t){let n=e.byId.get(t.loc.id),r=n.copies[t.loc.index],o=q(n,s),i=Se(n,t.loc.index,s),l=U(e,n,t.loc.index,s),a=W(l),d=s.owner&&(n.copies.length>1||i!==n.price)?"This photo":"Each";return`<div class="inspector">
    ${Jt(e,s,n,t)}
    <div class="notes">
      <div class="series-year">${u(n.set.name)} \xB7 ${u(n.set.released)}</div>
      <h2>${u(n.name)}</h2>
      <div class="counted">
        <div class="each"><strong>${a==null?"Unpriced":A(a)}</strong>
          <small>${a==null?"No match":d+" \xB7 "+(l.proxy?"Estimate":"USD")}</small>
        </div>
        <div class="count-block">${xe(n,o,s.readOnly)}</div>
      </div>
      <div class="card-total" id="card-total">${u(He(e,s,n))}</div>
      ${!s.owner&&r?`<p class="side-note">This example photo is from ${u(e.album.owner)}\u2019s binder. Your quantity is separate.</p>`:""}
      ${Vt(e,s,n,r)}
      ${be(e,i)}
      ${s.owner&&i!==n.price?`<section id="added-sales"${o<=n.copies.length?" hidden":""}>
        <h3>Extra copies</h3>
        <p>Copies you add beyond the photos use the standard price for this design.</p>
        ${be(e,n.price)}
      </section>`:""}
    </div>
  </div>`}var gt=e=>Math.max(-1,Math.min(1,e));function yt(e){let s=e.querySelector(".specimen"),t=e.querySelector(".glare"),n=e.querySelector("[data-act=motion]"),r=0,o=0,i=0,l=0,a=0,d=null,f=null,h=!1,y=null,S=!1,b=0,w=0;function x(c){if(S)return;if(a=0,w){let z=Math.min(1,Math.max(0,(c-w)/1050));i=-Math.sin(2*Math.PI*z)*.94,l=Math.sin(Math.PI*z)*.64,z>=1&&(w=0,i=l=0)}r+=(i-r)*.27,o+=(l-o)*.27,Math.abs(i-r)<.003&&(r=i),Math.abs(l-o)<.003&&(o=l);let m=Math.min(1,Math.sqrt(r*r+o*o)),p=Q()?0:1;s.style.transform="perspective(1050px) rotateX("+-o*13*p+"deg) rotateY("+r*17*p+"deg) translateZ("+m*14*p+"px)",t.style.opacity=String(m*.63),t.style.transform="translate("+r*28+"%,"+o*27+"%) rotate("+(r*17-30)+"deg)",(w||r!==i||o!==l)&&(a=requestAnimationFrame(x))}function $(c,m){i=gt(c),l=gt(m),!a&&!S&&(a=requestAnimationFrame(x))}function L(c){if(f){if(c.pointerId!==f.id)return;let m=(c.clientX-f.x)/d.width,p=(c.clientY-f.y)/d.height;$(f.a+m*2.55,f.b+p*2.55)}else c.pointerType==="mouse"&&!h&&!Q()&&(w=0,d=d||E.getBoundingClientRect(),$((c.clientX-d.left)/d.width*2-1,(c.clientY-d.top)/d.height*2-1))}function B(){f=null,d=null,!h&&!w&&$(0,0)}let E=e.querySelector(".card-pad");if(!E)return{destroy(){},toggle(){},play(){}};E.onpointerdown=c=>{var m;f||c.button>0||(w=0,d=E.getBoundingClientRect(),f={id:c.pointerId,x:c.clientX,y:c.clientY,a:r,b:o},(m=E.setPointerCapture)==null||m.call(E,c.pointerId))},E.onpointermove=L,E.onpointerleave=()=>{f||B()},E.onlostpointercapture=E.onpointercancel=E.onpointerup=B;function ve(c){var N,H,I;if(!h||f||w||!Number.isFinite(c.beta)||!Number.isFinite(c.gamma))return;clearTimeout(b);let m=(I=(H=(N=screen.orientation)==null?void 0:N.angle)!=null?H:window.orientation)!=null?I:0;(!y||m!==y.angle)&&(y={angle:m,b:c.beta,g:c.gamma});let p=m*Math.PI/180,z=(c.gamma-y.g)/26,P=(c.beta-y.b)/26;$(Math.cos(p)*z+Math.sin(p)*P,Math.cos(p)*P-Math.sin(p)*z)}function le(){clearTimeout(b),window.removeEventListener("deviceorientation",ve),y=null,h=!1,n&&n.setAttribute("aria-pressed","false"),$(0,0)}function $e(){document.hidden&&(w=0,le())}document.addEventListener("visibilitychange",$e);function de(){le(),M("No tilt signal. Drag the card to move the light.",!0)}return{play(){if(Q()){M("Drag the card to move the light.",!0);return}w=performance.now()||1,$(0,0)},async toggle(){if(h){le(),M("Phone tilt off.",!0);return}let c=window.DeviceOrientationEvent;if(!c||!window.isSecureContext){de();return}try{if(c.requestPermission&&await c.requestPermission()!=="granted"){de();return}if(S)return;w=0,y=null,h=!0,n.setAttribute("aria-pressed","true"),window.addEventListener("deviceorientation",ve),b=setTimeout(de,2500),M("Tilt your phone to move the light.",!0)}catch(m){S||de()}},destroy(){S=!0,le(),cancelAnimationFrame(a),document.removeEventListener("visibilitychange",$e)}}}function vt(e){return`<div class="simple about">
    <h2>Wacky Packages</h2>
    <p>${u(e.album.dedication)} The binder shows the cards in the order they were photographed.</p>
    <h3>Turn a page</h3>
    <p>Swipe across the binder or use the arrows. Tap the page number to jump. Choose the sort button ${k("sort",18)} for year or price.</p>
    <h3>Look closer</h3>
    <p>Tap a card. Drag it to move the light. Use ${k("zoom",18)} to read the small print. Flip appears when we have both sides of the same card.</p>
    <h3>Count your cards</h3>
    <p>Use + or \u2212 in the catalogue. Tap a number to type a quantity. A picture and its checklist count once. The original binder keeps the photos even if you set a count to zero.</p>
    <h3>Read the dates and prices</h3>
    <p>The year shows when the series came out. The exact day a card was printed is often unknown. Rarity describes a design in that series. A photo alone can\u2019t confirm the condition or the paper backing.</p>
    <h3>Keep a copy</h3>
    <p>Use the person button ${k("user",18)} to download a backup or switch names. Clearing this browser\u2019s data can erase changes. Each device keeps its own counts.</p>
    <h3>About this album</h3>
    <p>This is a public fan project. The name question picks a binder. It offers no privacy lock. The site has no accounts. Only share a link if you want others to see the name and counts.</p>
    <p>Topps made Wacky Packages. This independent project uses the ${D("https://commons.wikimedia.org/wiki/File:Wacky_packages_logo.png","original wrapper logo")}. The worm is new artwork. The title font is ${D("https://github.com/googlefonts/bangers","Bangers")}.</p>
    <p>Card and price sources appear on each card. See also the ${D(e.album.checklistSource,"checklist archive")}.</p>
    ${e.album.repo?"<p>"+D(e.album.repo,"Make your own album on GitHub")+"</p>":""}
  </div>`}function $t(e){return`<div class="simple">
    <h2>${u(e.name)}\u2019s binder</h2>
    <p>Your changes stay in this browser. Save a backup before you clear it or move to a new phone.</p>
    <div class="stack">
      ${g("download","Download backup","download","primary")}
      ${g("upload","Open a backup","upload")}
      <input type="file" id="file" accept="application/json,.json" hidden>
      ${g("switch","Switch collector","user")}
    </div>
    <p class="side-note">Enter the same name on this device to return to your binder.</p>
  </div>`}function kt(e){let s=tt(location.href,e);return`<div class="simple">
    <h2>Share this binder</h2>
    ${location.protocol==="file:"?"<p>Open the website to make a link that works on another device.</p>":`<p>Anyone with this link can see ${u(e.name)}\u2019s name and the current quantities. They can look through the cards and prices. They can\u2019t change your copy.</p>
    <label class="link-field">View-only link<input readonly type="url" id="share-link" value="${u(s)}"></label>
    <div class="stack">
      ${navigator.share?g("send","Share link","share","primary"):""}
      ${g("copy","Copy link","copy",navigator.share?"bevel":"primary")}
    </div>
    <p class="side-note">${s.length>1900?"Some apps may shorten a long link. Check that it opens. ":""}Send a new link after changing quantities.</p>`}
  </div>`}function wt(e,s,t){let n=ne(e,t).n,r=t.owner===s.owner&&s.name.toLowerCase()===t.name.toLowerCase();return`<div class="simple"><h2>Open this backup?</h2>
    <p>The file contains <b>${u(t.name)}\u2019s ${j(n,"card")}</b>.</p>
    <p>It will replace the saved counts for ${u(t.name)}\u2019s ${t.owner?"photo":"personal"} binder in this browser.
      ${r?"You have "+j(ne(e,s).n,"card")+" here now.":"Your current binder will stay saved."}</p>
    <div class="stack">${g("restore","Replace saved counts","upload","primary")}
      ${g("close","Cancel","close")}</div>
  </div>`}function xt(e,s){return`<form class="simple" id="quantity-form"><h2>How many copies?</h2>
    <p>${u(s.name)}</p>
    <label class="link-field">Number of copies
      <input type="number" id="amount" min="0" max="999" step="1" value="${q(s,e)}" inputmode="numeric" required></label>
    <p class="side-note">Enter 0 to remove this card from the count.</p>
    <div class="stack">
      <button class="primary" type="submit">${k("check")}<span>Save quantity</span></button>
      ${g("close","Cancel","close")}
    </div>
  </form>`}var X=e=>document.getElementById(e),Xt="button:not(:disabled),select,input:not([hidden]),textarea,a[href],summary";function zt(e){if(!e)return;e.querySelectorAll(".tile").forEach((t,n)=>{let r=n%3-1,o=Math.floor(n/3)-1;ee(t,[{transform:`translate(${r*17}%,${o*17}%) rotate(${(n%2?1:-1)*8}deg) scale(.72)`,opacity:.44},{transform:"translate(0,0) rotate(0) scale(1)",opacity:1}],540,37*(n*7%9))})}function Zt(e,s,t){let n;if(t.board)n=ze(e,s,t.board).split("photos/t/").join("photos/");else{let r=e.byId.get(t.loc.id),{photo:o,angle:i}=Re(r,t.loc);n=Be(o,i,r.name)}return`<section class="magnify">
    <div class="magnify-tools">
      ${g("smaller","Zoom out","minus","tool",!1)}
      <button data-act="fit" class="bevel" aria-label="Fit picture to screen">Fit</button>
      ${g("larger","Zoom in","plus","tool",!1)}
      <span id="zoom-label">100%</span>
    </div>
    <div class="pan" tabindex="0" aria-label="Scroll to inspect the enlarged picture"><div id="zoom-photo">${n}</div></div>
  </section>`}function St(e,s,t){let n=X("layer"),r=X("root"),o=[],i=String(Date.now()),l,a,d="",f=null,h=()=>o[o.length-1],y=()=>n.querySelector(".body");function S(c){let m=X("zoom-photo");if(!m)return;let p=m.parentElement,z=!!m.querySelector(".wide,.landscape"),P=Math.min(p.clientWidth-20,(p.clientHeight-20)*(z?1.4:5/7)),N=(p.scrollLeft+p.clientWidth/2)/p.scrollWidth,H=(p.scrollTop+p.clientHeight/2)/p.scrollHeight,I=h().level=Math.max(1,Math.min(5,c));m.style.width=Math.max(1,P*I)+"px",X("zoom-label").textContent=I*100+"%",n.querySelector("[data-act=smaller]").disabled=I<=1,n.querySelector("[data-act=larger]").disabled=I>=5,p.scrollLeft=p.scrollWidth*N-p.clientWidth/2,p.scrollTop=p.scrollHeight*H-p.clientHeight/2}function b(c){let m;c.onpointerdown=p=>{var z;p.pointerType==="touch"||p.button!==0||(m={x:p.clientX,y:p.clientY,left:c.scrollLeft,top:c.scrollTop},(z=c.setPointerCapture)==null||z.call(c,p.pointerId))},c.onpointermove=p=>{m&&(c.scrollLeft=m.left+m.x-p.clientX,c.scrollTop=m.top+m.y-p.clientY)},c.onlostpointercapture=c.onpointerup=c.onpointercancel=()=>{m=null}}function w(){l==null||l.destroy(),l=null}function x(c=!1,m=""){var _e;w();let p=h(),z=s(),P=p.loc?e.byId.get(p.loc.id):null,N,H,I="binder";switch(p.kind){case"card":N=bt(e,z,p),H=P.name,I="zoom";break;case"puzzle":N=mt(e,z,p.board),H=p.board.name,I="puzzle";break;case"zoom":N=Zt(e,z,p),H=((_e=p.board)==null?void 0:_e.name)||P.name,I="zoom";break;case"about":N=vt(e),H="Album help",I="help";break;case"profile":N=$t(z),H="My binder",I="user";break;case"share":N=kt(z),H="Share",I="share";break;case"restore":N=wt(e,z,p.restored),H="Open a backup",I="upload";break;case"quantity":N=xt(z,p.card),H="Edit quantity",I="pen";break}let Ot=o.length>1?"Go back":"Close",Et=!!y()&&!n.querySelector(".closing");n.innerHTML=`<div class="shade${Et?" steady":""}">
      <div class="window dialog ${p.kind}-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" tabindex="-1">
        <div class="bar"><span id="dialog-title">${k(I,22)}<span>${u(H)}</span></span>
          ${g("close",Ot,o.length>1?"left":"close","tool",!1)}</div>
        <div class="body" tabindex="0">${N}</div>
      </div>
    </div>`,lt(n);let jt=y();p.kind==="card"&&(l=yt(n.querySelector(".stage"))),p.kind==="puzzle"&&!c&&zt(n.querySelector(".mosaic")),p.kind==="zoom"&&(b(n.querySelector(".pan")),S(p.level||2)),c&&(jt.scrollTop=p.scroll||0);let Pt=n.querySelector('[data-act="'+m+'"]:not(:disabled)');p.kind==="quantity"?(X("amount").focus(),X("amount").select()):(Pt||n.querySelector("[role=dialog]")).focus({preventScroll:!0}),!c&&!m&&ee(n.querySelector(".dialog"),[{transform:"translateY(14px) scale(.96)",opacity:.94},{transform:"translateY(0) scale(1)",opacity:1}],240)}function $(c){var m;if(o.length?(h().scroll=y().scrollTop,h().returnAct=(m=document.activeElement)==null?void 0:m.dataset.act):(a=document.activeElement,d=document.body.style.overflow,r.setAttribute("aria-hidden","true"),r.setAttribute("inert",""),document.body.style.overflow="hidden"),c.kind==="puzzle"&&o.some(p=>p.kind==="puzzle"&&p.board===c.board)){B();return}o.push(c);try{history.pushState({albumDialog:i,level:o.length},"",location.href),c.inHistory=!0}catch(p){}x()}function L(c){var z;if(c>=o.length)return;if(o.length=c,c){x(!0,h().returnAct||"");return}w();let m=n.firstElementChild;m.classList.add("closing"),m.setAttribute("inert","");let p=ee(m,[{opacity:1},{opacity:0}],135);p?p.onfinish=()=>m.remove():m.remove(),document.body.style.overflow=d,r.removeAttribute("aria-hidden"),r.removeAttribute("inert"),t(),a!=null&&a.isConnected?a.focus({preventScroll:!0}):a!=null&&a.dataset.id&&((z=r.querySelector('[data-id="'+a.dataset.id+'"]'))==null||z.focus({preventScroll:!0})),a=null}function B(c=!1){var z;if(!o.length)return;let m=c?0:o.length-1,p=o.slice(m).filter(P=>P.inHistory).length;L(m),p&&((z=history.state)==null?void 0:z.albumDialog)===i&&history.go(-p)}function E(c){let m=h();(m==null?void 0:m.kind)!=="card"||!m.sequence[m.i+c]||(m.i+=c,m.loc={...m.sequence[m.i]},m.scroll=0,x(!1,c<0?"prior":"following"),ee(n.querySelector(".stand"),[{opacity:.35,transform:"translateX("+c*23+"px)"},{opacity:1,transform:"none"}],260),M(e.byId.get(m.loc.id).name))}function ve(c){let m=h();if(m){if(c==="following"||c==="prior"){E(c==="following"?1:-1);return}if(c==="motion"){l==null||l.toggle();return}if(c==="shine"){l==null||l.play();return}if(c==="assemble"){zt(n.querySelector(".mosaic"));return}if(c==="flip"||c==="rotate"){let p=m.loc,z=n.querySelector(".card-pad");c==="flip"?(p.back=!p.back,p.spin=0):p.spin=((p.spin||0)+90)%360,m.scroll=y().scrollTop,x(!0,c);let P=n.querySelector(".card-pad");c==="flip"?(at(z,P,p.back?1:-1),M(p.back?"Back of card":"Front of card")):ee(P,[{transform:"rotate(-90deg) scale(.78)"},{transform:"none"}],360)}else c==="zoom"||c==="expand-puzzle"?$({kind:"zoom",loc:m.loc,board:m.board}):(c==="larger"||c==="smaller"||c==="fit")&&S(c==="fit"?1:m.level+(c==="larger"?.5:-.5))}}function le(c,m){if(c!=="copy-menu")return;let p=h();p.loc={id:p.loc.id,index:+m},x(),X("copy-menu").focus({preventScroll:!0})}function $e(c){var z;if(((z=h())==null?void 0:z.kind)!=="card"||h().loc.id!==c.id)return;let m=s();X("card-total").textContent=He(e,m,c);let p=X("added-sales");p&&(p.hidden=q(c,m)<=c.copies.length)}window.addEventListener("resize",()=>{var c;((c=h())==null?void 0:c.kind)==="zoom"&&S(h().level)}),window.addEventListener("popstate",c=>{var m;return L(((m=c.state)==null?void 0:m.albumDialog)===i?c.state.level:0)}),n.addEventListener("pointerdown",c=>{f=c.target}),n.addEventListener("click",c=>{c.target.classList.contains("shade")&&f===c.target&&B(),c.target.id==="share-link"&&c.target.select()}),document.addEventListener("keydown",c=>{if(!(!h()||c.defaultPrevented)){if(c.key==="Escape"){c.preventDefault(),B();return}if(c.key==="Tab"){let m=Array.from(n.querySelectorAll(Xt)).filter(N=>N.getClientRects().length),p=m[0],z=m[m.length-1],P=document.activeElement;(!n.contains(P)||P.matches("[role=dialog]")||c.shiftKey&&P===p||!c.shiftKey&&P===z)&&(c.preventDefault(),(c.shiftKey?z:p).focus())}else h().kind==="card"&&!c.target.matches("input,select,textarea")&&!c.metaKey&&!c.altKey&&!c.ctrlKey&&(c.key==="ArrowRight"||c.key==="ArrowLeft")&&(c.preventDefault(),E(c.key==="ArrowRight"?1:-1))}});function de(){h()&&(h().scroll=y().scrollTop,h().kind!=="quantity"&&x(!0))}return{active:h,open:$,close:()=>B(),dismiss:()=>B(!0),handle:ve,change:le,update:$e,sync:de}}var C=Je(window.WACKY_DATA),ge=document.getElementById("root"),K=Ge(C,e=>M(e,!0)),Tt=matchMedia("(min-width:840px)"),Fe=()=>({query:"",series:"",order:"binder",show:"all",start:0}),Y={spread:Tt.matches,page:0,order:"binder"},v,F="binder",R=Fe(),ce=!1,ie="",se,pe=!1,O=St(C,()=>v,Gt),T=e=>document.getElementById(e),ue=(e,s=ge)=>s.querySelector('[data-act="'+e+'"]'),ye=e=>e==null?void 0:e.focus({preventScroll:!0});function Ct(){let e;try{e=Le(location.hash,C)}catch(s){M(s.message,!0)}te(e||K.current())}function te(e,s=!1){v=e,v&&(se=null),ie="",ce=s,F="binder",R=Fe(),Y.page=Number.isInteger(e==null?void 0:e.page)?e.page:0,Y.order="binder",pe=!1,Z(),window.scrollTo(0,0)}function Z(){if(!v){ge.innerHTML=st(C,ce,ie,se==null?void 0:se.name),document.title="Wacky Packages Sticker Album",ce&&ye(T("hello"));return}let e=ne(C,v),s=F==="binder"?je(C,v,Y):F==="catalogue"?ot(C,v,R):F==="puzzles"?ht(C,v,e):ft(C,v,e);ge.innerHTML=rt(C,v,e,F,s,K.isTemporary()),document.title=v.name+"\u2019s "+ae[F][0]+" \xB7 Wacky Packages"}function Gt(){pe&&(pe=!1,Z())}function Lt(e){if(!v||!ae[e])return;let s=F!==e;F=e,Z(),window.scrollTo(0,0),s&&(ye(ue(e)),M(ae[e][0]))}function Ue(e){!v||F!=="catalogue"||(T("results").innerHTML=Ie(C,v,R),e&&ye(ue(e,T("results"))),M(T("results").querySelector(".result-top").innerText))}function qt(e,s){if(!v||F!=="binder"||O.active()||e<0||e>=Y.pageMax||e===Y.page)return;let t=Math.sign(e-Y.page);if(Y.page=e,T("panel").innerHTML=je(C,v,Y),Y.order==="binder"&&(v.page=Y.page,K.save(v,{page:!0})),We(t),s){let n=s==="jump"?T("jump"):ue(s);ye(n!=null&&n.disabled?T("jump"):n)}M(T("jump").selectedOptions[0].text)}function Ke(e,s){qt(Y.page+e*(Y.spread?2:1),s)}function De(e){R={...Fe(),...e},Lt("catalogue")}function Qt(e,s){let t=ne(C,v);T("quick").innerHTML=Oe(t);for(let n of document.querySelectorAll('[data-for="'+e.id+'"]')){let r=ue("quantity",n);r.textContent=s,r.setAttribute("aria-label",e.name+" quantity, "+s+". Enter a number."),ue("less",n).disabled=s===0,ue("more",n).disabled=s===999,it(r)}for(let n of document.querySelectorAll('[data-unit="'+e.id+'"]'))n.innerHTML=Ne(C,e,s,v,+n.dataset.index);T("checklists")&&(T("checklists").innerHTML=Pe(C,v)),T("set-count")&&(T("set-count").textContent=C.cards.filter(n=>n.kind==="sticker"&&n.series===R.series&&q(n,v)>0).length),O.active()&&(pe=!0),O.update(e,s,t)}function At(e,s){if(!v||v.readOnly||!e)return;let t=q(e,v),n=e.puzzle?ne(C,v).puzzles.find(i=>i.board.id===e.puzzle):null;if(!Ze(e,v,s))return;let r=K.isTemporary();if(K.save(v,{cardId:e.id}),r!==K.isTemporary()){let i=T("storage-notice");i&&(i.hidden=!K.isTemporary())}Qt(e,s);let o=n&&s===1&&t===0&&n.missing.length===1&&n.missing[0]===e.pos;M(o?e.board.name+" is complete!":e.name+" \xB7 "+s+(s===1?" copy":" copies"),o)}function Mt(e){O.dismiss();try{history.replaceState(null,"",location.href.split("#")[0]+e)}catch(s){}te(e?Le(e,C):K.current())}function es(){let e=new Blob([JSON.stringify(Qe(C,v),null,2)],{type:"application/json"}),s=document.createElement("a");s.href=URL.createObjectURL(e),s.download="wacky-binder-"+new Date().toISOString().slice(0,10)+".json",document.body.appendChild(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(s.href),3500)}function ts(e){if(!e)return;if(e.size>1024*1024){M("Choose a small binder backup file.",!0);return}let s=new FileReader;s.onload=()=>{try{let t=et(C,JSON.parse(s.result));O.open({kind:"restore",restored:t})}catch(t){M("This backup does not fit this album. Your binder is unchanged.",!0)}},s.onerror=()=>M("Could not open that file. Your binder is unchanged.",!0),s.readAsText(e)}function ss(e){let s=e.dataset.id,t={id:s,index:0,...C.byPhoto.get(e.dataset.photo)},n,r=O.active();(r==null?void 0:r.kind)==="puzzle"?n=r.board.cards.concat(r.board.list||[]).map(i=>({id:i.id,index:0})):F==="binder"?n=we(C,v,Y.order).reduce((i,l)=>i.concat(l.slots.filter(Boolean)),[]):F==="catalogue"?n=G(C,v,R).map(i=>({id:i.id,index:0})):n=[t];let o=n.findIndex(i=>i.id===s&&(!t.photo||i.photo===t.photo));o<0&&(n=[t],o=0),O.open({kind:"card",sequence:n,i:o,loc:t})}document.addEventListener("submit",e=>{if(e.preventDefault(),e.target.id==="name-form"){if(ie=T("your-name").value.trim(),!ie){M("Type your first name to open your binder.",!0),T("your-name").focus();return}if(Ve(ie,C.album)){ce=!0,Z();return}te(K.load(ie,!1))}else if(e.target.id==="quantity-form"){let s=T("amount").valueAsNumber;Number.isInteger(s)&&s>=0&&s<=999&&(At(O.active().card,s),O.close())}});document.addEventListener("click",async e=>{let s=e.target.closest("[data-act]");if(!s||s.disabled||e.defaultPrevented)return;let{act:t,id:n}=s.dataset;if(!(O.active()&&ge.contains(s))){if(t==="about"){O.open({kind:"about"});return}if(t==="visit"){Mt("#album");return}if(t==="resume"){te(se);return}if(t==="my"){Mt("");return}if(t==="mom"||t==="other"){te(K.load(ie,t==="mom"));return}if(t==="back-name"){ce=!1,Z(),T("your-name").focus();return}if(t==="close"){O.close();return}if(v){if(ae[t]){Lt(t);return}if(t==="profile"||t==="share"){O.open({kind:t});return}if(t==="switch"){se=v,O.dismiss(),te(null),T("your-name").focus();return}if(t==="download"){es();return}if(t==="upload"){T("file").click();return}if(t==="restore"){let r=O.active().restored;K.save(r),O.dismiss(),te(r),M("Your backup is open.",!0);return}if(t==="copy"){Ye(T("share-link"));return}if(t==="send"){try{await navigator.share({title:v.name+"\u2019s Wacky Packages binder",url:T("share-link").value})}catch(r){r.name!=="AbortError"&&Ye(T("share-link"))}return}if(t==="find"){De({show:"owned"}),T("query").focus();return}if(t==="reset-filters"){De({});return}if(t==="prev"||t==="next"){Ke(t==="next"?1:-1,t);return}if(t==="more-list"||t==="back-list"){let r=t==="more-list"&&R.nextId?G(C,v,R).findIndex(o=>o.id===R.nextId):-1;R.start=r>=0?r:R.start+(t==="more-list"?1:-1)*re,Ue(t),T("results").scrollIntoView({block:"start"});return}if(t==="less"||t==="more"||t==="quantity"){let r=C.byId.get(s.closest("[data-for]").dataset.for);t==="quantity"?O.open({kind:"quantity",card:r}):At(r,q(r,v)+(t==="more"?1:-1));return}if(t==="card"){ss(s);return}if(t==="puzzle"){O.open({kind:"puzzle",board:C.boards.find(r=>r.id===n)});return}if(t==="filter"){O.dismiss(),De({series:s.dataset.series||"",show:s.dataset.show||"all",order:s.dataset.order||"binder"});return}O.handle(t,s)}}});document.addEventListener("input",e=>{e.target.id==="query"&&(R.query=e.target.value,R.start=0,Ue())});document.addEventListener("change",e=>{let{id:s,value:t}=e.target;s==="jump"?qt(+t,"jump"):s==="book-sort"?(Y.order=t,Y.page=t==="binder"?v.page:0,Z(),We(1),ye(T("book-sort"))):["series","show","order"].includes(s)?(R[s]=t,R.start=0,Ue()):s==="file"?(ts(e.target.files[0]),e.target.value=""):O.change(s,t)});document.addEventListener("keydown",e=>{if(!(e.defaultPrevented||O.active()||e.metaKey||e.altKey||e.ctrlKey)&&(e.key==="Escape"&&!v&&(ce?(ce=!1,Z(),T("your-name").focus()):se&&te(se)),!(!v||F!=="binder"||e.target.matches("input,textarea,select"))&&(e.key==="ArrowLeft"||e.key==="ArrowRight"))){e.preventDefault();let s=e.key==="ArrowLeft"?-1:1;Ke(s,s>0?"next":"prev")}});ct(ge,Ke);Tt.addListener(e=>{Y.spread=e.matches,v&&F==="binder"&&!O.active()?Z():v&&(pe=!0)});window.addEventListener("storage",e=>{let s=K.changed(v,e.key);s&&(v.counts=s.counts,O.active()?(pe=!0,O.sync()):Z(),M("Another tab updated this binder."))});window.addEventListener("hashchange",()=>{O.dismiss(),Ct()});Ct();})();
