(()=>{const store=new Map(),subs=new Set();const uid='u_host';
const clone=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
const merge=(a,b)=>{for(const k in b){if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==='object')merge(a[k],b[k]);else a[k]=b[k]}return a};
const snapDoc=p=>({id:p.split('/').pop(),exists:store.has(p),data:()=>clone(store.get(p)),metadata:{fromCache:false,hasPendingWrites:false}});
const inCol=(c,p)=>p.startsWith(c+'/')&&p.split('/').length===c.split('/').length+1;
const colSnap=c=>{const docs=[...store.keys()].filter(p=>inCol(c,p)).sort().map(snapDoc);return {docs,size:docs.length,empty:!docs.length,docChanges:()=>[],metadata:{fromCache:false}}};
const notify=()=>setTimeout(()=>{for(const s of subs)s()},0);
const leases={};let n=0;
const doc=p=>({id:p.split('/').pop(),path:p,get:async()=>snapDoc(p),set:async d=>{store.set(p,clone(d));notify()},update:async d=>{if(!store.has(p))throw {code:'invalid_argument'};store.set(p,merge(store.get(p),clone(d)));notify()},delete:async()=>{store.delete(p);notify()},
 acquire:async o=>{const now=Date.now(),l=leases[p];if(l&&l.exp>now&&l.h!==o.holder)return {acquired:false};leases[p]={h:o.holder,exp:now+(o.ttlMs||30000)};return {acquired:true}},
 onSnapshot:(f)=>{const s=()=>f(snapDoc(p));subs.add(s);setTimeout(s,0);return ()=>subs.delete(s)},collection:c=>col(p+'/'+c)});
const col=c=>({path:c,doc:id=>doc(c+'/'+(id||('id'+(++n)+Math.random().toString(36).slice(2,6)))),get:async()=>colSnap(c),onSnapshot:f=>{const s=()=>f(colSnap(c));subs.add(s);setTimeout(s,0);return ()=>subs.delete(s)}});
const db={doc,collection:col};
const user={id:async()=>uid,profiles:async ids=>Object.fromEntries(ids.map(i=>[i,{name:i==='u_friend'?'Jói <b>':'Host'}]))};
window.__store=store;window.__notify=notify;window.__db=db;
window.claude={use:async n=>n==='db'?db:n==='user'?user:null};})();
