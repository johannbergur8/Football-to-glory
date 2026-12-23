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

// Dagar: heiltala, dagar frá 1. janúar 2000 (UTC)
const EPOCH=Date.UTC(2000,0,1);
G.day=(y,m,d)=>Math.round((Date.UTC(y,m-1,d)-EPOCH)/864e5);
G.dateOf=n=>new Date(EPOCH+n*864e5);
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
G.money=(eur,short=true)=>{
 const [r,sym]=G.fx[G.currency]||G.fx.EUR,v=eur*r,a=Math.abs(v),sign=v<0?'−':'';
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
const DAT={'Víkingur R.':'Víkingi R.','Víkingur Ó.':'Víkingi Ó.','Valur':'Val','Breiðablik':'Breiðabliki','Stjarnan':'Stjörnunni','Afturelding':'Aftureldingu','Þróttur R.':'Þrótti R.','Þróttur V.':'Þrótti V.','Fylkir':'Fylki','Leiknir R.':'Leikni R.','Grótta':'Gróttu','Vestri':'Vestra','Völsungur':'Völsungi','Ægir':'Ægi','Haukar':'Haukum','Kári':'Kára','Fjölnir':'Fjölni','Magni':'Magna','Hvíti riddarinn':'Hvíta riddaranum','Víðir':'Víði','Reynir S.':'Reyni S.','Tindastóll':'Tindastóli','Höttur':'Hetti','Sindri':'Sindra','Ýmir':'Ými','Augnablik':'Augnabliki','Árbær':'Árbæ','Álftanes':'Álftanesi','Hamar':'Hamri','Vængir Júpiters':'Vængjum Júpiters','Elliði':'Elliða','Úlfarnir':'Úlfunum','Álafoss':'Álafossi','Hafnir':'Höfnum','Dalvík/Reynir':'Dalvík/Reyni','Kormákur/Hvöt':'Kormáki/Hvöt','Selfoss':'Selfossi'};
const NOTP='(?! (?:[A-ZÁÉÍÓÚÝÞÆÖ]\\S+ )?[A-ZÁÉÍÓÚÝÞÆÖ]\\S*(?:son|dóttir))'; // mannsnafn („Kári Jónsson“) er ekki félag
const DATRE=new RegExp('((?<![a-zA-Záéíóúýþæöð])(?:[Gg]egn|[Áá] móti|[Ff]rá|[Hh]já|(?:tek|tók|taka|tekur) við|(?:tapa|tapaði|töpuðu|tap) fyrir|(?:liði|liðum) eins og) )('+Object.keys(DAT).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')).join('|')+')(?![a-zA-Záéíóúýþæöð])'+NOTP,'g');
G.dat=n=>DAT[n]||n;
// þolfall á eftir „fyrir / um / við / kringum“ („leik fyrir Stjörnuna“, „í kringum Víking R.“)
const ACC={'Valur':'Val','Víkingur R.':'Víking R.','Víkingur Ó.':'Víking Ó.','Stjarnan':'Stjörnuna','Afturelding':'Aftureldingu','Þróttur R.':'Þrótt R.','Þróttur V.':'Þrótt V.','Fylkir':'Fylki','Leiknir R.':'Leikni R.','Grótta':'Gróttu','Vestri':'Vestra','Völsungur':'Völsung','Ægir':'Ægi','Haukar':'Hauka','Kári':'Kára','Fjölnir':'Fjölni','Magni':'Magna','Hvíti riddarinn':'Hvíta riddarann','Víðir':'Víði','Reynir S.':'Reyni S.','Tindastóll':'Tindastól','Höttur':'Hött','Sindri':'Sindra','Ýmir':'Ými','Hamar':'Hamar','Árbær':'Árbæ','Elliði':'Elliða','Úlfarnir':'Úlfana','Vængir Júpiters':'Vængi Júpiters','Dalvík/Reynir':'Dalvík/Reyni','Kormákur/Hvöt':'Kormák/Hvöt'};
const alt=o=>Object.keys(o).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')).join('|');
const ACCRE=new RegExp('((?<![a-zA-Záéíóúýþæöð])(?:fyrir|um|við|kringum|lið eins og) )('+alt(ACC)+')(?![a-zA-Záéíóúýþæöð])'+NOTP,'g');
G.acc=n=>ACC[n]||n;
// og eignarfall á eftir „til“ („Velkominn til Vals“)
const GEN={'Valur':'Vals','Víkingur R.':'Víkings R.','Víkingur Ó.':'Víkings Ó.','Breiðablik':'Breiðabliks','Stjarnan':'Stjörnunnar','Afturelding':'Aftureldingar','Keflavík':'Keflavíkur','Njarðvík':'Njarðvíkur','Grindavík':'Grindavíkur','Þór Ak.':'Þórs Ak.','Þróttur R.':'Þróttar R.','Þróttur V.':'Þróttar V.','Fylkir':'Fylkis','Leiknir R.':'Leiknis R.','Grótta':'Gróttu','Vestri':'Vestra','Völsungur':'Völsungs','Ægir':'Ægis','Haukar':'Hauka','Kári':'Kára','Fjölnir':'Fjölnis','Magni':'Magna','Víðir':'Víðis','Tindastóll':'Tindastóls','Sindri':'Sindra','Hamar':'Hamars','Hvíti riddarinn':'Hvíta riddarans','Dalvík/Reynir':'Dalvíkur/Reynis','Kormákur/Hvöt':'Kormáks/Hvatar','Reynir S.':'Reynis S.','Höttur':'Hattar','Ýmir':'Ýmis','Árbær':'Árbæjar','Elliði':'Elliða','Úlfarnir':'Úlfanna','Augnablik':'Augnabliks','Álftanes':'Álftaness'};
G.gen=n=>GEN[n]||n;
// eignarfall líka á eftir „stjóri / þjálfari / stjórn / lokahóf …“ („stjóri Vals“, „í frægðarhöll Stjörnunnar“)
const GENRE=new RegExp('((?<![a-zA-Záéíóúýþæöð])(?:til|stjóri|[Þþ]jálfari|[Ss]tjórn|[Bb]úningastjóri|[Ll]okahóf|frægðarhöll|æfingum) )('+Object.keys(GEN).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&')).join('|')+')(?![a-zA-Záéíóúýþæöð])'+NOTP,'g');
G.isFix=r=>G.lang==='is'&&typeof r==='string'?r.replace(DATRE,(m,a,n)=>a+DAT[n]).replace(GENRE,(m,a,n)=>a+GEN[n]).replace(ACCRE,(m,a,n)=>a+ACC[n]):r;
// beyging mannanafna: G.nm(nafn,'þf'|'þgf'|'ef'). Aðeins þekkt íslensk fornöfn; öll önnur nöfn (og erlend) standa óbreytt.
const FN={};for(const w of 'Aron,Aron,Aroni,Arons Arnar,Arnar,Arnari,Arnars Atli,Atla,Atla,Atla Birkir,Birki,Birki,Birkis Bjarki,Bjarka,Bjarka,Bjarka Dagur,Dag,Degi,Dags Daníel,Daníel,Daníel,Daníels Einar,Einar,Einari,Einars Elías,Elías,Elíasi,Elíasar Emil,Emil,Emil,Emils Freyr,Frey,Frey,Freys Gabríel,Gabríel,Gabríel,Gabríels Guðmundur,Guðmund,Guðmundi,Guðmundar Gunnar,Gunnar,Gunnari,Gunnars Haukur,Hauk,Hauki,Hauks Hilmar,Hilmar,Hilmari,Hilmars Ívar,Ívar,Ívari,Ívars Jóhann,Jóhann,Jóhanni,Jóhanns Jón,Jón,Jóni,Jóns Jökull,Jökul,Jökli,Jökuls Kári,Kára,Kára,Kára Kristján,Kristján,Kristjáni,Kristjáns Magnús,Magnús,Magnúsi,Magnúsar Már,Má,Má,Más Nói,Nóa,Nóa,Nóa Óli,Óla,Óla,Óla Orri,Orra,Orra,Orra Pétur,Pétur,Pétri,Péturs Rúnar,Rúnar,Rúnari,Rúnars Sindri,Sindra,Sindra,Sindra Snorri,Snorra,Snorra,Snorra Stefán,Stefán,Stefáni,Stefáns Sverrir,Sverri,Sverri,Sverris Tómas,Tómas,Tómasi,Tómasar Viktor,Viktor,Viktori,Viktors'.split(' ')){const a=w.split(',');FN[a[0]]=a}
G.nm=(n,c)=>{if(G.lang!=='is'||!n)return n;const w=String(n).split(' '),k={'þf':1,'þgf':2,ef:3}[c];if(!k||w.length<2||!FN[w[0]]||!/(son|dóttir)$/.test(w[w.length-1]))return n;
 return w.map((x,i)=>i<w.length-1?(FN[x]?FN[x][k]:x):x.endsWith('dóttir')?x.replace(/dóttir$/,'dóttur'):x.replace(/son$/,['','son','syni','sonar'][k])).join(' ')};
G.t=(s,vars)=>{let r=G.lang==='en'?s:(G.dict[s]??s);if(vars)for(const k in vars)r=r.split('{'+k+'}').join(vars[k]);return vars?G.isFix(r.replace(/(m|þ)\.\.(?!\.)/g,'$1.')):r};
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
G.coarse=()=>{try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}};
