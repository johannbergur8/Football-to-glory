// vernd.js — Ferillinn á ekki að týnast:
//  • Vafrinn er beðinn um að geyma ferilinn varanlega (navigator.storage.persist).
//  • Safari má eyða geymslu vefs sem er ekki heimsóttur í viku; vefur á heimaskjánum er undanþeginn. Síminn fær því ábendingu eftir fyrsta leik.
//  • Heimaskjás-app í iPhone hefur eigin geymslu og sér ekki ferilinn úr Safari. Þess vegna: „Afrita ferilinn“ og „Líma feril“ (klemmuspjald, enginn þjónn).
// Virkt á síðum leiksins sjálfs (sama og talningin); á claude.ai eru vistanir á netinu.
(function(G){
'use strict';
if(typeof document==='undefined'||!G)return;
const T=(a,b)=>G.lang==='is'?a:b,esc=s=>G.esc(String(s??'')),S=()=>G.S,FOR='HLIDARLINAN1:',LY='ahl_vernd';
const stadur=()=>!!(G.teljaStadur&&G.teljaStadur());
const ls={get:k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const UA=navigator.userAgent||'',ios=/iPhone|iPod|iPad/.test(UA)||/Macintosh/.test(UA)&&navigator.maxTouchPoints>1,android=/Android/.test(UA),firefox=/Firefox|FxiOS/.test(UA);
const safari=/Safari/.test(UA)&&!/Chrome|Chromium|CriOS|FxiOS|EdgiOS|Android/.test(UA),inni=/FBAN|FBAV|FB_IAB|FBIOS|Instagram|Snapchat|TikTok|musical_ly|Bytedance/i.test(UA);
const app=()=>{try{return navigator.standalone===true||matchMedia('(display-mode: standalone)').matches}catch(e){return false}};
G.erApp=app;
// ---- uppsetning (Android og tölvur með Chrome eða Edge): vafrinn býður hana sjálfur ----
let bod=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();bod=e;const k=document.querySelector('.vdK');if(k&&S())G.render()});
addEventListener('appinstalled',()=>{bod=null;ls.set(LY,{af:1});const k=document.querySelector('.vdK');if(k)k.remove()});
// ---- varanleg geymsla ----
let varanlegt=null;
const bidja=async spurt=>{try{if(!navigator.storage||!navigator.storage.persist)return null;varanlegt=await navigator.storage.persisted();
 if(!varanlegt&&(spurt||!firefox))varanlegt=await navigator.storage.persist(); // Firefox spyr með glugga: aðeins ef ýtt var á takka
 return varanlegt}catch(e){return null}};
// ---- afrita og líma ----
async function afrita(b){
 if(!S()||S().net)return;const gamalt=b.textContent;b.disabled=true;b.textContent=T('Augnablik …','One moment …');
 const texti=(async()=>FOR+G.SAVES.b64(await G.SAVES.pack()))();let ok=false;
 // Safari krefst þess að klemmuspjaldið sé opnað strax í smellinum; textinn má koma aðeins síðar
 try{if(window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write){await navigator.clipboard.write([new ClipboardItem({'text/plain':texti.then(t=>new Blob([t],{type:'text/plain'}))})]);ok=true}}catch(e){}
 if(!ok)try{await navigator.clipboard.writeText(await texti);ok=true}catch(e){}
 if(!ok)try{const x=document.createElement('textarea');x.value=await texti;x.readOnly=true;x.style.cssText='position:fixed;top:0;opacity:0';(document.querySelector('dialog[open]')||document.body).append(x);x.select();x.setSelectionRange(0,1e9);ok=document.execCommand('copy');x.remove()}catch(e){}
 b.disabled=false;b.textContent=ok?T('Afritað','Copied'):gamalt;
 G.toast(ok?T('Ferillinn er á klemmuspjaldinu. Opnaðu leikinn á hinum staðnum og ýttu á „Líma feril“.','Your career is on the clipboard. Open the game in the other place and press “Paste career”.'):T('Ekki tókst að afrita. Notaðu „Sækja vistunarskrá“ undir Vistanir.','Could not copy. Use “Download save file” under Saves.'));
 setTimeout(()=>{if(b.isConnected)b.textContent=gamalt},4000)}
const hlada=async t=>{
 t=String(t||'').replace(/\s+/g,'');if(!t.startsWith(FOR))return false;
 let bytes;try{bytes=G.SAVES.unb64(t.slice(FOR.length))}catch(e){return false}
 // ferill sem er hér fyrir er geymdur undir Vistunum áður en hinn tekur við
 try{const s=S();if(s&&!s.net&&!s.mom)await G.SAVES.keep(T('Geymt áður en ferill var límdur','Kept before pasting a career'));else if(!s&&G.UI.held&&G.load()){await G.SAVES.keep(T('Geymt áður en ferill var límdur','Kept before pasting a career'));G.S=null}}catch(e){}
 G.UI.held=null;G.UI.newState=null;await G.SAVES.loadBytes(bytes);return !!S()};
const lokaD=()=>{const d=document.getElementById('vdD');if(d)d.remove()};
function limaGluggi(villa){
 lokaD();const d=document.createElement('dialog');d.id='vdD';d.className='abD';d.setAttribute('aria-labelledby','vdH');
 d.innerHTML=`<h2 id="vdH">${T('Líma feril','Paste career')}</h2><p>${villa?`<b>${T('Enginn ferill fannst á klemmuspjaldinu.','There was no career on the clipboard.')}</b> `:''}${T('Opnaðu leikinn þar sem ferillinn er, ýttu á „Afrita ferilinn“ undir Vistanir eða Stillingar og komdu svo aftur hingað. Þú getur líka límt textann hér.','Open the game where the career is, press “Copy career” under Saves or Settings and then come back here. You can also paste the text here.')}</p><textarea id="vdT" rows="3" aria-label="${T('Afritaður ferill','Copied career')}"></textarea><p class="abV" role="alert"></p><div class="row"><button data-vd="loka">${T('Hætta við','Cancel')}</button><span style="flex:1"></span><button class="pri" data-vd="opnat">${T('Opna ferilinn','Open the career')}</button></div>`;
 document.body.append(d);d.addEventListener('close',lokaD);d.showModal?d.showModal():d.setAttribute('open','')}
async function lima(){let t='';try{t=await navigator.clipboard.readText()}catch(e){limaGluggi(false);return}if(!await hlada(t))limaGluggi(true)}
// ---- takkar og spjöld ----
const deila='<svg class="vdDe" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3v12M8 6.5l4-3.5 4 3.5M7 10H5v10h14V10h-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
G.verndTakkar=()=>stadur()?`${S()&&!S().net&&!S().mom?`<button data-vd="afrita">${T('Afrita ferilinn','Copy career')}</button>`:''}<button data-vd="lima">${T('Líma feril','Paste career')}</button>`:'';
const skref=()=>`<ol class="vdS"><li><span>${T('Afritaðu ferilinn. Heimaskjárinn sér ekki það sem vafrinn geymir.','Copy your career. The Home Screen cannot see what the browser has stored.')}</span><button class="pri" data-vd="afrita">${T('Afrita ferilinn','Copy career')}</button></li>
 <li><span>${T(`Ýttu á deilitakkann ${deila} í vafranum og veldu „Add to Home Screen“. Stundum er hann undir punktunum þremur.`,`Tap the share button ${deila} in the browser and choose “Add to Home Screen”. Sometimes it is under the three dots.`)}</span></li><li><span>${T('Opnaðu leikinn af heimaskjánum og ýttu á „Líma feril“.','Open the game from the Home Screen and tap “Paste career”.')}</span></li></ol>`;
const efni=()=>inni?`<p>${T('Þú ert inni í öðru appi og ferillinn vistast bara hér. Afritaðu hann, opnaðu leikinn í venjulegum vafra og ýttu á „Líma feril“.','You are inside another app and your career is only saved here. Copy it, open the game in a normal browser and tap “Paste career”.')}</p><div class="row"><button class="pri" data-vd="afrita">${T('Afrita ferilinn','Copy career')}</button></div>`
 :ios?`<p>${safari?T('Safari getur eytt ferlinum ef þú opnar ekki leikinn í viku. Á heimaskjánum er hann öruggari og opnast eins og app.','Safari can delete your career if you do not open the game for a week. On the Home Screen it is safer and opens like an app.'):T('Á heimaskjánum opnast leikurinn eins og app og ferillinn er öruggari þar.','On the Home Screen the game opens like an app and your career is safer there.')}</p>${skref()}`
 :bod?`<p>${T('Settu leikinn upp. Hann opnast þá eins og app og ferillinn fylgir með.','Install the game. It then opens like an app and your career comes with it.')}</p><div class="row"><button class="pri" data-vd="setja">${T('Setja leikinn upp','Install the game')}</button></div>`:'';
// í símanum: á heimaskjánum í leiknum eftir fyrsta leik. „Seinna“ felur í fimm daga, í annað sinn alveg.
const leikir=()=>{const s=S();return s&&s.user>=0?s.leagues.some(l=>l.fixtures.some(f=>f.hg!=null&&(f.h===s.user||f.a===s.user))):false};
function spjald(){
 const s=S();if(!stadur()||!s||s.net||s.mom||app()||!(ios||android||inni)||!leikir())return '';const v=ls.get(LY)||{};if(v.af||v.t&&Date.now()<v.t)return '';const e=efni();if(!e)return '';
 return `<section class="card vdK" aria-labelledby="vdKH"><h2 id="vdKH">${T('Ekki týna ferlinum','Do not lose your career')}</h2>${e}<div class="row"><button class="ghost" data-vd="seinna">${T('Seinna','Later')}</button></div></section>`}
// í stillingum: alltaf
G.verndKort=()=>{
 if(!stadur())return '';const e=app()?'':efni(),mac=safari&&!ios&&!app();
 return `<div class="card"><h2>${T('Passaðu upp á ferilinn','Keep your career safe')}</h2>${app()?`<p class="small">${T('Leikurinn er á heimaskjánum og ferillinn er geymdur þar.','The game is on your Home Screen and your career is stored there.')}</p>`:e||`<p class="small">${mac?T('Safari getur eytt ferlinum ef þú opnar ekki leikinn í viku. Veldu „File“ og „Add to Dock“ til að hafa hann eins og app, og límdu ferilinn þar.','Safari can delete your career if you do not open the game for a week. Choose “File” and “Add to Dock” to have it as an app, and paste your career there.'):T('Ferillinn er geymdur í þessum vafra. Hann hverfur ef þú hreinsar vafragögnin.','Your career is stored in this browser. It disappears if you clear the browser data.')}</p>`}
 <div class="row">${G.verndTakkar()}${varanlegt===false&&navigator.storage?`<button data-vd="geyma">${T('Biðja vafrann að geyma ferilinn','Ask the browser to keep the career')}</button>`:''}</div>${varanlegt?`<p class="small mut">${T('Vafrinn hefur lofað að eyða ferlinum ekki sjálfur.','The browser has promised not to delete your career on its own.')}</p>`:''}</div>`};
// á byrjunarskjánum í appinu: þar er ferillinn úr vafranum ekki sýnilegur
G.verndLina=()=>stadur()&&app()&&!G.UI.held?`<div class="nsApp" role="note"><p>${T('Áttu feril í vafranum? Ýttu á „Afrita ferilinn“ þar og svo hér.','Do you have a career in the browser? Tap “Copy career” there and then here.')}</p><div><button type="button" data-vd="lima">${T('Líma feril','Paste career')}</button></div></div>`:'';
const base=G.render;
if(base)G.render=(...a)=>{const r=base(...a);try{const m=document.getElementById('main');if(m&&S()&&(G.UI.view||'home')==='home'&&!m.querySelector('.vdK')){const h=spjald();if(h){const f=m.querySelector('#fwCard'),k=m.querySelector('.homeTop'),e=f||k&&(innerWidth<=700&&k.firstElementChild||k);if(e)e.insertAdjacentHTML('afterend',h);else m.insertAdjacentHTML('afterbegin',h)}}}catch(e){}return r};
// eftir hvern leik er beðið hljóðlega um varanlega geymslu þar til hún fæst
{const b=G.finishUserMatch;if(b)G.finishUserMatch=(f,m)=>{const r=b(f,m);if(stadur()&&!varanlegt&&S()&&!S().net&&!S().mom)bidja(false);return r}}
if(stadur()&&navigator.storage&&navigator.storage.persisted)navigator.storage.persisted().then(v=>{varanlegt=v}).catch(()=>{});
document.addEventListener('click',async e=>{
 const x=e.target.closest('[data-vd]');if(!x)return;const k=x.dataset.vd;
 if(k==='afrita')afrita(x);
 else if(k==='lima')lima();
 else if(k==='loka')lokaD();
 else if(k==='opnat'){const t=document.getElementById('vdT').value;if(await hlada(t))lokaD();else{const v=document.querySelector('#vdD .abV');if(v)v.textContent=T('Þetta er ekki afritaður ferill.','This is not a copied career.')}}
 else if(k==='seinna'){const v=ls.get(LY)||{},n=(v.n||0)+1;ls.set(LY,n>=2?{af:1}:{n,t:Date.now()+5*864e5});const c=x.closest('.vdK');if(c)c.remove()}
 else if(k==='geyma'){const v=await bidja(true);G.toast(v?T('Vafrinn geymir ferilinn varanlega.','The browser will keep your career.'):T('Vafrinn sagði nei í þetta sinn. Spilaðu aðeins lengur og reyndu aftur.','The browser said no this time. Play a little longer and try again.'));G.render()}
 else if(k==='setja'&&bod){const q=bod;bod=null;q.prompt();try{const u=await q.userChoice;if(u.outcome==='accepted')ls.set(LY,{af:1})}catch(er){}G.render()}
});
const st=document.createElement('style');st.textContent=`
.vdK{border-left:5px solid #ff7043}.vdK h2{margin:0 0 6px}.vdK p{margin:0 0 10px;max-width:66ch}
.vdS{margin:0 0 12px;padding-left:22px;display:grid;gap:10px;max-width:66ch}.vdS li{line-height:1.4}.vdS li>span{display:block}.vdS button{margin-top:8px}.vdDe{vertical-align:-4px}
.samR{white-space:normal;display:flex;gap:8px;align-items:center;margin:4px 0 10px;min-height:32px}`;
document.head.append(st)
})(globalThis.G);
