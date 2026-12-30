// Hljóðstillingar: einn takki sem slekkur á öllu hljóði (í leiknum, fyrir leik, í stillingum og með M á lyklaborði) og styrkur. Stillingin geymist í vafranum.
(function(G){
'use strict';
if(typeof document==='undefined'||!G.sfx)return;
const T=(is,en)=>G.lang==='is'?is:en,on=()=>G.sfx.on;
const SP='<path d="M4 9h4l5-4v14l-5-4H4z"/>',A='<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',X='<path d="M16.4 9.2l5.4 5.6M21.8 9.2l-5.4 5.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>';
const ico=v=>`<svg viewBox="0 0 24 24" aria-hidden="true">${SP}${v?A:X}</svg>`,txt=v=>v?T('Hljóð á','Sound on'):T('Hljóð af','Sound off'),lab=v=>v?T('Slökkva á hljóði','Turn sound off'):T('Kveikja á hljóði','Turn sound on');
G.hljTakki=(cls='')=>`<button type="button" class="hljT ${cls}" data-hlj="1" aria-pressed="${on()}" aria-label="${lab(on())}" title="${lab(on())}">${ico(on())}<span>${txt(on())}</span></button>`;
const syna=()=>{const v=on();document.querySelectorAll('[data-hlj]').forEach(b=>{b.setAttribute('aria-pressed',v);b.setAttribute('aria-label',lab(v));b.title=lab(v);b.innerHTML=ico(v)+`<span>${txt(v)}</span>`});
 const l=document.getElementById('lSnd');if(l){l.setAttribute('aria-pressed',v);l.setAttribute('aria-label',lab(v));l.title=lab(v)+' (M)';const s=l.querySelector('svg'),m=l.querySelector('.mvLbl');if(s)s.outerHTML=ico(v);if(m)m.textContent=txt(v);l.classList.toggle('hljAf',!v)}
 const r=document.getElementById('hljV');if(r)r.disabled=!v};
G.hljSyna=syna;
G.hljSkipta=()=>{const v=G.sfx.toggle(),L=G.liveMatch&&G.liveMatch();if(v&&L&&!L.away&&G.UI&&G.UI.view==='match')G.sfx.start(L.m&&L.m.att?L.m.att.fill:.6);syna();return v};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-hlj]');if(b){e.preventDefault();G.hljSkipta()}});
document.addEventListener('keydown',e=>{if((e.key==='m'||e.key==='M')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test((e.target&&e.target.tagName)||'')&&G.UI&&/^(match|pens|prematch)$/.test(G.UI.view)){G.hljSkipta();if(G.toast)G.toast(txt(on()))}});
document.addEventListener('input',e=>{if(e.target&&e.target.id==='hljV')G.sfx.setVol(+e.target.value/100)});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='hljV'&&on()&&G.sfx.prufa)G.sfx.prufa()});
G.hljKort=()=>`<div class="card hljK"><h2>${T('Hljóð','Sound')}</h2><div class="row">${G.hljTakki()}<label class="hljR"><span>${T('Styrkur','Volume')}</span><input id="hljV" type="range" min="5" max="100" step="5" value="${Math.round(G.sfx.vol*100)}" ${on()?'':'disabled'}></label></div><div class="small mut">${T('Slekkur á öllu: áhorfendum, flautu, trommum og fagnaðarlátum. Í leik er hátalaratakkinn undir vellinum og M á lyklaborðinu gerir það sama.','Turns everything off: crowd, whistle, drums and celebrations. During a match use the speaker button below the pitch, or press M.')}</div></div>`;
})(globalThis.G=globalThis.G||{});
