// bench3d.js — Hliðarlínan í 3D: varamannaskýlin, varamennirnir og þjálfararnir tveir.
// Þjálfari notandans er teiknaður eftir útlitinu sem valið er á ferilsíðunni (avatar.js); hinn þjálfarinn er skáldaður.
// Aðeins í bestu gæðum. render3d.js býr þetta til með vellinum og kallar á step() í hverjum ramma.
(function(G){
'use strict';
if(!G)return;
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const X0=[43,62],Y0=-2.3; // skýli heimaliðsins vinstra megin við miðju, gestanna hægra megin
G.R3benchX=X0;
// ---- framhlið fatanna: skyrta og bindi, rennilás, reimar (x −0,18..0,18 m, y 0,98..1,52 m) ----
function front(av,T){
 const c=canvas(256,384),g=c.getContext('2d'),X=x=>128+x*711,Y=y=>384-(y-.98)*711,poly=(col,p)=>{g.fillStyle=col;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.closePath();g.fill()},line=(col,w,p)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke()};
 const o=av.outfit,tie=['#a4202c','#1f3f8f','#0f6b46','#c8a12c'][(av.outfitCol.charCodeAt(3)+av.outfitCol.charCodeAt(5))%4];
 if(o==='suit'||o==='coat'){const lo=o==='coat'?1.28:1.2;
  poly('#f4f5f3',[[-.075,1.56],[.075,1.56],[.05,1.42],[0,lo],[-.05,1.42]]);poly(tie,[[-.017,1.5],[.017,1.5],[.012,1.46],[.024,lo+.05],[0,lo],[-.024,lo+.05],[-.012,1.46]]);
  for(const d of [-1,1]){poly('rgba(0,0,0,.2)',[[d*.078,1.56],[d*.052,1.42],[0,lo],[d*.085,1.36],[d*.066,1.4],[d*.115,1.47]]);line('rgba(0,0,0,.42)',3,[[d*.078,1.56],[d*.052,1.42],[0,lo]])}
  line('rgba(0,0,0,.4)',3,[[0,lo],[.006,.98]]);g.fillStyle='rgba(0,0,0,.6)';for(const y of o==='coat'?[1.22,1.13,1.04]:[1.14,1.06]){g.beginPath();g.arc(X(.016),Y(y),5,0,7);g.fill()}
  if(o==='suit')poly('#f4f5f3',[[.075,1.345],[.115,1.352],[.112,1.332],[.077,1.328]])}
 else if(o==='tracksuit'){line('rgba(255,255,255,.85)',5,[[0,1.56],[0,.98]]);poly('rgba(255,255,255,.9)',[[-.2,1.33],[.2,1.33],[.2,1.3],[-.2,1.3]]);poly('rgba(0,0,0,.25)',[[-.06,1.56],[.06,1.56],[.045,1.47],[-.045,1.47]])}
 else if(o==='hoodie'){for(const d of [-1,1]){line('#f1f1ee',5,[[d*.03,1.47],[d*.036,1.33]]);line('rgba(0,0,0,.35)',4,[[d*.11,1.1],[d*.075,1.0]])}line('rgba(0,0,0,.35)',4,[[-.075,1.13],[.075,1.13]]);line('rgba(0,0,0,.3)',6,[[-.07,1.5],[0,1.44],[.07,1.5]])}
 else{poly('rgba(255,255,255,.16)',[[-.07,1.56],[.07,1.56],[.05,1.48],[0,1.43],[-.05,1.48]]);line('rgba(0,0,0,.35)',3,[[0,1.45],[0,1.36]]);g.fillStyle='rgba(255,255,255,.75)';for(const y of [1.43,1.39]){g.beginPath();g.arc(X(0),Y(y),4,0,7);g.fill()}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
let blank=null;const none=T=>{if(!blank){blank=new T.CanvasTexture(canvas(4,4))}return blank};
const hexN=h=>parseInt(String(h).slice(1),16);
// útlit þjálfarans (avatar.js) yfir á líkanið
function look(av,T){const o=av.outfit||'suit',c=av.outfitCol||'#111827',dark='#1b1e24';
 return {skin:hexN(av.skin),hc:hexN(av.hairCol),bald:av.hair==='bald',buzz:/bald|buzz|mohawk/.test(av.hair),beard:{none:0,stubble:.3,goatee:.45,moustache:.35,full:.95}[av.beard]??0,
  shirt:c,trim:c,pants:o==='suit'||o==='tracksuit'?c:o==='hoodie'?'#2b3a55':dark,boot:o==='suit'||o==='coat'?0x2a1a10:0xe8eaec,sl:o==='polo'?.44:.9,fill:.2,tex:front({...av,outfit:o,outfitCol:c},T)}}

G.R3bench=(T,k)=>{
 const {S,env,mkP,animate,arm,aim,start,HQ,PW,PH,hh,cl,opt,cold,night}=k,O=opt.bench,rnd=(a,b)=>hh(a,b);
 const team=[opt.home,opt.away||['#1d4ed8','#ffffff']],bone=n=>HQ.order.find(x=>x.endsWith(n)),mat=(c,r=.8,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 // hlutur festur við bein; lögunin er teiknuð í hnitum líkansins þar sem það stendur með arma út
 const pin=(q,b,geo,m,shadow)=>{const n=bone(b),i=HQ.order.indexOf(n),o=new T.Mesh(geo,m);o.applyMatrix4(HQ.inv[i]);o.castShadow=!!shadow;q.rig.getObjectByName(n).add(o);return o};
 const at=(g,x,y,z,rx=0,ry=0,rz=0)=>{g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);return g};
 function dress(q,av){ // gleraugu, frakki, hetta og hárgreiðslur sem líkanið á ekki til
  const hm=mat(av.hairCol,.85),cm=mat(av.outfitCol||'#111827',.86);cm.side=T.DoubleSide;cm.emissive.set(av.outfitCol||'#111827').multiplyScalar(.2);
  if(av.glasses&&av.glasses!=='none'){const gm=mat('#0d0f12',.35),sun=av.glasses==='sun',lens=new T.MeshStandardMaterial({color:sun?0x08090b:0xdfeaf2,roughness:.15,transparent:!sun,opacity:sun?1:.22});
   for(const d of [-1,1]){pin(q,'Head',at(av.glasses==='round'?new T.TorusGeometry(.022,.0028,6,18):new T.TorusGeometry(.025,.0032,4,4,Math.PI*2).rotateZ(Math.PI/4).scale(1.12,.86,1),d*.032,HEAD.eye,HEAD.face),gm);
    pin(q,'Head',at(av.glasses==='round'?new T.CircleGeometry(.021,14):new T.PlaneGeometry(.04,.029),d*.032,HEAD.eye,HEAD.face+.001),lens);
    pin(q,'Head',at(new T.BoxGeometry(.003,.005,.09),d*.066,HEAD.eye+.004,HEAD.face-.047),gm)}
   pin(q,'Head',at(new T.BoxGeometry(.016,.004,.004),0,HEAD.eye+.004,HEAD.face+.002),gm)}
  if(av.hair==='bun')pin(q,'Head',at(new T.SphereGeometry(.043,12,10),0,HEAD.top+.012,HEAD.mid-.045),hm);
  if(av.hair==='ponytail'){const g=new T.SphereGeometry(.036,10,10);g.scale(.8,2.6,.8);pin(q,'Head',at(g,0,HEAD.eye-.05,HEAD.mid-.125,.22),hm)}
  if(av.hair==='mohawk'){const g=new T.CylinderGeometry(.098,.098,.026,18,1,false,0,Math.PI);g.rotateX(Math.PI/2);g.rotateY(Math.PI/2);pin(q,'Head',at(g,0,HEAD.eye+.045,HEAD.mid),hm)}
  if(av.hair==='long')for(const d of [-1,0,1]){const g=new T.SphereGeometry(.05,10,10);g.scale(d?.55:1.25,2.1,.6);pin(q,'Head',at(g,d*.068,HEAD.eye-.055,HEAD.mid-(d?.045:.085)),hm)}
  if(av.outfit==='coat'){const g=new T.CylinderGeometry(.176,.3,.47,22,1,true,.24,Math.PI*2-.48);g.scale(1,1,.86);pin(q,'Hips',at(g,0,.785,.012),cm,true)}
  if(av.outfit==='hoodie'){const g=new T.TorusGeometry(.082,.036,8,18);g.scale(1,.82,1);pin(q,'Neck',at(g,0,1.475,-.028,Math.PI/2-.42),cm)}
  if(av.outfit==='polo'||av.outfit==='suit'){const g=new T.TorusGeometry(.062,.011,6,18);g.scale(1,.9,1.5);pin(q,'Neck',at(g,0,1.495,-.004,Math.PI/2-.25),av.outfit==='suit'?mat('#f4f5f3'):cm)}}
 // síðar buxur: hólkar utan um læri og kálfa, festir við beinin
 const J={};for(const n of ['LeftUpLeg','LeftLeg','LeftFoot','RightUpLeg','RightLeg','RightFoot'])J[n]=new T.Vector3().setFromMatrixPosition(HQ.inv[HQ.order.indexOf(bone(n))].clone().invert());
 const tube=(a,b,r0,r1,ext)=>{const d=b.clone().sub(a),l=d.length(),g=new T.CylinderGeometry(r0,r1,l+ext,14,1,true);g.translate(0,-ext/2+(ext?.0:0),0);g.scale(1,1,1.06);const m=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,-1,0),d.clone().normalize()));m.setPosition(a.clone().add(b).multiplyScalar(.5));return g.applyMatrix4(m)};
 const LEG={};for(const s of ['Left','Right']){const a=J[s+'UpLeg'].clone(),k=J[s+'Leg'].clone(),f=J[s+'Foot'].clone();a.y+=.03;k.z-=.004;f.z-=.012;f.y+=.02;LEG[s]=[tube(a,k,.103,.079,.03),tube(k,f,.078,.076,.03),(()=>{const g=new T.SphereGeometry(.0785,12,8);g.translate(k.x,k.y,k.z);return g})()]}
 const pants=(q,c,fill)=>{const m=mat(c,.88);m.side=T.DoubleSide;m.emissive.set(c).multiplyScalar(fill);for(const s of ['Left','Right']){pin(q,s+'UpLeg',LEG[s][0],m,true);pin(q,s+'Leg',LEG[s][1],m,true);pin(q,s+'Leg',LEG[s][2],m)}};
 const HEAD={eye:1.665,top:1.79,face:.118,mid:.02};
 const lumH=h=>{const n=hexN(h);return ((n>>16&255)*.3+(n>>8&255)*.59+(n&255)*.11)/255};
 // ---- skýlin ----
 const frame=mat(0x2a2f35,.5,.4),glass=new T.MeshStandardMaterial({color:night?0x9fb4c4:0xc9dbe8,transparent:true,opacity:.26,roughness:.12,side:T.DoubleSide,depthWrite:false}),bx=(w,h,d,x,y,z,m,sh)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=!!sh;o.receiveShadow=true;S.add(o);return o};
 for(const s of [0,1]){const cx=X0[s]-PW/2,z=-PH/2,seat=mat(lumH(team[s][0])<.12?0x5b6670:team[s][0],.6),W=8.4;
  bx(W+.3,.06,2.1,cx,.03,z-4.5,mat(0x50565c,.95));bx(W,.08,1.95,cx,2.14,z-4.62,seat,true);bx(W+.06,.13,.07,cx,2.12,z-3.64,mat(team[s][1],.6));
  bx(W,1.95,.04,cx,1.1,z-5.55,glass);for(const d of [-1,1])bx(.04,1.95,1.85,cx+d*W/2,1.1,z-4.62,glass);
  for(let i=0;i<=3;i++){const x=cx-W/2+i*W/3;bx(.06,2.1,.06,x,1.05,z-5.55,frame);if(i===0||i===3)bx(.06,2.1,.06,x,1.05,z-3.7,frame)}
  for(let i=0;i<7;i++){const x=cx-3.42+i*1.14;bx(.62,.09,.5,x,.45,z-4.98,seat);bx(.62,.62,.08,x,.86,z-5.26,seat)}
  bx(.5,.34,.34,cx+W/2+.55,.17,z-3.9,mat(0xd9dde0,.7));bx(.52,.05,.36,cx+W/2+.55,.36,z-3.9,mat(0xc0343a,.7)); // vatnskassi
 }
 // ---- varamenn: sitja, standa upp og fagna þegar liðið þeirra skorar ----
 const subs=[];
 const kbones=['LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftArm','RightArm','LeftForeArm','RightForeArm','Spine'];
 for(const s of [0,1])for(let i=0;i<6;i++){const id=7000+s*100+i,j=i>2?i+1:i,jack=i%3===1?(lumH(team[s][0])>.55?'#e8590c':'#c9f03a'):team[s][0];
  const q=mkP({main:'#fff',trim:'#fff'},'',null,id,{real:O.real&&O.real[s],look:{shirt:jack,trim:team[s][1],pants:rnd(id,12)<.5?'#1f242b':team[s][0],boot:[0xf4f5f7,0x15171a,0xe64a19][i%3],sl:.9,fill:.24,tex:none(T)}});pants(q,q.u.uShorts.value,.24);
  if(!q.hq)return null;q.near.visible=false;q.far.visible=true;q.far.castShadow=false;if(q.hair)q.hair.visible=false;
  const a=q.act.idle;a.setEffectiveWeight(1);a.time=rnd(id,6)*2;q.mx.update(0);
  q.bx=X0[s]-3.42+j*1.14-PW/2;q.g.position.set(0,0,0);q.g.rotation.set(0,0,0);q.g.updateMatrixWorld(true);
  const save=()=>Object.fromEntries(kbones.map(n=>[n,q.B[n].quaternion.clone()])),base=save();
  for(const d of [1,-1])arm(q,d,[d*.42,1,.16],[d*.18,1,.1],1);q.pU=save();for(const n in base)q.B[n].quaternion.copy(base[n]);q.g.updateMatrixWorld(true);
  const sp=.1+rnd(id,7)*.12,ln=rnd(id,8);
  for(const d of [1,-1]){const n=d>0?'Left':'Right';aim(q,q.B[n+'UpLeg'],q.B[n+'Leg'],[d*sp,-.1,1],1);aim(q,q.B[n+'Leg'],q.B[n+'Foot'],[d*.03,-1,ln<.3?.35:-.05],1)}
  if(ln<.45)for(const d of [1,-1])arm(q,d,[d*.16,-.72,.62],[-d*.12,-.32,.95],1);else if(ln<.75)for(const d of [1,-1])arm(q,d,[d*.14,-.85,.42],[-d*.95,.16,.4],1);else for(const d of [1,-1])arm(q,d,[d*.2,-.9,.3],[-d*.2,-.2,1],1);
  q.pS=save();q.nk=q.B.Neck.quaternion.clone();q.s=s;q.i=i;q.u=0;q.dirty=1;q.ph0=rnd(id,9)*6;subs.push(q)}
 // ---- þjálfararnir ----
 const co=[0,1].map(s=>{const av=O.av[s],q=mkP({main:'#fff',trim:'#fff'},'',null,s===O.u?990:991+s,{look:look(av,T)});pants(q,q.u.uShorts.value,.2);dress(q,av);q.av=av;q.s=s;q.rx=X0[s];q.ry=Y0;q.w={hip:0,cross:0,shout:0,clap:0,pock:0};q.nx=0;q.near.castShadow=true;return q});
 const Q=new T.Quaternion(),E=new T.Euler(),lerp=(a,b,t)=>a+(b-a)*t;
 const POSE=['hip','cross','pock','clap','cross','hip'];
 function coach(q,c){
  const {L,p,vb,dt,hold,C,snap,nx}=c,M=G.M3,s=q.s,o={ball:vb,snap:snap&&!hold,calm:1};let tx=X0[s]+cl((nx-52.5)*.085,-3.3,3.3),ty=Y0+Math.sin(p*.021+s*2)*.35,v=1.5,pose='';
  const mine=hold>0&&L.celeb&&!L.celeb.rifr?L.celeb.team===s?1:-1:0,fin=L.fin?L.fin.res*(s===O.u?1:-1):null;
  if(fin!=null){tx=q.rx;ty=q.ry;o.face=0;const a=(c.now-L.fin.t0)/1000;if(fin>0){o.cel=rnd(s,7+Math.floor(L.fr.length)%5)<.45?3:1;o.ck=Math.floor(L.fr.length)%977}else if(fin<0){o.sad=1;o.oh=a<1.7}else pose=a<2.2?'hip':'cross'}
  else if(mine>0){const cb=C&&C.kind==='bench',bk=L.celeb.t0;if(q.ck!==bk){q.ck=bk;q.t0=hold;q.go=rnd(Math.floor(bk)%9973,3)}
   if(cb){tx=C.spot[0]+(s?.6:-.6);ty=C.spot[1]-.75;v=5.4}else{tx=X0[s]+(q.go<.5?-1:1)*Math.min(6.5,hold*4.2);ty=-1.75;v=5}
   const far=Math.hypot(tx-q.rx,ty-q.ry)>.35;o.cel=far?2:cb?(C.t1&&hold<C.t1+1.5?4:1):q.go<.42||L.celeb.drama?3:1;if(!far)o.face=cb?Math.atan2(C.spot[0]-q.rx,C.spot[1]-q.ry):0;o.ck=Math.floor(bk)%977}
  else if(mine<0){tx=q.rx;ty=q.ry;const ct=(L.celeb.cut||4.7);o.oh=hold<2.2+rnd(s,4)||hold>ct-.6&&hold<ct+1;o.sad=1;if(hold>ct-1.5)pose=hold<ct+1?'':'hip';o.face=hold<ct+1.5?0:Math.PI*.8}
  else if(hold>0&&L.celeb&&L.celeb.rifr){const sk=L.celeb.rifr.k==='stimp'||L.celeb.rifr.t===s;tx=q.rx+(s?.4:-.4)*Math.sin(hold*1.3);ty=Math.max(-1.7,-2.1);v=2.4;pose=sk?(Math.floor(hold*.9+s*.5)%3===1?'hip':'shout'):'cross';o.face=C?Math.atan2(C.spot[0]-q.rx,C.spot[1]-q.ry):0} // þjálfararnir kalla inn á völlinn þegar allt sýður upp úr
  else if(s===O.u&&L.kallT&&c.now<L.kallT){pose=L.kallP||'shout';tx=q.rx;ty=q.ry} // þú kallar inn á völlinn eða upp í stúku (hlidarlina.js)
  else{const R=M.out(L,p);let t=-1;if(R&&(R.kind==='miss'||R.kind==='save')&&R.i!=null&&L.m.p[R.i])t=L.m.p[R.i].t;
   if(R&&t===s&&(R.xg>.14||R.pen)&&p>R.k+1&&p<R.k+(L.cam3&&L.cam3.mode==='coach'?21:15)&&R.dead&&!L.replay)o.oh=1;
   else if(R&&t===1-s&&R.kind==='save'&&R.xg>.12&&p>R.k+2&&p<R.k+12)pose='clap';
   else{const n=Math.floor(p/52+s*.5),r=rnd(n,20+s),f=p/52+s*.5-n;pose=r<.24&&f<.35?'shout':POSE[Math.floor(rnd(n,30+s)*POSE.length)];
    if(r>.7&&f>.4&&q.dn!==n&&!q.one&&!L.replay){q.dn=n;start(q,'direct',0,{ang:Math.atan2(vb.x-q.rx,vb.y-q.ry)})}}}
  const dx=tx-q.rx,dy=ty-q.ry,l=Math.hypot(dx,dy);if(l>.12){const m=Math.min(l,Math.min(v,l*(mine>0?3.4:1.1)+.25)*dt);q.rx+=dx/l*m;q.ry+=dy/l*m}if(snap&&!hold&&l>1.5){q.rx=tx;q.ry=ty}
  animate(q,q.rx,q.ry,dt,o);
  const e=Math.min(1,dt*3.2),mv=cl(1-Math.hypot(q.vx,q.vy)/1.6,0,1)*(q.one||q.cel?0:1);for(const n in q.w)q.w[n]+=((n===pose?1:0)-q.w[n])*e;
  if(mv>.05&&Object.values(q.w).some(x=>x>.03)){q.g.updateMatrixWorld(true);const w=q.w,cp=Math.sin(q.it*13)*.5+.5;for(const d of [1,-1]){
   if(w.hip>.03)arm(q,d,[d*.62,-.78,-.16],[-d*.62,-.42,.5],w.hip*mv);if(w.cross>.03)arm(q,d,[d*.16,-.86,.4],[-d*.96,d>0?.2:.08,.34],w.cross*mv);
   if(w.pock>.03)arm(q,d,[d*.24,-.96,-.06],[-d*.05,-.86,.42],w.pock*mv);if(w.clap>.03)arm(q,d,[d*.2,-.7,.55],[-d*(.3+cp*.42),.42,.86],w.clap*mv);if(w.shout>.03)arm(q,d,[d*.42,-.4,.78],[-d*.72,.82,.1],w.shout*mv)}}
 }
 let lt=0;const ex=co.slice(),LANE=[[10,34],[71,95]];
 return {co,ex,subs,u:O.u,
  step(c){const {L,hold,dt,vb}=c;lt+=dt;coach(co[0],c);coach(co[1],c);
   // upphitun: tveir varamenn úr hvoru liði skokka meðfram hliðarlínunni í seinni hálfleik
   const F=L.fr[Math.floor(c.p)],warm=!!F&&F.h===2;ex.length=2;
   for(const q of subs){if(q.i<4)continue;if(!warm){if(q.wu){q.wu=0;q.dirty=1;q.x=null;q.far.visible=true;q.near.visible=false}continue}
    const ln=LANE[q.s],ly=q.i===4?-2.05:-3.0;if(!q.wu){q.wu=1;q.x=null;q.rx=ln[q.i===4?0:1]+(q.i===4?3:-3);q.ry=ly;q.dir=q.i===4?1:-1;q.rest=0}
    const cel=hold>0&&L.celeb&&!L.celeb.rifr&&L.celeb.team===q.s||L.fin&&L.fin.res*(q.s===O.u?1:-1)>0;let v=0;if(cel)q.rest=1.5;else if(q.rest>0)q.rest-=dt;else{v=q.i===4?2.5:3.1;q.rx+=q.dir*v*dt;if(q.rx>ln[1]||q.rx<ln[0]){q.rx=cl(q.rx,ln[0],ln[1]);q.dir=-q.dir;q.rest=1.6+rnd(Math.floor(c.p/40),q.i+q.s*3)*3.2}}
    animate(q,q.rx,q.ry,dt,{ball:vb,snap:c.snap&&!hold,calm:1,cel:cel?1:0,face:cel?0:null});ex.push(q)}
   for(const q of subs){if(q.wu)continue;const up=hold>0&&L.celeb&&!L.celeb.rifr&&L.celeb.team===q.s&&hold>.25+q.i*.09||L.fin&&L.fin.res*(q.s===O.u?1:-1)>0?1:0;q.u+=(up-q.u)*Math.min(1,dt*(up?4.5:2.2));if(q.u<.004)q.u=0;
    const u=q.u;if(u>0||q.dirty){q.dirty=u>0;for(const n of kbones)q.B[n].quaternion.copy(q.pS[n]).slerp(q.pU[n],u);
     const hop=u>.8&&up?Math.abs(Math.sin(lt*6+q.ph0))*.2:0;q.g.position.set(q.bx+(up?Math.sin(lt*2+q.ph0)*.05:0),lerp(-.455,0,u)+hop,-PH/2-4.98+u*1.75)}
    const y=cl(Math.atan2(vb.x-PW/2-q.bx,vb.y+4.9),-.9,.9);q.hd=(q.hd||0)+(y-(q.hd||0))*Math.min(1,dt*2+.001);q.B.Neck.quaternion.copy(q.nk).multiply(Q.setFromEuler(E.set(-.24,q.hd*.75,0)))}}
 }
};
})(typeof globalThis!=='undefined'?globalThis.G:undefined);
