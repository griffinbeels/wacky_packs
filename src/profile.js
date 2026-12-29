// A blank visitor binder and the photo collection always have different storage keys.
export function makeProfile(name,owner=false) {
  return {v:1,name:name.trim(),owner,counts:{},page:0}
}
function validProfile(value,model) {
  if(!value || value.v!==1 || typeof value.name!=='string' || !value.name.trim() || value.name.length>36 ||
     typeof value.owner!=='boolean'||(value.owner && value.name!==model.album.owner)||
     (value.page!=null && (!Number.isSafeInteger(value.page)||value.page<0))||!value.counts||typeof value.counts!=='object'||Array.isArray(value.counts))return false
  return Object.keys(value.counts).every(id=>model.byId.has(id)&&Number.isInteger(value.counts[id])&&value.counts[id]>=0&&value.counts[id]<=999)
}
export function profiles(model,warn) {
  const prefix='wp:'+model.album.id+':1:'
  const key=p=>prefix+(p.owner?'owner':'reader-'+p.name.trim().toLowerCase())
  let temporary=false
  const memory=new Map(), protectedKeys=new Set()
  function get(k){
    if(temporary&&memory.has(k))return memory.get(k)
    try{return localStorage.getItem(k)}catch{temporary=true;return memory.get(k)}
  }
  function read(k){
    if(!k||!k.startsWith(prefix))return null
    const raw=get(k)
    if(!raw)return null
    let data
    try{data=JSON.parse(raw)}catch{}
    const matches=p=>validProfile(p,model)&&key(p)===k&&!p.readOnly
    if(matches(data))return data
    // Keep old data intact when a new edition has retired a card or changed format.
    if(!protectedKeys.has(k)){
      try{localStorage.setItem(k+':previous:'+Date.now(),raw)}
      catch{temporary=true;protectedKeys.add(k)}
      warn('This binder came from another version. Check your counts before saving a backup.')
    }
    if(!data?.counts||typeof data.counts!=='object')return null
    const counts={}
    for(const id of Object.keys(data.counts)){
      if(model.byId.has(id))counts[id]=data.counts[id]
    }
    const recovered={...data,counts}
    return matches(recovered)?recovered:null
  }
  function save(p,patch){
    if(!p||p.readOnly)return
    const id=key(p)
    // One tab may turn the page while another edits a card. Write only what changed.
    if(patch){
      const latest=read(id)
      if(latest){
        if(patch.cardId){
          const changed=patch.cardId
          if(changed in p.counts)latest.counts[changed]=p.counts[changed]
          else delete latest.counts[changed]
          p.page=latest.page
        }
        p.counts=latest.counts
      }
    }
    const serialized=JSON.stringify(p)
    memory.set(id,serialized)
    if(!patch)memory.set(prefix+'current',id)
    try{
      if(protectedKeys.has(id))throw Error()
      localStorage.setItem(id,serialized)
      if(!patch)localStorage.setItem(prefix+'current',id)
      temporary=false
    }catch{temporary=true;warn('This browser could not save your binder. Download a copy before leaving.')}
  }
  return {
    current:()=>read(get(prefix+'current')),
    load(name,owner){
      const p=makeProfile(owner?model.album.owner:name,owner)
      const next=read(key(p))||p
      save(next)
      return next
    },
    changed(p,eventKey){
      if(!p||p.readOnly||key(p)!==eventKey)return null
      const latest=read(eventKey)
      return latest&&JSON.stringify(latest.counts)!==JSON.stringify(p.counts)?latest:null
    },
    save, isTemporary:()=>temporary
  }
}

// Save the actual quantities in a backup, so a newer photo import won't change a restored count.
export function backup(model,p) {
  const items={}
  for(const card of model.cards){
    const n=p.counts[card.id]??(p.owner?card.copies.length:0)
    if(n)items[card.id]=n
  }
  return {v:1,album:model.album.id,name:p.name,owner:p.owner,items}
}
export function restore(model,payload) {
  if(!payload || payload.album!==model.album.id || !validProfile({...payload,counts:payload.items},model)){
    throw new Error('This file does not match this album. Your binder is unchanged.')
  }
  const p=makeProfile(payload.name,payload.owner)
  for(const c of model.cards){
    const n=payload.items[c.id]||0
    if(n!==(p.owner?c.copies.length:0))p.counts[c.id]=n
  }
  return p
}

// Only a name and differences from the selected starting collection enter the URL fragment.
// Links are read-only. A shared view never replaces a previously saved local profile.
export function shareURL(base,p) {
  const root=base.split('#')[0].split('?')[0]
  if(p.owner&&!Object.keys(p.counts).length)return root+'#album'
  const data=JSON.stringify([1,p.name,p.owner,p.counts])
  const bytes=new TextEncoder().encode(data)
  let chars=''
  for(const b of bytes)chars+=String.fromCharCode(b)
  return root+'#view='+btoa(chars).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
}
export function fromLink(hash,model) {
  if(hash==='#album'||hash==='#'+encodeURIComponent(model.album.owner.toLowerCase()))return {...makeProfile(model.album.owner,true),readOnly:true}
  if(!hash.startsWith('#view='))return null
  try{
    if(hash.length>64000)throw Error()
    const chars=atob(hash.slice(6).replace(/-/g,'+').replace(/_/g,'/'))
    const raw=Uint8Array.from(chars,c=>c.charCodeAt(0))
    const [v,name,owner,counts]=JSON.parse(new TextDecoder().decode(raw))
    const profile={v,name,owner,counts,page:0,readOnly:true}
    if(validProfile(profile,model))return profile
  }catch{}
  throw new Error('This shared link is incomplete. Ask for a new link.')
}
