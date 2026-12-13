// Raunsætt 3D-útlit leikja (three.js). Ef WebGL eða three.js virkar ekki notar leikurinn eldra útlitið.
(function(G){
// minni hreyfing ef stýrikerfið biður um það (engin þysjun að markaskorara)
const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch{return false}};
'use strict';
let T=null,loading=null;
const PW=105,PH=68;
G.R3={
 ok:()=>!!T,
 load(){if(loading)return loading;loading=import('./vendor/three.module.min.js').then(m=>{T=m;return true}).catch(e=>{console.warn('3D óvirkt',e);T=false;return false});return loading},
 quality(){try{return localStorage.vs2q||'high'}catch(e){return 'high'}},
 create(host,opt){try{return build(host,opt)}catch(e){console.warn('3D villa',e);return null}}
};
let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const CACHE={};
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
 seed=opt.seed||7;const hq=G.R3.quality()==='high';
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
   const L=new T.SpotLight(0xfff3dc,big?620:mid?480:360,300,.7,.6,1.35);L.position.set(x,hh+1,z);L.target.position.set(x*.15,0,z*.15);S.add(L,L.target);
   const len=Math.hypot(x,hh,z),cone=new T.Mesh(new T.ConeGeometry(15,len,20,1,true),new T.MeshBasicMaterial({color:0xfff1d0,transparent:true,opacity:wx.kind==='rain'||wx.kind==='sleet'||wx.kind==='snow'||wx.kind==='fog'?.05:.022,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
   cone.position.set(x/2,hh/2,z/2);cone.lookAt(x,hh+1,z);cone.rotateX(-Math.PI/2);S.add(cone)}}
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
 const GEO={th:new T.CylinderGeometry(.085,.065,.44,8),sh:new T.CylinderGeometry(.062,.042,.44,8),arm:new T.CylinderGeometry(.045,.035,.3,6),fa:new T.CylinderGeometry(.036,.03,.27,6),
  shorts:new T.CylinderGeometry(.165,.15,.26,12),torso:new T.LatheGeometry([[.0,0],[.15,0],[.16,.14],[.155,.3],[.19,.47],[.2,.56],[.15,.62],[.0,.63]].map(([r,y])=>new T.Vector2(r,y)),16),
  head:new T.SphereGeometry(.105,14,10),hair:new T.SphereGeometry(.108,14,6,0,Math.PI*2,0,Math.PI*.5),boot:new T.BoxGeometry(.09,.07,.26)};
 const SKN=[0xe8c3a0,0xd29d78,0x9b6b4b,0x6a4430,0xf0cdb0],HAIR=[0x16130f,0x2e2016,0x5a3a22,0xb8955a,0x0b0b0b];
 const bootM=new T.MeshStandardMaterial({color:0x0f0f0f,roughness:.35});
 const limb=(geo,mat,len)=>{const g=new T.Group(),m=new T.Mesh(geo,mat);m.position.y=-len/2;m.castShadow=hq;g.add(m);return g};
 function makePlayer(kit,num,gkCol,skinHex,hairHex){
  const g=new T.Group(),skin=new T.MeshStandardMaterial({color:skinHex,roughness:.65}),shirt=new T.MeshStandardMaterial({map:shirtTex(kit,String(num),gkCol),roughness:.75});
  const shorts=new T.MeshStandardMaterial({color:gkCol?0x111111:kit.shortsCol||kit.trim,roughness:.8}),socks=new T.MeshStandardMaterial({color:gkCol||kit.main,roughness:.85});
  const leg=side=>{const H=new T.Group();H.position.set(side*.1,.94,0);const th=limb(GEO.th,skin,.44),shin=limb(GEO.sh,socks,.44);shin.position.y=-.44;th.add(shin);const b=new T.Mesh(GEO.boot,bootM);b.position.set(0,-.46,.06);shin.add(b);H.add(th);g.add(H);return {th,shin}};
  const L=leg(-1),Rr=leg(1);const sh=new T.Mesh(GEO.shorts,shorts);sh.position.y=.87;sh.castShadow=hq;g.add(sh);
  const torso=new T.Mesh(GEO.torso,shirt);torso.position.y=.96;torso.scale.set(1,1,.7);torso.castShadow=hq;g.add(torso);
  const head=new T.Mesh(GEO.head,skin);head.scale.set(.88,1.08,.95);head.position.y=1.71;head.castShadow=hq;g.add(head);
  const hair=new T.Mesh(GEO.hair,new T.MeshStandardMaterial({color:hairHex,roughness:.95}));hair.scale.set(.9,1.05,.98);hair.position.y=1.725;g.add(hair);
  const arm=side=>{const A=new T.Group();A.position.set(side*.2,1.5,0);const u=limb(GEO.arm,shirt,.3),f=limb(GEO.fa,skin,.27);f.position.y=-.3;u.add(f);A.add(u);g.add(A);return {A,f}};
  const aL=arm(-1),aR=arm(1);S.add(g);return {g,L,R:Rr,aL,aR,ph:rnd()*6,x:null,y:null,face:0,sp:0}}
 const players=new Map();
 const ball=new T.Mesh(new T.SphereGeometry(.13,16,12),new T.MeshStandardMaterial({color:0xffffff,roughness:.35}));ball.castShadow=hq;S.add(ball);
 // dómarar (til skrauts): dómari fylgir boltanum, línuverðir á hliðarlínum
 const refKit={main:'#22d3ee',trim:'#0f172a',pat:'plain',shortsCol:'#111111'};
 const ref=makePlayer(refKit,'',null,SKN[1],HAIR[0]),lin1=makePlayer(refKit,'',null,SKN[0],HAIR[2]),lin2=makePlayer(refKit,'',null,SKN[2],HAIR[1]);
 ref.x=52.5;ref.y=30;lin1.x=40;lin1.y=-1;lin2.x=65;lin2.y=PH+1;
 // ---- myndavél ----
 const cam=new T.PerspectiveCamera(26,1.5,.5,4000);const camS={x:52.5,fov:26,close:0};
 let W=0,H=0;
 function resize(w,h){if(w===W&&h===H)return;W=w;H=h;R.setSize(Math.round(w*QS),Math.round(h*QS),false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 function animate(p,x,y,dt,o){
  const ox=p.x??x,oy=p.y??y,dx=x-ox,dy=y-oy,v=Math.hypot(dx,dy)/Math.max(dt,1e-3);p.x=x;p.y=y;
  p.sp+=(Math.min(1,v/7)-p.sp)*.25;p.ph+=dt*(4+p.sp*9);
  if(v>.4)p.face=Math.atan2(dx,dy);else if(o&&o.ball){p.face=Math.atan2(o.ball.x-x,o.ball.y-y)}
  const s=Math.sin(p.ph),a=.12+p.sp*.6;
  if(o&&o.cel){p.L.th.rotation.x=0;p.R.th.rotation.x=0;p.L.shin.rotation.x=.1;p.R.shin.rotation.x=.1;p.aL.A.rotation.set(0,0,-2.6);p.aR.A.rotation.set(0,0,2.6);p.g.position.y=o.jump||0}
  else{p.L.th.rotation.x=s*a;p.R.th.rotation.x=-s*a;p.L.shin.rotation.x=Math.max(0,-s)*a*1.5+.1;p.R.shin.rotation.x=Math.max(0,s)*a*1.5+.1;
   p.aL.A.rotation.set(-s*a*.8,0,-.1);p.aR.A.rotation.set(s*a*.8,0,.1);p.aL.f.rotation.x=-.4-p.sp*.6;p.aR.f.rotation.x=-.4-p.sp*.6;p.g.position.y=0}
  const v3=P(x,y);p.g.position.x=v3.x;p.g.position.z=v3.z;p.g.rotation.set(p.sp*.1,p.face,0,'YXZ')}
 let last=performance.now();
 function render(st){ // st:{list,ball,kits,gk,celeb,focus,m}
  const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
  const seen=new Set();
  for(const it of st.list){const o=it.o;let p=players.get(o);
   if(!p){const kit=st.kits[o.t],gk=o.pos==='GK';p=makePlayer(kit,st.num(o),gk?st.gk:null,SKN[(o.pl.id*7)%5],HAIR[(o.pl.id*3)%5]);players.set(o,p)}
   seen.add(o);p.g.visible=true;const cel=st.celeb&&st.celeb.team===o.t;
   animate(p,it.x,it.y,dt,{ball:st.ball,cel,jump:cel&&o.pl.id===st.celeb.by?Math.abs(Math.sin(now/110))*.45:cel?Math.abs(Math.sin(now/160+o.pl.id))*.15:0})}
  for(const [o,p] of players)if(!seen.has(o))p.g.visible=false;
  const b=st.ball;ball.position.copy(P(b.x,b.y,.13+(b.z||0)));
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
  if(st.rep&&st.rep.gx!=null){const gx=st.rep.gx,sx=gx>52?gx+9:gx-9;const want=P(sx,PH/2+(b.y>PH/2?-16:16),6.5);
   if(!camS.rp||st.snap)camS.rp=want.clone();camS.rp.lerp(want,.08);pos=camS.rp;look=P(b.x+(gx>52?-6:6),b.y,1);fov=34}
  else camS.rp=null;
  if(camS.close>.01&&st.celeb){const sc=st.list.find(i=>i.o.pl.id===st.celeb.by)||{x:f.x,y:f.y};const near=P(sc.x+(sc.x>52?-14:14),sc.y+12,3.5),lk=P(sc.x,sc.y,1.1);
   pos=far.clone().lerp(near,camS.close);look=tgt.clone().lerp(lk,camS.close);fov=camS.fov+(28-camS.fov)*camS.close}
  cam.position.copy(pos);cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(look);
  R.render(S,cam);
 }
 const tmp=new T.Vector3();
 function project(x,y,z=0){tmp.copy(P(x,y,z)).project(cam);if(tmp.z>1)return null;const sx=(tmp.x+1)/2*W,sy=(1-tmp.y)/2*H;tmp.copy(P(x,y,z+1)).project(cam);const sy2=(1-tmp.y)/2*H;return [sx,sy,Math.abs(sy-sy2)]}
 function dispose(){try{R.dispose();R.forceContextLoss&&R.forceContextLoss()}catch(e){}el.remove()}
 return {render,resize,project,dispose,el};
}
})(globalThis.G);
