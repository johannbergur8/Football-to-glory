// start.js — Byrjunarskjárinn: „Veldu áskorun“ (scenarios.js) eða „Frjáls ferill“ (land → deild → félag).
// Vinstra megin er valið, hægra megin spjald með því sem er valið og takkanum „Hefja feril“ sem sést alltaf.
// Heimurinn (G.newGame) er aðeins reiknaður þegar hans er þörf og alltaf á eftir máluðum ramma sem segir hvað er að gerast.
(function(G){
'use strict';
if(typeof document==='undefined'||!G||!G.UI)return;
const UI=G.UI,t=G.t,esc=G.esc,SC=G.SCEN,GT=G.GATES,L=SC.L,is=()=>G.lang==='is',T=(a,b)=>is()?a:b,$=(s,r=document)=>r.querySelector(s);
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
// Heimurinn á byrjunarskjánum er alltaf sá sami þar til nýr ferill hefst (annars breyttust lið og fé við hverja endurhleðslu)
function worldSeed(){let v=+ls.get('vs2seed');if(!v){v=Math.floor(Math.random()*1e9)+1;ls.set('vs2seed',String(v))}return v}
// eftir næsta málaða ramma, svo textinn „Bý til heiminn“ sjáist áður en útreikningurinn tekur þráðinn
const painted=()=>new Promise(r=>{let ok=false;const go=()=>{if(!ok){ok=true;r()}};requestAnimationFrame(()=>setTimeout(go,30));setTimeout(go,250)});

// næsta áskorun: sú fyrsta án medalíu í efsta opna hliðinu, annars í hliðunum fyrir neðan
const nextUp=()=>{const m=SC.medals(),n=GT.openTo();for(let g=n;g>0;g--){const D=GT.of(g).find(D=>!m[D.id]);if(D)return D.id}return GT.of(1)[0].id};
// brautirnar (timavelin.js): fyrsta opna áskorunin án medalíu
const nextTr=k=>{if(!k)return nextUp();const m=SC.medals(),a=GT.ofTrack(k);return (a.find(D=>!m[D.id]&&GT.isOpen(D))||a[0]).id};
const st=()=>{const s=UI.newState=UI.newState||{};
 if(!s.init){s.init=1;s.mode=s.mode||(G.spilaListi&&!UI.held&&!GT.counts().m?'q':'sc');s.sc=s.sc||(s.tr&&GT.tracks?nextTr(s.tr):nextUp());s.tr=s.tr??((SC.def(s.sc)||{}).tr||'');s.country=s.country||(is()?'isl':'eng');s.tier=s.tier||0;s.club=s.club??null;s.name=s.name||ls.get('vs2mgr')||'';s.diff=s.diff||'normal'}
 return s};

// ---------- Heimurinn og yfirlit yfir félögin í landinu ----------
const FACTS={}; // land -> létt yfirlit (nafn, litir, styrkur, fé …) svo hægt sé að flakka á milli landa án þess að reikna aftur
// yr: sögulegt byrjunarár (saga.js) eða 0 fyrir daginn í dag
const yrOf=()=>{const s=st();return s.mode==='free'&&s.year&&G.sagaYears&&G.sagaYears(s.country).includes(s.year)?s.year:0};
function world(cc,yr=0){
 if(!UI.preview||UI.preview.country!==cc||(UI.preview.year||0)!==yr||!UI.preview.S){UI.preview={country:cc,year:yr};const keep=G.S;G.newGame({country:cc,tier:0,clubIndex:0,preview:true,year:yr||undefined,seed:UI.seed||(UI.seed=worldSeed())});UI.preview.S=G.S;G.S=keep}
 return UI.preview.S}
function facts(cc,yr=0){
 const key=cc+':'+yr+':'+(UI.seed||(UI.seed=worldSeed()));if(FACTS[key])return FACTS[key];
 const W=world(cc,yr),keep=G.S;G.S=W;
 try{const out={};W.leagues.filter(l=>l.country===cc).sort((a,b)=>a.tier-b.tier).forEach((lg,ix)=>out[ix]=lg.clubs.map(id=>{const c=W.clubs[id],b=G.boardTarget(c),sq=G.squad(id);
   return {id,name:c.name,short:c.short,col:c.col,str:Math.round(G.clubStrength(id)),bal:c.bal,tbud:c.tbud,cap:c.cap,target:b.target,n:sq.length,age:G.avg(sq.map(p=>p.age)),top:sq.slice().sort((x,y)=>G.caOf(y)-G.caOf(x)).slice(0,3).map(p=>({n:p.n,pos:p.pos,age:p.age,ca:G.caOf(p)}))}}).sort((a,b)=>b.str-a.str));
  out.m=G.eraM?G.eraM():1;out.names=W.leagues.filter(l=>l.country===cc).sort((a,b)=>a.tier-b.tier).map(l=>l.name);
  return FACTS[key]=out}finally{G.S=keep}}
const known=(cc,yr=yrOf())=>FACTS[cc+':'+yr+':'+(UI.seed||(UI.seed=worldSeed()))];

// ---------- Smáhlutir ----------
const pips=h=>`<span class="nsH" data-h="${h}"><i></i><i></i><i></i><i></i></span>`;
// skjöldur sem sker sig úr litaflötinum undir honum: litum snúið við, eða hvítur/svartur grunnur ef litirnir eru of líkir
const shield=(c,size)=>{const [a,b]=c.col,l=G.lum,cr=(x,y)=>(Math.max(l(x),l(y))+.05)/(Math.min(l(x),l(y))+.05);const f=cr(a,b)>=3?b:l(a)<.4?'#ffffff':'#17201c';return G.crest({...c,col:[f,a]},size)};
const zone=(c,inner)=>`<span class="nsZ" style="--a:${c.col[0]};--b:${c.col[1]}">${inner}</span>`;
const hardW=h=>L(SC.hard[h]);
const seg=(name,opts,on)=>`<div class="nsSeg" role="group" aria-label="${esc(name)}">${opts.map(([k,l,n])=>`<button data-ns="${k}" aria-pressed="${on(k)}">${l}${n!=null?` <span class="ct">${n}</span>`:''}</button>`).join('')}</div>`;

// ---------- Efsti hlutinn: grasið, hliðarlínan og leiðirnar tvær ----------
// það sem nýir spilarar þurfa ekki strax: efst í tölvu, neðst í síma
const auka=()=>`<button data-act="svopen">${t('Load a saved game')}</button><button data-act="netlobby">${t('Friends league')}</button>${G.abendingBtn?G.abendingBtn('upphafsskjár'):''}`;
function hero(){
 const s=st(),n=GT.counts(),tot=n.m+n.c,hd=UI.held,op=GT.openTo(n);
 return `<header class="nsTop"><div class="nsBar"><div class="nsNm"><h1>${T('Á hliðarlínunni','On the Touchline')}</h1><p>${T('Fótboltaleikur þar sem þú ert stjórinn. Veldu lið, stilltu upp og reyndu að halda vinnunni.','A football game where you are the manager. Pick a team, set it up and try to keep the job.')}</p></div>
  <div class="nsTools">${auka()}
  <div class="nsTog" role="group" aria-label="${T('Tungumál','Language')}"><button data-ns="lang:is" lang="is" aria-pressed="${is()}">Íslenska</button><button data-ns="lang:en" lang="en" aria-pressed="${!is()}">English</button></div>
  <div class="nsTog" role="group" aria-label="${T('Útlit','Theme')}"><button data-act="theme:light" aria-label="${T('Ljóst','Light')}">☀</button><button data-act="theme:dark" aria-label="${T('Dökkt','Dark')}">☾</button></div></div></div>${G.innanApps&&s.mode!=='q'?G.innanApps():''}${G.verndLina?G.verndLina():''}
 <div class="nsLow"><div class="nsSay">${hd?`<p class="nsHeld"><span>${T(`Ferillinn með ${esc(hd.club)} bíður.`,`Your career with ${esc(hd.club)} is waiting.`)}</span><button data-ns="back">${T('Aftur í ferilinn','Back to the career')}</button></p>`:`<p class="nsJ">${T('Þú velur liðið. Við veljum veðrið.','You pick the team. We pick the weather.')}</p>`}${G.teljaLina?G.teljaLina():''}</div>
  <div class="nsWays" role="group" aria-label="${T('Leiðir','Ways to play')}">${G.spilaListi?`<button data-ns="mode:q" aria-pressed="${s.mode==='q'}"><b>${T('Byrja hér','Start here')}</b><span>${T('Eitt lið, einn takki, leikur','One team, one tap, a match')}</span></button>`:''}
  <button data-ns="mode:sc" aria-pressed="${s.mode==='sc'}"><b>${T('Veldu áskorun','Pick a challenge')}</b><span>${T(`${SC.list.length} áskoranir, ${op} af ${GT.list.length} hliðum opin`.replace(/1 af (\d) hliðum opin/,'1 af $1 hliðum opið'),`${SC.list.length} challenges, ${op} of ${GT.list.length} gates open`)}</span></button>
  <button data-ns="mode:free" aria-pressed="${s.mode==='free'}"><b>${T('Frjáls ferill','Free career')}</b><span>${T('Hvaða félag sem er, þínar reglur','Any club, your rules')}</span></button></div>
  <button class="nsShelf${tot?'':' tom'}" data-ns="cab" aria-label="${T('Opna bikaraskápinn','Open the trophy cabinet')}">${tot?`<span title="${T('Bikarar','Trophies')}">${GT.cupSvg('cup',26)}<b>${n.c}</b></span>`+['g','s','b'].map(k=>`<span title="${esc(L(SC.med[k]))}">${SC.medalSvg(k,22)}<b>${n[k]}</b></span>`).join(''):`${SC.medalSvg('',26)}<span class="nsDust">${T('Engin medalía enn.<br>Skápurinn er nýryksugaður.','No medals yet.<br>The cabinet is freshly hoovered.')}</span>`}</button></div></header>`
}
// ---------- Áskoranir ----------
function card(D,m,lock){
 const c=SC.clubOf(D),s=st(),o=m[D.id];
 return `<button class="nsC${lock?' lk':''}" data-ns="sc:${D.id}" aria-pressed="${s.sc===D.id}">${zone(c,shield(c,46)+SC.board(D.led))}
  <span class="nsT"><b>${esc(L(D.n))}</b><span class="nsW">${esc(c.name)}<span>${esc(t(c.league))}${c.yr?' '+c.yr:''}</span></span><span class="nsG">${esc(L(D.g))}</span></span>
  <span class="nsF">${pips(D.hard)}<span>${esc(hardW(D.hard))}</span><span>${esc(SC.timeText(D))}</span>${lock?`<span class="sr">${T('Læst','Locked')}</span>`:o?SC.medalSvg(o.m,20):''}</span></button>`
}
// hliðin efst (flýtileið) og ein deild fyrir hvert hlið: opin hlið, næsta læsta hlið með sýnishorni, og hin með rimlana niðri
function gateBar(o,op){
 const m=SC.medals();
 return `<nav class="gtBar" aria-label="${T('Hliðin','The gates')}">${GT.list.map(g=>{const a=GT.of(g.n),k=a.filter(D=>m[D.id]).length,lk=g.n>op;
  return `<button class="gtB${lk?' lk':''}${!lk&&k===a.length?' all':''}${UI.gateNew===g.n?' new':''}" data-ns="gate:${g.n}"><b>${g.n}</b><span><strong>${esc(L(g.nm))}</strong><small>${lk?(g.n===op+1?T('Vantar ','Needs ')+esc(GT.needText(g,o)):T('Lokað','Closed')):T(`${k} af ${a.length} búnar`,`${k} of ${a.length} done`)}</small></span></button>`}).join('')}</nav>`
}
// brautirnar þrjár efst: hliðin sex, Tímavélin og Malarvöllurinn
function trackBar(){
 const s=st(),m=SC.medals(),g=SC.list.filter(D=>!D.tr),n=k=>{const c=GT.trackCount(k);return T(`${c.done} af ${c.all} búnar`,`${c.done} of ${c.all} done`)};
 const ys=GT.ofTrack('saga').map(D=>D.y),b=(k,nm,tx)=>`<button class="trB tr_${k||'gate'}" data-ns="tr:${k}" aria-pressed="${s.tr===k}"><b>${esc(nm)}</b><small>${esc(tx)}</small></button>`;
 return `<nav class="trBar" aria-label="${T('Brautirnar','The tracks')}">${b('',T('Hliðin sex','The six gates'),T(`${g.filter(D=>m[D.id]).length} af ${g.length} búnar`,`${g.filter(D=>m[D.id]).length} of ${g.length} done`))}${b('saga',L(GT.track('saga').nm),`${Math.min(...ys)}–${Math.max(...ys)}, ${n('saga')}`)}${b('low',L(GT.track('low').nm),n('low'))}</nav>`
}
function listTr(k){
 const tr=GT.track(k),m=SC.medals(),c=GT.trackCount(k),left=c.all-c.open;
 return `${trackBar()}<div class="nsScr" id="nsScr"><section class="gtS"><div class="gtH trH"><div><h2>${esc(L(tr.nm))}</h2><p>${esc(L(tr.tx))}</p><p class="trO">${left>0?T(`${c.open} ${c.open%10===1&&c.open!==11?'áskorun er opin':'áskoranir eru opnar'}. Hver medalía hér opnar tvær í viðbót og telur líka fyrir hliðin sex.`,`${c.open} challenges are open. Every medal here opens two more and also counts towards the six gates.`):T('Allar áskoranirnar eru opnar.','Every challenge is open.')}</p></div></div><div class="nsGrid">${GT.ofTrack(k).map(D=>card(D,m,!GT.isOpen(D))).join('')}</div></section></div>`
}
function listSc(){
 if(GT.tracks&&st().tr)return listTr(st().tr);
 const m=SC.medals(),o=GT.counts(),op=GT.openTo(o);
 return `${GT.tracks?trackBar():''}${gateBar(o,op)}<div class="nsScr" id="nsScr">${GT.list.map(g=>{
  const a=GT.of(g.n),lk=g.n>op,nx=g.n===op+1;
  if(lk&&!nx)return `<section class="gtS shut" id="gt${g.n}"><div class="gtH"><b class="gtN">${g.n}</b><div><h2>${esc(L(g.nm))}</h2><p>${T(`${a.length} ${a.length===1?'áskorun':'áskoranir'} á bak við rimlana.`,`${a.length} challenge${a.length===1?'':'s'} behind the shutters.`)}</p></div>${GT.needHtml(g,o)}</div></section>`;
  return `<section class="gtS${lk?' lk':''}" id="gt${g.n}"><div class="gtH"><b class="gtN">${g.n}</b><div><h2>${esc(L(g.nm))}</h2><p>${esc(L(g.tx))}</p></div>${lk?GT.needHtml(g,o):''}</div><div class="nsGrid">${a.map(D=>card(D,m,lk)).join('')}</div></section>`}).join('')}</div>`
}
function panelSc(){
 const D=SC.def(st().sc);if(!D)return `<div class="nsPB"><p>${T('Veldu áskorun í listanum.','Pick a challenge from the list.')}</p></div>`;
 const c=SC.clubOf(D),r=SC.ruleText(D),mt=SC.medalText(D),o=SC.medals()[D.id],g=GT.list[D.gate-1],lk=!GT.isOpen(D);
 return `${zone(c,shield(c,72)+SC.board(D.led,'big'))}<div class="nsPB" id="nsPB" tabindex="0" role="region" aria-label="${T('Nánar','Details')}"><div class="nsCap">${esc(L(D.cap))}</div><h2>${esc(L(D.n))}</h2><div class="nsW">${esc(c.name)}<span>${esc(t(c.league))}${c.yr?' '+c.yr:''}</span></div>
  ${lk?D.tr?`<div class="nsLock"><b>${T('Þessi er læst','This one is locked')}</b><p>${T('Til að opna hana þarftu ','To open it you need ')+esc(GT.trackNeedText(D).toLowerCase().replace('tímavélinni','Tímavélinni').replace('malarvellinum','Malarvellinum'))}.</p></div>`:`<div class="nsLock"><b>${T(`Hlið ${g.n} er lokað`,`Gate ${g.n} is closed`)}</b>${GT.needHtml(g)}</div>`:''}<p>${esc(L(D.b))}</p>
  <h3>${T('Markmið','Goal')}</h3><p class="nsGoal">${esc(L(D.g))}. ${D.mom||D.ff?'':`${T('Þú hefur','You have')} ${esc(SC.timeText(D).replace(/leikir$/,'leiki').replace(/leikur$/,'leik'))}.`}</p>
  ${r?`<div class="nsRule"><b>${T('Sérregla','Special rule')}</b> ${esc(r)}</div>`:''}
  ${D.ms.length?`<h3>${T('Áfangar á leiðinni','Milestones on the way')}</h3><ol class="nsMs">${D.ms.map(x=>`<li>${esc(L(x[1]))}</li>`).join('')}</ol>`:''}
  ${D.real?`<h3>${T('Í alvörunni','In real life')}</h3><p>${esc(L(D.real))}</p>`:''}<h3>${T('Medalíur','Medals')}</h3><ul class="nsMed">${['g','s','b'].map((k,i)=>mt[i]?`<li>${SC.medalSvg(k,20)}<span><b>${esc(L(SC.med[k]))}</b> ${esc(mt[i])}</span>${o&&o.m===k?`<em>${T('Komin í skápinn','In your cabinet')}</em>`:''}</li>`:'').join('')}</ul>${D.cup?`<p class="nsCup">${GT.cupSvg('cup',24)} ${T('Sigur skilar líka bikar í skápinn.','A win also puts a trophy in your cabinet.')}</p>`:''}</div>`
}
// ---------- Frjáls ferill ----------
function listFree(){
 const s=st(),c=G.country(s.country),yr=yrOf(),F=known(s.country),ys=G.sagaYears?G.sagaYears(s.country):[],lab=y=>G.seasonLabel(s.country,y);
 const names=F&&F.names?F.names:(yr&&G.sagaTiers&&G.sagaTiers(s.country,yr)||c.tiers).map(x=>x.name);if(s.tier>=names.length)s.tier=0;
 const saga=G.sagaYears?`<div class="nsYr"><label for="nsYear">${T('Byrjunarár','Start year')}</label><select id="nsYear" ${ys.length?'':'disabled'}><option value="0">${T('Í dag','Today')} (${lab(G.sagaNow(s.country))})</option>${ys.map(y=>`<option value="${y}" ${y===yr?'selected':''}>${lab(y)}</option>`).join('')}</select>
   <span class="small mut">${ys.length?(yr?T('Lið, leikmenn, reglur og verðlag þess árs. Geta og sumar stöður eru áætlaðar.','The clubs, players, rules and prices of that year. Ability and some positions are estimates.'):T('Hægt er að byrja hvaða ár sem er frá 1990.','You can start in any year from 1990.')):T(`Söguleg tímabil eru til fyrir ${G.sagaCountries().map(x=>t(G.country(x).name)).join(' og ')}.`,`Historical seasons exist for ${G.sagaCountries().map(x=>t(G.country(x).name)).join(' and ')}.`)}</span></div>`:'';
 return `<div class="nsFil">${seg(t('Country'),G.COUNTRIES.map(x=>['cc:'+x.id,esc(t(x.name))]),k=>k==='cc:'+s.country)}
  ${seg(t('League'),names.map((x,i)=>['tier:'+i,esc(t(x))]),k=>k==='tier:'+s.tier)}${saga}</div>
 ${F?`<div class="nsScr" id="nsScr"><div class="nsRows"><div class="nsRow nsHd" aria-hidden="true"><span>${t('Club')}</span><span>${T('Styrkur','Strength')}</span><span>${t('Transfer budget')}</span><span>${T('Stjórnin vill','The board wants')}</span></div>
  ${F[s.tier].map(x=>`<button class="nsRow" data-ns="club:${x.id}" aria-pressed="${s.club===x.id}"><span class="nm">${G.crest(x,28)}<b>${esc(x.name)}</b></span><span class="sr2"><b>${x.str}</b><i style="--v:${Math.max(4,Math.min(100,x.str))}%"></i></span><span class="mo">${G.money(x.tbud,true,F.m)}</span><span class="tg">${esc(t(x.target))}</span></button>`).join('')}</div></div>`
 :`<div class="nsScr" id="nsScr"><div class="nsWait" role="status">${ball()}<p><b>${T('Bý til heiminn','Building the world')}</b><br>${T('Raða leikmönnum í lið og teikna upp leikjaplanið. Þetta tekur örfáar sekúndur.','Putting players in teams and drawing up the fixtures. This takes a few seconds.')}</p></div></div>`}`
}
function panelFree(){
 const s=st(),F=known(s.country),x=F&&s.club!=null?F[s.tier].find(c=>c.id===s.club):null,cc=G.country(s.country);
 if(!x)return `<div class="nsEmpty"><div class="nsBench" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><h2>${T('Bekkurinn bíður','The bench is waiting')}</h2><p>${T('Smelltu á félag í listanum til að sjá hópinn, peningana og hvað stjórnin heimtar.','Click a club in the list to see its squad, its money and what the board demands.')}</p><p class="mut">${t('You take over just before the season starts: in August in most countries, in spring in the Nordic countries and Iceland. The transfer window is open.')}</p></div>`;
 return `${zone(x,shield(x,84))}<div class="nsPB" id="nsPB" tabindex="0" role="region" aria-label="${T('Nánar','Details')}"><h2>${esc(x.name)}</h2><div class="nsW">${esc(t(F.names&&F.names[s.tier]||cc.tiers[s.tier].name))}<span>${esc(t(cc.name))}${yrOf()?' · '+G.seasonLabel(s.country,yrOf()):''}</span></div>
  <dl class="nsFacts"><div><dt>${T('Styrkur','Strength')}</dt><dd>${x.str}</dd></div><div><dt>${t('Transfer budget')}</dt><dd>${G.money(x.tbud,true,F.m)}</dd></div><div><dt>${T('Sjóður','Bank balance')}</dt><dd>${G.money(x.bal,true,F.m)}</dd></div><div><dt>${T('Völlur','Ground')}</dt><dd>${G.num(x.cap)}</dd></div></dl>
  <h3>${t('Board target')}</h3><p class="nsGoal">${esc(t(x.target))}</p>
  <h3>${T('Þrír bestu','Top three players')}</h3><table class="nsTop3">${x.top.map(p=>`<tr><td><span class="pos ${G.POS_GROUP[p.pos]}">${p.pos}</span></td><td>${esc(p.n)}</td><td class="n mut">${T(p.age+' ára','aged '+p.age)}</td><td class="n"><span class="rt" data-t="${G.rtTier?G.rtTier(p.ca,x.str+6,x.str-6):3}">${p.ca}</span></td></tr>`).join('')}</table>
  <p class="mut">${T(`${x.n} leikmenn í hópnum, meðalaldur ${G.dec(x.age,1)} ár.`,`${x.n} players in the squad, average age ${G.dec(x.age,1)}.`)}</p></div>`
}
const canGo=()=>{const s=st(),D=SC.def(s.sc);return s.mode==='sc'?!!D&&GT.isOpen(D):s.club!=null&&!!known(s.country)};
const MOOD={easy:{is:'Þolinmóð og örlátari á kaupfé',en:'Patient and looser with money'},normal:{is:'Sanngjörn, en man eftir töpum',en:'Fair, but remembers defeats'},hard:{is:'Óþolinmóð og heldur fast um budduna',en:'Impatient and tight with money'}};
const mood=k=>MOOD[k]?esc(L(MOOD[k])):'';
function foot(){
 const s=st(),D=G.DIFF||{};
 return `<div class="nsGo"><label class="nsName"><span>${t('Your name')}</span><input id="nName" maxlength="40" autocomplete="off" value="${esc(s.name)}" placeholder="${t('Manager')}"></label>
  ${s.mode==='sc'&&SC.def(s.sc)&&SC.def(s.sc).mom?'':`<div class="nsDif"><span class="nsDt"><span id="nsDl">${T('Stjórnin','The board')}</span><span class="mut" id="nsDd">${mood(s.diff)}</span></span><div class="nsSeg" role="group" aria-labelledby="nsDl">${Object.keys(D).map(k=>`<button data-ns="diff:${k}" aria-pressed="${s.diff===k}" title="${esc(L(D[k].d))}">${esc(L(D[k].name))}</button>`).join('')}</div></div>`}
  <button class="nsStart" data-ns="go" ${canGo()?'':'disabled'}>${goLabel()}</button></div>`
}
const goLabel=()=>{const s=st(),D=s.mode==='sc'&&SC.def(s.sc);return D?!GT.isOpen(D)?D.tr?T('Læst','Locked'):T(`Hlið ${D.gate} er lokað`,`Gate ${D.gate} is closed`):D.mom?T('Inn í klefann','Into the dressing room'):T('Byrja áskorun','Start the challenge'):t('Start career')};
const ball=()=>`<span class="nsBall" aria-hidden="true"><i></i></span>`;

// ---------- Teikning ----------
const panel=()=>st().mode==='q'?'':st().mode==='sc'?panelSc():panelFree(),list=()=>st().mode==='q'?G.spilaListi(zone,shield):st().mode==='sc'?listSc():listFree();
let lastKey='';
G.startScreen=()=>{
 const s=st();
 if(!ls.get('vs2lang')&&!UI._langGuess){UI._langGuess=1;try{if(G.guessIs()){G.lang='is';s.country='isl'}}catch(e){}}
 document.documentElement.lang=G.lang;document.body.dataset.view='new';
 $('.layout').hidden=false;$('.top').hidden=false;$('#nav').innerHTML='';$('#continue').hidden=true;
 $('#topClub').innerHTML=`<div><span class="mut small">${t('Football manager')}</span><b>${T('Á hliðarlínunni','On the Touchline')}</b></div>`;for(const k of ['topDate','topMoney','topWindow'])$('#'+k).textContent='';
 const main=$('#main'),key=[s.mode,s.tr,s.country,s.tier].join(),y=($('#nsScr')||{}).scrollTop||0,same=key===lastKey&&!!$('#nsScr');lastKey=key;
 main.innerHTML=`<div class="nsRoot" data-mode="${s.mode}">${hero()}<div class="nsBody"><section class="nsList" id="nsList">${list()}</section><aside class="nsPanel" id="nsPanel" aria-label="${T('Það sem er valið','Your selection')}"><div class="nsSel" id="nsSel">${panel()}</div>${foot()}</aside></div><nav class="nsNed" aria-label="${T('Fleira','More')}">${auka()}${G.teljaLina?G.teljaLina():''}</nav></div>`;
 if(same&&$('#nsScr'))$('#nsScr').scrollTop=y;
 else if(innerWidth>980){const on=$('.nsScr [aria-pressed=true]'),sc=$('#nsScr');if(on&&sc){const a=on.getBoundingClientRect(),b=sc.getBoundingClientRect(),h=on.closest('.gtS');if(h&&a.bottom>b.bottom){const q=h.getBoundingClientRect().top-b.top;sc.scrollTop+=a.bottom-b.top-q<b.height?q:a.bottom-b.bottom+28}else if(a.bottom>b.bottom)sc.scrollTop+=a.bottom-b.bottom+28}}
 const dark=document.documentElement.classList.contains('dark');main.querySelectorAll('[data-act^="theme"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.act===(dark?'theme:dark':'theme:light')));
 bindName();
 const nw=GT.fresh();if(nw){UI.gateNew=nw;const b=$(`.gtB[data-ns="gate:${nw}"]`);if(b)b.classList.add('new');G.toast&&G.toast(T(`Hlið ${nw} er opið: `,`Gate ${nw} is open: `)+L(GT.list[nw-1].nm))}
 if(s.mode==='free'&&!known(s.country))load(s.country);
};
const bindName=()=>{const n=$('#nName');if(n)n.oninput=e=>{st().name=e.target.value};const y=$('#nsYear');if(y)y.onchange=e=>{const s=st();s.year=+e.target.value||0;s.tier=0;s.club=null;G.startScreen();const z=$('#nsYear');if(z)z.focus({preventScroll:true})}};
const toGate=n=>{const sc=$('#nsScr'),el=$('#gt'+n);if(!sc||!el)return;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;if(innerWidth>980)sc.scrollTo({top:el.offsetTop-sc.offsetTop-4,behavior:calm?'auto':'smooth'});else el.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})};
// aðeins valið breytist: listinn stendur kyrr
function pick(sel){
 document.querySelectorAll('.nsC,.nsRow[data-ns]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ns===sel));
 $('#nsSel').innerHTML=panel();const g=$('.nsGo');if(g){const n=$('#nName');if(n)st().name=n.value;g.outerHTML=foot();bindName()}
 if(innerWidth<=980)$('#nsPanel').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
}
let loading='';
async function load(cc){
 const yr=yrOf(),key=cc+':'+yr;if(loading===key)return;loading=key;await painted();
 if(!G.S&&st().country===cc&&yrOf()===yr&&document.querySelector('.nsRoot')){try{if(yr&&G.sagaLoad)await Promise.all(G.sagaCountries().map(c=>G.sagaLoad(c)));if(G.S||st().country!==cc||yrOf()!==yr){loading='';if(!G.S&&document.querySelector('.nsRoot'))G.startScreen();return}facts(cc,yr)}catch(e){console.error(e);loading='';fail(e);return}}
 loading='';if(!G.S&&document.querySelector('.nsRoot'))G.startScreen()
}
const fail=e=>{const w=$('#nsScr')||$('.nsLoad');if(w)w.innerHTML=`<div class="nsNone"><p><b>${T('Ekki tókst að búa til heiminn.','The world could not be built.')}</b><br>${esc(String(e&&e.message||e))}</p><button onclick="location.reload()">${T('Endurhlaða síðuna','Reload the page')}</button></div>`};

// ---------- Ferillinn hefst ----------
let busy=false;
// Q: „Spila strax“ (spila.js): {cc,n} land og nafn félags í efstu deild; þá er spólað beint að fyrsta leik
async function begin(Q){
 const s=st();if(busy||!Q&&!canGo())return;
 const D=!Q&&s.mode==='sc'?SC.def(s.sc):null;
 if(UI.held&&!(D&&D.mom)){const ok=await GT.askKeep(UI.held);if(!ok)return;UI.held=null}
 busy=true;const cc=Q?Q.cc:D?D.cc:s.country,yr=Q?0:D?D.y||0:yrOf(),q0=Q&&Q.n&&G.country(cc).tiers[0].clubs.find(c=>c[0]===Q.n);let c0=Q&&!Q.n?null:Q?{name:Q.n,short:q0[1],col:[q0[2],q0[3]]}:D?SC.clubOf(D):known(cc,yr)[s.tier].find(x=>x.id===s.club);
 const ov=document.createElement('div');ov.className='nsLoad';ov.setAttribute('role','status');document.body.append(ov);
 const say=async(k,a)=>{ov.innerHTML=`<div>${c0?`${G.crest(c0,96)}<h2>${esc(D?L(D.n):c0.name)}</h2>`:`<h2>${T('Hatturinn er á borðinu','The hat is on the table')}</h2>`}${ball()}<p>${a}</p><ol>${[1,2,3].map(i=>`<li class="${i<=k?'on':''}"></li>`).join('')}</ol></div>`;await painted()};
 try{
  ls.set('vs2mgr',s.name.trim());UI.gateNew=0;
  await say(1,D&&D.mom?T('Kveiki á flóðljósunum','Switching on the floodlights'):T('Bý til heiminn: félög, leikmenn og leikjaplan','Building the world: clubs, players and fixtures'));
  if(yr&&G.sagaLoad)await Promise.all(G.sagaCountries().map(c=>G.sagaLoad(c)));
  const W=world(cc,yr);G.S=W;
  if(Q&&!Q.n){const x=G.spilaHattur(W.clubs.filter(c=>c.country===cc&&c.tier===0),G.clubStrength);Q.n=x.name;c0=x;if(G.telja)G.telja('hattur')}
  const club=Q?W.clubs.find(c=>c.country===cc&&c.tier===0&&c.name===Q.n):D?W.clubs.find(c=>c.country===cc&&c.name===D.club):W.clubs[s.club];if(!club)throw new Error(D?D.club:'club');
  if(D&&D.mom){W.manager.name=s.name.trim()||t('Manager');W.manager.club=club.id;await say(2,T('Leita að lyklinum að klefanum','Looking for the dressing room key'));
   G.MOM.begin(D,club);UI.preview=null;UI.newState={sc:D.id,name:s.name};UI.msg=null;G.MOM.open(D);window.scrollTo(0,0);ov.remove();busy=false;if(G.telja)G.telja('career');return}
  // byrjað í miðju tímabili: heimurinn spólar áfram áður en þú tekur við
  let ff=null;if(D&&D.ff){await say(2,T('Spóla fram í miðja dramatíkina','Fast-forwarding to the drama'));G.seedRng((Math.random()*2**31|0)||1);ff=await G.GATES.forward(D,club,async()=>{await painted()})}
  W.manager.name=s.name.trim()||t('Manager');W.user=club.id;W.manager.club=club.id;W.manager.joined=W.day;if(G.markJoin)G.markJoin(club);W.manager.rep=G.clamp(Math.round(club.rep*.55),8,60);
  W.inbox=[];if(D)SC.start(D.id);if(ff&&ff.opp!=null)W.scen.opp=ff.opp;if(D&&(D.ff||D.mx)&&D.id!=='q_kr'&&W.fw)W.fw.off=1;if(!D&&G.bestFormation){club.formation=G.bestFormation(club,true);club.roles=null}G.autoLineup(club);G.boardSetup(club);
  if(G.startDifficulty)G.startDifficulty(s.diff);
  G.inbox({type:'welcome',title:t('Welcome to {club}',{club:club.name}),body:t('The board expects: {target}. Your transfer budget is {tb} and your wage budget is {wb} per week.',{target:t(club.target),tb:G.money(club.tbud),wb:G.money(club.wbud)})+'\n\n'+t('Use the Continue button at the top to move forward in time. It stops when something needs your attention.')});
  const w=G.windowAt(club.country,W.day);if(w)G.inbox({type:'window',title:t('The transfer window is open'),body:t('You can buy and sell players until {date}.',{date:G.fmtDate(w.cl,{day:'numeric',month:'long'})})});
  if(D)SC.letter();
  await say(2,Q&&Q.hat?T(`Upp úr hattinum kom ${club.name}`,`Out of the hat: ${club.name}`):T('Dreg í bikarkeppnirnar','Drawing the cup ties'));
  if(!W.cups&&G.cupsInit)G.cupsInit();
  if(Q){await say(3,T('Kalla liðin inn á völlinn','Calling the teams out'));await G.spilaByrja(club,painted)}
  else await say(3,T('Vista og opna skrifstofuna','Saving and unlocking the office'));
  UI.preview=null;UI.newState=null;UI.view='home';UI.msg=null;$('#continue').hidden=false;window.scrollTo(0,0);G.save();
  // beint á völlinn: sami takki og spilarinn ýtir annars á fyrir leik
  if(Q&&G.todayUserFixture()){UI.view='prematch';G.render();const b=document.querySelector('[data-act="mwatch"]');if(b)b.click();G.toast&&G.toast(T('Þú ert við stjórnvölinn. Skiptingar, hugarfar og köll eru undir vellinum.','You are in charge. Substitutions, mentality and shouts are below the pitch.'))}
  else G.render();
  if(G.toMsg)window.scrollTo(0,0);if(G.telja){G.telja('career');if(Q)G.telja('strax')}
 }catch(e){console.error(e);G.S=null;UI.preview=null;ov.innerHTML='';fail(e);busy=false;setTimeout(()=>ov.remove(),0);G.startScreen();G.toast&&G.toast(T('Ekki tókst að hefja ferilinn. Reyndu aftur.','The career could not be started. Try again.'));return}
 ov.remove();busy=false
}
G.startCareer=begin;

document.addEventListener('click',e=>{
 const el=e.target.closest('[data-ns]');if(!el||G.S&&!busy||busy)return;const [k,v]=el.dataset.ns.split(':'),s=st();
 if(k==='go'){begin();return}
 if(k==='spila'){if(v==='?'){begin({cc:is()?'isl':'eng',n:'',hat:1});return}const i=v.indexOf('|');begin({cc:v.slice(0,i),n:v.slice(i+1)});return}
 if(k==='cab'){GT.cabinet();return}
 if(k==='back'){GT.release();return}
 if(k==='gate'){toGate(+v);return}
 if(k==='sc'){s.sc=v;pick(el.dataset.ns);return}
 if(k==='club'){s.club=+v;pick(el.dataset.ns);return}
 if(k==='diff'){s.diff=v;el.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===el));$('#nsDd').innerHTML=mood(v);return}
 if(k==='lang'){G.lang=v;ls.set('vs2lang',v);if(G.setLang)G.setLang(v)}
 else if(k==='mode')s.mode=v;
 else if(k==='tr'){if(s.tr!==v){s.tr=v;s.sc=nextTr(v)}}
 else if(k==='cc'){if(s.country!==v){s.country=v;s.tier=0;s.club=null}}
 else if(k==='tier'){s.tier=+v;s.club=null}
 else return;
 G.startScreen();const b=document.querySelector(`[data-ns="${el.dataset.ns}"]`);if(b)b.focus({preventScroll:true})
});
// tvísmellur á félag eða áskorun hefur ferilinn ekki óvart: aðeins takkinn gerir það. Enter í nafnareitnum hefur hann.
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='nName'&&!G.S){e.preventDefault();begin()}});

const css=document.createElement('style');css.id='nscss';css.textContent=`
body:has(.nsRoot) .top{display:none}.layout:has(.nsRoot){display:block;min-height:100dvh}main:has(>.nsRoot){padding:0!important;max-width:none!important}
.nsRoot{--g1:#0e4128;--g2:#104a2e;--chk:#f3f7f1;height:100dvh;display:grid;grid-template-rows:auto minmax(0,1fr);background:var(--bg)}
:root:not(.dark) .nsRoot{--g1:#2a7a47;--g2:#2f844e}
.nsRoot button{border-radius:8px}
.nsTop{position:relative;color:var(--chk);background:repeating-linear-gradient(90deg,var(--g1) 0 110px,var(--g2) 110px 220px);padding:18px max(24px,calc((100vw - 1760px)/2)) 0}
.nsTop:after{content:"";position:absolute;left:0;right:0;bottom:-3px;height:6px;background:var(--chk);z-index:2}
.nsBar{display:flex;align-items:flex-start;gap:16px;justify-content:space-between}
.nsRoot h1{font-size:clamp(46px,5.4vw,86px);font-weight:900;line-height:1;letter-spacing:0;color:var(--chk)}
.nsTools{display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
.nsTools>button,.nsTog{background:#0003;color:var(--chk)}.nsTools>button:hover{background:#0005}.nsTog{display:flex;border-radius:8px;padding:3px}.nsTog button{background:transparent;color:var(--chk);min-height:32px;padding:4px 12px;border-radius:6px;font-size:14px}.nsTog button[aria-pressed=true]{background:var(--chk);color:#123}
.nsTools button:focus-visible,.nsWays button:focus-visible{outline-color:#fff}
.nsLow{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:24px;align-items:end;margin-top:10px}
.nsLow>p{margin:0 0 20px;font-size:18px;font-weight:500}
.nsWays{display:flex;gap:14px}
.nsWays button{border:2px dashed #f3f7f1aa;border-bottom:0;border-radius:0!important;background:transparent;color:var(--chk);min-width:264px;padding:10px 18px 14px;text-align:left;display:flex;flex-direction:column;gap:1px}
.nsWays b{font:900 28px/1.05 var(--disp)}.nsWays span{font-size:14px;font-weight:500;opacity:.9}
.nsWays button:hover{background:#ffffff1a;filter:none}.nsWays button[aria-pressed=true]{background:var(--chk);border:2px solid var(--chk);border-bottom:0;color:#0f2a1d}.nsWays button[aria-pressed=true] span{opacity:1}
.nsRoot .nsShelf{justify-self:end;display:flex;gap:14px;align-items:center;margin:0 0 10px;background:#0003;color:inherit;padding:7px 14px;min-height:0;text-align:left}.nsRoot .nsShelf:hover{background:#0005}.nsShelf>span{display:flex;align-items:center;gap:6px;font-size:13.5px;line-height:1.3}.nsShelf b{font:900 26px/1 var(--disp)}
.nsBody{display:grid;grid-template-columns:minmax(0,1fr) clamp(360px,27vw,440px);gap:22px;min-height:0;width:100%;max-width:1808px;margin:0 auto;padding:0 0 0 24px}
.nsList{display:flex;flex-direction:column;min-height:0;padding-top:18px}
.nsFil{display:flex;flex-wrap:wrap;gap:8px 20px;padding-bottom:12px}
.nsYr{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;width:100%}.nsYr label{font-size:13px;color:var(--mut);font-weight:600}.nsYr select{min-height:34px;padding:4px 10px;font-size:14.5px;min-width:150px}
.nsSeg{display:flex;flex-wrap:wrap;gap:4px}.nsSeg button{min-height:34px;padding:5px 12px;background:transparent;color:var(--mut);font-size:14.5px}.nsSeg button:hover{background:var(--soft);color:var(--tx)}.nsSeg button[aria-pressed=true]{background:var(--tx);color:var(--bg)}.nsSeg .ct{font-weight:500;opacity:.75;font-variant-numeric:tabular-nums}
.nsScr{flex:1;min-height:0;overflow:auto;margin:0 -6px;padding:4px 6px 28px;scrollbar-gutter:stable}
.nsGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(258px,1fr));gap:14px}
.nsC{padding:0;background:var(--panel);display:flex;flex-direction:column;text-align:left;font-weight:400;overflow:hidden;border-radius:10px!important;box-shadow:0 0 0 1px var(--line);filter:none!important}
.nsC:hover{box-shadow:0 0 0 2px var(--mut)}.nsC[aria-pressed=true]{box-shadow:0 0 0 4px var(--chalk)}.nsC:focus-visible{outline-offset:4px}
.nsZ{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;min-height:74px;background:linear-gradient(102deg,var(--a) 0 54%,var(--b) 54.3%)}
.nsC .nsZ{box-shadow:inset 0 -1px 0 #0002}
.nsT{padding:12px 14px 8px;display:flex;flex-direction:column;gap:3px;flex:1}.nsT>b{font:800 25px/1.04 var(--disp)}
.nsW{font-weight:600;font-size:14.5px;display:flex;flex-wrap:wrap;gap:0 8px}.nsW span{font-weight:400;color:var(--mut)}
.nsG{font-size:14.5px;line-height:1.35;color:var(--tx);margin-top:4px}
.nsF{display:flex;align-items:center;gap:8px;padding:0 14px 12px;font-size:13px;color:var(--mut);min-height:32px}.nsF>span:nth-child(3){margin-left:auto}
.nsH{display:inline-flex;gap:3px}.nsH i{width:5px;height:13px;border-radius:1px;background:var(--line);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mut) 45%,transparent)}
.nsH[data-h="1"] i:nth-child(-n+1),.nsH[data-h="2"] i:nth-child(-n+2),.nsH[data-h="3"] i:nth-child(-n+3),.nsH[data-h="4"] i{background:var(--tx);box-shadow:none}
.nsPanel{background:var(--panel);display:flex;flex-direction:column;min-height:0;box-shadow:0 0 0 1px var(--line)}
.nsSel{flex:1;min-height:0;display:flex;flex-direction:column}
.nsPanel .nsZ{min-height:112px;padding:14px 20px;flex:none}
.nsPB{flex:1;min-height:0;overflow:auto;padding:12px 20px 18px;background:linear-gradient(transparent,var(--panel) 60%) 0 100%/100% 44px no-repeat local,linear-gradient(transparent,#00000059) 0 100%/100% 10px no-repeat scroll}.nsPB:focus-visible{outline:2px solid var(--acc);outline-offset:-2px}
.nsPB h2{font-size:33px;font-weight:900}.nsPB h3{font-size:19px;margin:16px 0 5px}.nsPB p{margin:8px 0 0}.nsPB h3+p{margin-top:0}
.nsCap{text-align:right;font-size:13px;color:var(--mut);margin:-4px 0 6px}
.nsGoal{font-weight:600}
.nsRule{background:var(--ambs);border-left:4px solid var(--amb);padding:9px 12px;margin-top:12px;font-size:14.5px}
.nsMs{list-style:none;margin:0;padding:2px 0 0;border-left:3px solid var(--chalk)}.nsMs li{position:relative;padding:3px 0 3px 20px}.nsMs li:before{content:"";position:absolute;left:0;top:13px;width:12px;height:3px;background:var(--chalk)}
.nsMed{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}.nsMed li{display:flex;gap:10px;align-items:center;font-size:14.5px}.nsMed em{margin-left:auto;font-style:normal;font-weight:700;font-size:13px;color:var(--acct)}
.nsFacts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 16px;margin:12px 0 0}.nsFacts dt{font-size:13px;color:var(--mut)}.nsFacts dd{margin:0;font:800 27px/1.05 var(--disp);font-variant-numeric:tabular-nums}
.nsTop3 td{padding:6px 6px 6px 0}.nsTop3 td.n:last-child{padding-right:0}
.nsGo{flex:none;border-top:1px solid var(--line);padding:12px 20px 16px;display:grid;gap:8px;background:var(--panel)}
.nsName{display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center;font-size:14px;font-weight:600}.nsName input{width:100%}
.nsDif{display:flex;flex-direction:column;gap:4px;font-size:14px;font-weight:600}.nsDt{display:flex;gap:10px;justify-content:space-between}.nsDt .mut{font-weight:400;font-size:13.5px}.nsDif .nsSeg{display:grid;grid-template-columns:repeat(3,1fr);background:var(--soft);border-radius:8px;padding:3px;gap:0}.nsDif .nsSeg button{min-height:32px;padding:4px 6px}
.nsRoot .nsStart{background:var(--acc);color:#fff;font:900 28px/1 var(--disp);min-height:58px;border-radius:10px;margin-top:2px}:root.dark .nsRoot .nsStart{color:#06281a}.nsRoot .nsStart:disabled,:root.dark .nsRoot .nsStart:disabled{background:var(--soft);color:var(--mut);opacity:1}
.nsRows{display:flex;flex-direction:column}
.nsRow{display:grid;grid-template-columns:minmax(200px,1.5fr) minmax(110px,1fr) 108px minmax(150px,1.1fr);gap:16px;align-items:center;text-align:left;padding:7px 14px;background:transparent;font-weight:400;border-bottom:1px solid var(--line);border-radius:0!important;min-height:48px;filter:none!important}
.nsRow.nsHd{min-height:0;padding:4px 14px 6px;font-size:13px;font-weight:600;color:var(--mut);position:sticky;top:-4px;background:var(--bg);z-index:1}.nsRow.nsHd span:nth-child(3){text-align:right}
button.nsRow:hover{background:var(--soft)}button.nsRow[aria-pressed=true]{background:var(--panel);box-shadow:inset 6px 0 0 var(--chalk),0 0 0 1px var(--line)}
.nsRow .nm{display:flex;gap:12px;align-items:center;min-width:0}.nsRow .nm b{font-size:16.5px;font-weight:600}.nsRow .sr2{display:grid;grid-template-columns:30px 1fr;gap:8px;align-items:center;font-variant-numeric:tabular-nums}.nsRow .sr2 b{font:800 21px/1 var(--disp)}
.nsRow .sr2 i{height:6px;background:linear-gradient(90deg,var(--acc) var(--v),var(--line) var(--v));border-radius:2px}.nsRow .mo{text-align:right;font-variant-numeric:tabular-nums;font-weight:600}.nsRow .tg{color:var(--mut);font-size:14.5px}
.nsNone,.nsWait{padding:48px 20px;display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center}.nsWait p,.nsNone p{margin:0;max-width:44ch}
.nsEmpty{flex:1;padding:26px 24px;display:flex;flex-direction:column;gap:12px;justify-content:center;overflow:auto}.nsEmpty h2{font-size:33px;font-weight:900}.nsEmpty p{margin:0}
.nsBench{display:flex;gap:8px;align-items:flex-end;border-bottom:5px solid var(--chalk);padding:0 8px;margin-bottom:8px;height:64px}.nsBench i{flex:1;height:44px;border-radius:9px 9px 0 0;background:var(--soft);box-shadow:inset 0 0 0 2px var(--line)}
.nsBall{display:block;width:min(340px,70vw);height:26px;border-bottom:4px solid currentColor;overflow:hidden}.nsBall i{display:block;width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 50% 50%,#1c2622 0 28%,transparent 30%),conic-gradient(#fff 0 12%,#1c2622 0 20%,#fff 0 45%,#1c2622 0 53%,#fff 0 78%,#1c2622 0 86%,#fff 0);box-shadow:0 0 0 1px #1c2622;animation:nsRoll 2.6s linear infinite}
@keyframes nsRoll{from{transform:translateX(-24px) rotate(0)}to{transform:translateX(min(344px,72vw)) rotate(1800deg)}}
.nsLoad{position:fixed;inset:0;z-index:80;display:grid;place-items:center;color:#f3f7f1;background:repeating-linear-gradient(90deg,#0e4128 0 110px,#104a2e 110px 220px)}
.nsLoad>div{display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center;padding:20px}.nsLoad h2{font-size:46px;font-weight:900}.nsLoad p{margin:0;font-size:17px;min-height:26px}
.nsLoad ol{list-style:none;display:flex;gap:8px;margin:0;padding:0}.nsLoad li{width:46px;height:6px;border-radius:2px;background:#ffffff33}.nsLoad li.on{background:#f3f7f1}
.nsSay{align-self:center;padding-bottom:10px}.nsSay p{margin:0}.nsRoot .nsTel{font-size:12.5px;opacity:.85;margin-top:3px;max-width:44ch}.nsRoot .nsTel button{background:none;border:0;padding:0 2px;min-height:24px;font:inherit;text-decoration:underline;color:inherit}
.nsHeld{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.nsRoot .nsHeld button{background:var(--chk);color:#0f2a1d}
.trBar{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:3px 3px 14px}
.nsRoot .trB{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:11px 16px 12px;border-radius:10px;font-weight:400;color:#f3f7f1;filter:none!important;overflow:hidden}.trB b{font:900 25px/1.02 var(--disp)}.trB small{font-size:13.5px;line-height:1.25;opacity:.92}
.trB[aria-pressed=true]{box-shadow:0 0 0 3px var(--bg),0 0 0 6px var(--chalk)}.trB[aria-pressed=false]:hover{box-shadow:0 0 0 2px var(--mut)}
.nsRoot .tr_gate{background:repeating-linear-gradient(90deg,#0f4a2f 0 44px,#125a38 44px 88px)}
.nsRoot .tr_saga{background:radial-gradient(circle at 3px 3px,#26302b 1.7px,transparent 2px) 0 0/8px 8px,#0b0f0d}.tr_saga b,.tr_saga small{background:#0b0f0d;box-shadow:0 0 0 4px #0b0f0d}.tr_saga small{color:#6cf0a0;opacity:1;font-variant-numeric:tabular-nums}
.nsRoot .tr_low{background:radial-gradient(circle at 4px 5px,#b9785599 1.1px,transparent 1.5px) 0 0/13px 11px,radial-gradient(circle at 9px 2px,#4a251699 1.2px,transparent 1.6px) 0 0/17px 15px,#7d4229}
.trH p{max-width:72ch}.trH .trO{color:var(--tx);margin-top:6px}
.gtBar{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;padding-bottom:12px}
.nsRoot .gtB{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 10px;align-items:center;text-align:left;background:var(--panel);color:var(--tx);padding:7px 10px 8px;min-height:58px;border-radius:9px 9px 3px 3px;box-shadow:0 0 0 1px var(--line);overflow:hidden;font-weight:400}
.gtB>b{font:900 40px/1 var(--disp);font-variant-numeric:tabular-nums}.gtB span{min-width:0;display:flex;flex-direction:column;line-height:1.2}.gtB strong{font-size:14.5px;font-weight:700;overflow-wrap:anywhere}.gtB small{font-size:12.5px;color:var(--mut)}
.gtB:hover{box-shadow:0 0 0 2px var(--mut)}.gtB.all>b{color:#d9a92a}.gtB.new{box-shadow:0 0 0 3px var(--acc)}
.gtB.lk{color:var(--mut);background:repeating-linear-gradient(90deg,color-mix(in srgb,var(--line) 70%,transparent) 0 3px,transparent 3px 12px),var(--bg)}
.gtB.lk>b,.gtB.lk span{background:var(--bg);box-shadow:0 0 0 4px var(--bg);border-radius:2px}
.gtS{padding:2px 0 26px}.gtS+.gtS{border-top:3px solid var(--line);padding-top:16px}
.gtH{display:flex;gap:14px;align-items:center;margin-bottom:12px}.gtH>div:nth-child(2){flex:1;min-width:0}.gtH h2{font-size:27px;font-weight:900;line-height:1.05}.gtH p{margin:2px 0 0;color:var(--mut);font-size:14.5px;max-width:70ch}
.gtN{font:900 58px/.9 var(--disp);min-width:34px;text-align:center;font-variant-numeric:tabular-nums}
.gtS.lk .gtN,.gtS.shut .gtN,.gtS.shut h2{color:var(--mut)}
.gtS.shut{border-top:0;margin-bottom:10px;padding:14px 16px;border-radius:6px;background:repeating-linear-gradient(0deg,color-mix(in srgb,var(--line) 75%,transparent) 0 2px,transparent 2px 11px),var(--panel)}.gtS.shut .gtH{margin:0}.gtS.shut .gtH>*{background:var(--panel);box-shadow:0 0 0 5px var(--panel)}
.nsC.lk .nsZ{filter:grayscale(1) brightness(.72)}.nsC.lk .nsT,.nsC.lk .nsF{opacity:.72}.nsRoot .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.nsLock{background:var(--soft);border-left:4px solid var(--mut);padding:10px 12px;margin:10px 0 2px;display:flex;flex-direction:column;gap:8px}.nsCup{display:flex;gap:8px;align-items:center;font-weight:600}
@media (prefers-reduced-motion:reduce){.nsBall i{animation:none;transform:translateX(150px)}}
@media (max-width:1180px) and (min-width:981px){.nsWays button{min-width:214px;padding-inline:14px}.nsRow{grid-template-columns:minmax(170px,1.5fr) minmax(90px,.8fr) 92px minmax(120px,1fr);gap:10px}}
@media (min-width:1830px){.nsBody{padding-right:24px}}
@media (min-width:981px) and (max-height:800px){.nsRoot h1{font-size:54px}.nsLow{margin-top:2px}.nsWays button{padding:7px 16px 11px}.nsPanel .nsZ{min-height:92px;padding-block:8px}.nsPanel .nsZ .crest{width:60px;height:60px}.nsPanel .led.big svg{width:84px}.nsGo{padding:9px 20px 12px;gap:6px}.nsRoot .nsStart{min-height:50px}}
@media (max-width:1280px) and (min-width:981px){.gtB>b{font-size:30px!important}.nsRoot .gtB{padding:6px 7px;gap:0 7px}.gtB strong{font-size:13px}.gtB small{font-size:11.5px}}
@media (max-width:980px){
 .trBar{gap:8px;padding:3px 3px 12px}.nsRoot .trB{padding:9px 9px 10px}.trB b{font-size:17px}.trB small{font-size:12.5px}
 .gtBar{display:flex;overflow-x:auto;scrollbar-width:none}.nsRoot .gtB{flex:none;width:172px}.gtH{flex-wrap:wrap}
 .nsRoot{height:auto;display:block}.nsTop{padding:12px 16px 0}.nsBar{flex-direction:column;gap:8px}.nsTools{justify-content:flex-start;gap:6px}.nsTools>button{padding:6px 10px;font-size:14px}
 .nsLow{grid-template-columns:minmax(0,1fr);gap:10px}.nsLow>p{margin:0;font-size:16px}.nsShelf{justify-self:start;order:-1;margin:0}.nsShelf.tom{display:none}.nsWays{gap:8px}.nsWays button{flex:1;min-width:0;padding:9px 10px 12px}.nsWays b{font-size:22px}.nsWays span{font-size:13px}
 .nsBody{display:flex;flex-direction:column;padding:0;gap:0}.nsList{padding:12px 16px 0}.nsFil .nsSeg{flex-wrap:nowrap;overflow-x:auto;width:100%;scrollbar-width:none}.nsFil .nsSeg button{white-space:nowrap;flex:none}
 .nsScr{overflow:visible;padding-bottom:16px}.nsGrid{grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr))}
 .nsPanel{box-shadow:0 -1px 0 var(--line)}.nsPB{overflow:visible}.nsGo{position:sticky;bottom:0;z-index:5;padding:10px 16px calc(10px + env(safe-area-inset-bottom))}
 .nsRow{grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;padding:9px 6px}.nsRow.nsHd{display:none}.nsRow .sr2{grid-template-columns:auto;justify-self:end}.nsRow .sr2 i{display:none}.nsRow .mo{order:4}.nsRow .tg{order:3;padding-left:40px}.nsEmpty{padding:20px 16px}
}
@media (min-width:981px) and (max-width:1240px){.nsRoot h1{font-size:44px;white-space:nowrap}.nsTools>button{padding-inline:11px;font-size:14px}.nsTools{gap:6px}.nsShelf.tom,.nsWays span{display:none}.nsWays button{padding-block:10px 13px}.nsRoot .nsShelf{padding:4px 10px;gap:9px}.nsShelf b{font-size:21px}}
@media (max-width:379px){.trB b{font-size:15.5px!important}.nsTools>button{padding:6px 8px!important;font-size:13.5px!important}.nsTools{gap:5px!important}}
@media (max-width:600px){.nsWays span{display:none}.nsWays b{font-size:21px;line-height:1}.nsWays button{padding:9px 10px 11px;justify-content:flex-end}}
@media (max-width:1500px) and (min-width:981px){.nsWays{gap:10px}.nsWays button{min-width:0;padding-inline:14px}}
/* mynd úr leiknum efst: nýir gestir sjá strax hvað þetta er */
.nsNm p{margin:4px 0 0;font-size:17px;line-height:1.35;font-weight:500;max-width:52ch;text-shadow:0 1px 8px #0a2418}.nsNed{display:none}
.nsRoot .nsTop{background:linear-gradient(90deg,#0b2a1b calc(100% - 760px),#0b2a1b66 calc(100% - 560px),#0b2a1b00 calc(100% - 420px)),url(hq/vollur.webp) 100% 50%/auto 112% no-repeat #0b2a1b}
.nsRoot .nsTools>button,.nsRoot .nsTog{background:#0b2a1bcc}.nsRoot .nsTools>button:hover{background:#123f29}
@media (min-width:981px){.nsRoot .nsWays button[aria-pressed=false]{background:#0b2a1be8}.nsRoot .nsWays button[aria-pressed=false]:hover{background:#123f29}.nsRoot .nsShelf{background:#0b2a1bd9}.nsTop{padding-top:22px}.nsLow{margin-top:16px}.nsSay .nsJ{display:none}}
@media (max-width:980px){
 .nsRoot .nsTop{padding:196px 16px 0;background:linear-gradient(180deg,#0b2a1b00 150px,#0b2a1bb3 206px,#0b2a1b 250px),url(hq/vollur-s.webp) 50% 0/auto 256px no-repeat #0b2a1b}
 .nsTools{position:absolute;top:10px;right:12px;left:12px;justify-content:flex-end}.nsTop .nsTools>button{display:none}.nsRoot h1{font-size:clamp(44px,13.4vw,64px)}.nsNm p{font-size:16px}
 .nsSay .nsJ,.nsSay .nsTel{display:none}.nsSay:not(:has(.nsHeld)){display:none}.nsRoot .nsTop:has(.nsApp){padding-top:120px}.nsRoot .nsQh p{display:none}.nsQh{margin-bottom:0!important}
 .nsNed{display:flex;flex-wrap:wrap;gap:8px;padding:18px 16px calc(22px + env(safe-area-inset-bottom));border-top:1px solid var(--line);background:var(--bg)}.nsNed .nsTel{flex-basis:100%;max-width:none!important;font-size:13px!important;margin:6px 0 0!important;color:var(--mut)}
}
@media (min-width:601px) and (max-width:980px){.nsRoot .nsTop{padding-top:206px;background:linear-gradient(180deg,#0b2a1b00 150px,#0b2a1bb3 226px,#0b2a1b 270px),url(hq/vollur.webp) 40% 0/auto 272px no-repeat #0b2a1b}}
`;document.head.append(css);
})(globalThis.G=globalThis.G||{});
