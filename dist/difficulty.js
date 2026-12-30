// difficulty.js — Erfiðleikastig: „pínu erfiður en ekki of“.
// Stjórnarformaðurinn spyr í fyrstu skilaboðum ferilsins hversu mikla pressu þú þolir (Rólegt / Venjulegt / Heitt sæti).
// Venjulegt = nákvæmlega sama hegðun og áður. Hin stigin breyta AÐEINS stjórn og fé:
//  1) Þolinmæði stjórnar (hversu hratt traust fellur og hvenær þú ert rekinn)
//  2) Hversu mikið af sjóði félagsins stjórnin losar til leikmannakaupa (sjóðurinn sjálfur breytist ekki)
//  3) Rólegt: einn „síðasti séns“ á tímabili í stað brottreksturs
// Stigið snertir aldrei leikvélina: úrslit, líkur og andstæðingar eru eins á öllum stigum (sjá G.Match, óbreytt hér).
// Hægt er að skipta um stig í Stillingum. Gamlar vistanir eru á Venjulegu og fá enga spurningu.
(function(G){
'use strict';
if(!G)return;
const S=()=>G.S,is=()=>G.lang==='is',L=o=>o?(is()?G.pair(o.is,o.en):G.pair(o.en,o.is)):'';
const esc=s=>G.esc?G.esc(s):String(s);
const me=()=>{const s=S();return s&&s.user>=0?s.clubs[s.user]:null};
const on=()=>{const s=S();return !!(s&&!s.net&&s.user>=0&&me())};

const LEVELS={
 easy:{name:{is:'Rólegt',en:'Relaxed'},
  d:{is:'Þolinmóð stjórn, aðeins meira kaupfé og einn síðasti séns á tímabili. Fyrir þá sem vilja hlæja meira en svitna.',en:'A patient board, a bit more transfer money and one last chance per season. For people who want to laugh more than sweat.'},
  loss:.7,gain:1.1,money:1.25},
 normal:{name:{is:'Venjulegt',en:'Normal'},
  d:{is:'Eins og leikurinn er hannaður: stjórnin er sanngjörn en man eftir töpum.',en:'The game as designed: the board is fair but remembers defeats.'},
  loss:1,gain:1,money:1},
 hard:{name:{is:'Heitt sæti',en:'Hot seat'},
  d:{is:'Óþolinmóð stjórn sem telur töpin upphátt og heldur fastar um budduna.',en:'An impatient board that counts defeats out loud and keeps a tighter grip on the purse.'},
  loss:1.3,gain:.9,money:.8}
};
G.DIFF=LEVELS;
G.diff=()=>{const s=S();return s&&LEVELS[s.diff]?s.diff:'normal'};
const lv=()=>LEVELS[G.diff()];

Object.assign(G.dict=G.dict||{},{'Difficulty':'Erfiðleikastig'});

// ---------- Fyrsta spurningin ----------
// aðeins ferlar sem hefjast með þessari útgáfu fá spurninguna (merkið difNew); gamlar vistanir hafa það ekki
const baseNew=G.newGame;
if(baseNew)G.newGame=o=>{const s=baseNew(o);if(s){s.difNew=1;if(!(o&&o.preview))G.save&&G.save()}return s};
function ask(){
 const s=S();if(!on()||!s.difNew||s.difAsked)return;
 s.difAsked=true;
 const c=me(),fm=G.OFFICE_PEOPLE&&G.OFFICE_PEOPLE.for,boss=fm?fm.n+((is()?G.pair(' stjórnarformaður',', the chairman,'):G.pair(', the chairman,',' stjórnarformaður'))):(is()?G.pair('Stjórnarformaðurinn','The chairman'):G.pair('The chairman','Stjórnarformaðurinn'));
 G.inbox({type:'board',action:'ev',dif:1,important:true,
  who:'for',title:(is()?G.pair('Formaðurinn: hversu heitt á sætið að vera?','The chairman: how hot should the seat be?'):G.pair('The chairman: how hot should the seat be?','Formaðurinn: hversu heitt á sætið að vera?')),
  body:(is()?G.pair(`${boss} hallar sér aftur í leðurstólnum sem ${c.name} keypti á uppboði.\n„Áður en við byrjum: ég þarf að vita hvers konar stjóra ég réð. Þann sem vill frið og ró, þann venjulega, eða þann sem nærist á pressu?“\n\nEf þú svarar ekki er það Venjulegt. Þú getur breytt þessu síðar í Stillingum. Leikirnir sjálfir eru eins á öllum stigum.`,`${boss} leans back in the leather chair ${c.name} bought at an auction.\n"Before we start: I need to know what kind of manager I hired. The one who wants peace and quiet, the normal one, or the one who feeds on pressure?"\n\nNo answer means Normal. You can change this later in Settings. The matches themselves are the same on every level.`):G.pair(`${boss} leans back in the leather chair ${c.name} bought at an auction.\n"Before we start: I need to know what kind of manager I hired. The one who wants peace and quiet, the normal one, or the one who feeds on pressure?"\n\nNo answer means Normal. You can change this later in Settings. The matches themselves are the same on every level.`,`${boss} hallar sér aftur í leðurstólnum sem ${c.name} keypti á uppboði.\n„Áður en við byrjum: ég þarf að vita hvers konar stjóra ég réð. Þann sem vill frið og ró, þann venjulega, eða þann sem nærist á pressu?“\n\nEf þú svarar ekki er það Venjulegt. Þú getur breytt þessu síðar í Stillingum. Leikirnir sjálfir eru eins á öllum stigum.`))});
 return true
}
// kaupfé: setBudgets reiknar grunninn upp á nýtt í hverjum mánuði, svo stuðullinn safnast ekki upp. Aldrei meira en 90% af sjóðnum.
function money(c,was){const s=S(),m=lv().money;s.difMul=m;if(m===was||!(c.tbud>0))return;
 const t=Math.round(c.tbud*m/was/1e3)*1e3;c.tbud=Math.max(0,m>was?Math.max(c.tbud,Math.min(t,Math.round(c.bal*.9/1e3)*1e3)):t)}
const baseBud=G.applyUserBudget;
G.applyUserBudget=c=>{if(baseBud)baseBud(c);const s=S();if(on()&&c&&c.id===s.user&&(G.diff()!=='normal'||s.difMul))money(c,1)};
function choose(k,first){
 const s=S(),c=me();if(!s||!LEVELS[k])return '';
 const prev=G.diff();s.diff=k;
 // svarið í byrjun ferils gildir strax um kaupféð; annars tekur það gildi í næsta mánaðarlega endurmati stjórnarinnar
 if(first&&c&&s.day-s.manager.joined<=14)money(c,s.difMul||1);
 const r={easy:{is:'„Frábært. Ég panta púða í stjórastólinn.“',en:'"Great. I will order a cushion for the dugout."'},
  normal:{is:'„Gott. Hvorki of heitt né of kalt. Eins og kaffið á skrifstofunni.“',en:'"Good. Not too hot, not too cold. Like the office coffee."'},
  hard:{is:'„Hressandi. Ég er þegar búinn að skrifa uppsagnarbréfið, svona til öryggis.“',en:'"Refreshing. I have already drafted your dismissal letter, just in case."'}}[k];
 return (first?'':((is()?G.pair(`Erfiðleikastig: ${L(LEVELS[prev].name)} → ${L(LEVELS[k].name)}. `,`Difficulty: ${L(LEVELS[prev].name)} → ${L(LEVELS[k].name)}. `):G.pair(`Difficulty: ${L(LEVELS[prev].name)} → ${L(LEVELS[k].name)}. `,`Erfiðleikastig: ${L(LEVELS[prev].name)} → ${L(LEVELS[k].name)}. `))))+L(r)
}
G.setDifficulty=k=>choose(k,false);
// valið á byrjunarskjánum (start.js): formaðurinn spyr þá ekki aftur
G.startDifficulty=k=>{const s=S();if(!s||!LEVELS[k])return;s.difAsked=true;choose(k,true)};

// takkar í pósthólfinu: msgView í ui.js kallar evMsgAct fyrir action 'ev', svo spurningin fær action 'ev' og merkið dif
// (events.js og features2.js snerta hana ekki því við grípum hana fyrst)
const baseAct=G.evMsgAct;
G.evMsgAct=m=>{
 if(!m||!m.dif)return baseAct?baseAct(m):'';
 if(m.evDone)return `<div class="banner ok" style="margin-top:8px"><b>${G.t('Your decision')}:</b> ${esc(m.evRes||'')}</div>`;
 return `<div style="display:flex;flex-direction:column;gap:6px;margin-top:10px">${Object.keys(LEVELS).map(k=>`<button data-act="difc:${m.id}:${k}" class="${k==='normal'?'pri':''}" style="text-align:left;white-space:normal"><b>${esc(L(LEVELS[k].name))}</b> <span class="small">· ${esc(L(LEVELS[k].d))}</span></button>`).join('')}</div>`
};

// ---------- Stjórnin ----------
const baseReview=G.boardReview;
if(baseReview)G.boardReview=(afterMatch,result)=>{
 const c=me(),before=c?c.conf:null,warned=!!(c&&c.warned);
 baseReview(afterMatch,result);
 const s=S(),c2=me();if(!c2||c2!==c||before==null||G.diff()==='normal')return;
 const d=c2.conf-before,L2=lv();
 if(d<0)c2.conf=G.clamp(before+d*L2.loss,0,100);else if(d>0)c2.conf=G.clamp(before+d*L2.gain,0,100);
 // heitt sæti: stjórnin rekur fyrr, en aldrei án þess að hafa varað þig við í fyrra mati, né fyrr en eftir 40% tímabils og 4 mánuði í starfi
 if(!afterMatch&&G.diff()==='hard'){
  const lg=G.leagueOf(c2),row=lg&&lg.table[c2.id];if(!row)return;
  const games=(lg.clubs.length-1)*2,inCharge=s.day-s.manager.joined;
  if(warned&&c2.conf<16&&row.p>=Math.ceil(games*.4)&&inCharge>120)G.sack();
 }
 // heitt sæti varar við um leið og traustið fer undir 25 (líka eftir leik), svo brottrekstur komi ekki fyrirvaralaust
 if(G.diff()==='hard'&&s.user>=0&&c2.conf<25&&!c2.warned){c2.warned=true;G.inbox({type:'board',important:true,title:G.t('The board is unhappy'),body:G.t('Results must improve quickly or you will lose your job.')})}
};
// Rólegt: einn síðasti séns á tímabili
const baseSack=G.sack;
if(baseSack)G.sack=()=>{
 const s=S(),c=me();
 if(c&&G.diff()==='easy'){
  const lg=G.leagueOf(c),key=c.id+':'+(lg?lg.season:'');s.difLife=s.difLife||{};
  if(!s.difLife[key]){s.difLife[key]=1;c.conf=Math.max(c.conf,24);c.warned=true;
   G.inbox({type:'board',important:true,title:(is()?G.pair('Síðasti séns','Last chance'):G.pair('Last chance','Síðasti séns')),
    body:(is()?G.pair(`Stjórnin hittist í kjallaranum undir stúkunni og greiddi atkvæði um framtíð þína. Niðurstaðan var jafntefli, og formaðurinn ákvað að kasta pening. Þú vannst.\n\nÞetta gerist ekki aftur á þessu tímabili.`,`The board met in the cellar under the stand and voted on your future. It was a tie, so the chairman tossed a coin. You won.\n\nThis will not happen again this season.`):G.pair(`The board met in the cellar under the stand and voted on your future. It was a tie, so the chairman tossed a coin. You won.\n\nThis will not happen again this season.`,`Stjórnin hittist í kjallaranum undir stúkunni og greiddi atkvæði um framtíð þína. Niðurstaðan var jafntefli, og formaðurinn ákvað að kasta pening. Þú vannst.\n\nÞetta gerist ekki aftur á þessu tímabili.`))});
   return}
 }
 return baseSack()
};

// ---------- Stillingar: spjald neðst ----------
const baseRender=G.render;
G.render=(...a)=>{
 const r=baseRender&&baseRender(...a);
 try{
  if(typeof document==='undefined')return r;
  if(on()&&ask()){if(G.UI&&(G.UI.view==='home'||!G.UI.view))G.UI.msg=S().inbox[0].id;baseRender(...a);G.toMsg&&setTimeout(G.toMsg)}
  if(on()&&G.UI&&G.UI.view==='settings'){
   const main=document.getElementById('main');if(main&&!main.querySelector('#difCard')){
    const cur=G.diff(),box=document.createElement('div');box.className='card';box.id='difCard';
    box.innerHTML=`<h2>${esc(G.t('Difficulty'))}</h2><div class="grid g3">${Object.keys(LEVELS).map(k=>`<button data-act="difset:${k}" aria-pressed="${k===cur}" class="${k===cur?'pri':''}" style="text-align:left;white-space:normal"><b>${esc(L(LEVELS[k].name))}</b><br><span class="small">${esc(L(LEVELS[k].d))}</span></button>`).join('')}</div><div class="small mut">${(is()?G.pair('Breytir aðeins þolinmæði stjórnar og kaupfé (kaupféð við næsta mánaðarlega endurmat). Leikirnir eru eins á öllum stigum: boltinn er alltaf jafn hringlaga.','Only changes the board\'s patience and your transfer money (the money from the next monthly review). Matches are the same on every level: the ball is always equally round.'):G.pair('Only changes the board\'s patience and your transfer money (the money from the next monthly review). Matches are the same on every level: the ball is always equally round.','Breytir aðeins þolinmæði stjórnar og kaupfé (kaupféð við næsta mánaðarlega endurmat). Leikirnir eru eins á öllum stigum: boltinn er alltaf jafn hringlaga.'))}</div>`;
    {const f=main.firstElementChild;if(f)f.after(box);else main.append(box)}}
  }
 }catch(e){console.error(e)}
 return r
};
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return;const [a,x,y]=el.dataset.act.split(':');
 if(a==='difc'){const s=S();const m=s&&s.inbox.find(q=>q.id===+x);if(!m||m.evDone)return;const r=choose(y,true);m.evDone=true;m.evRes=r;m.read=true;G.toast&&G.toast(r);G.save();G.render();window.scrollTo(0,0);return}
 if(a==='difset'){if(!on())return;const r=choose(x,false);G.toast&&G.toast(r);G.save();G.render();return}
});
})(typeof globalThis!=='undefined'?globalThis.G:undefined);
