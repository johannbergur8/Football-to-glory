// Grunnföll: slembital, dagsetningar, snið og þýðingar.
(function(G){
'use strict';
// Slembital með fræi svo sami heimur verði til aftur
let seed=1;
G.seedRng=s=>{seed=(s>>>0)||1};
G.rngState=()=>seed;
G.rand=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
G.ri=(a,b)=>a+Math.floor(G.rand()*(b-a+1));
G.rf=(a,b)=>a+G.rand()*(b-a);
G.pick=a=>a[Math.floor(G.rand()*a.length)];
G.chance=p=>G.rand()<p;
G.gauss=(m=0,s=1)=>{let u=0,v=0;while(!u)u=G.rand();while(!v)v=G.rand();return m+s*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
G.clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
G.shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(G.rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
G.sum=a=>a.reduce((s,x)=>s+x,0);
G.avg=a=>a.length?G.sum(a)/a.length:0;

// Íslenska er sjálfgefin ef vafrinn kann hana eða tölvan er stillt á íslenskan tíma
G.guessIs=()=>{try{return (navigator.languages||[navigator.language]).some(l=>/^is\b/i.test(l))||/Reykjavik/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)}catch(e){return false}};
// Dagar: heiltala, dagar frá 1. janúar 2000 (UTC)
const EPOCH=Date.UTC(2000,0,1);
// Söguleg tímabil telja dagana frá eldri núllpunkti (S.ep dögum fyrr) svo dagatalan sé aldrei neikvæð: víða þýðir 0 „aldrei“.
G.EP_HIST=7308; // heilar vikur, til 29. desember 1979
const ep=()=>G._ep!=null?G._ep:G.S&&G.S.ep||0;
G.day=(y,m,d)=>Math.round((Date.UTC(y,m-1,d)-EPOCH)/864e5)+ep();
G.dateOf=n=>new Date(EPOCH+(n-ep())*864e5);
G.ymd=n=>{const d=G.dateOf(n);return [d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()]};
G.weekday=n=>G.dateOf(n).getUTCDay(); // 0 sunnudagur
const IS_M=['janúar','febrúar','mars','apríl','maí','júní','júlí','ágúst','september','október','nóvember','desember'],IS_D=['sun.','mán.','þri.','mið.','fim.','fös.','lau.'];
G.fmtDate=(n,opt={weekday:'short',day:'numeric',month:'short',year:'numeric'})=>{
 const d=G.dateOf(n);
 if(G.lang==='is'){const m=IS_M[d.getUTCMonth()],mm=opt.month==='short'?m.slice(0,3)+(m.length>3?'.':''):m;
  return [opt.weekday?IS_D[d.getUTCDay()]:'',opt.day?d.getUTCDate()+'.':'',opt.month?mm:'',opt.year?d.getUTCFullYear():''].filter(Boolean).join(' ')}
 try{return new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',...opt}).format(d)}catch{return d.toISOString().slice(0,10)}
};

// Gjaldmiðlar (gildi geymd í evrum)
G.fx={EUR:[1,'€'],GBP:[.8339,'£'],USD:[1.088,'$'],ISK:[136.8,'kr.']};
G.currency='EUR';
// m: verðlagsstuðull (söguleg tímabil, saga.js); sjálfgefið verðlag dagsins í leiknum
G.money=(eur,short=true,m)=>{
 const [r0,sym]=G.fx[G.currency]||G.fx.EUR,r=r0*(m??(G.eraM?G.eraM():1)),v=eur*r,a=Math.abs(v),sign=v<0?'−':'';
 let s;
 const trim=x=>{x=x.includes('.')?x.replace(/0+$/,'').replace(/\.$/,''):x;return G.lang==='is'?x.replace('.',','):x}; // íslenska: kommu-tugabrot (1,1 m.)
 if(short&&a>=1e9)s=trim((a/1e9).toFixed(2))+(G.lang==='is'?' ma.':'B');
 else if(short&&a>=1e6)s=trim((a/1e6).toFixed(a>=1e8?0:a>=1e7?1:2))+(G.lang==='is'?' m.':'M');
 else if(short&&a>=1e4)s=Math.round(a/1e3)+(G.lang==='is'?' þ.':'K');
 else s=Math.round(a).toString().replace(/\B(?=(\d{3})+(?!\d))/g,G.lang==='is'?'.':',');
 return G.currency==='ISK'?sign+s+' '+sym:sign+sym+s
};

// Þýðingar: enska er frumtexti, íslenska í orðabók (i18n.js)
G.lang='en';
G.dict={};
// Íslensk félagsnöfn í þágufalli á eftir „gegn / á móti / frá / hjá“ (annars „gegn Valur“). Aðeins nöfn sem breytast.
const DAT={'Víkingur R.':'Víkingi R.','Víkingur Ó.':'Víkingi Ó.','Valur':'Val','Breiðablik':'Breiðabliki','Stjarnan':'Stjörnunni','Afturelding':'Aftureldingu','Þróttur R.':'Þrótti R.','Þróttur V.':'Þrótti V.','Fylkir':'Fylki','Leiknir R.':'Leikni R.','Grótta':'Gróttu','Vestri':'Vestra','Völsungur':'Völsungi','Ægir':'Ægi','Haukar':'Haukum','Kári':'Kára','Fjölnir':'Fjölni','Magni':'Magna','Hvíti riddarinn':'Hvíta riddaranum','Víðir':'Víði','Reynir S.':'Reyni S.','Tindastóll':'Tindastóli','Höttur':'Hetti','Sindri':'Sindra','Ýmir':'Ými','Augnablik':'Augnabliki','Árbær':'Árbæ','Álftanes':'Álftanesi','Hamar':'Hamri','Vængir Júpiters':'Vængjum Júpiters','Elliði':'Elliða','Úlfarnir':'Úlfunum','Álafoss':'Álafossi','Hafnir':'Höfnum','Dalvík/Reynir':'Dalvík/Reyni','Kormákur/Hvöt':'Kormáki/Hvöt','Selfoss':'Selfossi','Smári':'Smára','Skallagrímur':'Skallagrími','Hörður Í.':'Herði Í.','Þorlákur':'Þorláki','Uppsveitir':'Uppsveitum','Afríka':'Afríku','Hamrarnir':'Hömrunum','Léttir':'Létti','Kría':'Kríu'};
const NOTP='(?! (?:[A-ZÁÉÍÓÚÝÞÆÖ]\\S+ )?[A-ZÁÉÍÓÚÝÞÆÖ]\\S*(?:son|dóttir))'; // mannsnafn („Kári Jónsson“) er ekki félag
const DATRE=new RegExp('((?<![a-zA-Záéíóúýþæöð])(?:[Gg]egn|[Áá] móti|[Ff]rá|[Hh]já|(?:tek|tók|taka|tekur) við|(?:tapa|tapaði|töpuðu|tap) fyrir|(?:liði|liðum) eins og) )('+Object.keys(DAT).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')).join('|')+')(?![a-zA-Záéíóúýþæöð])'+NOTP,'g');
G.dat=n=>DAT[n]||n;
// þolfall á eftir „fyrir / um / við / kringum“ („leik fyrir Stjörnuna“, „í kringum Víking R.“)
const ACC={'Valur':'Val','Víkingur R.':'Víking R.','Víkingur Ó.':'Víking Ó.','Stjarnan':'Stjörnuna','Afturelding':'Aftureldingu','Þróttur R.':'Þrótt R.','Þróttur V.':'Þrótt V.','Fylkir':'Fylki','Leiknir R.':'Leikni R.','Grótta':'Gróttu','Vestri':'Vestra','Völsungur':'Völsung','Ægir':'Ægi','Haukar':'Hauka','Kári':'Kára','Fjölnir':'Fjölni','Magni':'Magna','Hvíti riddarinn':'Hvíta riddarann','Víðir':'Víði','Reynir S.':'Reyni S.','Tindastóll':'Tindastól','Höttur':'Hött','Sindri':'Sindra','Ýmir':'Ými','Hamar':'Hamar','Árbær':'Árbæ','Elliði':'Elliða','Úlfarnir':'Úlfana','Vængir Júpiters':'Vængi Júpiters','Dalvík/Reynir':'Dalvík/Reyni','Kormákur/Hvöt':'Kormák/Hvöt','Smári':'Smára','Skallagrímur':'Skallagrím','Hörður Í.':'Hörð Í.','Þorlákur':'Þorlák','Afríka':'Afríku','Hamrarnir':'Hamrana','Léttir':'Létti','Kría':'Kríu'};
const alt=o=>Object.keys(o).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')).join('|');
const ACCRE=new RegExp('((?<![a-zA-Záéíóúýþæöð])(?:fyrir|um|við|kringum|lið eins og) )('+alt(ACC)+')(?![a-zA-Záéíóúýþæöð])'+NOTP,'g');
G.acc=n=>ACC[n]||n;
// og eignarfall á eftir „til“ („Velkominn til Vals“)
const GEN={'Valur':'Vals','Víkingur R.':'Víkings R.','Víkingur Ó.':'Víkings Ó.','Breiðablik':'Breiðabliks','Stjarnan':'Stjörnunnar','Afturelding':'Aftureldingar','Keflavík':'Keflavíkur','Njarðvík':'Njarðvíkur','Grindavík':'Grindavíkur','Þór Ak.':'Þórs Ak.','Þróttur R.':'Þróttar R.','Þróttur V.':'Þróttar V.','Fylkir':'Fylkis','Leiknir R.':'Leiknis R.','Grótta':'Gróttu','Vestri':'Vestra','Völsungur':'Völsungs','Ægir':'Ægis','Haukar':'Hauka','Kári':'Kára','Fjölnir':'Fjölnis','Magni':'Magna','Víðir':'Víðis','Tindastóll':'Tindastóls','Sindri':'Sindra','Hamar':'Hamars','Hvíti riddarinn':'Hvíta riddarans','Dalvík/Reynir':'Dalvíkur/Reynis','Kormákur/Hvöt':'Kormáks/Hvatar','Reynir S.':'Reynis S.','Höttur':'Hattar','Ýmir':'Ýmis','Árbær':'Árbæjar','Elliði':'Elliða','Úlfarnir':'Úlfanna','Augnablik':'Augnabliks','Álftanes':'Álftaness','Smári':'Smára','Skallagrímur':'Skallagríms','Hörður Í.':'Harðar Í.','Þorlákur':'Þorláks','Uppsveitir':'Uppsveita','Afríka':'Afríku','Hamrarnir':'Hamranna','Stokkseyri':'Stokkseyrar','Léttir':'Léttis','Kría':'Kríu'};
G.gen=n=>GEN[n]||n;
// eignarfall líka á eftir „stjóri / þjálfari / stjórn / lokahóf …“ („stjóri Vals“, „í frægðarhöll Stjörnunnar“)
const GENRE=new RegExp('((?<![a-zA-Záéíóúýþæöð])(?:til|stjóri|[Þþ]jálfari|[Ss]tjórn|[Bb]úningastjóri|[Ll]okahóf|frægðarhöll|æfingum) )('+Object.keys(GEN).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')).join('|')+')(?![a-zA-Záéíóúýþæöð])'+NOTP,'g');
// fleirtölunöfn félaga taka sögn í fleirtölu („Haukar unnu“, ekki „Haukar vann“)
const PLV={er:'eru',var:'voru',vann:'unnu',tapaði:'töpuðu',hefur:'hafa',hafði:'höfðu',fær:'fá',fékk:'fengu',mætir:'mæta',mætti:'mættu',tekur:'taka',tók:'tóku',vill:'vilja',vildi:'vildu',ætlar:'ætla',ætlaði:'ætluðu',skoraði:'skoruðu',gerði:'gerðu',komst:'komust',kemst:'komast',fór:'fóru',fer:'fara',kemur:'koma',kom:'komu',spilar:'spila',spilaði:'spiluðu',lék:'léku',situr:'sitja',sat:'sátu',stendur:'standa',stóð:'stóðu',endaði:'enduðu',endar:'enda',féll:'féllu',fellur:'falla',þarf:'þurfa',þurfti:'þurftu',getur:'geta',gat:'gátu',verður:'verða',varð:'urðu',náði:'náðu',nær:'ná',byrjar:'byrja',byrjaði:'byrjuðu',sigraði:'sigruðu',sigrar:'sigra',lagði:'lögðu',missti:'misstu',missir:'missa',keypti:'keyptu',kaupir:'kaupa',seldi:'seldu',selur:'selja',býður:'bjóða',bauð:'buðu',hafnaði:'höfnuðu',hafnar:'hafna',samþykkti:'samþykktu',samþykkir:'samþykkja',vinnur:'vinna',tapar:'tapa',skorar:'skora',gerir:'gera',hélt:'héldu',sló:'slógu',slær:'slá',burstaði:'burstuðu',jafnaði:'jöfnuðu',rak:'ráku',réð:'réðu',sendi:'sendu',sendir:'senda',segir:'segja',sagði:'sögðu',leiðir:'leiða',leiddi:'leiddu',fagnar:'fagna',fagnaði:'fögnuðu',mun:'munu',reynir:'reyna',reyndi:'reyndu',lyftir:'lyfta',lyfti:'lyftu',tryggði:'tryggðu',tryggir:'tryggja',hirti:'hirtu',stal:'stálu',valtaði:'völtuðu',rúllaði:'rúlluðu',kláraði:'kláruðu',styrkir:'styrkja',styrkti:'styrktu'};
const PLRE=new RegExp('((?<![a-zA-Záéíóúýþæöð])(?:Haukar|Hafnir|Úlfarnir|Vængir Júpiters|Hamrarnir|Uppsveitir) )('+Object.keys(PLV).sort((a,b)=>b.length-a.length).join('|')+')(?![a-zA-Záéíóúýþæöð])','g');
G.isFix=r=>G.lang==='is'&&typeof r==='string'?r.replace(PLRE,(m,a,v)=>a+PLV[v]).replace(DATRE,(m,a,n)=>a+DAT[n]).replace(GENRE,(m,a,n)=>a+GEN[n]).replace(ACCRE,(m,a,n)=>a+ACC[n]).replace(/(^|[\s(„])(\S+ (?:R|Ó|V|S|Í|Ak))\.\.(?!\.)/g,'$1$2.'):r;
// beyging mannanafna: G.nm(nafn,'þf'|'þgf'|'ef'). Aðeins þekkt íslensk fornöfn; öll önnur nöfn (og erlend) standa óbreytt.
const FN={};for(const w of 'Aron,Aron,Aroni,Arons Arnar,Arnar,Arnari,Arnars Atli,Atla,Atla,Atla Birkir,Birki,Birki,Birkis Bjarki,Bjarka,Bjarka,Bjarka Dagur,Dag,Degi,Dags Daníel,Daníel,Daníel,Daníels Einar,Einar,Einari,Einars Elías,Elías,Elíasi,Elíasar Emil,Emil,Emil,Emils Freyr,Frey,Frey,Freys Gabríel,Gabríel,Gabríel,Gabríels Guðmundur,Guðmund,Guðmundi,Guðmundar Gunnar,Gunnar,Gunnari,Gunnars Haukur,Hauk,Hauki,Hauks Hilmar,Hilmar,Hilmari,Hilmars Ívar,Ívar,Ívari,Ívars Jóhann,Jóhann,Jóhanni,Jóhanns Jón,Jón,Jóni,Jóns Jökull,Jökul,Jökli,Jökuls Kári,Kára,Kára,Kára Kristján,Kristján,Kristjáni,Kristjáns Magnús,Magnús,Magnúsi,Magnúsar Már,Má,Má,Más Nói,Nóa,Nóa,Nóa Óli,Óla,Óla,Óla Orri,Orra,Orra,Orra Pétur,Pétur,Pétri,Péturs Rúnar,Rúnar,Rúnari,Rúnars Sindri,Sindra,Sindra,Sindra Snorri,Snorra,Snorra,Snorra Stefán,Stefán,Stefáni,Stefáns Sverrir,Sverri,Sverri,Sverris Tómas,Tómas,Tómasi,Tómasar Viktor,Viktor,Viktori,Viktors'.split(' ')){const a=w.split(',');FN[a[0]]=a}
G.nm=(n,c)=>{if(G.lang!=='is'||!n)return n;const w=String(n).split(' '),k={'þf':1,'þgf':2,ef:3}[c];if(!k||w.length<2||!FN[w[0]]||!/(son|dóttir)$/.test(w[w.length-1]))return n;
 return w.map((x,i)=>i<w.length-1?(FN[x]?FN[x][k]:x):x.endsWith('dóttir')?x.replace(/dóttir$/,'dóttur'):x.replace(/son$/,['','son','syni','sonar'][k])).join(' ')};
const fillT=(r,vars)=>{for(const k in vars)r=r.split('{'+k+'}').join(vars[k]);return r.replace(/(m|þ)\.\.(?!\.)/g,'$1.')};
// Síðustu textar á báðum málum: [á núverandi máli, á hinu málinu]. Pósthólfið notar þetta til að geyma bréf á báðum málum.
const PAIR=[];let pairN=0;
G.pair=(a,b)=>{if(typeof a==='string'&&typeof b==='string'&&a!==b&&a.length>1)PAIR[pairN++%240]=[a,b];return a};
// velur úr tveimur samhliða listum (íslenska, enska) og skráir hvort tveggja svo bréf fylgi tungumálinu
G.pick2=(A,B)=>{const l=G.lang==='is',X=l?A:B,Y=l?B:A,x=G.pickNew(X);return G.pair(x,Y[Math.min(X.indexOf(x),Y.length-1)])};
G.t=(s,vars)=>{const d=G.dict[s]??s,en=G.lang==='en';let r=en?s:d;if(vars)r=G.isFix(fillT(r,vars));if(d!==s)G.pair(r,vars?fillT(en?d:s,vars):en?d:s);return r};
const tplC=new Map(),tplRx=x=>{let r=tplC.get(x);if(!r){const seen={};r=new RegExp('^'+x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\\\{(\w+)\\\}/g,(m,k)=>seen[k]?'\\k<'+k+'>':(seen[k]=1,'(?<'+k+'>.+?)'))+'$','s');tplC.set(x,r)}return r};
// fyllir {breytur} í texta og skráir útkomuna á báðum málum ef textinn sjálfur er til á báðum
G.fill=(s,v)=>{s=String(s);const f=x=>x.replace(/\{(\w+)\}/g,(_,k)=>v&&v[k]!=null?v[k]:''),r=f(s);if(v&&s.includes('{')){const p=PAIR.find(q=>q&&q[0]===s);if(p){const o={};for(const k in v){const h=typeof v[k]==='string'&&PAIR.find(q=>q&&q[0]===v[k]);o[k]=h?h[1]:v[k]}G.pair(G.isFix(r),p[1].replace(/\{(\w+)\}/g,(_,k)=>o[k]!=null?o[k]:''))}}return r};
const inLang=(l,f)=>{const o=G.lang;G.lang=l;try{return f()}finally{G.lang=o}};
// sama texti á hinu málinu, settur saman úr nýlegum textum (undefined ef ekkert fannst)
G.otherLang=str=>{if(typeof str!=='string'||!str)return undefined;
 const l=PAIR.slice().sort((x,y)=>y[0].length-x[0].length),hit=l.find(p=>p[0]===str),to=G.lang==='is'?'en':'is';let r;
 // sniðmát með {breytum} sem fyllt var í eftir á („{club} vill…“)
 const tpl=hit?null:l.find(p=>{if(!/\{\w+\}/.test(p[0])||p[0].replace(/\{\w+\}/g,'').length<8)return false;const m=tplRx(p[0]).exec(str);return m&&(p.g=m.groups||{},true)});
 if(hit)r=hit[1];else if(tpl){const g={};for(const k in tpl.g){const v=tpl.g[k],h=l.find(p=>p[0]===v);g[k]=h?h[1]:v}r=fillT(tpl[1],g)}else{r=str;const put=[];for(const [a,b] of l){if(a.length<4||!r.includes(a))continue;put.push(b);r=r.replace(new RegExp((/^\p{L}/u.test(a)?'(?<!\\p{L})':'')+a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+(/\p{L}$/u.test(a)?'(?!\\p{L})':''),'gu'),'\u0001'+(put.length-1)+'\u0002')}if(!put.length)return undefined;for(let i=0;i<3;i++)r=r.replace(/\u0001(\d+)\u0002/g,(m,n)=>put[+n])}
 return inLang(to,()=>G.isFix(r))};
// eldri bréf (fyrir 2.86) voru aðeins vistuð á einu máli: leitað í orðabókinni, líka setningar með {breytum}
let OLD=null;const oldCache=new Map();
G.dictOther=str=>{if(typeof str!=='string'||!str)return str;const to=G.lang,key=to+str;if(oldCache.has(key))return oldCache.get(key);
 if(!OLD){OLD={is:[],en:[],rev:new Map()};const rx=tplRx;
  for(const k in G.dict){const v=G.dict[k];OLD.rev.set(v,k);if(/\{\w+\}/.test(k)&&k.replace(/\{\w+\}/g,'').trim().length>7){try{OLD.is.push([rx(k),v]);OLD.en.push([rx(v),k])}catch(e){}}}}
 let r=to==='is'?G.dict[str]:OLD.rev.get(str);
 if(r===undefined)for(const [re,out] of OLD[to]){const m=re.exec(str);if(m){r=G.isFix(fillT(out,m.groups||{}));break}}
 if(r===undefined&&str.includes(' · ')&&str.length<200)r=str.split(' · ').map(G.dictOther).join(' · ');
 if(r===undefined)r=str;if(oldCache.size>600)oldCache.clear();oldCache.set(key,r);return r};
// titill eða meginmál bréfs á því máli sem er valið núna
G.msgTxt=(m,k)=>{if(m.fw&&G.fwLetter)return G.fwLetter(m,k)??m[k];if(m.l){return m.l===G.lang?m[k]:(m.o&&m.o[k])??m[k]}return G.dictOther(m[k])};
// titill bréfs um opið mál (viðburð), svo svar aðstoðarþjálfarans segi hvaða mál það var
G.opTitle=o=>{const m=o&&G.S&&G.S.inbox.find(x=>x.evid===o.id);if(!m)return '';const x=G.msgTxt(m,'title'),y=m.l===G.lang?m.o&&m.o.title:m.title;return y?G.pair(x,y):x};
G.esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
G.uid=()=>Math.floor(G.rand()*2**31).toString(36)+Date.now().toString(36).slice(-3);
G.goalsW=n=>G.lang==='is'?(n%10===1&&n%100!==11?'mark':'mörk'):n===1?'goal':'goals'; // „1 mark“, „21 mark“, „3 mörk“
G.num=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,G.lang==='is'?'.':',');
})(globalThis.G=globalThis.G||{});
// velur úr lista en forðast það sem var valið nýlega (sami texti endurtók sig of oft í fréttum og á blaðamannafundum)
(function(G){G.pickNew=a=>{if(!a||!a.length)return undefined;const s=G.S,rec=(s&&(s._recent=s._recent||[]))||[];
 const key=x=>typeof x==='string'?x.slice(0,40):JSON.stringify(x).slice(0,40);const pool=a.filter(x=>!rec.includes(key(x)));
 const v=(pool.length?pool:a)[Math.floor(G.rand()*(pool.length||a.length))];rec.push(key(v));if(rec.length>60)rec.splice(0,rec.length-60);return v}})(globalThis.G);
G.dec=(v,n)=>(+v||0).toFixed(n).replace('.',G.lang==='is'?',':'.');
// eftirnafn eins og það er notað á vellinum: „Van Dijk“, „De Bruyne“, „Mac Allister“, „Vinícius Júnior“
// sæti: „11.“ á íslensku, „11th“ á ensku
// tala og orð í réttri tölu: 1 leikur, 21 leikur, 11 leikir
G.fjT=(n,is,en)=>n+'\u00a0'+(G.lang==='is'?is[n%10===1&&n%100!==11?0:1]:en[n===1?0:1]);
G.ord=n=>G.lang==='is'?n+'.':n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
G.sn=n=>{const w=String(n||'').trim().split(/\s+/);if(w.length<2)return w[0]||'';if(/^(jr\.?|j[úu]nior|filho|neto)$/i.test(w[w.length-1]))return w.slice(-2).join(' ');
 let i=w.length-1;while(i>1&&/^(van|von|vom|de|der|den|del|della|di|da|do|dos|das|du|el|al|le|la|ter|ten|te|mac|mc|st\.?|saint|ben|bin|abu|san|'t|van't)$/i.test(w[i-1]))i--;const r=w.slice(i).join(' ');return r[0].toUpperCase()+r.slice(1)};
G.coarse=()=>{try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}};
