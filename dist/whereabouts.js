// whereabouts.js — Hvað varð um…? Stuttar fréttir af leikmönnum sem þú seldir, leystir undan samningi eða ólst upp.
// Raunverulegir leikmenn (p.real) og allir undir 18 ára fá AÐEINS hlutlausar tölur úr leiknum. Grínið er bara um skáldaða 18 ára og eldri.
// Mest ein frétt á þremur vikum, og aldrei fleiri en þrjár um sama leikmann.
// Fylgst er með hópnum dag frá degi, svo allar leiðir út (sala, samningur á enda) skila sér án þess að snerta market.js.
// Gögn: s.wab={club, sq:[pid í hópnum], y:[pid uppaldir], L:[þeir sem fóru], next, u:[notaðir brandarar]}
(function(G){
'use strict';
if(!G)return;
const S=()=>G.S,is=()=>G.lang==='is',T=(a,b)=>is()?G.pair(a,b):G.pair(b,a);
const GAP=21,FIRST=45,AGAIN=120,MAX=40;

// ---------- Textar ----------
// {club}: aðeins í nefnifalli eða á eftir „hjá“ (G.isFix beygir íslensku félögin þar)
const J={
 goals:[
  {is:'Hann skoraði um helgina og sendi þér mynd af boltanum. Engan texta. Bara boltann.',en:'He scored at the weekend and sent you a photo of the ball. No message. Just the ball.'},
  {is:'Hann er búinn að hengja upp marknet í garðinum heima. Nágranninn er kominn með fimm bolta og engar skýringar.',en:'He has put up a goal net in his garden. The neighbour now owns five footballs and has no explanation.'},
  {is:'Sjoppan hjá {club} hefur nefnt samloku eftir honum. Hún er alltaf á réttum stað á réttum tíma: í hálfleik.',en:'The snack bar at {club} has named a sandwich after him. It is always in the right place at the right time: half-time.'}],
 games:[
  {is:'Hann mætir fyrstur og fer síðastur heim. Hann er kominn með lykil. Enginn man eftir að hafa látið hann fá lykil.',en:'He arrives first and leaves last. He has a key now. Nobody remembers giving him a key.'},
  {is:'Hann segist sakna klefans. Nánar tiltekið snagans. Nýi snaginn er laus öðrum megin.',en:'He says he misses the dressing room. The coat hook, to be precise. The new one is loose on one side.'},
  {is:'Hann sendi póstkort í félagsheimilið. Þar stóð „Allt gott“ og svo þrjár línur um bílastæðin.',en:'He sent the clubhouse a postcard. It said "All well" and then three lines about the parking.'},
  {is:'Hann er orðinn fyrirliði í borðtennis hjá {club}. Það er ekki til borðtennislið, en hann er með armbandið.',en:'He is now table tennis captain at {club}. There is no table tennis team, but he has the armband.'}],
 bench:[
  {is:'Hann er orðinn svo vanur bekknum að hann kom með púða. Nú vilja allir púða.',en:'He is so used to the bench that he brought a cushion. Now everybody wants a cushion.'},
  {is:'Hann segist vera að aðlagast. Bekkurinn er hlýr og útsýnið gott.',en:'He says he is settling in. The bench is warm and the view is good.'},
  {is:'Hann hitar upp í hverjum leik. Hliðarlínan hjá {club} hefur aldrei verið jafn vel upphituð.',en:'He warms up in every match. The touchline at {club} has never been so warm.'}],
 free:[
  {is:'Hann æfir einn í garðinum. Hann tapaði síðustu æfingu.',en:'He trains alone in his garden. He lost the last session.'},
  {is:'Hann er með umboðsmann, hund og opið dagatal. Hundurinn er fljótastur að svara í símann.',en:'He has an agent, a dog and an open calendar. The dog is the quickest to answer the phone.'}],
 moved:[
  {is:'Hann er aftur kominn í nýtt félag. Pósturinn hans er alltaf einu félagi á eftir.',en:'He has changed clubs again. His post is always one club behind.'},
  {is:'Hann hefur skipt aftur um félag og á nú fleiri treyjur en sokkapör.',en:'He has changed clubs again and now owns more shirts than pairs of socks.'}],
 gone:[
  {is:'Skórnir eru komnir á hilluna. Hillan gaf sig í fyrrinótt. Hann lítur á það sem tákn, en veit ekki um hvað.',en:'He has hung up his boots. The hook gave way the other night. He sees it as a sign, but does not know of what.'},
  {is:'Hann er hættur í boltanum og smíðar fuglahús. Þau eru öll með vítapunkti.',en:'He has quit football and builds birdhouses. They all have a penalty spot.'}],
 own:[
  {is:'Hann ólst upp hjá ykkur og segir það í hverju viðtali. Mamma hans segir það líka, en hún er ekki í viðtalinu. Hún hringir bara inn.',en:'He came through at your club and says so in every interview. His mum says so too, but she is not in the interview. She just calls in.'},
  {is:'Strákurinn sem ólst upp hjá ykkur spurði hvort hann mætti fá gamla skápinn sinn sendan. Skápurinn er núna boltageymsla.',en:'The boy who came through at your club asked if you could send him his old locker. It is now where the balls are kept.'}]
};
G.WAB_JOKES=J;

// ---------- Tölur ----------
const one=n=>is()?n%10===1&&n%100!==11:n===1;
const nG=n=>`${n} ${T(one(n)?'leikur':'leikir',one(n)?'match':'matches')}`,nM=n=>`${n} ${T(one(n)?'mark':'mörk',one(n)?'goal':'goals')}`;
const tally=e=>`${nG(e.a)}, ${nM(e.g)}`;
const date=d=>G.fmtDate(d,{day:'numeric',month:'long',year:'numeric'});
const left=e=>`${e.how==='sold'?T('Seldur','Sold'):T('Samningi lauk','Contract ended')} ${date(e.day)}${e.fee?` · ${G.money(e.fee)}`:''}`;

// ---------- Daglegt eftirlit ----------
const mineNow=s=>s.players.filter(p=>(p.c===s.user&&!p.loan)||(p.loan&&p.loan.from===s.user));
function watch(){
 const s=S();if(!s||s.net)return;
 const w=s.wab=s.wab||{club:-1,sq:[],y:[],L:[],next:0,u:[]};
 if(s.user>=0){
  const now=mineNow(s),ids=new Set(now.map(p=>p.id));
  if(w.club===s.user){
   const old=new Set(w.sq),gone=w.sq.filter(id=>!ids.has(id));
   for(const p of now)if(!old.has(p.id)&&p.boughtDay==null&&p.age<=19&&!w.y.includes(p.id))w.y.push(p.id); // kom upp úr unglingastarfinu
   if(gone.length){const by=new Map(s.players.filter(p=>gone.includes(p.id)).map(p=>[p.id,p]));
    for(const id of gone){const p=by.get(id);if(!p)continue; // hættur eða horfinn úr heiminum: engin frétt
     const h=s.history.find(x=>x.pid===id&&x.from===s.user&&s.day-x.day<=1),sold=!!h&&p.c>=0;
     w.L=w.L.filter(e=>e.id!==id);
     w.L.push({id,n:p.n,real:p.real?1:0,age:p.age,club:s.user,how:sold?'sold':'free',fee:sold?h.fee||0:0,day:sold?h.day:s.day-1,to:p.c,c:p.c,own:w.y.includes(id)?1:0,a:0,g:0,la:p.st.apps,lg:p.st.g,rep:0,last:0});
     if(!w.next)w.next=s.day+FIRST}}
  }
  w.club=s.user;w.sq=[...ids];
 }else w.club=-1;
 if(!w.L.length)return;
 // leikir og mörk frá brottför (p.st núllast við félagaskipti og ný tímabil)
 const at=new Map(w.L.map(e=>[e.id,e]));for(const e of w.L)e.seen=0;
 for(const p of s.players){const e=at.get(p.id);if(!e)continue;const a=p.st.apps,g=p.st.g;
  if(a<e.la||g<e.lg){e.la=0;e.lg=0}e.a+=a-e.la;e.g+=g-e.lg;e.la=a;e.lg=g;e.age=p.age;e.seen=1;
  const pc=p.loan?p.loan.from:p.c; // lán teljast ekki sem nýtt félag
  if(pc!==e.c){if(pc>=0){if(e.to<0)e.to=pc;else e.mv=(e.mv||0)+1}e.c=pc}
 }
 w.L=w.L.filter(e=>e.rep<3&&s.day-e.day<900&&!(e.c===s.user&&w.sq.includes(e.id))); // kominn aftur til þín: sögunni lokið
 if(w.L.length>MAX)w.L.splice(0,w.L.length-MAX);
}
const fic=e=>!e.real&&e.age>=18;
// hvers konar saga er þetta? Ekkert að frétta = engin frétt. Bekkjarseta og atvinnuleysi eru aldrei fréttir af raunverulegum mönnum.
function kindOf(e){
 const f=fic(e),na=e.a-(e.aR||0);
 if(!e.seen)return f?'gone':null;if(e.c<0)return f&&!e.rep?'free':null;
 if((e.mv||0)>(e.mvR||0)&&(f||na>0))return 'moved';
 if(e.g>=4&&e.g>=e.a*.25&&na>=5)return 'goals';if(e.own&&na>=8)return 'own';
 if(na>=8)return 'games';return f&&!e.rep&&S().day-e.day>=90&&e.a<=3?'bench':null}
function tell(){
 const s=S(),w=s.wab;if(!w||!w.next||s.day<w.next||s.user<0||G.weekday(s.day)!==4)return;
 const c=w.L.map(e=>[e,kindOf(e)]).filter(([e,k])=>k&&s.day-e.day>=FIRST&&(!e.rep||s.day-e.last>=AGAIN||(k==='gone'&&s.day-e.last>=GAP)))
  .map(([e,k])=>[e,k,e.g*2+e.a*.3+(e.own?7:0)+(k==='moved'?5:k==='gone'?4:k==='free'?2:0)-(e.rep||0)*9+(e.club===s.user?3:0)]).sort((a,b)=>b[2]-a[2]||a[0].id-b[0].id)[0];
 if(!c)return;const [e,k]=c,fun=fic(e),now=e.c>=0?s.clubs[e.c].name:null;
 const lines=[left(e),e.seen?now?`${T('Félag núna','Club now')}: ${now}`:T('Er án félags.','Without a club.'):T('Ekki lengur á skrá hjá neinu félagi.','No longer registered with any club.'),...(e.a?[`${T('Síðan þá','Since then')}: ${tally(e)}`]:[])];
 let joke='';if(fun){const pool=J[k].map((x,i)=>[x,k+i]).filter(([x,key])=>!w.u.includes(key)&&(now||!x.is.includes('{club}')));
  if(pool.length){const [x,key]=pool[Math.floor(G.rand()*pool.length)];w.u.push(key);if(w.u.length>12)w.u.shift();joke=G.isFix((is()?x.is:x.en).split('{club}').join(now||''))}}
 G.inbox({type:'news',wab:1,title:T(`Hvað varð um…? ${e.n}`,`Whatever happened to…? ${e.n}`),body:lines.join('\n')+(joke?'\n\n'+joke:'')});
 e.rep++;e.last=s.day;e.mvR=e.mv||0;e.aR=e.a;if(!e.seen)e.rep=9;w.next=s.day+GAP+G.ri(0,12)
}
const baseTick=G.dayTick;
if(baseTick)G.dayTick=()=>{baseTick();try{watch();tell()}catch(e){console.warn('whereabouts',e)}};
G.wabWatch=watch;

// ---------- Fyrir leik: gamall kunningi í hinu liðinu ----------
const basePre=G.prematch;
if(basePre)G.prematch=()=>{
 const h=basePre(),s=S();if(!h||!s||s.net||s.user<0||!s.wab)return h;const f=G.todayUserFixture();if(!f)return h;
 const opp=f.h===s.user?f.a:f.h,at=s.wab.L.filter(e=>e.club===s.user&&s.players.some(p=>p.id===e.id&&p.c===opp)).slice(0,3);if(!at.length)return h;
 const b=`<div class="banner" style="margin:10px 0;background:var(--soft)">${at.map(e=>`<b>${T('Fyrrverandi leikmaður ykkar','Your former player')}:</b> ${G.esc(e.n)} · ${G.esc(left(e))}${e.a?` · ${T('síðan þá','since then')} ${tally(e)}`:''}`).join('<br>')}</div>`;
 const mk='<div class="pmFacts">',i=h.indexOf(mk);return i>=0?h.slice(0,i)+b+h.slice(i):h+b};
})(typeof globalThis!=='undefined'?globalThis.G:undefined);
