// Leikmynd: hreyfanlegir leikmenn, bolti, mörk og tölfræði í beinni.
// Les atburði úr leikvélinni (recordMoment) og teiknar þá á vellinum.
{
const PW=105,PH=68,M=4,WW=PW+M*2,WH=PH+M*2;
const T=x=>{try{const i=languageCodes.indexOf(language);return i>0?String(x).replace(pattern,k=>lexicon.get(k)[i]):x}catch{return x}};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mv={queue:[],log:[],players:[[],[]],ball:{x:52.5,y:34,z:0},seg:null,carrier:[0,0],kits:null,names:null,
 opp:'',home:true,running:false,finished:false,overlay:null,card:null,trail:[],corners:[0,0],cards:[0,0],last:0,final:null};
const canvas=el('pitch'),ctx=canvas.getContext('2d');

// ---- Uppsetning á skjánum ----
const section=canvas.closest('section');
const wrap=document.createElement('div');wrap.className='mv';
wrap.innerHTML=`<div class="mvMain">
 <div class="mvBoard">
  <div class="mvTeam"><span class="mvCrest" id="mvCrestA"></span><div><b id="mvNameA"></b><small id="mvGoalsA"></small></div></div>
  <div class="mvMid"><div class="mvScore" id="mvScore">0 – 0</div><div class="mvClock" id="mvClock">Fyrir leik</div></div>
  <div class="mvTeam mvAway"><div><b id="mvNameB"></b><small id="mvGoalsB"></small></div><span class="mvCrest" id="mvCrestB"></span></div>
 </div>
 <div class="mvPitch"></div>
 <div class="mvControls"></div>
</div>
<aside class="mvSide">
 <div class="mvCard"><h3>Tölfræði</h3><div id="mvStats"></div></div>
 <div class="mvCard"><h3>Gangur leiksins</h3><canvas id="mvMomentum" height="70" aria-label="Gangur leiksins"></canvas></div>
 <div class="mvCard mvFeed"><h3>Atburðir</h3></div>
</aside>`;
section.prepend(wrap);
wrap.querySelector('.mvPitch').append(canvas);
const controls=wrap.querySelector('.mvControls');
controls.append(el('stylePick').closest('label'));
const speed=document.createElement('div');speed.className='mvSpeed';speed.setAttribute('role','group');speed.setAttribute('aria-label','Hraði leiks');
for(const [v,t] of [['300','Hægt'],['120','Venjulegt'],['60','Hratt'],['20','Mjög hratt']]){
 const b=document.createElement('button');b.type='button';b.textContent=t;b.dataset.v=v;
 b.onclick=()=>{el('matchSeconds').value=v;el('matchSeconds').dispatchEvent(new Event('change'));syncSpeed()};speed.append(b)
}
function syncSpeed(){for(const b of speed.children)b.setAttribute('aria-pressed',b.dataset.v===el('matchSeconds').value)}
syncSpeed();controls.append(speed,el('start'));
wrap.querySelector('.mvMain').append(el('mission'));
const feed=wrap.querySelector('.mvFeed');feed.append(el('note'),el('events'));
wrap.querySelector('.mvSide').append(el('matchSummary'));
for(const id of ['fixture','fixtureKits','score'])el(id).classList.add('mvHidden');
new MutationObserver(()=>{for(const li of el('events').children){if(li.dataset.k)continue;const t=li.textContent;
 li.dataset.k=t.includes('Mark hjá')?'goal':t.includes('spjald')?'card':t.includes('Dauðafæri')?'chance':t.includes('Horn')?'corner':'shot'}}).observe(el('events'),{childList:true});

// ---- Staðsetningar ----
const ourSlots=()=>s.positions||coordinates(s.formation||'4-3-3'),theirSlots=()=>coordinates('4-4-2');
function base(t,i){
 const slot=(t?theirSlots():ourSlots())[i]||{x:50,y:50};
 const x=i===0?5:8+slot.x*.5,y=34+(slot.y/100*PH-34)*.92;
 return t?{x:PW-x,y}:{x,y}
}
function setup(){
 for(const t of [0,1]){mv.players[t]=Array.from({length:11},(_,i)=>{const b=base(t,i);return {x:b.x,y:b.y,vx:0,vy:0,cele:0}})}
 mv.ball={x:52.5,y:34,z:0};mv.seg=null;mv.trail=[];mv.carrier=[mv.home?0:1,9]
}
function teamKits(){
 const opp=teams[pairs()[0][1]];return {kits:kits(s.club,opp,isHome()),opp,home:isHome()}
}
function gkColor(kit){const ks=mv.kits||teamKits().kits,opts=['#facc15','#111827','#22d3ee','#f97316','#a3e635','#e879f9'];const mine=opts.filter(o=>ks.every(k=>kitDistance(k.main,o)>15000));const i=ks.indexOf(kit);return (mine.length?mine:opts)[Math.max(0,i)%Math.max(1,(mine.length?mine:opts).length)]}

// ---- Atburðir frá leikvélinni ----
const original=recordMoment;
recordMoment=function(event,who,shooter){
 original(event,who,shooter);
 if(event==='Hornspyrna')mv.corners[who]++;if(event==='Gult spjald')mv.cards[who]++;
 mv.queue.push({event,who,lane:Math.max(0,Math.min(10,lane)),shooter,min});
 mv.log.push({min,who,w:event==='Mark hjá'?4:['Skot','Dauðafæri'].includes(event)?2:event?1:.6})
};
const tickMs=()=>Number(el('matchSeconds').value||20)*1000/45;
const P=(t,i)=>mv.players[t][i];
const roleOf=(t,i)=>((t?theirSlots():ourSlots())[i]||{}).role||'T';
const clampX=x=>Math.max(1.5,Math.min(PW-1.5,x)),clampY=y=>Math.max(2,Math.min(PH-2,y));
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const attackX=t=>t?rnd(11,19):PW-rnd(11,19);

// Skref: pass (sending), dribble (rekja), shot (skot), hold (bið), call (aðgerð)
mv.plan=[];
function nearest(t,x,y,skip=[]){let best=1,d=1e9;mv.players[t].forEach((p,i)=>{if(!i||skip.includes(i))return;const k=Math.hypot(p.x-x,p.y-y);if(k<d){d=k;best=i}});return best}
function natural(st){
 const b=st.from||mv.ball,d=st.dest?Math.hypot(st.dest.x-b.x,st.dest.y-b.y):0;
 return st.type==='pass'?250+d/15*1000:st.type==='dribble'?d/6.5*1000:st.type==='shot'?600:st.type==='hold'?st.ms:0
}
function buildPlan(a){
 const plan=[],t=a.who,d=t?-1:1;let [ct,ci]=mv.carrier,bx=mv.ball.x,by=mv.ball.y;
 const passTo=(i,dest)=>{plan.push({type:'pass',to:[t,i],dest:{x:clampX(dest.x),y:clampY(dest.y)}});ci=i;ct=t;bx=dest.x;by=dest.y};
 if(a.event==='Gult spjald'){
  const victim=1-t;if(ct!==victim){const i=nearest(victim,bx,by);plan.push({type:'pass',to:[victim,i],dest:{x:bx,y:by},steal:1});ct=victim;ci=i}
  plan.push({type:'hold',ms:500},{type:'call',fn:()=>{mv.card={t,i:a.lane,until:performance.now()+1800};mv.flash={text:'Brot',until:performance.now()+800}}},{type:'hold',ms:900});
  return plan
 }
 // vinna boltann ef hitt liðið er með hann
 if(ct!==t){const i=nearest(t,bx,by);plan.push({type:'pass',to:[t,i],dest:{x:bx+d*1.5,y:by},steal:1});ct=t;ci=i;bx+=d*1.5}
 const attack=['Skot','Dauðafæri','Mark hjá','Hornspyrna'].includes(a.event);
 if(!attack){
  // spil: 1-3 sendingar, stundum fram, stundum til baka
  const n=1+Math.floor(Math.random()*3);
  for(let k=0;k<n;k++){
   const last=k===n-1,i=last&&a.lane&&a.lane!==ci?a.lane:nearest(t,bx+d*rnd(-6,14),by+rnd(-18,18),[ci]);
   const r=P(t,i);passTo(i,{x:(r.x+bx)/2+d*rnd(2,10),y:r.y+rnd(-4,4)})
   if(Math.random()<.4)plan.push({type:'dribble',dest:{x:clampX(bx+d*rnd(3,8)),y:clampY(by+rnd(-4,4))}}),bx=clampX(bx+d*5)
  }
  return plan
 }
 // uppspil að marki
 const shooter=a.lane||pick([8,9,10]),ax=attackX(t);
 const mids=[1,2,3,4,5,6,7,8,9,10].filter(i=>roleOf(t,i)==='T'&&i!==ci&&i!==shooter);
 const fwds=[1,2,3,4,5,6,7,8,9,10].filter(i=>roleOf(t,i)==='S'&&i!==ci&&i!==shooter);
 const chain=[];if(Math.abs(bx-ax)>45&&mids.length)chain.push(pick(mids));
 if(mids.length&&Math.random()<.6)chain.push(pick(mids.filter(i=>!chain.includes(i)).concat(mids)));
 if(fwds.length&&Math.random()<.7)chain.push(pick(fwds));
 chain.push(shooter);
 const uniq=chain.filter((v,i)=>chain.indexOf(v)===i&&v!==ci).slice(-4);if(!uniq.includes(shooter))uniq.push(shooter);
 uniq.forEach((i,k)=>{
  const f=(k+1)/(uniq.length+.6),tx=bx+(ax-bx)*f,r=P(t,i);
  passTo(i,{x:tx+d*rnd(-2,4),y:k===uniq.length-1?rnd(20,48):r.y*.6+by*.2+34*.2});
  if(Math.random()<.35&&k<uniq.length-1)plan.push({type:'dribble',dest:{x:clampX(bx+d*rnd(3,7)),y:clampY(by+rnd(-5,5))}}),bx+=d*5
 });
 if(a.event==='Hornspyrna'){
  const cy=Math.random()<.5?1:PH-1,gx=t?0.8:PW-0.8,keeperSide=1-t;
  plan.push({type:'dribble',dest:{x:clampX(gx-d*7),y:cy<34?6:PH-6}});
  plan.push({type:'pass',to:[keeperSide,nearest(keeperSide,gx-d*6,cy<34?8:PH-8)],dest:{x:gx,y:cy},out:1});
  plan.push({type:'call',fn:()=>{mv.flash={text:'Hornspyrna',until:performance.now()+900}}},{type:'hold',ms:700});
  const header=pick(fwds.length?fwds:[shooter]);
  plan.push({type:'pass',to:[t,header],dest:{x:gx-d*rnd(6,11),y:rnd(28,40)},from:{x:gx,y:cy},cross:1,setBall:{x:gx,y:cy}});
  const clear=nearest(keeperSide,52,34);
  plan.push({type:'pass',to:[keeperSide,clear],dest:{x:rnd(40,65),y:rnd(15,53)},long:1});
  return plan
 }
 // rekur inn að teig og skýtur
 plan.push({type:'dribble',dest:{x:clampX(ax+d*rnd(1,4)),y:clampY(rnd(24,44))}});
 const goalX=t?-0.6:PW+0.6,keeper=[1-t,0];
 if(a.event==='Mark hjá')plan.push({type:'shot',dest:{x:goalX+d*1.4,y:34+rnd(-3,3)},then:()=>goal(a)});
 else if(a.event==='Dauðafæri'){const y=34+rnd(-2.5,2.5);plan.push({type:'shot',dest:{x:t?1.2:PW-1.2,y},keeperTo:{x:t?1.2:PW-1.2,y},then:()=>{mv.carrier=keeper;mv.flash={text:'Varið!',until:performance.now()+1000}}},{type:'hold',ms:700})}
 else{const y=34+(Math.random()<.5?-1:1)*rnd(5,11);plan.push({type:'shot',dest:{x:goalX+d*3,y},high:Math.random()<.4,then:()=>{mv.flash={text:'Framhjá',until:performance.now()+800};mv.ball={x:t?PW-5.5:5.5,y:34,z:0};mv.carrier=keeper}},{type:'hold',ms:600})}
 return plan
}
function schedule(plan,budget){
 const nat=plan.reduce((s,st)=>s+natural(st),0)||1;
 let f=budget/nat;const slow=Math.min(1.35,Math.max(.12,f));
 plan.forEach(st=>st.ms=natural(st)*slow);
 const extra=budget-nat*slow;
 if(extra>200){ // fylla upp með rólegu spili
  const holds=plan.filter(st=>st.type==='pass'&&!st.out&&!st.cross).length||1;
  for(let k=plan.length-1;k>=0;k--)if(plan[k].type==='pass'&&!plan[k].out&&!plan[k].cross)plan.splice(k+1,0,{type:'hold',ms:extra/holds,jog:1})
 }
 return plan
}
function runStep(st){
 const now=performance.now(),b=mv.ball;
 if(st.setBall)Object.assign(mv.ball,st.setBall,{z:0});
 if(st.type==='call'){st.fn();return}
 if(st.type==='hold'){
  const [t,i]=mv.carrier,d=t?-1:1;
  mv.seg={fx:b.x,fy:b.y,tx:st.jog?clampX(b.x+d*Math.min(4,st.ms/600)):b.x,ty:b.y,t0:now,dur:Math.max(60,st.ms),kind:'dribble',arc:0};return
 }
 const arc=st.type==='shot'?(st.high?2.6:.8):st.cross?5:st.long?4:st.type==='pass'&&Math.hypot(st.dest.x-b.x,st.dest.y-b.y)>28?3:st.type==='dribble'?0:.25;
 mv.seg={fx:b.x,fy:b.y,tx:st.dest.x,ty:st.dest.y,t0:now,dur:Math.max(80,st.ms||300),kind:st.type,arc,receiver:st.to,keeperTo:st.keeperTo,then:()=>{if(st.to)mv.carrier=st.to;st.then&&st.then()}};
 if(st.keeperTo)mv.seg.receiver=[st.to?st.to[0]:1-mv.carrier[0],0]
}
function next(){
 if(mv.seg||mv.overlay)return;
 if(mv.plan.length){runStep(mv.plan.shift());return}
 const a=mv.queue.shift();if(!a)return;
 mv.shownMin=a.min;
 const budget=Math.max(250,tickMs()*.94/Math.max(1,mv.queue.length+1));
 mv.plan=schedule(buildPlan(a),budget);next()
}
function goal(a){
 const now=performance.now(),team=a.who===0?s.club:mv.opp;
 mv.overlay={who:a.who,name:a.shooter,team,min:a.min,hold:now+1700};
 mv.players[a.who].forEach((p,i)=>p.cele=i===mv.carrier[1]?2:1);
 mv.goalsLog[a.who].push(a.min+'′ '+(a.shooter||'').split(' ').slice(-1)[0]);
 mv.plan=[];
 setTimeout(()=>{
  for(const t of [0,1])mv.players[t].forEach(p=>{p.cele=0});
  mv.ball={x:52.5,y:34,z:0};mv.carrier=[1-a.who,9];mv.overlay=null;mv.trail=[]
 },reduce?300:Math.min(2200,Math.max(900,tickMs()*.6)))
}

// ---- Hreyfing ----
function targets(now){
 const [pt]=mv.carrier,b=mv.ball,sg=mv.seg;
 for(const t of [0,1]){
  const dir=t?-1:1,poss=t===pt,depth=t?PW-b.x:b.x;
  let press=-1,best=1e9;
  if(!poss)mv.players[t].forEach((p,i)=>{if(!i)return;const d=Math.hypot(p.x-b.x,p.y-b.y);if(d<best){best=d;press=i}});
  mv.players[t].forEach((p,i)=>{
   const h=base(t,i);let tx,ty;
   if(i===0){tx=h.x+dir*(depth>70&&!poss?0:2);ty=34+(b.y-34)*.2}
   else{
    tx=h.x+dir*(poss?14+Math.max(0,depth-50)*.25:2)+(b.x-52.5)*.4;ty=h.y+(b.y-34)*.25+Math.sin(now/1100+i*1.7)*1.3;
    tx=Math.max(3,Math.min(PW-3,tx))
   }
   const isCarrier=mv.carrier[0]===t&&mv.carrier[1]===i;
   if(isCarrier&&(!sg||sg.kind==='dribble')){tx=b.x-dir*.9;ty=b.y}
   if(sg&&sg.receiver&&sg.receiver[0]===t&&sg.receiver[1]===i){tx=sg.keeperTo?sg.keeperTo.x:sg.tx-dir*.6;ty=sg.keeperTo?sg.keeperTo.y:sg.ty}
   if(i===press){tx=b.x-dir*1.6;ty=b.y+.9}
   if(p.cele===2){tx=t?6:PW-6;ty=PH-4}else if(p.cele===1){const c=mv.players[t].find(q=>q.cele===2);if(c){tx=c.x-dir*((i%3)+1)*1.6;ty=c.y-(i%4)*1.6}}
   p.tx=tx;p.ty=ty
  })
 }
}
function step(dt,now){
 targets(now);
 const max=(reduce?999:8.5)*dt*Math.max(1,Math.min(3,3000/tickMs()));
 for(const team of mv.players)for(const p of team){
  const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy);
  if(d>.01){const m=Math.min(d,max*(d>6?1:.55+d/14));p.x+=dx/d*m;p.y+=dy/d*m}
 }
 const sg=mv.seg;
 if(sg){
  const k=Math.min(1,(now-sg.t0)/(reduce?60:sg.dur)),e=sg.kind==='shot'?1-(1-k)**2:sg.kind==='dribble'?k:k<.5?2*k*k:1-((-2*k+2)**2)/2;
  mv.ball.x=sg.fx+(sg.tx-sg.fx)*e;mv.ball.y=sg.fy+(sg.ty-sg.fy)*e;mv.ball.z=Math.sin(Math.PI*k)*sg.arc;
  if(k>=1){mv.seg=null;mv.ball.z=0;sg.then&&sg.then()}
 }
 mv.trail.push({x:mv.ball.x,y:mv.ball.y});if(mv.trail.length>14)mv.trail.shift()
}

// ---- Teikning ----
let S=8,dpr=1;
function resize(){
 dpr=Math.min(2,devicePixelRatio||1);const w=canvas.parentElement.clientWidth||840;
 canvas.style.width=w+'px';canvas.style.height=w*WH/WW+'px';canvas.width=Math.round(w*dpr);canvas.height=Math.round(w*WH/WW*dpr);S=canvas.width/WW
}
new ResizeObserver(resize).observe(wrap.querySelector('.mvPitch'));resize();
const X=x=>(x+M)*S,Y=y=>(y+M)*S;
function pitch(){
 const night=s.skin?.turf,c=ctx;
 c.fillStyle=night?'#12303d':'#2f6e3f';c.fillRect(0,0,canvas.width,canvas.height);
 for(let i=0;i<14;i++){c.fillStyle=night?(i%2?'#17445a':'#1a4d63'):(i%2?'#3f8a4f':'#47965a');c.fillRect(X(i*PW/14),Y(0),PW/14*S+1,PH*S)}
 c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=Math.max(1,.13*S);
 c.strokeRect(X(0),Y(0),PW*S,PH*S);
 c.beginPath();c.moveTo(X(52.5),Y(0));c.lineTo(X(52.5),Y(PH));c.stroke();
 c.beginPath();c.arc(X(52.5),Y(34),9.15*S,0,7);c.stroke();
 for(const side of [0,1]){
  const gx=side?PW:0,d=side?-1:1;
  c.strokeRect(X(side?PW-16.5:0),Y(34-20.16),16.5*S,40.32*S);
  c.strokeRect(X(side?PW-5.5:0),Y(34-9.16),5.5*S,18.32*S);
  c.beginPath();c.arc(X(gx+d*11),Y(34),9.15*S,side?Math.PI-.93:-.93,side?Math.PI+.93:.93);c.stroke();
  c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(X(gx+d*11),Y(34),.25*S,0,7);c.fill();
  // mark og net
  c.fillStyle='rgba(255,255,255,.18)';c.fillRect(X(side?PW:-2),Y(34-3.66),2*S,7.32*S);
  c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=Math.max(.5,.05*S);
  for(let k=0;k<8;k++){c.beginPath();c.moveTo(X(side?PW:-2),Y(34-3.66+k*1.05));c.lineTo(X(side?PW+2:0),Y(34-3.66+k*1.05));c.stroke()}
  c.strokeStyle='#fff';c.lineWidth=Math.max(1.5,.25*S);c.strokeRect(X(side?PW:-2),Y(34-3.66),2*S,7.32*S);
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=Math.max(1,.13*S)
 }
 c.beginPath();c.arc(X(52.5),Y(34),.3*S,0,7);c.fillStyle='#fff';c.fill()
}
function playerDisc(p,kit,num,gk,hl){
 const c=ctx,x=X(p.x),y=Y(p.y),r=1.55*S;
 c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(x+.35*S,y+.5*S,r,r*.75,0,0,7);c.fill();
 c.fillStyle=gk?gkColor(kit):kit.main;c.beginPath();c.arc(x,y,r,0,7);c.fill();
 c.lineWidth=Math.max(1,.28*S);c.strokeStyle=gk?'#fff':kit.trim;c.stroke();
 if(hl){c.lineWidth=Math.max(1.5,.22*S);c.strokeStyle='#fff';c.beginPath();c.arc(x,y,r+.55*S,0,7);c.stroke()}
 c.fillStyle=kitDistance(gk?gkColor(kit):kit.main,'#ffffff')>60000?'#fff':'#0f172a';
 c.font='700 '+Math.round(1.45*S)+'px "DM Sans",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(num,x,y+.05*S)
}
function label(text,x,y){
 const c=ctx;c.font='700 '+Math.round(1.25*S)+'px "DM Sans",sans-serif';const w=c.measureText(text).width+.9*S;
 c.fillStyle='rgba(15,23,42,.82)';c.beginPath();c.roundRect(x-w/2,y-2.9*S,w,1.8*S,.5*S);c.fill();
 c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y-2*S)
}
function render2(now){
 const c=ctx;pitch();
 const info=mv.kits?mv:teamKits(),kitsNow=mv.kits||info.kits;
 // slóð boltans
 c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=.35*S;c.beginPath();mv.trail.forEach((p,i)=>i?c.lineTo(X(p.x),Y(p.y)):c.moveTo(X(p.x),Y(p.y)));c.stroke();
 const all=[];for(const t of [0,1])mv.players[t].forEach((p,i)=>all.push([p.y,t,i]));all.sort((a,b)=>a[0]-b[0]);
 for(const [,t,i] of all){const p=mv.players[t][i];playerDisc(p,kitsNow[t],i+1,i===0,mv.carrier[0]===t&&mv.carrier[1]===i&&mv.running)}
 // bolti
 const b=mv.ball,bx=X(b.x),by=Y(b.y);
 c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(bx+.2*S,by+.3*S,.55*S,.4*S,0,0,7);c.fill();
 const lift=b.z*S*.7;c.fillStyle='#fff';c.beginPath();c.arc(bx,by-lift,.6*S+b.z*.06*S,0,7);c.fill();
 c.strokeStyle='#0f172a';c.lineWidth=Math.max(.6,.1*S);c.stroke();c.fillStyle='#0f172a';c.beginPath();c.arc(bx,by-lift,.2*S,0,7);c.fill();
 // nafn með bolta (okkar lið)
 const [ct,ci]=mv.carrier;if(mv.running&&!mv.overlay&&ct===0&&mv.names?.[ci]){const p=mv.players[0][ci];label(mv.names[ci],X(p.x),Y(p.y)-.4*S)}
 if(mv.card&&now<mv.card.until){const p=mv.players[mv.card.t][mv.card.i];c.fillStyle='#facc15';c.save();c.translate(X(p.x)+1.4*S,Y(p.y)-2.6*S);c.rotate(.2);c.fillRect(-.6*S,-.85*S,1.2*S,1.7*S);c.restore()}
 if(mv.flash&&now<mv.flash.until&&!mv.overlay)banner('',T(mv.flash.text),null,.5,true);
 if(mv.overlay)banner(T('MARK!'),(mv.overlay.min+'′  '+(mv.overlay.name||''))+' · '+mv.overlay.team,kitsNow[mv.overlay.who].main,1);
 else if(!mv.running&&mv.final)banner(T('Leik lokið'),T(mv.final),null,.85);
 else if(!mv.running&&!active)banner('',s.club?T('Ýttu á „Hefja leik“'):'',null,.5,true)
}
function banner(title,sub,color,alpha,small){
 const c=ctx,h=small?5*S:13*S,y=Y(34)-h/2;
 if(small){if(!sub)return;c.font='700 '+Math.round(1.7*S)+'px "DM Sans",sans-serif';const w=c.measureText(sub).width+3*S;c.fillStyle='rgba(15,23,42,.72)';c.beginPath();c.roundRect(X(52.5)-w/2,Y(34)-1.8*S,w,3.6*S,1.8*S);c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(sub,X(52.5),Y(34));return}
 c.globalAlpha=color?.94:alpha;c.fillStyle=color||'#0f172a';c.fillRect(0,y,canvas.width,h);c.globalAlpha=1;
 c.fillStyle=color&&kitDistance(color,'#ffffff')<60000?'#0f172a':'#fff';c.textAlign='center';c.textBaseline='middle';
 c.font='800 '+Math.round(6*S)+'px Poppins,sans-serif';c.fillText(title,X(52.5),y+h*.42);
 c.font='600 '+Math.round(1.8*S)+'px "DM Sans",sans-serif';c.fillText(sub,X(52.5),y+h*.8)
}

// ---- Stigatafla, tölfræði og gangur leiksins ----
function hud(){
 const info=mv.kits?mv:teamKits(),opp=mv.kits?mv.opp:info.opp;
 el('mvCrestA').innerHTML=badge(s.club||'');el('mvCrestB').innerHTML=badge(opp||'');
 el('mvNameA').textContent=s.club||'';el('mvNameB').textContent=opp||'';
 const g=mv.running?[mv.goalsLog[0].length,mv.goalsLog[1].length]:mv.final?goals:[0,0];el('mvScore').textContent=g.join(' – ');
 el('mvClock').textContent=mv.running?(mv.shownMin||0)+'′':mv.final?'Leik lokið':((mv.kits?mv.home:info.home)?'Heimaleikur':'Útileikur')+' · Fyrir leik';
 el('mvClock').classList.toggle('live',mv.running);
 el('mvGoalsA').textContent=(mv.goalsLog?.[0]||[]).join(', ');el('mvGoalsB').textContent=(mv.goalsLog?.[1]||[]).join(', ');
 const L=typeof liveStats!=='undefined'&&liveStats&&(mv.running||mv.final)?liveStats:{pos:[0,0],shots:[0,0],target:[0,0]};
 const pos=L.pos[0]+L.pos[1]?Math.round(L.pos[0]/(L.pos[0]+L.pos[1])*100):50;
 const rows=[['Með bolta',pos+'%',(100-pos)+'%',pos,100-pos],['Skot',...L.shots,...L.shots],['Á mark',...L.target,...L.target],['Hornspyrnur',...mv.corners,...mv.corners],['Gul spjöld',...mv.cards,...mv.cards]];
 const vis=k=>kitDistance(k.main,'#ffffff')<12000||kitDistance(k.main,'#0d1411')<6000?(kitDistance(k.trim,'#ffffff')<12000?'#94a3b8':k.trim):k.main;const kA=vis((mv.kits||info.kits)[0]),kB=vis((mv.kits||info.kits)[1]);
 el('mvStats').innerHTML=rows.map(([n,a,b,x,y])=>{const t=(+x)+(+y)||1;return `<div class="mvStat"><div><b>${a}</b><span>${n}</span><b>${b}</b></div><div class="mvBar"><i style="width:${x/t*100}%;background:${kA}"></i><i style="width:${y/t*100}%;background:${kB}"></i></div></div>`}).join('');
 // gangur leiksins
 const m=el('mvMomentum'),w=m.clientWidth||280;m.width=w*dpr;m.height=70*dpr;const g2=m.getContext('2d');g2.scale(dpr,dpr);
 const n=18,buckets=Array(n).fill(0);for(const e of mv.log)buckets[Math.min(n-1,Math.floor(e.min/5))]+=e.who?-e.w:e.w;
 const mx=Math.max(4,...buckets.map(Math.abs)),bw=w/n;
 g2.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--line').trim()||'#ddd';g2.fillRect(0,35,w,1);
 buckets.forEach((v,i)=>{if(!v)return;const h=Math.abs(v)/mx*32;g2.fillStyle=v>0?kA:kB;g2.beginPath();g2.roundRect(i*bw+2,v>0?35-h:36,bw-4,h,2);g2.fill()});
 if(mv.running){g2.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--acc').trim();g2.fillRect(Math.min(w-2,(mv.shownMin||0)/90*w),0,2,70)}
}

// ---- Lykkjan ----
let prev=performance.now(),lastHud=0;
function loop(now){
 const dt=Math.min(.05,(now-prev)/1000);prev=now;
 if(canvas.offsetParent){
  if(mv.running||mv.queue.length||mv.plan.length||mv.seg)next();
  step(dt,now);render2(now);
  if(now-lastHud>250){hud();lastHud=now}
  if(mv.running&&!active&&!mv.queue.length&&!mv.plan.length&&!mv.seg&&!mv.overlay){mv.running=false;mv.final=mv.kits?goals.join(' – ')+' · '+s.club+' gegn '+mv.opp:'';hud()}
 }
 requestAnimationFrame(loop)
}

// Leikvélin kallar á draw() þegar staðan breytist
draw=function(){
 if(active&&min===0&&!mv.running){
  const k=teamKits();mv.kits=k.kits;mv.opp=k.opp;mv.home=k.home;mv.names=startingXI().map(p=>p.name.split(' ').slice(-1)[0]);
  mv.queue=[];mv.plan=[];mv.log=[];mv.shownMin=0;mv.corners=[0,0];mv.cards=[0,0];mv.goalsLog=[[],[]];mv.final=null;mv.overlay=null;mv.running=true;setup()
 }else if(!active&&!mv.running&&!mv.queue.length&&!mv.plan.length){mv.final=null;mv.kits=null;setup()}
 hud()
};
el('start').addEventListener('click',()=>{mv.final=null});
setup();requestAnimationFrame(loop);
}
