// ---- Vinadeild beint á milli tölva (án innskráningar) ----
// Gestgjafinn geymir öll gögn deildarinnar í sínum vafra. Vinir tengjast honum með kóða (PeerJS / WebRTC).
// Hér er búið til sama gagnaviðmót (db.doc / db.collection / get / set / update / onSnapshot / acquire)
// og net.js notar á claude.ai, svo restin af Vinadeildinni virkar eins.
(G=>{
const PEERJS='https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js',PREFIX='vallarsidan-v2-';
const clone=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
const merge=(a,b)=>{for(const k in b){if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==='object'&&!Array.isArray(a[k]))merge(a[k],b[k]);else a[k]=b[k]}return a};
const rid=n=>{const c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';const r=crypto.getRandomValues(new Uint8Array(n));for(const x of r)s+=c[x%c.length];return s};
const LS={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
G.p2pUid=()=>{let u=LS.get('vs2uid');if(!u){u='p'+rid(12);LS.set('vs2uid',u)}return u};
const okPath=p=>typeof p==='string'&&p.length<400&&/^[A-Za-z0-9_\-.~:@+]+(\/[A-Za-z0-9_\-.~:@+]+)*$/.test(p);
let lib=null;
function loadLib(){if(lib)return lib;lib=new Promise((res,rej)=>{if(window.Peer)return res(window.Peer);const s=document.createElement('script');s.src=PEERJS;s.onload=()=>res(window.Peer);s.onerror=()=>{lib=null;rej(new Error('peerjs'))};document.head.appendChild(s)});return lib}

// ---- Gagnageymsla gestgjafans ----
function Store(key){
 const map=new Map(),subs=new Set(),leases={};
 try{const raw=LS.get(key);if(raw)for(const [k,v] of Object.entries(JSON.parse(raw)))map.set(k,v)}catch{}
 let saveT=null;const persist=()=>{clearTimeout(saveT);saveT=setTimeout(()=>LS.set(key,JSON.stringify(Object.fromEntries(map))),300)};
 const inCol=(c,p)=>p.startsWith(c+'/')&&p.split('/').length===c.split('/').length+1;
 const docSnap=p=>({id:p.split('/').pop(),exists:map.has(p),data:clone(map.get(p))});
 const colSnap=c=>({docs:[...map.keys()].filter(p=>inCol(c,p)).sort().map(docSnap)});
 let pend=false;const notify=()=>{if(pend)return;pend=true;setTimeout(()=>{pend=false;for(const s of subs)s()},0)};
 const S={
  get:p=>docSnap(p),colget:c=>colSnap(c),
  set:(p,d)=>{map.set(p,clone(d));persist();notify()},
  update:(p,d)=>{if(!map.has(p))throw new Error('missing');map.set(p,merge(map.get(p),clone(d)));persist();notify()},
  del:p=>{map.delete(p);persist();notify()},
  acquire:(p,o)=>{const now=Date.now(),l=leases[p];if(l&&l.exp>now&&l.h!==o.holder)return {acquired:false};leases[p]={h:o.holder,exp:now+Math.min(600000,Math.max(1000,o.ttlMs||30000))};return {acquired:true}},
  watch:(kind,p,f)=>{let last='';const s=()=>{const v=kind==='doc'?docSnap(p):colSnap(p),j=JSON.stringify(v);if(j!==last){last=j;f(v)}};subs.add(s);setTimeout(s,0);return ()=>subs.delete(s)}
 };
 return S
}
// ---- Viðmót eins og claude-db, ofan á „bakenda“ (staðbundinn eða í gegnum tengingu) ----
function makeDb(be){
 const wrapDoc=v=>({id:v.id,exists:!!v.exists,data:()=>v.exists?clone(v.data):undefined,metadata:{fromCache:false,hasPendingWrites:false}});
 const wrapCol=v=>{const docs=v.docs.map(wrapDoc);return {docs,size:docs.length,empty:!docs.length,docChanges:()=>[],metadata:{fromCache:false}}};
 const doc=p=>({id:p.split('/').pop(),path:p,
  get:async()=>wrapDoc(await be('get',p)),
  set:async d=>{await be('set',p,d)},update:async d=>{await be('update',p,d)},delete:async()=>{await be('del',p)},
  acquire:async o=>be('acquire',p,o),
  onSnapshot:(f,err)=>be.watch('doc',p,v=>f(wrapDoc(v)),err),
  collection:c=>col(p+'/'+c)});
 const col=c=>({path:c,doc:id=>doc(c+'/'+(id||rid(16))),get:async()=>wrapCol(await be('colget',c)),
  onSnapshot:(f,err)=>be.watch('col',c,v=>f(wrapCol(v)),err),
  add:async d=>{const r=doc(c+'/'+rid(16));await r.set(d);return r}});
 return {doc,collection:col}
}
function makeUser(db,uid){
 return {id:async()=>uid,isOwner:async()=>false,canEdit:async()=>false,can:async()=>true,
  profiles:async ids=>{const out={};await Promise.all(ids.map(async id=>{try{const s=await db.doc('names/'+id).get();out[id]={name:s.exists?String(s.data().name||'').slice(0,40):''}}catch{out[id]={name:''}}}));return out}}
}

// ---- Gestgjafi ----
G.p2pHost=async(code,onStatus)=>{
 const Peer=await loadLib();code=code||LS.get('vs2hostcode')||rid(6);LS.set('vs2hostcode',code);
 const st=Store('vs2p2p:'+code),uid=G.p2pUid();
 const local=Object.assign(async(op,p,d)=>{if(!okPath(p))throw new Error('path');return st[op](p,d)},{watch:(k,p,f)=>st.watch(k,p,f)});
 const db=makeDb(local);
 const peers=new Set();
 const peer=await new Promise((res,rej)=>{let tries=0;const go=()=>{const pr=new Peer(PREFIX+code);pr.on('open',()=>res(pr));pr.on('error',e=>{if(e.type==='unavailable-id'&&tries++<6){pr.destroy();setTimeout(go,3000)}else if(!pr.open)rej(e);else onStatus&&onStatus('error',e.type)})};go()});
 peer.on('disconnected',()=>{onStatus&&onStatus('reconnecting');setTimeout(()=>{try{peer.reconnect()}catch{}},2000)});
 peer.on('connection',conn=>{
  const subs=new Map();peers.add(conn);onStatus&&onStatus('peers',peers.size);
  conn.on('data',async m=>{
   if(!m||typeof m!=='object')return;
   try{
    if(m.op==='watch'){if(!okPath(m.p)||subs.size>60)throw new Error('bad');subs.set(m.id,st.watch(m.kind==='doc'?'doc':'col',m.p,v=>{try{conn.send({sub:m.id,v})}catch{}}));return}
    if(m.op==='unwatch'){const u=subs.get(m.id);if(u){u();subs.delete(m.id)}return}
    if(!['get','colget','set','update','del','acquire'].includes(m.op)||!okPath(m.p))throw new Error('bad');
    if((m.op==='set'||m.op==='update')&&(typeof m.d!=='object'||JSON.stringify(m.d).length>300000))throw new Error('big');
    const r=st[m.op](m.p,m.d);conn.send({id:m.id,r:r===undefined?null:r})
   }catch(e){try{conn.send({id:m.id,err:String(e.message||e)})}catch{}}
  });
  conn.on('close',()=>{for(const u of subs.values())u();peers.delete(conn);onStatus&&onStatus('peers',peers.size)});
 });
 return {db,user:makeUser(db,uid),code,host:true,close:()=>{try{peer.destroy()}catch{}}}
};
// ---- Vinur sem tengist ----
G.p2pJoin=async(code,onStatus)=>{
 const Peer=await loadLib();code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 const uid=G.p2pUid(),peer=new Peer();
 await new Promise((res,rej)=>{peer.on('open',res);peer.on('error',rej)});
 const conn=peer.connect(PREFIX+code,{reliable:true});
 await new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('timeout')),15000);conn.on('open',()=>{clearTimeout(t);res()});peer.on('error',e=>{clearTimeout(t);rej(e)})});
 let n=0;const wait=new Map(),watchers=new Map();
 conn.on('data',m=>{if(!m||typeof m!=='object')return;
  if(m.sub!=null){const w=watchers.get(m.sub);if(w)w.f(m.v);return}
  const w=wait.get(m.id);if(!w)return;wait.delete(m.id);m.err?w.rej(new Error(m.err)):w.res(m.r)});
 conn.on('close',()=>{for(const w of wait.values())w.rej(new Error('closed'));wait.clear();for(const w of watchers.values())w.err&&w.err({code:'unavailable'});onStatus&&onStatus('closed')});
 const remote=Object.assign((op,p,d)=>new Promise((res,rej)=>{const id=++n;wait.set(id,{res,rej});try{conn.send({id,op,p,d})}catch(e){wait.delete(id);rej(e)}setTimeout(()=>{if(wait.has(id)){wait.delete(id);rej(new Error('timeout'))}},20000)}),
  {watch:(kind,p,f,err)=>{const id=++n;watchers.set(id,{f,err});conn.send({op:'watch',id,kind,p});return ()=>{watchers.delete(id);try{conn.send({op:'unwatch',id})}catch{}}}});
 const db=makeDb(remote);
 return {db,user:makeUser(db,uid),code,host:false,close:()=>{try{peer.destroy()}catch{}}}
};
G.p2pName=v=>{if(v!=null)LS.set('vs2pname',String(v).slice(0,30));return LS.get('vs2pname')||''};
})(globalThis.G=globalThis.G||{});
