// Mælaborð stjórans: smáhlutir fyrir heimaskjáinn, hópinn og fjármál (aðeins útlit, engin leikjarökfræði)
(function(G){
'use strict';
Object.assign(G.dict,{
 "Win chance":"Sigurlíkur","Next match":"Næsti leikur",
 "Dashboard":"Mælaborð","Board trust":"Traust stjórnar","Fans":"Stuðningsmenn","Dressing room":"Búningsklefinn","Wage bill":"Launareikningur",
 "Delighted":"Í skýjunum","Satisfied":"Sátt við þig","Watching closely":"Fylgist grannt með","Losing patience":"Að missa þolinmæðina","Clearing your desk?":"Farðu að pakka?",
 "{n}% of the wage budget":"{n}% af launasjóði",
 "The board":"Stjórnin","The club":"Félagið","News desk":"Fréttaborðið","Transfer desk":"Félagaskiptaborðið","The physio":"Sjúkraþjálfarinn","The rumour line":"Slúðurlínan",
 "The press box":"Blaðamannastúkan","The office":"Skrifstofan","The academy":"Unglingastarfið","Contracts":"Samningamál","The assistant":"Aðstoðarþjálfarinn","The hot tub":"Heiti potturinn","Job offers":"Atvinnutilboð","The chairman":"Formaðurinn",
 "Needs your answer":"Bíður svars","unread":"ólesin",
 "Average age":"Meðalaldur","Unavailable":"Ekki leikfærir","Contracts ending":"Samningar að renna út","within 6 months":"innan 6 mánaða",
 "Goalkeepers":"Markverðir","Defenders":"Varnarmenn","Midfielders":"Miðjumenn","Forwards":"Sóknarmenn","Avg.":"Meðal.",
 "Show more":"Sýna fleiri","Showing {a} of {b}":"Sýni {a} af {b}",
 "Where the money comes from":"Hvaðan peningarnir koma","Where the money goes":"Hvert peningarnir fara","Last 4 weeks":"Síðustu 4 vikur"
});
const t=G.t;
// sigurlíkur: sama einfalda mat og fyrir leik (styrkur hópsins + heimavöllur)
G.dashProbs=f=>{try{const sH=G.clubStrength(f.h),sA=G.clubStrength(f.a),dd=(sH-sA)/6+(f.neutral?0:.32);
 const pD=G.clamp(.29-Math.abs(dd)*.045,.14,.3),pH=(1-pD)/(1+Math.exp(-dd*1.1));return [pH,pD,1-pD-pH]}catch(e){return null}};
// hálfhringsmælir: v 0–100, tier 1–5 ræður lit
G.dashGauge=(v,label,val,sub,tierN)=>{v=Math.max(0,Math.min(100,Math.round(v)));
 return `<div class="gauge" data-t="${tierN}"><svg viewBox="0 0 100 56" aria-hidden="true"><path class="gtr" d="M8 50 A42 42 0 0 1 92 50" pathLength="100"/><path class="gvl" d="M8 50 A42 42 0 0 1 92 50" pathLength="100" stroke-dasharray="${v} 100"/></svg>
 <div class="gnum">${val}</div><div class="glbl">${label}</div><div class="gsub">${sub}</div></div>`};
const ico=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I={
 board:ico('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>'),
 news:ico('<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7M7 16h4"/>'),
 bid:ico('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'),
 injury:ico('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>'),
 dilemma:ico('<path d="M8 3l-5 4 3 3 2-1v12h8V9l2 1 3-3-5-4c-1 1.5-2.3 2-4 2S9 4.5 8 3z"/>'),
 gossip:ico('<path d="M4 5h16v11H9l-5 4z"/><path d="M9 10h.01M12 10h.01M15 10h.01"/>'),
 press:ico('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
 window:ico('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
 youth:ico('<path d="M12 21v-8M12 13c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2-5-6-5 0 3 2 5 6 5z"/>'),
 contract:ico('<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M8 17c2-2 3 1 5-1"/>'),
 job:ico('<path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.8z"/>'),
 pott:ico('<path d="M3 13h18l-1.5 6.5a2 2 0 0 1-2 1.5h-11a2 2 0 0 1-2-1.5z"/><path d="M8 10c-1.5-1.5 1.5-3 0-5M12 10c-1.5-1.5 1.5-3 0-5M16 10c-1.5-1.5 1.5-3 0-5"/>'),
 welcome:ico('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>')};
const SENDER={board:'The board',news:'News desk',bid:'Transfer desk',offer:'Transfer desk',injury:'The physio',dilemma:'Dressing room',gossip:'The rumour line',press:'The press box',window:'The office',youth:'The academy',contract:'Contracts',staff:'The assistant',pott:'The hot tub',job:'Job offers',welcome:'The chairman'};
G.dashSender=m=>{const k=SENDER[m.type]?m.type:'window';if(k==='dilemma'&&m.action==='ev')return {k,name:t('The club'),ico:I.news}; // félagsviðburðir koma ekki úr klefanum
 return {k:k==='offer'?'bid':k,name:t(SENDER[k]),ico:I[k==='offer'?'bid':k==='staff'?'contract':k]||I.window}};
// félagslitur á skjáborðinu: lýstur (dökkt) eða dekktur (ljóst) í þrepum þar til hann sker sig úr spjaldinu; --clubA er enn skýrari og fer á línur og mæla
const hsl=h=>{const n=parseInt(h.slice(1),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;
 const s=d?d/(1-Math.abs(2*l-1)):0,H=!d?0:mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4;return [H*60,s,l]};
const hex=([H,s,l])=>{const a=s*Math.min(l,1-l),f=n=>{const k=(n+H/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)};
const step=(col,dark,min)=>{const P=G.lum(dark?'#123629':'#FFFFFF'),cr=h=>{const L=G.lum(h);return (Math.max(L,P)+.05)/(Math.min(L,P)+.05)};let c=hsl(col),o=col;for(let i=0;i<40&&cr(o)<min;i++){c[2]=Math.max(.05,Math.min(.95,c[2]+(dark?.02:-.02)));o=hex(c)}return o};
G.tuneClub=(col,dark)=>{if(!/^#[0-9a-f]{6}$/i.test(col))return col;document.documentElement.style.setProperty('--clubA',step(col,dark,3.4));return step(col,dark,dark?1.9:2.2)};
// töflur sem skrunast til hliðar: dofnar jaðarinn aðeins á meðan eitthvað er eftir til hægri, svo síðasti dálkurinn sé alltaf læsilegur
const mark=el=>el.toggleAttribute('data-more',el.scrollWidth-el.clientWidth-el.scrollLeft>3);
const markAll=()=>document.querySelectorAll('.scroll').forEach(mark);
document.addEventListener('scroll',e=>{const el=e.target;if(el.classList&&el.classList.contains('scroll'))mark(el)},true);
addEventListener('resize',markAll);
const main=document.getElementById('main');if(main)new MutationObserver(()=>requestAnimationFrame(markAll)).observe(main,{childList:true});
})(globalThis.G);
