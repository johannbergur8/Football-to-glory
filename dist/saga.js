// saga.js — Söguleg tímabil: hægt að hefja feril hvaða ár sem er frá 1990.
//  • Rétt lið í réttum deildum það ár (saga-eng.js, saga-isl.js), í áætlaðri styrkleikaröð.
//  • Reglur þess tíma: tvær skiptingar fram til 1994, þrjár til 2021, fimm eftir það. Engir félagaskiptagluggar fyrir 2002,
//    aðeins lokadagur að vori (sumardeildir: að hausti). Deildir heita því sem þær hétu og Evrópukeppnirnar líka.
//  • Peningar þess tíma: allar upphæðir eru sýndar á verðlagi ársins (G.eraM). Hagkerfið sjálft er óbreytt undir niðri.
//  • Lönd sem engin söguleg gögn eru til um nota lið dagsins í dag með skálduðum leikmönnum.
// Vistun: s.hist={y: byrjunarár, cc: land, e: veldi á verðlagsstuðulinn}. Nútímaferlar (ekkert s.hist) eru alveg ósnertir.
(function(G){
'use strict';
if(!G)return;
const S=()=>G.S,is=()=>G.lang==='is';
// félög sem eru ekki í deildunum í dag: [skammstöfun, aðallitur, aukalitur]
const CLUBS={
 'Accrington Stanley':['ACC','#c8102e','#ffffff'],'Barnet':['BNT','#f5a300','#111111'],'Bristol Rovers':['BRR','#0055a5','#ffffff'],'Bury':['BRY','#ffffff','#0b1f3a'],
 'Cambridge United':['CAM','#f9a01b','#111111'],'Carlisle United':['CRL','#0e4c92','#ffffff'],'Cheltenham Town':['CHT','#c8102e','#ffffff'],'Chester City':['CHR','#0057b8','#ffffff'],
 'Chesterfield':['CHF','#1c4f9c','#ffffff'],'Colchester United':['COL','#0055a5','#ffffff'],'Crawley Town':['CRA','#c8102e','#ffffff'],'Crewe Alexandra':['CRE','#d71920','#ffffff'],
 'Dagenham & Redbridge':['DAG','#c8102e','#1f3a93'],'Darlington':['DAR','#111111','#ffffff'],'Fleetwood Town':['FLE','#d6001c','#ffffff'],'Forest Green Rovers':['FGR','#7ed957','#111111'],'Gillingham':['GIL','#0b3d91','#ffffff'],
 'Grimsby Town':['GRI','#111111','#ffffff'],'Hartlepool United':['HAR','#0072ce','#ffffff'],'Hereford United':['HER','#ffffff','#111111'],'Macclesfield Town':['MAC','#1e4fa3','#ffffff'],
 'Milton Keynes Dons':['MKD','#ffffff','#c8102e'],'Morecambe':['MOR','#c8102e','#ffffff'],'Notts County':['NOT','#111111','#ffffff'],'Oldham Athletic':['OLD','#0053a0','#ffffff'],
 'Rochdale':['ROC','#0b3d91','#111111'],'Rushden & Diamonds':['RUS','#ffffff','#1f3a93'],'Scunthorpe United':['SCU','#7b1e3a','#6cabdd'],'Shrewsbury Town':['SHR','#0b4ea2','#ffb612'],
 'Southend United':['SEN','#0b1f5c','#ffffff'],'Swindon Town':['SWI','#dc241f','#ffffff'],'Torquay United':['TOR','#ffd700','#1f3a93'],'Tranmere Rovers':['TRA','#ffffff','#0a4595'],
 'Walsall':['WAL','#d71920','#ffffff'],'Wimbledon':['WMB','#1a2a8a','#ffd200'],'Yeovil Town':['YEO','#0b6e3b','#ffffff'],'York City':['YOR','#c8102e','#1d2951']};
// hvað deildirnar hétu: [gildir fram að (ekki með) ári, heiti]. Styrktarheitum er sleppt.
const LN={
 eng:[[[1992,'First Division'],[9999,'Premier League']],[[1992,'Second Division'],[2004,'First Division'],[9999,'Championship']],[[1992,'Third Division'],[2004,'Second Division'],[9999,'League One']]],
 isl:[[[1997,'1. deild'],[2022,'Úrvalsdeild'],[9999,'Besta deild']],[[1997,'2. deild'],[2022,'1. deild'],[9999,'Lengjudeild']],[[1997,'3. deild'],[9999,'2. deild']]]};
const leagueName=(cc,tier,y)=>{const l=LN[cc]&&LN[cc][tier];if(!l)return null;return (l.find(x=>y<x[0])||l[l.length-1])[1]};
const DATA=cc=>cc==='eng'?G.SAGA_ENG:cc==='isl'?G.SAGA_ISL:null;
const cross=cc=>!!G.country(cc).season.cross;
// „í dag“: tímabilið 2025/26, á Norðurlöndum 2026
const NOW=cc=>cross(cc)?2025:2026;
G.sagaNow=NOW;
// söguleg byrjunarár sem hægt er að velja í landinu (nýjast fyrst); tómt ef engin gögn
G.sagaYears=cc=>{const D=DATA(cc);if(!D)return [];const out=[];for(let y=NOW(cc)-1;y>=1990;y--)if(D.t[y])out.push(y);return out};
G.sagaCountries=()=>G.COUNTRIES.filter(c=>G.sagaYears(c.id).length).map(c=>c.id);
// deildir landsins tímabilið y: [{name, teams, clubs:[[nafn, stutt, litur, litur]]}] eða null (þá gilda lið dagsins í dag)
G.sagaTiers=(cc,y)=>{
 const D=DATA(cc);if(!D||!D.t[y]||y>=NOW(cc))return null;
 const cur=new Map();for(const t of G.country(cc).tiers)for(const c of t.clubs||[])cur.set(c[0],c);
 return D.t[y].map((ids,tier)=>({name:leagueName(cc,tier,y)||G.country(cc).tiers[tier].name,teams:ids.length,f:D.f&&D.f[y]&&D.f[y][tier]||null,
  clubs:ids.map(i=>{const n=D.c[i],c=cur.get(n);if(c)return c;const x=(D.k&&D.k[n])||CLUBS[n];return x?[n,x[0],x[1],x[2]]:[n,n.replace(/[\s.\-&/]/g,'').slice(0,3).toUpperCase(),'#3f4a5a','#ffffff']})}))};
G.sagaLeagueName=leagueName;
// ---- hópar fyrri ára (saga-isl-p.js, saga-eng-p.js; sóttar aðeins þegar sögulegt ár er valið) ----
// P: 'nafn;fæðingarár;staða/aukastaða;þjóð;efni 0–9' í einni runu, skilið að með |. S[ár][félag]: [leikmannsnúmer, geta miðað við liðið, …].
// Staða er nákvæm (DC, ML…) eða aðeins gróf: D vörn, B bakvörður, M miðja, W kantur, F sókn, X óþekkt. Grófar stöður raðast þar sem hópinn vantar mann.
const PF={eng:'saga-eng-p.js',isl:'saga-isl-p.js'},pl={},PV=()=>{const e=typeof document!=='undefined'&&document.querySelector('script[src*="saga.js"]');return e?(e.getAttribute('src').split('?')[1]||''):''};
G.sagaLoad=cc=>{if(!PF[cc]||typeof document==='undefined'||(G.SAGA_P&&G.SAGA_P[cc]))return Promise.resolve();
 return pl[cc]||(pl[cc]=new Promise((ok,no)=>{const e=document.createElement('script');e.src=PF[cc]+'?'+PV();e.onload=()=>ok();e.onerror=()=>{delete pl[cc];e.remove();no(new Error(PF[cc]))};document.head.append(e)}))};
// styrkur liðs: meðalgeta deildarinnar + munur félagsins samkvæmt raunverulegum stigum þess (f í saga-*.js). Neðri deildir á Íslandi eru lægri.
G.sagaStr=(cc,tier,off)=>G.tierEconomy(cc,tier).caMean+off-(cc==='isl'?[0,6,11][tier]||0:0);
// Þak ungra leikmanna ræðst af því hve góðir þeir urðu í raun: hæsta geta síðar á ferlinum í gögnunum, eða hve þekktir þeir urðu (efni 0–9)
// ef ferillinn var annars staðar. Örlítið svigrúm er ofan á, og einn af hverjum þrjátíu óþekktum fær óvænt tækifæri.
let PK=null,pkN=-1;
const peaks=()=>{const n=Object.keys(G.SAGA_P||{}).length;if(PK&&pkN===n)return PK;PK=new Map();pkN=n;
 for(const cc in G.SAGA_P){const X=G.SAGA_P[cc],D=DATA(cc);if(!X.L)X.L=X.P.split('|');X.K=X.K||X.L.map(q=>q.split(';').slice(0,2).join('|'));
  for(const y in X.S){const T=D.t[y];if(!T)continue;const st={};T.forEach((ids,k)=>{const g=G.GEN_MEAN&&G.GEN_MEAN[cc+k];ids.forEach((id,i)=>st[id]=G.sagaStr(cc,k,D.f?D.f[y][k][i]:0)+(g!=null?g-G.tierEconomy(cc,k).caMean:0))});
   for(const id in X.S[y]){if(st[id]==null)continue;const l=X.S[y][id];for(let i=0;i<l.length;i+=2){const k=X.K[l[i]];let a=PK.get(k);if(!a)PK.set(k,a=[]);a.push(+y,st[id]+l[i+1])}}}}
 return PK};
const hash=t=>{let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return ((h^h>>>15)>>>0)/4294967296};
G.sagaPot=(cc,n,b,y,ca,z)=>{const age=y-b;if(age>=27)return 0;let m=ca;const l=peaks().get(n+'|'+b);if(l)for(let i=0;i<l.length;i+=2)if(l[i]>y&&l[i+1]>m)m=l[i+1];
 if(z>=2&&age<=24)m=Math.max(m,68+2.6*z);
 if(age+NOW(cc)-1-y<24)return -Math.round(m);        // ferillinn er enn á byrjunarreit í gögnunum: þetta er þá aðeins lágmark
 const h=hash(n+b),w=age<=20?4:age<=22?3:age<=24?2:1;m+=h*w;
 if(age<=21&&hash(b+n)<1/30)m=Math.max(m,Math.min(85,m+4+h*4));
 return Math.max(ca,Math.min(96,Math.round(m)))};
const WANT={GK:2,DC:4,DL:2,DR:2,DM:2,MC:4,ML:2,MR:2,AM:2,ST:4},GEN={D:['DC','DR','DL'],B:['DR','DL'],M:['MC','DM','AM','MR','ML'],W:['MR','ML'],F:['ST'],X:['DC','MC','ST','DR','DL','DM','MR','ML','AM']};
const NEAR={DC:'DR',DR:'DC',DL:'DC',DM:'MC',MC:'DM',ML:'MR',MR:'ML',AM:'MC',ST:'AM'};
G.sagaSquad=(cc,tier,name,y,str)=>{
 const X=G.SAGA_P&&G.SAGA_P[cc],D=DATA(cc);if(!X||!D)return null;if(!X.L)X.L=X.P.split('|');
 const l=X.S[y]&&X.S[y][D.c.indexOf(name)];if(!l||l.length<16)return null; // færri en 8 þekktir: skáldaður hópur
 const n={},row=[];for(let i=0;i<l.length;i+=2){const q=X.L[l[i]].split(';');const [p1,...p2]=q[2].split('/');row.push({n:q[0],b:+q[1],p:p1,p2:p2.join('/'),t:q[3]||cc,z:+q[4]||0,r:l[i+1]});if(!GEN[p1]&&y-q[1]>=18)n[p1]=(n[p1]||0)+1}
 // 16 og 17 ára menn eru aftast í hverjum hópi og breyta ekki stöðum hinna
 for(const o of row)if(!GEN[o.p]){if(y-o.b<18)n[o.p]=(n[o.p]||0)+1}else{const c=GEN[o.p].slice().sort((a,b)=>(n[a]||0)/WANT[a]-(n[b]||0)/WANT[b])[0];o.g=1;o.p=c;n[c]=(n[c]||0)+1}
 return row.map(o=>{const ca=Math.max(20,Math.min(94,Math.round(str+o.r)));return [o.n,o.p,o.g?NEAR[o.p]:o.p2,y-o.b,o.t.length===3?o.t:'oth:'+(o.t==='?'?'':o.t),ca,G.sagaPot(cc,o.n,o.b,y,ca,o.z)].join(';')}).join('|')};
// ---- hvaða tímabil er í gangi (byrjunarár tímabils í deild notandans) ----
const hist=()=>{const s=S();return s&&s.hist?s.hist:null};
G.histY=()=>{const h=hist();return h?h.y:null};
const seasonY=()=>{const s=S();if(!s)return 9999;const c=s.user>=0?s.clubs[s.user]:null,lg=c&&G.leagueOf(c);if(lg&&lg.season)return lg.season;const [y,mo]=G.ymd(s.day);return mo<7?y-1:y};
G.sagaSeasonY=seasonY;
// ---- skiptingar: 2 fram til 1994, 3 til 2021, 5 eftir það ----
G.eraSubs=()=>{if(!hist())return 5;const y=seasonY();return y<1995?2:y<2022?3:5};
// ---- verðlag: upphæðir sýndar á verðlagi ársins. Viðmið: 2025 = 1. ----
const IDX=[[1988,.018],[1990,.022],[1992,.03],[1995,.05],[1998,.085],[2000,.11],[2003,.15],[2005,.18],[2008,.27],[2010,.31],[2013,.42],[2015,.52],[2017,.68],[2019,.8],[2021,.82],[2023,.92],[2025,1]];
const idxAt=yf=>{if(yf>=2025)return 1;if(yf<=IDX[0][0])return IDX[0][1];for(let i=1;i<IDX.length;i++)if(yf<=IDX[i][0]){const a=IDX[i-1],b=IDX[i];return a[1]+(b[1]-a[1])*(yf-a[0])/(b[0]-a[0])}return 1};
let mDay=-1,mVal=1,mS=null;
G.eraM=()=>{const s=S(),h=s&&s.hist;if(!h)return 1;if(s===mS&&s.day===mDay)return mVal;const [y,mo]=G.ymd(s.day);mS=s;mDay=s.day;return mVal=Math.pow(idxAt(y+(mo-1)/12),h.e||1)};
G.eraIdx=idxAt;
// ---- tímabil á Íslandi áður fyrr: styttra mót, seinna af stað ----
{const b=G.seasonDates;if(b)G.seasonDates=(cc,y)=>{if(cc==='isl'&&y<2022){const m=y<2008?[[5,20],[9,25]]:[[5,3],[9,28]];return {start:G.day(y,...m[0]),end:G.day(y,...m[1])}}return b(cc,y)}}
// ---- félagaskipti fyrir 2002: enginn gluggi, aðeins lokadagur ----
// vetrardeildir: lokað frá 25. mars fram til 1. júní. Sumardeildir: lokað frá 1. ágúst til 14. október.
const W0=()=>G.day(2002,7,1);
function oldMarket(cc,day){
 const [y,mo,d]=G.ymd(day);let o,cl;
 if(cross(cc)){const yy=mo>=6?y:y-1;o=G.day(yy,6,1);cl=G.day(yy+1,3,25)}
 else{const yy=mo>10||(mo===10&&d>=15)?y:y-1;o=G.day(yy,10,15);cl=G.day(yy+1,7,31)}
 return {name:'Open market',o,cl,open:cross(cc)?[6,1]:[10,15],close:cross(cc)?[3,25]:[7,31]}}
if(G.windowAt){const b=G.windowAt;G.windowAt=(cc,day)=>{if(day>=W0())return b(cc,day);const w=oldMarket(cc,day);return day>=w.o&&day<=w.cl?w:null}}
if(G.nextWindow){const b=G.nextWindow;G.nextWindow=(cc,day)=>{if(day>=W0())return b(cc,day);
 // markaðurinn opnar næst daginn sem þetta tímabil hans er úti; þegar gluggakerfið tekur við 2002 gildir það
 const [yo]=G.ymd(oldMarket(cc,day).o),no=cross(cc)?G.day(yo+1,6,1):G.day(yo+1,10,15);return no>=W0()?b(cc,W0()-1):oldMarket(cc,no)}}
// ---- Evrópukeppnir hétu annað ----
const EURO_OLD={ucl:[[1992,'Evrópukeppni meistaraliða','European Cup']],uel:[[2009,'UEFA-bikarinn','UEFA Cup']],uecl:[[1999,'Evrópukeppni bikarhafa','Cup Winners\' Cup'],[2021,'Intertoto-keppnin','Intertoto Cup']]};
if(G.cupName){const b=G.cupName;G.cupName=c=>{if(c&&c.kind==='euro'&&!c.nm&&hist()){const l=EURO_OLD[c.eid],x=l&&l.find(q=>c.season<q[0]);if(x)return is()?x[1]:x[2]}return b(c)}}
// ---- tímabilaskipti: deildin fær það heiti sem hún bar það ár (kallað úr career.js) ----
G.sagaSeason=(lg,y)=>{if(!hist()||!lg)return;const n=leagueName(lg.country,lg.tier,y);if(n)lg.name=n};
// ferlar sem hófust fyrir 2000 í útgáfu 3.10 telja dagana neikvætt: þar þýddi intl=0 „enn í landsliði“
for(const k of ['load','loadData']){const b=G[k];if(b)G[k]=(...a)=>{const r=b(...a),s=S();if(s&&s.hist&&s.ep==null)for(const p of s.players)if(!p.intl)delete p.intl;return r}}
Object.assign(G.dict=G.dict||{},{'Open market':'Opinn markaður'});
})(globalThis.G=globalThis.G||{});
