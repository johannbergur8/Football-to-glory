const scheme=matchMedia('(prefers-color-scheme: dark)');
let preference;try{preference=localStorage.vallarTheme}catch{}
function frameTheme(){
 const dark=preference?preference==='dark':scheme.matches;
 document.documentElement.classList.toggle('dark',dark);
 el('lightMode').setAttribute('aria-pressed',!dark);el('darkMode').setAttribute('aria-pressed',dark)
}
for(const [id,mode] of [['lightMode','light'],['darkMode','dark']])el(id).onclick=()=>{
 preference=mode;try{localStorage.vallarTheme=mode}catch{}frameTheme()
};
scheme.addEventListener('change',frameTheme);frameTheme();
const destinations=['Heim','Félagið','Lið','Leikdagur','Deild','Markaður','Akademía','Völlur','Fjármál','Búð'];
const routes=[0,0,0,1,2,3,4,4,2,6];
const settingsHead=el('oldHead'),content=document.querySelector('.tabBody');
content.prepend(settingsHead);
function frameSelect(i){
 tab(routes[i]);settingsHead.hidden=i!==0;
 [...nav.children].forEach((b,j)=>b.setAttribute('aria-current',j===i));
 if(i===4)sections[2].hidden=true;
 if(i===8)sections[1].hidden=true;
 if(i===4)el('europeLink').hidden=false;else el('europeLink').hidden=true;
 if(i===7)el('buildStatus').scrollIntoView({block:'center'});else window.scrollTo(0,0)
}
nav.replaceChildren(...destinations.map((name,i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>frameSelect(i);return b}));
el('forward').onclick=()=>s.club?frameSelect(3):el('intro').scrollIntoView();
el('europeLink').onclick=()=>{tab(5);[...nav.children].forEach((b,i)=>b.setAttribute('aria-current',i===4))};
let goldLoaded=false;
function syncFrame(){
 if(!s.club){el('intro').before(settingsHead);settingsHead.hidden=false;return}
 if(settingsHead.parentElement!==content){content.prepend(settingsHead);settingsHead.hidden=true}
 el('frameBadge').innerHTML=badge(s.club);el('frameClub').textContent=s.club;
 el('frameLeague').textContent=tiers(s.land)[s.div-1]+' · '+(order().indexOf(0)+1)+'. sæti';
 el('frameCash').textContent=cashText(s.cash);
 el('frameRound').textContent=new Intl.DateTimeFormat(document.documentElement.lang||'is',{weekday:'short',day:'numeric',month:'short'}).format(new Date())+' · Umferð '+(s.round+1)+'/'+rounds();
 if(!goldLoaded){goldLoaded=true;fetch('/api/shop').then(r=>r.json()).then(v=>{if(Number.isFinite(v.gold))el('frameGold').textContent=v.gold+' gull'}).catch(()=>{})}
}
new MutationObserver(()=>{el('frameGold').textContent=el('gold').textContent}).observe(el('gold'),{childList:true,characterData:true,subtree:true});
frameSelect(1);syncFrame()
