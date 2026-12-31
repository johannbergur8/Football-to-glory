// Raunsætt 3D-útlit leikja (three.js). Ef WebGL eða three.js virkar ekki notar leikurinn eldra útlitið.
// Umhverfið (völlur, stúkur, áhorfendur) er í stadium3d.js og leikstjórnin (bolti, tímasetning, myndavélar) í director3d.js.
(function(G){
'use strict';
let T=null,loading=null,R3ready=false;
const PW=105,PH=68;
G.R3={
 ok:()=>!!T&&R3ready,
 load(){if(loading)return loading;loading=import('./vendor/three.module.min.js').then(m=>{T=m;const q=G.R3.quality();return q==='ultra'||q==='mid'?Promise.race([loadHQ(),new Promise((a,b)=>{if(q==='mid')setTimeout(()=>b('hægt net'),15000)})]).then(()=>true,e=>{console.warn('Hágæða leikmenn óvirkir',e);return true}):true}).then(r=>{R3ready=!!r;return r}).catch(e=>{console.warn('3D óvirkt',e);T=false;return false});return loading},
 // hágæða sjálfgefið í tölvum. Símar fá sömu leikmenn með einfaldari birtu ('mid'), nema eldri tæki, hægt net eða sími sem reyndist of hægur síðast ('high')
 quality(){try{if(localStorage.vs2q)return localStorage.vs2q;if(!matchMedia('(pointer:coarse)').matches)return 'ultra';
  const n=navigator,c=n.connection;return localStorage.vs2qA==='high'||c&&(c.saveData||/2g|3g/.test(c.effectiveType||''))||n.deviceMemory&&n.deviceMemory<4||n.hardwareConcurrency&&n.hardwareConcurrency<4?'high':'mid'}catch(e){return 'high'}},
 hq:()=>!!HQ,
 create(host,opt){try{return build(host,opt)}catch(e){console.warn('3D villa',e);return null}}
};
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),sm3=v=>{v=v<0?0:v>1?1:v;return v*v*(3-2*v)};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const hh=(id,x)=>((Math.imul(id+1,2654435761)^Math.imul(x+7,40503))>>>0)%1000/1000; // stöðug tala fyrir hvern leikmann
const lumOf=c=>c.r*.3+c.g*.59+c.b*.11;
// ---- alvöru leikmenn: líkan með andliti og búningi, fótboltahreyfingar úr hreyfiföngun ----
let HQ=null,hqLoading=null;
const dec=(s,C)=>{const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));return new C(b.buffer)};
// Fækkar hornpunktum með því að sameina þá sem eru í sama reit; heldur líkamshlutum og áferðareyjum aðskildum
function cluster(g,cell){const n=g.part.length,par=new Int32Array(n).map((_,i)=>i),find=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i};
 for(let i=0;i<g.idx.length;i+=3){const a=find(g.idx[i]);par[find(g.idx[i+1])]=a;par[find(g.idx[i+2])]=a}
 const cm=new Map(),vm=new Map(),cp=[],rep=[],cid=[],mp=new Int32Array(n);
 for(let i=0;i<n;i++){const x=g.pos[i*3],y=g.pos[i*3+1],z=g.pos[i*3+2],s=cell(x,y,z,g.part[i]),k=g.part[i]+'|'+Math.floor(x/s)+'|'+Math.floor(y/s)+'|'+Math.floor(z/s)+'|'+s;let c=cm.get(k);if(c==null){c=cp.length;cm.set(k,c);cp.push([0,0,0,0,0,0,0])}
  const q=cp[c];q[0]+=x;q[1]+=y;q[2]+=z;q[3]+=g.nor[i*3];q[4]+=g.nor[i*3+1];q[5]+=g.nor[i*3+2];q[6]++;const vk=c+'_'+find(i);let v=vm.get(vk);if(v==null){v=rep.length;vm.set(vk,v);rep.push(i);cid.push(c)}mp[i]=v}
 const idx=[];for(let i=0;i<g.idx.length;i+=3){const a=mp[g.idx[i]],b=mp[g.idx[i+1]],c=mp[g.idx[i+2]];if(cid[a]===cid[b]||cid[b]===cid[c]||cid[a]===cid[c])continue;idx.push(a,b,c)}
 const m=rep.length,o={pos:new Float32Array(m*3),nor:new Float32Array(m*3),uv:new Float32Array(m*2),ji:new Uint16Array(m*4),jw:new Float32Array(m*4),part:new Float32Array(m),zone:new Float32Array(m*2),idx:new Uint32Array(idx)};
 rep.forEach((r,v)=>{const q=cp[cid[v]],l=Math.hypot(q[3],q[4],q[5])||1;for(let c=0;c<3;c++){o.pos[v*3+c]=q[c]/q[6];o.nor[v*3+c]=q[3+c]/l}for(let c=0;c<2;c++){o.uv[v*2+c]=g.uv[r*2+c];o.zone[v*2+c]=g.zone[r*2+c]}for(let c=0;c<4;c++){o.ji[v*4+c]=g.ji[r*4+c];o.jw[v*4+c]=g.jw[r*4+c]}o.part[v]=g.part[r]});
 return o}
const toGeo=g=>{const q=new T.BufferGeometry(),A=(n,a,s)=>q.setAttribute(n,new T.BufferAttribute(a,s));A('position',g.pos,3);A('normal',g.nor,3);A('uv',g.uv,2);A('skinIndex',g.ji,4);A('skinWeight',g.jw,4);A('aPart',g.part,1);A('aZone',g.zone,2);q.setIndex(new T.BufferAttribute(g.idx,1));return q};
function loadHQ(){if(hqLoading)return hqLoading;hqLoading=Promise.all([import('./hq/players.js?h=1'),import('./hq/moves.js?h=1').catch(()=>null),import('./hq/moves2.js?h=1').catch(()=>null)]).then(async ([as,mv,mv2])=>{
 const D=as.HQDATA,TL=new T.TextureLoader(),tex=async(f,srgb)=>{const t=await TL.loadAsync(f);t.flipY=false;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
 const [body,nrm,hair]=await Promise.all([tex('hq/body.webp',1),tex('hq/body-normal.webp'),tex('hq/hair.webp',1)]);
 const san=n=>T.PropertyBinding.sanitizeNodeName(n||''),FING=/Hand(Thumb|Index|Middle|Ring|Pinky)/;
 // ein beinagrind fyrir allan leikmanninn
 const joints=[...new Set(D.skins.flatMap(s=>s.j))],ibm=new Map();for(const s of D.skins){const a=dec(s.ibm,Float32Array);s.j.forEach((j,k)=>{if(!ibm.has(j))ibm.set(j,new T.Matrix4().fromArray(a,k*16))})}
 const objs=D.nodes.map((n,i)=>{const o=ibm.has(i)?new T.Bone():new T.Group();o.name=san(n.n);o.position.fromArray(n.t);o.quaternion.fromArray(n.r);o.scale.fromArray(n.s);return o});
 D.nodes.forEach((n,i)=>n.c.forEach(c=>{if(D.nodes[c].m<0)objs[i].add(objs[c])}));const rig=new T.Group();D.roots.forEach(r=>rig.add(objs[r]));rig.updateMatrixWorld(true);
 // allir líkamshlutar og flíkur í eitt net (eitt teiknikall á leikmann í stað sjö)
 const parts=[],PN=['Shirt','Shorts','Socks','Body','Shoes'];let hairG=null;
 D.nodes.forEach(n=>{if(n.m<0)return;const M=D.meshes[n.m],pi=PN.findIndex(x=>M.n.includes(x)),isH=/Hair/.test(M.n);if(pi<0&&!isH)return;const sj=D.skins[n.sk].j.map(j=>joints.indexOf(j)),ji=dec(M.ji,Uint16Array).map(k=>sj[k]),pos=dec(M.pos,Float32Array);
  const g={pos,nor:dec(M.nrm,Float32Array),uv:dec(M.uv,Float32Array),ji,jw:dec(M.jw,Float32Array),idx:dec(M.idx,Uint32Array),part:new Float32Array(pos.length/3).fill(Math.max(0,pi)),zone:new Float32Array(pos.length/3*2)};if(isH)hairG=g;else parts.push(g)});
 const tot=k=>parts.reduce((a,p)=>a+p[k].length,0),all={};for(const [k,C] of [['pos',Float32Array],['nor',Float32Array],['uv',Float32Array],['ji',Uint16Array],['jw',Float32Array],['part',Float32Array],['zone',Float32Array]]){all[k]=new C(tot(k));let o=0;for(const p of parts){all[k].set(p[k],o);o+=p[k].length}}
 {all.idx=new Uint32Array(tot('idx'));let o=0,v=0;for(const p of parts){for(let i=0;i<p.idx.length;i++)all.idx[o+i]=p.idx[i]+v;o+=p.idx.length;v+=p.part.length}}
 // svæði á höfðinu: skegg (kjálki, haka, efri vör) og hársvörður
 const hI=joints.findIndex(j=>/Head$/.test(D.nodes[j].n)),hv=[],bb=[1e9,-1e9,1e9,-1e9,1e9,-1e9];
 for(let i=0;i<all.part.length;i++){if(all.part[i]!==3)continue;let b=0,w=-1;for(let c=0;c<4;c++)if(all.jw[i*4+c]>w){w=all.jw[i*4+c];b=all.ji[i*4+c]}if(b!==hI)continue;hv.push(i);for(let c=0;c<3;c++){const q=all.pos[i*3+c];bb[c*2]=Math.min(bb[c*2],q);bb[c*2+1]=Math.max(bb[c*2+1],q)}}
 for(const i of hv){const a=(all.pos[i*3+1]-bb[2])/(bb[3]-bb[2]),b=(all.pos[i*3+2]-bb[4])/(bb[5]-bb[4]),c=Math.abs((all.pos[i*3]-(bb[0]+bb[1])/2)/(bb[1]-bb[0]));
  if((a<.36&&a>.06&&b>.42)||(a>.36&&a<.47&&b>.62&&c<.2))all.zone[i*2]=1;else if((a>.6&&!(b>.7&&a<.85))||(a>.42&&b<.45&&c<.48))all.zone[i*2+1]=1}
 // treyjuáferð án gamla númersins og meðalhúðlitur (fyrir stuttar ermar)
 const im=body.image,c=canvas(im.width,im.height),x=c.getContext('2d',{willReadFrequently:true}),w=c.width,h=c.height;x.drawImage(im,0,0);
 {const X0=.528*w,Y0=.705*h,X1=.578*w,Y1=.812*h,l=x.getImageData(X0-6,(Y0+Y1)/2,1,1).data,r=x.getImageData(X1+6,(Y0+Y1)/2,1,1).data,gr=x.createLinearGradient(X0,0,X1,0);gr.addColorStop(0,`rgb(${l[0]},${l[1]},${l[2]})`);gr.addColorStop(1,`rgb(${r[0]},${r[1]},${r[2]})`);x.fillStyle=gr;x.fillRect(X0-2,Y0-2,X1-X0+4,Y1-Y0+4)}
 const px=x.getImageData(0,0,w,h).data,avg=f=>{let r=0,g=0,b=0,n=0;for(let i=0;i<all.part.length;i+=3){if(!f(i))continue;const u=Math.min(w-1,Math.floor(all.uv[i*2]*w)),v=Math.min(h-1,Math.floor(all.uv[i*2+1]*h)),k=(v*w+u)*4;r+=px[k];g+=px[k+1];b+=px[k+2];n++}return new T.Color().setRGB(r/n/255,g/n/255,b/n/255,T.SRGBColorSpace)};
 const skinAvg=avg(i=>all.part[i]===3&&Math.abs(all.pos[i*3])>.72),shoeAvg=avg(i=>all.part[i]===4),shirtAvg=avg(i=>all.part[i]===0),shortsAvg=avg(i=>all.part[i]===1),sockAvg=avg(i=>all.part[i]===2);
 const map=new T.CanvasTexture(c);map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 // tvö nákvæmnisstig: nærmynd og sjónvarpsfjarlægð. Í fjarlægð er húð undir flíkum dregin örlítið inn svo hún stingist ekki í gegn
 const near=cluster(all,(a,y,z,p)=>p===3?(y>1.5?.0045:Math.abs(a)>.72?.009:.013):p===4?.008:.0004),far=cluster(all,(a,y,z,p)=>p===3?(y>1.5?.021:Math.abs(a)>.72?.045:.04):p===4?.045:.042);
 for(let i=0;i<far.part.length;i++){const s=far.part[i]===3?(far.pos[i*3+1]>1.5?0:-.006):.004;for(let q=0;q<3;q++)far.pos[i*3+q]+=far.nor[i*3+q]*s}
 const g0=toGeo(near),g1=toGeo(far),gh=toGeo(hairG);
 // hreyfingar: fingur, tær og kvarðar teljast ekki með (fjórum sinnum minni vinna á hverjum ramma)
 const A={};for(const [k,tr] of Object.entries(D.anim)){A[k]=new T.AnimationClip(k,-1,tr.filter(q=>!FING.test(q.n)&&!/_End/.test(q.n)&&(q.p==='rotation'||q.p==='translation'&&/Hips/.test(q.n))).map(q=>{const nm=san(q.n)+(q.p==='rotation'?'.quaternion':'.position'),t=dec(q.t,Float32Array),v=dec(q.v,Float32Array);
   if(q.p==='rotation')return new T.QuaternionKeyframeTrack(nm,t,v);for(let i=0;i<v.length;i+=3){v[i]=v[0];v[i+2]=v[2]}return new T.VectorKeyframeTrack(nm,t,v)}))}
 // aukahreyfingar (moves.js): minni gögn, sama beinagrind. Ef skrána vantar notar leikurinn eldri hreyfingarnar
 for(const mo of [mv,mv2])if(mo)for(const [k,tr] of Object.entries(mo.MOVES))A[k]=new T.AnimationClip(k,-1,tr.map(q=>{const nm=san(q.n)+(q.p==='rotation'?'.quaternion':'.position'),t=Float32Array.from(dec(q.t,Uint16Array),x=>x/1000),v=Float32Array.from(dec(q.v,Int16Array),x=>x*q.m/32767);
   if(q.p==='rotation')return new T.QuaternionKeyframeTrack(nm,t,v);for(let i=0;i<v.length;i+=3){v[i]=v[0];v[i+2]=v[2]}return new T.VectorKeyframeTrack(nm,t,v)}));
 for(const k in CLIP2)if(CLIP2[k].every(c=>A[c[0]]))CLIP[k]=CLIP2[k];else if(!CLIP[k])CLIP[k]=CLIP[FB[k]]||CLIP.poke;leads();
 for(const q of D.anim.idle)if(FING.test(q.n)&&q.p==='rotation'){const o=objs[D.nodes.findIndex(n=>n.n===q.n)];if(o)o.quaternion.fromArray(dec(q.v,Float32Array),0)}
 HQ={rig,order:joints.map(j=>objs[j].name),inv:joints.map(j=>ibm.get(j)),g0,g1,gh,A,map,nrm,hair,skinAvg,shoeAvg,shirtAvg,shortsAvg,sockAvg,tri:[near.idx.length/3,far.idx.length/3,hairG.idx.length/3],hgt:1.785};
 // gangur, afslöppuð staða og hlaup smíðuð úr beinagrindinni (gait3d.js); ef það bregst notar leikurinn skokkið eins og áður
 if(G.R3gait)try{G.R3gait(T,HQ)}catch(e){console.warn('gait',e)}
});return hqLoading}
function shirtTex(k,num,gk){const c=canvas(256,256),g=c.getContext('2d'),base=gk?gk:k.main,trim=gk?'#111111':k.trim;g.fillStyle=base;g.fillRect(0,0,256,256);g.fillStyle=trim;
 if(!gk){if(k.pat==='stripes'||k.pat==='pinstripes')for(let i=0;i<8;i+=2)g.fillRect(i*32+16,0,k.pat==='pinstripes'?6:32,256);
  if(k.pat==='hoops')for(let i=0;i<6;i+=2)g.fillRect(0,i*42+21,256,21);if(k.pat==='halves')g.fillRect(128,0,128,256);
  if(k.pat==='sash'){g.beginPath();g.moveTo(0,30);g.lineTo(60,0);g.lineTo(256,190);g.lineTo(256,256);g.lineTo(200,256);g.lineTo(0,90);g.fill()}}
 g.fillRect(0,0,256,14);
 const sh=g.createLinearGradient(0,0,256,0);sh.addColorStop(0,'rgba(0,0,0,.22)');sh.addColorStop(.5,'rgba(255,255,255,.05)');sh.addColorStop(1,'rgba(0,0,0,.22)');g.fillStyle=sh;g.fillRect(0,0,256,256);
 const lum=parseInt(base.slice(1,3),16)*.3+parseInt(base.slice(3,5),16)*.59+parseInt(base.slice(5,7),16)*.11;
 g.fillStyle=lum>150?'#111111':'#ffffff';g.textAlign='center';g.textBaseline='middle';g.font='800 92px Helvetica,Arial';
 if(!gk&&k.pat&&k.pat!=='plain'){g.lineWidth=8;g.strokeStyle=lum>150?'#ffffff':'#111111';g.strokeText(num,192,140)}g.fillText(num,192,140);g.font='800 34px Helvetica,Arial';g.fillText(num,64,110);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
// ---- búningur: litir, mynstur, ermar, númer og skegg eru reiknuð í skyggingunni, svo allir leikmenn nota sömu áferð ----
const SKT=[0xffffff,0xf6e2d2,0xe2bd9c,0xb58466,0x8a6048,0x5f4232],HC=[0x1a1410,0x3b2616,0x6b4423,0xa8743a,0xd8b46a,0xe8d6a8,0x8f3b17,0x9a9a9a];
const BOOT=[0x15171a,0x15171a,0xf4f6f8,0xe8397a,0x25c3dc,0xf2c51d,0xf26a1b,0x7a45dd,0x22a354],PATS={stripes:1,pinstripes:2,hoops:3,halves:4,sash:5};
const col=c=>typeof c==='number'?new T.Color(c):new T.Color(c||'#ffffff');
const SPONS=['PYLSUVAGNINN','KLEINUR & KAKÓ','MÁVAVARNIR','SPARKVARPIÐ','HLIÐARLÍNAN','SIGGI SÓFI','REGNSTAKKAR'];
const numC={};
function numTex(num,name,ink,halo,sp){const key=[num,name,ink,halo,sp].join('|');if(numC[key])return numC[key];const c=canvas(256,384),x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';x.fillStyle=ink;x.strokeStyle=halo;x.lineJoin='round';
 const txt=(s,px,y,size,max,w)=>{x.font=`800 ${size}px BSD,"Barlow Condensed",Arial`;if(w){x.lineWidth=w;x.strokeText(s,px,y,max)}x.fillText(s,px,y,max)};
 if(name)txt(name.toUpperCase(),128,38,44,226,7);if(num!==''&&num!=null)txt(String(num),128,160,200,190,12);if(sp)txt(sp,128,322,42,236,5);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return numC[key]=t}
// merki félagsins á brjóstinu: SVG-teikningin úr merki.js sett á áferð (auð áferð þar til hún er tilbúin)
const bdgC={};function bdgTex(svg){const key=svg||'0';if(bdgC[key])return bdgC[key];const c=canvas(svg?96:2,svg?96:2),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(svg){const i=new Image();i.onload=()=>{c.getContext('2d').drawImage(i,0,0,96,96);t.needsUpdate=true};i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}return bdgC[key]=t}
const FRAG=`#include <map_fragment>
 {vec3 q=vKB,tx=diffuseColor.rgb,C;float ax=abs(q.x);
 if(uPant>.5&&vPt>.5&&vPt<1.5&&q.y<.84)discard; // síðar buxur (bench3d.js) taka við af stuttbuxunum
 if(vPt<.5){C=uShirt;float km=0.;
  float sx=ax>.2?q.y+.03:q.x;if(uPat==1)km=step(.5,fract(sx*8.6+.25));else if(uPat==2)km=step(.86,fract(sx*18.+.43));else if(uPat==3)km=step(.5,fract(q.y*8.));else if(uPat==4)km=step(0.,q.x);else if(uPat==5)km=1.-smoothstep(.035,.05,abs(q.y-1.2-1.25*q.x)/1.6);
  C=mix(C,uTrim,km*smoothstep(.05,.07,1.53-q.y));if(uSlv>.5)C=mix(C,uTrim,smoothstep(.192,.2,ax));
  C=mix(C,uTrim,max(smoothstep(1.482,1.487,q.y)*step(ax,.14),smoothstep(uSl-.03,uSl-.027,ax)));
  vec2 n=vec2(.5-q.x*uFlip/.35,(q.y-1.045)/.415);
  if(uPant<.5&&vKN.z<-.1&&n.x>0.&&n.x<1.&&n.y>0.&&n.y<1.&&ax<.18){vec4 N=texture2D(uNum,vec2(n.x,.3333+n.y*.6667));C=mix(C,N.rgb,N.a);}
  if(uPant>.5){n=vec2(.5+q.x*uFlip/.36,(q.y-.98)/.54);if(vKN.z>.02&&n.x>0.&&n.x<1.&&n.y>0.&&n.y<1.){vec4 N=texture2D(uNum,n);C=mix(C,N.rgb,N.a);}}
  n=vec2(.5+q.x*uFlip/.29,(q.y-1.2)/.145);if(uPant<.5&&vKN.z>.1&&n.x>0.&&n.x<1.&&n.y>0.&&n.y<1.){vec4 N=texture2D(uNum,vec2(n.x,n.y*.3333));C=mix(C,N.rgb,N.a);}
  n=vec2(.5+(q.x*uFlip-.083)/.066,(q.y-1.327)/.066);if(uPant<.5&&vKN.z>.1&&n.x>0.&&n.x<1.&&n.y>0.&&n.y<1.){vec4 N=texture2D(uBdg,n);C=mix(C,N.rgb,N.a);}
  C*=tx*uNorm.x;if(ax>uSl)C=uSkin*uArm*(.55+.45*dot(tx,vec3(.333))*uNorm.x);}
 else if(vPt<1.5){C=mix(uShorts,uTrim2,step(abs(q.z-.012),.017)*step(.13,ax)*step(.6,q.y))*tx*uNorm.y;}
 else if(vPt<2.5){C=mix(uSocks,uTrim2,smoothstep(.332,.336,q.y))*tx*uNorm.z;}
 else if(vPt<3.5&&uPant>.5&&q.y<.95){C=uShorts*(.6+.4*clamp(dot(tx,vec3(.333))*2.2,0.,1.4));}
 else if(vPt<3.5){float g=fract(sin(dot(floor(vMapUv*760.),vec2(12.9898,78.233)))*43758.5453);vec3 s=tx*uSkin;if(uHd.y<0.)s=mix(s,uSkin*uArm*(.96+.08*g),clamp(vZ.y*1.15,0.,1.));float z=clamp(vZ.x*uHd.x+vZ.y*max(uHd.y,0.),0.,1.);C=mix(s,uHair*(.65+.7*g),z);if(ax>uGl)C=uGlove;}
 else C=uBoot*(.45+.55*clamp(dot(tx,vec3(.333))*uNorm.w,0.,2.));
 diffuseColor.rgb=C;}`;
const UNI='uniform int uPat;uniform vec3 uShirt,uTrim,uTrim2,uShorts,uSocks,uSkin,uArm,uHair,uBoot,uGlove;uniform float uSl,uGl,uFlip,uPant,uFill;uniform vec2 uHd;uniform vec4 uNorm;uniform sampler2D uNum,uBdg;uniform float uSlv;varying vec3 vKB,vKN;varying float vPt;varying vec2 vZ;';
function plrMat(u,lod){const m=new T.MeshStandardMaterial({map:HQ.map,normalMap:lod?null:HQ.nrm,roughness:.78,metalness:0,side:T.DoubleSide,shadowSide:T.FrontSide});m.customProgramCacheKey=()=>'plr'+lod;
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aPart;attribute vec2 aZone;uniform float uVol;varying vec3 vKB,vKN;varying float vPt;varying vec2 vZ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvKB=position;vKN=normal;vPt=aPart;vZ=aZone;'+(lod?'transformed+=normal*aZone.y*uVol;':''));
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+UNI).replace('#include <map_fragment>',FRAG).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uFill;')};return m}
function hairMat(u){const m=new T.MeshStandardMaterial({map:HQ.hair,roughness:.55,alphaTest:.3,alphaToCoverage:true,side:T.DoubleSide});m.customProgramCacheKey=()=>'plrh';
 m.onBeforeCompile=sh=>{sh.uniforms.uHair=u.uHair;sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uHair;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=uHair*(.7+1.5*dot(diffuseColor.rgb,vec3(.3,.59,.11)));')};return m}
// ---- hreyfingar: [heiti, snertipunktur í sek, byrjun í sek, hraði, lok í sek] ----
// snertipunkturinn er þar sem fóturinn er lægstur og hraðastur (mælt á beinagrindinni), ekki þar sem hann er kominn hátt á loft
const CLIP={pass:[['kick2',.13,0,.8,.5],['kick3',.15,0,.85,.54]],strike:[['sprint',.413,.03,1.12,1.02]],pen:[['penalty',.73,0,1,1.45]],head:[['header',.98,.5,1.25,1.45]],bike:[['scissor',.78,.2,1.05,2.6]],
 dive:[['dive',.95,.42,1.05,3.2]],diveHi:[['dive2',.92,.4,1.05,3.1]],catch:[['catch',.72,.28,1.1,2]],high:[['throw',1.12,.62,1.35,1.36]],throw:[['throw',1.6,.72,1.15,2.05]],slide:[['tackle2',.32,0,1.05,1.72]],trip:[['trip',.1,0,1.1,1.44]],
 poke:[['kick2',.13,0,.9,.5],['kick3',.15,0,.9,.54]],block:[['tackle2',.3,0,1.1,1.72]],skill:[['receive2',.5,.1,1.25,1.2]],place:[['place',.95,.3,1.5,2.0]]};
// úr moves.js: taka eldri hreyfingar við ef þær vantar (FB)
const CLIP2={scoop:[['scoop',.74,.2,1.25,1.75]],high:[['leap',.82,.3,1.2,1.5]],tip:[['tip',.86,.32,1.15,2.7]],spread:[['spread1',.86,.36,1.25,2.45],['spread2',.98,.45,1.35,3.1]],gkthrow:[['gkthrow',1.5,.72,1.35,2.3]],gkroll:[['gkroll',1.32,.5,1.45,2.3]],dropkick:[['dropkick',2.2,1.1,1.35,3.1]],
 direct:[['direct',3,2.35,1.1,4]],slide:[['tackle2',.4,0,1.05,1.72]],block:[['tackle2',.3,0,1.1,1.72],['lunge',.58,.2,1.15,2.15]],getup:[['getup',0,0,1.2,1.6]],knee:[['knee2',.27,.02,1,.56],['knee1',.54,.2,1.1,.86]],chest:[['receive2',.46,.1,1.15,1.15]],trap:[['kick1',.2,.0,.7,.53]],jump:[['header',.98,.5,1.25,1.45]]};
const FB={scoop:'catch',tip:'high',spread:'dive',gkthrow:'throw',gkroll:'pass',dropkick:'strike',direct:'place',getup:'poke',knee:'poke',chest:'skill',trap:'pass',jump:'head'};
const LEAD={},leads=()=>{for(const k in CLIP){const c=CLIP[k][0];LEAD[k]=(c[1]-c[2])/c[3]}LEAD.dive=.52};leads();
// gangtegundir: [skreflengd á hring í metrum, fasahliðrun svo vinstri hæll lendi á sama tíma í öllum]; mælt á klippunum sjálfum
const GAIT={jog:[1.81,0],jogFL:[1.83,.46],strafeL:[1.72,.1],jogBL:[1.88,.1],jogback:[1.63,.07],jogBR:[1.61,.66],strafeR:[1.47,.55],jogFR:[1.94,.57],gkL:[1.07,.7],gkR:[1.05,.31],walk:[1.2,0],mark:[0,0],run:[2.56,0]};
const WARP=.283,WK=.35; // á spretti styttist snertingin við jörðu og flugið lengist: sami tímabjögun á skokk og hlaup svo þau blandist hrein
const RING=['jog','jogFL','strafeL','jogBL','jogback','jogBR','strafeR','jogFR'],R4=['jog','strafeL','jogback','strafeR'],RG=['jog','gkL','jogback','gkR'],W0={stand:0,idle:0,gkidle:0,walk:0,mark:0,run:0,gkL:0,gkR:0};for(const k of RING)W0[k]=0;
const LEFT=/^(pass|strike|pen|poke|trap|knee)$/;

function build(host,opt){
 const q0=G.R3.quality(),hq=q0!=='low',full=q0==='ultra'&&!!HQ,ultra=(full||q0==='mid')&&!!HQ,wx=opt.wx||{kind:'clear',night:false},night=!!wx.night,cold=(wx.temp??12)<4,snow=wx.kind==='snow';
 const R=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 R.setPixelRatio(1);let QS=hq?matchMedia('(pointer:coarse)').matches?cl((window.devicePixelRatio||1)*.85,1,2):1:.6;const QMAX=QS;R.shadowMap.enabled=hq;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=night?1.04:1;R.outputColorSpace=T.SRGBColorSpace;
 const el=R.domElement;el.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';host.prepend(el);
 const S=new T.Scene(),P=(x,y,h=0)=>new T.Vector3(x-PW/2,h,y-PH/2);
 // birta frá himninum (ljos3d.js): sama sólarátt og aðalljósið
 const gry=(wx.kind||'clear')!=='clear',ko=parseFloat(String(wx.kickoff||'15').replace(':','.')),lt=!night&&!gry&&ko>=17.4,wt=/rain|sleet/.test(wx.kind||''),LO={night,grey:gry,late:lt,snow,wet:wt,sun:night?[34,86,58]:lt?[-92,56,64]:[-66,66,58]};
 let post=null,ibl=null;if(full&&G.R3ibl){try{ibl=G.R3ibl(T,R,LO)}catch(e){console.warn('ibl',e)}try{post=opt.post===false?null:G.R3post(T,R,LO)}catch(e){console.warn('post',e)}}
 let vatn=null;const spray=ultra&&hq&&G.R3spray?G.R3spray(T,S,LO):null,SPR=[];
 const env=G.R3env(T,S,{...opt,env:ibl,post:!!post,hq,lite:!full,home:opt.home||[opt.homeCol||'#c8102e','#ffffff'],away:opt.away});
 // ---- leikmenn ----
 // raunverulegir leikmenn: hlutlaus húð og sama andlit, en almenn tilbrigði í hári, skeggi og skóm (ekki líking við neinn)
 const RHC=[0x2b1d13,0x17110d,0x3d2a1b,0x5b3f28,0x1f1712];
 function makeHQ(kit,num,gkCol,id,o={}){
  // raunverulegir leikmenn fá allir sama hlutlausa útlitið (enginn uppdiktaður húð- eða hárlitur, ekkert skegg); aðeins skáldaðir fá sitt eigið
  const lk=o.look,gk=!!gkCol,rl=!!o.real,skin=lk&&lk.skin||(rl?0xfff1e4:SKT[Math.floor(hh(id,1)*SKT.length)]),hc=lk&&lk.hc||(rl?RHC[Math.floor(hh(id,2)*RHC.length)]:HC[Math.floor(hh(id,2)*HC.length)]),buzz=lk&&lk.buzz!=null?lk.buzz:hh(id,3)<.35,br=hh(id,4),beard=lk&&lk.beard!=null?lk.beard:br<.2?.85:br<.5?.32:0,shirt=col(lk?lk.shirt:gk?gkCol:kit.main),trim=col(lk?lk.trim:gk?'#14171a':kit.trim),lum=lumOf(shirt),busy=!gk&&kit.pat&&kit.pat!=='plain'&&kit.pat!=='pinstripes';
  const ink=o.plain?'#ffffff':busy?(lum+lumOf(trim)>1.15?'#14171a':'#ffffff'):lum>.42?'#14171a':'#ffffff',halo=busy?(ink==='#ffffff'?'rgba(10,12,14,.85)':'rgba(255,255,255,.9)'):'rgba(0,0,0,0)';
  const shorts=col(lk?lk.pants:gk?gkCol:kit.shortsCol||kit.trim),socks=col(lk?lk.pants:gk?gkCol:kit.sockCol||kit.main);if(gk)shorts.multiplyScalar(.5);
  const V=c=>({value:c}),bright=c=>{const l=lumOf(c);return l<.004?c.clone().lerp(new T.Color(0x2a2d33),.6):c};
  const u={uPat:V(gk?0:PATS[kit.pat]||0),uShirt:V(bright(shirt)),uTrim:V(trim),uTrim2:V(lk?shorts:gk?trim:col(kit.main)),uPant:V(lk?1:0),uFill:V(lk?lk.fill||0:0),uShorts:V(bright(shorts)),uSocks:V(bright(socks)),uSkin:V(lk&&lk.skin?(c=>new T.Color(Math.min(1.7,c.r/HQ.skinAvg.r),Math.min(1.7,c.g/HQ.skinAvg.g),Math.min(1.7,c.b/HQ.skinAvg.b)))(col(skin)):col(skin)),uArm:V(HQ.skinAvg),uHair:V(col(hc)),uBoot:V(col(lk?lk.boot:BOOT[Math.floor(hh(id,8)*BOOT.length)])),uGlove:V(col(gk?0xf2f4f5:0x16181b)),
   uSl:V(lk?lk.sl:gk||hh(id,9)<(cold?.8:.12)?.9:.44),uGl:V(lk?9:gk||cold&&hh(id,10)<.45?.735:9),uFlip:V(1),uHd:V(new T.Vector2(beard,lk&&lk.bald?-1:buzz?.9:.96)),uVol:V(buzz?0:.016),uNorm:V(new T.Vector4(1/Math.max(.2,lumOf(HQ.shirtAvg)),1/Math.max(.2,lumOf(HQ.shortsAvg)),1/Math.max(.2,lumOf(HQ.sockAvg)),1/Math.max(.05,lumOf(HQ.shoeAvg)))),uNum:V(lk?lk.tex:numTex(num,o.name,ink,halo,o.sp)),uSlv:V(!gk&&!lk&&kit.slv?1:0),uBdg:V(bdgTex(!lk&&kit.bdg))};
  const g=new T.Group(),rig=HQ.rig.clone(true),by={};rig.traverse(b=>by[b.name]=b);const sk=new T.Skeleton(HQ.order.map(n=>by[n]),HQ.inv),sph=new T.Sphere(new T.Vector3(0,.9,0),1.7);
  const mk=(geo,mat)=>{const m=new T.SkinnedMesh(geo,mat);m.boundingSphere=sph;m.castShadow=hq;m.receiveShadow=hq;m.bind(sk,new T.Matrix4());rig.add(m);return m};
  const near=mk(HQ.g0,plrMat(u,0)),far=mk(HQ.g1,plrMat(u,1)),hair=buzz?null:mk(HQ.gh,hairMat(u));if(hair)hair.castShadow=false;near.visible=false;if(hair)hair.visible=false;
  rig.scale.setScalar((1.8+(hh(id,5)-.4)*.13)/HQ.hgt);g.add(rig);S.add(g);
  const mx=new T.AnimationMixer(rig),act={};for(const k of ['idle','gkidle','jog','jogback','strafeL','strafeR','gkL','gkR']){if(!HQ.A[k])continue;const a=act[k]=mx.clipAction(HQ.A[k]);a.play();a.timeScale=0;a.setEffectiveWeight(0);a.enabled=true}
  const B={};for(const n of ['LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftArm','RightArm','LeftForeArm','RightForeArm','Spine','Neck','Head','LeftHand','RightHand','LeftFoot','RightFoot','LeftToeBase','RightToeBase','Hips'])B[n]=Object.values(by).find(b=>b.isBone&&b.name.endsWith(n)&&(n!=='Spine'||/Spine$/.test(b.name)));
  return {g,rig,hq:true,gk,mx,act,B,u,near,far,hair,x:null,y:null,vx:0,vy:0,face:0,ph:hh(id,6),it:hh(id,6)*9,one:null,sh:hh(id,5)*.13+.95,sc:rig.scale.x,sf:.955+hh(id,12)*.09,lf:hh(id,11)<.22,lean:0,bank:0,arm:0,sad:0,id,raw:{}}}
 // ---- hvar er fóturinn í hverri hreyfingu þegar hann á að hitta boltann? Mælt einu sinni á beinagrindinni sjálfri (staða og hraði ristarinnar miðað við mjaðmir) ----
 const KICK=/^(pass|strike|pen|poke|slide|trap)$/,IN=.64;
 // hversu langt fyrir aftan miðju boltans á ristin að vera (eftir stefnu D) svo skórinn snerti hann án þess að fara inn í hann? h,e: hæll og tá miðað við ristina; y: hæð ristarinnar yfir miðju boltans
 function stand(hx,hy,hz,ex,ey,ez,dx,dz,y){let s=.16;const ax=ex-hx,ay=ey-hy,az=ez-hz,l=ax*ax+ay*ay+az*az||1;for(let i=0;i<5;i++){const px=dx*s-hx,py=-y-hy,pz=dz*s-hz,u=cl((px*ax+py*ay+pz*az)/l,0,1),g=Math.hypot(px-ax*u,py-ay*u,pz-az*u)-.158;s=cl(s-g,.05,.34)}return s}
 function probe(nm,tc,rate){const key=nm+'|'+tc,M=HQ.CP||(HQ.CP={});if(M[key])return M[key];let P=HQ.pr;
  if(!P){const r=HQ.rig.clone(true),b=[];r.traverse(o=>{if(o.isBone)b.push(o)});r.position.set(0,0,0);r.rotation.set(0,0,0);r.scale.setScalar(1);const f=n=>b.find(o=>o.name.endsWith(n));P=HQ.pr={r,mx:new T.AnimationMixer(r),F:['Right','Left'].map(n=>[n,f(n+'Foot'),f(n+'ToeBase')])}}
  P.mx.stopAllAction();const a=P.mx.clipAction(HQ.A[nm]);a.reset();a.play();a.setEffectiveWeight(1);
  const at=t=>{a.time=Math.max(0,Math.min(a.getClip().duration-.001,t));P.mx.update(0);P.r.updateMatrixWorld(true);return P.F.map(([n,f,b])=>{const A=new T.Vector3().setFromMatrixPosition(f.matrixWorld),B=new T.Vector3().setFromMatrixPosition(b.matrixWorld),u=B.clone().sub(A).normalize(),r=A.clone().lerp(B,IN);r.h=A.clone().addScaledVector(u,-.06).sub(r);r.e=B.clone().addScaledVector(u,.075).sub(r);return r})},e=.035,p0=at(tc-e),p1=at(tc),p2=at(tc+e),v=p1.map((_,i)=>p2[i].clone().sub(p0[i]).multiplyScalar(rate/(2*e)));
  a.stop();const i=/tackle|slide/.test(nm)?(p1[0].z>p1[1].z?0:1):v[0].length()*(p1[0].z>-.1?1:.4)>v[1].length()*(p1[1].z>-.1?1:.4)?0:1;return M[key]={n:P.F[i][0],h:p1[i].h,e:p1[i].e,x:p1[i].x,y:p1[i].y,z:p1[i].z,vx:v[i].x,vy:v[i].y,vz:v[i].z}}
 // skalli og bringa: hvar er ennið eða bringan þegar boltinn kemur?
 function probeUp(nm,tc,chest){const key=nm+'|'+tc+(chest?'c':'h'),M=HQ.CP||(HQ.CP={});if(M[key])return M[key];probe(nm,tc,1);const P=HQ.pr,a=P.mx.clipAction(HQ.A[nm]);P.mx.stopAllAction();a.reset();a.play();a.time=tc;P.mx.update(0);P.r.updateMatrixWorld(true);let H=null,N=null;P.r.traverse(o=>{if(o.isBone){if(o.name.endsWith('Head'))H=o;if(o.name.endsWith('Neck'))N=o}});const v=new T.Vector3().setFromMatrixPosition((chest?N:H).matrixWorld);a.stop();v.y+=chest?-.2:.09;return M[key]={up:1,x:v.x,y:v.y,z:v.z,r:chest?.235:.21,dy:chest?.02:.05}}
 const Q=new T.Quaternion(),Q2=new T.Quaternion(),E1=new T.Euler();let CAP=9,FAST=false; // CAP: mesta skrefatíðni á ramma; FAST: hraðspólun, þá eru fætur ekki festir
 // beinir handlegg í gefna stefnu (miðað við bol leikmannsins), óháð því hvernig beinin snúa í líkaninu
 const vA=new T.Vector3(),vB=new T.Vector3(),vD=new T.Vector3(),qA=new T.Quaternion(),qB=new T.Quaternion(),qC=new T.Quaternion();
 function aim(p,bone,tip,dir,w){bone.getWorldPosition(vA);tip.getWorldPosition(vB);vB.sub(vA).normalize();vD.set(dir[0]*p.g.scale.x,dir[1],dir[2]).normalize().applyQuaternion(p.g.quaternion);qA.setFromUnitVectors(vB,vD);bone.getWorldQuaternion(qB);bone.parent.getWorldQuaternion(qC).invert();qA.multiply(qB);qC.multiply(qA);bone.quaternion.slerp(qC,cl(w,0,1));bone.updateMatrixWorld(true)}
 function arm(p,d,up,fo,w){const n=d>0?'Left':'Right',A=p.B[n+'Arm'],F=p.B[n+'ForeArm'],H=p.B[n+'Hand'];aim(p,A,F,up,w);aim(p,F,H,fo,w)}
 function start(p,kind,late,o={}){const c=CLIP[kind],n=c[Math.floor(hh(p.id,Math.floor(o.k||0))*c.length)%c.length],nm=p.lf&&LEFT.test(kind)&&HQ.A[n[0]+'_m']?n[0]+'_m':n[0],a=p.act[nm]||(p.act[nm]=p.mx.clipAction(HQ.A[nm]));if(p.prev&&p.prev.a!==a)p.prev.a.stop();p.prev=null;if(p.one&&p.one.a!==a&&p.one.w>.05)p.prev={a:p.one.a,f:1,w:p.one.w};else if(p.one)p.one.a.setEffectiveWeight(0);
  a.reset();a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;a.timeScale=0;a.play();p.one={a,kind,t:n[1]+late*n[3],tc:n[1],rate:n[3],end:n[4],w:p.one?p.one.w*(p.prev?1:.8):0,o,pin:o.pin,pv:o.pin?[0,0]:null,mir:o.mir?-1:1};p.one.t=Math.max(0,n[2]-.05,p.one.t);if(KICK.test(kind)&&!o.mir&&HQ.A[nm]&&n[0]!=='slide1')p.one.cp=probe(nm,n[1],n[3]);else if((kind==='head'||kind==='chest')&&o.at&&o.bz&&HQ.A[nm])p.one.up=probeUp(nm,n[1],kind==='chest');p.g.scale.x=p.one.mir;p.u.uFlip.value=p.one.mir}
 // skipt um hreyfingu í miðjum ramma: staðan stendur og ný hreyfing tekur við í næsta ramma
 const animate2=()=>{};
 // ---- fætur festir við grasið: fóturinn sem stendur í jörðinni situr kyrr þótt líkaminn snúist, taki á rás eða hægi á sér ----
 const fH=new T.Vector3(),fK=new T.Vector3(),fA=new T.Vector3(),fT=new T.Vector3(),fN=new T.Vector3(),fP=new T.Vector3(),fD=new T.Vector3(),fS=new T.Vector3(),fB=new T.Vector3(),fV=new T.Vector3(),fV2=new T.Vector3(),qP=new T.Quaternion(),qU=new T.Quaternion(),qK=new T.Quaternion(),r1=new T.Quaternion(),r2=new T.Quaternion(),qT=new T.Quaternion();
 function footLock(p,dt,on){const fl=p.fl||(p.fl=[{w:0,x:0,z:0,on:0,hop:0},{w:0,x:0,z:0,on:0,hop:0}]),sc=p.sc||1;
  for(let i=0;i<2;i++){const s=fl[i],n=i?'Right':'Left',U=p.B[n+'UpLeg'],K=p.B[n+'Leg'],F=p.B[n+'Foot'],B=p.B[n+'ToeBase'];if(!on&&s.w<=0){s.on=0;s.pv=0;continue}
   B.updateWorldMatrix(true,false);fA.setFromMatrixPosition(F.matrixWorld);fH.setFromMatrixPosition(U.matrixWorld);fK.setFromMatrixPosition(K.matrixWorld);fB.setFromMatrixPosition(B.matrixWorld);
   // fóturinn stendur í grasinu á meðan hællinn eða táberginn er niðri; táberginn er festur, svo ristin veltur rétt yfir hann þegar hællinn lyftist
   const low=fB.y<(s.on?.076:.06)*sc||fA.y<(s.on?.15:.136)*sc,l1=fK.distanceTo(fH),l2=fA.distanceTo(fK),mx=(l1+l2)*.997,ot=fl[1-i];
   // fóturinn telst aðeins standa ef hann dregst aftur úr líkamanum (fótur í lágri sveiflu fram á við er ekki festur)
   const sb=Math.hypot(p.vx,p.vy),va=!s.pv?99:sb>.3?((fB.x-s.px)*p.vx+(fB.z-s.pz)*p.vy)/(sb*Math.max(dt,1e-3)):Math.hypot(fB.x-s.px,fB.z-s.pz)/Math.max(dt,1e-3);s.px=fB.x;s.pz=fB.z;s.pv=1;
   const dx=s.x-fB.x,dz=s.z-fB.z,er=Math.hypot(dx,dz);
   if(s.on){if(!on||!low||sb>.3&&va>.6+sb*.6){s.on=0;s.hop=0;s.T=cl(.07+er*.5,.08,.3)}
    // of langt frá því sem hreyfingin ætlar fætinum, eða fóturinn nær ekki: stigið er í fótinn upp á nýtt (hinn stendur á meðan)
    else{const rc=Math.hypot(fA.x+dx-fH.x,fA.y-fH.y,fA.z+dz-fH.z),yw=Math.abs(wrap(p.face-s.f));if(rc>mx*1.02||er>.46*sc||yw>1.7||((rc>mx||er>.27*sc||yw>1)&&ot.on&&ot.w>.98)){s.on=0;s.hop=(p.sv||0)<1.3||yw>1?1:0;s.T=cl(.1+er*.55,.12,.34)}}}
   else if(on&&low&&s.w<.06&&va<.5+sb*.5){s.on=1;s.x=fB.x;s.z=fB.z;s.f=p.face;s.w=1;s.hop=0}
   if(!s.on){s.w-=dt/(s.T||.1);if(s.w<=0){s.w=0;continue}}
   const e=s.w*s.w*(3-2*s.w);fT.set(fA.x+(s.x-fB.x)*e,fA.y+(s.hop?.05*sc*4*s.w*(1-s.w):0),fA.z+(s.z-fB.z)*e);
   // mjúk mörk á því sem festingin teygir fótinn umfram hreyfinguna sjálfa: hnéð réttist mjúklega í stað þess að smella beint
   fD.subVectors(fT,fH);let d=fD.length();const lim=Math.max(mx*.955,Math.min(mx,fA.distanceTo(fH)));if(d>lim){const r=mx-lim,q=r>1e-4?mx-r*Math.exp(-(d-lim)/r):mx;fD.multiplyScalar(q/d);d=q}if(d<.05)continue;
   const a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a));fN.copy(fD).multiplyScalar(1/d);fP.subVectors(fK,fH);fP.x+=Math.sin(p.face)*.3;fP.z+=Math.cos(p.face)*.3;fP.addScaledVector(fN,-fP.dot(fN));if(fP.lengthSq()<1e-6)fP.set(Math.sin(p.face),0,Math.cos(p.face));fP.normalize();
   fS.copy(fH).addScaledVector(fN,a).addScaledVector(fP,h); // nýtt hné, í sama beygjufleti og áður
   U.parent.matrixWorld.decompose(fV,qP,fV2);qU.copy(qP).multiply(U.quaternion);qK.copy(qU).multiply(K.quaternion);
   r1.setFromUnitVectors(fV.subVectors(fK,fH).normalize(),fV2.subVectors(fS,fH).normalize());
   fV.subVectors(fA,fK).applyQuaternion(r1).normalize();r2.setFromUnitVectors(fV,fV2.copy(fH).add(fD).sub(fS).normalize());
   // læri, leggur og loks ristin, sem heldur sinni stefnu svo ilin liggi áfram flöt
   U.quaternion.copy(qT.copy(qP).invert().multiply(r1).multiply(qU));r2.multiply(r1);K.quaternion.copy(qT.copy(r1).multiply(qU).invert().multiply(r2).multiply(qK));
   F.quaternion.premultiply(qT.copy(qK).invert().multiply(r2.invert()).multiply(qK))}}
 // ---- brellur: fæturnir stíga eftir handriti (brellur3d.js) og sá sem stendur er fastur við grasið ----
 const gT=new T.Vector3();
 function legTo(p,n,to,w,pt){const U=p.B[n+'UpLeg'],K=p.B[n+'Leg'],F=p.B[n+'Foot'];U.updateWorldMatrix(true,true);fH.setFromMatrixPosition(U.matrixWorld);fK.setFromMatrixPosition(K.matrixWorld);fA.setFromMatrixPosition(F.matrixWorld);
  const l1=fK.distanceTo(fH),l2=fA.distanceTo(fK),mx=(l1+l2)*.995;fT.copy(fA).lerp(to,w);fD.subVectors(fT,fH);let d=fD.length();if(d<.05)return;if(d>mx){fD.multiplyScalar(mx/d);d=mx}
  const a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a)),f=p.g.rotation.y;fN.copy(fD).multiplyScalar(1/d);fP.set(Math.sin(f),.15,Math.cos(f));fP.addScaledVector(fN,-fP.dot(fN)).normalize();fS.copy(fH).addScaledVector(fN,a).addScaledVector(fP,h);
  U.parent.matrixWorld.decompose(fV,qP,fV2);qU.copy(qP).multiply(U.quaternion);qK.copy(qU).multiply(K.quaternion);F.getWorldQuaternion(qB);
  r1.setFromUnitVectors(fV.subVectors(fK,fH).normalize(),fV2.subVectors(fS,fH).normalize());fV.subVectors(fA,fK).applyQuaternion(r1).normalize();r2.setFromUnitVectors(fV,fV2.copy(fH).add(fD).sub(fS).normalize());
  U.quaternion.copy(qT.copy(qP).invert().multiply(r1).multiply(qU));r2.multiply(r1);K.quaternion.copy(qT.copy(r1).multiply(qU).invert().multiply(r2).multiply(qK));
  if(pt)qB.premultiply(qA.setFromAxisAngle(fV.set(Math.cos(f),0,-Math.sin(f)),pt*w));F.quaternion.copy(qT.copy(r2).multiply(qK).invert().multiply(qB))}
 function trickPose(p,x,y,t){const R3=G.TR3,{S,D,w,s,h}=t,sh=Math.sin(h),ch=Math.cos(h),tt=t.t,b=i=>R3.at(D.b,tt,i)*w,sc=p.sc||1,key=t.key;
  if(p.tk!==key||tt<(p.tt??-9)-.3){p.tk=key;p.tp=[null,null]}p.tt=tt;
  const dx=b(1)*s,wx=(a,z)=>x+ch*a*s+sh*z,wy=(a,z)=>y-sh*a*s+ch*z;
  p.g.position.x+=ch*dx;p.g.position.z-=sh*dx;p.g.position.y-=b(2)*sc;const yaw=S.snu&&D===S?R3.at(S.snu,tt,1)*s:0;p.g.rotation.set(0,p.face+yaw,p.g.rotation.z-b(3)*s*.8);
  p.B.Spine.quaternion.multiply(Q.setFromEuler(E1.set(b(5)*.8,b(4)*s*.55,-b(3)*s*.35)));p.B.Neck.quaternion.multiply(Q.setFromEuler(E1.set(-b(5)*.3+(t.up||0)*w,-b(4)*s*.3,0)));p.g.updateMatrixWorld(true);
  for(const e of [1,-1]){const g=Math.sin(tt*9+e)*.08;arm(p,e,[e*(.86+b(3)*s*e*.3),-.52+b(3)*s*e*.35+g,-.06],[e*(.72+g),-.38+b(3)*s*e*.3,.42],w*.92)}
  ['R','L'].forEach((k,j)=>{const K=D[k],n=(k==='R')===(s>0)?'Right':'Left',st=p.tp[j]||(p.tp[j]={g:-1,x:0,z:0,rx:0,rz:0,t0:0,t1:1});let i=0;while(i<K.length-1&&K[i+1][0]<=tt)i++;const hold=K[i][4]&&(i===K.length-1||K[i+1][4]);
   const lx=R3.at(K,tt,1),ly=Math.max(0,R3.at(K,tt,2)),lz=R3.at(K,tt,3),X=wx(lx,lz),Y=wy(lx,lz);let ax,ay;
   if(hold){if(st.g!==i){const f=st.g<0?0:1-R3.sm((tt-st.t0)/Math.max(.05,st.t1-st.t0));st.x=X+st.rx*f;st.z=Y+st.rz*f;st.g=i}ax=st.x;ay=st.z}
   else{if(st.g>=0){st.rx=st.x-X;st.rz=st.z-Y;st.t0=tt;let q=i+1;while(q<K.length-1&&!K[q][4])q++;st.t1=K[q][0];st.g=-1}const f=1-R3.sm((tt-st.t0)/Math.max(.05,st.t1-st.t0));ax=X+st.rx*f;ay=Y+st.rz*f}
   gT.set(ax-PW/2,(.098+ly)*sc,ay-PH/2);legTo(p,n,gT,w,ly>.22&&lz<.15?Math.min(1.1,ly*1.6):ly>.04&&ly<.15?.25:0)})}
 function animate(p,x,y,dt,o){ // dt = leiktími (hægist í endursýningu); o: {ball,face,cel,sad,snap}
  if(p.x==null||o.snap){p.x=x;p.y=y;p.vx=p.vy=0;p.off=null;if(p.prev){p.prev.a.stop();p.prev=null}if(p.one){p.one.a.setEffectiveWeight(0);p.one=null;p.g.scale.x=1;p.u&&(p.u.uFlip.value=1)}p.face=o.face??(o.ball?Math.atan2(o.ball.x-x,o.ball.y-y):0);p.arm=0;p.sad=0;p.fw=0;p.tg=null;p.rdy=null;p.psp=null;p.trn=0;p.sv=0;if(p.fl)for(const f of p.fl)f.on=f.w=f.pv=0}
  const d=Math.max(dt,1e-3),kv=1-Math.exp(-d/.11);
  // sá sem rennir sér eða dettur liggur kyrr á sínum stað og hleypur svo á eftir leiknum, í stað þess að renna til liggjandi
  if(p.hq){const n=p.one,pin=n&&!n.out&&/^(trip|getup|slide|block)$/.test(n.kind);
   if(pin){if(!n.pin){const v=Math.min(6,Math.hypot(p.vx,p.vy)),k=n.kind==='slide'?.95:.7;n.pin=[p.x,p.y];n.pv=v>.4?[p.vx/Math.hypot(p.vx,p.vy)*v*k,p.vy/Math.hypot(p.vx,p.vy)*v*k]:[0,0];
     // rennitækling: rennslið er reiknað þannig að fóturinn komi að boltanum á réttu augnabliki
     const T=(n.tc-n.t)/n.rate,A=n.o.at;if(n.kind==='slide'&&A&&!n.o.foul&&T>.06){const dx=A[0]-p.x,dy=A[1]-p.y,l=Math.hypot(dx,dy)||1,q=(l-.92)/l/(.36*(1-Math.exp(-T/.36)));if(l<4.5){let ux=dx*q,uy=dy*q;const m=Math.hypot(ux,uy);if(m>9.5){ux*=9.5/m;uy*=9.5/m}n.pv=[ux,uy]}}}
    n.pin[0]+=n.pv[0]*dt;n.pin[1]+=n.pv[1]*dt;const e=Math.exp(-dt/.36);n.pv[0]*=e;n.pv[1]*=e;p.off=[n.pin[0]-x,n.pin[1]-y];if(Math.hypot(...p.off)>13)p.off=null}
   else if(p.off){const l=Math.hypot(...p.off),v=Math.max(o.own?7:1.6,Math.min(o.own?14:5.5,l*(o.own?4:1.5)))*dt;if(l<=v+.02)p.off=null;else{p.off[0]*=1-v/l;p.off[1]*=1-v/l}}
   if(p.off){x+=p.off[0];y+=p.off[1]}}if(dt>1e-4){const ix=(x-p.x)/d,iy=(y-p.y)/d,ki=1-Math.exp(-d/.035);p.vx+=(ix-p.vx)*kv;p.vy+=(iy-p.vy)*kv;p.sv=(p.sv||0)+(Math.min(12,Math.hypot(ix,iy))-(p.sv||0))*ki}p.x=x;p.y=y;
  if(!p.hq)return lowAnimate(p,x,y,dt,o);
  let sp=Math.hypot(p.vx,p.vy);if(sp>12){p.vx*=12/sp;p.vy*=12/sp;sp=12}
  const one=p.one,bA=o.ball?Math.atan2(o.ball.x-x,o.ball.y-y):p.face,mA=sp>.25?Math.atan2(p.vx,p.vy):bA,rel=Math.abs(wrap(mA-bA)),bd=o.ball?Math.hypot(o.ball.x-x,o.ball.y-y):99;
  // viðbragðsstaða nálægt boltanum; annars stendur leikmaðurinn afslappaður og gengur eins og maður
  const rT=o.calm||o.sad||o.cel?0:p.gk||o.guard||o.own||o.ctl||(o.ball&&o.ball.mode!=='dead'&&o.ball.mode!=='held'&&bd<(p.rdy>.5?13:10.5))?1:0;p.rdy=p.rdy==null?rT:p.rdy+(rT-p.rdy)*Math.min(1,d*(rT?3.4:1.25));const rdy=p.rdy,calm=1-rdy;
  let want,tg=0;if(o.face!=null)want=o.face;else if(p.gk&&!o.cel)want=bA;
  // kyrr: snýr sér að boltanum þegar hann er kominn vel til hliðar, höfuðið fylgir honum annars
  else if(sp<.38+.32*rdy){if(o.sad)want=p.face;else{tg=1;if(p.tg==null)p.tg=p.face;if(Math.abs(wrap(bA-p.tg))>(rdy>.5?.3:.8))p.tg=bA;want=p.tg}}
  else want=sp<3.4&&(rel>1.15||o.guard)&&!o.cel&&!o.own&&(rdy>.5||o.guard||o.watch)?bA:mA;
  if(!tg)p.tg=null;if(one&&one.o.ang!=null&&one.t<one.tc+.15)want=one.o.ang;
  // snúningur: takmarkaður hraði og mjúk byrjun í stað þess að smella í nýja stefnu
  {const er=wrap(want-p.face);if(one&&one.o.ang!=null){p.face+=cl(er*(1-Math.exp(-d*14)),-12.5*d,12.5*d);p.fw=0}else{const wm=sp<1?7.5:Math.max(4.6,9.6-sp*.6),wt=cl(er*(sp<1?6.5:9),-wm,wm);p.fw=(p.fw||0)+(wt-(p.fw||0))*(1-Math.exp(-d*16));p.face+=p.fw*d}}
  const lie=one&&/dive|slide|trip|bike|block|getup|spread|tip/.test(one.kind);if(lie)p.face=one.f0??(one.f0=one.o.lat!=null?one.o.gf:one.o.ang??p.face);
  // hreyfing: vægi klippa eftir stefnu (átta áttir) og hraða (ganga, skokk, hlaup); skrefin passa við vegalengdina svo fæturnir renni ekki
  const fs=Math.sin(p.face),fc=Math.cos(p.face),vf=p.vx*fs+p.vy*fc,vs=p.vx*fc-p.vy*fs,W={...W0};p.gd=(p.gd||0)+((o.guard?1:0)-(p.gd||0))*Math.min(1,d*5);
  const gs=p.gk&&!o.cel&&HQ.A.gkL&&sp<4.2;let Lw=0;
  p.wp=0;if(sp>.03){const da=Math.atan2(vs,vf),f0=cl(1-Math.abs(da)/.9,0,1),fw=HQ.A.walk?f0*f0*(3-2*f0):0,mvj=cl(sp/1.7,0,1),tj=cl((sp-1.3)/1,0,1),tr=HQ.A.run?cl((sp-3)/3.4,0,1):0,cf=p.gk?0:fw*calm,jf=cf*tj+(fw-cf)*mvj;
   W.walk=cf*Math.pow(cl(sp/1.3,0,1),.7)*(1-tj);W.jog=jf*(1-tr);W.run=jf*tr;p.wp=jf*tr;
   const gen=(1-fw)*mvj;if(gen>.001){const R=gs?RG:HQ.A.jogFL?RING:R4,n=R.length,a=((da/(2*Math.PI)*n)%n+n)%n,i=Math.floor(a)%n,t=a-Math.floor(a);W[R[i]]+=gen*(1-t);W[R[(i+1)%n]]+=gen*t}
   Lw=W.walk+W.jog+W.run+gen}
  // snúið á staðnum: stigið í fæturna í stað þess að renna í hring
  {const tT=sp<.5&&!one&&!o.cel&&!p.gk&&HQ.A.mark?cl((Math.abs(p.fw||0)-.5)/2.2,0,1):0;p.trn=(p.trn||0)+(tT-(p.trn||0))*Math.min(1,d*(tT>(p.trn||0)?12:5));W.mark=(1-Lw)*p.trn;const id=1-Lw-W.mark;
   if(p.gk&&!o.cel)W.gkidle=id;else{W.gkidle=id*p.gd;const r=id*(1-p.gd);if(HQ.A.stand){W.idle=r*rdy*.62;W.stand=r*(calm+rdy*.38)}else W.idle=r}}
  if(o.trk){const w=o.trk.w;for(const k in W)W[k]*=1-w;W.idle+=w}
  let S=0;for(const k in GAIT)if(W[k])S+=W[k]*GAIT[k][0];S*=(p.sc||1)*(p.sf||1)*(1+WK*p.wp);let cad=sp>.1&&S>.03?cl((p.sv??sp)/S,.55,2.6):0;if(p.trn>.05)cad=Math.max(cad,1+.5*p.trn);
  p.ph=(p.ph+Math.min(dt*cad,CAP))%1;p.it+=dt;
  let ow=0;if(one){one.t+=dt*one.rate;const inn=one.kind==='throw'||one.kind==='place'?.16:.09,held=one.kind==='trip'?(one.o.long?3.4:.55+hh(p.id,Math.floor(one.o.k||0)+5)*.8):0;if(one.t>(one.o.end||one.end)+held*one.rate){if(one.kind==='trip'&&HQ.A.getup&&!one.next){one.next=1;start(p,'getup',0,{pin:one.pin,f0:one.f0,k:one.o.k});return animate2(p,x,y,dt,o)}one.out=1}one.w=cl(one.w+(one.out?-dt/.28:dt/inn),0,1);ow=one.w*one.w*(3-2*one.w);one.a.time=Math.min(one.t,one.a.getClip().duration-.01);if(p.prev){p.prev.f-=dt/.22;if(p.prev.f<=0){p.prev.a.stop();p.prev=null}}const pf=p.prev?p.prev.f*p.prev.f*(3-2*p.prev.f):0;if(p.prev)p.prev.a.setEffectiveWeight(ow*pf);one.a.setEffectiveWeight(ow*(1-pf));if(one.out&&one.w<=0){one.a.stop();p.one=null;p.g.scale.x=1;p.u.uFlip.value=1}}
  // fögnuður: dans þegar markaskorarinn er kominn á sinn stað
  if(o.cel===3&&!p.cel){const L=['cel_cancan','cel_silly2','cel_twist','cel_hokey','cel_backflip'],n=L[Math.floor(hh(p.id,o.ck||3)*L.length)];p.cel={a:p.act[n]||(p.act[n]=p.mx.clipAction(HQ.A[n])),w:0,once:/flip/.test(n)};p.cel.a.reset();p.cel.a.setLoop(p.cel.once?T.LoopOnce:T.LoopRepeat,Infinity);p.cel.a.clampWhenFinished=true;p.cel.a.play()}
  if(p.cel){p.cel.w=cl(p.cel.w+(o.cel===3?dt/.3:-dt/.2),0,1);if(!p.cel.w){p.cel.a.stop();p.cel=null}}
  const cw=p.cel?p.cel.w:0,bw=(1-ow)*(1-cw);if(p.cel)p.cel.a.setEffectiveWeight(cw*(1-ow));
  const wq=p.wp?WARP*p.wp*.125*Math.asin(.92*Math.sin(4*Math.PI*(p.ph-.4)))/1.168:0;for(const k in W){const w=W[k];let a=p.act[k];if(!a){if(!(w>0)||!HQ.A[k])continue;a=p.act[k]=p.mx.clipAction(HQ.A[k]);a.play();a.timeScale=0}const c=a.getClip().duration,gt=GAIT[k];a.time=gt?((p.ph+gt[1]+wq+1)%1)*c:p.it%c;a.setEffectiveWeight(w*bw)}
  // hreyfingin skrifar beinin aðeins þegar eitthvað breytist, svo grunnstaðan er geymd og endurheimt áður en bætt er ofan á
  for(const n in p.B){const b=p.B[n],r=p.raw[n];if(r)b.quaternion.copy(r)}p.mx.update(p.cel?dt:0);for(const n in p.B)(p.raw[n]||(p.raw[n]=new T.Quaternion())).copy(p.B[n].quaternion);
  // hröðun: búkurinn hallast fram þegar tekið er á rás og réttist upp þegar bremsað er
  {const a=p.psp==null?0:(sp-p.psp)/d;p.psp=sp;p.acc=(p.acc||0)+(cl(a,-9,9)-(p.acc||0))*(1-Math.exp(-d/.2));p.lean+=(cl(p.acc*.034,-.22,.2)*cl(sp/2,0,1)-p.lean)*Math.min(1,d*6)}p.sad+=((o.sad?1:0)-p.sad)*Math.min(1,d*3);
  const bend=(p.lean+p.sad*.2)*bw;if(bend>.004)p.B.Spine.quaternion.multiply(Q.setFromEuler(E1.set(bend,0,0)));if(p.sad>.02)p.B.Neck.quaternion.multiply(Q.setFromEuler(E1.set(p.sad*.45,0,0)));
  // höfuð og herðar fylgja boltanum, og augun fara niður þegar hann er við fæturna
  else if(o.ball&&!lie){
   // sá sem er með boltann lítur upp á milli snertinga og skimar eftir samherja
   const upp=o.own&&!o.ctl?sm3(Math.sin(p.it*1.9+p.id*1.7)*1.6+.35):0,h=(cl(wrap(bA-p.face),-1.3,1.3)*(1-upp)+upp*.75*Math.sin(p.it*.83+p.id))*bw;p.hd=(p.hd||0)+(h-(p.hd||0))*Math.min(1,d*6);const dn=(o.ball.z>1.2?0:cl(.34-bd*.045,0,.3))*bw*(1-upp);p.hp=(p.hp||0)+(dn-(p.hp||0))*Math.min(1,d*5);
   p.B.Spine.quaternion.multiply(Q.setFromEuler(E1.set(0,p.hd*.2,0)));p.B.Neck.quaternion.multiply(Q.setFromEuler(E1.set(p.hp*.5,p.hd*.38,0)));if(p.B.Head)p.B.Head.quaternion.multiply(Q.setFromEuler(E1.set(p.hp*.5,p.hd*.36,0)))}
  // hendur á lofti (samherjar fagna) eða hendur á höfði (dauðafæri fór forgörðum)
  const kn=p.kn=(p.kn||0)+((o.cel===5?1:0)-(p.kn||0))*Math.min(1,d*(o.cel===5?7:4)),hg=p.hg=(p.hg||0)+((o.cel===4?1:0)-(p.hg||0))*Math.min(1,d*5);
  const kl=p.kl=(p.kl||0)+((o.cel===6?1:0)-(p.kl||0))*Math.min(1,d*5),up=o.cel===1?1:0;p.arm+=(up-p.arm)*Math.min(1,d*5);p.wing=(p.wing||0)+((o.cel===2&&sp>2?1:0)-(p.wing||0))*Math.min(1,d*4);p.oh=(p.oh||0)+((o.oh?1:0)-(p.oh||0))*Math.min(1,d*4.5);
  p.cy=(p.cy||0)+((o.carry?1:0)-(p.cy||0))*Math.min(1,d*7);{const t=W.stand>.82&&!p.gk&&!o.calm&&!o.cel&&!o.oh&&!one&&hh(p.id,Math.floor(p.it/11)+40)<.3?1:0;p.hip=(p.hip||0)+(t-(p.hip||0))*Math.min(1,d*(t?2.2:5))}const ct=p.ct=(p.ct||0)+((o.ctl&&sp<1.5&&!one?1:0)-(p.ct||0))*Math.min(1,d*(o.ctl?4:7));
  // skap: lófar út, bent, ýtt, hopað, haldið aftur af, veifað burt, höfði skýlt, flautað (hiti.js)
  if(o.skap||p.sko){const w=p.skw||(p.skw=[0,0,0,0,0,0,0,0,0]);let mx=0;for(let i=1;i<9;i++){const t=o.skap===i?1:0;w[i]+=(t-w[i])*Math.min(1,d*(t?(i===3?13:7.5):6));if(w[i]>mx)mx=w[i]}p.sko=mx>.02;
   if(p.sko&&bw>.05){p.g.rotation.set(0,p.face,0);p.g.updateMatrixWorld(true);const it=p.it,z=p.id%7,W2=i=>w[i]*bw,ld=p.lf?1:-1,sp1=(w[3]*.3+w[7]*.42+w[2]*.1-w[4]*.3-w[1]*.04)*bw;if(Math.abs(sp1)>.005){p.B.Spine.quaternion.multiply(Q.setFromEuler(E1.set(sp1,0,0)));p.g.updateMatrixWorld(true)}
    if(w[1]>.02){const q=Math.sin(it*3.1+z)*.16;for(const e of [1,-1])arm(p,e,[e*.55,-.62+q,.42],[e*.72,.12+q*1.6,.62],W2(1))}
    if(w[2]>.02){const q=Math.sin(it*7+z)*.1;arm(p,ld,[ld*.2,-.12+q,.95],[-ld*.06,.05+q*1.8,1],W2(2));arm(p,-ld,[-ld*.5,-.8,-.1],[-ld*.35,-.5,.62],W2(2)*.8)}
    if(w[3]>.02)for(const e of [1,-1])arm(p,e,[e*.24,-.2,.95],[-e*.05,.06,1],W2(3));
    if(w[4]>.02)for(const e of [1,-1])arm(p,e,[e*.84,-.12,.42],[e*.5,.42,.62],W2(4));
    if(w[5]>.02){const q=Math.sin(it*2.2+z)*.12;for(const e of [1,-1])arm(p,e,[e*.86,-.22+q*e,.42],[e*.34,-.02,.95],W2(5))}
    if(w[6]>.02){const q=Math.sin(it*6.4+z);arm(p,ld,[ld*.42,-.3,.78],[ld*(.25+q*.62),.42,.7],W2(6))}
    if(w[7]>.02)for(const e of [1,-1])arm(p,e,[e*.66,.42,.5],[-e*.78,.62,.05],W2(7));
    if(w[8]>.02){arm(p,-1,[-.42,-.42,.62],[.5,.9,.1],W2(8));arm(p,1,[.86,.2+.1*Math.sin(it*4),.3],[.5,.8,.3],W2(8)*.9)}}}
  if((p.arm>.02||p.oh>.02||p.wing>.02||p.cy>.02||kn>.02||hg>.02||kl>.02||ct>.02||p.hip>.02)&&bw>.05){p.g.rotation.set(0,p.face,0);p.g.updateMatrixWorld(true);
   if(p.hip>.02){const w=p.hip*p.hip*(3-2*p.hip)*bw;for(const e of [1,-1])arm(p,e,[e*.62,-.78,-.16],[-e*.62,-.42,.5],w)}
   // boltanum skýlt: hnén bogin, fóturinn yfir boltanum og þunginn færist á milli fóta
   if(ct>.02){const w=ct*bw,s=Math.sin(p.it*2.6+p.id),ld=s>0?1:-1,f=Math.abs(s);for(const e of [1,-1]){const n=e>0?'Left':'Right',r=e===ld?f:0;aim(p,p.B[n+'UpLeg'],p.B[n+'Leg'],[e*.26,-1,.3+r*.22],w);aim(p,p.B[n+'Leg'],p.B[n+'Foot'],[e*.05,-1,-.34+r*.4],w);arm(p,e,[e*.52,-.84,.04],[e*.34,-.62,.5],w*.85)}
    p.B.Spine.quaternion.multiply(Q.setFromEuler(E1.set(.22*w,0,0)))}
   if(kn>.02){const w=kn*bw;for(const e of [1,-1]){const n=e>0?'Left':'Right';aim(p,p.B[n+'UpLeg'],p.B[n+'Leg'],[e*.2,-1,.34],w);aim(p,p.B[n+'Leg'],p.B[n+'Foot'],[e*.1,-.1,-1],w);arm(p,e,[e*.95,.42+.1*Math.sin(p.it*5),-.12],[e*.8,.62,.1],w)}}
   if(kl>.02){const q=Math.sin(p.it*15+p.id)*.5+.5;for(const e of [1,-1])arm(p,e,[e*.3,-.25,.85],[-e*(.25+q*.4),.62,.62],kl*bw)}
   if(hg>.02)for(const e of [1,-1])arm(p,e,[e*.92,.22,.36],[e*.62,.05,.72],hg*bw);
   if(p.arm>.02){const s=Math.sin(p.it*8+p.id)*.22;for(const d of [1,-1])arm(p,d,[d*(.42+s*d*.5),1,.18],[d*(.2+s*d),1,.1],p.arm*bw)}
   if(p.wing>.02)for(const d of [1,-1])arm(p,d,[d,.12+.1*Math.sin(p.it*3),-.1],[d,.2,.12],p.wing*bw);
   if(p.cy>.02)for(const d of [1,-1])arm(p,d,[d*.2,-.8,.38],[-d*.34,.3,.9],p.cy*bw);
   if(p.oh>.02)for(const d of [1,-1])arm(p,d,[d*.86,.34,.32],[-d*.84,.5,-.16],p.oh*bw)}
  // staða: tæklingar og stökk færa líkamann; skallar lyfta honum
  let gx=x,gy=y,h=0;if(one){const c=(one.t-one.tc)/one.rate,o1=one.o;
   if(o1.lat!=null){const k=o1.ok?1:.94,reach=Math.max(0,Math.abs(o1.lat)-.85)*Math.sign(o1.lat)*k,e=cl((c+.42)/.42,0,1),f=e*e*(3-2*e)*(1-cl((c-1.2)/1,0,1));gy+=reach*f;h=Math.max(0,1-((c)/.34)**2)*cl(o1.z-.85,0,.75)*(HQ.A.leap&&/high|tip/.test(one.kind)?.25:1)}
   else if(one.kind==='slide'&&!one.pin){const f=cl((c+.3)/.75,0,1);gx+=Math.sin(p.face)*f*1.1*ow;gy+=Math.cos(p.face)*f*1.1*ow}
   else if(one.kind==='head')h=Math.max(0,1-(c/.3)**2)*(one.up?cl(o1.bz-one.up.dy-one.up.y*p.sc,.04,.72):.5);else if(one.kind==='jump')h=Math.max(0,1-(c/.3)**2)*(.3+hh(p.id,3)*.14);else if(one.kind==='bike')h=Math.max(0,1-(c/.36)**2)*.35;else if(one.kind==='high'&&!HQ.A.leap)h=Math.max(0,1-(c/.32)**2)*.35;
   // smá aðlögun svo snertingin lendi á boltanum
   if(one.up){const D=o1.dir??o1.ang??p.face,q=one.up,s=p.sc,fs=Math.sin(p.face),fc=Math.cos(p.face),dx=cl(o1.at[0]-Math.sin(D)*q.r-(fc*q.x+fs*q.z)*s-x,-1.1,1.1),dy=cl(o1.at[1]-Math.cos(D)*q.r-(fc*q.z-fs*q.x)*s-y,-1.1,1.1),k=c<0?cl(1+c/.42,0,1):cl(1-c/.5,0,1),e=k*k*(3-2*k);gx+=dx*e;gy+=dy*e}
   else if(one.cp&&(o1.at||o1.bv)&&!o1.lat){const A=p.face,D=o1.dir??o1.ang??p.face,cp=one.cp,s=p.sc,fs=Math.sin(A),fc=Math.cos(A),T0=o1.bv||o1.at,h=cp.h,e2=cp.e,so=stand((fc*h.x+fs*h.z)*s,h.y*s,(fc*h.z-fs*h.x)*s,(fc*e2.x+fs*e2.z)*s,e2.y*s,(fc*e2.z-fs*e2.x)*s,Math.sin(D),Math.cos(D),cp.y*s-.115),rx=T0[0]-Math.sin(D)*so-(fc*cp.x+fs*cp.z)*s,ry=T0[1]-Math.cos(D)*so-(fc*cp.z-fs*cp.x)*s,mm=one.kind==='poke'||one.kind==='slide'?1.2:1.3;let dx=rx-x,dy=ry-y;const l=Math.hypot(dx,dy);if(l>mm){dx*=mm/l;dy*=mm/l}const k=c<0?cl(1+c/.42,0,1):cl(1-c/.5,0,1),e=k*k*(3-2*k);gx+=dx*e;gy+=dy*e}
   else if(o1.at&&!o1.lat){const w=one.kind==='head'||one.kind==='bike'?.12:one.kind==='slide'?.9:.52,A=o1.ang??p.face,mxx=cl(o1.at[0]-Math.sin(A)*w-x,-1.3,1.3),myy=cl(o1.at[1]-Math.cos(A)*w-y,-1.3,1.3),k=c<0?cl(1+c/.42,0,1):cl(1-c/.5,0,1),e=k*k*(3-2*k);gx+=mxx*e;gy+=myy*e}}
  if(o.cel===1&&sp<1.2)h=Math.abs(Math.sin(p.it*6.2+p.id))*.17;if(o.cel===4)h=Math.abs(Math.sin(p.it*5.4))*.14*hg;if(kn>.01)h=-.47*kn*kn*(3-2*kn);if(ct>.02)h-=.06*ct;
  // í beygju hallast hann inn í hana, eftir því hve hart hann skiptir um stefnu (hliðarhröðun), og stígur á móti þegar hann tekur á rás til hliðar
  {const ax=p.lvx==null?0:(p.vx-p.lvx)/d,ay=p.lvx==null?0:(p.vy-p.lvy)/d;p.lvx=p.vx;p.lvy=p.vy;const al=cl(ax*Math.cos(p.face)-ay*Math.sin(p.face),-9,9);p.lat=(p.lat||0)+(al-(p.lat||0))*(1-Math.exp(-d/.15));p.bank+=(cl(-p.lat*.052,-.25,.25)*cl(sp/2.2,0,1)-p.bank)*(1-Math.exp(-d*9))}
  p.g.position.set(gx-PW/2,h+Math.abs(p.bank)*bw*.08,gy-PH/2);p.g.rotation.set(0,p.face,p.bank*bw*p.g.scale.x);
  if(o.trk&&!one&&!lie)trickPose(p,gx,gy,o.trk);else p.tk=null;
  footLock(p,dt,!o.trk&&!FAST&&!one&&!p.cel&&!lie&&!o.snap&&!p.off&&Math.abs(h)<.005&&kn<.02&&hg<.02&&ct<.3&&p.g.scale.x>0)}
 // ---- einfaldari leikmenn (símar og hægar tölvur): kubbalíkan úr keilum og kúlum ----
 let GEO,SKN,HAIR,BOOTS,soleM,limb;
 const lowInit=()=>{if(GEO)return;
 // líkamshlutar: raunhæfari hlutföll (axlir, háls, hendur, lagaðir fótleggir) en samt léttir í teikningu
 const lathe=(pts,seg=16)=>new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),seg);
 GEO={th:new T.CylinderGeometry(.1,.072,.44,10),sh:new T.CylinderGeometry(.07,.046,.44,10),calf:new T.SphereGeometry(.075,10,8),
  arm:new T.CylinderGeometry(.058,.045,.3,8),fa:new T.CylinderGeometry(.045,.036,.27,8),hand:new T.SphereGeometry(.047,8,6),
  shorts:lathe([[.0,0],[.175,0],[.19,.05],[.2,.2],[.185,.28],[.0,.28]],14),
  torso:lathe([[.0,0],[.165,0],[.175,.1],[.168,.24],[.2,.4],[.235,.5],[.225,.57],[.17,.62],[.07,.66],[.0,.66]],18),
  neck:new T.CylinderGeometry(.055,.062,.12,10),head:new T.SphereGeometry(.105,18,14),ear:new T.SphereGeometry(.026,6,5),nose:new T.ConeGeometry(.02,.05,6),
  hair:new T.SphereGeometry(.112,16,8,0,Math.PI*2,0,Math.PI*.52),buzz:new T.SphereGeometry(.108,16,8,0,Math.PI*2,0,Math.PI*.42),
  afro:new T.SphereGeometry(.15,14,10),quiff:new T.BoxGeometry(.13,.07,.16),bun:new T.SphereGeometry(.05,8,6),beard:new T.SphereGeometry(.1,12,8,0,Math.PI*2,Math.PI*.55,Math.PI*.45),
  sockTop:new T.CylinderGeometry(.071,.07,.05,10),boot:new T.BoxGeometry(.095,.075,.27),sole:new T.BoxGeometry(.1,.02,.28)};
 SKN=[0xf1cdb0,0xe8c3a0,0xd29d78,0xb07a55,0x8a5a3c,0x6a4430,0x4b2f20];HAIR=[0x16130f,0x2e2016,0x5a3a22,0x8c6239,0xb8955a,0xd9c08a,0x0b0b0b,0x7a2e14];
 BOOTS=[0x0f0f0f,0x0f0f0f,0xf8fafc,0xff3b8b,0x22d3ee,0xfacc15,0xff6a00,0x7c3aed,0x16a34a].map(c=>new T.MeshStandardMaterial({color:c,roughness:.35,metalness:.1}));
 soleM=new T.MeshStandardMaterial({color:0x1f2937,roughness:.6});
 limb=(geo,mat,len)=>{const g=new T.Group(),m=new T.Mesh(geo,mat);m.position.y=-len/2;m.castShadow=hq;g.add(m);return g};};
 // einlitir hlutar á sama lið eru steyptir saman í eitt net með litum á hornpunktunum: teiknikallanir falla um helming, sem munar um í símum
 let foldM=null;
 const fold=G0=>{const L=G0.children.filter(m=>m.isMesh&&!m.material.map);if(L.length<2)return;const P=[],N=[],C=[],I=[];let b=0;for(const m of L){m.updateMatrix();const g=m.geometry.clone().applyMatrix4(m.matrix),p=g.attributes.position,n=g.attributes.normal,c=m.material.color;P.push(...p.array);N.push(...n.array);for(let i=0;i<p.count;i++)C.push(c.r,c.g,c.b);if(g.index)for(const i of g.index.array)I.push(i+b);else for(let i=0;i<p.count;i++)I.push(i+b);b+=p.count;g.dispose()}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);foldM=foldM||new T.MeshStandardMaterial({vertexColors:true,roughness:.72});const m=new T.Mesh(g,foldM);m.castShadow=L.some(q=>q.castShadow);G0.remove(...L);G0.add(m)};
 function lowPlayer(kit,num,gkCol,id=1,o={}){lowInit();const rl=!!o.real,skinHex=rl?0xc9966f:SKN[(id*7)%SKN.length],hairHex=rl?0x2b1d13:HAIR[(id*3)%HAIR.length];
  const h=x=>((id*2654435761+x*40503)>>>0)%1000/1000; // stöðug „slembitala“ fyrir hvern leikmann
  const g=new T.Group(),body=new T.Group();g.add(body);
  const skin=new T.MeshStandardMaterial({color:skinHex,roughness:.6}),shirt=new T.MeshStandardMaterial({map:shirtTex(kit,String(num),gkCol),roughness:.72});
  const shorts=new T.MeshStandardMaterial({color:gkCol?0x111111:kit.shortsCol||kit.trim,roughness:.8}),socks=new T.MeshStandardMaterial({color:gkCol||kit.sockCol||kit.main,roughness:.85});
  const trim=new T.MeshStandardMaterial({color:gkCol?0xffffff:kit.trim||'#ffffff',roughness:.8});
  const bootM=BOOTS[Math.floor(h(1)*BOOTS.length)],glove=gkCol?new T.MeshStandardMaterial({color:0xf8fafc,roughness:.5}):skin;
  const leg=side=>{const H=new T.Group();H.position.set(side*.1,.94,0);const th=limb(GEO.th,skin,.44),shin=limb(GEO.sh,socks,.44);shin.position.y=-.44;th.add(shin);
   if(hq){const calf=new T.Mesh(GEO.calf,socks);calf.scale.set(1,1.9,1.05);calf.position.set(0,-.14,-.02);shin.add(calf)}
   const top=new T.Mesh(GEO.sockTop,trim);top.position.y=-.03;shin.add(top);
   const b=new T.Mesh(GEO.boot,bootM);b.position.set(0,-.465,.055);shin.add(b);if(hq){const so=new T.Mesh(GEO.sole,soleM);so.position.set(0,-.505,.055);shin.add(so)}H.add(th);body.add(H);return {th,shin}};
  const L=leg(-1),Rr=leg(1);const sh=new T.Mesh(GEO.shorts,shorts);sh.position.y=.76;sh.scale.set(1,1,.78);sh.castShadow=hq;body.add(sh);
  const torso=new T.Mesh(GEO.torso,shirt);torso.position.y=.97;torso.scale.set(1,1,.62);torso.castShadow=hq;body.add(torso);
  const neck=new T.Mesh(GEO.neck,skin);neck.position.y=1.66;body.add(neck);
  const headG=new T.Group();headG.position.y=1.79;body.add(headG);
  const head=new T.Mesh(GEO.head,skin);head.scale.set(.86,1.1,.96);head.castShadow=hq;headG.add(head);
  if(hq)for(const sd of [-1,1]){const e=new T.Mesh(GEO.ear,skin);e.scale.set(.6,1,.9);e.position.set(sd*.09,0,0);headG.add(e)}
  if(hq){const nose=new T.Mesh(GEO.nose,skin);nose.rotation.x=Math.PI/2;nose.position.set(0,-.01,.1);headG.add(nose)}
  // hárgreiðslur: venjulegt, snoðað, úfið að ofan, afró, snúður og skalli; stundum skegg
  const hm=new T.MeshStandardMaterial({color:hairHex,roughness:.95}),style=rl?Math.floor(h(2)*2):Math.floor(h(2)*6);
  const add=(geo,sx,sy,sz,y,z=0)=>{const m=new T.Mesh(geo,hm);m.scale.set(sx,sy,sz);m.position.set(0,y,z);headG.add(m);return m};
  if(style===0)add(GEO.hair,.9,1.05,.99,.012);
  else if(style===1)add(GEO.buzz,.89,1.04,.98,.008);
  else if(style===2){add(GEO.buzz,.89,1.04,.98,.008);add(GEO.quiff,1,1,1,.105,.01)}
  else if(style===3)add(GEO.afro,.9,.88,.92,.045,-.01);
  else if(style===4){add(GEO.hair,.9,1.05,.99,.012);add(GEO.bun,1,1,1,.1,-.08)}
  if(!rl&&h(3)<.3){const bd=new T.Mesh(GEO.beard,hm);bd.scale.set(.87,1.08,.97);headG.add(bd)}
  const arm=side=>{const A=new T.Group();A.position.set(side*.215,1.5,0);const u=limb(GEO.arm,shirt,.3),f=limb(GEO.fa,gkCol?socks:skin,.27);f.position.y=-.3;u.add(f);
   const hd=new T.Mesh(GEO.hand,glove);hd.scale.set(.85,1.2,.7);hd.position.y=-.29;f.add(hd);A.add(u);body.add(A);return {A,f}};
  const aL=arm(-1),aR=arm(1);
  g.traverse(q=>{if(q.isGroup)fold(q)});
  const sc=.95+h(4)*.1;g.scale.set(sc,sc,sc); // hæð leikmanna mismunandi
  S.add(g);return {g,body,headG,L,R:Rr,aL,aR,ph:h(6)*6,x:null,y:null,face:0,sp:0}}
 function lowAnimate(p,x,y,dt,o){
  const v=Math.hypot(p.vx,p.vy),dx=p.vx,dy=p.vy;p.sp+=(Math.min(1,v/7)-p.sp)*.25;p.ph+=dt*(4+p.sp*9);
  if(v>.4)p.face=Math.atan2(dx,dy);else if(o&&o.face!=null)p.face=o.face;else if(o&&o.ball){p.face=Math.atan2(o.ball.x-x,o.ball.y-y)}
  const s=Math.sin(p.ph),a=.12+p.sp*.6;
  if(o&&o.cel){p.L.th.rotation.x=0;p.R.th.rotation.x=0;p.L.shin.rotation.x=.1;p.R.shin.rotation.x=.1;p.aL.A.rotation.set(0,0,-2.6);p.aR.A.rotation.set(0,0,2.6);p.aL.f.rotation.x=0;p.aR.f.rotation.x=0;if(p.body)p.body.rotation.y=0;p.g.position.y=o.cel?Math.abs(Math.sin(performance.now()/150+p.ph))*.3:0}
  else{p.L.th.rotation.x=s*a;p.R.th.rotation.x=-s*a;p.L.shin.rotation.x=Math.max(0,-s)*a*1.6+.08;p.R.shin.rotation.x=Math.max(0,s)*a*1.6+.08;
   p.aL.A.rotation.set(-s*a*.85,0,-.12-p.sp*.05);p.aR.A.rotation.set(s*a*.85,0,.12+p.sp*.05);p.aL.f.rotation.x=-.5-p.sp*.75;p.aR.f.rotation.x=-.5-p.sp*.75;
   if(o&&o.skap){const q=Math.sin(p.ph*1.4)*.15,[xl,xr,z,fl,fr]={1:[-.75+q,-.75+q,.5,-.9,-.9],2:[-.1,-1.45+q,.12,-1.2,-.1],3:[-1.45,-1.45,.08,-.1,-.1],4:[-.9,-.9,.8,-.8,-.8],5:[-1.15+q,-1.15-q,.5,-.45,-.45],6:[-.2,-1.6+q*3,.2,-.6,-.4],7:[-2.6,-2.6,.2,-1.3,-1.3],8:[-.6,-1.1,.5,-.8,-2.1]}[o.skap];p.aL.A.rotation.set(xl,0,-z);p.aR.A.rotation.set(xr,0,z);p.aL.f.rotation.x=fl;p.aR.f.rotation.x=fr}
   // hlaupastíll: hallar sér fram á spretti, hoppar örlítið í hverju skrefi og snýr öxlum á móti skrefunum
   p.g.position.y=Math.abs(Math.cos(p.ph))*.045*p.sp;if(p.body)p.body.rotation.y=s*.12*p.sp;if(p.headG)p.headG.rotation.y=-s*.08*p.sp}
  if(p.kick){p.kick=Math.max(0,p.kick-dt*4.2);const u=1-p.kick;p.R.th.rotation.x=(u<.25?.5-u*7:-1.25*Math.cos((u-.25)*2.1));p.R.shin.rotation.x=u<.25?.9-u*3.4:.05} // spyrna
  const v3=P(x,y);p.g.position.x=v3.x;p.g.position.z=v3.z;p.g.rotation.set(p.sp*.16,p.face,0,'YXZ')}
 const players=new Map();
 // ---- bolti með sexhyrningamynstri (appelsínugulur í snjó) ----
 const bt=(()=>{const c=canvas(256,128),g=c.getContext('2d'),im=g.createImageData(256,128),f=1.618,V=[];for(const a of [-1,1])for(const b of [-f,f])V.push([0,a,b],[a,b,0],[b,0,a]);const n=Math.hypot(1,f),B=snow?[238,112,24]:[250,250,248],K=snow?[60,30,10]:[34,38,46];
  for(let y=0;y<128;y++)for(let x=0;x<256;x++){const t=(y+.5)/128*Math.PI,p=(x+.5)/256*Math.PI*2,q=[Math.sin(t)*Math.cos(p),Math.cos(t),Math.sin(t)*Math.sin(p)];let m=-1,m2=-1;for(const v of V){const k=(q[0]*v[0]+q[1]*v[1]+q[2]*v[2])/n;if(k>m){m2=m;m=k}else if(k>m2)m2=k}const dark=m>.945,seam=!dark&&m-m2<.012,C=dark?K:seam?B.map(z=>z*.74):B,i=(y*256+x)*4;im.data[i]=C[0];im.data[i+1]=C[1];im.data[i+2]=C[2];im.data[i+3]=255}
  g.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
 const ball=new T.Mesh(new T.SphereGeometry(.115,20,14),new T.MeshStandardMaterial({map:bt,roughness:.4,emissive:0xffffff,emissiveMap:bt,emissiveIntensity:night?.22:.12}));ball.castShadow=hq;S.add(ball);
 // mjúkir skuggar undir fótum og bolta; í flóðljósum fjórir daufir í kross
 const DK=night?4:1,blobT=(()=>{const c=canvas(64,64),g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(0,0,0,.9)');r.addColorStop(.5,'rgba(0,0,0,.4)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
 const bg=new T.PlaneGeometry(1,1);bg.rotateX(-Math.PI/2);const blob=new T.InstancedMesh(bg,new T.MeshBasicMaterial({map:blobT,transparent:true,opacity:night?.34:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),32*DK+1);blob.frustumCulled=false;blob.renderOrder=1;S.add(blob);const O=new T.Object3D();
 // ---- dómarar: litur sem hvorki liðin né markverðirnir nota ----
 const rgb=c=>{const h=col(c).getHexString();return [0,2,4].map(k=>parseInt(h.slice(k,k+2),16)/255)},used=[opt.home&&opt.home[0],opt.away&&opt.away[0],...(opt.gk||[])].filter(Boolean).map(rgb),
  refC=(l=>l.find(c=>c[1]>.45)||[...l].sort((a,b)=>b[1]-a[1])[0])(['#101418','#f2d21b','#22b8cf','#e8590c','#6741d9','#d6336c'].map(c=>{const a=rgb(c);return [c,Math.min(9,...used.map(u=>Math.hypot(a[0]-u[0],a[1]-u[1],a[2]-u[2])))]}))[0];
 const refKit={main:refC,trim:refC==='#101418'?'#3a4149':'#101418',pat:'plain',shortsCol:'#14171a',sockCol:'#14171a'},mkP=(kit,num,gkCol,id,o)=>ultra?makeHQ(kit,num,gkCol,id,o):lowPlayer(kit,num,gkCol,id,o);
 const bench=full&&G.R3bench&&opt.bench?G.R3bench(T,{S,env,mkP,animate,arm,aim,start,HQ,PW,PH,cold,night,hh,cl,opt,wrap}):null;
 const ref=mkP(refKit,'',null,901,{plain:1}),lin=[902,903].map(i=>mkP(refKit,'',null,i,{plain:1}));ref.rx=52.5;ref.ry=30;lin[0].rx=70;lin[1].rx=35;
 const flagG=lin.map(()=>{const g=new T.Group(),s=new T.Mesh(new T.CylinderGeometry(.012,.012,.5,6),new T.MeshStandardMaterial({color:0x222222})),f=new T.Mesh(new T.PlaneGeometry(.34,.28),new T.MeshStandardMaterial({color:0xf2c51d,side:T.DoubleSide}));s.position.y=-.25;f.position.set(.17,-.38,0);g.add(s,f);S.add(g);return g});
 const card=new T.Mesh(new T.PlaneGeometry(.11,.15),new T.MeshBasicMaterial({color:0xf5d20a,side:T.DoubleSide}));card.visible=false;S.add(card);
 // ---- myndavél ----
 const cam=new T.PerspectiveCamera(26,1.5,.3,4000);let W=0,H=0;
 const setSize=()=>{R.setSize(Math.round(W*QS),Math.round(H*QS),false);if(post)post.size(Math.round(W*QS),Math.round(H*QS))};
 function resize(w,h){if(w===W&&h===H)return;W=w;H=h;setSize();cam.aspect=w/h;cam.updateProjectionMatrix()}
 let vis0=0,st0=null,sx0=0,sy0=0,last=performance.now(),lp=null,slowT=0,fastT=0,bv=null,boff=[0,0,0],bmode='',bq=new T.Vector3(),SR=[],SR2=[];
 const hand=new T.Vector3(),h2=new T.Vector3();
 function hands(p){p.B.LeftHand.getWorldPosition(hand);p.B.RightHand.getWorldPosition(h2);return hand.add(h2).multiplyScalar(.5)}
 // fæturnir í heimshnitum: hæll og tá; og bilið frá þeim að boltanum
 let rcv=null,lowOwn=null;const cA=new T.Vector3(),cB=new T.Vector3(),cC=new T.Vector3(),cD=new T.Vector3(),cE=new T.Vector3(),fV0=[0,1].map(()=>({h:new T.Vector3(),e:new T.Vector3()}));
 function feet(q){q.g.updateMatrixWorld(true);['Right','Left'].forEach((n,i)=>{const o=fV0[i];cA.setFromMatrixPosition(q.B[n+'Foot'].matrixWorld);cB.setFromMatrixPosition(q.B[n+'ToeBase'].matrixWorld);cD.subVectors(cB,cA).normalize();o.h.copy(cA).addScaledVector(cD,-.06);o.e.copy(cB).addScaledVector(cD,.075)});return fV0}
 function gapTo(FT,x,y,z){let best=9,c=null;for(const o of FT){const ax=o.e.x-o.h.x,ay=o.e.y-o.h.y,az=o.e.z-o.h.z,u=cl(((x-o.h.x)*ax+(y-o.h.y)*ay+(z-o.h.z)*az)/(ax*ax+ay*ay+az*az),0,1),px=o.h.x+ax*u,py=o.h.y+ay*u,pz=o.h.z+az*u,g=Math.hypot(x-px,y-py,z-pz)-.16;if(g<best){best=g;c={x:px,y:py,z:pz}}}return [best,c]}
 // staða manns á broti úr ramma, og boltinn í brellu
 const posF=(L,i,k)=>{const F=L.fr,n=F.length-1,a=cl(Math.floor(k),0,n),b=Math.min(n,a+1),A=F[a],B=F[b].h===A.h?F[b]:A,w=cl(k-a,0,1),ex=k>n?(k-n)*M0:0,v=ex&&n>0&&F[n-1].h===F[n].h?[F[n].P[i*2]-F[n-1].P[i*2],F[n].P[i*2+1]-F[n-1].P[i*2+1]]:[0,0];return [A.P[i*2]+(B.P[i*2]-A.P[i*2])*w+v[0]*ex,A.P[i*2+1]+(B.P[i*2+1]-A.P[i*2+1])*w+v[1]*ex]},M0=1;
 function trickBall(L,tk){const {a,S,t}=tk,K=S.ball,R3=G.TR3,h=a.h,sh=Math.sin(h),ch=Math.cos(h),s=a.s,loc=(o,x,z)=>[o[0]+ch*x*s+sh*z,o[1]-sh*x*s+ch*z],DT=G.M3.DT;let j=0;while(j<K.length-2&&K[j+1][0]<t)j++;const A=K[j],B=K[j+1],n=K.findIndex(k=>typeof k[1]!=='number');
  if(n<0||j+1<n){const m=n<0?K.length:n;return [...loc([tk.A.x,tk.A.y],R3.at(K,t,1,m),R3.at(K,t,3,m)),Math.max(.115,R3.at(K,t,2,m))]}
  if(!a.ok)return null;const W=k=>{const f=a.k1+k[0]/DT;if(k[1]==='q')return [...posF(L,a.q,a.k1),k[2]];if(k[1]==='m'){const u=posF(L,a.i,f),v=posF(L,a.i,f-1),d=Math.hypot(u[0]-v[0],u[1]-v[1])||1;return [u[0]+(u[0]-v[0])/d*k[3],u[1]+(u[1]-v[1])/d*k[3],k[2]]}return [...loc(posF(L,a.i,f),k[1],k[3]),k[2]]};
  const P=W(A),E=W(B),T0=B[0]-A[0];let u=cl((t-A[0])/T0,0,1);
  if(B[4]==='flug'){const q=posF(L,a.q,a.k1),lx=E[0]-P[0],ly=E[1]-P[1],l2=lx*lx+ly*ly||1,c=cl(((q[0]-P[0])*lx+(q[1]-P[1])*ly)/l2,.12,.6),bx=q[0]-P[0]-lx*c,by=q[1]-P[1]-ly*c,g=Math.min(1,u<c?u/c:(1-u)/(1-c)),e=g*g*(3-2*g)*.85;return [P[0]+lx*u+bx*e,P[1]+ly*u+by*e,Math.max(.115,P[2]+(E[2]-P[2])*u+4.9*T0*T0*u*(1-u)*(B[5]||1.1))]}
  if(B[1]==='m')u=1-Math.pow(1-u,1.45);return [P[0]+(E[0]-P[0])*u,P[1]+(E[1]-P[1])*u,.115]}
 function render(st){ // st: {L,pos,list,kits,gk,focus,num,snap,pen,hold,fast}
  const now=performance.now(),rdt=Math.min(.1,(now-last)/1000);last=now;const L=st.L,M=G.M3,p=st.pos;
  // sjálfvirk upplausn: ef tölvan nær ekki 30 römmum á sekúndu minnkar hún aðeins, og hækkar aftur ef svigrúm er
  if(rdt>.036&&rdt<.1){slowT+=rdt;fastT=0;if(slowT>1.6&&post){post.dispose();post=null;slowT=0;env.noPost&&env.noPost()}else if(slowT>1.6&&QS>.55){QS=Math.max(.55,QS*.85);slowT=0;setSize()}else if(slowT>4&&ultra&&!full){try{localStorage.vs2qA='high'}catch(e){}slowT=0}}else{slowT=Math.max(0,slowT-rdt*.5);if(rdt<.0125){fastT+=rdt;if(fastT>8&&QS<QMAX){QS=Math.min(QMAX,QS*1.1);fastT=0;setSize()}}}
  const snap=!!st.snap||lp==null||Math.abs(p-lp)>14,dp=snap?0:Math.max(0,p-lp);lp=p;if(snap)M.reset(L);
  // leiktími sem leið: í kyrrstöðu (fögnuður, hlé) gengur hreyfingin á rauntíma
  const adt=st.idle?rdt:Math.min(.12,dp*M.DT),hold=st.hold||0;CAP=rdt>1e-4?rdt*3.1:9;FAST=rdt>1e-4&&adt/rdt>2.2;
  M.smooth(L,p,st.list);const C=hold>0?M.celeb(L,st.list,hold):null;if(!C&&hold===0&&!L.replay)env.relax();
  let vb=M.ball(L,p,hold)||{x:52.5,y:34,z:.11,vis:1};const by=new Map();st.vb=vb;
  const tl=L.tl,seen=new Set();
  const get=it=>{const o=it.o;let q=players.get(o);const gk=o.pos==='GK';if(q&&q.gk0!==gk){q.g.visible=false;q=null} // fór í markið eða úr því: ný treyja
   if(!q){const kit=st.kits[o.t];q=mkP(kit,st.num(o),gk?(Array.isArray(st.gk)?st.gk[o.t]:st.gk):null,o.pl.id,{real:!!o.pl.real,name:G.sn(o.pl.n),sp:SPONS[(opt.sp&&opt.sp[o.t]||0)%SPONS.length]});q.gk0=gk;players.set(o,q)}return q};
  for(const it of st.list)by.set(it.i,it);
  if(ultra)M.due(L,p,LEAD,(a,late)=>{const it=by.get(a.i);if(!it)return;const q=get(it);let kind=a.kind,o={...a,mir:0};
   if(a.lat!=null)o.gf=it.x>52.5?-Math.PI/2:Math.PI/2;if(kind==='spread'){const gf=o.gf;o.ang=null;o.mir=!(-Math.sin(gf)*a.lat>0)}
   else if(kind==='dive'){const gf=it.x>52.5?-Math.PI/2:Math.PI/2;o.gf=gf;o.ang=null;if(a.z>1.05)kind='diveHi';const left=-Math.sin(gf)*a.lat>0;o.mir=kind==='dive'?!left:left}
   else if(kind==='pass'&&(q.vx*q.vx+q.vy*q.vy)>9&&hh(q.id,a.k)<.5)kind='strike';
   if(q.one&&/dive|trip|slide|getup|spread/.test(q.one.kind)&&!/pass|strike|shot|gkthrow|gkroll|dropkick/.test(kind)&&!(kind==='trip'&&q.one.kind==='slide'))return;
   if(/jump|knee|chest|trap|direct/.test(kind)&&q.one&&!q.one.out)return;if(/gkthrow|gkroll|dropkick/.test(kind)&&q.one)q.one.out=1;
   if(o.face)o.ang=Math.atan2(vb.x-it.x,vb.y-it.y);
   // sending til hliðar: hann opnar fótinn í stað þess að snúa öllum líkamanum, og sé samherjinn fyrir aftan hann fer boltinn með hælnum
   if(o.ang!=null)o.dir=o.ang;if(o.ang!=null&&!o.hard&&(kind==='pass'||kind==='strike')&&!q.gk){const re=wrap(o.ang-q.face),mx=kind==='pass'?.95:.45;
    if(kind==='pass'&&o.he&&Math.abs(re)>2.1&&G.TR3&&!q.one){const K=tl.trk||(tl.trk=[]);if(!K.some(z=>z.k1===a.k&&z.i===a.i))K.push({i:a.i,q:-1,kind:'haelsend',s:re>0?1:-1,k0:a.k-1,k1:a.k,ok:true,off:null,h:q.face,fast:true});return}
    if(Math.abs(re)>mx)o.ang=wrap(o.ang-Math.sign(re)*mx)}
   start(q,kind,late-adt,o);if(spray&&/slide|block|strike|pen|dive|dropkick/.test(kind)&&SPR.length<12)SPR.push({k:a.k+(kind==='dive'?1.2:0),q,n:/slide|block/.test(kind)?34:kind==='pen'?16:12,v:/slide|block/.test(kind)?3.1:2.1})});
  const rc=M.out(L,p),oh=rc&&(rc.kind==='miss'||rc.kind==='save')&&p>rc.k+2&&p<rc.k+16&&rc.dead&&!L.replay?rc.i:-1,cm=L.cam3||{};
  // nærmynd af þeim sem klúðraði: hann stendur við og grípur um höfuðið
  if(cm.mode==='react'&&cm.R&&by.get(cm.R.i)&&!snap&&(p<cm.R.k+14.5||now-cm.t0<1090)){const it=by.get(cm.R.i);if(st0!==cm.R){st0=cm.R;sx0=it.x;sy0=it.y}const w=.16;it.x=sx0+(it.x-sx0)*w;it.y=sy0+(it.y-sy0)*w;it.face=it.x>52.5?Math.PI/2:-Math.PI/2}else if(st0){const it=by.get(st0.i),q=it&&players.get(it.o);if(q)q.x=null;st0=null}
  // ---- brella í gangi: stefna, hlið og tími fyrir báða mennina ----
  let tk=ultra&&G.TR3&&!hold&&!L.fin&&!L.intro?G.TR3.now(L,p):null;if(tk){const a=tk.a,F=L.fr,A=by.get(a.i),B=a.q>=0?by.get(a.q):null;if(!A||!B&&a.q>=0)tk=null;else{
    if(a.h==null||!a.fast){const g=F[Math.min(a.k1,F.length-1)];if(g&&a.i<g.n&&a.q<g.n){a.h=Math.atan2(g.P[a.q*2]-g.P[a.i*2],g.P[a.q*2+1]-g.P[a.i*2+1]);a.fast=F.length-1>=a.k1}}
    tk.A=A;tk.B=B;const qa=players.get(A.o);tk.w=G.TR3.w(tk.S,tk.t,a.ok);tk.wd=G.TR3.w(tk.S,tk.t,a.ok,1);if(qa&&qa.one&&!qa.one.out&&!/skill/.test(qa.one.kind))tk.w=0;
    if(a.h==null||tk.w<=.001&&tk.wd<=.001&&!(a.ok&&tk.t>0&&/sombrero|regnbogi|klobbi/.test(a.kind)))tk=null}}
  const car=ultra&&vb.mode==='own'&&!hold&&!tk?by.get(vb.i):null,press=!!car&&st.list.some(z=>z.o.t!==car.o.t&&Math.hypot(z.x-car.x,z.y-car.y)<3.4); // sá sem er með boltann: næstu mótherjar fara í varnarstöðu
  if(L.fin)for(const it of st.list){const r=L.fin.res*(it.o.t===L.uT?1:-1);if(r>0)it.cel=1;else if(r<0)it.sad=1} // lokaflautið: sigurliðið fagnar
  // hann veit hvert hann ætlar að senda: líkaminn opnast í þá átt um hálfri sekúndu áður en fóturinn hittir boltann
  if(ultra&&vb.mode==='own'&&!hold&&tl){const it=by.get(vb.i),q=it&&players.get(it.o);if(q&&!q.gk&&!it.face&&!(tk&&tk.A===it))for(let i=tl.act.length-1;i>=0;i--){const a=tl.act[i];if(a.k<=p)break;if(a.i!==vb.i||a.k-p>2.9||a.ang==null||!/^(pass|strike)$/.test(a.kind))continue;
    const re=wrap(a.ang-q.face),mx=a.kind==='pass'?.75:a.hard?.2:.4;if(!(a.he&&Math.abs(re)>2.1)&&Math.abs(re)>mx)it.face=wrap(a.ang-Math.sign(re)*mx*.9);break}}
  for(const it of st.list){const q=get(it);seen.add(it.o);q.g.visible=!it.hide;
   if(ultra&&vb.mode==='held'&&vb.i===it.i&&!q.one){const a=start(q,'throw',-1.3,{hold:1});q.one.t=.2}
   if(q.one&&q.one.kind==='throw'&&q.one.o.hold)q.one.t=Math.min(q.one.t,.24);
   if(tk&&!it.face){if(tk.A===it&&tk.t<.06)it.face=tk.a.h;else if(tk.B===it&&tk.t<.4)it.face=tk.a.h+Math.PI}
   animate(q,it.x,it.y,adt,{ball:vb,snap,own:vb.i===it.i,ctl:press&&car===it&&!q.gk,guard:!!car&&it.o.t!==car.o.t&&!q.gk&&Math.hypot(it.x-car.x,it.y-car.y)<3.6,carry:q.gk&&vb.mode==='hands'&&vb.i===it.i&&vb.t>.45,cel:it.cel,sad:it.sad,face:it.face,skap:it.skap,calm:it.calm,oh:oh===it.i,ck:tl?tl.goalK:3,trk:tk?tk.A===it&&tk.w>.001?{S:tk.S,D:tk.S,w:tk.w,s:tk.a.s,h:tk.a.h,t:tk.t,key:tk.a,up:tk.S.look&&tk.t>0?-.5:0}:tk.B===it&&tk.wd>.001&&!(q.one&&!q.one.out)?{S:tk.S,D:G.TR3.DEF,w:tk.wd,s:tk.a.s,h:tk.a.h+Math.PI,t:tk.t,key:tk.a,up:tk.S.look&&tk.t>.05?-.55:0}:null:null})}
  for(const [o,q] of players)if(!seen.has(o))q.g.visible=false;
  // ---- boltinn: við fætur, í höndum eða á flugi ----
  let X=vb.x,Y=vb.y,Z=vb.z;const oi=vb.i!=null?by.get(vb.i):null,oq=oi&&players.get(oi.o);
  if(oq&&oq.hq&&vb.mode==='own'){const s=Math.hypot(oq.vx,oq.vy),tau=((oq.ph-(oq.lf?.16:.66))%1+1)%1,f=Math.sin(Math.PI*Math.pow(tau,.75)),k=(oq.kc??.42)+Math.min(.95,Math.max(0,s-1.2)*.15)*f,la=(oq.lf?1:-1)*((oq.lc??.11)+.03*f)*cl(s/2,0,1),sf=Math.sin(oq.face),cf=Math.cos(oq.face),rx=oq.g.position.x,rz=oq.g.position.z;X=rx+PW/2+sf*k+cf*la;Y=rz+PH/2+cf*k-sf*la;Z=.115;
   if(oq.ct>.05){const u=Math.sin(oq.it*2.6+oq.id)*.14*oq.ct;X+=cf*u;Y-=sf*u} // boltanum rúllað á milli fóta
   const n1=oq.one,kc=n1&&n1.cp&&n1.o.at&&/pass|strike|pen/.test(n1.kind)&&!n1.out?(n1.t-n1.tc)/n1.rate:-9,wk=kc>-.42&&kc<.05?sm3(cl((kc+.42)/.36,0,1)):0,FT=feet(oq);
   // snertingin sjálf: boltinn er nákvæmlega við tána þegar fóturinn kemur fram, hvernig sem skrefið er
   if(adt>0&&(tau<.08||tau>.92)&&s>1&&!n1){const e=FT[oq.lf?1:0].e,ex=e.x-rx,ez=e.z-rz,q=Math.min(1,adt*22);oq.kc=(oq.kc??.42)+(cl(ex*sf+ez*cf+.13,.3,.8)-(oq.kc??.42))*q;oq.lc=(oq.lc??.11)+(cl(Math.abs(ex*cf-ez*sf),.04,.24)-(oq.lc??.11))*q}
   // hægt eða kyrr: boltinn liggur við nær fótinn; og fóturinn fer aldrei í gegnum boltann heldur ýtir honum á undan sér
   {const [g0,c0]=gapTo(FT,X-PW/2,.115,Y-PH/2),lx=c0.x-(X-PW/2),lz=c0.z-(Y-PH/2),l=Math.hypot(lx,lz)||1,pull=s<1.4&&g0>0&&!n1?Math.min(.3,g0)*(1-s/1.4):0,q=1-Math.exp(-Math.max(adt,0)*9);oq.px=(oq.px||0)+(lx/l*pull-(oq.px||0))*q;oq.pz=(oq.pz||0)+(lz/l*pull-(oq.pz||0))*q;X+=oq.px;Y+=oq.pz}
   if(wk<.5)for(let r=0;r<2;r++){const [g1,c1]=gapTo(FT,X-PW/2,.115,Y-PH/2);if(g1>=0)break;let dx=X-PW/2-c1.x,dz=Y-PH/2-c1.z;const l=Math.hypot(dx,dz);if(l<.03){dx=sf;dz=cf}else{dx/=l;dz/=l}X-=dx*g1;Y-=dz*g1}
   if(wk){X=mix2(X,n1.o.at[0],wk);Y=mix2(Y,n1.o.at[1],wk)}} // síðasta snertingin fyrir spyrnu: boltinn liggur þar sem spyrnt verður
  else if(oq&&!oq.hq&&vb.mode==='own'){X=oq.g.position.x+PW/2+Math.sin(oq.face)*(.4+.25*oq.sp*Math.abs(Math.sin(oq.ph)))+Math.cos(oq.face)*.08;Y=oq.g.position.z+PH/2+Math.cos(oq.face)*(.4+.25*oq.sp*Math.abs(Math.sin(oq.ph)))-Math.sin(oq.face)*.08}
  else if(oq&&oq.hq&&(vb.mode==='hands'&&(vb.t>-.05)||vb.mode==='held')){oq.g.updateMatrixWorld(true);const h=hands(oq);X=h.x+PW/2;Y=h.z+PH/2;Z=Math.max(.12,h.y+.02)}
  else if(oq&&!oq.hq&&vb.mode==='hands'&&vb.t>-.05){X=oq.g.position.x+PW/2+Math.sin(oq.face)*.34;Y=oq.g.position.z+PH/2+Math.cos(oq.face)*.34;Z=1.12}
  // boltinn fylgir brellunni: við fótinn, á milli fóta varnarmannsins eða yfir hann
  let bm=vb.mode;if(tk&&vb.mode==='own'&&vb.i===tk.a.i&&(tk.a.ok||tk.t<0)){const c=trickBall(L,tk);if(c){X=c[0];Y=c[1];Z=c[2];bm='brella'}}
  if(!bv||snap)bv=[X,Y,Z],boff=[0,0,0],bmode=bm;
  else{if(bm!==bmode){const d=[bv[0]-X,bv[1]-Y,bv[2]-Z];boff=Math.hypot(...d)<3.2?d:[0,0,0];bmode=bm}const e=Math.exp(-Math.max(adt,1e-3)/.09);for(let i=0;i<3;i++)boff[i]*=e}
  const nx=X+boff[0],ny=Y+boff[1],nz=Math.max(.115,Z+boff[2]);
  bq.set(ny-bv[1],0,-(nx-bv[0]));const roll=bq.length();if(roll>1e-4&&roll<4)ball.quaternion.premultiply(Q.setFromAxisAngle(bq.normalize(),roll/.115*.6));bv=[nx,ny,nz];
  ball.visible=!!vb.vis;ball.position.copy(P(nx,ny,nz));
  if(!ultra&&oi&&vb.mode==='own')lowOwn=oq;else if(lowOwn){if(!ultra&&vb.mode==='free'){lowOwn.kick=1}lowOwn=null}
  // ---- fóturinn hittir boltann: spyrna, tækling og móttaka enda á boltanum sjálfum en ekki við hliðina á honum ----
  if(ultra&&!hold&&!snap&&adt>0){const F=L.fr,k0=Math.floor(p),A0=F[k0];let R0=null;
   // hver er að taka á móti boltanum, og hvenær kemur hann?
   if(A0&&A0.own<0&&A0.hold==null&&/free|fly/.test(vb.mode)&&nz<.75)for(let j=k0+1;j<=k0+2;j++){const f=F[j];if(!f||f.h!==A0.h)break;if(f.own>=0){R0={i:f.own,dt:(j-p)*M.DT,x:f.b[0],y:f.b[1],k:j};break}}
   if(R0&&(!rcv||rcv.k!==R0.k)){const it=by.get(R0.i),q=it&&players.get(it.o);rcv=q&&q.hq&&!q.gk?{q,it,k:R0.k,n:Math.cos(q.face)*(R0.x-it.x)-Math.sin(q.face)*(R0.y-it.y)>0?'Left':'Right'}:null}
   if(rcv&&(p-rcv.k)*M.DT>.26)rcv=null;
   for(const it of st.list){const q=players.get(it.o);if(!q||!q.hq||!q.g.visible||tk&&(tk.A===it||tk.B===it))continue;const n=q.one;let w=0,ft='',tx=0,tz=0,ty=null,sx=0,sz=1;
    if(n&&n.cp&&!n.out&&n.o.at&&!n.o.foul){const c=(n.t-n.tc)/n.rate,tl2=/poke|slide/.test(n.kind);if(tl2&&c<.02&&Math.hypot(nx-q.g.position.x-PW/2,ny-q.g.position.z-PH/2)<1.9&&nz<.7)n.o.bv=[nx,ny];
     if(c>-.14&&c<.14&&(!tl2||n.o.bv)){const T0=n.o.bv||n.o.at,D=tl2?Math.atan2(T0[0]-q.g.position.x-PW/2,T0[1]-q.g.position.z-PH/2):n.o.dir??n.o.ang??q.face,cp=n.cp,s=q.sc,fs=Math.sin(q.face),fc=Math.cos(q.face);w=c<0?sm3(1+c/.14):1-sm3(c/.14);ft=cp.n;
      sx=Math.sin(D);sz=Math.cos(D);tx=T0[0]-PW/2+(fc*cp.vx+fs*cp.vz)*s*c;tz=T0[1]-PH/2+(fc*cp.vz-fs*cp.vx)*s*c;const z=n.o.bz??nz;ty=z>.3&&z<1?z-.04+cp.vy*s*c:null}}
    else if(rcv&&rcv.q===q&&(!n||n.out)){const t=(p-rcv.k)*M.DT;w=t<0?sm3(cl(1+t/.24,0,1)):1-sm3(cl((t-.04)/.22,0,1));ft=rcv.n;const u=t<0&&R0?[R0.x,R0.y]:[nx,ny],dx=u[0]-PW/2-q.g.position.x,dz=u[1]-PH/2-q.g.position.z,l=Math.hypot(dx,dz)||1;if(l>1.15)w=0;sx=dx/l;sz=dz/l;tx=u[0]-PW/2;tz=u[1]-PH/2;ty=nz>.24?nz-.04:.085}
    if(w<=.01)continue;q.g.updateMatrixWorld(true);const Fo=q.B[ft+'Foot'],To=q.B[ft+'ToeBase'];cA.setFromMatrixPosition(Fo.matrixWorld);cB.setFromMatrixPosition(To.matrixWorld);cC.copy(cA).lerp(cB,IN);cE.subVectors(cB,cA).normalize();const yT=ty==null?cC.y:ty,so=stand(cA.x-cE.x*.06-cC.x,cA.y-cE.y*.06-cC.y,cA.z-cE.z*.06-cC.z,cB.x+cE.x*.075-cC.x,cB.y+cE.y*.075-cC.y,cB.z+cE.z*.075-cC.z,sx,sz,yT-Math.max(.115,nz));cD.set(tx-sx*so-cC.x,yT-cC.y,tz-sz*so-cC.z);const l=cD.length();if(l>.8)cD.multiplyScalar(.8/l);cA.add(cD);cA.y=Math.max(.07*q.sc,cA.y);legTo(q,ft,cA,w)}}
  if(vb.fl&&vb.fl.net){const n=vb.fl.net,t=(p-vb.fl.k1)*M.DT+hold,at=n.i/50;if(t>=at&&vb.fl.np!==tl.pass){vb.fl.np=tl.pass;env.net(n.side,n.z,n.y-PH/2,n.a,now-(t-at)*1000,true)}}
  // ---- dómari og línuverðir ----
  {const cd=M.cardAt(L,p),on=cd&&p>=cd.k&&p<cd.k+19&&!L.replay,cp=on&&by.get(cd.i);let tx,ty,f=null;
   if(cp){const u=cp.y>PH/2?-1:1;tx=cp.x+(cp.x>52.5?-1.7:1.7);ty=cp.y+u*.15;f=Math.atan2(cp.x-tx,cp.y-ty);if(p>cd.k+4&&ref.ck!==cd.k){ref.ck=cd.k;if(Math.hypot(tx-ref.rx,ty-ref.ry)>3){ref.rx=tx+(cp.x>52.5?-2.4:2.4);ref.ry=ty;ref.x=null}}}else{tx=cl(nx+(nx<52.5?11:-11),21,84);ty=cl(ny+(ny<34?9:-9),10,58);if(C){tx=mix2(ref.rx,52.5,.3);ty=34}}
   if(vis0){vis0=0;ref.g.visible=lin[0].g.visible=lin[1].g.visible=true}
   const hs=C&&C.rifr?C.ref:null;if(hs){tx=hs.x;ty=hs.y;f=hs.face;if(Math.hypot(tx-ref.rx,ty-ref.ry)>13){const k=6/Math.hypot(tx-ref.rx,ty-ref.ry);ref.rx=tx-(tx-ref.rx)*k;ref.ry=ty-(ty-ref.ry)*k;ref.x=null}}
   const step=(q,tx,ty,mx)=>{const dx=tx-q.rx,dy=ty-q.ry,l=Math.hypot(dx,dy);
     // sama mjúka hreyfingin og hjá leikmönnunum: ferðin vex og dvínar, enginn rykkur þegar boltinn er sendur langt
     for(let r=Math.min(1,adt),h;r>1e-4;r-=h){h=Math.min(.05,r);const w=hs&&q===ref?3.4:on?1.6:.95;q.wx=(q.wx||0)+(w*w*(tx-q.rx)-2*w*(q.wx||0))*h;q.wy=(q.wy||0)+(w*w*(ty-q.ry)-2*w*(q.wy||0))*h;const v=Math.hypot(q.wx,q.wy);if(v>mx){q.wx*=mx/v;q.wy*=mx/v}q.rx+=q.wx*h;q.ry+=q.wy*h}
     if(snap&&l>9){q.wx=q.wy=0}if(snap&&l>9){q.rx=tx;q.ry=ty}};
   step(ref,tx,ty,7);for(const it of st.list){const dx=ref.rx-it.x,dy=ref.ry-it.y,l=Math.hypot(dx,dy);if(l<1.1&&l>.01&&(!on||hs)&&!(hs&&C.vatn==null&&l>.62&&L.celeb.rifr.k==='stimp')){ref.rx+=dx/l*(1.1-l)*.3;ref.ry+=dy/l*(1.1-l)*.3}}
   animate(ref,ref.rx,ref.ry,adt,{ball:vb,snap,calm:1,skap:hs?hs.pose:0,face:hs?(Math.hypot(tx-ref.rx,ty-ref.ry)<2.2?f:null):on&&Math.hypot(tx-ref.rx,ty-ref.ry)<.5?f:null});
   const show=hs?!!hs.card:on&&p>cd.k+7&&p<cd.k+17;ref.cd=(ref.cd||0)+((show?1:0)-(ref.cd||0))*Math.min(1,Math.max(adt,.016)*7);card.visible=ultra&&ref.cd>.1;
   if(ultra&&ref.cd>.02){ref.g.updateMatrixWorld(true);arm(ref,-1,[-.22,1,.25],[-.05,1,.12],ref.cd);ref.B.RightHand.getWorldPosition(hand);card.position.copy(hand).y+=.16;card.rotation.set(0,ref.face,0);card.material.color.set((hs?hs.card===2:cd&&cd.red)?0xd92323:0xf5d20a)}
   lin.forEach((q,i)=>{const F=L.fr[Math.floor(p)];let t=nx;if(F){const xs=[];for(const it of st.list)if((i===0)===(it.x>52.5))xs.push(it.x);xs.sort((a,b)=>i===0?b-a:a-b);const ln=xs[1]??nx;t=i===0?Math.max(52.5,Math.max(ln,nx)):Math.min(52.5,Math.min(ln,nx))}q.ry=i===0?-1.15:PH+1.15;{const C=hold>0&&L.celeb&&L.celeb.C;if(C&&C.kind==='bench'&&i===0&&Math.abs(t-C.spot[0])<7)t=C.spot[0]+(q.rx>=C.spot[0]?7:-7)}const d=t-q.rx;q.rx+=cl(d*1.6,-7,7)*adt;if(snap&&Math.abs(d)>6)q.rx=t;animate(q,q.rx,q.ry,adt,{ball:vb,snap,calm:1,watch:1});
    if(ultra){q.g.updateMatrixWorld(true);q.B.RightHand.getWorldPosition(hand);flagG[i].position.copy(hand);flagG[i].rotation.y=q.face}else flagG[i].visible=false})}
  if(G.R3vatn&&(vatn||C&&C.vatn)){if(!vatn)vatn=G.R3vatn(T,S);vatn.step(C&&C.vatn?C.vatn:0,C&&C.spot,H*QS/(2*Math.tan(cam.fov*Math.PI/360)))} // vökvunarkerfið
  // ---- þjálfararnir og bekkirnir ----
  if(bench)bench.step({L,p,st,vb,nx,ny,dt:adt>1e-4?adt:hold>0?rdt:0,rdt,hold,C,snap,by,now});st.bench=bench;
  // ---- myndavél ----
  st.aspect=W/H;const c=M.cam(L,st,rdt,now);if(st.debugCam){c.pos=st.debugCam.pos;c.look=st.debugCam.look;c.fov=st.debugCam.fov||30;c.near=st.debugCam.near??true}
  cam.position.set(c.pos[0]-PW/2,c.pos[1],c.pos[2]-PH/2);cam.fov=c.fov;cam.updateProjectionMatrix();cam.lookAt(c.look[0]-PW/2,c.look[1],c.look[2]-PH/2);cam.updateMatrixWorld();env.near.visible=!!c.near;env.soft(c.mode==='celeb'||c.mode==='rifr'||c.mode==='coach'||c.mode==='react'||c.mode==='card'?1:0);env.aim(c.look[0]-PW/2,c.look[2]-PH/2,c.half);
  // í nærmyndum hverfur sá sem stendur alveg uppi í myndavélinni
  if(c.mode!=='main')for(const q of [...players.values(),ref,...lin,...(bench&&c.mode!=='coach'?bench.co:[])])if(q.g.visible&&Math.hypot(q.g.position.x-cam.position.x,q.g.position.z-cam.position.z)<(c.mode==='corner'?1.6:3.1))q.g.visible=false;if(!ref.g.visible||!lin[0].g.visible||!lin[1].g.visible)vis0=1;
  // ---- nákvæmni eftir stærð á skjá, og mjúkir skuggar ----
  let n=0;const all=[...players.values(),ref,...lin,...(bench?bench.ex:[])].filter(q=>q.g.visible),kf=H*QS/(2*Math.tan(c.fov*Math.PI/360));SR.length=0;for(const q of all)SR.push([q,1.8*kf/Math.max(.5,q.g.position.distanceTo(cam.position))]);SR.sort((a,b)=>b[1]-a[1]);
  SR.forEach(([q,h],i)=>{if(q.hq){const hi=h>(q.near.visible?92:108)&&i<9;q.near.visible=hi;q.far.visible=!hi;if(q.hair)q.hair.visible=hi}
   const lie=q.one&&/dive|slide|trip|getup|spread/.test(q.one.kind)?1.7:1,y=q.g.position.y,f=1/(1+y*2);for(let k=0;k<DK;k++){const a=night?.6+k*Math.PI/2:0;O.position.set(q.g.position.x+(night?Math.sin(a)*.42:0),.012,q.g.position.z+(night?Math.cos(a)*.42:0));O.rotation.set(0,a,0);O.scale.set((night?.4:.75)*lie*f,1,(night?1.25:.75)*lie*f);O.updateMatrix();blob.setMatrixAt(n++,O.matrix)}});
  {const s=ball.visible?.34+nz*.1:0;O.position.set(ball.position.x,.014,ball.position.z);O.rotation.set(0,0,0);O.scale.set(s,1,s);O.updateMatrix();blob.setMatrixAt(n++,O.matrix)}blob.count=n;blob.instanceMatrix.needsUpdate=true;
  // boltinn er örlítið stækkaður í sjónvarpsfjarlægð svo hann sjáist
  {const d=ball.position.distanceTo(cam.position),px=.23*kf/d;ball.scale.setScalar(cl(6.6/Math.max(.1,px),1,1.75))}
  const e=st.exc||[.05,.05];env.setExc(e[0],e[1]);env.tick(now,rdt);
  // agnir fara af stað þegar fóturinn snertir grasið
  if(spray){for(let i=SPR.length-1;i>=0;i--){const s=SPR[i];if(p<s.k)continue;SPR.splice(i,1);if(p-s.k<2.5&&s.q.g.visible){const f=s.q.face,a=Math.sin(f),b=Math.cos(f);spray.burst(s.q.g.position.x+a*.45,s.q.g.position.z+b*.45,a,b,s.n,s.v)}}spray.step(adt>1e-4?adt:hold>0?rdt:0,H*QS/(2*Math.tan(c.fov*Math.PI/360)))}
  if(post)post.render(S,cam,now);else R.render(S,cam);
 }
 const mix2=(a,b,k)=>a+(b-a)*k,tmp=new T.Vector3();
 function project(x,y,z=0){tmp.copy(P(x,y,z)).project(cam);if(tmp.z>1)return null;const sx=(tmp.x+1)/2*W,sy=(1-tmp.y)/2*H;tmp.copy(P(x,y,z+1)).project(cam);const sy2=(1-tmp.y)/2*H;return [sx,sy,Math.abs(sy-sy2)]}
 function dispose(){try{if(post)post.dispose();if(ibl)ibl.dispose();S.traverse(o=>{if(o.geometry&&!Object.values(HQ||{}).includes(o.geometry))o.geometry.dispose()});R.dispose();R.forceContextLoss&&R.forceContextLoss()}catch(e){}el.remove()}
 return {bench,render,resize,project,dispose,el,info:()=>({calls:R.info.render.calls,tris:R.info.render.triangles,q:QS})};
}
})(globalThis.G);
