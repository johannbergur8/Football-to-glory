// abending.js — „Senda ábendingu“: spilarinn skrifar nokkrar línur og þær birtast á einkasíðu eigandans (server/teljari/ í kóðasafninu).
// Aðeins það sem skrifað er fer af stað, ásamt útgáfu leiksins, tegund vafra, hvar í leiknum það var skrifað og síðustu villu ef einhver var.
// Það stendur í glugganum. Hvorki nafn, IP-tala né ferillinn fylgir. Virkt þar sem þjónninn tekur við (sama og talningin); annars sést ekkert.
(function(G){
'use strict';
if(typeof document==='undefined'||!G)return;
const SLOD='https://hlidarlinan-teljari.johannbergur8.workers.dev/a',MAX=1000,T=(a,b)=>G.lang==='is'?a:b,esc=s=>G.esc(String(s??''));
const stadur=()=>!!(G.teljaStadur&&G.teljaStadur());
let villa='';
addEventListener('error',e=>{if(e&&e.message)villa=(String(e.message)+' '+String(e.filename||'').split('/').pop().split('?')[0]+':'+(e.lineno||'')).slice(0,300)});
addEventListener('unhandledrejection',e=>{villa=String(e&&e.reason&&e.reason.message||e&&e.reason||'').slice(0,300)});
const utgafa=()=>{const s=document.querySelector('script[src*="abending.js"]'),m=s&&/v=(\d)(\d+)/.exec(s.getAttribute('src'));return m?m[1]+'.'+m[2]:''};
// „iPhone, Safari“: gróft heiti dugar til að vita hvar vandinn er
G.vafri=()=>{const u=navigator.userAgent||'',os=/iPhone|iPod/.test(u)?'iPhone':/iPad/.test(u)||/Macintosh/.test(u)&&navigator.maxTouchPoints>1?'iPad':/Android/.test(u)?'Android':/Windows/.test(u)?'Windows':/Mac OS X/.test(u)?'Mac':/Linux|CrOS/.test(u)?'Linux':'';
 const b=/FBAN|FBAV|FB_IAB/.test(u)?'Facebook':/Instagram/.test(u)?'Instagram':/EdgA?\//.test(u)?'Edge':/SamsungBrowser/.test(u)?'Samsung':/OPR\/|Opera/.test(u)?'Opera':/Firefox|FxiOS/.test(u)?'Firefox':/Chrome|CriOS/.test(u)?'Chrome':/Safari/.test(u)?'Safari':'';
 return [os,b].filter(Boolean).join(', ')};
let drog='',ur='';
const lina=()=>T(`Með fylgir: útgáfa ${utgafa()||'?'}, ${G.vafri()||'óþekktur vafri'}${villa?' og síðasta villa sem kom upp':''}. Hvorki nafn né ferillinn þinn.`,`Sent along: version ${utgafa()||'?'}, ${G.vafri()||'unknown browser'}${villa?' and the last error that came up':''}. Not your name or your career.`);
G.abending=fra=>{
 if(!stadur())return;ur=fra||'';let d=document.getElementById('abD');if(d)d.remove();
 d=document.createElement('dialog');d.id='abD';d.className='abD';d.setAttribute('aria-labelledby','abH');
 d.innerHTML=`<form method="dialog"><h2 id="abH">${T('Senda ábendingu','Send feedback')}</h2>
  <p>${T('Hvað vantar, hvað er bilað eða hvað er glatað? Allt er lesið.','What is missing, broken or just plain bad? Everything is read.')}</p>
  <label class="sr" for="abT">${T('Ábendingin','Your feedback')}</label><textarea id="abT" rows="5" maxlength="${MAX}" placeholder="${T('Mig vantar …','I would like …')}"></textarea>
  <p class="small mut">${esc(lina())} ${T('Ef þú vilt svar skaltu skrifa hvernig má ná í þig.','If you want a reply, say how to reach you.')}</p>
  <p class="abV" id="abV" role="alert"></p>
  <div class="row"><button type="button" data-ab="loka">${T('Hætta við','Cancel')}</button><span style="flex:1"></span><button type="button" class="pri" data-ab="senda">${T('Senda','Send')}</button></div></form>`;
 document.body.append(d);const t=d.querySelector('#abT');t.value=drog;t.oninput=()=>{drog=t.value};
 d.addEventListener('close',()=>d.remove());d.addEventListener('click',e=>{if(e.target===d)d.close()});
 if(d.showModal)d.showModal();else d.setAttribute('open','');if(matchMedia('(pointer:fine)').matches)t.focus()
};
async function senda(){
 const d=document.getElementById('abD');if(!d)return;const t=d.querySelector('#abT'),v=d.querySelector('#abV'),b=d.querySelector('[data-ab=senda]'),x=t.value.trim();
 if(x.length<3){v.textContent=T('Skrifaðu nokkur orð fyrst.','Write a few words first.');t.focus();return}
 b.disabled=true;v.textContent='';let r=null;
 try{r=await fetch(SLOD,{method:'POST',body:JSON.stringify({t:x.slice(0,MAX),v:utgafa(),u:G.vafri(),s:ur,x:villa}),credentials:'omit',referrerPolicy:'no-referrer'})}catch(e){}
 if(r&&r.ok){drog='';d.innerHTML=`<div class="abTk"><h2>${T('Takk!','Thank you!')}</h2><p>${T('Þetta er komið á skrifborðið hjá formanninum. Hann setti kaffibolla ofan á það, sem þýðir að það skiptir máli.','It is on the chairman’s desk. He has put a coffee cup on top of it, which means it matters.')}</p><button class="pri" data-ab="loka">${T('Loka','Close')}</button></div>`;d.querySelector('button').focus();return}
 b.disabled=false;v.textContent=r&&r.status===429?T('Þú hefur sent nokkrar ábendingar í dag. Reyndu aftur á morgun.','You have sent several today. Try again tomorrow.'):T('Þetta fór ekki af stað. Athugaðu netið og reyndu aftur. Textinn er enn hér.','That did not go through. Check your connection and try again. Your text is still here.')
}
// stutt ábending sem annar hluti leiksins sendir þegar spilarinn ýtir á takka sem segir það (stada.js)
G.abendingSenda=async(t,fra)=>{if(!stadur())return false;try{const r=await fetch(SLOD,{method:'POST',body:JSON.stringify({t:String(t).slice(0,MAX),v:utgafa(),u:'',s:fra||'',x:''}),credentials:'omit',referrerPolicy:'no-referrer'});return r.ok}catch(e){return false}};
document.addEventListener('click',e=>{const el=e.target.closest('[data-ab]');if(!el)return;const [a,x]=el.dataset.ab.split(':');if(a==='opna'){e.preventDefault();G.abending(x)}else if(a==='loka'){const d=document.getElementById('abD');if(d)d.close?d.close():d.remove()}else if(a==='senda')senda();else if(a==='eink')einkunn(x)});
G.abendingBtn=(fra,cls='')=>stadur()?`<button type="button" class="${cls}" data-ab="opna:${fra}">${T('Senda ábendingu','Send feedback')}</button>`:'';
G.abendingKort=()=>stadur()?`<div class="card"><h2>${T('Senda ábendingu','Send feedback')}</h2><p class="small">${T('Leikurinn er enn í smíðum. Segðu frá því sem vantar eða er bilað.','The game is still being built. Tell us what is missing or broken.')}</p><div class="row">${G.abendingBtn('stillingar','pri')}</div></div>`:'';
// eftir leik: ein lítil lína neðst
const base=G.render,lg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},ls=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
// einu sinni í hverjum vafra, eftir þriðja leik: hvernig finnst þér leikurinn? Einn takki dugar, textinn er valfrjáls.
const EINK=[['Geggjaður','Brilliant'],['Fínn','Good'],['Ruglingslegur','Confusing'],['Pirrandi','Annoying']];
const leikir=()=>{const s=G.S;if(!s||s.net)return 0;return Object.values(s.leagues||{}).reduce((a,l)=>a+(l.table&&l.table[s.user]?l.table[s.user].p:0),0)};
const spurn=()=>lg('vs2einkunn')||leikir()<3?'':`<div class="abQ" id="abQ"><b>${T('Hvernig finnst þér leikurinn hingað til?','How do you like the game so far?')}</b><div class="row">${EINK.map(([a,b],i)=>`<button type="button" data-ab="eink:${i}">${T(a,b)}</button>`).join('')}<button type="button" class="ghost" data-ab="eink:x">${T('Seinna','Later')}</button></div><span class="small mut">${T('Svarið fer nafnlaust til þess sem smíðar leikinn.','Your answer goes anonymously to the person who makes the game.')}</span></div>`;
const einkunn=async i=>{ls('vs2einkunn','1');const q=document.getElementById('abQ');if(i==='x'){if(q)q.remove();return}
 const e=EINK[+i];if(!e)return;ur='einkunn eftir 3 leiki';
 try{fetch(SLOD,{method:'POST',body:JSON.stringify({t:'Einkunn: '+e[0],v:utgafa(),u:G.vafri(),s:ur,x:''}),credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{})}catch(x){}
 if(q)q.innerHTML=`<b>${T('Takk!','Thank you!')}</b> <span>${+i<2?T('Hvað mætti samt vera betra?','What could still be better?'):T('Hvað er það sem truflar?','What is bothering you?')}</span><div class="row"><button type="button" class="pri" data-ab="opna:einkunn ${e[0]}">${T('Skrifa nokkur orð','Write a few words')}</button></div>`};
G.abendingHeim=()=>stadur()?`<div class="card abH"><span>${T('Vantar eitthvað eða er eitthvað bilað?','Is something missing or broken?')}</span>${G.abendingBtn('forsíða')}</div>`:'';
if(base)G.render=(...a)=>{const r=base(...a);try{if(G.UI&&stadur()){
 if(G.UI.view==='post'){const e=document.querySelector('.ftEnd');if(e&&!document.getElementById('abFt'))e.insertAdjacentHTML('afterend',`${spurn()}<p class="abFt small mut" id="abFt">${T('Var eitthvað skrítið í leiknum?','Did something look odd in that match?')} ${G.abendingBtn('eftir leik','small')}</p>`)}
 else if(G.UI.view==='home'){const e=document.querySelector('.dash');if(e&&!e.querySelector('.abH'))e.insertAdjacentHTML('beforeend',G.abendingHeim())}}}catch(e){}return r};
const st=document.createElement('style');st.textContent=`
.abD{border:0;border-radius:16px;padding:22px;background:var(--panel);color:var(--tx,inherit);width:min(520px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;box-shadow:0 20px 60px #0008}.abD::backdrop{background:#000a}
.abD h2{margin:0 0 6px}.abD p{margin:0 0 10px}.abD textarea{width:100%;box-sizing:border-box;font:inherit;font-size:16px;line-height:1.45;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--soft);color:inherit;resize:vertical;min-height:110px;margin-bottom:10px}
.abD .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.abV{color:var(--red);font-weight:600}.abV:empty{display:none}.abTk{text-align:left}
.abFt{text-align:center;margin:14px 0 0}.abFt button{margin-left:8px}
.abH{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}.abQ{background:var(--panel);border-radius:14px;padding:14px 16px;margin:14px 0 0;display:grid;gap:10px}.abQ .row{gap:8px;flex-wrap:wrap}`;
document.head.append(st)
})(globalThis.G);
