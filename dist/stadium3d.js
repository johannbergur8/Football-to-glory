// Umhverfi þrívíddarleiksins: himinn, birta, gras, stúkur, áhorfendur, mörk og net.
// Allt er teiknað í kóða (engar myndir sóttar). render3d.js kallar á G.R3env þegar leikur er opnaður.
(function(G){
'use strict';
const PW=105,PH=68,HX=PW/2,HZ=PH/2;
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const CACHE={};
let T=null;
function noise(){if(CACHE.noise)return CACHE.noise;const n=256,c=canvas(n,n),g=c.getContext('2d'),im=g.createImageData(n,n);
 for(let i=0;i<n*n;i++){const v=Math.random()*255;im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=v;im.data[i*4+3]=255}g.putImageData(im,0,0);
 // strá: stutt lóðrétt strik svo grasið fái áferð í nærmynd
 for(let i=0;i<5200;i++){const x=Math.random()*n,y=Math.random()*n,v=Math.random();g.strokeStyle=v<.5?`rgba(0,0,0,${.12+v*.3})`:`rgba(255,255,255,${(v-.4)*.4})`;g.lineWidth=.7+Math.random();g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*3,y-3-Math.random()*6);g.stroke()}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return CACHE.noise=t}
function grass(kind,hq,lite,gv){const key='g'+kind+hq+(lite?1:0)+(gv?'v':'');if(CACHE[key])return CACHE[key];
 const w=hq&&!lite?4096:2048,c=canvas(w,Math.round(w*PH/PW)),g=c.getContext('2d'),k=w/PW,H=c.height,snow=kind==='snow';
 const pal={night:['#5d8040','#547638'],day:['#648746','#5a7c3d'],late:['#758f48','#6a843f'],grey:['#5a7a43','#516f3b'],wet:['#4a7038','#426631'],snow:['#839775','#798e6c']}[kind];
 if(gv&&!snow){const f=h=>{const n=parseInt(h.slice(1),16),r=n>>16&255,q=n>>8&255,b=n&255;return '#'+[r*.84,q*.9,b*.95].map(v=>Math.round(Math.min(255,v)).toString(16).padStart(2,'0')).join('')};pal[0]=f(pal[0]);pal[1]=f(pal[1])} // gervigras: jafnara og grænna, ekkert slit
 // sláttumynstur: 18 rendur eftir vellinum og daufari rendur þvert á
 for(let i=0;i<18;i++){g.fillStyle=pal[i%2];g.fillRect(Math.round(i*w/18),0,Math.ceil(w/18)+1,H)}
 for(let i=1;i<18;i++){const x=i*w/18;for(let y=0;y<H;y+=2)for(let n=0;n<2;n++){const d=(Math.random()+Math.random()-1)*.07*k;g.fillStyle=pal[d>0?(i+1)%2:i%2];g.fillRect(x+Math.min(0,d),y,Math.abs(d),2)}}
 for(let i=0;i<10;i+=2){g.fillStyle='rgba(255,255,220,.035)';g.fillRect(0,i*H/10,w,H/10)}
 if(!gv)for(let i=0;i<46;i++){const x=Math.random()*w,y=Math.random()*H,r=(9+Math.random()*16)*k,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,i%3?'rgba(150,150,70,.075)':'rgba(20,50,25,.1)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
 for(let i=0;i<420;i++){const x=Math.random()*w,y=Math.random()*H,r=(.8+Math.random()*6)*k,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,Math.random()<.5?'rgba(25,45,15,.085)':'rgba(170,185,95,.07)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
 // slit: í markteigum, á vítapunktum, miðju og við hliðarlínur þar sem línuverðir hlaupa
 const wear=(x,y,rx,ry,n,a)=>{for(let i=0;i<n;i++){const an=Math.random()*6.283,d=Math.sqrt(Math.random()),px=(x+Math.cos(an)*d*rx)*k,py=(y+Math.sin(an)*d*ry)*k,r=(.25+Math.random()*.9)*k,gr=g.createRadialGradient(px,py,0,px,py,r);gr.addColorStop(0,`rgba(126,108,62,${a*(1-d*.7)})`);gr.addColorStop(1,'rgba(126,108,62,0)');g.fillStyle=gr;g.fillRect(px-r,py-r,2*r,2*r)}};
 if(!gv){for(const s of [0,1]){const X=x=>s?PW-x:x;wear(X(2.2),34,2.6,5,120,.2);wear(X(11),34,1.3,1.5,26,.22);wear(X(14),34,6,13,90,.07)}wear(52.5,34,4,5,50,.09);wear(52.5,34,.8,.8,14,.2);
 for(let i=0;i<70;i++){wear(3+Math.random()*50,-.2+Math.random()*.7,1.6,.3,1,.12);wear(52+Math.random()*50,PH-.3-Math.random()*.6,1.6,.3,1,.12)}}
 if(snow){g.fillStyle='rgba(238,243,248,.3)';g.fillRect(0,0,w,H);for(let i=0;i<900;i++){const x=Math.random()*w,y=Math.random()*H,r=(.8+Math.random()*4.5)*k,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(240,245,250,.34)');gr.addColorStop(1,'rgba(240,245,250,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}}
 const L=v=>v*k,lines=()=>{g.strokeRect(0+L(.06),L(.06),w-L(.12),H-L(.12));g.beginPath();g.moveTo(L(52.5),0);g.lineTo(L(52.5),H);g.stroke();g.beginPath();g.arc(L(52.5),L(34),L(9.15),0,7);g.stroke();
  for(const s of [0,1]){const d=s?-1:1,x0=s?PW:0;g.strokeRect(L(s?PW-16.5:0),L(13.84),L(16.5),L(40.32));g.strokeRect(L(s?PW-5.5:0),L(24.84),L(5.5),L(18.32));
   g.beginPath();g.arc(L(x0+d*11),L(34),L(9.15),s?Math.PI-.925:-.925,s?Math.PI+.925:.925);g.stroke();
   for(const y of [0,PH]){g.beginPath();g.arc(L(x0),L(y),L(1),0,7);g.stroke()}}};
 if(snow){g.strokeStyle='#4d7a38';g.lineWidth=L(.5);lines()} // línurnar eru sópaðar í snjó
 g.strokeStyle='rgba(243,246,240,.93)';g.lineWidth=L(.125);lines();g.fillStyle='rgba(243,246,240,.95)';
 for(const x of [11,52.5,PW-11]){g.beginPath();g.arc(L(x),L(34),L(.17),0,7);g.fill()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=12;return CACHE[key]=t}
// skálduð fyrirtæki á skiltunum
const ADS=[['HLIÐARLÍNAN','#10231b','#7ee2a8'],['SPARKVARPIÐ','#2b1460','#ffffff'],['PYLSUVAGNINN','#a01919','#ffe9c7'],['MÁVAVARNIR EHF.','#0c5468','#ffffff'],['KLEINUR & KAKÓ','#5b3416','#ffe2b0'],['SIGGI SÓFI SPÁIR','#d9a514','#231a02'],['LÚLLI LÍNUVÖRÐUR','#1b46c2','#ffffff'],['REGNSTAKKAR VALDÍSAR','#0f6b45','#ffffff']];
G.R3ads=ADS;
function adTex(own){const A=own&&own.length?[ADS[0],own[0],ADS[2],ADS[3],ADS[1],own[1]||ADS[4],ADS[5],ADS[7]]:ADS,key='ad'+(own&&own.length?own.map(x=>x[0]).join():'');if(CACHE[key])return CACHE[key];const c=canvas(4096,96),g=c.getContext('2d'),W=c.width/A.length;
 A.forEach(([txt,bg,fg],i)=>{const x=i*W;g.fillStyle=bg;g.fillRect(x,0,W,96);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(x,0,W,30);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+W-3,0,3,96);
  g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let s=66;do{g.font=`800 ${s}px BSD,"Barlow Condensed",Arial`;s-=2}while(g.measureText(txt).width>W-50&&s>20);g.fillText(txt,x+W/2,52)});
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=8;return CACHE[key]=t}
// fólk í stúku: fjórar týpur, hendur niðri (efri röð) og hendur á lofti (neðri röð); hægri helmingur er litagríma fyrir treyjuna
function fans(){if(CACHE.fans)return CACHE.fans;const cw=64,ch=128,c=canvas(cw*8,ch*2),g=c.getContext('2d'),SK=['#e8bf9c','#d6a37d','#a8744f','#6b4630'],HR=['#2a1c12','#120e0b','#7a5530','#b9b2a6'];
 for(let i=0;i<4;i++)for(const up of [0,1])for(const mask of [0,1]){const X=i*cw+(mask?cw*4:0),Y=up*ch;g.save();g.translate(X,Y);g.beginPath();g.rect(1,0,cw-2,ch);g.clip();
  const F=(col,m)=>{g.fillStyle=mask?(m?'#ffffff':'#000000'):col;g.strokeStyle=g.fillStyle};
  g.lineCap='round';
  F('#cfcfcf',1);g.beginPath();g.roundRect(15,46,34,52,11);g.fill(); // bolur
  g.lineWidth=11;g.beginPath();if(up){g.moveTo(19,54);g.lineTo(9,30);g.moveTo(45,54);g.lineTo(55,30)}else{g.moveTo(18,56);g.lineTo(11,86);g.moveTo(46,56);g.lineTo(53,86)}g.stroke();
  if(!mask){g.fillStyle='rgba(0,0,0,.16)';g.fillRect(15,80,34,18)}
  F('#23262d',0);g.fillRect(16,96,32,32);
  F(SK[i],0);g.beginPath();g.arc(32,30,12.5,0,7);g.fill();g.fillRect(28,38,8,9);
  for(const x of up?[8,56]:[11,53]){g.beginPath();g.arc(x,up?22:90,5.5,0,7);g.fill()}
  F(HR[i],0);g.beginPath();g.arc(32,26,13,Math.PI*1.02,Math.PI*1.98);g.fill();if(i===2){g.fillRect(19,24,5,18);g.fillRect(40,24,5,18)}
  if(i===3){F('#cfcfcf',1);g.beginPath();g.arc(32,25,13.5,Math.PI,0);g.fill();g.beginPath();g.arc(32,11,4,0,7);g.fill()} // húfa í liðslit
  g.restore()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return CACHE.fans=t}
const lum=h=>{const n=parseInt(h.slice(1),16);return ((n>>16&255)*.3+(n>>8&255)*.59+(n&255)*.11)/255};

G.R3env=(T_,S,o)=>{
 T=T_;let seed=(o.seed||7)%2147483647||7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 const wx=o.wx||{kind:'clear'},night=!!wx.night,kind=wx.kind||'clear',grey=kind!=='clear',ko=parseFloat(String(wx.kickoff||'15').replace(':','.')),late=!night&&!grey&&ko>=17.4,snow=kind==='snow',wet=kind==='rain'||kind==='sleet',hq=o.hq,lite=o.lite;
 const stor=o.lay&&o.lay.stor&&G.R3stor?o.lay:null,cap=stor?stor.alls:o.cap||5000,fill=G.clamp(o.fill??.7,.08,1),lay=o.lay&&!o.lay.stor&&G.R3isl?o.lay:null,sc=lay?G.R3sc(lay.sc):null,inni=!!(lay&&lay.inni),big=!!stor||!lay&&cap>=22000,huge=!stor&&!lay&&cap>=42000,mid=!stor&&!lay&&cap>=6000&&!big,nord=o.country==='isl'||o.country==='nor';
 const V=(x,y,z)=>new T.Vector3(x,y,z),std=(color,rough=.85,extra={})=>new T.MeshStandardMaterial({color,roughness:rough,...extra}),near=new T.Group();S.add(near);
 const tick=[];
 // ---- himinn: mjúkar litaskiptingar og ský ----
 {const c=canvas(1024,512),g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,300);
  const pal=night?['#04070f','#0b1424','#1c2a40']:grey?['#74818e','#9aa6b0','#c4ccd2']:late?['#3f6a9c','#9db3c4','#f3cf9c']:['#2f6fb4','#6fa4d4','#cfe1ee'];
  gr.addColorStop(0,pal[0]);gr.addColorStop(.62,pal[1]);gr.addColorStop(.86,pal[2]);gr.addColorStop(1,pal[2]);g.fillStyle=gr;g.fillRect(0,0,1024,512);
  // stjörnurnar eru punktar en ekki málaðar á himininn: þá eru þær skarpar og jafnstórar
  if(night&&!grey){const N=240,P=new Float32Array(N*3),C=new Float32Array(N*3);for(let i=0;i<N;i++){const b=.15+rnd()*.5,a=rnd()*Math.PI*2,v=(1-rnd()*210/256)*Math.PI/2,e=Math.max(.12,v);P[i*3]=Math.cos(a)*Math.cos(e)*1420;P[i*3+1]=Math.sin(e)*1420;P[i*3+2]=Math.sin(a)*Math.cos(e)*1420;C[i*3]=C[i*3+1]=C[i*3+2]=b}const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(P,3));sg.setAttribute('color',new T.BufferAttribute(C,3));const sp=new T.Points(sg,new T.PointsMaterial({size:1.7,sizeAttenuation:false,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));sp.renderOrder=-9;sp.frustumCulled=false;S.add(sp)}
  const n=grey?70:26;for(let i=0;i<n;i++){const x=rnd()*1024,y=70+rnd()*150,s=30+rnd()*70,col=night?'60,74,98':grey?(rnd()<.5?'108,118,128':'206,212,217'):late?'255,226,190':'255,255,255';
   for(let k=0;k<7;k++){const px=x+(rnd()-.5)*s*2.4,py=y+(rnd()-.5)*s*.35,r=s*(.3+rnd()*.5),q=g.createRadialGradient(px,py,0,px,py,r);q.addColorStop(0,`rgba(${col},${night?.09:grey?.13:.13})`);q.addColorStop(1,`rgba(${col},0)`);for(const w of [-1024,0,1024]){if(px+w+r<0||px+w-r>1024)continue;g.save();g.translate(w,0);g.fillStyle=q;g.fillRect(px-r,py-r,2*r,2*r);g.restore()}}}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const sm=new T.MeshBasicMaterial({map:t,side:T.BackSide,fog:false,toneMapped:false,depthWrite:false});
  // litaskiptingin er mýkt í skyggingunni: annars sést fíngert net á næturhimninum þegar myndin er stækkuð
  sm.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','{vec2 q=vec2(1./1024.,1./512.);vec3 s=vec3(0.);for(int i=0;i<9;i++)s+=texture2D(map,vMapUv+q*2.*vec2(float(i%3)-1.,float(i/3)-1.)).rgb;diffuseColor.rgb*=s/9.;}').replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/300.;')};
  const m=new T.Mesh(new T.SphereGeometry(1500,32,16),sm);m.renderOrder=-10;S.add(m);
  S.background=new T.Color(pal[2])}
 const fogC=night?0x18222f:grey?0xb4bec6:late?0xe3cdae:0xc9d9e5;S.fog=new T.Fog(fogC,kind==='fog'?45:260,kind==='fog'?190:1500);
 // ---- birta: sólin/aðalljósin koma alltaf myndavélarmegin svo búningarnir sjáist ----
 const ibl=!lite&&o.env;if(ibl){S.environment=ibl;S.environmentIntensity=night?1.5:grey?1.05:.8}const hemi=new T.HemisphereLight(night?0xcfdcf2:late?0xeef0f6:0xe6eef8,night?0x47543f:snow?0x9aa39a:0x64705a,(night?1.15:grey?2.0:late?1.75:1.55)*(ibl?.5:1));S.add(hemi);
 const key=new T.DirectionalLight(night?0xfff8ec:late?0xffd2a0:grey?0xf3f5f7:0xfff3dd,night?1.9:grey?1.25:late?3.1:2.9);key.position.set(...(night?[34,86,58]:late?[-92,56,64]:big&&!lite?[-66,66,58]:[-52,88,50]));
 const fillL=new T.DirectionalLight(night?0xe6efff:0xcfe0f5,night?.95:.35);fillL.position.set(night?-46:60,60,night?-52:-50);S.add(fillL);
 if(hq){key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-46,right:46,top:34,bottom:-34,near:10,far:330});key.shadow.bias=-.0005;key.shadow.normalBias=.02;key.shadow.radius=night||grey?5:2.5}
 S.add(key,key.target);const keyOff=key.position.clone();
 const LIGHT=new T.Color(night?0xdfe6f2:late?0xffe6c8:grey?0xe8ecef:0xffffff).multiplyScalar(night?.62:grey?.8:.95);
 // ---- völlur ----
 const pm=new T.MeshStandardMaterial({map:grass(snow?'snow':wet?'wet':night?'night':grey?'grey':late?'late':'day',hq,lite,lay&&lay.g),roughness:wet?.62:.96,metalness:0});
 // áferð, dýpt og sláttur: stráin liggja til skiptis hvort í sína áttina, svo rendurnar lýsast eða dökkna eftir því hvaðan er horft
 if(hq)pm.onBeforeCompile=sh=>{sh.uniforms.uNz={value:noise()};
  if(!lite){sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWq;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWq=(modelMatrix*vec4(position,1.)).xyz;');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWq;').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {vec2 q=vMapUv*vec2(105.,68.);const float e=.035;float h0=texture2D(uNz,q*1.3).g,hx=texture2D(uNz,(q+vec2(e,0.))*1.3).g,hy=texture2D(uNz,(q+vec2(0.,e))*1.3).g;vec2 b=vec2(texture2D(uNz,q*.19).g,texture2D(uNz,q*.19+.5).g)-.5;
    vec3 wn=normalize(vec3((h0-hx)*${snow?'.5':'1.15'}+b.x*.12,1.,(h0-hy)*${snow?'.5':'1.15'}+b.y*.12));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   ${wet?'{vec2 q=vMapUv*vec2(105.,68.);float a=texture2D(uNz,q*.0016).g*.6+texture2D(uNz,q*.0041+.4).g*.4;roughnessFactor=mix(.56,.78,smoothstep(.38,.62,a));}':''}`)}
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uNz;').replace('#include <map_fragment>',`#include <map_fragment>
   {vec2 q=vMapUv*vec2(105.,68.);float a=texture2D(uNz,q*.55).g,b=texture2D(uNz,q*.071+.3).g,c=texture2D(uNz,q*1.9).g;diffuseColor.rgb*=.66+.28*a+.22*b+.18*c;${lite?'':'float s=sign(fract(vMapUv.x*9.)-.5);vec3 vd=normalize(cameraPosition-vWq);diffuseColor.rgb*=1.-.06*s*vd.z*(1.-.5*abs(vd.y));'}}`)};
 // sama áferð á grasinu utan vallar, svo það sé ekki einlitt
 const rough=(m,s,k)=>{if(hq)m.onBeforeCompile=sh=>{sh.uniforms.uNz={value:noise()};sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vWq;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWq=(modelMatrix*vec4(position,1.)).xz;');sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uNz;varying vec2 vWq;').replace('#include <map_fragment>',`#include <map_fragment>
   {float a=texture2D(uNz,vWq*.31*${s}).g,b=texture2D(uNz,vWq*.043*${s}+.3).g,c=texture2D(uNz,vWq*.0061*${s}+.6).g;diffuseColor.rgb*=mix(1.,.45+.38*a+.36*b+.36*c,${k});}`)};return m};
 const pitch=new T.Mesh(new T.PlaneGeometry(PW,PH),pm);pitch.rotation.x=-Math.PI/2;pitch.receiveShadow=true;S.add(pitch);
 const apC=snow?0xb9c4b8:night?0x486b39:grey?0x4d6a3f:late?0x657c41:0x55733f,apron=new T.Mesh(new T.PlaneGeometry(PW+40,PH+40),rough(std(apC,wet?.74:.98),'1.','1.'));apron.rotation.x=-Math.PI/2;apron.position.y=-.03;apron.receiveShadow=true;S.add(apron);
 // ---- auglýsingaskilti ----
 // skiltin eru ljósaskilti: textinn rennur hægt (stendur kyrr með stillingunni „minni hreyfing“)
 const adT=[],adStill=o.lite||typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const ads=(x,z,w,ry,off,par)=>{const t=adTex((lay||stor||{}).ads).clone();t.repeat.set(w/84,1);t.offset.x=off;t.needsUpdate=true;adT.push(t);const g=new T.Group(),f=new T.Mesh(new T.PlaneGeometry(w,.92),new T.MeshBasicMaterial({map:t,color:new T.Color(1,1,1).multiplyScalar(night?.95:.86)}));f.position.set(0,.48,.11);
  const b=new T.Mesh(new T.BoxGeometry(w,.96,.2),std(0x15191d));b.position.y=.48;b.castShadow=hq;g.add(f,b);g.position.set(x,0,z);g.rotation.y=ry;par.add(g)};
 // í bestu gæðum standa varamannaskýlin í röðinni fjær (bench3d.js) og skiltin eru rofin við þau
 if(o.bench&&!o.lite&&G.R3bench){const cut=[-HX-3.5,-14.1,-4.9,4.9,14.1,HX+3.5];for(let i=0;i<6;i+=2){const a=cut[i],b=cut[i+1];ads((a+b)/2,-HZ-3.6,b-a,0,.02+(a+HX+3.5)/84,S)}}else ads(0,-HZ-3.6,PW+7,0,.02,S);ads(-HX-4.6,0,PH+6,Math.PI/2,.31,S);ads(HX+4.6,0,PH+6,-Math.PI/2,.66,S);ads(0,HZ+3.6,PW+7,Math.PI,.5,near);
 // ---- stúkur ----
 const home=[o.home&&o.home[0]||'#c8102e',o.home&&o.home[1]||'#ffffff'],away=[o.away&&o.away[0]||'#1d4ed8',o.away&&o.away[1]||'#ffffff'];
 const seatC=new T.Color(home[0]).lerp(new T.Color('#2b3138'),lum(home[0])>.75?.78:.5),conc=night?0x4a525c:0x8d959d;
 const uni={uT:{value:0},uExc:{value:new T.Vector2(.05,.05)},uLight:{value:LIGHT},map:{value:fans()},uFog:{value:new T.Color(fogC)},uFd:{value:new T.Vector2(S.fog.near,S.fog.far)},uSoft:{value:0}};
 const cm=new T.ShaderMaterial({uniforms:uni,vertexShader:`attribute vec3 iPos;attribute vec4 iD;attribute vec3 iCol;uniform float uT;uniform vec2 uExc;varying vec2 vU;varying vec3 vC;varying float vF;
  void main(){float ex=iD.y<.25?uExc.x:iD.y>.75?uExc.y:max(uExc.x,uExc.y)*.55;float on=step(fract(iD.x*7.13)+.02,ex*1.1);
   float hop=on*abs(sin(uT*(4.6+2.*fract(iD.x*3.7))+iD.x*40.))*.26;vec3 tc=cameraPosition-iPos;vec3 r=normalize(cross(vec3(0.,1.,0.),tc));
   float sw=sin(uT*(.7+fract(iD.x*5.1))+iD.x*30.)*.035;vec3 p=iPos+r*(position.x*.66+sw*position.y)+vec3(0.,position.y*1.3+hop,0.);
   vU=vec2((iD.w+uv.x)/8.,(on>.5?0.:.5)+uv.y*.468);vC=iCol*iD.z;vec4 mv=viewMatrix*vec4(p,1.);vF=-mv.z;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float uSoft;uniform sampler2D map;uniform vec3 uLight,uFog;uniform vec2 uFd;varying vec2 vU;varying vec3 vC;varying float vF;
  void main(){vec2 t=vU*vec2(512.,256.);float l=max(0.,log2(max(length(dFdx(t)),length(dFdy(t))))),k=max(l,min(l+uSoft*2.6,2.1));vec4 a=textureLod(map,vU,k);if(a.a<.42)discard;float m=textureLod(map,vU+vec2(.5,0.),k).r;vec3 c=mix(a.rgb*max(max(vC.r,vC.g),max(vC.b,.35)),vC*(.35+a.r),m)*uLight;
   c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.12+.14*uSoft)*(1.-.16*uSoft);c=mix(c,uFog,smoothstep(uFd.x,uFd.y,vF));gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
 const CL=['#1b1d22','#2a2e35','#3b4049','#565d68','#7d838c','#23304a','#41352b','#6f5a45','#c9ccd1','#8f2f2f','#2f4f3a'].map(c=>new T.Color(c)),cH=home.map(c=>new T.Color(c)),cA=away.map(c=>new T.Color(c));
 const crowd=(pts,par)=>{const n=pts.length;if(!n)return;const g=new T.InstancedBufferGeometry(),pl=new T.PlaneGeometry(1,1);pl.translate(0,.5,0);g.index=pl.index;g.setAttribute('position',pl.attributes.position);g.setAttribute('uv',pl.attributes.uv);
  const P=new Float32Array(n*3),D=new Float32Array(n*4),C=new Float32Array(n*3);pts.forEach(([x,y,z,team,sh],i)=>{P.set([x,y,z],i*3);const r=rnd();
   D.set([rnd(),team,sh,Math.floor(rnd()*4)],i*4);const own=team<.25?r<.5:team>.75?r<.72:false,cc=own?(rnd()<.76?(team<.25?cH:cA)[0]:(team<.25?cH:cA)[1]):CL[Math.floor(rnd()*CL.length)];C.set([cc.r,cc.g,cc.b],i*3)});
  g.setAttribute('iPos',new T.InstancedBufferAttribute(P,3));g.setAttribute('iD',new T.InstancedBufferAttribute(D,4));g.setAttribute('iCol',new T.InstancedBufferAttribute(C,3));g.instanceCount=n;
  const m=new T.Mesh(g,cm);m.frustumCulled=false;par.add(m)};
 const SP=lite?1.05:.6,rowD=.8;
 // sætaraðir: áferð með þrepum, sætum í félagslit og tröppum á 14 metra fresti
 const seats=(rows,col)=>{const k='s'+rows+(col||home[0])+night;if(CACHE[k])return CACHE[k];const lit=col==='lit'?[home[0],home[1],'#7d858d','#20262c',home[0]].map(x=>new T.Color(x).lerp(new T.Color('#2b3138'),.2).getStyle()):null,sC=col&&!lit?new T.Color(col).lerp(new T.Color('#2b3138'),.22):seatC,c=canvas(256,rows*16),g=c.getContext('2d'),s='#'+sC.getHexString(),d='#'+sC.clone().multiplyScalar(.45).getHexString();
  for(let r=0;r<rows;r++){g.fillStyle=d;g.fillRect(0,r*16,256,16);g.fillStyle=s;for(let x=21;x<256;x+=9.4){if(lit)g.fillStyle=lit[Math.floor(rnd()*5)];g.fillRect(x,r*16+3,7.6,8)}}g.fillStyle='#8a9098';g.fillRect(0,0,18,c.height);g.fillStyle='rgba(0,0,0,.35)';for(let y=0;y<c.height;y+=8)g.fillRect(0,y,18,3);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=8;return CACHE[k]=t};
 const seatM=(rows,len,col)=>{const t=seats(rows,col).clone();t.repeat.set(len/14,1);t.needsUpdate=true;return new T.MeshStandardMaterial({map:t,roughness:.95,side:T.DoubleSide,color:night?0xb0b6c0:0xffffff})};
 const wall=std(night?0x323a44:0x6d757d),dark=std(night?0x1b2027:0x3a4149);
 // bein stúka: x,z = miðja fremstu raðar, ry = snúningur (0 = snýr að +z)
 const stand=(par,{len,rows,y0,x=0,z=0,ry=0,rowH=.44,f=fill,awayFrom=9,back=2,team=0,col=null})=>{const dep=rows*rowD,h=rows*rowH,g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;par.add(g);
  const m=new T.Mesh(new T.PlaneGeometry(len,Math.hypot(dep,h)),seatM(rows,len,col));m.rotation.x=-Math.atan2(dep,h);m.position.set(0,y0+h/2,-dep/2);g.add(m);
  const fr=new T.Mesh(new T.BoxGeometry(len,y0+.75,.25),wall);fr.position.set(0,(y0+.75)/2,.12);g.add(fr);
  const bk=new T.Mesh(new T.BoxGeometry(len,y0+h+back,.4),dark);bk.position.set(0,(y0+h+back)/2,-dep-.3);g.add(bk);
  for(const s of [-1,1]){const sh=new T.Shape([new T.Vector2(0,0),new T.Vector2(0,y0+.75),new T.Vector2(dep,y0+h+1),new T.Vector2(dep,0)]),e=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshStandardMaterial({color:night?0x2a313a:0x5d656d,side:T.DoubleSide,roughness:.9}));e.rotation.y=Math.PI/2;e.position.set(s*len/2,0,0);g.add(e)}
  const pts=[],ca=Math.cos(ry),sa=Math.sin(ry);for(let r=0;r<rows;r++)for(let u=-len/2+.5;u<len/2-.3;u+=SP){const bl=((u+len/2)%14+14)%14;if(bl<1.2||rnd()>f)continue;const lx=u+(rnd()-.5)*.15,lz=-(r+.55)*rowD;pts.push([x+lx*ca+lz*sa,y0+r*rowH+.02,z-lx*sa+lz*ca,lx/len>awayFrom?1:rnd()<.86?team:.5,mix(1,.62,r/rows)])}
  crowd(pts,par);return {h:y0+h,d:dep,g}};
 // hornstúka: bogadregin tenging á stórum völlum
 const corner=(par,{rows,y0,r0,sx,sz,rowH=.44,f=fill,col=null})=>{const dep=rows*rowD,h=rows*rowH,cx=sx*55.5,cz=sz*36,th=sx>0?(sz<0?Math.PI/2:0):(sz<0?Math.PI:Math.PI*1.5);
  const add=(rt,rb,hh,y,mat)=>{const m=new T.Mesh(new T.CylinderGeometry(rt,rb,hh,14,1,true,th,Math.PI/2),mat);m.position.set(cx,y,cz);par.add(m)};
  add(r0+dep,r0,h,y0+h/2,seatM(rows,(r0+dep/2)*1.57,col));add(r0,r0,y0+.75,(y0+.75)/2,new T.MeshStandardMaterial({color:wall.color,side:T.DoubleSide}));add(r0+dep+.3,r0+dep+.3,y0+h+2,(y0+h+2)/2,new T.MeshStandardMaterial({color:dark.color,side:T.DoubleSide}));
  const pts=[];for(let r=0;r<rows;r++){const R=r0+(r+.55)*rowD,n=Math.floor(R*1.571/SP);for(let i=1;i<n;i++){if(rnd()>f)continue;const a=i/n*Math.PI/2;pts.push([cx+sx*Math.sin(a)*R,y0+r*rowH+.02,cz+sz*Math.cos(a)*R,rnd()<.86?0:.5,mix(1,.62,r/rows)])}}crowd(pts,par)};
 const box=(par,w,h,d,x,y,z,mat)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);par.add(m);return m};
 const lampM=new T.MeshBasicMaterial({color:night?0xfffbe8:0xcfd6dc,toneMapped:!night}),glowT=(()=>{const c=canvas(128,128),g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,250,235,.95)');gr.addColorStop(.07,'rgba(255,246,226,.55)');gr.addColorStop(.18,'rgba(255,244,220,.2)');gr.addColorStop(.4,'rgba(255,242,215,.06)');gr.addColorStop(.7,'rgba(255,240,210,.014)');gr.addColorStop(1,'rgba(255,240,210,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
 const glow=(par,x,y,z,s)=>{if(!night)return;const p=new T.Sprite(new T.SpriteMaterial({map:glowT,transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false,fog:false}));p.scale.set(s,s,1);p.position.set(x,y,z);par.add(p)};
 // borði á framhlið efri hæðar með nafni félagsins
 const fascia=(par,len,h,x,y,z,ry)=>{const c=canvas(1024,48),g=c.getContext('2d');g.fillStyle=home[0];g.fillRect(0,0,1024,48);g.fillStyle=lum(home[0])>.6?'#14181c':'#ffffff';g.font='800 34px BSD,"Barlow Condensed",Arial';g.textBaseline='middle';g.textAlign='center';const nm=(o.name||'').toUpperCase();for(const px of [256,768])g.fillText(nm,px,26,470);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.repeat.x=len/42;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(len,h),new T.MeshBasicMaterial({map:t,color:new T.Color(1,1,1).multiplyScalar(night?.8:.82)}));m.position.set(x,y,z);m.rotation.y=ry;par.add(m)};
 const roofM=std(night?0x232a33:0xb9c0c7,.6,{metalness:.2,side:T.DoubleSide});
 const occ=[],hvC=lay&&!inni&&G.R3hverfi?{occ}:null;let hv=null;
 let stR=null;if(stor)stR=G.R3stor({T,S,near,std,box,stand,corner,crowd,rnd,canvas,CACHE,night,grey,late,snow,home,fill,HX,HZ,lampM,glow,fascia,dark,rough,lite,L:stor},o);
 else if(lay)G.R3isl({hv:hvC,T,S,near,std,box,stand,crowd,rnd,canvas,CACHE,night,grey,late,snow,home,fill,HX,HZ,lampM,glow,fascia,roofM,dark,wall,rough},o);
 else if(big){
  const t1={rows:24,y0:1.3},h1=t1.y0+24*.44,d2=15.5,t2={rows:huge?26:18,y0:h1+2.6,rowH:.56},f2=Math.min(1,fill*.97),dep2=t2.rows*rowD,h2=t2.y0+t2.rows*t2.rowH,F=[[S,'far'],[near,'near']];
  for(const [par,nm] of F){const s=nm==='far'?-1:1;stand(par,{len:111,...t1,z:s*40,ry:s<0?0:Math.PI,awayFrom:nm==='far'?.36:9});
   stand(par,{len:111,...t2,z:s*(40+d2),ry:s<0?0:Math.PI,f:f2,awayFrom:nm==='far'?.36:9});fascia(par,111,1.5,0,t2.y0-.5,s*(40+d2-.32),s<0?0:Math.PI);
   box(par,150,.9,dep2+9,0,h2+7,s*(40+d2+dep2/2-1),roofM);box(par,111,.5,.5,0,h2+6.3,s*(40+d2-4),lampM);for(const x of [-48,-29,-10,10,29,48])glow(par,x,h2+6.2,s*(40+d2-4.4),11);
   for(const sx of [-1,1]){corner(par,{...t1,r0:4,sx,sz:s});corner(par,{...t2,r0:4+d2,sx,sz:s,f:f2})}}
  for(const s of [-1,1]){stand(S,{len:72,...t1,x:s*59.5,ry:-s*Math.PI/2});stand(S,{len:72,...t2,x:s*(59.5+d2),ry:-s*Math.PI/2,f:f2});fascia(S,72,1.5,s*(59.5+d2-.32),t2.y0-.5,0,-s*Math.PI/2);
   box(S,dep2+9,.9,118,s*(59.5+d2+dep2/2-1),h2+7.6,0,roofM);box(S,.5,.5,72,s*(59.5+d2-4),h2+6.9,0,lampM);for(const z of [-27,-9,9,27])glow(S,s*(59.5+d2-4.4),h2+6.8,z,11)}
 }else if(mid){
  const f=stand(S,{len:104,rows:20,y0:1.2,z:-40,awayFrom:.36});box(S,108,.6,19,0,f.h+5,-47.5,roofM);for(const x of [-50,-25,0,25,50])box(S,.5,f.h+5,.5,x,(f.h+5)/2,-56.6,dark);
  for(const s of [-1,1])stand(S,{len:62,rows:12,y0:1,x:s*59.5,ry:-s*Math.PI/2,f:fill*.85,back:1});
  const b=stand(near,{len:104,rows:16,y0:1.2,z:40,ry:Math.PI});box(near,108,.6,16,0,b.h+5,47,roofM);
 }else{
  const f=stand(S,{len:62,rows:11,y0:1,z:-41,f:Math.min(1,fill*1.05),awayFrom:.36});box(S,65,.45,12.5,0,f.h+4,-45.5,roofM);for(const x of [-30,-15,0,15,30])box(S,.35,f.h+4,.35,x,(f.h+4)/2,-50.3,dark);
  // stæði við mörkin og hliðarlínuna: fólk stendur við grindverkið
  const pts=[];const st=(x,z,n,dx,dz)=>{for(let i=0;i<n;i++)if(rnd()<fill)pts.push([x+(rnd()-.5)*dx,.44,z+(rnd()-.5)*dz,rnd()<.8?0:.5,1])};
  st(-HX-7.4,0,46,2.2,46);st(HX+7.4,0,46,2.2,46);st(-42,-HZ-6.6,26,18,2);st(42,-HZ-6.6,26,18,2);crowd(pts,S);
  const np=[];for(let i=0;i<70;i++)if(rnd()<fill)np.push([(rnd()-.5)*88,.44,HZ+6.6+rnd()*2.4,rnd()<.8?0:.5,1]);crowd(np,near);
  const hut=box(near,26,4.4,8,0,2.2,HZ+15,std(night?0x5a6470:0xd7dcdf));hut.castShadow=false;box(near,28,.4,10,0,4.6,HZ+15,std(parseInt(home[0].slice(1),16),.7));
 }
 // ---- umhverfið utan vallar (minni vellir) ----
 if(!big&&!inni){
  const gc=snow?0xc7d0cf:night?0x22301f:grey?0x5e6a48:0x6b7a4c,field=new T.Mesh(new T.RingGeometry(.01,1400,40,snow&&night?14:1),rough(std(snow&&night?0xffffff:gc,1,snow&&night?{vertexColors:true}:{}),'.5','1.'));if(snow&&night){const q=field.geometry.attributes.position,C=new Float32Array(q.count*3),a=new T.Color(gc),b=new T.Color(0x222c3b),e=new T.Color();for(let i=0;i<q.count;i++){const d=Math.hypot(q.getX(i),q.getY(i));e.copy(a).lerp(b,G.clamp((d-90)/420,0,1)**.7);C[i*3]=e.r;C[i*3+1]=e.g;C[i*3+2]=e.b}field.geometry.setAttribute('color',new T.BufferAttribute(C,3))} // snjóbreiðan dofnar í náttmyrkrinu
  field.rotation.x=-Math.PI/2;field.position.y=-.09;S.add(field);
  if(nord&&!(hvC&&lay.sc!=='eyjar')){ // fjöll: hryggir og gil í stað sléttra keilna, gras neðst, klettar ofar og snjór efst (litur í hverjum punkti)
   const K=c=>new T.Color(c),C0=K(night?0x141d22:sc&&sc.hamrar?(late?0x6f7a4a:0x62793f):late?0x5a6048:grey?0x55604f:0x5b6a4c),C1=K(night?0x1a222e:sc&&sc.hamrar?0x6d6f66:late?0x665f60:0x5c6670),C2=K(night?0x8391a6:late?0xf4dcc4:0xf1f5f8),mt=new T.MeshStandardMaterial({vertexColors:true,roughness:1}),c=new T.Color();
   const fj=sc?sc.fj:[13,640,240,75,135],FN=fj[0],cov=fj[5]||1;for(let i=0;i<FN;i++){const a=cov<1?fj[6]+(FN>1?(i/(FN-1)-.5):0)*cov*6.283:i/FN*6.283+rnd()*.3,R=fj[1]+rnd()*fj[2],h=fj[3]+rnd()*fj[4],r=sc?Math.min(R*.62,sc.hamrar?70+rnd()*30:120+h*1.1+rnd()*90):190+rnd()*170,N=56,M=16,ph=[rnd()*6,rnd()*6,rnd()*6,rnd()*6],pos=[],col=[],idx=[],line=(snow?.18:sc&&sc.snj?.5:.62)+rnd()*.12;
    const ht=(t,u)=>{const k=1-u,rg=Math.abs(Math.sin(t*2.5+ph[0]))*.55+Math.abs(Math.sin(t*5.5+ph[1]+u*1.3))*.3+Math.abs(Math.sin(t*12+ph[2]-u*3))*.15;const e=Math.pow(k,1.22)*(1-.62*rg*Math.sin(Math.min(1,u*1.15)*Math.PI));return sc&&sc.flat?Math.min(1,e*1.7)*(.93+.07*rg):sc&&sc.hamrar?Math.pow(k,.55)*(1-.22*rg):e};
    for(let j=0;j<=M;j++)for(let n=0;n<=N;n++){const u=j/M,t=n/N*6.28318,q=n===N?0:n/N*6.28318,k=ht(q,u),w=r*u*(1+.13*Math.sin(q*3+ph[3])+.05*Math.sin(q*11+ph[1])),jag=h*.035*Math.sin(q*23+ph[2]+j*2.1)*u*(1-u)*4;
     pos.push(Math.cos(t)*w,h*k+jag-6,Math.sin(t)*w);const e=k+.09*Math.sin(q*9+ph[0]+j)+.05*Math.sin(q*31+j*3);
     c.copy(C0).lerp(C1,sc&&sc.hamrar?sm(.3,.5,e)*(1-sm(.8,.93,e)):sm(.12,.42,e)).lerp(C2,!(sc&&sc.hamrar&&!snow)&&(h>115||snow)?sm(line,line+.1,e):0).multiplyScalar(.9+.16*Math.sin(q*17+j*1.7+ph[3]));col.push(c.r,c.g,c.b)}
    for(let j=0;j<M;j++)for(let n=0;n<N;n++){const o=j*(N+1)+n;idx.push(o,o+1,o+N+1,o+1,o+N+2,o+N+1)}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();
    const m=new T.Mesh(geo,mt);m.position.set(Math.cos(a)*R,0,Math.sin(a)*R);S.add(m)}}
  const dum=new T.Object3D(),houses=[],trees=[];
  const autt=(x,z)=>{if(!lay)return true;const hf=sc.haf||lay.haf&&[0,-1],n1=lay.sc==='strond'?60:lay.sc==='eyjar'?215:138;if(hf&&(hf[0]&&x*hf[0]>n1||hf[1]&&z*hf[1]>n1))return false;return !(lay.b||[]).some(b=>Math.abs(x-b[1])<b[3]/2+8&&Math.abs(z-b[2])<b[4]/2+8)&&!(lay.braut&&Math.abs(x)<92&&Math.abs(z)<62)&&!(lay.krani&&x>20&&x<75&&z<0&&z>-95)};
  if(!hvC)for(let i=0;i<(sc?sc.h:nord?60:34);i++){const a=rnd()*6.283,R=125+rnd()*130,x=Math.cos(a)*R*1.15,z=Math.sin(a)*R;if(autt(x,z))houses.push([x,z,rnd()])}
  // húsveggur: bárujárn, gluggar með hvítum ramma og dyr (grátónar, liturinn kemur frá hverju húsi)
  const wallT=()=>{const k='hus'+night;if(CACHE[k])return CACHE[k];const c=canvas(256,192),g=c.getContext('2d');g.fillStyle='#e9e9e9';g.fillRect(0,0,256,192);for(let x=0;x<256;x+=6){g.fillStyle='rgba(0,0,0,.09)';g.fillRect(x,0,2,192);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+3,0,1,192)}g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,180,256,12);
   for(const [x,y] of [[34,28],[108,28],[182,28],[34,106],[182,106]]){g.fillStyle='#ffffff';g.fillRect(x-5,y-5,50,54);g.fillStyle=night?'#ffd58a':'#39495a';g.fillRect(x,y,40,44);if(!night){g.fillStyle='rgba(190,215,235,.45)';g.beginPath();g.moveTo(x,y+30);g.lineTo(x+26,y);g.lineTo(x+40,y);g.lineTo(x+40,y+6);g.lineTo(x,y+44);g.fill()}g.fillStyle='#ffffff';g.fillRect(x+18,y,4,44);g.fillRect(x,y+14,40,3)}g.fillStyle='#ffffff';g.fillRect(106,102,46,82);g.fillStyle='#5a3f33';g.fillRect(111,107,36,77);
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return CACHE[k]=t};{}
  if(!hvC)for(let i=0;i<(sc?sc.t:o.country==='isl'?34:150);i++){const a=rnd()*6.283,R=(sc&&sc.t>150?82:96)+rnd()*(sc&&sc.t>150?90:120),x=Math.cos(a)*R*1.1,z=Math.sin(a)*R;if(autt(x,z))trees.push([x,z,rnd()])}
  const inst=(geo,mat,arr,fn)=>{const m=new T.InstancedMesh(geo,mat,arr.length);arr.forEach((q,i)=>{fn(q,i,dum,m);dum.updateMatrix();m.setMatrixAt(i,dum.matrix)});m.instanceMatrix.needsUpdate=true;S.add(m)};
  const WC=['#f1efe8','#e9dfc7','#cfd8dc','#a8483b','#4d6f8a','#d8bd72','#f4f2ec','#6f8a6d'].map(c=>new T.Color(c).multiplyScalar(night?.28:1)),RC=['#a33327','#2f4d6b','#3a3f45','#3e6b4c','#7a2f26'].map(c=>new T.Color(c).multiplyScalar(night?.3:1));
  const hs=q=>[6.5+q[2]*3.5,4.6+((q[2]*7)%1)*1.8,7.5+((q[2]*13)%1)*4];
  inst(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({roughness:.95,map:wallT()}),houses,(q,i,d,m)=>{const [w,h,l]=hs(q);d.position.set(q[0],h/2,q[1]);d.rotation.set(0,Math.floor(q[2]*4)*.4,0);d.scale.set(w,h,l);m.setColorAt(i,WC[Math.floor(q[2]*91)%WC.length])});
  {const v=(...a)=>a.map(([x,y])=>new T.Vector2(x,y)),gb=new T.ExtrudeGeometry(new T.Shape(v([-.5,0],[0,.45],[.5,0])),{depth:1,bevelEnabled:false});gb.translate(0,0,-.5);inst(gb,new T.MeshStandardMaterial({roughness:.95}),houses,(q,i,d,m)=>{const [w,h,l]=hs(q);d.position.set(q[0],h,q[1]);d.rotation.set(0,Math.floor(q[2]*4)*.4,0);d.scale.set(w,w*.75,l);m.setColorAt(i,WC[Math.floor(q[2]*91)%WC.length].clone().multiplyScalar(.9))});
   const sh=new T.Shape(v([-.58,-.07],[0,.45],[.58,-.07],[.58,.0],[0,.53],[-.58,.0])),rg=new T.ExtrudeGeometry(sh,{depth:1.1,bevelEnabled:false});rg.translate(0,0,-.55);inst(rg,new T.MeshStandardMaterial({roughness:.8}),houses,(q,i,d,m)=>{const [w,h,l]=hs(q);d.position.set(q[0],h,q[1]);d.rotation.set(0,Math.floor(q[2]*4)*.4,0);d.scale.set(w,w*.75,l);m.setColorAt(i,RC[Math.floor(q[2]*53)%RC.length])})}
  if(night){inst(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xffcf80,side:T.DoubleSide}),houses.flatMap(q=>[[q[0],q[1],q[2],-1],[q[0],q[1],q[2],1]]),(q,i,d)=>{const [w,h,l]=hs(q),ry=Math.floor(q[2]*4)*.4;d.position.set(q[0]+Math.sin(ry)*(q[1]<0?1:-1)*(l/2+.06)+Math.cos(ry)*q[3]*w*.22,h*.5,q[1]+Math.cos(ry)*(q[1]<0?1:-1)*(l/2+.06)-Math.sin(ry)*q[3]*w*.22);d.rotation.set(0,ry,0);d.scale.set(1.1,1.2,1)})}
  if(hvC)try{hv=G.R3hverfi(Object.assign(hvC,{T,S,near,std,box,crowd,rnd,canvas,CACHE,night,grey,late,snow,home,fill,HX,HZ,rough,L:lay,sc,lite:!!o.lite,still:adStill,glow,lampM,wallT,kind,noise,temp:wx.temp,name:o.name}))}catch(e){console.warn('hverfi',e)}
  const tc=new T.Color(snow?0x8fa091:night?0x16241a:o.country==='isl'?0x4f6b3a:0x3f6b34),tg=nord?new T.ConeGeometry(1,3,7):new T.IcosahedronGeometry(1.25,1);tg.translate(0,nord?1.6:1.7,0);
  inst(tg,new T.MeshStandardMaterial({roughness:1,flatShading:true}),trees,(q,i,d,m)=>{const s=(nord?1:1.7)+q[2]*1.8;d.position.set(q[0],0,q[1]);d.rotation.set(0,q[2]*6,0);d.scale.set(s,s*(1+q[2]*.4),s);m.setColorAt(i,tc.clone().multiplyScalar(.8+q[2]*.5))});
  // flóðljósamöstur
  for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const H=mid?32:22,X=x*(HX+(lay&&lay.braut?38:9)),Z=z*(HZ+(lay&&lay.braut?22:lay&&z<0&&lay.f.len>84&&!lay.f.bakki?24:13)),par=z>0?near:S,p=new T.Mesh(new T.CylinderGeometry(.22,.42,H,8),std(night?0x4a5560:0x9aa4ad,.6));p.position.set(X,H/2,Z);par.add(p);
   const b=new T.Group();box(b,5,3,.25,0,0,-.2,std(0x30373e));for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(b,.95,1,.2,(i-1.5)*1.2,(j-.5)*1.35,0,lampM);b.position.set(X,H+1,Z);b.lookAt(0,0,0);par.add(b);glow(par,X*.985,H+1,Z*.985,15)}
 }
 // ---- skuggi af stúkunni myndavélarmegin: ósýnilegur kassi sem varpar skugga á völlinn þótt stúkan sjálf sé falin ----
 if(hq&&!lite&&!night&&!grey&&(big||mid)){const cm0=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),ca=(w,h,d,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),cm0);m.position.set(x,y,z);m.castShadow=true;S.add(m)};
  if(stR){if(stR.cast)ca(230,1,stR.cast[1]*.7,0,stR.cast[0],44+stR.ut+stR.cast[1]*.68)}else if(big){const H=huge?36:31,D=huge?28:22;ca(230,1,D,0,H,51+D/2)}else{ca(108,.8,16,0,14,47)}}
 // ---- geislar frá flóðljósum ----
 if(!lite&&night&&G.R3beams){const k=(kind==='fog'?.3:wet||snow?.2:.085)*(big?1:.8),l=stR?stR.beams:big?[-48,-10,29].map(x=>[x,huge?35:30,-(40+15.5-4.4)]):[[-1,-1],[1,-1]].map(([x,z])=>[x*(HX+9),mid?33:23,z*(HZ+13)]);G.R3beams(T,S,l,k)}
 // ---- fánar: rísa upp úr stúkunni þegar heimaliðið skorar ----
 {const N=big?26:mid?14:7,geo=new T.PlaneGeometry(1,1,8,3),ig=new T.InstancedBufferGeometry();geo.translate(.5,0,0);ig.index=geo.index;ig.setAttribute('position',geo.attributes.position);ig.setAttribute('uv',geo.attributes.uv);const P=new Float32Array(N*3),D=new Float32Array(N*2);
  for(let i=0;i<N;i++){const s=i%3,sd=i%2?1:-1;let x,y,z;if(big){const ut=stR?stR.ut:0,r=2+rnd()*(stR?stR.rmin:16);if(s===0){x=(rnd()-.5)*70;z=-40-ut-r*.8;y=1.3+r*.44+1.6}else{x=sd*(59.5+ut+r*.8);z=(rnd()-.5)*56;y=1.3+r*.44+1.6}}else if(mid){const r=2+rnd()*8;x=sd*(59.5+r*.8);z=(rnd()-.5)*50;y=1+r*.44+1.6}else{x=sd*(HX+7.6);z=(rnd()-.5)*40;y=2}P.set([x,y,z],i*3);D.set([rnd()*20,.8+rnd()*.5],i*2)}
  ig.setAttribute('iPos',new T.InstancedBufferAttribute(P,3));ig.setAttribute('iD',new T.InstancedBufferAttribute(D,2));ig.instanceCount=N;
  const fm=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{uT:uni.uT,uExc:uni.uExc,uLight:uni.uLight,a:{value:cH[0]},b:{value:cH[1]}},vertexShader:`attribute vec3 iPos;attribute vec2 iD;uniform float uT;uniform vec2 uExc;varying vec2 vU;varying float vS;
   void main(){float up=smoothstep(.55,.95,uExc.x);vec3 r=normalize(cross(vec3(0.,1.,0.),cameraPosition-iPos));float w=sin(position.x*5.-uT*7.+iD.x);float sw=sin(uT*2.1+iD.x)*.7;
    vec3 p=iPos+r*(position.x*2.2*iD.y+sw)+vec3(0.,up*2.2-1.2+(position.y+.5)*1.35*iD.y+w*.16*position.x,0.)+vec3(0.,0.,w*.25*position.x);if(up<.02)p=vec3(0.,-50.,0.);vU=uv;vS=.86+.2*w*position.x;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform vec3 uLight,a,b;varying vec2 vU;varying float vS;void main(){vec3 c=abs(vU.y-.5)<.17?b:a;gl_FragColor=vec4(c*vS*uLight,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});const m=new T.Mesh(ig,fm);m.frustumCulled=false;S.add(m)}
 // ---- hornfánar ----
 for(const x of [-HX,HX])for(const z of [-HZ,HZ]){const p=new T.Mesh(new T.CylinderGeometry(.025,.025,1.5,6),std(0xf6f7f2,.5));p.position.set(x,.75,z);p.castShadow=hq;S.add(p);const f=new T.Mesh(new T.PlaneGeometry(.42,.3),new T.MeshStandardMaterial({color:home[0],side:T.DoubleSide}));f.position.set(x+.21*(x<0?-1:1),1.33,z);S.add(f)}
 // ---- mörk með neti sem bungar þegar boltinn lendir í því ----
 const netT=(()=>{const c=canvas(64,64),g=c.getContext('2d');g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=5;g.strokeRect(0,0,64,64);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t})();
 const netM=(a,b)=>{const t=netT.clone();t.repeat.set(a,b);t.needsUpdate=true;return new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide,color:night?0xdfe5ea:0xffffff,opacity:.5})};
 const goals=[-1,1].map(d=>{const g=new T.Group(),pmt=std(0xffffff,.35),bar=(a,b,r=.06,m=pmt)=>{const v=b.clone().sub(a),c=new T.Mesh(new T.CylinderGeometry(r,r,v.length()+r,12),m);c.position.copy(a).addScaledVector(v,.5);c.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());c.castShadow=hq;g.add(c)};
  const W=3.72,H=2.5,D1=.95*d,D2=2.05*d;bar(V(0,0,-W),V(0,H,-W));bar(V(0,0,W),V(0,H,W));bar(V(0,H,-W),V(0,H,W));const th=std(0xd5dade,.5);for(const s of [-1,1]){bar(V(0,H,s*W),V(D1,H-.06,s*W),.022,th);bar(V(D1,H-.06,s*W),V(D2,0,s*W),.022,th)}bar(V(D2,.02,-W),V(D2,.02,W),.022,th);
  // bak: hallar út frá þaki að jörðu
  const bg=new T.PlaneGeometry(2*W,1,30,10),bp=bg.attributes.position,base=[];for(let i=0;i<bp.count;i++){const z=bp.getX(i),t=bp.getY(i)+.5;base.push([mix(D2,D1,t),t*(H-.06),z])}
  const back=new T.Mesh(bg,netM(56,20));g.add(back);const tp=new T.PlaneGeometry(2*W,1,30,2),tpp=tp.attributes.position,tb=[];for(let i=0;i<tpp.count;i++){const z=tpp.getX(i),t=tpp.getY(i)+.5;tb.push([D1*t,H-.06*t,z])}const top=new T.Mesh(tp,netM(56,8));g.add(top);
  for(const s of [-1,1]){const sh=new T.Shape([new T.Vector2(0,0),new T.Vector2(0,H),new T.Vector2(Math.abs(D1),H-.06),new T.Vector2(Math.abs(D2),0)]),sg=new T.ShapeGeometry(sh);const m=new T.Mesh(sg,netM(7.5,7.5));m.rotation.y=d>0?0:Math.PI;m.position.z=s*W;g.add(m)}
  const N={d,hit:null,upd(now){let amp=0,hy=0,hz=0;if(N.hit){const t=(now-N.hit.t)/1000;if(t>2.4&&!N.hit.hold){N.hit=null}else{const k=Math.max(0,t);amp=N.hit.a*(Math.min(1,k/.09))*(.32+.68*Math.exp(-k*3.2)*Math.cos(k*9)*(k<.25?1:.85));hy=N.hit.y;hz=N.hit.z}}
    if(!amp&&N.flat)return;N.flat=!amp;for(let i=0;i<base.length;i++){const [x,y,z]=base[i],e=amp?Math.exp(-((y-hy)**2+(z-hz)**2)/.9)*(y>.05?1:.2):0;bp.setXYZ(i,x+d*(e*amp+.05*Math.sin(z*2.1)*(y>.1?1:0)),y,z)}bp.needsUpdate=true;
    for(let i=0;i<tb.length;i++){const [x,y,z]=tb[i];tpp.setXYZ(i,x,y-.07*Math.sin(Math.PI*Math.min(1,Math.abs(x/D1)))-.03*Math.sin(z*1.7)**2,z)}tpp.needsUpdate=true}};
  N.upd(0);g.position.set(d*HX,0,0);S.add(g);return N});
 let exc=[.05,.05];const want=[.05,.05];
 return {near,key,night,soft(v){uni.uSoft.value=v},
  setExc(h,a){want[0]=h;want[1]=a},
  // aðalljósið (skugginn) fylgir því svæði sem myndavélin horfir á, svo skuggarnir séu skarpir
  aim(x,z,half){const s=G.clamp(half,14,52),c=key.shadow.camera,q=s*2/2048*8;x=Math.round(x/q)*q;z=Math.round(z/q)*q;key.target.position.set(x,0,z);key.position.set(x+keyOff.x,keyOff.y,z+keyOff.z);if(Math.abs(c.right-s)>4||c.right!==c._s){c.left=-s;c.right=s;c.top=s*.8;c.bottom=-s*.8;c._s=s;c.updateProjectionMatrix()}},
  net(side,y,z,a,now,hold){const n=goals[side>0?1:0];n.hit={t:now,y,z,a,hold}},
  relax(){for(const n of goals)if(n.hit)n.hit.hold=false},
  tick(now,dt){uni.uT.value=now/1000%10000;if(!adStill)for(const t of adT)t.offset.x=(t.offset.x+Math.min(.1,dt)*.0042)%1;for(const i of [0,1]){exc[i]+=(want[i]-exc[i])*Math.min(1,dt*(want[i]>exc[i]?4.5:.7));}uni.uExc.value.set(exc[0],exc[1]);for(const n of goals)n.upd(now);if(hv&&hv.tick)hv.tick(now)}}
};
})(globalThis.G);
