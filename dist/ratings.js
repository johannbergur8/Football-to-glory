// ratings.js — Einkunnir, þak (potential) og þróun leikmanna.
//  1) Geta raunverulegra leikmanna: grunnurinn í rosters2.js er reiknaður út frá markaðsvirði, sem vanmetur reynda menn og ofmetur þá yngstu.
//     realCa leiðréttir það eftir aldri og FIX er lítil handstillt tafla (okkar eigið mat, ekki úr gagnagrunnum annarra leikja).
//  2) Þak: potFor. Fer eftir aldri og því hve nálægt toppnum leikmaðurinn er þegar. 27 ára og eldri eru komnir á toppinn.
//  3) Þróun: growMonth (mánaðarlega) og yearPot (1. júlí). Spilatími, deildargæði, aðstaða og upplag ráða hraðanum. Sumir springa út, aðrir staðna.
//  4) Unglingar: youthPot. Hitastillir (lvl0) heldur meðalgetu hverrar deildar stöðugri áratugum saman.
//  5) Sýnileiki: potRange/potTxt = líklegt þak sem bil. Óvissan minnkar með aldri og betri yfirnjósnara.
// Allt er háð G.rand svo sami heimur verður til aftur með sama fræi; raunverulegir leikmenn fara í gegnum fixedRng og eru alltaf eins.
(function(G){
'use strict';
if(!G)return;
const S=()=>G.S,is=()=>G.lang==='is';
Object.assign(G.dict=G.dict||{},{'Pot.':'Þak','Potential':'Þak'});
const hash=(n,k)=>{let h=Math.imul((n+1)^(k||0)*7919,2654435761)>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;return (h>>>0)/4294967296};
G.pHash=hash;
const late=p=>p.pos==='GK'?2:0;              // markverðir þroskast og dala um tveimur árum síðar
const raw=p=>{const w=G.WEIGHTS[G.POS_GROUP[p.pos]];let s=0;for(const k in w)s+=w[k]*p.a[k];return s*5};

// ---------- Eiginleikar stilltir svo getan verði nákvæmlega sú sem beðið var um ----------
G.tune=(p,target)=>{
 const w=G.WEIGHTS[G.POS_GROUP[p.pos]];
 for(let i=0;i<14;i++){const diff=target-raw(p);if(Math.abs(diff)<.3)break;const sg=Math.sign(diff);let bk=null,be=Math.abs(diff)-.01;
  for(const k in w){const v=p.a[k]+sg;if(v<1||v>20)continue;const e=Math.abs(diff-sg*5*w[k]);if(e<be){be=e;bk=k}}
  if(!bk)break;p.a[bk]+=sg}
 return p
};

// ---------- 1) Geta raunverulegra leikmanna ----------
// stig ofan á grunninn (mest fjögur): menn sem markaðsvirði lýsir illa í efstu deildum
const FIX={'Harry Kane':2,'Joshua Kimmich':1.5,'Rodri|Barcelona':4,'Bruno Fernandes':1.5,'David Raya':1.5,'Virgil van Dijk':-1.5,'Alisson Becker':1.5,'Kevin De Bruyne':2,
 'Kylian Mbappé':1,'Erling Haaland':-.5,'Lamine Yamal':1.5,'Vítinha':1.5,'Pedri':2,'Ousmane Dembélé':1.5,'Khvicha Kvaratskhelia':1,'Achraf Hakimi':2,'Nuno Mendes':2,'Jamal Musiala':1.5,'Florian Wirtz':1.5,
 'Alessandro Bastoni':2,'Gianluigi Donnarumma':2,'Raphinha':3,'Nicolò Barella':1,'Rúben Dias':1,'Jules Koundé':1,'Martin Ødegaard':1,'Alexander Isak':1.5,'Lautaro Martínez':1,
 'Michael Olise':-2,'Elliot Anderson':-3.5,'Enzo Fernández':-2,'Dominik Szoboszlai':-1.5,'Morgan Rogers':-2.5,'João Pedro':-1.5,'Sandro Tonali':-1.5,'Morgan Gibbs-White':-2.5,'Igor Thiago':-2,
 'Mamadou Sangaré':-2,'Kevin Schade':-2,'Alex Scott':-1.5,'James Garner':-3,'Adam Wharton':-1,'Saïd El Mala':-1.5,'Bazoumana Touré':-1.5,'Yan Diomande':-1,'Antoine Semenyo':-1.5};
G.realCa=(n,age,pos,ca,country,club)=>{
 let t=ca;
 if(country!=='isl'){
  if(age>=30)t+=Math.min(3.8,(age-29)*.75)*G.clamp((ca-68)/10,0,1);          // reynsla kostar lítið á markaði en vinnur leiki
  else if(age<=21)t-=(22-age)*.9*G.clamp((ca-70)/10,0,1);                    // verðmiði unglinga er að hluta loforð um framtíðina
  t+=FIX[n+'|'+club]??FIX[n]??0;
 }
 return G.clamp(Math.round(t+G.gauss(0,.6)),ca<20?10:20,95)
};

// ---------- 2) Þak ----------
const GAP={16:16,17:15.5,18:14,19:11.5,20:9.5,21:7.5,22:5.5,23:4,24:2.5,25:1.5,26:.7},SD={16:5,17:5,18:4.6,19:4.2,20:3.8,21:3.3,22:2.8,23:2.3,24:1.6,25:1,26:.6};
const room=ca=>G.clamp((98-ca)/26,.12,1);      // því nær toppnum, því minna er eftir
G.potFor=(p,ca)=>{
 const a=Math.max(16,p.age-late(p)),z=G.gauss(0,1),r=G.rand();if(a>=27)return ca;
 let g=GAP[a]+SD[a]*z;if(a<=22&&r<.05)g+=3+9*(.05-r)/.05*G.clamp((23-a)/4,.3,1); // einn af hverjum tuttugu er sérstakt efni
 return G.clamp(Math.round(ca+Math.max(0,g)*room(ca)),ca,97)
};

// lágmarksþak hjá nokkrum ungum mönnum sem eru þegar í fremstu röð í sínum árgangi (okkar mat)
const TOP={'Lamine Yamal':96,'Pau Cubarsí':92,'Estêvão':92,'Désiré Doué':92,'João Neves':92,'Warren Zaïre-Emery':91,'Kenan Yıldız':92,'Arda Güler':91,'Ayyoub Bouaddi':91,'Dean Huijsen':90,'Leny Yoro':89,
 'Endrick':90,'Franco Mastantuono':89,'Lennart Karl':90,'Rio Ngumoha':89,'Geovany Quenda':89,'Kobbie Mainoo':89,'Nico Paz':90,'Luka Vušković':90,'Yan Diomande':91,'Orri Óskarsson':82,'Hákon Arnar Haraldsson':80,'Viktor Daðason':82,'Max Dowman':91};
G.realPot=p=>{const t=TOP[p.n];if(t&&p.age<=23&&p.pot<t)p.pot=t;return p};

// ---------- 3) Þróun ----------
const RATE={16:.023,17:.024,18:.025,19:.026,20:.027,21:.028,22:.029,23:.029};
const DEC={29:.7,30:1.2,31:1.7,32:2.3,33:2.9,34:3.3,35:3.5};
let pc={day:-1,m:null};
const played=c=>{const s=S();if(pc.day!==s.day||pc.s!==s){const m={};for(const l of s.leagues)for(const id of l.clubs)m[id]=(l.table[id]||{}).p||0;pc={day:s.day,m,s}}return pc.m[c.id]||0};
// hlutfall deildarleikja sem leikmaðurinn hefur spilað (0–1); í byrjun tímabils vegur miðjan þyngst
G.playShare=p=>{const c=p.c>=0?S().clubs[p.c]:null;if(!c)return .2;const n=played(c),ap=p.st?p.st.apps:0;return G.clamp((ap+2)/(n+4),0,1)};
// færir getuna um d stig að jafnaði; heiltölur í eiginleikum, svo afgangurinn ræðst af hlutkesti
function shift(p,d,focus){
 const w=G.WEIGHTS[G.POS_GROUP[p.pos]],keys=Object.keys(w),sg=Math.sign(d);let left=Math.abs(d);
 for(let i=0;i<8&&left>.02;i++){
  let k=null;
  if(sg>0&&focus&&p.pos!=='GK'&&G.chance(.6)){const f=focus.filter(x=>w[x]);if(f.length)k=G.pick(f)}
  else if(sg<0&&p.age>29&&w.pac&&G.chance(.4))k='pac';
  if(!k){let r=G.rand()*keys.length;k=keys[Math.floor(r)];if(G.chance(.4)){r=G.rand();for(const q of keys){r-=w[q];if(r<=0){k=q;break}}}}
  const v=p.a[k]+sg,st=5*w[k];if(v<1||v>20)continue;
  if(left>=st||G.rand()<left/st)p.a[k]=v;
  left-=st
 }
}
G.growMonth=(p,club,focus,trMul)=>{
 const s=S(),ca=G.caOf(p),a=p.age-late(p),gap=p.pot-ca,mine=club&&p.c===s.user&&!s.net;let d;
 if(a<=23){
  const sh=G.playShare(p),play=a<=19?.8+.4*sh:.55+.8*sh;
  // betri leikmaður en deildin í kring um hann hættir að læra: hann verður að fara annað til að ná þakinu
  const lev=club?G.clamp(1.12-Math.max(0,ca-club.str)*.05,.25,1.12):.4;
  d=gap>0?gap*(RATE[Math.max(16,a)]||.036)*play*lev*(club?(.85+.06*club.fac)*([1,.92,.78,.68,.58][club.tier]||.55):.7)*(.75+.5*hash(p.id,1)):gap*.1;d=Math.min(d,.95);if(d>0&&!mine&&club&&s.user>=0&&!s.net){const u=s.clubs[s.user];if(u.country===club.country&&u.tier===club.tier)d*=1.15}
  // springur út eða staðnar: um 25% líkur á ári. Spilatími og frammistaða ráða mestu um hvort verður; flestir ná ekki alveg þakinu
  if(p.c>=0&&G.rand()<.024){const good=p.st.apps>4&&p.st.rt/p.st.apps>7.15?.12:0,up=G.rand()<.1+.5*sh+good,m=(1.5-Math.log(1-G.rand()*.98)*(up?2:2.6))*(up?room(p.pot):1);
   const was=p.pot;p.pot=G.clamp(Math.round(p.pot+(up?m:-m)),ca,97);if(mine&&Math.abs(p.pot-was)>=3&&G.potNews)G.potNews(p,up)}
 }else if(a<=28)d=G.clamp(gap*.05,-.6,.7);
 else d=G.clamp(gap*.14,-1.4,.3);
 if(mine){ // starfslið og æfingar
  if(d>0)d*=(a<=23&&G.staffMul?G.staffMul('assistant'):1)*(trMul?trMul.up:1);else d*=trMul?trMul.dn:1;
  // áhersla í æfingum færir líka til eiginleika hjá fullmótuðum mönnum án þess að getan breytist
  if(focus&&p.pos!=='GK'&&a>23&&G.rand()<.2){const t0=raw(p);shift(p,.8,focus);if(raw(p)>t0)shift(p,t0-raw(p))}}
 if(Math.abs(d)>.02)shift(p,d,focus)
};
// 1. júlí: allir ári eldri. Ónýtt þak fyrnist og eldri menn dala. Hitastillirinn (offset) dregur örlítið úr eða bætir við hjá tölvuliðum
G.yearPot=p=>{
 const s=S(),ca=G.caOf(p),a=p.age-late(p),cl=p.c>=0?s.clubs[p.c]:null,o=cl&&p.c!==s.user&&!s.net?G.clamp(offset(cl)*.3,-1.4,1.1):0;let q=p.pot;
 if(a<=22)q+=G.gauss(0,1.2)+o;
 else if(a<=26)q=ca+(q-ca)*(q>ca?[.75,.6,.5,.4][a-23]:1)+G.gauss(0,1)+o;
 else if(a<=28)q=(q+ca)/2+G.gauss(-.1,1)+o;
 else q=Math.min(q,ca+1)-(DEC[Math.min(35,a)]||3.5)*(.55+.9*hash(p.id,2))+G.gauss(0,.7)+o;
 p.pot=G.clamp(Math.round(q),a<=22?Math.min(ca,97):20,97)
};

// ---------- 4) Unglingar og hitastillir ----------
const lgMean=(l,skip)=>G.avg(l.clubs.filter(id=>id!==skip).map(id=>G.clubFull(id)));
G.levelInit=()=>{const s=S();if(!s||s.net)return;s.lvl0={};const c=s.user>=0?s.clubs[s.user]:null;for(const l of s.leagues)s.lvl0[l.id]=+(lgMean(l,s.user)+(c&&l.clubs.includes(c.id)?1.2:0)).toFixed(1)}; // keppinautar þínir eflast örlítið með árunum
let th={k:'',o:{}};
const offset=club=>{const s=S();if(!s.lvl0)return 0;const key=s.seed0+':'+Math.floor(s.day/30);if(th.k!==key||th.s!==s)th={k:key,o:{},s};const l=G.leagueOf(club);if(!l||s.lvl0[l.id]==null)return 0;
 return th.o[l.id]??(th.o[l.id]=G.clamp((s.lvl0[l.id]-lgMean(l,s.user))*1.6,-7,7))};
const expo=m=>-Math.log(1-G.rand()*.9999)*m;
// líkur á gersemi í hverjum unglingi; akademía notandans telur miklu meira en hjá tölvuliðum
G.gemChance=club=>{const mine=S()&&club.id===S().user;return mine?[.015,.015,.028,.05,.09,.14][club.youth]||.015:club.country==='isl'?.01:.012};
G.youthPot=(p,club)=>{
 const ca=G.caOf(p),mine=club.id===S().user,small=club.tier===0&&G.country(club.country).strength<.9?4:0,base=club.str-9.5+small+club.youth*1.6+offset(club)*(mine?0:1);
 let q=base+G.gauss(0,4.5);if(G.rand()<.06)q+=expo(5);
 if(G.rand()<G.gemChance(club)){const isl=club.country==='isl';q=Math.max(q,Math.max(isl?60:63,club.str+6)+expo(mine&&club.youth>=4?10:isl?8:8.5));G.tune(p,Math.min(62,ca+G.ri(3,9)))}
 return G.clamp(Math.round(q),G.caOf(p)+4,96)
};

// ---------- 5) Hvert stefnir hann? ----------
G.potRange=p=>{
 const k=G.knows?G.knows(p):100;if(k<60)return null;
 const a=p.age-late(p),ca=G.caOf(p);if(a>=29)return {t:'down'};if(a>=27||p.pot-ca<2&&a>=24)return {t:'peak'};
 const mine=S()&&p.c===S().user,lvl=G.staff&&S().user>=0&&!S().net?G.staff().scout:1,w=(a<=18?7:a<=20?5.5:a<=22?4:a<=24?3:2)*(1.25-.15*(lvl-1))*(mine?1:1.2),off=(hash(p.id,3)-.5)*w*1.2;
 const lo=Math.max(ca,Math.round(p.pot+off-w)),hi=Math.min(98,Math.max(lo+1,Math.round(p.pot+off+w)));return {t:'up',lo,hi}
};
G.potTxt=p=>{const r=G.potRange(p);return !r?'?':r.t==='down'?'↘':r.t==='peak'?'—':r.lo+'–'+r.hi};
G.potTip=p=>{const r=G.potRange(p);return !r?(is()?'Óþekkt. Sendu njósnara.':'Unknown. Send a scout.'):r.t==='down'?(is()?'Á niðurleið vegna aldurs.':'Declining with age.'):r.t==='peak'?(is()?'Kominn á toppinn sinn.':'At his peak.'):
 (is()?`Líklegt þak: ${r.lo}–${r.hi}. Betri yfirnjósnari þrengir bilið.`:`Likely ceiling: ${r.lo}–${r.hi}. A better chief scout narrows the range.`)};
G.potSort=p=>{const r=G.potRange(p);return !r?0:r.t==='down'?G.caOf(p)-1:r.t==='peak'?G.caOf(p):(r.lo+r.hi)/2};
G.potNews=(p,up)=>{const n=p.n,s=S(),T=(a,b)=>is()?G.pair(a,b):G.pair(b,a);if(s._potN&&s.day-s._potN<25)return;s._potN=s.day;
 G.inbox({type:'youth',title:up?T(`${n} tekur stórt stökk`,`${n} takes a big leap`):T(`${n} hefur staðnað`,`${n} has stalled`),
  body:up?T('Þjálfararnir telja nú að hann geti náð lengra en áður var haldið. Spilatími í hverri viku heldur honum á réttri leið.','The coaches now believe he can go further than they first thought. Regular minutes will keep him on track.')
   :T('Þjálfararnir hafa lækkað matið á því hversu langt hann nær. Reglulegur spilatími, líka að láni, er besta lyfið.','The coaches have lowered their view of how far he can go. Regular minutes, on loan if need be, are the best medicine.')})};

// ---------- Eldri vistanir: þak sem stenst ekki aldur er lagað einu sinni ----------
G.fixPots=()=>{
 const s=S();if(!s||s.rt)return;s.rt=1;
 for(const p of s.players){const ca=G.caOf(p),a=Math.max(16,p.age-late(p));for(const k in p.a)if(p.a[k]%1)p.a[k]=Math.round(p.a[k]);
  if(a>=27)p.pot=G.caOf(p);else{const mx=(GAP[a]+SD[a]*2.4)*room(ca);p.pot=G.clamp(Math.round(ca+Math.min(mx,Math.max(0,p.pot-ca)*.85)),ca,97)}}
 if(!s.net)G.levelInit()
};
const wrap=k=>{const b=G[k];if(b)G[k]=(...x)=>{const r=b(...x);if(r&&S()&&!S().net)try{G.fixPots()}catch(e){console.warn('ratings',e)}return r}};
wrap('load');wrap('loadData');
const baseNew=G.newGame;
if(baseNew)G.newGame=o=>{const s=baseNew(o);if(s){s.rt=1;G.levelInit()}return s}; // difficulty.js vistar á eftir
})(globalThis.G);
