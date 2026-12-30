// markmid.js — Markmiðafundurinn: í upphafi hvers tímabils spyr formaðurinn hverju þú lofar.
//  Varlega: stjórnin þolir meira en veskið lokast aðeins og stúkan verður fúl.
//  Metnaðarfullt / Lofa öllu fögru: meira kaupfé og betri stemning, en töp vega þyngra og markið er hærra.
// Loforðið færir væntingar stjórnarinnar (club.expect) út tímabilið; hún rifjar það upp á næsta fundi.
// Orðspor stjórans út á við miðast alltaf við mat stjórnarinnar sjálfrar (G.vowBase í career.js), svo lág loforð gefa ekki ókeypis orðspor.
// Ekki í áskorunum (þar er markmiðið gefið), stökum leikjum né Vinadeild. Snertir aldrei leikina sjálfa.
// Vistast í s.vow: {s: tímabil, c: félag, k: svar, exp: lofað sæti, base: mat stjórnar, loss: stuðull á töp, t: markmið, rank: staðan, q: búið að spyrja}.
(function(G){
'use strict';
if(!G||!G.boardReview||!G.dayTick||typeof document==='undefined')return;
const S=()=>G.S,is=()=>G.lang==='is',T=(a,b)=>is()?a:b,B=(a,b)=>is()?G.pair(a,b):G.pair(b,a),L=o=>is()?o[0]:o[1],esc=s=>G.esc(String(s??''));
const me=()=>{const s=S();return s&&s.user>=0?s.clubs[s.user]:null};
const on=()=>{const s=S();return !!(s&&!s.net&&!s.scen&&!s.mom&&s.user>=0&&me())};
const tIs=x=>(G.dict&&G.dict[x])||x,lc=x=>x.charAt(0).toLowerCase()+x.slice(1);
// sama þrepaskipting og í G.boardTarget (world.js)
const tgt=(club,e,n)=>e<=1?'Win the league':club.tier>0&&e<=Math.max(2,Math.round(n*.25))?'Promotion or a top finish':e<=3?'Finish in the top three':e<=Math.max(4,Math.round(n*.3))?'Finish in the top six':e<=Math.ceil(n/2)?'Finish in the top half':e<=n-3?'Finish mid-table':club.grp?'Do not finish bottom':'Avoid relegation';
const OPT={
 safe:{n:['Varlega','Cautious'],q:['„Lofum litlu og stöndum við það.“','"Promise little and deliver it."'],st:1,loss:.85,money:-.1,tv:0,fans:-5,pat:['meiri','more'],
  r:['„Skynsamlegt. Ég lækka væntingarnar og loka veskinu aðeins fastar. Eins og bílskúrshurð: best þegar hún er lokuð.“','"Sensible. I will lower expectations and close the wallet a little tighter. Like a garage door: at its best when shut."']},
 real:{n:['Raunhæft','Realistic'],q:['„Þetta er sanngjarnt. Ég skrifa undir það.“','"That is fair. I will sign up to it."'],st:0,loss:1,money:0,tv:0,fans:0,pat:['venjuleg','normal'],
  r:['„Gott. Þá vita allir hvar hurðin er. Ég sel þær, svo ég ætti að vita það.“','"Good. Then everyone knows where the door is. I sell them, so I should know."']},
 bold:{n:['Metnaðarfullt','Ambitious'],q:['„Við getum betur en þetta.“','"We can do better than that."'],st:-1,loss:1.15,money:.12,tv:.02,fans:5,pat:['minni','less'],
  r:['„Þetta líkar mér. Hér er aðeins meira fé. Ég man þetta í lok tímabils.“','"I like that. Here is a little more money. I will remember this at the end of the season."'],
  r0:['„Þetta líkar mér. Veskið er að vísu tómt, en andinn er til staðar. Ég man þetta í lok tímabils.“','"I like that. The wallet is empty, mind you, but the spirit is there. I will remember this at the end of the season."']},
 wild:{n:['Lofa öllu fögru','Promise the moon'],q:['„Skrifaðu þetta niður. Með stórum stöfum.“','"Write that down. In capital letters."'],st:-2,loss:1.3,money:.22,tv:.035,fans:9,pat:['mun minni','much less'],
  r:['„Ég læt prenta þetta á borða. Þú færð peninginn. Og borðann, ef illa fer.“','"I will have that printed on a banner. You get the money. And the banner, if it goes badly."'],
  r0:['„Ég læt prenta þetta á borða. Peninga á ég enga, en borðann færðu, ef illa fer.“','"I will have that printed on a banner. I have no money to give, but you get the banner, if it goes badly."']}};
const KEYS=['safe','real','bold','wild'];
// kostirnir fyrir félagið: b = {e: mat stjórnar, n: fjöldi liða}. Skrefið fylgir stærð deildarinnar (1 sæti í 12 liða deild, 2 í 20 liða).
function opts(c,b){
 const out=[],seen=new Set(),step=Math.max(1,Math.round(b.n/10)),tv=G.tierEconomy?G.tierEconomy(c.country,c.tier).tv:0;
 for(const k of KEYS){const o=OPT[k],e=G.clamp(b.e+o.st*step,1,b.n);if(k!=='real'&&(e===b.e||seen.has(e)))continue;seen.add(e);
  let d=o.money>0?Math.max(c.tbud*o.money,tv*o.tv):c.tbud*o.money;d=Math.round(d/1e3)*1e3;
  if(d>0)d=Math.max(0,Math.min(d,Math.round(c.bal*.9/1e3)*1e3-c.tbud));
  out.push({k,e,delta:d,target:tgt(c,e,b.n),...o})}
 return out}
const live=m=>{const s=S(),v=s&&s.vow,c=me();return !!(v&&c&&m.vowS===v.s&&m.vowC===c.id&&v.c===c.id&&!v.k)};
const early=()=>{const c=me(),lg=c&&G.leagueOf(c);return !!(lg&&((lg.table[c.id]||{}).p||0)<=5)};
function ask(prev){
 const s=S(),c=me(),lg=G.leagueOf(c),b=G.boardTarget(c),n=lg.clubs.length;
 const fm=G.OFFICE_PEOPLE&&G.OFFICE_PEOPLE.for,nm=fm?fm.n:null,bI=nm?nm+' stjórnarformaður':'Stjórnarformaðurinn',bE=nm?nm+', the chairman,':'The chairman';
 let pI='',pE='';
 if(prev){const ok=prev.rank<=prev.exp,bad=prev.rank>prev.exp+1,dc=ok?{safe:2,real:4,bold:8,wild:12}[prev.k]:bad?{safe:-6,real:-3,bold:-6,wild:-10}[prev.k]:0;
  if(dc)c.conf=G.clamp((c.conf??60)+dc,0,100);
  pI=`\n\nÁ síðasta tímabili lofaðirðu: „${tIs(prev.t)}“. Liðið endaði í ${prev.rank}. sæti. ${ok?'Stjórnin man það, og í þetta sinn er það gott.':bad?'Stjórnin man það líka. Orðrétt.':'Stjórnin lætur það liggja á milli hluta.'}`;
  pE=`\n\nLast season you promised: "${prev.t}". The team finished in position ${prev.rank}. ${ok?'The board remembers, and this time that is a good thing.':bad?'The board remembers that too. Word for word.':'The board is letting that one go.'}`}
 G.inbox({type:'board',action:'ev',vow:1,vowS:lg.season,vowC:c.id,vowB:{e:b.expect,n},important:true,who:'for',
  title:B('Markmiðafundur: hverju lofarðu?','Target meeting: what do you promise?'),
  body:B(`${bI} hefur tekið til á skrifborðinu, sem boðar sjaldan gott.\n„Stjórnin reiknar með þessu í ár: ${lc(tIs(b.target))}. En ég vil heyra það frá þér.“${pI}\n\nMeiri metnaður opnar veskið en styttir þolinmæðina. Orðspor þitt út á við miðast alltaf við mat stjórnarinnar, hverju sem þú lofar. Ef þú svarar ekki fyrir sjöttu umferð gildir mat stjórnarinnar.`,
   `${bE} has tidied his desk, which rarely means good news.\n"This is what the board expects this year: ${lc(b.target)}. But I want to hear it from you."${pE}\n\nMore ambition opens the wallet but shortens the patience. Your reputation outside the club is always measured against the board's own estimate, whatever you promise. If you have not answered before the sixth league match, the board's estimate stands.`)})}
function choose(m,k){
 const s=S(),c=me();if(!c||!m.vowB||!live(m)||!early())return '';const o=opts(c,m.vowB).find(x=>x.k===k);if(!o)return '';
 c.expect=o.e;c.target=o.target;
 if(o.delta){c.budExtra=(c.budExtra||0)+o.delta;c.tbud=Math.max(0,c.tbud+o.delta)}
 if(o.fans&&s.ev&&typeof s.ev.fans==='number')s.ev.fans=G.clamp(s.ev.fans+o.fans,0,100);
 Object.assign(s.vow,{k,exp:o.e,base:m.vowB.e,loss:o.loss,t:o.target,q:1});
 return L(o.n)+'. '+L(o.delta>0||!o.r0?o.r:o.r0)}
// ---- eldri vistanir: stjórnin miðaði áður við hópa án landsliðsmanna að sumri og gat því beðið miðlungslið um titilinn. Leiðrétt einu sinni. ----
function fixOld(){
 const s=S(),c=me(),lg=G.leagueOf(c);if(!lg||s.exF)return;s.exF=1;
 const pre=G.boardTarget(c).pre,v=s.vow&&s.vow.c===c.id&&s.vow.s===lg.season?s.vow:null,n=lg.clubs.length;
 if(!(c.expect<pre-2)||v&&v.k&&v.k!=='real'&&v.base>=pre-2)return;
 const e=Math.max(1,pre-1);c.expect=e;c.target=tgt(c,e,n);c.conf=Math.max(c.conf??60,50);if(v&&v.k){v.exp=e;v.base=e;v.t=c.target;v.k='real';v.loss=1}
 G.inbox({type:'board',important:true,who:'for',title:B('Formaðurinn leiðréttir sig','The chairman corrects himself'),
  body:B(`„Ég fór aftur yfir listann í gær. Mér yfirsást að hin liðin voru með leikmenn í landsliðsverkefnum þegar ég setti markmiðið. Ég hélt þau væru bara svona fámenn.“\n\nNýtt markmið: ${lc(tIs(c.target))} (${e}. sæti eða ofar). Traustið á þér fer upp í leiðinni. Hann biðst ekki afsökunar, en hann horfði í gólfið.`,
   `"I went through the list again yesterday. I had missed that the other clubs had players away on international duty when I set the target. I thought they were just short of people."\n\nNew target: ${lc(c.target)} (position ${e} or better). Their trust in you goes up along the way. He does not apologise, but he did look at the floor.`)})}
// ---- dagurinn: nýtt tímabil eða nýtt félag kallar á nýjan fund ----
function day(){
 if(!on())return;const s=S(),c=me(),lg=G.leagueOf(c);if(!lg||!lg.table)return;
 const row=lg.table[c.id]||{p:0};let v=s.vow;
 if(!v||v.c!==c.id||v.s!==lg.season){
  const prev=v&&v.c===c.id&&v.k&&v.rank?{k:v.k,exp:v.exp,rank:v.rank,t:v.t}:null;
  v=s.vow={s:lg.season,c:c.id,k:null,q:0};if(prev)v.prev=prev}
 if(row.p>0)v.rank=G.standings(lg).findIndex(r=>r.id===c.id)+1;
 if(v.q)return;
 if(row.p>3){v.q=1;delete v.prev;return} // tók við á miðju tímabili eða eldri vistun: næsti fundur er við tímabilaskipti
 if(s.day-s.manager.joined<2)return;
 v.q=1;const p=v.prev;delete v.prev;ask(p)}
const baseTick=G.dayTick;
G.dayTick=()=>{baseTick();try{if(on())fixOld();day()}catch(e){console.warn('markmid',e)}};
// ---- þolinmæðin: töp vega þyngra ef þú lofaðir miklu, léttar ef þú lofaðir litlu ----
const cur=()=>{const s=S(),c=me(),v=s&&s.vow,lg=c&&G.leagueOf(c);return on()&&v&&v.k&&v.c===c.id&&lg&&lg.season===v.s?v:null};
const baseReview=G.boardReview;
G.boardReview=(after,res)=>{
 const c=me(),b=c?c.conf:null;baseReview(after,res);
 const c2=me();if(!c2||c2!==c||b==null)return;
 const v=cur();if(!v||!v.loss||v.loss===1)return;
 const d=c2.conf-b;if(d<0)c2.conf=G.clamp(b+d*v.loss,0,100)};
// orðsporið í lok tímabils miðast við mat stjórnarinnar sjálfrar (kallað úr G.endOfSeason í career.js)
G.vowBase=(club,lg,exp)=>{const s=S(),v=s&&s.vow;return v&&v.k&&v.base&&club&&v.c===club.id&&lg&&v.s===lg.season&&!s.net&&!s.scen?v.base:exp};
const baseEnd=G.endOfSeason;
if(baseEnd)G.endOfSeason=(club,rank,n,lg)=>{
 const r=baseEnd(club,rank,n,lg);
 try{const s=S(),v=s&&s.vow;if(v&&v.k&&v.k!=='real'&&club&&v.c===club.id&&lg&&v.s===lg.season&&s.review)s.review.vow={k:v.k,t:v.t,exp:v.exp,base:v.base}}catch(e){console.warn('markmid',e)}
 return r};
// ---- viðmót ----
const name=k=>OPT[k]?L(OPT[k].n):'';
// lína á uppgjörsskjánum
G.vowLine=r=>{const w=r&&r.vow;if(!w||!OPT[w.k])return '';
 return `<p class="small">${T('Loforðið þitt á markmiðafundinum','Your promise at the target meeting')}: <b>${esc(name(w.k))}</b> · ${esc(G.t(w.t))}. ${T(`Stjórnin sjálf reiknaði með ${w.base}. sæti, og við það miðast orðsporið.`,`The board itself expected position ${w.base}, and your reputation is measured against that.`)}</p>`};
// merki við markmiðið á félagssíðunni
G.vowTag=c=>{const v=cur();return v&&c&&v.c===c.id&&v.k!=='real'?` · ${T('Loforð','Promise')}: ${esc(name(v.k))}`:''};
const baseAct=G.evMsgAct;
G.evMsgAct=m=>{
 if(!m||!m.vow)return baseAct?baseAct(m):'';
 if(m.evDone)return `<div class="banner ok" style="margin-top:8px"><b>${G.t('Your decision')}:</b> ${esc(m.evRes||'')}</div>`;
 const c=me();if(!c||!m.vowB||!on()||!live(m)||!early())return `<div class="small mut">${T('Fundinum er lokið. Mat stjórnarinnar gildir.','The meeting is over. The board\'s own estimate stands.')}</div>`;
 const pl=e=>T(`${e}. sæti eða ofar`,`position ${e} or better`);
 return `<div style="display:flex;flex-direction:column;gap:6px;margin-top:10px">${opts(c,m.vowB).map(o=>`<button data-act="vowc:${m.id}:${o.k}" class="${o.k==='real'?'pri':''}" style="text-align:left;white-space:normal"><b>${esc(L(o.n))}</b> <span class="small">· ${esc(L(o.q))}</span><br><span class="small">${T('Markmið','Target')}: ${esc(G.t(o.target))} (${pl(o.e)})</span><br><span class="small">${[T('Þolinmæði stjórnar','Board patience')+': '+esc(L(o.pat)),o.delta?T('Kaupfé','Transfer budget')+': '+(o.delta>0?'+':'−')+esc(G.money(Math.abs(o.delta))):'',o.fans?T('Stúkan','The stand')+': '+(o.fans>0?T('ánægð','pleased'):T('fúl','grumpy')):''].filter(Boolean).map(x=>`<span class="vwF">${x}</span>`).join('')}</span></button>`).join('')}</div>`};
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;const [a,x,y]=el.dataset.act.split(':');if(a!=='vowc')return;
 const s=S(),m=s&&s.inbox.find(q=>q.id===+x);if(!m||m.evDone)return;const r=choose(m,y);if(!r){G.render();return}m.evDone=true;m.evRes=r;m.read=true;G.toast&&G.toast(r);G.save();G.render();window.scrollTo(0,0)});
G.vowOpts=opts;G.vowDay=day; // fyrir prófanir
})(globalThis.G=globalThis.G||{});
