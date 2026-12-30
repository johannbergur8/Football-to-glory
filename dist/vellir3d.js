// Íslensku vellirnir í þrívídd: hver völlur er reistur eftir lýsingunni í island.js (stúkur, bakkar, hús, knatthallir og landslag).
// stadium3d.js kallar á G.R3isl með verkfærunum sínum; landslagið (fjöll, haf, blokkir) er hér, en himinn, gras og ljós eru þar.
(function(G){
'use strict';
// umhverfi: fj = fjöll [fjöldi, minnsta fjarlægð, bil, lægst, hæst bil, þekja af hringnum (0–1), miðstefna], h = hús, t = tré, b = blokkir, haf = átt hafsins, hr = hraun
const SC={
 borg:{fj:[7,1050,260,70,60],h:70,t:26,b:9,haf:[-1,0]},
 baer:{fj:[8,950,260,70,80],h:80,t:40,b:3},
 dalur:{fj:[8,1000,260,80,80],h:64,t:190,b:4},
 blokkir:{fj:[8,1000,240,80,90],h:34,t:44,b:14},
 breidholt:{fj:[8,900,240,90,90],h:24,t:50,b:12,langar:1},
 hlid:{fj:[9,520,320,62,48],h:44,t:36,b:2},
 hraun:{fj:[7,980,260,70,90],h:44,t:14,b:3,hr:260},
 strond:{fj:[6,900,300,90,110,.45,2.4],h:56,t:8,b:1,haf:[0,-1]},
 nes:{fj:[4,1150,250,40,50,.4,1.2],h:62,t:6,b:2,haf:[1,-1]},
 fjordur:{fj:[17,330,230,150,150],h:58,t:46,b:2,snj:1},
 vestfirdir:{fj:[18,360,140,150,90],h:46,t:12,b:0,haf:[-1,-1],flat:1},
 eyjar:{fj:[4,175,60,105,50,.36,-1.571],h:40,t:0,b:0,haf:[1,1],hamrar:1},
 gardur:{fj:[8,1000,240,80,80],h:40,t:230,b:5},
 sveit:{fj:[9,620,300,110,120],h:22,t:40,b:0},
 inni:{fj:[0,1,1,1,1],h:0,t:0,b:0}
};
G.R3sc=k=>SC[k]||SC.baer;
G.R3isl=(c,o)=>{
 const {T,S,near,std,box,stand,crowd,rnd,canvas,CACHE,night,grey,late,snow,home,fill,HX,HZ,lampM,glow,fascia,roofM,dark,wall,rough}=c,L=o.lay,sc=SC[L.sc]||SC.baer,lv=o.standLv||0;
 const V2=(x,y)=>new T.Vector2(x,y),dim=night?.34:1,C=(h,k=1)=>new T.Color(h).multiplyScalar(dim*k);
 // ---- áferðir: gluggaraðir á blokkum og bárujárn á höllum ----
 const winT=()=>{const k='blokk'+night;if(CACHE[k])return CACHE[k];const cv=canvas(256,256),g=cv.getContext('2d');g.fillStyle='#e8e6e0';g.fillRect(0,0,256,256);for(let y=0;y<4;y++){g.fillStyle='rgba(0,0,0,.13)';g.fillRect(0,y*64+60,256,4);for(let x=0;x<4;x++){const on=rnd()<.6;g.fillStyle=night?(on?'#ffd891':'#2a313a'):'#4c5d6d';g.fillRect(x*64+9,y*64+14,28,32);if(!night){g.fillStyle='rgba(205,226,240,.4)';g.fillRect(x*64+9,y*64+14,28,11)}g.fillStyle='#c9c6be';g.fillRect(x*64+43,y*64+22,16,26);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x*64+43,y*64+40,16,8)}}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return CACHE[k]=t};
 const ribT=()=>{if(CACHE.ribT)return CACHE.ribT;const cv=canvas(64,8),g=cv.getContext('2d');for(let x=0;x<64;x+=8){g.fillStyle='#ffffff';g.fillRect(x,0,5,8);g.fillStyle='#d3d3d3';g.fillRect(x+5,0,3,8)}const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return CACHE.ribT=t};
 const rib=(col,rx)=>{const t=ribT().clone();t.repeat.set(rx,1);t.needsUpdate=true;return new T.MeshStandardMaterial({map:t,color:C(col),roughness:.7})};
 const blokk=(x,z,w,d,h,col,ry=0)=>{const t=winT().clone();t.repeat.set(Math.max(1,Math.round(w/14)),Math.max(1,Math.round(h/12)));t.needsUpdate=true;const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({map:t,color:new T.Color(col).multiplyScalar(night?.42:1),roughness:.92}));m.position.set(x,h/2-.1,z);m.rotation.y=ry;S.add(m);if(c.hv)c.hv.occ.push(ry?[x,z,Math.max(w,d)*(Math.abs(Math.cos(ry))+.2),Math.max(w,d)*Math.abs(Math.sin(ry))+d]:[x,z,w+6,d+8]);const r=new T.Mesh(new T.BoxGeometry(w+.8,.7,d+.8),std(night?0x1d232b:0x6a7178,.9));r.position.set(x,h+.2,z);r.rotation.y=ry;S.add(r)};
 // ---- stúka með þaki eftir gerð hvers vallar ----
 const reisa=(par,q,s)=>{ // s: -1 fjær, 1 nær
  const z0=L.braut?49:41,rows=q.rows+Math.min(6,lv*2),ry=s<0?0:Math.PI;
  if(q.bakki){bakki(par,0,s*(z0-1.2),q.len+20,ry,q.hatt?5.2:3,q.hatt?15:9);return}
  if(q.temp){const legs=std(night?0x3a424b:0x9aa3ab,.5);for(let x=-q.len/2+1;x<q.len/2;x+=4.5)for(const k of [1,4])box(par,.12,.6+k*.44,.12,x,(.6+k*.44)/2,s*(z0+k*.8+.3),legs)}
  const b=stand(par,{len:q.len,rows,y0:q.temp?.7:1.05,z:s*z0,ry,f:Math.min(1,fill*1.04),awayFrom:s<0?.38:9,back:q.roof?1.6:.9,col:q.seat}),top=b.h,dep=b.d,zb=s*(z0+dep);
  if(q.roof==='flat'){const rf=box(par,q.len+3,.4,dep+2.6,0,top+3.3,s*(z0+dep/2-.4),roofM);rf.castShadow=true;box(par,q.len+3,.75,.22,0,top+3.25,s*(z0-1.75),std(parseInt(String(q.seat||home[0]).slice(1),16),.6));for(let x=-q.len/2;x<=q.len/2+.1;x+=q.len/6)box(par,.3,top+3.3,.3,x,(top+3.3)/2,zb+s*.7,dark)}
  else if(q.roof==='up'){const g=new T.Group(),sh=new T.Shape([V2(-1.8,3.9),V2(dep+1.6,2.2),V2(dep+1.6,2.55),V2(-1.8,4.3)]),ge=new T.ExtrudeGeometry(sh,{depth:q.len+3,bevelEnabled:false}),m=new T.Mesh(ge,roofM);m.rotation.y=Math.PI/2*(s<0?1:-1);m.position.set(s<0?-(q.len+3)/2:(q.len+3)/2,top,s*z0);m.castShadow=true;g.add(m);par.add(g);for(let x=-q.len/2;x<=q.len/2+.1;x+=q.len/7)box(par,.28,top+2.3,.28,x,(top+2.3)/2,zb+s*.7,dark)}
  else if(q.roof==='half'){const w=q.len*.46;box(par,w,.4,dep+2,0,top+3,s*(z0+dep/2),roofM);for(const x of [-w/2+.5,0,w/2-.5])box(par,.3,top+3,.3,x,(top+3)/2,zb+s*.6,dark)}
  else if(q.roof==='holl'){box(par,q.len+18,.6,dep+5,0,top+5.4,s*(z0+dep/2+.6),roofM);box(par,q.len+18,1.3,.3,0,top+5.2,s*(z0-1.6),std(parseInt(home[0].slice(1),16),.6))}
  if(q.gler)box(par,14,2.4,2.2,0,top+1.4,s*(z0+dep-1),new T.MeshStandardMaterial({color:night?0xffe2a8:0x9fc3d8,roughness:.15,metalness:.1,transparent:true,opacity:.75}));
  // skilti með nafni vallarins aftan á stúkunni sést yfir sætunum
  if(q.roof&&s<0)skilti(par,Math.min(30,q.len*.5),0,top+(q.roof==='holl'?3.9:q.roof==='up'?1.25:1.9),-(z0+dep-.2))};
 const skilti=(par,w,x,y,z)=>{const cv=canvas(1024,96),g=cv.getContext('2d');g.fillStyle=home[0];g.fillRect(0,0,1024,96);const n=parseInt(home[0].slice(1),16),l=((n>>16&255)*.3+(n>>8&255)*.59+(n&255)*.11)/255;g.fillStyle=l>.6?'#14181c':'#ffffff';g.font='800 66px BSD,"Barlow Condensed",Arial';g.textAlign='center';g.textBaseline='middle';g.fillText((L.n||'').toUpperCase(),512,52,980);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,w*96/1024),new T.MeshBasicMaterial({map:t,color:new T.Color(1,1,1).multiplyScalar(night?.85:.92)}));m.position.set(x,y,z);par.add(m)};
 // ---- grasbakki: fólk stendur og situr í brekkunni ----
 const gb=snow?0xb7c2b6:night?0x33502c:grey?0x5a7546:late?0x75894a:0x65833f;
 const bakki=(par,x,z,len,ry,h=3,d=9)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;par.add(g);const sh=new T.Shape([V2(0,0),V2(d*.92,h),V2(d*1.35,h*1.03),V2(d*1.9,0)]),ge=new T.ExtrudeGeometry(sh,{depth:len,bevelEnabled:false}),m=new T.Mesh(ge,rough(std(gb,.98),'1.','1.'));m.rotation.y=Math.PI/2;m.position.set(-len/2,0,0);m.receiveShadow=true;g.add(m);
  const pts=[],ca=Math.cos(ry),sa=Math.sin(ry),n=Math.floor(len*2.1*Math.min(1,fill*1.15));for(let i=0;i<n;i++){const u=(rnd()-.5)*(len-3),v=Math.pow(rnd(),.8)*d*.85+.6,lz=-v,y=v/(d*.92)*h-.05;pts.push([x+u*ca+lz*sa,y+(rnd()<.35?-.45:0),z-u*sa+lz*ca,rnd()<.82?0:.5,1])}crowd(pts,par)};
 const grind=(x,ry,n)=>{const pts=[];for(let i=0;i<n;i++)if(rnd()<fill)pts.push([x+(rnd()-.5)*2.2,.44,(rnd()-.5)*46,rnd()<.8?0:.5,1]);crowd(pts,S);const r=std(night?0x4a525c:0xc4cbd1,.5),s=Math.sign(x);for(const y of [.55,1.05])box(S,.06,.06,62,x-s*1.6,y,0,r);for(let z=-30;z<=30;z+=5)box(S,.07,1.05,.07,x-s*1.6,.52,z,r)};
 // ---- hallir, hús og kúluhús ----
 const holl=(x,z,w,d,h,col,par=S)=>{const m=box(par,w,h,d,x,h/2,z,rib(col,Math.round(w/3)));const n=14,sh=new T.Shape();sh.moveTo(-w/2-.6,0);for(let i=0;i<=n;i++){const u=i/n*2-1;sh.lineTo(u*(w/2+.6),(1-u*u)*h*.22+.4)}sh.lineTo(w/2+.6,0);const r=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:d+1.2,bevelEnabled:false}),std(night?0x252c35:0xaeb6bd,.6));r.position.set(x,h-.05,z-d/2-.6);par.add(r);
  const g=std(night?0xffdf9f:0x51626f,.25);if(night)g.emissive=new T.Color(0x6b4f1c);for(let i=0;i<Math.floor(w/9);i++)box(par,4.6,1.6,.3,x-w/2+5.6+i*9,h*.62,z+d/2+.1,g);box(par,6,3.4,.3,x+w*.2,1.7,z+d/2+.12,std(night?0x3b2b12:0x2f3a44,.4));return m};
 const hus=(x,z,w,d,h,col,par=S)=>{box(par,w,h,d,x,h/2,z,std(new T.Color(col).multiplyScalar(night?.3:1).getHex(),.9));box(par,w+1.2,.5,d+1.2,x,h+.2,z,std(parseInt(home[0].slice(1),16),.7));const g=std(night?0xffdf9f:0x46586a,.25);if(night)g.emissive=new T.Color(0x7a5a20);const fr=z<0?1:-1;for(let i=0;i<Math.floor(w/4.4);i++)for(let y=2;y<h-1;y+=3.4)box(par,2.5,1.5,.2,x-w/2+2.8+i*4.4,y,z+fr*(d/2+.06),g);if(Math.abs(x)>HX)for(let i=0;i<Math.floor(d/4.4);i++)for(let y=2;y<h-1;y+=3.4)box(par,.2,1.5,2.5,x-Math.sign(x)*(w/2+.06),y,z-d/2+2.8+i*4.4,g)};
 const kula=(x,z,w,d,h)=>{const sh=new T.Shape(),n=22;sh.moveTo(w/2,0);for(let i=0;i<=n;i++){const a=i/n*Math.PI;sh.lineTo(Math.cos(a)*w/2,Math.pow(Math.sin(a),.8)*h)}const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:22}),std(night?0x59626d:0xe9edf0,.55));m.position.set(x,-.1,z-d/2);S.add(m);const r=std(night?0x4a525c:0xc9d0d5,.6);for(let i=1;i<7;i++){const q=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.35,bevelEnabled:false}),r);q.scale.set(1.006,1.006,1);q.position.set(x,-.1,z-d/2+i*d/7);S.add(q)}box(S,5,3.4,.4,x,1.7,z+d/2+.1,std(night?0x2a313a:0x36414b,.5))};
 // ==== knatthús: veggir, bogaþak, ljós ====
 if(L.inni){
  const W=HX+13,D=HZ+15,H=11,top=19,wm=std(0xd7dcdf,.85,{side:T.BackSide}),band=std(parseInt(home[0].slice(1),16),.7),n=18,floor=new T.Mesh(new T.PlaneGeometry(2*W,2*D),std(0x3c5f3c,.98));floor.rotation.x=-Math.PI/2;floor.position.y=-.028;floor.receiveShadow=true;S.add(floor);
  const plane=(w,h,x,y,z,ry,mat)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ry;S.add(m);return m},wall2=std(0xdfe3e5,.85),net=std(0x3c4650,.9);
  plane(2*W,H,0,H/2,-D,0,wall2);plane(2*W,H,0,H/2,D,Math.PI,wall2);plane(2*W,2.4,0,1.2,D-.05,Math.PI,net);plane(2*W,1.1,0,H-1.3,D-.06,Math.PI,band);plane(2*D,H,-W,H/2,0,Math.PI/2,wall2);plane(2*D,H,W,H/2,0,-Math.PI/2,wall2);
  plane(2*W,2.4,0,1.2,-D+.05,0,net);plane(2*D,2.4,-W+.05,1.2,0,Math.PI/2,net);plane(2*D,2.4,W-.05,1.2,0,-Math.PI/2,net);plane(2*W,1.1,0,H-1.3,-D+.06,0,band);plane(2*D,1.1,-W+.06,H-1.3,0,Math.PI/2,band);plane(2*D,1.1,W-.06,H-1.3,0,-Math.PI/2,band);
  // þakið er einhliða: myndavélin utan við húsið sér inn í gegnum það
  const pos=[],idx=[];for(let i=0;i<=n;i++){const u=i/n*2-1,y=H+(1-u*u)*(top-H);pos.push(-W,y,u*D,W,y,u*D)}for(let i=0;i<n;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const rm=std(0xc3c9cd,.9);rm.emissive=new T.Color(0x767d82);rm.emissiveIntensity=.62;const roof=new T.Mesh(g,rm);S.add(roof);
  {const sh=new T.Shape();sh.moveTo(-D,0);for(let i=0;i<=n;i++){const u=i/n*2-1;sh.lineTo(u*D,(1-u*u)*(top-H))}for(const s of [-1,1]){const m=new T.Mesh(new T.ShapeGeometry(sh),std(0xd3d8db,.85));m.position.set(s*W,H,0);m.rotation.y=-s*Math.PI/2;S.add(m)}}
  // bitar og ljós: í hópnum sem felst þegar horft er utan frá myndavélarmegin
  const beam=std(0x8f989f,.6);beam.emissive=new T.Color(0x3a4046);for(let x=-W+8;x<W;x+=14)for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,y=H+(1-u*u)*(top-H)-.45;if(u<-.05)box(S,.35,.5,2*D/n+.3,x,y,u*D,beam);else box(near,.35,.5,2*D/n+.3,x,y,u*D,beam)}
  const lm=new T.MeshBasicMaterial({color:0xfffdf2});for(let x=-45;x<=45;x+=15)for(const z of [-30,-15])box(S,3.4,.12,.7,x,H+(1-(z/D)**2)*(top-H)-.9,z,lm);for(let x=-45;x<=45;x+=15)for(const z of [0,15,30])box(near,3.4,.12,.7,x,H+(1-(z/D)**2)*(top-H)-.9,z,lm);
  const f=L.f;stand(S,{len:f.len,rows:Math.min(9,f.rows+lv),y0:1,z:-(HZ+6.2),f:Math.min(1,fill*1.05),awayFrom:.36,back:.6,col:f.seat});skilti(S,30,0,H-3.6,-D+.08);
  for(const s of [-1,1]){const pts=[];for(let i=0;i<40;i++)if(rnd()<fill)pts.push([s*(HX+8+rnd()*2),.05,(rnd()-.5)*44,rnd()<.8?0:.5,1]);crowd(pts,S)}
  return}
 // ==== hlaupabraut ====
 if(L.braut){const R=[39.6,48.2],hx=42.2,sh=(r)=>{const p=new T.Path();p.moveTo(-hx,-r);p.lineTo(hx,-r);p.absarc(hx,0,r,-Math.PI/2,Math.PI/2,false);p.lineTo(-hx,r);p.absarc(-hx,0,r,Math.PI/2,Math.PI*1.5,false);return p},o1=new T.Shape(sh(R[1]).getPoints(40));o1.holes.push(new T.Path(sh(R[0]).getPoints(40)));const m=new T.Mesh(new T.ShapeGeometry(o1),std(snow?0xb9a7a2:night?0x5b2620:0xb04a37,.95));m.rotation.x=-Math.PI/2;m.position.y=-.022;m.receiveShadow=true;S.add(m);
  const lm=new T.LineBasicMaterial({color:night?0x9a8f8c:0xf2ece6,transparent:true,opacity:.7});for(let i=0;i<=7;i++){const r=R[0]+(R[1]-R[0])*i/7,pts=sh(r).getPoints(40).map(p=>new T.Vector3(p.x,-.015,p.y));S.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(pts),lm))}}
 // ==== stúkur, bakkar og endar ====
 reisa(S,L.f,-1);if(L.nr)reisa(near,L.nr,1);
 const ex=L.braut?HX+33:HX+7.4;L.e.forEach((e,i)=>{const s=i?1:-1;if(e==='bakki')bakki(S,s*(ex-1),0,58,-s*Math.PI/2,2.6,8);else grind(s*ex,0,46)});
 // sitt hvorum megin við stúkuna fjær stendur fólk við grindverkið, ef þar er ekki brekka
 if(!L.f.bakki&&L.f.len<92){const pts=[],a=L.f.len/2+2,b=52;for(const s of [-1,1])for(let i=0;i<Math.round((b-a)*1.1);i++)if(rnd()<fill)pts.push([s*(a+rnd()*(b-a)),.44,-(L.braut?50:HZ+6.6)-rnd()*2,rnd()<.8?0:.5,1]);crowd(pts,S)}
 if(!L.nr){const np=[];for(let i=0;i<70;i++)if(rnd()<fill)np.push([(rnd()-.5)*88,.44,HZ+6.6+rnd()*2.4,rnd()<.8?0:.5,1]);crowd(np,near);hus(0,HZ+16,26,8,4.4,'#d7dcdf',near)}
 for(const [t,x,z,w,d,h,col] of L.b||[]){if(t==='holl')holl(x,z,w,d,h,col);else if(t==='kula')kula(x,z,w,d,h);else if(t==='blokk')blokk(x,z,w,d,h,'#efece4');else if(t==='grunnur'){ // nýja stúkan í byggingu
    const st=std(night?0x353c45:0xa9b0b4,.9);box(S,w,.8,d,x,.4,z,st);for(let i=0;i<=8;i++)for(const k of [0,1,2])box(S,.5,h*(.55+.3*k),.5,x-w/2+1+i*(w-2)/8,h*(.55+.3*k)/2+.6,z+d/2-2-k*6,st);for(let k=0;k<3;k++)box(S,w,.35,.7,x,h*(.55+.3*k)+.7,z+d/2-2-k*6,st);const vn=std(0xf08a1d,.8);for(let i=0;i<9;i++)box(S,5.4,1.1,.12,x-w/2+3+i*6.6,.55,z+d/2+2,i%2?vn:std(0xe9ecee,.8))}
  else hus(x,z,w,d,h,col)}
 if(L.krani){const y=std(0xf2b51b,.6),X=62,Z=-78,H=34;box(S,1.5,H,1.5,X,H/2,Z,y);box(S,46,1.2,1.2,X-12,H,Z,y);box(S,4,2.4,2.4,X+9,H-.6,Z,std(0x6b737b));box(S,2,2,1.8,X,H-2,Z+1.4,std(0xdfe5e8));box(S,.12,17,.12,X-27,H-8.5,Z,dark);box(S,2.4,1.2,1.6,X-27,H-17.4,Z,std(0xb9bfc4))}
 // ==== landslag ====
 const seaC=night?0x0d1b28:grey?0x55707f:late?0x4f7f9c:0x2f6f97;
 if(sc.haf||L.haf){const [hx,hz]=sc.haf||[0,-1],m=new T.Mesh(new T.PlaneGeometry(2600,2600),new T.MeshStandardMaterial({color:seaC,roughness:night?.96:grey?.8:.5,metalness:0,envMapIntensity:night?.12:.5}));m.rotation.x=-Math.PI/2;const near1=L.sc==='strond'?72:L.sc==='eyjar'?230:150;m.position.set(hx?hx*(1300+near1+30):0,-.07,hz?hz*(1300+near1):0);if(hx&&hz){m.rotation.z=0;m.position.x=hx*(1300+near1+20);const m2=m.clone();m2.position.set(0,-.072,hz*(1300+near1+60));S.add(m2)}S.add(m);
  if(L.sc==='strond'){const b=new T.Mesh(new T.PlaneGeometry(420,20),rough(std(snow?0xc9c9c2:night?0x3a3830:0xcdbd94,1),'1.','.6'));b.rotation.x=-Math.PI/2;b.position.set(0,-.05,-72);S.add(b)}}
 // blokkir í hverfinu
 {const col=['#efece4','#e3d9c6','#d5dbe0','#e9e2ea','#dcd3c3'];for(let i=0;i<(c.hv&&L.alls<1150&&!sc.langar&&L.sc!=='blokkir'?0:sc.b);i++){const a=i/Math.max(1,sc.b)*5.2+3.5+rnd()*.3,R=150+rnd()*90,w=sc.langar?64+rnd()*60:22+rnd()*18,h=sc.langar?13+rnd()*9:14+rnd()*16;blokk(Math.cos(a)*R*1.15,Math.sin(a)*R,w,12,h,col[i%5],c.hv?0:Math.round(rnd()*3)*.5)}}
 if(L.turn){blokk(-150,-128,24,24,76,'#b9c9d6');box(S,6,8,6,-150,80,-128,dark)}
 if(L.perla){const g=new T.Group(),t=std(night?0x4c545d:0xd9dee1,.5);for(let i=0;i<6;i++){const a=i*Math.PI/3,m=new T.Mesh(new T.CylinderGeometry(7,7,20,16),t);m.position.set(Math.cos(a)*12,10,Math.sin(a)*12);g.add(m)}const d=new T.Mesh(new T.SphereGeometry(16,24,12,0,7,0,Math.PI/2),new T.MeshStandardMaterial({color:night?0xffe0a0:0x86aebf,roughness:.15,metalness:.2,emissive:night?0x8a6420:0}));d.position.y=20;g.add(d);const hl=new T.Mesh(new T.SphereGeometry(110,24,10,0,7,0,.62),rough(std(night?0x1d2b1c:snow?0xb4bfb4:0x4d6a3a,1),'.7','1.'));hl.position.set(0,-84,0);g.add(hl);g.position.set(-150,5,-215);S.add(g)}
 if(L.viti){const g=new T.Group();for(let i=0;i<4;i++){const m=new T.Mesh(new T.CylinderGeometry(2.3-i*.22,2.5-i*.22,4.6,16),std(i%2?(night?0x5a1f1c:0xc9342b):(night?0x70777e:0xf4f5f2),.7));m.position.y=2.3+i*4.6;g.add(m)}const l=new T.Mesh(new T.CylinderGeometry(1.3,1.3,2.4,12),new T.MeshBasicMaterial({color:night?0xfff0b8:0xbfd8e2}));l.position.y=19.6;const k=new T.Mesh(new T.ConeGeometry(1.8,1.8,12),std(night?0x5a1f1c:0xc9342b,.7));k.position.y=21.7;g.add(l,k);g.position.set(74,-.1,-86);S.add(g);glow(S,74,19.6,-86,16)}
 if(L.flug){const g=new T.Group(),w=std(night?0x707882:0xf5f7f8,.4),b=new T.Mesh(new T.CylinderGeometry(1.7,1.7,30,14),w);b.rotation.z=Math.PI/2;g.add(b);const n=new T.Mesh(new T.SphereGeometry(1.7,12,8),w);n.scale.set(1.8,1,1);n.position.x=-15;g.add(n);box(g,5,.35,30,1,-.6,0,w);box(g,3.4,.3,11,14,.8,0,w);box(g,3.6,6,.35,14,3.4,0,std(0x1d4ea8,.5));for(const z of [-6,6]){const e=new T.Mesh(new T.CylinderGeometry(.95,.95,3.6,12),dark);e.rotation.z=Math.PI/2;e.position.set(-.6,-1.6,z);g.add(e)}g.position.set(-170,92,-260);g.rotation.set(0,.35,.12);S.add(g);if(c.hv)c.hv.flug=g}
 // hraun: mosagrænir og svartir hnullungar
 if(sc.hr){const g=new T.DodecahedronGeometry(1,0),m=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:1,flatShading:true}),sc.hr),d=new T.Object3D(),q=new T.Color();for(let i=0;i<sc.hr;i++){const a=rnd()*6.283,R=88+Math.pow(rnd(),.7)*150,s=1+rnd()*3.6;d.position.set(Math.cos(a)*R*1.15,-.2,Math.sin(a)*R);if(Math.abs(d.position.x)<HX+16&&Math.abs(d.position.z)<HZ+24)d.position.z=-(HZ+40);d.rotation.set(rnd()*3,rnd()*6,rnd()*3);d.scale.set(s*1.5,s*.62,s*1.3);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,q.set(snow?0xaeb6b4:rnd()<.45?0x59664a:0x3c3f3e).multiplyScalar(night?.35:.8+rnd()*.4))}S.add(m)}
};
})(globalThis.G);
