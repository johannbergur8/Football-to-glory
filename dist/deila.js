// deila.js — Deilispjald: mynd af úrslitum síðasta leiks (staða, markaskorarar, uppstilling þín og slóð leiksins)
// sem hægt er að sækja eða deila. Myndin er teiknuð í vafranum og fer hvergi nema þú sendir hana áfram.
// Á henni stendur alltaf að hún sé úr tölvuleik, svo enginn taki hana fyrir raunveruleg úrslit.
// Félög eru sýnd með litum sínum og skammstöfun: engin merki félaga eða styrktaraðila.
(function(G){
'use strict';
if(!G||typeof document==='undefined')return;
const S=()=>G.S,is=()=>G.lang==='is',T=(a,b)=>is()?a:b,esc=s=>G.esc(String(s??''));
const W=1080,H=1350,CHALK='#EDF2EC',MUT='#9DB5A9',SLOD=typeof location!=='undefined'&&/\.pages\.dev$/.test(location.hostname)?location.hostname:'johannbergur8.github.io/Football-to-glory';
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
G.shareCard=async()=>{
 const d=data();if(!d)return null;
 try{if(document.fonts&&document.fonts.load)await Promise.all([document.fonts.load('900 58px BSD'),document.fonts.load('600 26px Barlow'),document.fonts.load('700 26px Barlow'),document.fonts.load('500 24px Barlow')])}catch(e){}
 const c=teikna(d),file=`a-hlidarlinunni-${slug(shortOf(d.H))}-${d.score[0]}-${d.score[1]}-${slug(shortOf(d.A))}.png`;
 return {canvas:c,file,d}};
async function opna(){
 const r=await G.shareCard();if(!r||!G.modal)return;
 const url=r.canvas.toDataURL('image/png'),alt=`${r.d.H.name} ${r.d.score[0]}–${r.d.score[1]} ${r.d.A.name}`;
 let blob=null;try{blob=await new Promise(ok=>r.canvas.toBlob(ok,'image/png'))}catch(e){}
 const f=blob&&typeof File==='function'?new File([blob],r.file,{type:'image/png'}):null,can=!!(f&&navigator.canShare&&navigator.share&&(()=>{try{return navigator.canShare({files:[f]})}catch(e){return false}})());
 G.modal(`<div class="dl"><div class="row sp"><h2>${T('Deila úrslitunum','Share the result')}</h2><button data-act="close" class="pX" aria-label="${T('Loka','Close')}">✕</button></div>
  <img class="dlImg" src="${url}" alt="${esc(alt)}" width="${W}" height="${H}">
  <div class="small mut">${T('Myndin er búin til í vafranum þínum og fer hvergi nema þú sendir hana áfram. Ef niðurhalið virkar ekki má hægrismella á myndina og vista hana þannig.','The image is made in your browser and goes nowhere unless you send it on. If the download does not work, right-click the image and save it that way.')}</div>
  <div class="row">${can?`<button class="pri" id="dlShare">${T('Deila','Share')}</button>`:''}<a class="btn ${can?'':'pri'}" id="dlGet" href="${url}" download="${esc(r.file)}">${T('Sækja mynd','Download image')}</a><span style="flex:1"></span><button data-act="close">${T('Loka','Close')}</button></div></div>`);
 const b=document.getElementById('dlShare');if(b)b.onclick=async()=>{try{await navigator.share({files:[f],title:alt,text:alt+' · '+SLOD})}catch(e){}}}
document.addEventListener('click',e=>{const el=e.target.closest('[data-act="share"]');if(!el)return;e.preventDefault();opna()});
})(globalThis.G=globalThis.G||{});
