// abending.js — „Senda ábendingu“: spilarinn skrifar nokkrar línur og þær birtast á einkasíðu eigandans (server/teljari/ í kóðasafninu).
// Aðeins það sem skrifað er fer af stað, ásamt útgáfu leiksins, tegund vafra, hvar í leiknum það var skrifað og síðustu villu ef einhver var.
// Það stendur í glugganum. Nafn fylgir aðeins ef spilarinn skrifar það sjálfur (svo hægt sé að láta vita þegar búið er að laga); það er ekki geymt í vafranum.
// Hver ábending fær slembinúmer sem vafrinn geymir, svo svar eigandans rati í leikinn hjá þeim sem skrifaði hana.
// Hvorki IP-tala né ferillinn fylgir. Virkt þar sem þjónninn tekur við (sama og talningin); annars sést ekkert.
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
// ---- svör: númer ábendinganna minna, mest þrjátíu, í mesta lagi í hálft ár ----
const MIN='ahl_abend',HALFTAR=182*864e5;
const minar=()=>{try{const a=JSON.parse(localStorage.getItem(MIN)||'[]');return Array.isArray(a)?a.filter(x=>x&&/^[0-9a-f]{32}$/.test(x.k)&&Date.now()-x.d<HALFTAR):[]}catch(e){return []}};
const geyma=a=>{try{if(a.length)localStorage.setItem(MIN,JSON.stringify(a.slice(-30)));else localStorage.removeItem(MIN);return true}catch(e){return false}};
const numer=()=>{try{return [...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return ''}};
let svor=[],spurt=false;
async function saekjaSvor(){
 if(spurt||!stadur())return;const a=minar();if(!a.length)return;spurt=true;
 try{const r=await fetch(SLOD.replace(/a$/,'svor'),{method:'POST',body:JSON.stringify({k:a.map(x=>x.k)}),credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)return;
  const l=await r.json();if(!Array.isArray(l))return;// sama svar við mörgum ábendingum (til dæmis leiðréttingum á stöðum) kemur í einum glugga
  const h=new Map();for(const x of l)if(x&&typeof x.s==='string'){const g=h.get(x.s)||{s:x.s,k:[],t:[]};g.k.push(x.k);const y=a.find(y=>y.k===x.k);if(y&&y.t)g.t.push(y.t);h.set(x.s,g)}svor=[...h.values()];synaSvar()}catch(e){}}
// aldrei ofan í leik eða annan glugga: beðið þar til það er rólegt
function synaSvar(){
 if(!svor.length)return;if(document.querySelector('dialog[open],.modal,.nsLoad')||G.liveMatch&&G.liveMatch()||G.UI&&G.UI.view==='match'){setTimeout(synaSvar,4000);return}
 const x=svor.shift(),d=document.createElement('dialog');d.className='abD';d.id='abSv';d.setAttribute('aria-labelledby','abSvH');
 d.innerHTML=`<h2 id="abSvH">${T('Svar við ábendingunni þinni','A reply to your feedback')}</h2>${x.t.length?`<p class="small mut">${T('Þú sendir','You sent')}: ${x.t.slice(0,4).map(t=>esc(G.lang==='is'?`„${t}“`:`“${t}”`)).join(', ')}${x.t.length>4?T(` og ${x.t.length-4} í viðbót`,` and ${x.t.length-4} more`):''}</p>`:''}<p class="abSvT">${esc(x.s)}</p><div class="row"><button type="button" class="ghost" data-ab="aftur">${T('Senda aðra ábendingu','Send more feedback')}</button><span style="flex:1"></span><button type="button" class="pri" data-ab="lesid" autofocus>${T('Flott','Great')}</button></div>`;
 document.body.append(d);d.addEventListener('close',()=>{geyma(minar().filter(y=>!x.k.includes(y.k)));d.remove();setTimeout(synaSvar,600)});if(d.showModal)d.showModal();else d.setAttribute('open','')}
setTimeout(saekjaSvor,2500);
let drog='',ur='',nafn='';
const lina=()=>T(`Með fylgir: útgáfa ${utgafa()||'?'}, ${G.vafri()||'óþekktur vafri'}${villa?' og síðasta villa sem kom upp':''}. Ferillinn þinn fylgir ekki. Svar birtist hér í leiknum; vafrinn geymir númer ábendingarinnar til þess.`,`Sent along: version ${utgafa()||'?'}, ${G.vafri()||'unknown browser'}${villa?' and the last error that came up':''}. Your career is not sent. A reply shows up here in the game; your browser keeps the number of your feedback for that.`);
G.abending=fra=>{
 if(!stadur())return;ur=fra||'';let d=document.getElementById('abD');if(d)d.remove();
 d=document.createElement('dialog');d.id='abD';d.className='abD';d.setAttribute('aria-labelledby','abH');
 d.innerHTML=`<form method="dialog"><h2 id="abH">${T('Senda ábendingu','Send feedback')}</h2>
  <p>${T('Hvað vantar, hvað er bilað eða hvað er glatað? Allt er lesið.','What is missing, broken or just plain bad? Everything is read.')}</p>
  <label class="sr" for="abT">${T('Ábendingin','Your feedback')}</label><textarea id="abT" rows="5" maxlength="${MAX-100}" placeholder="${T('Mig vantar …','I would like …')}"></textarea>
  <label class="abL" for="abN">${T('Nafnið þitt á Facebook','Your name on Facebook')} <span class="mut">${T('(valfrjálst)','(optional)')}</span></label><input id="abN" type="text" maxlength="60" autocomplete="name" aria-describedby="abNh">
  <p class="small mut" id="abNh">${T('Þá getum við líka sent þér skilaboð þar. Nafnið er aðeins notað til þess og er geymt með ábendingunni í mesta lagi í ár.','Then we can also message you there. The name is used only for that and is kept with your feedback for a year at most.')}</p>
  <p class="small mut">${esc(lina())}</p>
  <p class="abV" id="abV" role="alert"></p>
  <div class="row"><button type="button" data-ab="loka">${T('Hætta við','Cancel')}</button><span style="flex:1"></span><button type="button" class="pri" data-ab="senda">${T('Senda','Send')}</button></div></form>`;
 document.body.append(d);const t=d.querySelector('#abT');t.value=drog;t.oninput=()=>{drog=t.value};
 const nm=d.querySelector('#abN');nm.value=nafn;nm.oninput=()=>{nafn=nm.value};nm.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();senda()}};
 d.addEventListener('close',()=>d.remove());d.addEventListener('click',e=>{if(e.target===d)d.close()});
 if(d.showModal)d.showModal();else d.setAttribute('open','');if(matchMedia('(pointer:fine)').matches)t.focus()
};
async function senda(){
 const d=document.getElementById('abD');if(!d)return;const t=d.querySelector('#abT'),v=d.querySelector('#abV'),b=d.querySelector('[data-ab=senda]'),x=t.value.trim();
 if(x.length<3){v.textContent=T('Skrifaðu nokkur orð fyrst.','Write a few words first.');t.focus();return}
 const k=numer(),nf=nafn.replace(/\s+/g,' ').trim().slice(0,60);b.disabled=true;v.textContent='';let r=null;
 try{r=await fetch(SLOD,{method:'POST',body:JSON.stringify({t:x.slice(0,MAX-100)+(nf?'\n\nNafn á Facebook: '+nf:''),v:utgafa(),u:G.vafri(),s:ur,x:villa,k}),credentials:'omit',referrerPolicy:'no-referrer'})}catch(e){}
 if(r&&r.ok){drog='';if(k)geyma([...minar(),{k,t:x.length>90?x.slice(0,88)+'…':x,d:Date.now()}]);d.innerHTML=`<div class="abTk"><h2>${T('Takk!','Thank you!')}</h2><p>${T('Þetta er komið á skrifborðið hjá formanninum. Hann setti kaffibolla ofan á það, sem þýðir að það skiptir máli. Svarið birtist hér í leiknum.','It is on the chairman’s desk. He has put a coffee cup on top of it, which means it matters. The reply will show up here in the game.')}</p><button class="pri" data-ab="loka">${T('Loka','Close')}</button></div>`;d.querySelector('button').focus();return}
 b.disabled=false;v.textContent=r&&r.status===429?T('Þú hefur sent nokkrar ábendingar í dag. Reyndu aftur á morgun.','You have sent several today. Try again tomorrow.'):T('Þetta fór ekki af stað. Athugaðu netið og reyndu aftur. Textinn er enn hér.','That did not go through. Check your connection and try again. Your text is still here.')
}
// stutt ábending sem annar hluti leiksins sendir þegar spilarinn ýtir á takka sem segir það (stada.js)
G.abendingSenda=async(t,fra)=>{if(!stadur())return false;const k=numer();try{const r=await fetch(SLOD,{method:'POST',body:JSON.stringify({t:String(t).slice(0,MAX),v:utgafa(),u:'',s:fra||'',x:'',k}),credentials:'omit',referrerPolicy:'no-referrer'});if(r.ok&&k)geyma([...minar(),{k,t:String(t).slice(0,88),d:Date.now()}]);return r.ok}catch(e){return false}};
document.addEventListener('click',e=>{const el=e.target.closest('[data-ab]');if(!el)return;const [a,x]=el.dataset.ab.split(':');if(a==='opna'){e.preventDefault();G.abending(x)}else if(a==='loka'){const d=document.getElementById('abD');if(d)d.close?d.close():d.remove()}else if(a==='lesid'||a==='aftur'){const d=document.getElementById('abSv');if(d)d.close?d.close():d.remove();if(a==='aftur')setTimeout(()=>G.abending('svar'),50)}else if(a==='senda')senda();else if(a==='eink')einkunn(x);else if(a==='nytt'){ls('vs2nytt',NYTT);const k=document.getElementById('abNy');if(k)k.remove()}});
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
// eftir fyrsta tímabilið: hvað finnst þér? Einu sinni í hverjum vafra (sama tímabil er munað svo spjaldið hverfi ekki við endurteikningu)
// Þeir sem voru búnir með fyrsta tímabilið áður en hægt var að deila fá eina slíka beiðni í lok þess næsta (vs2deila).
const timabil=()=>{const r=G.S&&G.S.review;if(!r||G.S.net)return '';const k=String(r.season),v=lg('vs2timabil'),d=lg('vs2deila'),fyrsta=!v||v===k;if(!fyrsta&&d&&d!==k)return '';if(!v)ls('vs2timabil',k);if(!d)ls('vs2deila',k);
 return `<section class="card abT1" aria-labelledby="abT1H"><h2 id="abT1H">${fyrsta?T('Heilt tímabil að baki. Hvað finnst þér?','A whole season done. What do you think?'):T('Enn eitt tímabilið! Hvað finnst þér um leikinn?','Another season! What do you think of the game?')}</h2><p>${T('Hvað myndir þú laga, bæta við eða henda út? Ein lína dugar, og svarið birtist hér í leiknum.','What would you fix, add or throw out? One line is enough, and the reply shows up here in the game.')}</p><p>${T('Og ef þú hefur gaman af leiknum máttu endilega deila honum með vinum. Hallvarður formaður lofar engu í staðinn, en hann brosti einu sinni árið 1997 og gæti gert það aftur.','And if you enjoy the game, please share it with your friends. Hallvarður the chairman promises nothing in return, but he smiled once in 1997 and could do it again.')}</p><div class="row"><button type="button" class="pri" data-act="shareseason">${T('Deila leiknum','Share the game')}</button>${G.abendingBtn('eftir tímabil')}</div></section>`};
// „Þið báðuð, við löguðum“: einu sinni hjá þeim sem áttu feril þegar þessi útgáfa kom. Nýir gestir sjá það aldrei.
const HVAD=[[409,'<b>Færðu menn á milli staða í miðjum leik,</b> til dæmis eftir rautt spjald. Það er undir „Skiptingar“.','<b>Move players to other positions during a match,</b> for example after a red card. It is under “Substitutions”.'],
 [409,'<b>Er leikmaður skráður í ranga stöðu?</b> Ýttu á „Röng staða?“ á spjaldinu hans og leiðréttu hana.','<b>Is a player listed in the wrong position?</b> Press “Wrong position?” on his card and correct it.'],
 [409,'<b>Einkunnin lækkar minna</b> þegar menn spila utan sinnar stöðu.','<b>Ratings drop less</b> when players play out of position.'],
 [410,'<b>Sérstakar æfingar eru á einum stað.</b> Undir „Æfingar“ sérðu hver notar plássin, getur losað þau og valið næsta mann.','<b>Individual training is in one place.</b> Under “Training” you can see who uses the slots, free them and pick the next player.']];
HVAD.push([411,'<b>Ráð í miðjum leik.</b> Aðstoðarþjálfarinn stingur upp á stöðubreytingu undir „Skiptingar“ og þú samþykkir með einum smelli.','<b>Advice during matches.</b> Your assistant suggests a change of position under “Substitutions” and you accept it with one click.'],[411,'<b>Takk fyrir að leiðrétta stöður!</b> Leiðréttingar eru skoðaðar og svo lagaðar hjá öllum í næstu uppfærslu, og svör birtast hér í leiknum.','<b>Thank you for correcting positions!</b> Corrections are checked and then fixed for everyone in the next update, and replies show up here in the game.',()=>G.squad(G.S.user).some(p=>p.pOrg)]);
HVAD.push([412,'<b>Ungu strákarnir eru komnir.</b> Leikmenn undir 18 ára eru nú í liðunum, bæði í dag og í tímavélinni.','<b>The youngsters are here.</b> Players under 18 are now in the squads, both today and in the time machine.']);
const NYTT=String(Math.max(...HVAD.map(x=>x[0])));let nyr=null;
const nytt=()=>{if(nyr==null)nyr=!G.S;if(nyr){if(lg('vs2nytt')!==NYTT)ls('vs2nytt',NYTT);return ''}const sed=+lg('vs2nytt')||0,ma=x=>x[0]>sed&&(!x[3]||G.S.user>=0&&x[3]());if(sed>=+NYTT||!G.S||G.S.net||G.S.mom)return '';const l=HVAD.filter(ma);if(!l.length)return '';
 return `<section class="card abNy" id="abNy" aria-labelledby="abNyH"><h2 id="abNyH">${T('Þið báðuð, við löguðum','You asked, we fixed it')}</h2><ul>${l.map(x=>`<li>${T(x[1],x[2])}</li>`).join('')}</ul><div class="row"><button type="button" class="pri" data-ab="nytt">${T('Flott','Great')}</button>${G.abendingBtn('nýtt í leiknum')}</div></section>`};
if(base)G.render=(...a)=>{const r=base(...a);try{const ny=nytt();if(ny&&G.UI&&G.UI.view==='home'&&!document.getElementById('abNy')){const e=document.querySelector('#main .dash');if(e)e.insertAdjacentHTML('afterbegin',ny)}if(G.UI&&stadur()){
 if(G.UI.view==='review'){const e=document.querySelector('#main .review');if(e&&!e.querySelector('.abT1')){const h=timabil(),hd=e.querySelector('.revHead')||e.firstElementChild;if(h){hd.insertAdjacentHTML('afterend',h);const d=hd.querySelector('.revDl');if(d)d.remove()}}}

 if(G.UI.view==='post'){const e=document.querySelector('.ftEnd');if(e&&!document.getElementById('abFt'))e.insertAdjacentHTML('afterend',`${spurn()}<p class="abFt small mut" id="abFt">${T('Var eitthvað skrítið í leiknum?','Did something look odd in that match?')} ${G.abendingBtn('eftir leik','small')}</p>`)}
 else if(G.UI.view==='home'){const e=document.querySelector('.dash');if(e&&!e.querySelector('.abH'))e.insertAdjacentHTML('beforeend',G.abendingHeim())}}}catch(e){}return r};
const st=document.createElement('style');st.textContent=`
.abD{border:0;border-radius:16px;padding:22px;background:var(--panel);color:var(--tx,inherit);width:min(520px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;box-shadow:0 20px 60px #0008}.abD::backdrop{background:#000a}
.abD h2{margin:0 0 6px}.abD p{margin:0 0 10px}.abD textarea{width:100%;box-sizing:border-box;font:inherit;font-size:16px;line-height:1.45;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--soft);color:inherit;resize:vertical;min-height:110px;margin-bottom:10px}
.abL{display:block;font-weight:600;margin:0 0 5px}.abL span{font-weight:400}.abD input[type=text]{width:100%;box-sizing:border-box;font:inherit;font-size:16px;min-height:46px;padding:8px 12px;border-radius:10px;border:1px solid var(--line);background:var(--soft);color:inherit;margin-bottom:6px}
.abSvT{font-size:18px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;padding:10px 14px;border-left:4px solid var(--acc);background:var(--soft);border-radius:0 10px 10px 0}
.abD .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.abV{color:var(--red);font-weight:600}.abV:empty{display:none}.abTk{text-align:left}
.abFt{text-align:center;margin:14px 0 0}.abFt button{margin-left:8px}
.abNy ul{margin:4px 0 14px;padding-left:20px;display:grid;gap:7px;line-height:1.4}.abNy h2,.abT1 h2{margin:0 0 6px}.abT1 p{margin:0 0 12px;max-width:62ch}.abNy .row{gap:8px}
.abH{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}.abQ{background:var(--panel);border-radius:14px;padding:14px 16px;margin:14px 0 0;display:grid;gap:10px}.abQ .row{gap:8px;flex-wrap:wrap}`;
document.head.append(st)
})(globalThis.G);
