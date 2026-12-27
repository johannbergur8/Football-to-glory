// Hreyfingar sem leikurinn smíðar sjálfur úr beinagrindinni: afslöppuð staða, ganga, skref á staðnum, hlaup og speglaðar spyrnur.
// Smíðað einu sinni við hleðslu og geymt sem venjulegar klippur, svo ekkert bætist við vinnuna á hverjum ramma.
(function(){'use strict';const G=globalThis.G;
G.R3gait=(T,HQ)=>{if(HQ.gait)return HQ.gait;
 const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI,cos=Math.cos,sin=Math.sin,rad=d=>d*PI/180,g=new T.Group(),rig=HQ.rig.clone(true);g.add(rig);
 const B={};rig.traverse(b=>{B[b.name.replace(/^mixamorig\d*/,'')]=b});
 const rest=[];rig.traverse(b=>rest.push([b,b.position.clone(),b.quaternion.clone()]));const reset=()=>{for(const [b,p,q] of rest){b.position.copy(p);b.quaternion.copy(q)}};
 // beinin sem klippurnar stýra (sömu og í skokkinu), í sömu röð
 const TR=HQ.A.jog.tracks.filter(t=>/\.quaternion$/.test(t.name)).map(t=>rig.getObjectByName(t.name.slice(0,-11))).filter(Boolean),hipsName=B.Hips.name;
 const wp=b=>{g.updateMatrixWorld(true);return b.getWorldPosition(V())},qA=new T.Quaternion(),qB=new T.Quaternion(),qC=new T.Quaternion(),E=new T.Euler();
 // beinið snýr stystu leið þannig að það vísi í gefna stefnu (í hnitum leikmannsins: x til vinstri, y upp, z fram)
 const aim=(b,tip,d,w=1)=>{g.updateMatrixWorld(true);const a=b.getWorldPosition(V()),c=tip.getWorldPosition(V()).sub(a).normalize();qA.setFromUnitVectors(c,d.clone().normalize());b.getWorldQuaternion(qB);b.parent.getWorldQuaternion(qC).invert();b.quaternion.slerp(qC.multiply(qA.multiply(qB)),w)};
 const turn=(b,x,y,z)=>b.quaternion.premultiply(qA.setFromEuler(E.set(x,y,z,'YZX')));
 reset();const H0=B.Hips.position.clone(),hipL=wp(B.LeftUpLeg),ankL=wp(B.LeftFoot),toeL=wp(B.LeftToeBase),HA=ankL.y,FZ=toeL.z-ankL.z,HZ=hipL.z,l1=B.LeftLeg.position.length(),l2=B.LeftFoot.position.length();
 const FD={Left:toeL.clone().sub(ankL),Right:wp(B.RightToeBase).sub(wp(B.RightFoot))},TE={Left:B.LeftToe_End,Right:B.RightToe_End};
 // fótleggur: mjöðm og hné beygjast svo ökklinn lendi á sínum stað; hnéð vísar fram
 const ik=(side,t)=>{const s=side==='Left'?1:-1,U=B[side+'UpLeg'],K=B[side+'Leg'],F=B[side+'Foot'],hip=wp(U),dv=t.clone().sub(hip);let d=dv.length();const mx=(l1+l2)*.9985,d0=mx*.955;if(d>d0){const e=mx-(mx-d0)*Math.exp(-(d-d0)/(mx-d0));dv.multiplyScalar(e/d);d=e}
  const a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a)),n=dv.clone().normalize(),pole=V(s*.1,0,1);pole.addScaledVector(n,-pole.dot(n)).normalize();
  const knee=hip.clone().addScaledVector(n,a).addScaledVector(pole,h);aim(U,K,knee.clone().sub(hip));aim(K,F,hip.clone().add(dv).sub(knee))};
 // ristin: halli (tær upp = plús); tærnar liggja flatar þegar hællinn lyftist
 const foot=(side,th)=>{const f=FD[side],c=cos(th),s=sin(th);aim(B[side+'Foot'],B[side+'ToeBase'],V(f.x,f.y*c+f.z*s,f.z*c-f.y*s));if(th<-.05&&TE[side])aim(B[side+'ToeBase'],TE[side],V(f.x,.02,f.z),Math.min(1,-th*2.2))};
 const armsDown=(side,al,e,ab,fx)=>{const s=side==='Left'?1:-1;aim(B[side+'Arm'],B[side+'ForeArm'],V(s*ab,-cos(al),sin(al)));aim(B[side+'ForeArm'],B[side+'Hand'],V(s*fx,-cos(al+e),sin(al+e)))};
 const snap=()=>({q:TR.map(b=>b.quaternion.toArray()),p:B.Hips.position.toArray()});
 const clip=(name,dur,fr)=>{const n=fr.length,t=new Float32Array(n+1);for(let i=0;i<=n;i++)t[i]=dur*i/n;const F=i=>fr[i%n],tr=[];
  {const v=new Float32Array((n+1)*3);for(let i=0;i<=n;i++)v.set(F(i).p,i*3);tr.push(new T.VectorKeyframeTrack(hipsName+'.position',t,v))}
  TR.forEach((b,j)=>{const v=new Float32Array((n+1)*4);let pv=null;for(let i=0;i<=n;i++){const q=F(i).q[j].slice();if(pv&&q[0]*pv[0]+q[1]*pv[1]+q[2]*pv[2]+q[3]*pv[3]<0)for(let k=0;k<4;k++)q[k]=-q[k];v.set(q,i*4);pv=q}tr.push(new T.QuaternionKeyframeTrack(b.name+'.quaternion',t,v))});
  return new T.AnimationClip(name,dur,tr)};
 // ---- skref: staða ökkla [z fram, y upp, halli] eftir því hvar í hringnum fóturinn er (0 = hællinn lendir) ----
 const HC=[-.06,-HA],BC=[FZ,-HA],rot=(p,t)=>[p[0]*cos(t)-p[1]*sin(t),p[1]*cos(t)+p[0]*sin(t)];
 const step=(tau,o)=>{const {S,beta,zf,hs,to,lift}=o;
  const st=u=>{const zH=zf-u*beta*S,th=u<.16?hs*(1-u/.16)**1.5:u<.5?0:-to*((u-.5)/.5)**1.7;if(th>0){const r=rot(HC,th);return [zH-r[0],-r[1],th]}const r=rot(BC,th);return [zH-HC[0]+BC[0]-r[0],-r[1],th]};
  if(tau<beta)return st(tau/beta);const s=(tau-beta)/(1-beta),a=st(1),b=st(0),m=-S*(1-beta),s2=s*s,s3=s2*s,e=s2*(3-2*s);
  return [(2*s3-3*s2+1)*a[0]+(s3-2*s2+s)*m+(-2*s3+3*s2)*b[0]+(s3-s2)*m,a[1]+(b[1]-a[1])*e+lift*sin(PI*Math.min(1,s*1.12))**1.3,a[2]+(b[2]-a[2])*(1-(1-s)**2)]};
 // ---- ganga (og skref á staðnum þegar skreflengdin er engin): vinstri hæll lendir á .25 eins og í skokkinu ----
 const gait=(ph,o)=>{reset();const c=x=>cos(2*PI*(ph-x)),k=o.k;
  B.Hips.position.set(H0.x+o.sway*c(.55),o.top-o.bob*(.5+.5*cos(4*PI*(ph-.30))),H0.z+(o.pz||0));B.Hips.quaternion.setFromEuler(E.set(o.pp||0,-o.yaw*c(.25),o.roll*c(.55),'YZX'));
  const chi=(o.chest+o.yaw)*c(.25)/3;turn(B.Spine,o.lean,chi,-o.roll*c(.55)*.5);turn(B.Spine1,0,chi,-o.roll*c(.55)*.4);turn(B.Spine2,0,chi,0);turn(B.Neck,-o.lean*.6,-o.chest*c(.25)*.5,0);turn(B.Head,0,-o.chest*c(.25)*.5,0);
  for(const [side,s,p0] of [['Left',1,.25],['Right',-1,.75]]){const f=step(((ph-p0)%1+1)%1,o);ik(side,V(s*o.wx,f[1],HZ+f[0]));foot(side,f[2]);
   const sw=c(p0+.5),al=o.arm*sw+o.arm0;armsDown(side,al,o.elb+o.elb1*Math.max(0,sw),o.ab,.04)}
  return snap()};
 const WALK={S:1.2,beta:.6,zf:.24,hs:rad(15),to:rad(38),lift:.045,top:H0.y-.002,bob:.034,sway:.02,yaw:rad(6),roll:rad(2.4),chest:rad(4),lean:rad(2),wx:.085,arm:rad(17),arm0:rad(2),elb:rad(13),elb1:rad(11),ab:.13};
 const MARK={S:0,beta:.56,zf:-.06+.0,hs:0,to:rad(16),lift:.07,top:H0.y-.012,bob:.012,sway:.028,yaw:rad(1.5),roll:rad(2),chest:rad(1.5),lean:rad(1.5),wx:.11,arm:rad(5),arm0:rad(1),elb:rad(14),elb1:rad(4),ab:.14};
 const A={},fr=(n,f)=>Array.from({length:n},(_,i)=>f(i/n));
 A.walk=clip('walk',1,fr(40,p=>gait(p,WALK)));A.mark=clip('mark',1,fr(32,p=>gait(p,MARK)));
 // ---- afslöppuð staða: þunginn færist hægt á milli fóta, öndun, hendur niður með síðum ----
 const stand=(t,o)=>{reset();const a=2*PI*t,sw=.024*sin(a)+.007*sin(2*a+1),br=sin(2*a+.6);
  B.Hips.position.set(H0.x+sw,H0.y-.012-Math.abs(sw)*.12,H0.z-.006);B.Hips.quaternion.setFromEuler(E.set(rad(-1),rad(1.5)*sin(a+.5),-sw*1.1,'YZX'));
  turn(B.Spine,rad(3)+rad(.5)*br,0,sw*.8);turn(B.Spine1,rad(1)+rad(.6)*br,0,sw*.5);turn(B.Neck,rad(-2),0,0);
  ik('Left',V(.118,HA,HZ+.035));foot('Left',0);ik('Right',V(-.112,HA,HZ-.03));foot('Right',0);
  armsDown('Left',rad(3)+rad(1.2)*br,rad(15),.125+sw*.4,.03);armsDown('Right',rad(1)+rad(1.2)*br,rad(17),.125-sw*.4,.03);return snap()};
 A.stand=clip('stand',7,fr(28,stand));
 // ---- hlaup: skokkið með lengri skrefum, hallandi búk og handleggjum sem vinna með (flugið lengist í spilun, sjá render3d.js) ----
 const samp=c=>{const I=c.tracks.map(t=>{const m=/^(.*)\.(quaternion|position)$/.exec(t.name),b=m&&rig.getObjectByName(m[1]);return b?[b,m[2],t.createInterpolant(new Float32Array(t.getValueSize()))]:null}).filter(Boolean);
  return t=>{for(const [b,k,it] of I){const v=it.evaluate(t);if(k==='quaternion')b.quaternion.fromArray(v).normalize();else b.position.fromArray(v)}}};
 const RUN={kz:1.42,z0:.3,ky:1.3,drop:.03,leanP:rad(3),leanS:rad(4.5),arm:rad(44),arm0:rad(-8),elb:rad(90),elb1:rad(-14),ab:.17,fx:.11,mix:1};
 const setJog=samp(HQ.A.jog),DJ=HQ.A.jog.duration;
 const run=(u,o)=>{reset();setJog(u*DJ);const m={};for(const s of ['Left','Right'])m[s]={hip:wp(B[s+'UpLeg']),ank:wp(B[s+'Foot']),fq:(g.updateMatrixWorld(true),B[s+'Foot'].getWorldQuaternion(new T.Quaternion()))};
  B.Hips.position.y-=o.drop;turn(B.Hips,o.leanP,0,0);turn(B.Spine,o.leanS*.6,0,0);turn(B.Spine1,o.leanS*.4,0,0);turn(B.Neck,-(o.leanP+o.leanS)*.45,0,0);turn(B.Head,-(o.leanP+o.leanS)*.3,0,0);
  for(const [side,s,p0] of [['Left',1,.25],['Right',-1,.76]]){const q=m[side],hip=wp(B[side+'UpLeg']),rz=q.ank.z-q.hip.z,z=rz<o.z0?o.z0+(rz-o.z0)*o.kz:rz;ik(side,V(hip.x+(q.ank.x-q.hip.x),HA+(q.ank.y-HA)*o.ky,hip.z+z));
   g.updateMatrixWorld(true);const F=B[side+'Foot'];F.parent.getWorldQuaternion(qC).invert();F.quaternion.copy(qC.multiply(q.fq));
   const c=cos(2*PI*(u-(p0+.47))),al=o.arm*c+o.arm0-(o.leanP+o.leanS)*.8,e=o.elb-o.elb1*c,A0=B[side+'Arm'].quaternion.clone(),F0=B[side+'ForeArm'].quaternion.clone();
   aim(B[side+'Arm'],B[side+'ForeArm'],V(s*o.ab,-cos(al),sin(al)));aim(B[side+'ForeArm'],B[side+'Hand'],V(-s*o.fx*Math.max(0,c),-cos(al+e),sin(al+e)));
   const A1=B[side+'Arm'].quaternion.clone(),F1=B[side+'ForeArm'].quaternion.clone();B[side+'Arm'].quaternion.copy(A0).slerp(A1,o.mix);B[side+'ForeArm'].quaternion.copy(F0).slerp(F1,o.mix)}
  return snap()};
 A.run=clip('run',DJ,fr(40,u=>run(u,RUN)));
 // ---- speglun: vinstrifótarútgáfa af spyrnum (skipt á hægri og vinstri beinum, snúningum speglað um miðju) ----
 const mirror=(c,name)=>new T.AnimationClip(name,c.duration,c.tracks.map(t=>{const nm=t.name.replace(/(Left|Right)/,x=>x==='Left'?'Right':'Left'),v=Float32Array.from(t.values);
  if(/\.quaternion$/.test(nm)){for(let i=0;i<v.length;i+=4){v[i+1]=-v[i+1];v[i+2]=-v[i+2]}return new T.QuaternionKeyframeTrack(nm,t.times,v)}for(let i=0;i<v.length;i+=3)v[i]=-v[i];return new T.VectorKeyframeTrack(nm,t.times,v)}));
 for(const k of ['kick1','kick2','kick3','sprint','penalty','receive2','knee1','knee2'])if(HQ.A[k])A[k+'_m']=mirror(HQ.A[k],k+'_m');
 Object.assign(HQ.A,A);
 return HQ.gait={gait,stand,run,clip,fr,WALK,MARK,RUN,mirror,B,reset,snap,HA,l1,l2}};
})();
