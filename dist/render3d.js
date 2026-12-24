// Raunsætt 3D-útlit leikja (three.js). Ef WebGL eða three.js virkar ekki notar leikurinn eldra útlitið.
(function(G){
// minni hreyfing ef stýrikerfið biður um það (engin þysjun að markaskorara)
const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch{return false}};
'use strict';
let T=null,loading=null,R3ready=false;
const PW=105,PH=68;
G.R3={
 ok:()=>!!T&&R3ready,
 load(){if(loading)return loading;loading=import('./vendor/three.module.min.js').then(m=>{T=m;return G.R3.quality()==='ultra'?loadHQ().then(()=>true,e=>{console.warn('Hágæða leikmenn óvirkir',e);return true}):true}).then(r=>{R3ready=!!r;return r}).catch(e=>{console.warn('3D óvirkt',e);T=false;return false});return loading},
 // hágæða (alvöru leikmenn) sjálfgefið í tölvum, venjuleg gæði í símum
 quality(){try{return localStorage.vs2q||(matchMedia('(pointer:coarse)').matches?'high':'ultra')}catch(e){return 'high'}},
 hq:()=>!!HQ,
 create(host,opt){try{return build(host,opt)}catch(e){console.warn('3D villa',e);return null}}
};
let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const CACHE={};
// ---- alvöru leikmenn: líkan með andliti og búningi, fótboltahreyfingar úr hreyfiföngun ----
let HQ=null,hqLoading=null;
const hh=(id,x)=>((Math.imul(id+1,2654435761)^Math.imul(x+7,40503))>>>0)%1000/1000; // stöðug tala fyrir hvern leikmann
// Líkanið er geymt í einföldu sniði (rúmfræði, beinagrind og hreyfibrautir) og smíðað hér beint með three.js
const dec=(s,C)=>{const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));return new C(b.buffer)};
function buildModel(D,tex){
 const san=n=>T.PropertyBinding.sanitizeNodeName(n||'');
 const jointSet=new Set(D.skins.flatMap(k=>k.j)),objs=D.nodes.map((n,i)=>{const o=jointSet.has(i)?new T.Bone():new T.Group();o.name=san(n.n);o.position.fromArray(n.t);o.quaternion.fromArray(n.r);o.scale.fromArray(n.s);return o});
 D.nodes.forEach((n,i)=>n.c.forEach(c=>objs[i].add(objs[c])));
 const root=new T.Group();D.roots.forEach(r=>root.add(objs[r]));root.updateMatrixWorld(true);
 const mats=D.mats.map(m=>{const mt=new T.MeshStandardMaterial({map:tex[m.map]||null,normalMap:tex[m.nrm]||null,roughnessMap:tex[m.mr]||null,metalnessMap:tex[m.mr]||null,roughness:m.mr?1:m.rough,metalness:m.mr?1:m.metal,transparent:m.blend,side:m.ds?T.DoubleSide:T.FrontSide});mt.name=m.n;if(m.blend)mt.depthWrite=false;return mt});
 D.nodes.forEach((n,i)=>{if(n.m<0)return;const M=D.meshes[n.m],g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(dec(M.pos,Float32Array),3));g.setAttribute('normal',new T.BufferAttribute(dec(M.nrm,Float32Array),3));g.setAttribute('uv',new T.BufferAttribute(dec(M.uv,Float32Array),2));
  g.setAttribute('skinIndex',new T.BufferAttribute(dec(M.ji,Uint16Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(dec(M.jw,Float32Array),4));g.setIndex(new T.BufferAttribute(dec(M.idx,Uint32Array),1));
  const sk=D.skins[n.sk],m=new T.SkinnedMesh(g,mats[M.mat]);m.name=san(M.n);objs[i].add(m);root.updateMatrixWorld(true);
  const ibm=dec(sk.ibm,Float32Array),bones=sk.j.map(j=>objs[j]),inv=bones.map((b,k)=>new T.Matrix4().fromArray(ibm,k*16));m.bind(new T.Skeleton(bones,inv),m.matrixWorld)});
 const A={};for(const [k,tr] of Object.entries(D.anim)){A[k]=new T.AnimationClip(k,-1,tr.map(x=>{const nm=san(x.n)+'.'+(x.p==='translation'?'position':x.p==='rotation'?'quaternion':'scale'),t=dec(x.t,Float32Array),v=dec(x.v,Float32Array);
  return x.p==='rotation'?new T.QuaternionKeyframeTrack(nm,t,v):new T.VectorKeyframeTrack(nm,t,v)}))}
 return {scene:root,A}}
// afrit af leikmanni með eigin beinagrind (eins og SkeletonUtils.clone)
function cloneRig(src){const c=src.clone(true),map=new Map(),walk=(a,b)=>{map.set(a,b);for(let i=0;i<a.children.length;i++)walk(a.children[i],b.children[i])};walk(src,c);
 src.traverse(o=>{if(!o.isSkinnedMesh)return;const cm=map.get(o),sk=o.skeleton;cm.bind(new T.Skeleton(sk.bones.map(b=>map.get(b)),sk.boneInverses),cm.bindMatrix)});return c}
function loadHQ(){if(hqLoading)return hqLoading;hqLoading=import('./hq/players.js?v=286').then(async(as)=>{
 const DATA=as.HQDATA,TL=new T.TextureLoader(),files=[...new Set(DATA.mats.flatMap(m=>[m.map,m.nrm,m.mr]).filter(Boolean))],TX={};
 await Promise.all(files.map(f=>TL.loadAsync(f).then(t=>{t.flipY=false;if(!/normal|mr/.test(f))t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;TX[f]=t})));
 const gl=buildModel(DATA,TX),A=gl.A,ad={SkeletonUtils:{clone:cloneRig}};
 for(const c of Object.values(A))for(const tr of c.tracks)if(/Hips\.position$/.test(tr.name)){const v=tr.values;for(let i=0;i<v.length;i+=3){v[i]=v[0];v[i+2]=v[2]}} // engin rótarhreyfing
 const tpl=gl.scene;tpl.updateMatrixWorld(true);const box=new T.Box3().setFromObject(tpl),hgt=box.max.y-box.min.y;
 const meshes=[];tpl.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)});
 const bodyM=meshes.find(m=>/Body/.test(m.name))||meshes[0],shirtM=meshes.find(m=>/Shirt/.test(m.name)),hairM=meshes.find(m=>/Hair/.test(m.name)),sk=bodyM.skeleton;
 const hI=sk.bones.findIndex(b=>/Head$/.test(b.name)),inv=sk.boneInverses[hI],qI=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(inv));
 const up=new T.Vector3(0,1,0).applyQuaternion(qI).normalize(),fwd=new T.Vector3(0,0,1).applyQuaternion(qI).normalize(),side=new T.Vector3().crossVectors(up,fwd).normalize();
 // svæði á höfðinu: skegg (kjálki, haka, efri vör) og hársvörður, fundin út frá staðsetningu punkta miðað við höfuðbeinið
 const g=bodyM.geometry,pos=g.attributes.position,J=g.attributes.skinIndex,W=g.attributes.skinWeight,v=new T.Vector3(),hb={u:[1e9,-1e9],f:[1e9,-1e9],s:[1e9,-1e9]},loc=[];
 for(let k=0;k<pos.count;k++){let best=0,bw=-1;for(let c=0;c<4;c++){const w=W.getComponent(k,c);if(w>bw){bw=w;best=J.getComponent(k,c)}}if(best!==hI){loc.push(null);continue}
  v.fromBufferAttribute(pos,k).applyMatrix4(bodyM.bindMatrix).applyMatrix4(inv);const a=v.dot(up),f=v.dot(fwd),sd=v.dot(side);loc.push([a,f,sd]);
  hb.u[0]=Math.min(hb.u[0],a);hb.u[1]=Math.max(hb.u[1],a);hb.f[0]=Math.min(hb.f[0],f);hb.f[1]=Math.max(hb.f[1],f);hb.s[0]=Math.min(hb.s[0],sd);hb.s[1]=Math.max(hb.s[1],sd)}
 const H=hb.u[1]-hb.u[0],D=hb.f[1]-hb.f[0],Wd=hb.s[1]-hb.s[0],zone=new Uint8Array(pos.count);
 loc.forEach((l,k)=>{if(!l)return;const a=(l[0]-hb.u[0])/H,b=(l[1]-hb.f[0])/D,c=Math.abs((l[2]-(hb.s[0]+hb.s[1])/2)/Wd);
  if(a<.36&&a>.06&&b>.42)zone[k]=1;else if(a>.36&&a<.47&&b>.62&&c<.2)zone[k]=1;else if(a>.6&&!(b>.7&&a<.85))zone[k]=2;else if(a>.42&&b<.45&&c<.48)zone[k]=2});
 const src=bodyM.material.map.image,uv=g.attributes.uv,idx=g.index,flip=bodyM.material.map.flipY,cv=()=>{const c=canvas(src.width,src.height),x=c.getContext('2d');x.drawImage(src,0,0);return [c,x]};
 const tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.flipY=flip;t.anisotropy=8;return t};
 const faces={},nums={};
 // andlit: hárlitur á snoðuðum kolli og skegg málað beint á áferðina (mjúkur grunnur og stök hár)
 function face(hcol,beard,buzz){const key=hcol+'|'+beard+'|'+buzz;if(faces[key])return faces[key];const [c,x]=cv(),col=new T.Color(hcol),css=a=>`rgba(${col.r*255|0},${col.g*255|0},${col.b*255|0},${a})`;
  const pt=canvas(64,64),pg=pt.getContext('2d');for(let i=0;i<500;i++){pg.fillStyle=css(.2+Math.random()*.5);pg.fillRect(Math.random()*64,Math.random()*64,.6,1+Math.random())}const fill=x.createPattern(pt,'repeat');
  const tri=(z,al,solid)=>{x.save();x.globalAlpha=al;x.fillStyle=solid?css(1):fill;if(solid)x.filter='blur('+Math.round(c.width/400)+'px)';x.beginPath();
   for(let f=0;f<idx.count;f+=3){const a=idx.getX(f),b=idx.getX(f+1),d=idx.getX(f+2);if(zone[a]!==z||zone[b]!==z||zone[d]!==z)continue;[a,b,d].forEach((vi,n)=>{const px=uv.getX(vi)*c.width,py=uv.getY(vi)*c.height;n?x.lineTo(px,py):x.moveTo(px,py)});x.closePath()}x.fill();x.restore()};
  if(beard===1){tri(1,.28,1);tri(1,.3)}else if(beard===2){tri(1,.72,1);tri(1,.45)}if(buzz){tri(2,.85,1);tri(2,.4)}return faces[key]=tex(c)}
 // treyjunúmer: gamla talan máluð yfir og nýtt númer sett á bakið
 function number(n){n=String(n||'');if(nums[n])return nums[n];const [c,x]=cv(),w=c.width,h=c.height,X0=.528*w,Y0=.705*h,X1=.578*w,Y1=.812*h;
  const l=x.getImageData(X0-6,(Y0+Y1)/2,1,1).data,r=x.getImageData(X1+6,(Y0+Y1)/2,1,1).data,gr=x.createLinearGradient(X0,0,X1,0);gr.addColorStop(0,`rgb(${l[0]},${l[1]},${l[2]})`);gr.addColorStop(1,`rgb(${r[0]},${r[1]},${r[2]})`);
  x.fillStyle=gr;x.fillRect(X0-2,Y0-2,X1-X0+4,Y1-Y0+4);if(n){x.fillStyle='#262626';x.textAlign='center';x.textBaseline='middle';x.font=`800 ${Math.round((Y1-Y0)*.95)}px Arial`;
   const cx=(X0+X1)/2,cy=(Y0+Y1)/2;if(n.length>1){x.save();x.translate(cx,cy);x.scale(.78,1);x.fillText(n,0,0);x.restore()}else x.fillText(n,cx,cy)}return nums[n]=tex(c)}
 // hárlitir: hártáferðin endurlituð (heldur stráum og gegnsæi)
 const HC=[0x1a1410,0x3b2616,0x6b4423,0xa8743a,0xd8b46a,0xe8d6a8,0x8f3b17,0x9a9a9a],hsrc=hairM&&hairM.material.map&&hairM.material.map.image;
 const hairTex=HC.map(col=>{if(!hsrc)return null;const c=canvas(hsrc.width,hsrc.height),x=c.getContext('2d');x.drawImage(hsrc,0,0);const im=x.getImageData(0,0,c.width,c.height),d=im.data,tc=new T.Color(col);
  for(let i=0;i<d.length;i+=4){const l=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255,k=.85+l*1.3;d[i]=Math.min(255,tc.r*255*k);d[i+1]=Math.min(255,tc.g*255*k);d[i+2]=Math.min(255,tc.b*255*k)}
  x.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.flipY=hairM.material.map.flipY;return t});
 // númer á bakinu: lítið spjald fest við efri hrygginn (í stað heillar áferðar fyrir hvert númer)
 const blank=number('');
 { const sp=sk.bones.find(b=>/Spine2$/.test(b.name))||sk.bones.find(b=>/Spine1$/.test(b.name));
   if(sp&&shirtM){const spW=sp.getWorldPosition(new T.Vector3()),gS=shirtM.geometry,P2=gS.attributes.position,v2=new T.Vector3();let back=0,n=0;
    for(let k=0;k<P2.count;k+=3){v2.fromBufferAttribute(P2,k).applyMatrix4(shirtM.bindMatrix).applyMatrix4(shirtM.matrixWorld);if(Math.abs(v2.y-spW.y)<.08&&Math.abs(v2.x-spW.x)<.08){back=Math.min(back,v2.z-spW.z);n++}}
    if(n){const pl=new T.Mesh(new T.PlaneGeometry(.26,.26),new T.MeshStandardMaterial({transparent:true,roughness:.8,polygonOffset:true,polygonOffsetFactor:-4,depthWrite:false}));pl.name='hqNum';
     const ws=sp.getWorldScale(new T.Vector3());pl.scale.set(1/ws.x,1/ws.y,1/ws.z);pl.position.copy(sp.worldToLocal(spW.clone().add(new T.Vector3(0,-.02,back-.012))));
     pl.quaternion.copy(sp.getWorldQuaternion(new T.Quaternion()).invert().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI)));sp.add(pl)}}}
 const numCache={};const numTex=(n,col)=>{const k=n+col;if(numCache[k])return numCache[k];const c=canvas(128,128),x=c.getContext('2d');x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';x.font='800 96px Arial';
  const sn=String(n);if(sn.length>1){x.save();x.translate(64,70);x.scale(.78,1);x.fillText(sn,0,0);x.restore()}else x.fillText(sn,64,70);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return numCache[k]=t};
 HQ={tpl,A,hgt,SU:ad.SkeletonUtils,face,number,blank,numTex,HC,hairTex};
});return hqLoading}

function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function noiseTile(){if(CACHE.noise)return CACHE.noise;const c=canvas(256,256),g=c.getContext('2d'),im=g.createImageData(256,256);
 for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255;im.data[i]=v*.6;im.data[i+1]=v;im.data[i+2]=v*.4;im.data[i+3]=22}g.putImageData(im,0,0);return CACHE.noise=c}
function grassTex(kind,hq){const key='g'+kind+hq;if(CACHE[key])return CACHE[key];
 const w=hq?4096:2048,c=canvas(w,Math.round(w*PH/PW)),g=c.getContext('2d'),k=w/PW;
 const pal={night:['#4b7b37','#416d30'],day:['#5a8a3e','#4e7b36'],grey:['#557a3a','#4b6d33']}[kind];
 for(let i=0;i<19;i++){g.fillStyle=i%2?pal[0]:pal[1];g.fillRect(i*w/19,0,w/19+1,c.height)}
 for(let i=0;i<140;i++){const x=Math.random()*w,y=Math.random()*c.height,r=(2+Math.random()*9)*k;const gr=g.createRadialGradient(x,y,0,x,y,r);const d=Math.random()<.5;gr.addColorStop(0,d?'rgba(30,50,20,.10)':'rgba(150,180,90,.07)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
 g.fillStyle=g.createPattern(noiseTile(),'repeat');g.fillRect(0,0,w,c.height);
 for(const [x,y,rx,ry] of [[11,34,6,9],[94,34,6,9],[52.5,34,4,6],[2.5,34,3,5],[102.5,34,3,5]]){g.save();g.translate(x*k,y*k);g.scale(rx,ry);const gr=g.createRadialGradient(0,0,0,0,0,k);gr.addColorStop(0,'rgba(120,105,60,.22)');gr.addColorStop(1,'rgba(120,105,60,0)');g.fillStyle=gr;g.fillRect(-k,-k,2*k,2*k);g.restore()}
 g.strokeStyle='rgba(236,240,232,.88)';g.lineWidth=.12*k;const L=(x,y)=>[x*k,y*k];
 g.strokeRect(...L(0,0),PW*k,PH*k);g.beginPath();g.moveTo(...L(52.5,0));g.lineTo(...L(52.5,68));g.stroke();
 g.beginPath();g.arc(...L(52.5,34),9.15*k,0,7);g.stroke();g.fillStyle='rgba(236,240,232,.9)';g.beginPath();g.arc(...L(52.5,34),.25*k,0,7);g.fill();
 for(const s of [0,1]){const x0=s?PW:0,d=s?-1:1;g.strokeRect(...L(s?PW-16.5:0,13.84),16.5*k,40.32*k);g.strokeRect(...L(s?PW-5.5:0,24.84),5.5*k,18.32*k);
  g.beginPath();g.arc(...L(x0+d*11,34),.2*k,0,7);g.fill();g.beginPath();g.arc(...L(x0+d*11,34),9.15*k,s?Math.PI-.93:-.93,s?Math.PI+.93:.93);g.stroke()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return CACHE[key]=t}
function adTex(){if(CACHE.ad)return CACHE.ad;const c=canvas(4096,96),g=c.getContext('2d');
 const ads=[['HLIÐARLÍNAN','#13204a'],['SPARKVARPIÐ','#3b1a7a'],['PYLSUVAGNINN','#8f1b1b'],['MÁVAVARNIR EHF.','#0e5e73'],['KLEINUR & KAKÓ','#165a30'],['SIGGI SÓFI SPÁIR','#8a5a00'],['LÚLLI LÍNUVÖRÐUR','#1d4ed8']];
 let x=0,i=0;while(x<c.width){const [txt,col]=ads[i%ads.length];g.font='800 52px Helvetica,Arial';const w=g.measureText(txt).width+200;g.fillStyle=col;g.fillRect(x,0,w,96);g.fillStyle='#fff';g.textBaseline='middle';g.fillText(txt,x+100,50);x+=w;i++}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;return CACHE.ad=t}
function crowdTex(len,rows,seat,home,fill,hq){
 const ppm=hq?30:16,c=canvas(Math.min(8192,Math.round(len*ppm)),Math.round(rows*.85*ppm)),g=c.getContext('2d');
 g.fillStyle=seat;g.fillRect(0,0,c.width,c.height);const rowH=c.height/rows;
 for(let r=0;r<rows;r++){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,r*rowH,c.width,rowH*.18)}
 const aisle=c.width/Math.max(1,Math.round(len/14));
 const cloth=['#1b1d22','#24272e','#2e323a','#3a3f48','#4a4f58','#5d6470','#1f2a3a','#2b2a28','#5a4a3a','#7d7f85','#c9ccd1'],skin=['#e9c4a2','#c99a74','#8a5e40','#5c3b28','#d7ab86'];
 for(let r=0;r<rows;r++)for(let x=0;x<c.width;x+=ppm*.5){if(x%aisle<ppm*1.1||Math.random()>fill)continue;
  const px=x+(Math.random()-.5)*ppm*.25,py=r*rowH+rowH*.15+(Math.random()-.5)*rowH*.12;
  g.fillStyle=Math.random()<.22?home[Math.floor(Math.random()*home.length)]:cloth[Math.floor(Math.random()*cloth.length)];g.fillRect(px,py+rowH*.28,ppm*.42,rowH*.62);
  g.fillStyle=skin[Math.floor(Math.random()*5)];g.fillRect(px+ppm*.09,py,ppm*.24,rowH*.26)}
 {const sh=g.createLinearGradient(0,0,0,c.height);sh.addColorStop(0,'rgba(0,0,0,.45)');sh.addColorStop(.5,'rgba(0,0,0,.12)');sh.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sh;g.fillRect(0,0,c.width,c.height)}
 for(let x=0;x<c.width;x+=aisle){g.fillStyle='rgba(120,125,135,.4)';g.fillRect(x,0,ppm*.9,c.height)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16),r=n>>16&255,g=n>>8&255,b=n&255;const m=v=>Math.round(v*f).toString(16).padStart(2,'0');return '#'+m(r)+m(g)+m(b)};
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

function build(host,opt){
 seed=opt.seed||7;const hq=G.R3.quality()!=='low';
 const wx=opt.wx||{kind:'clear',night:false},night=!!wx.night,grey=wx.kind!=='clear';
 const R=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 R.setPixelRatio(1);const QS=hq?1:.6;R.shadowMap.enabled=hq;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=night?.95:1;R.outputColorSpace=T.SRGBColorSpace;
 const el=R.domElement;el.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';host.prepend(el);
 const S=new T.Scene(),P=(x,y,h=0)=>new T.Vector3(x-PW/2,h,y-PH/2);
 {const c=canvas(2,256),g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);
  if(night){gr.addColorStop(0,'#05070c');gr.addColorStop(1,'#1a2131')}else if(grey){gr.addColorStop(0,'#7d8a97');gr.addColorStop(1,'#c3ccd4')}else{gr.addColorStop(0,'#86a9c9');gr.addColorStop(1,'#dbe5ee')}
  g.fillStyle=gr;g.fillRect(0,0,2,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;S.background=t}
 S.fog=new T.Fog(night?0x10141d:grey?0xaeb8c2:0xc7d1da,wx.kind==='fog'?40:220,wx.kind==='fog'?200:1600);
 S.add(new T.HemisphereLight(night?0xa9b8d2:0xdfe9f3,0x3b4a2a,night?.55:(grey?1.25:1.1)));
 const key=new T.DirectionalLight(night?0xfff4e2:0xfff3e2,night?.9:(grey?1.0:2.0));key.position.set(night?8:-60,night?110:80,night?20:-70);
 if(hq){key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-65,right:65,top:45,bottom:-45,near:10,far:300});key.shadow.bias=-.0004}S.add(key);
 // ---- völlur ----
 const pitch=new T.Mesh(new T.PlaneGeometry(PW,PH),new T.MeshStandardMaterial({map:grassTex(night?'night':grey?'grey':'day',hq),roughness:wx.kind==='rain'||wx.kind==='sleet'?.55:.95}));pitch.rotation.x=-Math.PI/2;pitch.receiveShadow=true;S.add(pitch);
 const apron=new T.Mesh(new T.PlaneGeometry(PW+40,PH+34),new T.MeshStandardMaterial({color:night?0x3f6a2f:0x4c7a36,roughness:.98}));apron.rotation.x=-Math.PI/2;apron.position.y=-.02;apron.receiveShadow=true;S.add(apron);
 const AT=adTex();
 for(const [x,z,w,ry] of [[0,-PH/2-3.5,PW+12,0],[-PW/2-5,0,PH+6,Math.PI/2],[PW/2+5,0,PH+6,-Math.PI/2]]){const t=AT.clone();t.repeat.set(w/60,1);t.needsUpdate=true;
  const m=new T.Mesh(new T.BoxGeometry(w,.9,.2),new T.MeshStandardMaterial({color:0x000000,emissive:0xffffff,emissiveMap:t,emissiveIntensity:night?.95:.75}));m.position.set(x,.45,z);m.rotation.y=ry;S.add(m)}
 // ---- stúkur eftir stærð vallar ----
 const cap=opt.cap||5000,fill=G.clamp(opt.fill??.7,.1,1),hc=opt.homeCol||'#c8102e',home=[hc,shade(hc,.8),shade(hc,1.1>1?1:1),'#f8fafc'],seat=shade(hc,.32);
 const tier=(len,rows,y0,dz0,z,ry=0,x=0,f=fill)=>{const rowD=.8,rowH=.42,depth=rows*rowD,h=rows*rowH,g=new T.Group();
  const m=new T.Mesh(new T.PlaneGeometry(len,Math.hypot(depth,h)),new T.MeshStandardMaterial({map:crowdTex(len,rows,seat,home,f,hq),roughness:1}));m.rotation.x=-Math.atan2(h,depth);m.position.set(0,y0+h/2,-dz0-depth/2);g.add(m);
  const fr=new T.Mesh(new T.BoxGeometry(len,y0+.9,.3),new T.MeshStandardMaterial({color:0x4a5059,roughness:.8}));fr.position.set(0,(y0+.9)/2,-dz0+.1);g.add(fr);
  const back=new T.Mesh(new T.BoxGeometry(len,y0+h+5,.5),new T.MeshStandardMaterial({color:0x2a3038}));back.position.set(0,(y0+h+5)/2,-dz0-depth-.4);g.add(back);
  g.position.set(x,0,z);g.rotation.y=ry;S.add(g);return {h:y0+h,d:dz0+depth}};
 const big=cap>=25000,mid=cap>=6000;
 if(big){const lo=tier(PW+40,26,1.4,1,-PH/2-5),up=tier(PW+40,22,lo.h+4,lo.d+3,-PH/2-5,0,0,fill*.95);
  const roof=new T.Mesh(new T.BoxGeometry(PW+44,1,30),new T.MeshStandardMaterial({color:0x2a3140,metalness:.4,roughness:.5}));roof.position.set(0,up.h+5,-PH/2-5-up.d+8);S.add(roof);
  tier(PH+20,30,1.4,1,0,Math.PI/2,-PW/2-6);tier(PH+20,30,1.4,1,0,-Math.PI/2,PW/2+6)}
 else if(mid){const t=tier(PW+20,20,1.2,1,-PH/2-5);const roof=new T.Mesh(new T.BoxGeometry(PW+22,.6,16),new T.MeshStandardMaterial({color:0x4b5563,metalness:.3,roughness:.6}));roof.position.set(0,t.h+4,-PH/2-5-t.d+6);S.add(roof);
  tier(PH,12,1,1,0,Math.PI/2,-PW/2-6,fill*.8);tier(PH,12,1,1,0,-Math.PI/2,PW/2+6,fill*.8)}
 else{const t=tier(66,12,1.1,1,-PH/2-6,0,0,Math.min(1,fill*.9));const roof=new T.Mesh(new T.BoxGeometry(68,.5,12),new T.MeshStandardMaterial({color:0x5b6573,metalness:.3,roughness:.6}));roof.position.set(0,t.h+4,-PH/2-6-t.d+4);S.add(roof);
  // litlir vellir: lág stæði bak við mörkin, eins og á mörgum völlum á Norðurlöndum
  tier(PH-24,4,.35,3,0,Math.PI/2,-PW/2-7,Math.min(.8,fill*.55));tier(PH-24,4,.35,3,0,-Math.PI/2,PW/2+7,Math.min(.8,fill*.45));
  const field=new T.Mesh(new T.PlaneGeometry(1600,900),new T.MeshStandardMaterial({color:night?0x26331f:0x52653a,roughness:1}));field.rotation.x=-Math.PI/2;field.position.set(0,-.06,-420);S.add(field);
  if(opt.country==='isl'||opt.country==='nor'){const mt=new T.MeshStandardMaterial({color:night?0x1e2530:0x56606a,roughness:1,flatShading:true}),sn=new T.MeshStandardMaterial({color:night?0x8a96a6:0xe6ebf0,roughness:1,flatShading:true});
   for(const [x,z,r,h] of [[-300,-520,260,190],[-40,-580,300,240],[240,-540,250,170],[480,-600,280,210]]){const geo=new T.ConeGeometry(r,h,9,4),pos=geo.attributes.position;for(let i=0;i<pos.count;i++)if(pos.getY(i)>-h/2+1)pos.setX(i,pos.getX(i)+(rnd()-.5)*r*.18);geo.computeVertexNormals();
    const m=new T.Mesh(geo,mt);m.position.set(x,h/2-8,z);S.add(m);const s=new T.Mesh(new T.ConeGeometry(r*.3,h*.3,9),sn);s.position.set(x,h-h*.15-8,z);S.add(s)}}}
 // ---- flóðljós: lýsa völlinn í myrkri ----
 const glow=(()=>{const c=canvas(128,128),g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,250,235,1)');gr.addColorStop(.25,'rgba(255,240,210,.45)');gr.addColorStop(1,'rgba(255,240,210,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
 const fl=big?[[-62,-48,46],[62,-48,46],[-62,48,46],[62,48,46]]:mid?[[-60,-44,34],[60,-44,34],[-60,44,34],[60,44,34]]:[[-58,-42,24],[58,-42,24],[-58,42,24],[58,42,24]];
 for(const [x,z,hh] of fl){
  const pole=new T.Mesh(new T.CylinderGeometry(.45,.8,hh,10),new T.MeshStandardMaterial({color:0x64748b,metalness:.5,roughness:.5}));pole.position.set(x,hh/2,z);S.add(pole);
  const bank=new T.Group();for(let i=0;i<4;i++)for(let j=0;j<3;j++){const l=new T.Mesh(new T.BoxGeometry(1.3,1,.35),new T.MeshBasicMaterial({color:night?0xfffbea:0x9ca3af}));l.position.set((i-1.5)*1.5,(j-1)*1.2,0);bank.add(l)}
  bank.position.set(x,hh+1,z);bank.lookAt(0,0,0);S.add(bank);
  if(night){const sp=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xfff4d6,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));sp.scale.set(26,26,1);sp.position.set(x,hh+1,z);S.add(sp);
   const L=new T.SpotLight(0xfff3dc,big?38:mid?30:23,300,.95,1,.6);L.position.set(x,hh+1,z);L.target.position.set(x*.15,0,z*.15);S.add(L,L.target);
   const len=Math.hypot(x,hh,z),cone=new T.Mesh(new T.ConeGeometry(15,len,20,1,true),new T.MeshBasicMaterial({color:0xfff1d0,transparent:true,opacity:wx.kind==='rain'||wx.kind==='sleet'||wx.kind==='snow'||wx.kind==='fog'?.016:.008,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
   cone.position.set(x/2,hh/2,z/2);cone.lookAt(x,hh+1,z);cone.rotateX(-Math.PI/2);if(wx.kind==='fog')S.add(cone)}} // ljósgeislar sjást aðeins í þoku
 // ---- mörk ----
 const goal=(x0,d)=>{const g=new T.Group(),mat=new T.MeshStandardMaterial({color:0xf8fafc,roughness:.3});
  const post=(x,y,z,h,rx=0)=>{const m=new T.Mesh(new T.CylinderGeometry(.06,.06,h,12),mat);m.position.set(x,y,z);m.rotation.x=rx;m.castShadow=true;g.add(m)};
  post(0,1.22,-3.66,2.44);post(0,1.22,3.66,2.44);post(0,2.44,0,7.32,Math.PI/2);
  const nc=canvas(32,32),ng=nc.getContext('2d');ng.strokeStyle='rgba(255,255,255,.75)';ng.lineWidth=2;ng.strokeRect(0,0,32,32);
  const mk=(rx,ry)=>{const t=new T.CanvasTexture(nc);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);return new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.8})};
  const back=new T.Mesh(new T.PlaneGeometry(7.32,2.44),mk(40,13));back.position.set(d*2,1.22,0);back.rotation.y=Math.PI/2;g.add(back);
  for(const s of [-1,1]){const side=new T.Mesh(new T.PlaneGeometry(2,2.44),mk(11,13));side.position.set(d,1.22,s*3.66);g.add(side)}
  const top=new T.Mesh(new T.PlaneGeometry(2,7.32),mk(11,40));top.rotation.x=Math.PI/2;top.position.set(d,2.44,0);g.add(top);g.position.copy(P(x0,34));S.add(g)};
 goal(0,-1);goal(PW,1);
 // ---- leikmenn ----
 // líkamshlutar: raunhæfari hlutföll (axlir, háls, hendur, lagaðir fótleggir) en samt léttir í teikningu
 const lathe=(pts,seg=16)=>new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),seg);
 const GEO={th:new T.CylinderGeometry(.1,.072,.44,10),sh:new T.CylinderGeometry(.07,.046,.44,10),calf:new T.SphereGeometry(.075,10,8),
  arm:new T.CylinderGeometry(.058,.045,.3,8),fa:new T.CylinderGeometry(.045,.036,.27,8),hand:new T.SphereGeometry(.047,8,6),
  shorts:lathe([[.0,0],[.175,0],[.19,.05],[.2,.2],[.185,.28],[.0,.28]],14),
  torso:lathe([[.0,0],[.165,0],[.175,.1],[.168,.24],[.2,.4],[.235,.5],[.225,.57],[.17,.62],[.07,.66],[.0,.66]],18),
  neck:new T.CylinderGeometry(.055,.062,.12,10),head:new T.SphereGeometry(.105,18,14),ear:new T.SphereGeometry(.026,6,5),nose:new T.ConeGeometry(.02,.05,6),
  hair:new T.SphereGeometry(.112,16,8,0,Math.PI*2,0,Math.PI*.52),buzz:new T.SphereGeometry(.108,16,8,0,Math.PI*2,0,Math.PI*.42),
  afro:new T.SphereGeometry(.15,14,10),quiff:new T.BoxGeometry(.13,.07,.16),bun:new T.SphereGeometry(.05,8,6),beard:new T.SphereGeometry(.1,12,8,0,Math.PI*2,Math.PI*.55,Math.PI*.45),
  sockTop:new T.CylinderGeometry(.071,.07,.05,10),boot:new T.BoxGeometry(.095,.075,.27),sole:new T.BoxGeometry(.1,.02,.28)};
 const SKN=[0xf1cdb0,0xe8c3a0,0xd29d78,0xb07a55,0x8a5a3c,0x6a4430,0x4b2f20],HAIR=[0x16130f,0x2e2016,0x5a3a22,0x8c6239,0xb8955a,0xd9c08a,0x0b0b0b,0x7a2e14];
 const BOOTS=[0x0f0f0f,0x0f0f0f,0xf8fafc,0xff3b8b,0x22d3ee,0xfacc15,0xff6a00,0x7c3aed,0x16a34a].map(c=>new T.MeshStandardMaterial({color:c,roughness:.35,metalness:.1}));
 const soleM=new T.MeshStandardMaterial({color:0x1f2937,roughness:.6}),noseShade=k=>k;
 const limb=(geo,mat,len)=>{const g=new T.Group(),m=new T.Mesh(geo,mat);m.position.y=-len/2;m.castShadow=hq;g.add(m);return g};
 const SKT=[0xffffff,0xf6e2d2,0xe2bd9c,0xb58466,0x8a6048,0x5f4232];
 const hex=c=>typeof c==='number'?c:new T.Color(c||'#ffffff').getHex();
 // búningamynstur (rendur, gjarðir, helmingar, borði) teiknað í skyggingunni út frá líkamsstöðu
 // treyjunnar í grunnstöðu – óháð UV-korti líkansins
 const PATS={stripes:1,pinstripes:2,hoops:3,halves:4,sash:5};
 function kitPattern(mat,kit){const id=PATS[kit.pat]||0;if(!id)return;const trim=new T.Color(hex(kit.trim||'#ffffff'));
  mat.customProgramCacheKey=()=>'kitpat';
  mat.onBeforeCompile=sh=>{sh.uniforms.uPat={value:id};sh.uniforms.uTrim={value:trim};
   sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vKB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvKB=position;');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vKB;uniform int uPat;uniform vec3 uTrim;').replace('#include <map_fragment>',`#include <map_fragment>
    float km=0.;vec3 q=vKB;
    if(uPat==1)km=step(.5,fract(q.x*10.+.25));
    else if(uPat==2)km=step(.86,fract(q.x*18.+.43));
    else if(uPat==3)km=step(.5,fract(q.y*9.));
    else if(uPat==4)km=step(0.,q.x);
    else if(uPat==5)km=1.-smoothstep(.035,.05,abs(q.y-1.2-1.25*q.x)/1.6);
    km*=smoothstep(.05,.07,1.53-q.y);
    diffuseColor.rgb=mix(diffuseColor.rgb,sampledDiffuseColor.rgb*uTrim,km);`)}}
 function makeHQ(kit,num,gkCol,skinHex,hairHex,id){
  const o=HQ.SU.clone(HQ.tpl),gk=!!gkCol,shirtC=gk?hex(gkCol):hex(kit.main),shortsC=gk?0x161616:hex(kit.shortsCol||kit.trim),sockC=gk?hex(gkCol):hex(kit.sockCol||kit.main);
  const skin=SKT[Math.floor(hh(id,1)*SKT.length)],hc=Math.floor(hh(id,2)*HQ.HC.length),buzz=hh(id,3)<.35,br=hh(id,4),beard=br<.2?2:br<.5?1:0;
  o.traverse(m=>{if(!m.isMesh)return;m.castShadow=hq;m.receiveShadow=hq;m.frustumCulled=false;const mat=m.material.clone();m.material=mat;const n=m.name||'';
   if(/Shirt/.test(n)){mat.color.set(shirtC);mat.map=HQ.blank;if(!gk&&kit.pat&&kit.pat!=='plain')kitPattern(mat,kit)}else if(/Shorts/.test(n))mat.color.set(shortsC);else if(/Socks/.test(n))mat.color.set(sockC);
   else if(/Body/.test(n)){mat.color.set(skin);mat.map=HQ.face(HQ.HC[hc],beard,buzz)}else if(/Hair/.test(n)){m.visible=!buzz;if(HQ.hairTex[hc])mat.map=HQ.hairTex[hc]}});
  {const nm=o.getObjectByName('hqNum');if(nm){const lum=new T.Color(shirtC),l=lum.r*.3+lum.g*.59+lum.b*.11;nm.material=nm.material.clone();if(num!==''&&num!=null){nm.material.map=HQ.numTex(num,l>.55?'#1f2937':'#f8fafc');nm.visible=true}else nm.visible=false}}
  const sc=(1.8+(hh(id,5)-.4)*.13)/HQ.hgt;o.scale.setScalar(sc);
  const g=new T.Group();g.add(o);S.add(g);
  const mx=new T.AnimationMixer(o),act={};for(const k of Object.keys(HQ.A))act[k]=mx.clipAction(HQ.A[k]);
  const cur=gk?'gkidle':'idle';act[cur].play();act[cur].time=hh(id,6)*HQ.A[cur].duration;
  const bone=nm=>{let r=null;o.traverse(b=>{if(b.isBone&&new RegExp(nm+'$').test(b.name))r=b});return r};
  return {g,hq:true,gk,mx,act,cur,one:null,armL:bone('LeftArm'),armR:bone('RightArm'),x:null,y:null,face:0,sp:0,cd:0}}
 function hqAnimate(p,x,y,dt,o){
  const ox=p.x??x,oy=p.y??y,dx=x-ox,dy=y-oy,v=Math.hypot(dx,dy)/Math.max(dt,1e-3);p.x=x;p.y=y;p.v=(p.v||0)+(v-(p.v||0))*.2;
  // hlaupastefna miðað við boltann: fram á við, aftur á bak (snýr að boltanum) eða til hliðar
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),bAng=o&&o.ball?Math.atan2(o.ball.x-x,o.ball.y-y):p.face||0,mAng=v>.4?Math.atan2(dx,dy):bAng;
  let loco='fwd',want=mAng;const rel=wrap(mAng-bAng),spv=p.v||0;
  if(!p.gk&&v>.4&&spv<4.2&&Math.abs(rel)>2.25){loco='back';want=bAng}
  else if(!p.gk&&v>.4&&spv<3.6&&Math.abs(rel)>1.05){loco=(-dx*Math.cos(bAng)+dy*Math.sin(bAng))>0?'right':'left';want=bAng}
  else if(v<=.4)want=bAng;
  p.face=(p.face??want)+wrap(want-(p.face??want))*Math.min(1,dt*9);p.loco=loco;
  const now=performance.now();
  if(p.one&&now>p.one.until){p.act[p.one.name].fadeOut(.2);p.one=null;p.cur=null;p.g.scale.x=1}
  // fögnuður: markaskorarinn dansar (eitt af fögnunum), sumir samherjar líka, hinir fagna með hendur upp
  if(o&&o.cel){if(!p.celName){const D=Object.keys(p.act).filter(k=>/^cel_/.test(k));p.celName=D.length&&(o.scorer||Math.random()<.45)?D[Math.floor(Math.random()*D.length)]:'none';
    if(p.celName!=='none'){if(p.one){p.act[p.one.name].fadeOut(.15);p.one=null}if(p.cur)p.act[p.cur].fadeOut(.3);const a=p.act[p.celName],flip=/flip/.test(p.celName);a.reset();if(flip){a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true}else a.setLoop(T.LoopRepeat,Infinity);a.timeScale=1;a.time=o.scorer?0:Math.random()*2;a.fadeIn(.3).play();p.cur=p.celName}}}
  else if(p.celName){if(p.celName!=='none'){p.act[p.celName].fadeOut(.3);p.cur=null}p.celName=null}
  if(!p.one&&!(p.celName&&p.celName!=='none')){const sp=p.v,want=o&&o.cel?'idle':p.gk?(sp<1.8?'gkidle':'jog'):sp<.9?'idle':p.loco==='back'&&p.act.jogback?'jogback':p.loco==='right'&&p.act.strafeR?'strafeR':p.loco==='left'&&p.act.strafeL?'strafeL':'jog';
   if(want!==p.cur){if(p.cur)p.act[p.cur].fadeOut(.25);p.act[want].reset().fadeIn(.25).play();p.cur=want}
   const a=p.act[p.cur];a.timeScale=p.cur==='jog'?G.clamp(sp/3.4,.75,1.75):/jogback|strafe/.test(p.cur)?G.clamp(sp/2.6,.7,1.4):1}
  p.mx.update(dt*((o&&o.ts)||1));
  // fögnuður: hendur upp og hopp (ofan á hreyfinguna)
  if(o&&o.cel&&p.celName==='none'&&p.armL&&p.armR){p.armL.rotation.set(0,0,-.2);p.armR.rotation.set(0,0,.2);p.armL.rotateX(-2.4);p.armR.rotateX(-2.4)}
  // tæklingar og markmannsstökk: líkaminn skýst fram/til hliðar og nær svo aftur í stöðu sína
  let lx=x,ly=y;if(p.lunge){const L=p.lunge,f=(now-L.t0)/Math.max(1,L.dur);if(f>=1||!p.one)p.lunge=null;else{const off=L.dist*G.clamp(f/.35,0,1)**.7*(1-G.clamp((f-.68)/.32,0,1)**2);lx+=Math.sin(L.ang)*off;ly+=Math.cos(L.ang)*off}}
  const v3=P(lx,ly);p.g.position.set(v3.x,o&&o.cel&&p.celName==='none'?(o.jump||0):0,v3.z);p.g.rotation.set(0,p.face,0)}
 function oneShot(p,name,rate=1.5,start=.18,ts=1){if(!p||!p.hq||p.one||!p.act[name]||performance.now()<p.cd)return;const a=p.act[name],d=HQ.A[name].duration;
  a.reset();a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;a.timeScale=rate;a.time=d*start;a.fadeIn(.08).play();if(p.cur)p.act[p.cur].fadeOut(.08);
  p.one={name,until:performance.now()+(d*(1-start)/rate-.15)/ts*1000};p.cd=performance.now()+900}
 function makePlayer(kit,num,gkCol,skinHex,hairHex,id=1){
  if(G.R3.quality()==='ultra'&&HQ)return makeHQ(kit,num,gkCol,skinHex,hairHex,id);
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
  const hm=new T.MeshStandardMaterial({color:hairHex,roughness:.95}),style=Math.floor(h(2)*6);
  const add=(geo,sx,sy,sz,y,z=0)=>{const m=new T.Mesh(geo,hm);m.scale.set(sx,sy,sz);m.position.set(0,y,z);headG.add(m);return m};
  if(style===0)add(GEO.hair,.9,1.05,.99,.012);
  else if(style===1)add(GEO.buzz,.89,1.04,.98,.008);
  else if(style===2){add(GEO.buzz,.89,1.04,.98,.008);add(GEO.quiff,1,1,1,.105,.01)}
  else if(style===3)add(GEO.afro,.9,.88,.92,.045,-.01);
  else if(style===4){add(GEO.hair,.9,1.05,.99,.012);add(GEO.bun,1,1,1,.1,-.08)}
  if(h(3)<.3){const bd=new T.Mesh(GEO.beard,hm);bd.scale.set(.87,1.08,.97);headG.add(bd)}
  const arm=side=>{const A=new T.Group();A.position.set(side*.215,1.5,0);const u=limb(GEO.arm,shirt,.3),f=limb(GEO.fa,gkCol?socks:skin,.27);f.position.y=-.3;u.add(f);
   const hd=new T.Mesh(GEO.hand,glove);hd.scale.set(.85,1.2,.7);hd.position.y=-.29;f.add(hd);A.add(u);body.add(A);return {A,f}};
  const aL=arm(-1),aR=arm(1);
  const sc=.95+h(4)*.1;g.scale.set(sc,sc,sc); // hæð leikmanna mismunandi
  S.add(g);return {g,body,headG,L,R:Rr,aL,aR,ph:rnd()*6,x:null,y:null,face:0,sp:0}}
 const players=new Map();
 const ball=new T.Mesh(new T.SphereGeometry(.13,16,12),new T.MeshStandardMaterial({color:0xffffff,roughness:.35}));ball.castShadow=hq;S.add(ball);
 // dómarar (til skrauts): dómari fylgir boltanum, línuverðir á hliðarlínum
 const refKit={main:'#22d3ee',trim:'#0f172a',pat:'plain',shortsCol:'#111111'};
 const ref=makePlayer(refKit,'',null,SKN[1],HAIR[0],901),lin1=makePlayer(refKit,'',null,SKN[0],HAIR[2],902),lin2=makePlayer(refKit,'',null,SKN[3],HAIR[1],903);
 ref.x=52.5;ref.y=30;lin1.x=40;lin1.y=-1;lin2.x=65;lin2.y=PH+1;
 // ---- myndavél ----
 const cam=new T.PerspectiveCamera(26,1.5,.5,4000);const camS={x:52.5,fov:26,close:0};
 let W=0,H=0;
 function resize(w,h){if(w===W&&h===H)return;W=w;H=h;R.setSize(Math.round(w*QS),Math.round(h*QS),false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 function animate(p,x,y,dt,o){
  if(p.hq)return hqAnimate(p,x,y,dt,o);
  const ox=p.x??x,oy=p.y??y,dx=x-ox,dy=y-oy,v=Math.hypot(dx,dy)/Math.max(dt,1e-3);p.x=x;p.y=y;
  p.sp+=(Math.min(1,v/7)-p.sp)*.25;p.ph+=dt*(4+p.sp*9);
  if(v>.4)p.face=Math.atan2(dx,dy);else if(o&&o.ball){p.face=Math.atan2(o.ball.x-x,o.ball.y-y)}
  const s=Math.sin(p.ph),a=.12+p.sp*.6;
  if(o&&o.cel){p.L.th.rotation.x=0;p.R.th.rotation.x=0;p.L.shin.rotation.x=.1;p.R.shin.rotation.x=.1;p.aL.A.rotation.set(0,0,-2.6);p.aR.A.rotation.set(0,0,2.6);p.aL.f.rotation.x=0;p.aR.f.rotation.x=0;if(p.body)p.body.rotation.y=0;p.g.position.y=o.jump||0}
  else{p.L.th.rotation.x=s*a;p.R.th.rotation.x=-s*a;p.L.shin.rotation.x=Math.max(0,-s)*a*1.6+.08;p.R.shin.rotation.x=Math.max(0,s)*a*1.6+.08;
   p.aL.A.rotation.set(-s*a*.85,0,-.12-p.sp*.05);p.aR.A.rotation.set(s*a*.85,0,.12+p.sp*.05);p.aL.f.rotation.x=-.5-p.sp*.75;p.aR.f.rotation.x=-.5-p.sp*.75;
   // hlaupastíll: hallar sér fram á spretti, hoppar örlítið í hverju skrefi og snýr öxlum á móti skrefunum
   p.g.position.y=Math.abs(Math.cos(p.ph))*.045*p.sp;if(p.body)p.body.rotation.y=s*.12*p.sp;if(p.headG)p.headG.rotation.y=-s*.08*p.sp}
  const v3=P(x,y);p.g.position.x=v3.x;p.g.position.z=v3.z;p.g.rotation.set(p.sp*.16,p.face,0,'YXZ')}
 let last=performance.now(),prevB=null,prevBV=0;
 let lastBall=null;const DIVE_SIDE=globalThis.__DS||1;
 function render(st){ // st:{list,ball,kits,gk,celeb,focus,m}
  if(st.ball)lastBall=st.ball;
  const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
  const seen=new Set();
  for(const it of st.list){const o=it.o;let p=players.get(o);
   if(!p){const kit=st.kits[o.t],gk=o.pos==='GK';p=makePlayer(kit,st.num(o),gk?(Array.isArray(st.gk)?st.gk[o.t]:st.gk):null,SKN[(o.pl.id*7)%SKN.length],HAIR[(o.pl.id*3)%HAIR.length],o.pl.id);players.set(o,p)}
   seen.add(o);p.g.visible=true;const cel=st.celeb&&st.celeb.team===o.t;
   animate(p,it.x,it.y,dt,{ball:st.ball,ts:st.ts||1,cel,scorer:cel&&o.pl.id===st.celeb.by,jump:cel&&o.pl.id===st.celeb.by?Math.abs(Math.sin(now/110))*.45:cel?Math.abs(Math.sin(now/160+o.pl.id))*.15:0})}
  for(const [o,p] of players)if(!seen.has(o))p.g.visible=false;
  const b=st.ball;ball.position.copy(P(b.x,b.y,.13+(b.z||0)));
  // spyrnur koma nú frá atburðum leiksins (sending, skot, hreinsun), ekki frá hraðabreytingum boltans
  // dómarar
  const rx=G.clamp(b.x+(b.y<34?-8:8)*0,15,90),ry=G.clamp(b.y+(b.y<34?10:-10),8,60);animate(ref,ref.x+(rx-ref.x)*.02,ref.y+(ry-ref.y)*.02,dt,{ball:b});
  animate(lin1,lin1.x+(G.clamp(b.x,52.5,104)-lin1.x)*.04,-1.2,dt,{ball:b});animate(lin2,lin2.x+(G.clamp(b.x,1,52.5)-lin2.x)*.04,PH+1.2,dt,{ball:b});
  // myndavél: aðalmyndavél við miðlínu sem snýst með boltanum; nærmynd í fagni
  const f=st.focus||b;const close=st.celeb&&st.celeb.hold&&!RM()?1:0;camS.close+=(close-camS.close)*.06;
  if(st.snap){camS.x=G.clamp(f.x,8,PW-8);camS.close=close}
  camS.x+=(G.clamp(f.x,8,PW-8)-camS.x)*.05;const off=Math.abs(camS.x-52.5)/52.5;
  const wantFov=26-off*5;if(st.snap)camS.fov=wantFov;camS.fov+=(wantFov-camS.fov)*.05;
  const far=new T.Vector3(0,23,PH/2+42),tgt=P(camS.x,Math.min(34,f.y)*.5+20*.5,0);
  let pos=far,look=tgt,fov=camS.fov;
  // endursýning: lág myndavél á ská aftan við markið sem fylgir boltanum
  // vítaspyrna: myndavélin fer aftur fyrir skyttuna og horfir á markið
  if(st.pen&&!st.rep&&!(st.celeb&&st.celeb.hold)){if(!camS.pp)camS.pgx=b.x>52.5?PW:0;const gx=camS.pgx,d=gx?-1:1,want=P(gx+d*25,PH/2+3.5,3.2);
   if(!camS.pp||st.snap)camS.pp=want.clone();camS.pp.lerp(want,.07);pos=camS.pp;look=P(gx,PH/2,1.3);fov=30}else camS.pp=null;
  if(st.rep&&st.rep.gx!=null&&!camS.rp)camS.alt=!camS.alt;
  // endursýning til skiptis: sjónvarpshorn frá hliðarlínunni (lágt, nálægt) eða á ská aftan við markið
  if(st.rep&&st.rep.gx!=null&&camS.alt){const want=P(b.x+(st.rep.gx>52?-5:5),-9,5.5);
   if(!camS.rp||st.snap)camS.rp=want.clone();camS.rp.lerp(want,.1);pos=camS.rp;look=P(b.x,b.y,1);fov=30}
  else if(st.rep&&st.rep.gx!=null){const gx=st.rep.gx,sx=gx>52?gx+9:gx-9;const want=P(sx,PH/2+(b.y>PH/2?-16:16),6.5);
   if(!camS.rp||st.snap)camS.rp=want.clone();camS.rp.lerp(want,.08);pos=camS.rp;look=P(b.x+(gx>52?-6:6),b.y,1);fov=34}
  else camS.rp=null;
  if(camS.close>.01&&st.celeb){const sc=st.list.find(i=>i.o.pl.id===st.celeb.by)||{x:f.x,y:f.y};const near=P(sc.x+(sc.x>52?-14:14),sc.y+12,3.5),lk=P(sc.x,sc.y,1.1);
   pos=far.clone().lerp(near,camS.close);look=tgt.clone().lerp(lk,camS.close);fov=camS.fov+(28-camS.fov)*camS.close}
  if(st.debugCam){pos=P(...st.debugCam.pos);look=P(...st.debugCam.look);fov=st.debugCam.fov||30} // aðeins fyrir prófanir
  cam.position.copy(pos);cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(look);
  R.render(S,cam);
 }
 const tmp=new T.Vector3();
 function project(x,y,z=0){tmp.copy(P(x,y,z)).project(cam);if(tmp.z>1)return null;const sx=(tmp.x+1)/2*W,sy=(1-tmp.y)/2*H;tmp.copy(P(x,y,z+1)).project(cam);const sy2=(1-tmp.y)/2*H;return [sx,sy,Math.abs(sy-sy2)]}
 function dispose(){try{R.dispose();R.forceContextLoss&&R.forceContextLoss()}catch(e){}el.remove()}
 // atburðir úr leiknum (tækling, skalli, markvarsla, brot…) kalla fram réttar hreyfingar
 function action(pid,kind,extra){if(!HQ)return;let p=null,oo=null;for(const [o,q] of players)if(o.pl&&o.pl.id===pid){p=q;oo=o;break}if(!p||!p.hq)return;
  const pick=a=>{const b=a.filter(n=>p.act[n]);return b.length?b[(extra&&extra.seed!=null?extra.seed+pid:Math.floor(Math.random()*997))%b.length]:a[0]};
  const M={tackle:[['tackle','tackle2','tackle3'],1.35,.05],trip:[['trip'],1.2,.05],header:[['header','header2'],1.5,.15],save:[extra&&extra.easy?['catch','block','block2']:['dive','dive2'],1.25,.08],
   shot:[extra&&extra.high?['scissor']:extra&&extra.pen?['penalty']:extra&&extra.tech==='chip'?['kick3']:extra&&extra.tech==='volley'?['kick2']:(p.v||0)>3?['sprint']:['kick','kick2'],1.55,.2],throw:[['throw'],1.3,.1],place:[['place'],1.15,.12],pass:[extra&&extra.long?['kick','kick2']:['kick3','kick3','kick'],1.6,.22],clear:[['kick','kick2'],1.6,.2],skill:[['receive2','receive'],1.4,.05]}[kind];
  if(M){p.cd=0;if(p.one){p.act[p.one.name].fadeOut(.05);p.one=null}
   // markmaður kastar sér í átt að boltanum: speglum hreyfinguna ef boltinn er hinum megin
   p.g.scale.x=1;if(kind==='save'&&lastBall&&p.x!=null){const fx=Math.sin(p.face),fy=Math.cos(p.face),side=(lastBall.x-p.x)*fy-(lastBall.y-p.y)*fx;if(side*DIVE_SIDE<0)p.g.scale.x=-1}
   oneShot(p,pick(M[0]),M[1],M[2],(extra&&extra.ts)||1);
   if(p.one&&p.x!=null){const now=performance.now(),dur=p.one.until-now;
    if(kind==='tackle'||kind==='trip')p.lunge={t0:now,dur,dist:kind==='trip'?.7:1.5,ang:p.face};
    else if(kind==='save'&&!(extra&&extra.easy)&&lastBall)p.lunge={t0:now,dur,dist:G.clamp(Math.hypot(lastBall.x-p.x,lastBall.y-p.y)*.5,.6,2),ang:Math.atan2(lastBall.x-p.x,lastBall.y-p.y)}}}}
 return {render,resize,project,dispose,el,action};
}
})(globalThis.G);
