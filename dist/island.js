// Íslensku félögin: búningar, merki og heimavellir.
// Búningar í Bestu deild og Lengjudeild fylgja búningaskjölum KSÍ (2023 og 2025) og litalista RSSSF; neðri deildir eru eftir bestu vitneskju.
// Merkin eru okkar eigin teikningar í litum félaganna (staður, náttúra og húmor), ekki eftirmyndir af merkjum félaganna.
(function(G){
'use strict';
const T=(is,en)=>G.lang==='is'?is:en;
// ---------- Búningar: [aðallitur, aukalitur, mynstur, stuttbuxur, sokkar, ermar í aukalit] ----------
const W='#ffffff',K='#111111',p='plain',s='stripes';
const KIT={
 'Víkingur R.':[['#c4161c',K,s,K,K],[W,'#c4161c',p,W,W]],
 'KR':[[K,W,s,K,K],['#5b2a86',W,p,W,'#5b2a86']],
 'Valur':[['#d2122e',W,p,W,'#d2122e'],[K,W,p,K,K]],
 'Fram':[['#1747a6',W,p,W,'#1747a6'],[W,'#1747a6',p,W,W]],
 'Breiðablik':[['#0f7a3d',W,p,W,W],[W,'#0f7a3d',p,W,W]],
 'Stjarnan':[['#1f5fbf',W,p,W,'#1f5fbf'],[W,'#1f5fbf',p,W,W]],
 'ÍA':[['#f8d210',K,p,K,K],[K,'#f8d210',p,K,K]],
 'Keflavík':[['#14307a',W,p,'#1d46a8','#1d46a8'],[W,'#14307a',p,W,W]],
 'KA':[['#f9d616','#1a3f94',p,'#1a3f94','#f9d616',1],['#1a4fb0',K,s,'#1a4fb0','#1a4fb0']],
 'FH':[[W,K,p,K,W],[K,W,p,K,K],['#c4161c',W,p,'#c4161c','#c4161c']],
 'Þór Ak.':[[W,'#cf1b26',p,'#cf1b26',W],[K,'#cf1b26',p,K,K],['#cf1b26',W,p,'#cf1b26','#cf1b26']],
 'ÍBV':[[W,'#111f4d',p,W,W],['#1c4ba0',W,p,'#1c4ba0','#1c4ba0']],
 'Afturelding':[['#c8161d',K,p,K,'#c8161d'],[W,'#c8161d',p,W,W]],
 'Þróttur R.':[['#d3202a',W,s,W,W],['#7fc4ea','#1d4ed8',p,'#1d4ed8','#1d4ed8']],
 'Fylkir':[['#f47b20',K,p,K,'#f47b20'],['#1d56b5',W,p,'#1d56b5','#1d56b5']],
 'HK':[['#d4202b',W,s,'#d4202b',W],['#2f3a48',W,p,'#2f3a48','#2f3a48']],
 'Njarðvík':[['#12804a',W,p,K,K],[W,'#12804a',p,W,W]],
 'Leiknir R.':[['#1b2f7d','#b5172b',s,'#131f56','#131f56'],[W,'#b5172b',p,W,W]],
 'ÍR':[[W,'#1d4fae',p,'#1d4fae',W],['#1d4fae',W,p,'#1d4fae','#1d4fae']],
 'Grótta':[['#1b3f9c','#f7d117',p,'#1b3f9c','#f7d117'],[W,'#1b3f9c',p,'#1b3f9c',W]],
 'Vestri':[['#16295c','#d0252e',p,'#16295c','#16295c'],[W,'#16295c',p,W,W]],
 'Völsungur':[['#0f8045',W,p,W,'#0f8045'],[W,'#0f8045',p,'#0f8045',W]],
 'Grindavík':[['#f8d210','#1f5fbf',p,'#1f5fbf','#1f5fbf'],[K,'#f8d210',p,K,K]],
 'Ægir':[['#f5cd13',K,p,K,'#f5cd13'],['#8d949c',W,s,'#8d949c','#8d949c']],
 'Haukar':[['#d11f2a',W,p,'#d11f2a','#d11f2a'],[W,'#d11f2a',p,W,W]],
 'Selfoss':[['#7a1630',W,p,W,'#7a1630'],[W,'#8cc3e6',p,K,W]],
 'Kári':[[W,K,p,K,W],['#c4161c',W,p,'#c4161c','#c4161c']],
 'Dalvík/Reynir':[['#1d4fae',W,p,W,'#1d4fae'],[W,'#1d4fae',p,W,W]],
 'Víkingur Ó.':[['#1d56c0',W,p,'#1d56c0','#1d56c0'],[W,'#1d56c0',p,W,W]],
 'Fjölnir':[['#f8d210','#17357f',p,'#f8d210','#f8d210'],['#14265c','#f8d210',p,'#14265c','#14265c']],
 'KFA':[['#c4161c','#14265c',p,'#14265c','#14265c'],[W,'#c4161c',p,W,W]],
 'Kormákur/Hvöt':[['#d2122e',W,p,W,'#d2122e'],[W,'#1d4fae',p,'#1d4fae',W]],
 'Magni':[[W,K,p,K,W],[K,W,p,K,K]],
 'Þróttur V.':[['#f47b20',K,p,K,'#f47b20'],[W,'#f47b20',p,W,W]],
 'KFG':[['#1f5fbf',W,p,'#1f5fbf','#1f5fbf'],[W,'#1f5fbf',p,W,W]],
 'Hvíti riddarinn':[[W,K,p,K,W],['#c8161d',W,p,'#c8161d','#c8161d']],
 'Víðir':[['#1d4fae',W,'pinstripes','#1d4fae','#1d4fae'],[W,'#1d4fae',p,W,W]],
 'KH':[['#d2122e',W,p,W,'#d2122e'],[K,W,p,K,K]],
 'Reynir S.':[[W,'#1d4fae',p,'#1d4fae',W],['#1d4fae',W,p,'#1d4fae','#1d4fae']],
 'Tindastóll':[['#7a1630',W,p,'#7a1630','#7a1630'],[W,'#7a1630',p,'#7a1630',W]],
 'KV':[[K,W,s,K,K],['#5b2a86',W,p,W,'#5b2a86']],
 'Smári':[['#0f7a3d',W,p,W,'#0f7a3d'],[W,'#0f7a3d',p,W,W]],
 'Augnablik':[['#0f7a3d',W,p,W,W],[W,'#0f7a3d',p,W,W]],
 'KFS':[[W,'#111f4d',p,W,W],['#1c4ba0',W,p,'#1c4ba0','#1c4ba0']],
 'Skallagrímur':[['#f8d210','#0f5e36',p,'#0f5e36','#f8d210'],['#0f5e36','#f8d210',p,'#0f5e36','#0f5e36']]
};
const obj=a=>({main:a[0],trim:a[1],pat:a[2],shortsCol:a[3],sockCol:a[4],...(a[5]?{slv:1}:{})});
G.KITS=KIT;
// {h,a}: aðal- og varabúningur; null ef félagið er ekki í töflunni eða notandinn hefur keypt nýja liti
G.kitOf=c=>{const k=c&&!c.kitX&&c.country==='isl'&&KIT[c.name];return k?{h:obj(k[0]),a:obj(k[1]),b:k[2]?obj(k[2]):null}:null};

// ---------- Heimavellir ----------
// n: heiti, st: staður, sq: sæti, alls: rúmar alls, g: gervigras, inni: knatthús, f/nr: stúka fjær/nær, e: [vinstri, hægri] bak við mörkin,
// sc: umhverfi, b: byggingar. Lýsingar: Wikipedia, StadiumDB og Groundhopper United; það sem ekki fannst er áætlað.
const V={
 'KR':{n:'Meistaravellir',st:'Vesturbær',sq:1541,alls:2781,g:1,f:{len:78,rows:11,roof:'flat',seat:'#2a2f37'},e:['hus','grind'],sc:'borg',b:[['hus',-74,-6,16,34,8,'#e9e6dd'],['blokk',-20,-92,44,12,17],['blokk',38,-96,40,12,14]]},
 'Víkingur R.':{n:'Víkingsvöllur',st:'Fossvogur',sq:1149,alls:2000,g:1,f:{len:62,rows:10,roof:'up',seat:'#b3161c'},e:['grind','grind'],sc:'dalur',b:[['hus',50,-54,30,18,9,'#d9d5cc']]},
 'Valur':{n:'Hlíðarendi',st:'Reykjavík',sq:1201,alls:2465,g:1,f:{len:66,rows:10,roof:'holl',seat:'#c4122a'},e:['grind','grind'],sc:'blokkir',perla:1,b:[['holl',0,-74,92,34,15,'#8f1420']]},
 'Fram':{n:'Framvöllur',st:'Úlfarsárdalur',sq:1200,alls:1900,g:1,f:{len:66,rows:9,roof:'flat',seat:'#1747a6'},e:['grind','grind'],sc:'hlid',b:[['holl',4,-70,70,26,12,'#eef1f4']]},
 'Breiðablik':{n:'Kópavogsvöllur',st:'Kópavogur',sq:1709,alls:3009,g:1,f:{len:74,rows:10,roof:'up',seat:'#0f7a3d'},nr:{len:60,rows:7,roof:0,seat:'#0f7a3d'},e:['grind','grind'],sc:'blokkir',turn:1,b:[['holl',112,-34,60,92,19,'#dfe4e7']]},
 'Stjarnan':{n:'Stjörnuvöllur',st:'Garðabær',sq:1000,alls:2300,g:1,f:{len:56,rows:9,roof:'flat',seat:'#1f5fbf'},e:['grind','grind'],sc:'baer',b:[['hus',-52,-56,34,18,9,'#e3e7ea']]},
 'ÍA':{n:'Akranesvöllur',st:'Akranes',sq:850,alls:5550,f:{len:60,rows:8,roof:'half',seat:'#e8c313'},nr:{bakki:1,len:96},e:['bakki','grind'],sc:'strond',viti:1,b:[['holl',104,-18,44,96,17,'#d5dadd']]},
 'Keflavík':{n:'Keflavíkurvöllur',st:'Keflavík',sq:1100,alls:4000,f:{len:72,rows:9,roof:0,seat:'#14307a'},nr:{bakki:1,len:70},e:['bakki','grind'],sc:'nes',flug:1,b:[['hus',-54,-58,22,14,7,'#e9e6dd']]},
 'KA':{n:'KA-völlur',st:'Akureyri',sq:900,alls:1500,g:1,f:{len:46,rows:6,roof:0,seat:'#f2cf15',temp:1},nr:{len:30,rows:4,roof:0,seat:'#1a3f94',temp:1},e:['grind','grind'],sc:'fjordur',krani:1,b:[['hus',-56,-60,40,24,11,'#e7e2d2'],['grunnur',34,-62,62,18,5]]},
 'FH':{n:'Kaplakriki',st:'Hafnarfjörður',sq:3050,alls:6450,f:{len:102,rows:13,roof:'flat',seat:'#30353c'},nr:{len:66,rows:8,roof:0,seat:'#8c939b'},e:['bakki','bakki'],sc:'hraun',b:[['kula',-128,-40,52,74,20],['kula',132,-52,46,66,17]]},
 'Þór Ak.':{n:'Þórsvöllur',st:'Akureyri',sq:1000,alls:2200,braut:1,f:{len:62,rows:9,roof:'up',seat:'#cf1b26'},e:['grind','grind'],sc:'fjordur',b:[['holl',-118,-30,54,96,18,'#e4e8ea']]},
 'ÍBV':{n:'Hásteinsvöllur',st:'Vestmannaeyjar',sq:534,alls:2300,g:1,f:{bakki:1,len:100,hatt:1},nr:{len:38,rows:7,roof:'flat',seat:'#e7ebef',gler:1},e:['grind','bakki'],sc:'eyjar',b:[]},
 'Afturelding':{n:'Varmárvöllur',st:'Mosfellsbær',sq:300,alls:1500,g:1,f:{len:40,rows:5,roof:0,seat:'#c8161d'},e:['grind','bakki'],sc:'hlid',b:[['holl',-70,-64,52,30,12,'#d8d2c6']]},
 'Þróttur R.':{n:'Þróttarvöllur',st:'Laugardalur',sq:600,alls:2000,g:1,f:{len:48,rows:7,roof:'flat',seat:'#d3202a'},e:['grind','grind'],sc:'gardur',b:[['hus',44,-56,26,14,7,'#d9d5cc']]},
 'Fylkir':{n:'Fylkisvöllur',st:'Árbær',sq:1854,alls:2872,g:1,f:{len:92,rows:11,roof:'flat',seat:'#f47b20'},e:['grind','grind'],sc:'dalur',b:[['hus',-70,-54,24,20,8,'#e9e2d2']]},
 'HK':{n:'Kórinn',st:'Kópavogur',sq:1452,alls:1452,g:1,inni:1,f:{len:76,rows:10,roof:0,seat:'#d4202b'},e:['veggur','veggur'],sc:'inni',b:[]},
 'Njarðvík':{n:'Njarðvíkurvöllur',st:'Njarðvík',sq:500,alls:1500,f:{len:36,rows:6,roof:0,seat:'#12804a'},e:['grind','bakki'],sc:'nes',flug:1,b:[['hus',-46,-54,20,12,6,'#dfe5dd']]},
 'Leiknir R.':{n:'Leiknisvöllur',st:'Breiðholt',sq:400,alls:1500,g:1,f:{len:38,rows:5,roof:'flat',seat:'#1b2f7d'},e:['grind','grind'],sc:'breidholt',b:[['hus',40,-54,22,12,6,'#d5dbe3']]},
 'ÍR':{n:'ÍR-völlur',st:'Breiðholt',sq:300,alls:1200,g:1,f:{len:34,rows:5,roof:0,seat:'#1d4fae'},e:['grind','bakki'],sc:'breidholt',b:[['holl',86,-56,54,40,14,'#e4e8ea']]},
 'Grótta':{n:'Gróttuvöllur',st:'Seltjarnarnes',sq:300,alls:1500,g:1,f:{len:34,rows:5,roof:0,seat:'#1b3f9c'},e:['grind','grind'],sc:'strond',viti:1,b:[['hus',-48,-54,28,14,8,'#e9e6dd']]},
 'Vestri':{n:'Torfnesvöllur',st:'Ísafjörður',sq:500,alls:1500,g:1,f:{len:42,rows:7,roof:'flat',seat:'#16295c'},e:['grind','grind'],sc:'vestfirdir',b:[['hus',48,-56,30,18,9,'#e4e0d4']]},
 'Völsungur':{n:'Húsavíkurvöllur',st:'Húsavík',sq:200,alls:1000,g:1,f:{bakki:1,len:80},e:['grind','grind'],sc:'fjordur',haf:1,b:[['hus',-52,-60,20,12,6,'#e9e6dd']]},
 'Grindavík':{n:'Grindavíkurvöllur',st:'Grindavík',sq:1500,alls:1750,f:{len:80,rows:10,roof:'flat',seat:'#f2cf15'},e:['grind','grind'],sc:'hraun',b:[['holl',-104,-46,46,72,16,'#dfe4e7']]},
 'Ægir':{n:'Þorlákshafnarvöllur',st:'Þorlákshöfn',sq:200,alls:1000,braut:1,f:{len:30,rows:4,roof:0,seat:'#f5cd13'},e:['grind','grind'],sc:'nes',b:[['hus',44,-62,30,16,8,'#e4e0d4']]},
 'Haukar':{n:'Ásvellir',st:'Hafnarfjörður',sq:500,alls:1500,g:1,f:{len:44,rows:6,roof:0,seat:'#d11f2a'},e:['grind','grind'],sc:'hraun',b:[['holl',-66,-66,60,32,13,'#b9202a']]},
 'Selfoss':{n:'Selfossvöllur',st:'Selfoss',sq:750,alls:1700,f:{len:54,rows:8,roof:'flat',seat:'#7a1630'},e:['grind','grind'],sc:'sveit',b:[['holl',104,-40,46,70,15,'#dfe4e7']]},
 'Kári':{n:'Akraneshöllin',st:'Akranes',sq:300,alls:700,g:1,inni:1,f:{len:40,rows:4,roof:0,seat:'#5a626b'},e:['veggur','veggur'],sc:'inni',b:[]},
 'Dalvík/Reynir':{n:'Dalvíkurvöllur',st:'Dalvík',sq:400,alls:1000,g:1,f:{bakki:1,len:70},e:['grind','grind'],sc:'fjordur',haf:1,b:[['hus',50,-58,22,14,7,'#e4e0d4']]},
 'Víkingur Ó.':{n:'Ólafsvíkurvöllur',st:'Ólafsvík',sq:300,alls:1200,g:1,f:{len:36,rows:6,roof:'flat',seat:'#1d56c0'},e:['grind','grind'],sc:'vestfirdir',b:[['hus',46,-54,18,12,6,'#e9e6dd']]},
 'Fjölnir':{n:'Fjölnisvöllur',st:'Grafarvogur',sq:700,alls:1200,f:{len:48,rows:8,roof:0,seat:'#f2cf15'},e:['bakki','bakki'],sc:'baer',b:[['holl',126,-20,70,110,20,'#cfd6da']]},
 'KFA':{n:'Fjarðabyggðarhöllin',st:'Reyðarfjörður',sq:200,alls:1000,g:1,inni:1,f:{len:40,rows:4,roof:0,seat:'#5a626b'},e:['veggur','veggur'],sc:'inni',b:[]}
};
const V2={ // minni vellir: [heiti, staður, umhverfi, gervigras, bakki]
 'Kormákur/Hvöt':['Blönduósvöllur','Blönduós','sveit'],'Magni':['Grenivíkurvöllur','Grenivík','fjordur'],'Þróttur V.':['Vogavöllur','Vogar','nes'],
 'Víðir':['Garðsvöllur','Garður','strond'],'Reynir S.':['Sandgerðisvöllur','Sandgerði','nes'],'Tindastóll':['Sauðárkróksvöllur','Sauðárkrókur','fjordur',1],'Höttur':['Vilhjálmsvöllur','Egilsstaðir','hlid'],
 'Sindri':['Sindravellir','Höfn','vestfirdir'],'KF':['Ólafsfjarðarvöllur','Ólafsfjörður','fjordur'],'Hamar':['Grýluvöllur','Hveragerði','hlid'],'Árborg':['Selfossvöllur','Selfoss','sveit'],'Álftanes':['Bessastaðavöllur','Álftanes','nes'],
 'KFR':['Hvolsvöllur','Hvolsvöllur','sveit'],'Skallagrímur':['Skallagrímsvöllur','Borgarnes','strond'],'Þorlákur':['Þorlákshafnarvöllur','Þorlákshöfn','nes'],'Uppsveitir':['Flúðavöllur','Flúðir','sveit'],'Stokkseyri':['Stokkseyrarvöllur','Stokkseyri','strond'],
 'Hörður Í.':['Torfnesvöllur','Ísafjörður','vestfirdir',1],'KFS':['Hásteinsvöllur','Vestmannaeyjar','eyjar',1],'Hafnir':['Hafnavöllur','Reykjanesbær','nes'],'RB':['Njarðvíkurvöllur','Njarðvík','nes'],'Hamrarnir':['Þórsvöllur','Akureyri','fjordur'],'Kría':['Gróttuvöllur','Seltjarnarnes','strond',1]};
const SAMI={'KV':'KR','KH':'Valur','KFG':'Stjarnan','Hvíti riddarinn':'Afturelding','Augnablik':'Breiðablik','Smári':'Breiðablik','Ýmir':'HK','KFS':'ÍBV','ÍH':'FH','KÁ':'Haukar','BF 108':'Víkingur R.','KB':'Leiknir R.','Úlfarnir':'Fram','Elliði':'Fylkir','Árbær':'Fylkir','SR':'Þróttur R.','Afríka':'Leiknir R.','Léttir':'ÍR','KM':'KR','Vængir Júpiters':'Fjölnir','Álafoss':'Afturelding'};
G.VELLIR=V;
const hash=x=>{let h=2166136261;for(const c of String(x))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
G.groundOf=c=>{if(!c||c.country!=='isl')return null;let v=V[c.name];if(v)return v;const q=SAMI[c.name];if(q&&V[q]){const b=V[q];return {...b,alls:Math.min(b.alls,900+hash(c.name)%400)}}
 const m=V2[c.name],h=hash(c.name);return {n:m?m[0]:T(c.name+'-völlur',c.name+' ground'),st:m?m[1]:'',sq:120+h%5*40,alls:500+h%6*100,g:m&&m[3]?1:0,f:h%3?{len:26+h%4*4,rows:4,roof:0,seat:c.col[0]}:{bakki:1,len:70},e:['grind',h%2?'bakki':'grind'],sc:m?m[2]:'baer',b:[['hus',(h%2?1:-1)*(38+h%12),-54,18,12,6,'#e4e0d4']]}};
// sætafjöldi og áhorfendur eins og þeir birtast; tekjurnar reiknast áfram af c.cap svo fjárhagur félaganna breytist ekki
G.seatsOf=(c,x)=>Math.round((x??c.cap)*(c.capK||1)/10)*10;
if(G.attendanceFor){const base=G.attendanceFor;G.attendanceFor=f=>{const a=base(f);if(!a)return a;const h=G.S.clubs[f.h];a.raw=a.att;if(h&&h.capK){a.att=Math.max(20,Math.round(h.cap*h.capK*(h.country==='isl'?Math.pow(a.fill,1.7):Math.min(.998,Math.pow(a.fill,.55)))));a.see=Math.min(1,a.att/Math.max(60,h.cap*h.capK))}return a}}

// ---------- Félögin fá litina, varalitina og vallarstærðina ----------
G.islFelog=S=>{if(!S||!S.clubs)return;for(const c of S.clubs){if(!c||c.country!=='isl')continue;const k=KIT[c.name];if(k&&!c.kitX){c.col=[k[0][0],k[0][1]];c.alt=[k[1][0],k[1][1]]}
  if(!c.capK&&c.cap>0){const v=G.groundOf(c);let n=0;try{const l=S.office&&S.office.lv&&S.office.lv[c.id];n=l&&l.stand||0}catch(e){}c.capK=+(v.alls/(c.cap/Math.pow(1.15,n))).toFixed(5)}}};
{const n0=G.newGame;if(n0)G.newGame=o=>{const s=n0(o);G.islFelog(s||G.S);return s};const l0=G.load;if(l0)G.load=()=>{const r=l0();if(r)try{G.islFelog(G.S)}catch(e){console.warn('ísland',e)}return r}}

// ---------- Veður: í knatthúsi rignir ekki ----------
if(G.weatherFor){const w0=G.weatherFor;G.weatherFor=(f,cc)=>{const w=w0(f,cc),h=G.S&&G.S.clubs[f.h],v=G.groundOf(h);return w&&v&&v.inni&&!f.neutral?{...w,kind:'clear',wind:0,temp:15,night:true,inni:1}:w}}
if(G.weatherText){const t0=G.weatherText;G.weatherText=w=>w&&w.inni?T('Innanhúss 15 °C','Indoors 15 °C'):t0(w)}
})(globalThis.G=globalThis.G||{});
