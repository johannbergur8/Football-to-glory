// uppfaersla.js — Lætur vita þegar ný útgáfa er komin á vefinn, svo enginn spili áfram á gamalli án þess að vita af því.
// Síðan sækir sjálfa sig á tíu mínútna fresti (og þegar komið er aftur í flipann) og ber saman útgáfunúmerin. Ekkert er sent með.
// Borðinn birtist aldrei í miðjum leik. Ferillinn er vistaður áður en síðan er endurhlaðin.
(function(G){
'use strict';
if(typeof document==='undefined'||!G)return;
const T=(a,b)=>G.lang==='is'?a:b,MIN=6e4,stadur=()=>!!(G.teljaStadur&&G.teljaStadur());
const utg=()=>{const s=document.querySelector('script[src*="engine.js"]'),m=s&&/v=(\d+)/.exec(s.getAttribute('src'));return m?+m[1]:0};
let ny=0,sidast=Date.now(),frestad=0,el=null;
const upptekinn=()=>{const s=G.S,v=G.UI&&G.UI.view;return !!(G.liveMatch&&G.liveMatch()||v==='match'||v==='pens'||s&&(s.mom||s.pens||s.net)||document.querySelector('dialog[open],.nsLoad'))};
async function athuga(){
 if(!stadur()||ny||navigator.onLine===false)return;sidast=Date.now();
 try{const r=await fetch(location.pathname+'?u='+Date.now(),{cache:'no-store',credentials:'omit'});if(!r.ok)return;const m=/engine\.js\?v=(\d+)/.exec(await r.text()),n=m?+m[1]:0,u=utg();if(n&&u&&n>u){ny=n;syna()}}catch(e){}}
const hlada=()=>{try{if(G.S&&!G.S.net&&!G.S.mom&&G.save)G.save();sessionStorage.setItem('ahl_uppf',String(ny))}catch(e){}location.reload()};
function syna(){
 if(!ny)return;const af=upptekinn()||Date.now()<frestad;
 if(af){if(el){el.remove();el=null}}
 else if(!el){el=document.createElement('div');el.className='uppf';el.setAttribute('role','status');el.innerHTML=`<span>${T('<b>Ný útgáfa af leiknum er komin.</b> Ferillinn þinn vistast fyrst.','<b>A new version of the game is out.</b> Your career is saved first.')}</span><span class="uppfB"><button type="button" class="pri" data-uppf="ja">${T('Uppfæra','Update')}</button><button type="button" data-uppf="nei">${T('Seinna','Later')}</button></span>`;document.body.append(el)}}
setInterval(syna,2500);setInterval(()=>{if(document.visibilityState==='visible'&&Date.now()-sidast>10*MIN-2e3)athuga()},MIN);
document.addEventListener('visibilitychange',async()=>{if(document.visibilityState!=='visible')return;if(Date.now()-sidast>3*MIN)await athuga();
 // á forsíðunni er engu að tapa: þá er síðan bara endurhlaðin
 if(ny&&!G.S&&!upptekinn())hlada()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-uppf]');if(!b)return;if(b.dataset.uppf==='ja'){b.disabled=true;hlada()}else{frestad=Date.now()+45*MIN;syna()}});
// eftir uppfærslu: stutt staðfesting
setTimeout(()=>{try{const v=sessionStorage.getItem('ahl_uppf');if(!v)return;sessionStorage.removeItem('ahl_uppf');const u=utg();if(u>=+v&&G.toast)G.toast(T(`Leikurinn er uppfærður í ${String(u)[0]}.${String(u).slice(1)}.`,`The game has been updated to ${String(u)[0]}.${String(u).slice(1)}.`))}catch(e){}},900);
G._uppf={athuga,stilla:n=>{ny=n;syna()}};
const st=document.createElement('style');st.textContent=`.uppf{position:fixed;z-index:60;top:calc(10px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:min(620px,calc(100vw - 20px));display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 14px;border-radius:14px;background:var(--panel);color:var(--tx);box-shadow:0 10px 40px #0007,0 0 0 1px var(--line);font-size:15px;line-height:1.35}.uppfB{display:flex;gap:8px}.uppf button{min-height:42px}@media (max-width:560px){.uppfB{flex:1 1 100%}.uppfB button{flex:1}}`;document.head.append(st)
})(globalThis.G);
