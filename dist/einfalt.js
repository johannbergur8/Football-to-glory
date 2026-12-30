// einfalt.js — Leiðsögn á flóknustu skjánum svo nýr stjóri viti hvað á að gera næst.
//  Markaður: njósnarinn nefnir allt að þrjá sem myndu bæta veikustu stöðurnar og félagið hefur efni á.
//  Tilboð: ein lína um hvernig líklegt er að seljandinn svari. Fjármál: staðan í tveimur setningum.
//  Leikkerfi: hvað kerfið og hugarfarið þýða, og hvað skammstafanir á stöðum standa fyrir.
// Njósnarinn veit meira en leikmannalistinn sýnir en ekki allt: mat hans liggur á milli listans og raunverulegu tölunnar og getur verið rangt.
(function(G){
'use strict';
if(!G||typeof document==='undefined')return;
const S=()=>G.S,is=()=>G.lang==='is',T=(a,b)=>is()?a:b,esc=s=>G.esc(String(s??''));
const me=()=>{const s=S();return s&&s.user>=0?s.clubs[s.user]:null};
const POS={GK:['Markvörður','Goalkeeper'],DL:['Vinstri bakvörður','Left back'],DC:['Miðvörður','Centre back'],DR:['Hægri bakvörður','Right back'],DM:['Varnartengiliður','Defensive midfielder'],MC:['Miðjumaður','Central midfielder'],ML:['Vinstri kantmaður','Left winger'],MR:['Hægri kantmaður','Right winger'],AM:['Sóknartengiliður','Attacking midfielder'],ST:['Framherji','Striker'],DF:['Allir varnarmenn','All defenders'],MF:['Allir miðjumenn','All midfielders'],FW:['Allir framherjar','All forwards']};
G.posName=k=>POS[k]?T(POS[k][0],POS[k][1]):k;
G.posLegend=()=>`<details class="posLg small"><summary>${T('Hvað þýða stafirnir?','What do the letters mean?')}</summary><div>${['GK','DL','DC','DR','DM','MC','ML','MR','AM','ST'].map(k=>`<span><b class="pos ${G.POS_GROUP[k]}">${k}</b> ${esc(G.posName(k))}</span>`).join('')}</div></details>`;

// ---------- Njósnarinn mælir með ----------
let memo={k:'',l:[]};
const two=v=>{const m=Math.pow(10,Math.max(0,Math.floor(Math.log10(Math.max(1,v)))-1));return Math.round(v/m)*m};
G.scoutPicks=()=>{
 const s=S(),c=me();if(!c||s.net||s.scen&&s.mom)return [];
 const sq=G.squad(c.id).filter(p=>!p.loan||p.loan.from===c.id||p.c===c.id),win=!!G.windowAt(c.country,s.day),wages=G.clubWages(c.id);
 const key=[s.seed0,s.day,c.id,c.formation,Math.round(c.tbud),Math.round(c.wbud),wages,sq.length,(s.bids||[]).length].join();if(memo.k===key&&memo.s===s)return memo.l;
 // slakasti byrjunarmaðurinn í hverri stöðu
 const used=new Set(),weak={};for(const [pos] of G.FORMATIONS[c.formation]||G.FORMATIONS['4-4-2']){let b=null,br=-1;for(const p of sq){if(used.has(p.id))continue;const r=G.ratingIn({...p,cond:100},pos);if(r>br){br=r;b=p}}if(!b)continue;used.add(b.id);if(!weak[pos]||br<weak[pos].r)weak[pos]={r:br,p:b}}
 const open=new Set((s.bids||[]).filter(b=>b.buyer===s.user&&['pending','countered','accepted','rejected'].includes(b.status)&&s.day-b.day<40).map(b=>b.pid)),best={};
 for(const p of s.players){const w=weak[p.pos];if(!w||p.c===s.user||p.loan||p.retired||p.age>33||open.has(p.id)||p.c>=0&&!win)continue;
  const est=Math.round(G.caEst(p)*.35+G.caOf(p)*.65),gain=est-w.r;if(gain<2)continue;const v=G.value(p);if(p.c>=0&&v>c.tbud)continue;const cur=best[p.pos];if(cur&&cur.sc>=gain)continue;
  if(G.interest(p,c)<.2||p.c>=0&&G.notForSale(p,c))continue;const fee=p.c<0?0:two(G.asking(p,c));if(fee>c.tbud)continue;if(wages+G.wageDemand(p,c)>c.wbud)continue;
  const sc=gain-(c.tbud>0?fee/c.tbud*4:0)-Math.max(0,p.age-27)*.8;if(!cur||sc>cur.sc)best[p.pos]={p,sc,gain,fee,pos:p.pos,old:w.p}}
 const l=Object.values(best).sort((a,b)=>b.sc-a.sc).slice(0,3);memo={k:key,s,l};return l};
const JOKE=[['Hann horfði á þá alla í gegnum girðinguna.','He watched all of them through the fence.'],['Hann er með kíki. Hann keypti hann sjálfur, á útsölu.','He owns binoculars. He bought them himself, in a sale.'],['Skýrslan er skrifuð aftan á kassakvittun en efnið er gott.','The report is written on the back of a receipt, but the content is good.'],['Hann skilaði líka reikningi fyrir níu pylsur. Vinnuferð.','He also handed in a bill for nine hot dogs. Work trip.'],['Hann tekur fram að veðrið var vont og sætin blaut.','He would like it noted that the weather was bad and the seats were wet.']];
const NONE=[['Hann leitaði alls staðar og fann engan betri sem þið hafið efni á. Hann fann samt mjög góða pylsusjoppu.','He looked everywhere and found nobody better that you can afford. He did find a very good hot dog stand.'],['Enginn á viðráðanlegu verði bætir liðið núna. Hann mælir með að selja einhvern fyrst, helst þann sem syngur í klefanum.','Nobody at a sensible price improves the team right now. He suggests selling someone first, ideally the one who sings in the dressing room.']];
G.mkPicks=()=>{
 const s=S(),c=me();if(!c||s.net)return '';const l=G.scoutPicks(),win=!!G.windowAt(c.country,s.day),wk=Math.floor(s.day/7);
 if(!l.length&&!win)return '';const j=(l.length?JOKE:NONE)[wk%(l.length?JOKE:NONE).length];
 return `<section class="card mkP"><h3>${T('Njósnarinn mælir með','The scout recommends')}</h3><p class="small mut">${T(j[0],j[1])}</p>${l.map(({p,gain,fee,pos,old})=>`<button class="mkPk" data-act="player:${p.id}"><b class="pos ${G.POS_GROUP[pos]}">${pos}</b><span class="mkPn"><b>${esc(p.n)}</b><span class="small mut">${p.age} ${T('ára','yrs')} · ${p.c>=0?esc(s.clubs[p.c].name):T('Samningslaus','Free agent')}</span><span class="small">${T(`${G.posName(pos)}: líklega ${gain} stigum betri en ${G.sn(old.n)}`,`${G.posName(pos)}: probably ${gain} points better than ${G.sn(old.n)}`)}</span></span><span class="mkPv"><b>${fee?G.money(fee):T('Frítt','Free')}</b><span class="small mut">${fee?T('um það bil','roughly'):T('bara laun','wages only')}</span></span></button>`).join('')}</section>`};

// ---------- Líklegt svar við tilboði ----------
const hsh=n=>{let h=Math.imul(n^0x5bd1e995,2654435761);h^=h>>>15;return (h>>>0)/4294967296};
G.bidTip=(p,fee)=>{const c=me();if(!c||!p||p.c<0||p.c===c.id)return '';
 const ask=G.asking(p,c)*(.95+hsh(p.id)*.1),nfs=G.notForSale(p,c),r=fee/Math.max(1,nfs?ask*1.6:ask);
 if(fee>c.tbud)return [1,T('Þetta er meira en þú átt. Gjaldkerinn er byrjaður að anda í poka.','That is more than you have. The treasurer is breathing into a bag.')];
 return r>=1.25?[3,T('Þeir segja já áður en þú klárar setninguna. Þú ert líklega að borga of mikið.','They will say yes before you finish the sentence. You are probably overpaying.')]:r>=1?[3,T('Þeir segja líklega já.','They will probably say yes.')]:r>=.76?[2,T('Þeir biðja líklega um aðeins meira.','They will probably ask for a bit more.')]:[1,nfs?T('Hann er ekki til sölu á venjulegu verði.','He is not for sale at a normal price.'):T('Of lágt. Þeir lesa þetta upphátt á kaffistofunni.','Too low. They will read this out loud in the canteen.')]};
const upd=()=>{const el=document.getElementById('bidTip'),inp=document.getElementById('bidFee');if(!el||!inp)return;const p=S().players.find(x=>x.id===+el.dataset.p),r=G.bidTip(p,(+inp.value||0)/(+inp.dataset.r||1));if(!r)return;el.textContent=r[1];el.dataset.t=r[0]};
document.addEventListener('input',e=>{if(e.target.id==='bidFee')upd()});
document.addEventListener('click',e=>{if(e.target.closest('[data-adj],[data-set]'))setTimeout(upd,0)});
G.bidTipHtml=p=>{const c=me();if(!c)return '';const r=G.bidTip(p,Math.max(0,Math.min(G.value(p),Math.floor(c.tbud/1e4)*1e4)));return r?`<div class="bidTip small" id="bidTip" data-p="${p.id}" data-t="${r[0]}" role="status">${r[1]}</div>`:''};

// ---------- Fjármálin í stuttu máli ----------
G.finShort=net=>{ // net: meðaltal á viku
 const c=me();if(!c)return '';const w=Math.max(0,c.wbud-G.clubWages(c.id)),m=G.money(Math.abs(Math.round(net))),yr=net<0&&c.bal>0?c.bal/-net/52:99,flat=Math.abs(net)<Math.max(500,c.bal*.0004);
 const a=c.bal<0?T('Félagið skuldar. Hér þarf að selja eða spara, helst í gær.','The club is in debt. You need to sell or save, preferably yesterday.'):flat?T('Félagið er nokkurn veginn á núlli.','The club is roughly breaking even.'):net>0?T(`Félagið græðir um ${m} á viku.`,`The club makes about ${m} a week.`):T(`Félagið tapar um ${m} á viku. ${yr>4?'Sjóðurinn þolir það í mörg ár.':yr>1.5?`Sjóðurinn þolir það í um ${Math.round(yr)} ár.`:`Sjóðurinn klárast á um ${Math.max(1,Math.round(yr*12))} mánuðum ef ekkert breytist.`}`,`The club loses about ${m} a week. ${yr>4?'The bank balance can take that for many years.':yr>1.5?`The bank balance can take that for about ${Math.round(yr)} years.`:`The money runs out in about ${Math.max(1,Math.round(yr*12))} month${Math.round(yr*12)>1?'s':''} if nothing changes.`}`);
 const b=T(`Þú mátt kaupa fyrir ${G.money(c.tbud)} og bæta við launum upp á ${G.money(w)} á viku.`,`You may spend ${G.money(c.tbud)} on players and add ${G.money(w)} a week in wages.`);
 const q=c.bal<0?T('„Ég er hætt að opna gluggapóst.“','"I have stopped opening letters with windows."'):yr<1?T('„Ég sef vel. Ég sef á reikningunum.“','"I sleep well. I sleep on the invoices."'):net>0&&!flat?T('„Ég keypti nýjan yddara. Ekki segja stjórninni.“','"I bought a new pencil sharpener. Do not tell the board."'):T('„Þetta sleppur. Slökktu samt ljósin í klefanum.“','"We will manage. Do turn off the dressing room lights, though."');
 return `<div class="card finS"><p><b>${a}</b> ${b}</p><p class="small mut">${q} – ${T('Dagbjört, gjaldkeri','Dagbjört, treasurer')}</p></div>`};

// ---------- Hvað þýðir kerfið? ----------
const FORM={'4-4-2':['Einfalt og traust. Tveir framherjar sem þurfa góða kantmenn. Afi þinn samþykkir.','Simple and solid. Two strikers who need good wingers. Your grandfather approves.'],
 '4-3-3':['Sóknarsinnað með breidd. Þarf fljóta kantmenn og einn framherja sem getur skorað.','Attacking and wide. Needs quick wingers and one striker who can score.'],
 '4-2-3-1':['Tveir verja vörnina og sóknartengiliðurinn stýrir öllu. Gott ef þú átt einn listamann.','Two protect the defence and the attacking midfielder runs the show. Good if you have one artist.'],
 '3-5-2':['Þrír miðverðir og full miðja. Ræður miðsvæðinu en kantmennirnir hlaupa eins og póstburðarmenn.','Three centre backs and a packed midfield. Controls the centre, but the wide men run like postmen.'],
 '5-3-2':['Fimm í vörn. Erfitt að brjóta niður, gott gegn sterkari liðum, ekki alltaf fallegt.','Five at the back. Hard to break down, good against stronger teams, not always pretty.']};
const STYLE={'-1':['Varnarsinnað: færri mörk í báðar áttir. Gott á útivelli gegn sterku liði.','Defensive: fewer goals at both ends. Good away to a strong team.'],'0':['Jafnvægi: öruggt val ef þú ert ekki viss.','Balanced: a safe choice if you are not sure.'],'1':['Sóknarsinnað: fleiri mörk í báðar áttir. Gott heima gegn slakara liði.','Attacking: more goals at both ends. Good at home against a weaker team.']};
G.tacTip=c=>{const f=FORM[c.formation],s=STYLE[String(c.style||0)];return `<div class="small tacTip" id="tacTip">${f?`<p><b>${esc(c.formation)}</b> ${esc(T(f[0],f[1]))}</p>`:''}${s?`<p>${esc(T(s[0],s[1]))}</p>`:''}</div>`};
})(globalThis.G=globalThis.G||{});
