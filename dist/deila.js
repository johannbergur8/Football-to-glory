// deila.js — Deilispjald: mynd af úrslitum síðasta leiks (staða, markaskorarar, uppstilling þín og slóð leiksins) eða tímabilinu öllu
// sem hægt er að sækja eða deila. Myndin er teiknuð í vafranum og fer hvergi nema þú sendir hana áfram.
// Á henni stendur alltaf að hún sé úr tölvuleik, svo enginn taki hana fyrir raunveruleg úrslit.
// Félög eru sýnd með litum sínum og skammstöfun: engin merki félaga eða styrktaraðila.
(function(G){
'use strict';
if(!G||typeof document==='undefined')return;
const S=()=>G.S,is=()=>G.lang==='is',T=(a,b)=>is()?a:b,esc=s=>G.esc(String(s??''));
const W=1080,H=1350,CHALK='#EDF2EC',MUT='#9DB5A9',SLOD='ahlidarlinunni.pages.dev';
const DISP='BSD,"Barlow Condensed","Arial Narrow",sans-serif',TXT='Barlow,system-ui,sans-serif';
const lum=c=>{try{return G.lum?G.lum(c):.4}catch(e){return .4}};
const hex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#5B6E64';
const shortOf=c=>c.short||String(c.name||'').replace(/[^A-Za-zÀ-ÿ]/g,'').slice(0,3).toUpperCase();
// texti sem minnkar þar til hann kemst fyrir
function fitText(g,txt,x,y,max,size,font,min=14){let s=size;for(;s>min;s-=2){g.font=font.replace('%',s);if(g.measureText(txt).width<=max)break}g.font=font.replace('%',s);g.fillText(txt,x,y,max);return s}
function wrap(g,txt,max){const w=String(txt).split(/\s+/),L=[];let cur='';for(const x of w){const t=cur?cur+' '+x:x;if(g.measureText(t).width>max&&cur){L.push(cur);cur=x}else cur=t}if(cur)L.push(cur);return L}
function disc(g,x,y,r,club){
 const a=hex(club.col&&club.col[0]),b=hex(club.col&&club.col[1]);
 g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=a;g.fill();g.lineWidth=Math.max(3,r*.09);g.strokeStyle=lum(a)<.08?'#9fb3a8':b===a?CHALK:b;g.stroke();
 g.fillStyle=lum(a)>.55?'#0C281F':'#FFFFFF';g.textAlign='center';g.textBaseline='middle';fitText(g,shortOf(club),x,y+r*.04,r*1.5,Math.round(r*.72),'900 %px '+DISP)}
function data(){
 const s=S(),r=s&&s.lastMatch;if(!r)return null;
 const Hc=s.clubs[r.home],Ac=s.clubs[r.away],u=r.home===s.user?0:1,me=s.clubs[s.user],f=r.f||{};
 const name=id=>{const p=s.players.find(x=>x.id===id);if(p)return p.n;for(const k of [0,1]){const x=(r.ratings[k]||[]).find(q=>q.id===id);if(x)return x.name}return ''};
 const goals=r.events.filter(e=>e.type==='goal').sort((a,b)=>a.min-b.min);
 const sc=k=>{const by=new Map();for(const e of goals.filter(e=>e.t===k)){const key=e.by+(e.own?'o':'');if(!by.has(key))by.set(key,{n:G.sn(name(e.by))+(e.own?' ('+T('sjálfsmark','o.g.')+')':''),m:[]});by.get(key).m.push(e.min+"'"+(e.pen?' ('+T('víti','pen.')+')':''))}return [...by.values()].map(x=>x.n+' '+x.m.join(', '))};
 let comp='';try{if(f.fr)comp=T('Æfingaleikur','Friendly');else if(f.cup){const c=G.cupOf(f);comp=G.cupName(c)+(G.roundName?' · '+G.roundName(c,f.ri):'')}else{const lg=G.leagueOf(me);comp=lg.name+(f.r?' · '+T('umferð','round')+' '+f.r:'')}}catch(e){}
 let date='';try{date=G.fmtDate(f.d??s.day,{day:'numeric',month:'long',year:'numeric'})}catch(e){}
 // uppstillingin þín: þeir sem byrjuðu og eru enn í liðinu, í stöðunum úr leikkerfinu
 const shape=G.shapeOf(me),played=new Set((r.ratings[u]||[]).map(x=>x.id)),xi=[];
 me.lineup.xi.forEach((id,i)=>{const p=s.players.find(x=>x.id===id);if(p&&shape[i]&&played.has(id))xi.push({n:G.sn(p.n),pos:shape[i][0],x:shape[i][2],d:shape[i][1],g:goals.filter(e=>e.by===id&&e.t===u&&!e.own).length})});
 return {H:Hc,A:Ac,u,score:r.score,sc:[sc(0),sc(1)],comp,date,xi,form:me.formation,me,mgr:s.manager&&s.manager.name||'',head:G._ftHead||'',pen:f.pen||null}}
function teikna(d){
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 // bakgrunnur: kvöldleikur undir flóðljósum
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#143B2C');bg.addColorStop(.55,'#0C281F');bg.addColorStop(1,'#081C15');g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.fillStyle='rgba(255,255,255,.022)';for(let i=0;i<W;i+=180)g.fillRect(i,0,90,H);
 const gl=g.createRadialGradient(W*.82,-80,10,W*.82,-80,620);gl.addColorStop(0,'rgba(255,241,194,.16)');gl.addColorStop(1,'rgba(255,241,194,0)');g.fillStyle=gl;g.fillRect(0,0,W,700);
 // haus
 g.textBaseline='alphabetic';g.textAlign='left';g.fillStyle=CHALK;g.font='900 58px '+DISP;g.fillText(T('Á HLIÐARLÍNUNNI','ON THE TOUCHLINE'),60,88);
 g.textAlign='right';g.fillStyle=MUT;fitText(g,d.comp,W-60,62,470,28,'600 %px '+TXT);g.font='500 24px '+TXT;g.fillText(d.date,W-60,96);
 g.fillStyle=CHALK;g.fillRect(60,118,W-120,3);
 // fyrirsögn leiksins
 g.textAlign='center';g.fillStyle=CHALK;g.font='600 34px '+TXT;const hl=d.head?wrap(g,d.head,W-160).slice(0,2):[];hl.forEach((l,i)=>g.fillText(l,W/2,178+i*42));
 // staðan
 const y0=hl.length>1?250:230;
 disc(g,200,y0+92,74,d.H);disc(g,W-200,y0+92,74,d.A);
 g.textBaseline='alphabetic';g.fillStyle=CHALK;g.textAlign='center';
 fitText(g,d.H.name,200,y0+212,330,36,'700 %px '+TXT,20);fitText(g,d.A.name,W-200,y0+212,330,36,'700 %px '+TXT,20);
 g.font='900 176px '+DISP;g.fillText(d.score[0]+' – '+d.score[1],W/2,y0+152);
 if(d.pen){g.font='600 24px '+TXT;g.fillStyle=MUT;g.fillText(T('Vítakeppni','Penalties')+' '+d.pen[0]+'–'+d.pen[1],W/2,y0+192)}
 // markaskorarar
 g.fillStyle=MUT;const ys=y0+258;
 [[d.sc[0],200],[d.sc[1],W-200]].forEach(([L,x])=>{const show=L.slice(0,4);if(L.length>4)show[3]=T(`og ${L.length-3} til viðbótar`,`and ${L.length-3} more`);show.forEach((l,i)=>fitText(g,l,x,ys+i*31,380,25,'500 %px '+TXT,17))});
 // völlurinn með liðinu þínu
 const rows=Math.max(1,Math.min(4,Math.max(d.sc[0].length,d.sc[1].length))),px=96,py=ys+rows*31+18,pw=W-192,ph=H-150-py;
 g.save();g.beginPath();if(g.roundRect)g.roundRect(px,py,pw,ph,18);else g.rect(px,py,pw,ph);g.clip();g.fillStyle='#2A6036';g.fillRect(px,py,pw,ph);g.fillStyle='#2F6A3C';for(let i=0;i<8;i+=2)g.fillRect(px,py+i*ph/8,pw,ph/8);
 g.strokeStyle='rgba(237,242,236,.5)';g.lineWidth=3;g.strokeRect(px+14,py+14,pw-28,ph-28);
 g.beginPath();g.moveTo(px+14,py+14);g.lineTo(px+pw-14,py+14);g.stroke();
 g.beginPath();g.arc(px+pw/2,py+14,78,0,Math.PI);g.stroke();                                   // miðjuhringurinn (hálfur)
 const bw=pw*.46,bh=ph*.2;g.strokeRect(px+(pw-bw)/2,py+ph-14-bh,bw,bh);g.strokeRect(px+(pw-bw*.44)/2,py+ph-14-bh*.38,bw*.44,bh*.38); // vítateigur og markteigur
 g.restore();
 const kc=hex(d.me.col&&d.me.col[0]),kt=lum(kc)>.55?'#0C281F':'#FFFFFF';
 if(d.xi.length){const ds=d.xi.map(q=>q.d),d0=Math.min(...ds),d1=Math.max(...ds),dr=d1-d0||1; // dýptin teygð yfir allan völlinn
  for(const q of d.xi){const x=px+40+q.x*(pw-80),y=py+62+(1-(q.d-d0)/dr)*(ph-170),gk=q.pos==='GK';
   const gc=lum(kc)>.5?'#123629':'#E9B949'; // markvörðurinn í öðrum lit en liðið
   g.beginPath();g.arc(x,y,25,0,7);g.fillStyle=gk?gc:kc;g.fill();g.lineWidth=3;g.strokeStyle=gk?(gc==='#123629'?CHALK:'#0C281F'):lum(kc)<.08?'#9fb3a8':CHALK;g.stroke();
   g.fillStyle=gk?(gc==='#123629'?CHALK:'#0C281F'):kt;g.textAlign='center';g.textBaseline='middle';g.font='700 17px '+TXT;g.fillText(q.pos,x,y+1);
   g.textBaseline='alphabetic';g.fillStyle=CHALK;g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=6;fitText(g,q.n,x,y+50,168,23,'600 %px '+TXT,15);g.shadowBlur=0;
   for(let i=0;i<Math.min(4,q.g);i++){g.beginPath();g.arc(x+34+i*15,y-16,6,0,7);g.fillStyle='#FFFFFF';g.fill();g.lineWidth=1.5;g.strokeStyle='#0C281F';g.stroke()}}
  g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle='rgba(237,242,236,.85)';g.font='700 22px '+TXT;g.fillText(shortOf(d.me)+' · '+d.form,px+28,py+ph-28)}
 else{g.fillStyle=CHALK;g.textAlign='center';g.font='600 28px '+TXT;g.fillText(T('Uppstillingin er ekki til lengur.','The line-up is no longer available.'),W/2,py+ph/2)}
 // fótur: alltaf merkt sem efni úr tölvuleik
 g.textBaseline='alphabetic';g.textAlign='left';g.fillStyle=CHALK;g.font='600 26px '+TXT;g.fillText(T('Úr tölvuleiknum Á hliðarlínunni. Ekki raunveruleg úrslit.','From the video game On the Touchline. Not a real result.'),60,H-88);
 g.fillStyle=MUT;g.font='500 24px '+TXT;if(d.mgr)g.fillText(T('Þjálfari: ','Manager: ')+d.mgr,60,H-50);
 g.textAlign='right';g.fillStyle='#62D8A4';g.font='700 26px '+TXT;g.fillText(SLOD,W-60,H-50);
 return c}
const slug=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ð/g,'d').replace(/þ/g,'th').replace(/æ/g,'ae').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'');
const letur=async()=>{try{if(document.fonts&&document.fonts.load)await Promise.all([document.fonts.load('900 58px BSD'),document.fonts.load('600 26px Barlow'),document.fonts.load('700 26px Barlow'),document.fonts.load('500 24px Barlow')])}catch(e){}};
G.shareCard=async()=>{
 const d=data();if(!d)return null;
  await letur();
 const c=teikna(d),file=`a-hlidarlinunni-${slug(shortOf(d.H))}-${d.score[0]}-${d.score[1]}-${slug(shortOf(d.A))}.png`;
 return {canvas:c,file,d}};
// ---- tímabilið á mynd ----
function dataT(){
 const s=S(),r=s&&s.review;if(!r||s.net)return null;const c=s.clubs[r.club];if(!c)return null;
 const mv=r.move||(r.zone==='up'||r.zone==='down'?r.zone:''),cup=(r.trophies||[]).filter(x=>!String(x).startsWith(r.league+' '));
 const head=r.rank===1?T('Meistarar!','Champions!'):mv==='up'?T('Upp um deild!','Promoted!'):cup.length?T('Bikar í hús!','Trophy winners!'):mv==='down'?T('Fall um deild','Relegated'):T(`${r.rank}. sæti`,`${G.ord(r.rank)} place`);
 const mork=p=>{const h=(p.hx||[]).filter(h=>h[0]===r.season&&h[1]===c.name).pop();return h?h[3]:p.st?p.st.g:0},top=G.squad(c.id).map(p=>[mork(p),p]).sort((a,b)=>b[0]-a[0])[0];
 const rows=(r.rows||[]).map((x,i)=>({...x,i:i+1,n:s.clubs[x.id].name}));let syna=rows.slice(0,7);if(r.rank>7)syna=[...rows.slice(0,3),null,...rows.slice(Math.min(r.rank-2,rows.length-3),Math.min(r.rank-2,rows.length-3)+3)];
 return {c,r,head,cup,rows:syna,top:top&&top[0]>0?{n:top[1].n,g:top[0]}:null,mgr:s.manager&&s.manager.name||'',gull:r.rank===1||cup.length>0||mv==='up'}}
function teiknaT(d){
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),GULL='#F2C94C';
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#143B2C');bg.addColorStop(.55,'#0C281F');bg.addColorStop(1,'#081C15');g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.fillStyle='rgba(255,255,255,.022)';for(let i=0;i<W;i+=180)g.fillRect(i,0,90,H);
 const gl=g.createRadialGradient(W/2,300,10,W/2,300,640);gl.addColorStop(0,d.gull?'rgba(242,201,76,.20)':'rgba(255,241,194,.12)');gl.addColorStop(1,'rgba(255,241,194,0)');g.fillStyle=gl;g.fillRect(0,0,W,960);
 g.textBaseline='alphabetic';g.textAlign='left';g.fillStyle=CHALK;g.font='900 58px '+DISP;g.fillText(T('Á HLIÐARLÍNUNNI','ON THE TOUCHLINE'),60,88);
 g.textAlign='right';g.fillStyle=MUT;fitText(g,d.r.league+' · '+d.r.season,W-60,86,470,30,'600 %px '+TXT);
 g.fillStyle=CHALK;g.fillRect(60,118,W-120,3);
 disc(g,W/2,236,82,d.c);
 g.textBaseline='alphabetic';g.textAlign='center';g.fillStyle=CHALK;fitText(g,d.c.name,W/2,376,W-160,46,'700 %px '+TXT,26);
 g.fillStyle=d.gull?GULL:CHALK;fitText(g,d.head.toUpperCase(),W/2,516,W-120,148,'900 %px '+DISP,60);
 const L=[];L.push(T(`${d.r.rank}. sæti af ${d.r.of}. Stjórnin bjóst við ${d.r.exp}. sæti.`,`${G.ord(d.r.rank)} of ${d.r.of}. The board expected ${G.ord(d.r.exp)}.`));if(d.cup.length)L.push(d.cup.slice(0,2).join(' · '));if(d.top)L.push(T('Markahæstur: ','Top scorer: ')+d.top.n+', '+G.fjT(d.top.g,['mark','mörk'],['goal','goals']));
 g.fillStyle=CHALK;L.forEach((l,i)=>fitText(g,l,W/2,578+i*46,W-140,32,'500 %px '+TXT,20));
 // taflan: þitt lið í lit
 const y0=578+L.length*46+14,rh=Math.min(66,(H-250-y0)/d.rows.length);
 d.rows.forEach((x,i)=>{const y=y0+i*rh;if(!x){g.fillStyle=MUT;g.textAlign='center';g.font='700 30px '+TXT;g.fillText('…',W/2,y+rh*.55);return}
  const me=x.id===d.r.club;g.fillStyle=me?(d.gull?GULL:'#62D8A4'):i%2?'rgba(237,242,236,.05)':'rgba(237,242,236,.09)';g.beginPath();if(g.roundRect)g.roundRect(60,y,W-120,rh-6,10);else g.rect(60,y,W-120,rh-6);g.fill();
  g.fillStyle=me?'#0C281F':CHALK;const b=y+(rh-6)/2+11,w=me?'800':'500';g.textAlign='right';g.font=w+' 32px '+TXT;g.fillText(x.i+'.',132,b);g.textAlign='left';fitText(g,x.n,156,b,620,32,w+' %px '+TXT,20);g.textAlign='right';g.font='800 32px '+TXT;g.fillText(x.pts??'',W-88,b)});
 g.textAlign='center';g.fillStyle=CHALK;g.font='700 36px '+TXT;g.fillText(T('Hvað nærð þú langt með þitt lið?','How far can you take your team?'),W/2,H-166);
 g.textAlign='left';g.font='600 26px '+TXT;g.fillText(T('Úr tölvuleiknum Á hliðarlínunni. Ekki raunveruleg úrslit.','From the video game On the Touchline. Not a real result.'),60,H-88);
 g.fillStyle=MUT;g.font='500 24px '+TXT;if(d.mgr)g.fillText(T('Þjálfari: ','Manager: ')+d.mgr,60,H-50);
 g.textAlign='right';g.fillStyle='#62D8A4';g.font='700 26px '+TXT;g.fillText(SLOD,W-60,H-50);
 return c}
G.seasonCard=async()=>{const d=dataT();if(!d)return null;await letur();return {canvas:teiknaT(d),file:`a-hlidarlinunni-${slug(d.c.name)}-${slug(d.r.season)}.png`,d}};
// ---- glugginn: mynd, deiling, Facebook, afritun og niðurhal ----
const talid=()=>{try{if(G.telja)G.telja('deilt')}catch(e){}};
async function syna(r,titill,alt,texti){
 const url=r.canvas.toDataURL('image/png'),sl='https://'+SLOD+'/';
 let blob=null;try{blob=await new Promise(ok=>r.canvas.toBlob(ok,'image/png'))}catch(e){}
 const f=blob&&typeof File==='function'?new File([blob],r.file,{type:'image/png'}):null,can=!!(f&&navigator.canShare&&navigator.share&&(()=>{try{return navigator.canShare({files:[f]})}catch(e){return false}})()),simi=!can&&!!navigator.share&&matchMedia('(pointer:coarse)').matches,ha=can||simi;
 G.modal(`<div class="dl"><div class="row sp"><h2>${titill}</h2><button data-act="close" class="pX" aria-label="${T('Loka','Close')}">✕</button></div>
  <img class="dlImg" src="${url}" alt="${esc(alt)}" width="${W}" height="${H}">
  <div class="row dlB">${ha?`<button class="pri" id="dlShare">${T('Deila','Share')}</button>`:''}<a class="btn ${ha?'':'pri'}" id="dlFb" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(sl)}">${T('Deila á Facebook','Share on Facebook')}</a><button id="dlCopy">${T('Afrita texta og slóð','Copy text and link')}</button><a class="btn" id="dlGet" href="${url}" download="${esc(r.file)}">${T('Sækja mynd','Download image')}</a></div>
  <div class="small mut">${T('Facebook sýnir slóðina á leikinn. Viltu hafa myndina með? Sæktu hana fyrst og settu hana í færsluna. Ef niðurhalið virkar ekki skaltu halda fingri á myndinni eða hægrismella. Myndin er búin til í vafranum þínum og fer hvergi nema þú sendir hana.','Facebook shows the link to the game. Want the image too? Download it first and add it to your post. If the download does not work, press and hold the image or right-click it. The image is made in your browser and goes nowhere unless you send it.')}</div></div>`);
 const el=i=>document.getElementById(i),b=el('dlShare');
 if(b)b.onclick=async()=>{try{await navigator.share(can?{files:[f],title:alt,text:texti+' '+sl}:{title:alt,text:texti,url:sl});talid()}catch(e){}};
 el('dlFb').onclick=talid;el('dlGet').onclick=talid;
 el('dlCopy').onclick=async e=>{const k=e.currentTarget,t=texti+' '+sl;let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(x){try{const a=document.createElement('textarea');a.value=t;a.readOnly=true;k.after(a);a.select();a.setSelectionRange(0,999);ok=document.execCommand('copy');a.remove()}catch(y){}}
  k.textContent=ok?T('Afritað','Copied'):T('Ekki tókst að afrita','Could not copy');if(ok)talid()}}
async function opna(){const r=await G.shareCard();if(!r||!G.modal)return;const a=`${r.d.H.name} ${r.d.score[0]}–${r.d.score[1]} ${r.d.A.name}`;syna(r,T('Deila úrslitunum','Share the result'),a,a+' '+T('í tölvuleiknum Á hliðarlínunni.','in the video game On the Touchline.'))}
async function opnaT(){const r=await G.seasonCard();if(!r||!G.modal)return;const {c,r:v}=r.d,a=`${c.name}: ${T(v.rank+'. sæti',G.ord(v.rank)+' place')}, ${v.league} ${v.season}`;syna(r,T('Deila tímabilinu','Share your season'),a,T(`Tímabilið mitt í tölvuleiknum Á hliðarlínunni. ${a}. Hvað nærð þú langt með þitt lið?`,`My season in the video game On the Touchline. ${a}. How far can you take your team?`))}
document.addEventListener('click',e=>{const el=e.target.closest('[data-act="share"],[data-act="shareseason"]');if(!el)return;e.preventDefault();el.dataset.act==='share'?opna():opnaT()});
})(globalThis.G=globalThis.G||{});
