// ---- Vistanir: margar vistanir í vafranum, skrá til að flytja á milli tækja og vistanir á netinu (claude.ai) ----
(G=>{
const t=(s,v)=>G.t(s,v),esc=s=>G.esc(String(s??'')),$=s=>document.querySelector(s);
const SV=G.SAVES={local:[],cloud:null,cloudErr:'',confirm:null,busy:false};
// gzip + base64
async function gz(str){const s=new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'));return new Uint8Array(await new Response(s).arrayBuffer())}
async function gunz(bytes){const s=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));return await new Response(s).text()}
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const sid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
// IndexedDB (rúmar margar vistanir; localStorage er of lítið)
let dbp=null;
function idb(){if(dbp)return dbp;dbp=new Promise((res,rej)=>{const r=indexedDB.open('vallarsidan',1);r.onupgradeneeded=()=>r.result.createObjectStore('saves');r.onsuccess=()=>res(r.result);r.onerror=()=>{dbp=null;rej(r.error)}});return dbp}
async function tx(mode,fn){const db=await idb();return new Promise((res,rej)=>{const x=db.transaction('saves',mode),st=x.objectStore('saves');const r=fn(st);x.oncomplete=()=>res(r&&r.result);x.onerror=()=>rej(x.error)})}
const meta=()=>{const S=G.S,c=S.user>=0?S.clubs[S.user]:null;return {club:c?c.name:t('Unemployed'),mgr:S.manager.name||'',day:S.day-(S.ep||0),ts:Date.now()}};
async function pack(){return await gz(G.saveData())}
async function refreshLocal(){try{const all=await tx('readonly',st=>st.getAll());SV.local=(all||[]).map(x=>({id:x.id,name:x.name,club:x.club,mgr:x.mgr,day:x.day,ts:x.ts,size:x.data.length})).sort((a,b)=>b.ts-a.ts)}catch{SV.local=[];SV.localErr=true}}
async function saveLocal(name,id){const data=await pack();const rec={id:id||sid(),name:name||'',...meta(),data};await tx('readwrite',st=>st.put(rec,rec.id));await refreshLocal()}
SV.keep=name=>saveLocal(name);SV.pack=()=>pack();SV.b64=b64;SV.unb64=unb64;SV.loadBytes=b=>loadBytes(b);
async function getLocal(id){return await tx('readonly',st=>st.get(id))}
async function delLocal(id){await tx('readwrite',st=>st.delete(id));await refreshLocal()}
// ---- Á netinu (claude.ai, innskráður): data/users/<id>/… er bara sýnilegt þér ----
const N=()=>G.NET&&G.NET.mode==='claude'&&G.NET.db&&G.NET.me?G.NET:null;
const CH=190000;
async function refreshCloud(){const n=N();if(!n){SV.cloud=null;return}
 try{const s=await n.db.collection('data/users/'+n.me).get();SV.cloud=s.docs.filter(d=>d.id.startsWith('sv_')&&!d.id.includes('~')).map(d=>({id:d.id,...d.data()})).sort((a,b)=>b.ts-a.ts);SV.cloudErr=''}catch(e){SV.cloud=[];SV.cloudErr=t('Could not read online saves.')}}
async function saveCloud(name,id,bytes){const n=N();if(!n)return;bytes=bytes||await pack();const s=b64(bytes),parts=Math.ceil(s.length/CH);id=id||('sv_'+sid());
 const col=n.db.collection('data/users/'+n.me);
 for(let i=0;i<parts;i++)await col.doc(id+'~'+i).set({d:s.slice(i*CH,(i+1)*CH)});
 const old=SV.cloud&&SV.cloud.find(x=>x.id===id);
 await col.doc(id).set({name:name||'',...meta(),parts,size:bytes.length});
 if(old&&old.parts>parts)for(let i=parts;i<old.parts;i++)await col.doc(id+'~'+i).delete().catch(()=>{});
 await refreshCloud()}
async function getCloud(id){const n=N(),col=n.db.collection('data/users/'+n.me),m=(await col.doc(id).get()).data();let s='';
 for(let i=0;i<m.parts;i++){const d=await col.doc(id+'~'+i).get();if(!d.exists)throw new Error('part');s+=d.data().d}return unb64(s)}
async function delCloud(id){const n=N(),col=n.db.collection('data/users/'+n.me),m=SV.cloud.find(x=>x.id===id);
 for(let i=0;i<(m?m.parts:0);i++)await col.doc(id+'~'+i).delete().catch(()=>{});await col.doc(id).delete();await refreshCloud()}
// ---- Hlaða inn ----
async function loadBytes(bytes){
 const str=await gunz(bytes);const prev=G.S;
 try{G.loadData(str)}catch(e){G.S=prev;G.toast(t('This save file could not be read.'));return}
 if(G.NET&&G.NET.active){G.NET.active=null}G._career=null;
 G.save();G.UI.view='home';G.UI.msg=null;G.UI.preview=null;const c=document.getElementById('continue');if(c)c.hidden=false;G.render();G.toast(t('Save loaded.'))
}
// ---- Skjárinn ----
const when=x=>`${esc(x.club)}${x.mgr?' · '+esc(x.mgr):''} · ${G.fmtDate(x.day+(G.S&&G.S.ep||0),{day:'numeric',month:'short',year:'numeric'})}`;
const ago=ts=>{const d=new Date(ts),p=n=>String(n).padStart(2,'0');return G.fmtDate(G.day(d.getFullYear(),d.getMonth()+1,d.getDate()),{day:'numeric',month:'short'})+' '+p(d.getHours())+':'+p(d.getMinutes())};
const kb=n=>Math.round(n/1024)+' KB';
function row(x,kind){
 const k=kind+':'+x.id,cf=SV.confirm;
 const name=x.name||x.club;
 return `<tr><td><b>${esc(name)}</b><div class="small mut">${when(x)}</div></td><td class="small mut">${ago(x.ts)}<br>${kb(x.size||0)}</td><td><div class="row" style="justify-content:flex-end;gap:6px">
  ${cf===('load:'+k)?`<button class="pri small" data-act="svdo:load:${k}">${t('Yes, load')}</button>`:`<button class="small${G.S&&!G.S.net?'':' pri'}" data-act="svask:load:${k}">${t('Load')}</button>`}
  ${G.S&&!G.S.net?(cf===('over:'+k)?`<button class="pri small" data-act="svdo:over:${k}">${t('Yes, overwrite')}</button>`:`<button class="small" data-act="svask:over:${k}">${t('Overwrite')}</button>`):''}
  ${kind==='l'?`<button class="small" data-act="svexp:${x.id}">${t('Download file')}</button>${N()?`<button class="small" data-act="svup:${x.id}">${t('Copy online')}</button>`:''}`:''}
  ${cf===('del:'+k)?`<button class="dang small" data-act="svdo:del:${k}">${t('Yes, delete')}</button>`:`<button class="ghost small" data-act="svask:del:${k}">${t('Delete')}</button>`}
 </div></td></tr>`
}
G.savesView=()=>{
 const S=G.S,can=S&&!S.net,n=N();
 const cur=can?`<div class="card"><h2>${t('Save your career')}</h2><div class="small mut">${t('The game also saves automatically in this browser. Here you can keep several separate saves and go back to them.')}</div>
  <div class="row"><input id="svName" maxlength="40" placeholder="${esc(meta().club+' · '+G.fmtDate(S.day,{day:'numeric',month:'short',year:'numeric'}))}" style="flex:1;min-width:180px">
  <button class="pri" data-act="svsave:l" ${SV.busy?'disabled':''}>${t('Save on this device')}</button>${n?`<button data-act="svsave:c" ${SV.busy?'disabled':''}>${t('Save online')}</button>`:''}</div>
  <div class="row"><button data-act="svexpcur">${t('Download save file')}</button>${G.verndTakkar?G.verndTakkar():''}<span class="small mut">${t('Use the file to move your career to another computer or phone.')}</span></div></div>`:'';
 const imp=`<div class="row"><label class="btnlike"><input id="svFile" type="file" accept=".vallar,.gz,application/gzip,application/octet-stream" hidden><span class="small" style="cursor:pointer;text-decoration:underline">${t('Open a save file…')}</span></label>${!can&&G.verndTakkar?G.verndTakkar():''}</div>`;
 const loc=`<div class="card"><h2>${t('Saves on this device')}</h2>${SV.localErr?`<div class="banner">${t('This browser does not allow saves here (for example private browsing).')}</div>`:''}
  ${SV.local.length?`<table>${SV.local.map(x=>row(x,'l')).join('')}</table>`:`<div class="empty">${t('No saves yet.')}</div>`}${imp}</div>`;
 const cl=`<div class="card"><h2>${t('Online saves')}</h2>${n?(SV.cloud==null?`<div class="small mut">${t('Loading…')}</div>`:SV.cloud.length?`<table>${SV.cloud.map(x=>row(x,'c')).join('')}</table>`:`<div class="empty">${t('No online saves yet.')}</div>`)+(SV.cloudErr?`<div class="banner">${esc(SV.cloudErr)}</div>`:'')+`<div class="small mut">${t('Online saves follow your claude.ai account, so you can continue on any device where you are signed in. Only you can see them.')}</div>`
  :`<div class="small mut">${t('Online saves work when you open the game through its claude.ai link and are signed in (the owner, or friends shared as contributors). On other pages, use Download save file to move your career between devices.')}</div>`}</div>`;
 return `${G.S?'':`<div class="row"><button data-act="svback">${t('Back')}</button></div>`}<div class="grid g2"><div style="display:flex;flex-direction:column;gap:16px">${cur}${loc}</div><div>${cl}</div></div>`
};
let loaded=false;
G.savesOpen=async()=>{if(!loaded){loaded=true;await refreshLocal();if(G.UI.view==='saves')G.render()}refreshCloud().then(()=>{if(G.UI.view==='saves')G.render()})};
function download(bytes,name){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}
const fname=x=>('hlidarlinan-'+(x.club||'ferill')+'-'+new Date(x.ts||Date.now()).toISOString().slice(0,10)).replace(/[^A-Za-z0-9ÁÐÉÍÓÚÝÞÆÖáðéíóúýþæö_-]+/g,'-')+'.vallar';
async function busy(fn){if(SV.busy)return;SV.busy=true;G.render();try{await fn()}catch(e){G.toast(t('Something went wrong. Try again.'))}SV.busy=false;SV.confirm=null;G.render()}
G.savesAction=async(a,x,y,z)=>{
 if(a==='svback'){G.UI.view='home';return G.render()}
 if(a==='svask'){SV.confirm=x+':'+y+':'+z;return G.render()}
 if(a==='svsave'){const nm=($('#svName')||{}).value||'';return busy(async()=>{if(x==='l')await saveLocal(nm.trim());else await saveCloud(nm.trim());G.toast(t('Saved.'))})}
 if(a==='svexpcur')return busy(async()=>{download(await pack(),fname(meta()))});
 if(a==='svexp')return busy(async()=>{const r=await getLocal(x);download(r.data,fname(r))});
 if(a==='svup')return busy(async()=>{const r=await getLocal(x);await saveCloud(r.name,null,r.data);G.toast(t('Copied online.'))});
 if(a==='svdo'){const [act,kind,id]=[x,y,z];
  if(act==='load')return busy(async()=>{const bytes=kind==='l'?(await getLocal(id)).data:await getCloud(id);await loadBytes(bytes)});
  if(act==='over')return busy(async()=>{const old=(kind==='l'?SV.local:SV.cloud).find(s=>s.id===id);if(kind==='l')await saveLocal(old&&old.name,id);else await saveCloud(old&&old.name,id);G.toast(t('Saved.'))});
  if(act==='del')return busy(async()=>{if(kind==='l')await delLocal(id);else await delCloud(id)})}
};
document.addEventListener('change',async e=>{if(e.target.id!=='svFile'||!e.target.files[0])return;const f=e.target.files[0];
 if(f.size>20e6){G.toast(t('This save file could not be read.'));return}
 const bytes=new Uint8Array(await f.arrayBuffer());
 try{if(bytes[0]===0x1f&&bytes[1]===0x8b)await loadBytes(bytes);else{await loadBytes(await gz(new TextDecoder().decode(bytes)))}}catch{G.toast(t('This save file could not be read.'))}});
})(globalThis.G=globalThis.G||{});
