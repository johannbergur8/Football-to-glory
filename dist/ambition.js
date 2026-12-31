// ambition.js — Metnaður: leikmaður sem er orðinn of góður fyrir félagið vill meira.
//  1) Ánægja með stærð félagsins (0–100): geta hans á móti hópnum, Evrópukeppni, aldur, upplag og tryggð. Sést á leikmannaspjaldi og í hópnum.
//  2) Mál: „{nafn} vill ræða framtíð sína“. Svörin eru að selja, borga, lofa, biðja um eitt tímabil enn eða neita. Öll hafa afleiðingar.
//  3) Tilboð: stærri félög sem hafa not fyrir hann bjóða raunhæft í glugganum. Klásúlur og endursöluprósenta.
// Mest eitt mál í einu, minnst 10 dagar frá annarri félagsákvörðun og 55–90 dagar á milli mála (sami maður: 8–13 mánuðir). Enginn undir 18 ára.
// Raunverulegir leikmenn fá aðeins hlutlausan texta án tilvitnana; grínið er bara um skáldaða 18 ára og eldri.
// Vistast í s.amb og litlum reitum á leikmanni: rc (klásúla), so (endursala), hap (sáttur til dags), stay (hve oft hann beið), noR (framlengir ekki til dags).
// Eldri vistanir fá sjálfgefin gildi. Ekkert gerist í fjölspilun (s.net).
(function(G){
'use strict';
if(!G)return;
const S=()=>G.S,is=()=>G.lang==='is',T=(a,b)=>{const x=String(a).replace(/(\d (?:þ|m|ma))\.\.(?!\.)/g,'$1.');return is()?G.pair(x,b):G.pair(b,x)},esc=s=>G.esc(s);
const me=()=>{const s=S();return s&&s.user>=0?s.clubs[s.user]:null};
const on=()=>{const s=S();return !!(s&&!s.net&&s.user>=0&&me())};
const ply=id=>S().players.find(p=>p.id===id),mny=v=>G.money(v),h=(p,k)=>G.pHash?G.pHash(p.id,k):.5;
const st=()=>{const s=S();if(!s.amb||s.amb.club!==s.user)s.amb={v:1,club:s.user,open:null,next:s.day+G.ri(20,40),cd:{},prom:[],sell:null,wb:null,n:0};return s.amb};
G.ambState=()=>st();
const mor=(p,d)=>{p.morale=G.clamp(Math.round((p.morale??70)+d),0,100)},sqM=d=>{for(const p of G.squad(S().user))mor(p,d)};
const trust=d=>{const e=G.evState&&G.evState();if(e)e.trust=G.clamp((e.trust??50)+d,0,100)};
const home=p=>{const w=S().wab;return !!(w&&w.y&&w.y.includes(p.id))||p.hg===S().user}; // uppalinn hjá félaginu

Object.assign(G.dict=G.dict||{},{'Ceiling':'Þak','Club size':'Stærð félagsins','WANTS MORE':'VILL MEIRA','Players’ future':'Framtíð leikmanna'});

// ---------- 1) Ánægja með stærð félagsins ----------
const euroOf=id=>{let v=0;for(const c of S().cups||[])if(c.kind==='euro'&&!c.done&&c.entrants.includes(id))v=Math.max(v,{ucl:4,uel:2.5,uecl:1.5}[c.eid]||0);return v};
// styrkur hinna í hópnum: ellefu bestu, óháð meiðslum og landsleikjum
const strO=(id,not)=>{const l=G.squad(id).filter(p=>p!==not).map(p=>G.caOf(p)).sort((a,b)=>b-a).slice(0,11);return l.length?G.avg(l):40};
// hve mörgum stigum hann er fyrir ofan það sem félagið getur boðið
G.ambOver=(p,raw)=>{const s=S(),c=p.c>=0?s.clubs[p.c]:null;if(!c)return 0;const str=strO(c.id,p);
 const own=G.caOf(p)+(p.age<=22?Math.min(5,Math.max(0,p.pot-G.caOf(p))*.15):0),age=p.age<=29?0:p.age<=31?3:p.age<=33?7:12;
 return own-(str+3.5-G.clamp((str-60)/10,0,1.8)+euroOf(c.id)+age+(home(p)?1.5:0)+(!raw&&p.hap>s.day?7:0))};
const drive=p=>.55+.9*h(p,5); // upplag: sumir eru nægjusamir, aðrir ekki
G.ambHappy=(p,raw)=>{const c=p.c>=0?S().clubs[p.c]:null;if(!c)return 60;const k=4.5+G.clamp((strO(c.id,p)-60)/8,0,3);
 return Math.round(G.clamp(69-G.ambOver(p,raw)*k*drive(p)+((p.morale??70)-70)*.12-(p.noR>S().day?18:0),0,100))};
const LV=[[66,'Unir hag sínum vel','Feels at home',4],[46,'Sáttur í bili','Content for now',3],[26,'Horfir upp á við','Looking upwards',2],[-1,'Vill á stærra svið','Wants a bigger stage',1]];
const lvOf=v=>LV.find(l=>v>=l[0]);
G.ambLevel=p=>{const l=lvOf(G.ambHappy(p));return {t:l[3],txt:T(l[1],l[2])}};
const ok=p=>p.age>=18&&!p.loan&&p.c===S().user;
// lítið merki í hópnum
G.ambTag=p=>on()&&ok(p)&&G.ambHappy(p)<26?` <span class="pos FW" title="${T('Hann vill á stærra svið','He wants a bigger stage')}">${G.t('WANTS MORE')}</span>`:'';

// laun sem duga til að halda honum: miklu hærri en félagið borgar fyrir sömu getu, og munurinn vex eftir því sem hann vex frá liðinu
G.ambWage=p=>{const c=me(),str=G.country(c.country).strength,x=G.ambOver(p,1)+(p.age>31?6:p.age>29?3:0),w=G.fairWage(p,c.rep)*(1.3+G.clamp(x+3,0,18)*(.02+.33*(1-str)));return Math.max(G.launaR(p.wage*1.25),w<1000?Math.round(w/10)*10:Math.round(w/50)*50)};
const canPay=(p,w)=>G.clubWages(S().user)-p.wage+w<=me().wbud;
const clause=p=>{const v=G.value(p,null,true)*(1.35+.5*h(p,6)),r=v<1e6?25e3:v<1e7?1e5:1e6;return Math.round(v/r)*r};

// ---------- Félög sem hafa not fyrir hann ----------
const NORD=['nor','swe','den'];
const abroad=()=>{const s=S();return G.COUNTRIES.some(c=>c.id!=='isl'&&G.windowAt(c.id,s.day))}; // hægt er að selja um leið og gluggi kaupandans er opinn
const nextAbroad=()=>Math.min(...G.COUNTRIES.filter(c=>c.id!=='isl').map(c=>G.nextWindow(c.id,S().day).o));
const half=()=>{const [y,m]=G.ymd(S().day);return y*2+(m>=6?1:0)};
function suitors(p,needWin,low){
 const s=S(),c0=me(),ca=G.caOf(p),v=G.value(p),up=p.age<=22?Math.min(9,(p.pot-ca)*.4):0,out=[];
 for(const c of s.clubs){if(c.id===s.user||c.rep<=c0.rep+5||c.tier>1||c.str<ca-5||c.str>ca+4+up||c.tbud<v*(low?.45:.85)||c.bal<v*(low?.5:.85))continue;if(needWin&&!G.windowAt(c.country,s.day))continue;
  if(G.interest(p,c)<.45)continue;out.push([c,-Math.abs(c.str-ca-up*.4)+(NORD.includes(c.country)&&c0.country==='isl'?3:0)+(c.country===p.nat?1.5:0)+G.rf(0,5)])}
 if(!out.length&&!low)return suitors(p,needWin,1); // enginn á fyrir fullu verði: þá koma lægri tilboð
 return out.sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0])
}
function starBid(p,why){
 const s=S(),a=st();if(p.loan||s.bids.some(b=>b.dir==='in'&&['pending','countered'].includes(b.status)&&(b.pid===p.id||s.day-b.day<4)))return false;
 const list=suitors(p,true);if(!list.length)return false;const c=list[0],v=G.value(p);
 const young=p.age<=22?1+Math.min(.25,(p.pot-G.caOf(p))*.012):1,cap=Math.min(c.tbud,c.bal*.8),rd=x=>{const r=x<1e6?1e4:1e5;return Math.round(x/r)*r};
 // klásúla: boðin nákvæmlega ef hún er lægri en það sem félagið væri annars til í að borga
 if(p.rc&&!(p.hap>s.day)&&p.rc<=cap&&p.rc<=v*1.7*young&&G.rand()<.6)return useClause(p,c);
 const fee=rd(Math.min(cap,v*young*G.rf(.92,1.18))),b={id:G.uid(),pid:p.id,buyer:c.id,seller:s.user,fee,max:Math.max(fee,rd(Math.min(cap,v*young*G.rf(1.2,1.5)))),status:'pending',day:s.day,due:s.day+7,dir:'in',star:1};
 s.bids.push(b);s.lastInBid=s.day;p.suitor=c.id;p.suitorDay=s.day;const w=G.userWindow();a.wb={o:half(),n:(a.wb&&a.wb.o===half()?a.wb.n:0)+1};
 const xs=list.slice(1,3).map(x=>x.name);
 G.inbox({type:'offer',bid:b.id,pid:p.id,important:true,title:G.t('{club} make an offer for {player}',{club:c.name,player:p.n}),
  body:G.t('They offer {fee}. His market value is {value}.',{fee:mny(fee),value:mny(v)})+' '+(why==='sell'?T('Þetta er tilboðið sem þið voruð að bíða eftir.','This is the offer you were both waiting for.'):T('Hann vill gjarnan spila á stærra sviði og vill að þú skoðir þetta.','He would like to play on a bigger stage and wants you to consider it.'))
   +(xs.length?' '+T('Önnur félög fylgjast líka með: ','Other clubs are watching too: ')+xs.join(', ')+'.':'')+(p.rc?' '+T('Klásúlan hans er ','His release clause is ')+mny(p.rc)+'.':'')+(w?'':' '+T('Ykkar eigin gluggi er lokaður, svo það er ekki hægt að kaupa mann í staðinn strax.','Your own window is closed, so you cannot buy a replacement right away.')),action:'incoming'});
 return true
}
function useClause(p,c){
 const s=S(),fee=p.rc,n=p.n;delete p.rc;G.completeTransfer(p,c.id,fee,G.fairWage(p,c.rep,c),G.ri(3,5));after(p);
 G.inbox({type:'contract',important:true,title:T(`${c.name} virkjar klásúluna í samningi ${G.nm(n,'ef')}`,`${c.name} trigger ${n}'s release clause`),
  body:T(`Félagið greiddi ${mny(fee)}, nákvæmlega það sem stóð í samningnum, og þá þarf enginn að spyrja þig. Leikmaðurinn er farinn.`,`They paid ${mny(fee)}, exactly what the contract said, and then nobody has to ask you. The player has gone.`)});
 return true
}
// leikmaður er farinn: opin mál um hann falla niður
function after(p){const a=S().amb;if(!a)return;if(a.sell&&a.sell.pid===p.id)a.sell=null;a.prom=a.prom.filter(q=>q.pid!==p.id);if(a.open&&a.open.pid===p.id)a.open=null}

// ---------- 2) Málið ----------
const SAY=[
 {is:'„Stjóri, ég skoraði þrennu á æfingu í gær. Markvörðurinn klappaði. Þá vissi ég að við þyrftum að tala saman.“',en:'"Boss, I scored a hat-trick in training yesterday. The goalkeeper applauded. That is when I knew we had to talk."'},
 {is:'„Mamma er búin að kaupa sér norska orðabók. Ég hef ekki þorað að segja henni að ekkert sé ákveðið.“',en:'"My mum has bought a Norwegian dictionary. I have not dared to tell her that nothing is decided."'},
 {is:'„Ég elska þetta félag. En ég er vaxinn upp úr skápnum mínum. Hann er 40 sentimetrar. Þetta er líka myndlíking.“',en:'"I love this club. But I have outgrown my locker. It is 40 centimetres wide. It is also a metaphor."'},
 {is:'„Umboðsmaðurinn minn er frændi minn og á faxtæki. Það hringdi í gær. Við vissum hvorugur hvað átti að gera.“',en:'"My agent is my cousin and he owns a fax machine. It rang yesterday. Neither of us knew what to do."'},
 {is:'„Mig dreymdi lagið sem er spilað fyrir stóru leikina. Ég kann ekki textann. Það kann hann enginn. En mig langar að standa þarna og hreyfa varirnar.“',en:'"I dreamt about the song they play before the big games. I do not know the words. Nobody does. But I want to stand there and move my lips."'},
 {is:'„Ég er ekki að segja að ég sé of góður. Vallarþulurinn segir það. Í hvert skipti sem ég fæ boltann.“',en:'"I am not saying I am too good. The stadium announcer says it. Every time I get the ball."'},
 {is:'„Ég fékk pakka af kaffi fyrir að vera maður leiksins. Aftur. Ég drekk ekki kaffi og á núna ellefu pakka.“',en:'"I got a bag of coffee for being man of the match. Again. I do not drink coffee and I now own eleven bags."'},
 {is:'„Boltasækirinn bað mig um eiginhandaráritun í miðju innkasti. Kannski er þetta komið gott hérna.“',en:'"The ball boy asked for my autograph in the middle of a throw-in. Maybe this chapter is finished."'}
];
const fresh=arr=>{const a=st();a.u=a.u||[];let pool=arr.map((x,i)=>i).filter(i=>!a.u.includes(i));if(!pool.length){a.u=[];pool=arr.map((x,i)=>i)}const i=G.pick(pool);a.u.push(i);return arr[i]};
// loforð sem passar félaginu: titill, Meistaradeild, Evrópa eða upp um deild
const lastRound=lg=>lg&&lg.fixtures.length?Math.max(...lg.fixtures.map(f=>f.d)):0;
function goal(){
 const c=me(),lg=G.leagueOf(c),n=lg.clubs.length,ex=c.expect||Math.ceil(n/2),big=['eng','esp','ger','ita','fra'].includes(c.country);
 const nx=lastRound(lg)-S().day<90?1:0,w=nx?T(' á næsta tímabili',' next season'):T(' á þessu tímabili',' this season'),mk=(r,k,l)=>({r,k,l,nx,min:nx?S().day+120:S().day}); // seint á tímabili gildir loforðið um það næsta
 if(c.tier>0)return mk(c.country==='isl'?2:3,'up',T('Lofa toppbaráttu','Promise a promotion push')+w+T(': {n}. sæti eða ofar',': {n} or better'));
 if(ex<=2)return mk(1,'win',T('Lofa meistaratitlinum','Promise the league title')+w);
 if(big&&ex<=7)return mk(5,'ucl',T('Lofa Meistaradeildarsæti','Promise a Champions League place')+w+T(': {n}. sæti eða ofar',': {n} or better'));
 return mk(G.clamp(Math.round(ex*.65),2,big?8:4),'eur',T('Lofa Evrópusæti','Promise a European place')+w+T(': {n}. sæti eða ofar',': {n} or better'))
}
const ord=n=>is()?n:n+(['th','st','nd','rd'][n%100>10&&n%100<14?0:n%10]||'th');
const nextWin=()=>{const s=S(),w=G.userWindow()||G.nextWindow(me().country,s.day);return w};
function stayOdds(p){const e=G.evState&&G.evState();return G.clamp(.74-.32*(p.stay||0)+((e?e.trust:50)-50)/200+(euroOf(S().user)?.1:0)+(home(p)?.1:0)-(drive(p)-1)*.3-Math.max(0,G.ambOver(p,1)-6)*.035,.03,.9)}
const oddsTxt=o=>o>=.65?T('góðar líkur','good odds'):o>=.4?T('getur farið á hvorn veg sem er','could go either way'):o>=.18?T('ólíklegt','unlikely'):T('nánast vonlaust','almost hopeless');
function options(o){
 const s=S(),p=ply(o.pid);if(!p||!ok(p))return [];const w=o.w,win=abroad(),nw=nextWin(),out=[];
 out.push({k:'sell',l:T('Leyfa honum að fara fyrir rétt verð','Let him go for the right price'),h:!suitors(p,false).length?T('ekkert stærra félag á fyrir honum eins og er','no bigger club can afford him right now'):win?T('tilboð koma á næstu dögum','offers will come in the next few days'):T('hann fer þegar næsti gluggi opnar, ','he leaves when the next window opens, ')+G.fmtDate(nextAbroad(),{day:'numeric',month:'long'})});
 out.push({k:'pay',l:T(`Nýr samningur: ${mny(w)} á viku í tvö ár, með klásúlu`,`New deal: ${mny(w)} a week for two years, with a release clause`),h:canPay(p,w)?T(`nú ${mny(p.wage)} · klásúla ${mny(o.rc)}`,`now ${mny(p.wage)} · clause ${mny(o.rc)}`):T(`launaþakið leyfir það ekki (nú ${mny(p.wage)})`,`the wage budget does not allow it (now ${mny(p.wage)})`),dis:!canPay(p,w)});
 const g=o.g;if(g&&!st().prom.some(q=>q.kind==='goal'))out.push({k:'goal',l:g.l.replace('{n}',ord(g.r)),h:g.nx?T('metið í lok næsta tímabils','judged at the end of next season'):T('metið í lok tímabils','judged at the end of the season')});
 if(nw&&nw.cl-s.day>=8&&nw.o-s.day<=60&&!st().prom.some(q=>q.kind==='squad'))out.push({k:'squad',l:T('Lofa betri hópi: tveir nýir sem ganga beint í liðið','Promise a better squad: two signings good enough to start'),h:T('fyrir ','by ')+G.fmtDate(nw.cl,{day:'numeric',month:'long'})});
 out.push({k:'stay',l:T('Biðja um eitt tímabil enn','Ask for one more season'),h:oddsTxt(stayOdds(p))});
 out.push({k:'no',l:T('Nei. Hann er samningsbundinn og fer ekki neitt','No. He is under contract and going nowhere'),h:T('gæti farið frítt síðar','he might leave for free later')});
 return out
}
function openCase(p){
 const s=S(),a=st(),id=G.uid(),c=me(),su=suitors(p,false).slice(0,2).map(x=>x.name),dif=Math.round(G.caOf(p)-strO(c.id,p));
 a.open={id,pid:p.id,exp:s.day+10,w:G.ambWage(p),rc:clause(p),g:goal(),club:s.user};a.n++;a.cd[p.id]=s.day+G.ri(230,320);a.next=s.day+G.ri(55,90);
 const facts=T(`${p.n} (${p.pos}, ${p.age} ára) er með ${G.caOf(p)} í einkunn, ${dif} stigum meira en byrjunarliðið að meðaltali. `,`${p.n} (${p.pos}, ${p.age}) is rated ${G.caOf(p)}, ${dif} points above the average starter. `)
  +(p.real?T('Hann vill vita hvernig félagið sér framtíð hans: hærri laun, stærri keppnir eða félagaskipti.','He wants to know how the club sees his future: higher wages, bigger competitions or a transfer.'):(()=>{const q=fresh(SAY);return is()?q.is:q.en})());
 G.inbox({type:'contract',action:'ev',amb:1,evid:id,pid:p.id,important:true,title:T(`${p.n} vill ræða framtíð sína`,`${p.n} wants to discuss his future`),
  body:facts+(su.length?'\n\n'+T('Félög sem fylgjast með honum: ','Clubs watching him: ')+su.join(', ')+'.':'')+(p.stay?'\n\n'+T(p.stay===1?'Hann beið í eitt tímabil síðast þegar þú baðst hann um það.':`Hann hefur beðið í ${p.stay} tímabil að þinni ósk.`,p.stay===1?'He waited a season the last time you asked him to.':`He has waited ${p.stay} seasons at your request.`):'')});
}
function sulk(p,d){const s=S();p.sulk=Math.max(p.sulk||0,s.day+d);p.noR=Math.max(p.noR||0,s.day+300)}
G.ambAnswer=(id,k,auto)=>{
 const s=S(),a=st(),o=a.open;if(!o||o.id!==id)return null;const p=ply(o.pid);if(!p||!ok(p)){a.open=null;return null}
 const op=options(o).find(x=>x.k===k);if(!op||op.dis)return null;a.open=null;const n=p.n;let r;
 if(k==='sell'){a.sell={pid:p.id,left:4,next:abroad()?s.day+G.ri(2,4):null};p.nfs=false;mor(p,8);trust(2);
  r=T(`${n} þakkar fyrir hreinskilnina. Hann leggur sig fram þangað til rétta tilboðið kemur.`,`${n} thanks you for being straight with him. He will give his all until the right offer comes.`)}
 else if(k==='pay'){const top=Math.max(0,...G.squad(s.user).filter(x=>x!==p).map(x=>x.wage));G.setContract(p,2,o.w);p.rc=o.rc;p.hap=s.day+G.ri(270,340);p.noR=0;mor(p,12);const jl=o.w>top*1.8;if(jl)sqM(-2);
  r=T(`${n} skrifar undir til tveggja ára. Klásúlan er ${mny(o.rc)} og tekur gildi eftir tæpt ár.`,`${n} signs for two years. The release clause is ${mny(o.rc)} and becomes active in just under a year.`)+(jl?' '+T('Aðrir leikmenn eru byrjaðir að reikna í huganum.','The other players have started doing sums in their heads.'):'')}
 else if(k==='goal'){a.prom.push({pid:p.id,kind:'goal',r:o.g.r,g:o.g.k,nx:o.g.nx,min:o.g.min,day:s.day});p.hap=Math.max(s.day,lastRound(G.leagueOf(me())))+(o.g.nx?380:20);mor(p,8);
  r=T(`${n} tekur þig á orðinu. Hann man þetta.`,`${n} takes you at your word. He will remember this.`)}
 else if(k==='squad'){const w=nextWin();a.prom.push({pid:p.id,kind:'squad',by:w.cl,from:s.day,ca:Math.round(strO(s.user)),day:s.day});p.hap=w.cl;mor(p,6);
  r=T(`${n} vill sjá nöfnin áður en glugginn lokar.`,`${n} wants to see the names before the window closes.`)}
 else if(k==='stay'){if(G.rand()<stayOdds(p)){p.stay=(p.stay||0)+1;p.hap=G.seasonEndDay(me().country,s.day)+G.ri(10,40);if(p.hap-s.day<150)p.hap+=365;p.noR=p.hap;if(!p.rc)p.rc=o.rc;mor(p,2);
   r=T(`${n} samþykkir eitt tímabil enn, en vill klásúlu upp á ${mny(p.rc)} að því loknu. Næst verður erfiðara að biðja.`,`${n} agrees to one more season, but wants a clause of ${mny(p.rc)} after that. It will be harder to ask next time.`)}
  else{mor(p,-10);p.stay=(p.stay||0)+.5;a.cd[p.id]=s.day+G.ri(230,320);p.noR=s.day+200;r=T(`${n} vill ekki bíða lengur. Hann hlustar á tilboð í næsta glugga.`,`${n} does not want to wait any longer. He will listen to offers in the next window.`);p.itch=s.day+200}}
 else{a.cd[p.id]=s.day+G.ri(300,400);const calm=G.rand()<.55-.4*(drive(p)-.55)-.15*(p.stay||0);if(calm){mor(p,-7);p.noR=s.day+180;r=T(`${n} tekur því eins og atvinnumaður en ætlar ekki að framlengja í bili.`,`${n} takes it like a professional but will not extend for now.`)}
  else{mor(p,-25);sulk(p,G.ri(30,60));p.mad=s.day+G.ri(40,75);p.itch=s.day+300;sqM(-1);r=T(`${n} er mjög ósáttur. Hann spilar áfram en ekki af sama krafti, og ætlar að láta samninginn renna út.`,`${n} is very unhappy. He will still play, but not with the same drive, and he plans to let his contract run out.`)}}
 const m=s.inbox.find(z=>z.evid===id);if(m){m.evDone=1;m.evRes=(auto?G.t('Assistant')+': ':'')+op.l+' → '+r}
 return r
};

// ---------- Loforðin gerð upp ----------
function settle(q,kept){
 const s=S(),a=st(),p=ply(q.pid);a.prom=a.prom.filter(x=>x!==q);if(!p||p.c!==s.user)return;
 if(kept){mor(p,14);trust(8);sqM(1);p.hap=s.day+G.ri(250,330);p.noR=0;
  G.inbox({type:'contract',important:true,title:T(`Þú stóðst við loforðið við ${G.nm(p.n,'þf')}`,`You kept your promise to ${p.n}`),body:T('Hann er ánægður með stefnuna og ræðir ekki um brottför í bili. Hópurinn tók eftir því.','He likes where the club is heading and is not talking about leaving for now. The squad noticed.')})}
 else{mor(p,-28);trust(-12);sqM(-2);sulk(p,G.ri(25,50));p.mad=s.day+G.ri(30,60);p.hap=0;p.itch=s.day+300;a.cd[p.id]=s.day+G.ri(120,200);
  G.inbox({type:'contract',important:true,title:T(`Loforðið við ${G.nm(p.n,'þf')} stóðst ekki`,`The promise to ${p.n} was not kept`),body:(q.kind==='goal'?T(`Þú lofaðir ${q.r}. sæti eða ofar. `,`You promised ${ord(q.r)} place or better. `):T('Þú lofaðir tveimur leikmönnum sem ganga beint í liðið. ','You promised two signings good enough to start. '))+T('Hann er mjög ósáttur, vill ekki framlengja og hlustar á tilboð.','He is very unhappy, will not extend and is listening to offers.')})}
}
const newOnes=q=>G.squad(S().user).filter(p=>p.boughtDay!=null&&p.boughtDay>=q.from&&p.id!==q.pid&&!p.loan&&G.caOf(p)>=q.ca-1).length;
const baseEnd=G.endOfSeason;
if(baseEnd)G.endOfSeason=(club,rank,n,lg)=>{baseEnd(club,rank,n,lg);try{if(!on()||club.id!==S().user||!S().amb)return;for(const q of st().prom.filter(x=>x.kind==='goal'&&S().day>=x.min))settle(q,rank<=q.r)}catch(e){console.warn('ambition',e)}};

// ---------- 3) Dagurinn ----------
const lastDec=()=>{let d=-999;for(const m of S().inbox)if((m.action==='ev'||m.action==='evp')&&m.day>d)d=m.day;return d};
const quiet=()=>{const s=S(),e=G.evState?G.evState():null,o=s.off;return !(o&&(o.open||o.sp))&&!(s.f2&&(s.f2.open||s.f2.sp))&&!(e&&(e.open||e.talk))&&!(s.review&&!s.review.seen)&&!s.gossipOpen};
function day(){
 if(!on())return;const s=S(),a=st(),wd=G.weekday(s.day);
 if(a.open){const p=ply(a.open.pid);if(!p||!ok(p))a.open=null;else if(s.day>=a.open.exp){const id=a.open.id,r=G.ambAnswer(id,'stay',true);if(r)G.inbox({type:'news',title:G.t('Assistant')+': '+T('leikmaðurinn beið eftir svari','the player waited for an answer'),body:r})}}
 for(const q of a.prom.filter(x=>x.kind==='squad'&&s.day>x.by))settle(q,newOnes(q)>=2);
 const mw=abroad();
 // samþykkt sala: tilboð sótt um leið og glugginn leyfir
 if(a.sell){const p=ply(a.sell.pid);if(!p||!ok(p))a.sell=null;else if(mw){if(a.sell.next==null)a.sell.next=s.day+G.ri(2,5);
   if(s.day>=a.sell.next&&!s.bids.some(b=>b.pid===p.id&&b.dir==='in'&&b.status==='pending')){if(starBid(p,'sell'))a.sell.left--;a.sell.next=s.day+G.ri(6,10);if(a.sell.left<=0){a.sell=null;p.itch=s.day+150;a.cd[p.id]=s.day+G.ri(90,150)}}}
  else a.sell.next=null}
 else if(mw&&(wd===2||wd===5)&&!(a.wb&&a.wb.o===half()&&a.wb.n>=2)&&s.day-(s.lastInBid??-99)>=6){ // stærri félög hringja sjálf
  const c=G.squad(s.user).filter(p=>ok(p)&&!(p.hap>s.day)&&(G.ambHappy(p)<42||p.itch>s.day||p.rc&&G.ambHappy(p)<60)).sort((x,y)=>G.ambHappy(x)-G.ambHappy(y))[0];
  if(c&&G.rand()<(c.nfs?.08:c.itch>s.day?.28:.16))starBid(c)}
 // nýtt mál: hlutkesti einu sinni í viku. Þegar það er ákveðið bíða skrifstofan og viðburðirnir þar til bilið er orðið nógu langt
 if(a.due){const p=ply(a.due.pid);if(!p||!ok(p)||p.inj||p.hap>s.day||G.ambHappy(p)>=52||s.day-a.due.day>40)a.due=null;
  else if(!a.open&&!a.sell){const e=G.evState&&G.evState();if(e)e.next=Math.max(e.next||0,s.day+3);if(s.off)s.off.next=Math.max(s.off.next||0,s.day+3);
   if(s.day-lastDec()>=10&&quiet()&&!(G.todayUserFixture&&G.todayUserFixture())){a.due=null;openCase(p)}}
  return}
 if(wd!==4||a.open||a.sell||s.day<a.next||s.day-s.manager.joined<75)return;
 const near=mw||nextAbroad()-s.day<50?1.5:1;
 const list=G.squad(s.user).filter(p=>ok(p)&&!(a.cd[p.id]>s.day)&&!(p.hap>s.day)&&!p.inj&&!a.prom.some(q=>q.pid===p.id)&&s.day-(p.boughtDay??-999)>200).map(p=>[p,G.ambHappy(p)]).filter(x=>x[1]<46).sort((x,y)=>x[1]-y[1]);
 if(list.length&&G.rand()<(.1+.3*(46-list[0][1])/46)*near)a.due={pid:list[0][0].id,day:s.day};
}
// Tölvulið: sá sem er vaxinn langt upp úr sínu félagi færist þrepi ofar (annars festast undrabörn hjá litlum félögum árum saman)
function climb(){
 const s=S();if(G.weekday(s.day)!==3||s.net)return;const open=new Set(G.COUNTRIES.filter(c=>G.windowAt(c.id,s.day)).map(c=>c.id));if(!open.size)return;
 const str=new Map(),st0=id=>{if(!str.has(id))str.set(id,strO(id));return str.get(id)},list=[];
 for(const p of s.players){if(p.c<0||p.c===s.user||p.loan||p.age<18||p.age>29||s.day-(p.boughtDay??-999)<200)continue;
  const ca=G.caOf(p),up=p.age<=22?Math.min(6,Math.max(0,p.pot-ca)*.2):0,ov=ca+up-st0(p.c);if(ov<8||G.rand()>.12+(ov-8)*.03)continue;list.push([p,ca,up])}
 for(const [p,ca,up] of G.shuffle(list).slice(0,12)){
  const cur=s.clubs[p.c],fee=Math.round(G.asking(p)*.9/1e4)*1e4,v=G.value(p);let best=null,bv=-1e9;
  for(const c of s.clubs){if(c.id===s.user||c.id===p.c||c.tier>1||!open.has(c.country)||c.rep<=cur.rep||c.tbud<Math.min(fee,v*.8)||c.bal<v*.8)continue;
   const x=st0(c.id);if(x<ca-6||x>ca+4+up||G.squad(c.id).length>=29)continue;const sc=x-ca+G.rf(0,7)+(c.country===p.nat?2:0);if(sc>bv){bv=sc;best=c}}
  if(!best)continue;const f=Math.min(fee,best.tbud);G.completeTransfer(p,best.id,f,G.fairWage(p,best.rep,best),G.ri(3,5));str.delete(best.id);str.delete(cur.id);
  if(ca>=72||cur.country==='isl')s.news.unshift({day:s.day,text:G.t('{player} joins {club}',{player:p.n,club:best.name})+' · '+mny(f)})}
}
const baseTick=G.dayTick;
if(baseTick)G.dayTick=()=>{baseTick();try{climb();day()}catch(e){console.warn('ambition',e)}};

// ósáttur leikmaður fer ekki af sama krafti í leikinn
const Base=G.Match;
if(Base)G.Match=class extends Base{constructor(x,y,o={}){super(x,y,o);try{const s=S();if(s&&!s.net&&s.user>=0)for(const q of this.p)if(q.pl.c===s.user&&q.pl.mad>s.day)q.e=Math.max(50,q.e-9)}catch(e){}}};

// ---------- Samningar: sá sem hefur vaxið upp úr félaginu semur öðruvísi ----------
const baseTalks=G.startTalks;
if(baseTalks)G.startTalks=(p,fee,renew=false)=>{
 if(!renew||!on()||p.c!==S().user)return baseTalks(p,fee,renew);
 const s=S();if(p.noR>s.day)return {ok:false,msg:T(`${p.n} vill ekki ræða nýjan samning að sinni.`,`${p.n} does not want to discuss a new contract for now.`)};
 const v=G.ambHappy(p,1);if(v<12&&p.age>=18&&G.ambOver(p,1)>13)return {ok:false,msg:T(`${p.n} ætlar ekki að framlengja. Félagið er orðið of lítið fyrir hann.`,`${p.n} will not extend. The club has become too small for him.`)};
 const r=baseTalks(p,fee,renew);if(!r.ok)return r;const tk=r.talks,want=p.age>=31?Math.min(G.ambWage(p),p.wage*1.35):G.ambWage(p),small=x=>x<1000?Math.round(x/10)*10:Math.round(x/50)*50;
 if(tk.demand>want){tk.demand=small(want);tk.min=Math.round(tk.demand*G.rf(.86,.95))}
 if(v<46&&p.age>=18){tk.demand=Math.max(tk.demand,small(want*(v<26?1:.9)));tk.min=Math.round(tk.demand*G.rf(.9,.97));tk.years=Math.min(2,tk.years);tk.maxY=2;tk.rc=clause(p);
  tk.note=T(`Hann horfir á stærra svið: mest tvö ár, og klásúla upp á ${mny(tk.rc)} fylgir samningnum.`,`He has his eye on a bigger stage: two years at most, and a release clause of ${mny(tk.rc)} comes with the deal.`)}
 return r};
const baseOffer=G.offerContract;
if(baseOffer)G.offerContract=(id,wage,years,role)=>{
 const s=S(),tk=(s.talks||[]).find(t=>t.id===id),p=tk&&ply(tk.pid);
 if(tk&&tk.maxY&&years>tk.maxY&&tk.status==='open'){tk.log=tk.log||[];tk.log.push({you:G.t('You offered {wage} per week ({years} years, {role}).',{wage:mny(wage),years,role:G.t(role)}),him:T(`${p.n} vill ekki binda sig lengur en í tvö ár.`,`${p.n} does not want to commit for more than two years.`)});return {ok:false,msg:T('Mest tvö ár.','Two years at most.')}}
 if(tk&&tk.rc&&tk.status==='open'&&p&&!canPay(p,wage)){const m=G.t('This would take you over your wage budget ({wb}/week).',{wb:mny(me().wbud)});tk.log=tk.log||[];tk.log.push({you:G.t('You offered {wage} per week ({years} years, {role}).',{wage:mny(wage),years,role:G.t(role)}),him:m});return {ok:false,msg:m}}
 const r=baseOffer(id,wage,years,role);
 if(r&&r.ok&&r.done&&tk.renew&&p){if(tk.rc){p.rc=tk.rc;p.hap=s.day+G.ri(200,280)}else delete p.rc;const a=s.amb;if(a&&a.open&&a.open.pid===p.id)a.open=null;if(a&&a.sell&&a.sell.pid===p.id)a.sell=null}
 return r};

// ---------- Endursöluprósenta ----------
const soPct=p=>p.age<=24?20:10;
G.sellOnBtn=b=>{const p=ply(b.pid);if(!p||!on()||p.age>27)return '';return `<button data-act="in:${b.id}:so">${T('Samþykkja','Accept')} ${mny(cut(b.fee))} + ${soPct(p)}% ${T('af næstu sölu','of his next sale')}</button>`};
const cut=f=>Math.round(f*.88/1e4)*1e4;
const baseIn=G.answerIncoming;
if(baseIn)G.answerIncoming=(id,ans,ask)=>{
 const s=S(),b=s.bids.find(x=>x.id===id),p=b&&ply(b.pid),mine=p&&p.c===s.user,hg=mine&&home(p),so=ans==='so';
 if(so&&b&&b.status==='pending')b.fee=cut(b.fee);
 const r=baseIn(id,so?'accept':ans,ask);
 if(mine&&b.status==='done'&&p.c!==s.user){const pct=(so?soPct(p):0)+(hg?10:0);if(pct)p.so={c:s.user,pct};delete p.rc;after(p);
  if(hg)r.msg+=' '+T(`Hann er uppalinn hjá ykkur: ${pct}% af næstu sölu fylgja.`,`He came through your academy: ${pct}% of his next sale comes with it.`)}
 else if(mine&&ans==='reject'&&b.star){const a=st();if(a.sell&&a.sell.pid===p.id&&b.fee>=G.value(p)){mor(p,-10);if(a.sell.left<=1){a.sell=null;sulk(p,40);p.itch=s.day+200;trust(-8);r.msg+=' '+T('Þú sagðir að hann mætti fara. Hann man það.','You said he could leave. He remembers that.')}}}
 return r};
// næsta sala: hlutur rennur til fyrra félags. Stjórn lítils félags heldur líka eftir stærri hluta af risasölu.
const baseMove=G.completeTransfer;
if(baseMove)G.completeTransfer=(p,to,fee,wage,years)=>{
 const s=S(),from=p.c>=0?s.clubs[p.c]:null,so=p.so;if(from&&from.id===s.user&&p.c!==to){delete p.hap;delete p.stay;delete p.mad;delete p.itch;delete p.noR}
 baseMove(p,to,fee,wage,years);
 if(from&&fee>0){const lim=G.tierEconomy(from.country,from.tier).tv*.8;if(fee>lim)from.tbud=Math.max(0,from.tbud-Math.round((fee-lim)*.3))}
 if(from&&from.id===s.user&&!s.net){const tv=G.tierEconomy(from.country,from.tier).tv,ex=fee-tv*1.5;if(ex>tv*.3){ // sala langt yfir ársveltu: stjórnin setur hluta í rekstur og unglingastarf
   const x=Math.round(ex*.5/1e4)*1e4,up=from.youth<5&&x>=tv*.15*from.youth;from.bal-=x;if(up)from.youth++;
   G.inbox({type:'board',title:T('Dagbjört skiptir sölunni','Dagbjört divides up the sale'),body:T(`Þetta er stærri upphæð en félagið veltir á heilu ári. Stjórnin setur ${mny(x)} í gamla reikninga, nýtt þak á félagsheimilið og unglingastarfið. „Þakið lak bara þegar rigndi,“ segir Hallvarður. „En það rigndi alltaf.“`,`This is more than the club turns over in a year. The board puts ${mny(x)} into old bills, a new roof for the clubhouse and the youth set-up. "It only leaked when it rained," says Hallvarður. "But it always rained."`)+(up?' '+T(`Akademían fer upp á stig ${from.youth}.`,`The academy moves up to level ${from.youth}.`):'')})}}
 if(so&&from&&fee>0&&from.id!==so.c){const c=s.clubs[so.c],x=Math.round(fee*so.pct/100/1e3)*1e3;from.bal-=x;c.bal+=x;c.tbud+=Math.round(x*.5);delete p.so;
  if(so.c===s.user&&!s.net)G.inbox({type:'bid',important:true,title:T(`Endursalan skilar sér: ${mny(x)}`,`The sell-on clause pays out: ${mny(x)}`),body:T(`${from.name} seldi ${G.nm(p.n,'þf')} til ${G.gen(s.clubs[to].name)} fyrir ${mny(fee)}. Þið áttuð ${so.pct}% í þeirri sölu.`,`${from.name} sold ${p.n} to ${s.clubs[to].name} for ${mny(fee)}. You owned ${so.pct}% of that sale.`)})}
 else if(so&&to===so.c)delete p.so;
};

// ---------- Viðmót ----------
const baseAct=G.evMsgAct;
G.evMsgAct=m=>{
 if(!m||!m.amb)return baseAct?baseAct(m):'';
 if(m.evDone)return `<div class="banner ok" style="margin-top:8px"><b>${G.t('Your decision')}:</b> ${esc(m.evRes||'')}</div>`;
 const s=S(),o=s.amb&&s.amb.open;if(!o||o.id!==m.evid)return `<div class="small mut">${G.t('This offer is closed.')}</div>`;
 return `<div style="display:flex;flex-direction:column;gap:6px;margin-top:10px">${options(o).map(x=>`<button data-act="amb:${o.id}:${x.k}" ${x.dis?'disabled':''} style="text-align:left;white-space:normal">${esc(x.l)} <span class="small mut">· ${esc(x.h)}</span></button>`).join('')}</div><div class="small mut" style="margin-top:6px"><a href="#" data-act="player:${o.pid}">${T('Skoða leikmanninn','View the player')}</a> · ${G.daysLeft?G.daysLeft(o.exp-s.day):''}</div>`
};
// spjald leikmanns: hvert stefnir hann og hvað finnst honum um félagið
G.ambChip=p=>{if(!on()||!ok(p))return '';const l=G.ambLevel(p);return `<span><span class="k">${G.t('Club size')}</span> <span class="mor" data-t="${l.t}">${esc(l.txt)}</span></span>`};
G.ambInfo=p=>{
 if(!on())return '';const s=S(),L=[];
 if(ok(p)){const over=G.ambOver(p),dif=Math.round(G.caOf(p)-strO(s.user,p)),v=G.ambHappy(p);
  if(v<46)L.push(T(`Hann er ${dif} stigum betri en byrjunarliðið að meðaltali og vill meira en félagið býður núna. Evrópukeppni, hærri laun eða sterkari hópur róa hann.`,`He is ${dif} points better than the average starter and wants more than the club offers now. European football, higher wages or a stronger squad would calm him.`));
  else if(over>-3&&p.age<=29)L.push(T('Hann fer að nálgast þakið á því sem félagið getur boðið.','He is getting close to the limit of what the club can offer.'));
  if(p.hap>s.day&&v>=46)L.push(T('Þið eruð sammála um framhaldið fram í ','You have an understanding until ')+G.fmtDate(p.hap,{month:'long',year:'numeric'})+'.');
  if(p.noR>s.day)L.push(T('Hann ræðir ekki nýjan samning eins og er.','He is not discussing a new contract at the moment.'));
  const a=s.amb;if(a&&a.sell&&a.sell.pid===p.id)L.push(T('Þið hafið samið um að hann fari fyrir rétt verð.','You have agreed that he may leave for the right price.'));
  for(const q of (a&&a.prom)||[])if(q.pid===p.id)L.push(promTxt(q));
  if(p.rc)L.push(T('Klásúla: ','Release clause: ')+mny(p.rc)+(p.hap>s.day?T(', gildir frá ',', active from ')+G.fmtDate(p.hap,{month:'long',year:'numeric'}):'')+'.')}
 if(p.so&&p.so.c===s.user&&p.c!==s.user)L.push(T(`Þið eigið ${p.so.pct}% í næstu sölu hans.`,`You own ${p.so.pct}% of his next sale.`));
 return L.length?`<div class="banner">${L.map(esc).join('<br>')}</div>`:''
};
const promTxt=q=>q.kind==='goal'?T(`Loforð: ${q.r}. sæti eða ofar í lok ${q.nx&&S().day<q.min?'næsta tímabils':'tímabils'}.`,`Promise: ${ord(q.r)} place or better at the end of ${q.nx&&S().day<q.min?'next season':'the season'}.`):T(`Loforð: tveir nýir í byrjunarliðsgæðum fyrir ${G.fmtDate(q.by,{day:'numeric',month:'long'})} (${Math.min(2,newOnes(q))}/2, ${q.ca-1}+ í einkunn).`,`Promise: two starters signed by ${G.fmtDate(q.by,{day:'numeric',month:'long'})} (${Math.min(2,newOnes(q))}/2, rated ${q.ca-1}+).`);
const baseHome=G.evHomeCard;
if(baseHome)G.evHomeCard=x=>{const r=baseHome(x);if(!on()||!S().amb)return r;const a=S().amb,L=[];for(const q of a.prom){const p=ply(q.pid);if(p)L.push([p,promTxt(q)])}
 if(a.sell){const p=ply(a.sell.pid);if(p)L.push([p,abroad()?T('Má fara fyrir rétt verð.','May leave for the right price.'):T('Fer þegar glugginn opnar, ef rétt tilboð kemur.','Leaves when the window opens, if the right offer comes.')])}
 return r+(L.length?`<div class="card"><h3>${G.t('Players’ future')}</h3><ul style="margin:0;padding:0;list-style:none">${L.map(([p,t])=>`<li class="small" style="padding:4px 0"><a href="#" data-act="player:${p.id}"><b>${esc(p.n)}</b></a><br>${esc(t)}</li>`).join('')}</ul></div>`:'')};
const baseSender=G.dashSender;
if(baseSender)G.dashSender=m=>m&&m.amb?{...baseSender({type:'contract'}),name:T('Skrifstofan þín, dyrnar opnar','Your office, door open')}:baseSender(m);
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return;const [a,x,y]=el.dataset.act.split(':');
 if(a==='amb'){const r=G.ambAnswer(x,y,false);if(r)G.toast(r);G.save();G.render();return}
});
})(globalThis.G);
