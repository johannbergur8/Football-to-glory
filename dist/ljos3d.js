// ljos3d.js — Birta og myndvinnsla þrívíddarleiksins (aðeins í bestu gæðum):
//  * ibl: himinninn lýsir leikmenn og gras (umhverfisbirta) í stað flatrar lýsingar
//  * post: ljómi frá björtum flötum, litvinnsla, örlítil skerpa, korn og dekktir jaðrar. Slekkur á sér ef tölvan ræður ekki við það
//  * spray: gras, mold, vatn eða snjór sem þyrlast upp undan takkaskóm
//  * beams: geislar frá flóðljósum, sterkari í þoku og úrkomu
// Ekkert hér blikkar og allt er teiknað í kóða.
(function(G){
'use strict';
const cl=(v,a,b)=>Math.min(b,Math.max(a,v));
// ---- umhverfisbirta ----
G.R3ibl=(T,R,o)=>{const {night,grey,late,snow,wet}=o,s=new T.Scene(),
  pal=night?{t:[.05,.07,.13],h:[.16,.19,.26],g:snow?[.3,.32,.34]:[.05,.09,.04],s:[1.5,1.5,1.45],p:18}:grey?{t:[.62,.68,.74],h:[.8,.83,.86],g:snow?[.7,.73,.75]:[.16,.22,.1],s:[.35,.35,.35],p:6}:late?{t:[.3,.42,.66],h:[1.05,.8,.55],g:snow?[.7,.66,.6]:[.2,.24,.09],s:[7,4.4,2.2],p:60}:{t:[.27,.47,.86],h:[.78,.86,.95],g:snow?[.75,.78,.82]:[.17,.25,.09],s:[7,6.4,5.2],p:90},
  v=a=>new T.Vector3(...a),dir=new T.Vector3(...o.sun).normalize(),
  m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,toneMapped:false,uniforms:{t:{value:v(pal.t)},h:{value:v(pal.h)},g:{value:v(pal.g)},s:{value:v(pal.s)},d:{value:dir},p:{value:pal.p},n:{value:night?1:0}},
   vertexShader:'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform vec3 t,h,g,s,d;uniform float p,n;varying vec3 vD;void main(){vec3 q=normalize(vD);float y=q.y;vec3 c=y>0.?mix(h,t,pow(y,.55)):mix(h*.6+g*.4,g,min(1.,-y*5.));c+=s*pow(max(0.,dot(q,d)),p);
    // flóðljós á fjórum hornum
    if(n>.5){vec3 a=vec3(abs(q.x),q.y,abs(q.z));c+=vec3(3.4,3.4,3.2)*pow(max(0.,dot(a,normalize(vec3(.72,.5,.62)))),60.);}gl_FragColor=vec4(c,1.);}`});
 s.add(new T.Mesh(new T.SphereGeometry(10,48,24),m));const g=new T.PMREMGenerator(R),rt=g.fromScene(s,.03,.1,30);g.dispose();m.dispose();return rt.texture};
// ---- myndvinnsla ----
G.R3post=(T,R,o)=>{
 const gl=R.getContext();if(!(gl instanceof WebGL2RenderingContext)||!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return null;
 const opt={type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,generateMipmaps:false},
  A=new T.WebGLRenderTarget(4,4,{...opt,depthBuffer:true,samples:4}),B=[1,2,3,4].map(()=>new T.WebGLRenderTarget(4,4,opt)),
  tri=new T.BufferGeometry();tri.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));tri.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,0,2,0,0,2]),2));
 const sc=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),me=new T.Mesh(tri);me.frustumCulled=false;sc.add(me);
 const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',mat=(u,f,x={})=>new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false,...x});
 const px=()=>({value:new T.Vector2()}),tx=()=>({value:null}),
  bright=mat({m:tx(),d:px(),k:{value:o.night?.85:1.35}},`uniform sampler2D m;uniform vec2 d;uniform float k;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 q=vec2(i<2?-1.:1.,mod(float(i),2.)<.5?-1.:1.);vec3 z=texture2D(m,v+q*d).rgb;if(z.r>=0.&&z.g>=0.&&z.b>=0.)c+=min(z,vec3(9.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(k,k+.9,l),1.);}`,{toneMapped:false}),
  blur=mat({m:tx(),d:px()},`uniform sampler2D m;uniform vec2 d;void main(){vec3 c=texture2D(m,v).rgb*.227;c+=(texture2D(m,v+d*1.385).rgb+texture2D(m,v-d*1.385).rgb)*.316;c+=(texture2D(m,v+d*3.231).rgb+texture2D(m,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`,{toneMapped:false}),
  // litur: kaldari skuggar og hlýrri ljós, mildur S-ferill. Tölurnar eru ólíkar eftir veðri og tíma dags
  L=o.night?{sh:[1,.99,1.04],hi:[1.04,1,.96],c:1.08,s:1,b:.55}:o.late?{sh:[.99,.99,1.04],hi:[1.06,1.01,.93],c:1.06,s:1.04,b:.4}:o.grey?{sh:[.98,1,1.03],hi:[1.01,1.01,.99],c:1.06,s:.96,b:.25}:{sh:[1,1,1.02],hi:[1.04,1.01,.95],c:1.07,s:1.04,b:.3},
  fin=mat({m:tx(),b1:tx(),b2:tx(),d:px(),b:{value:L.b},sh:{value:new T.Vector3(...L.sh)},hi:{value:new T.Vector3(...L.hi)},cs:{value:new T.Vector2(L.c,L.s)},t:{value:0}},`uniform sampler2D m,b1,b2;uniform vec2 d,cs;uniform float b,t;uniform vec3 sh,hi;
   float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
   void main(){vec3 c=texture2D(m,v).rgb;vec3 n=(texture2D(m,v+vec2(d.x,0.)).rgb+texture2D(m,v-vec2(d.x,0.)).rgb+texture2D(m,v+vec2(0.,d.y)).rgb+texture2D(m,v-vec2(0.,d.y)).rgb)*.25;c=max(vec3(0.),c+clamp(c-n,-.12,.12)*.45);
    c+=(texture2D(b1,v).rgb*.6+texture2D(b2,v).rgb*.7)*b;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    c=gl_FragColor.rgb;float l=dot(c,vec3(.2126,.7152,.0722));c*=mix(sh,hi,smoothstep(.12,.75,l));c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,cs.y);c=(c-.44)*cs.x+.44;
    vec2 q=v-.5;c*=1.-.34*smoothstep(.22,.78,dot(q,q)*1.7);c+=(h(gl_FragCoord.xy+t)-.5)*.016;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`);
 let w=0,h=0;const run=(mt,to)=>{me.material=mt;R.setRenderTarget(to);R.render(sc,cam)};
 return {size(W,H){W=Math.max(8,W);H=Math.max(8,H);if(W===w&&H===h)return;w=W;h=H;A.setSize(W,H);const a=[W>>2,H>>2].map(z=>Math.max(4,z)),c=[W>>4,H>>4].map(z=>Math.max(4,z));B[0].setSize(...a);B[1].setSize(...a);B[2].setSize(...c);B[3].setSize(...c)},
  render(S,camera,now){const au=R.shadowMap.autoUpdate;R.setRenderTarget(A);R.clear();R.render(S,camera);R.shadowMap.autoUpdate=false;
   bright.uniforms.m.value=A.texture;bright.uniforms.d.value.set(1/w,1/h);run(bright,B[0]);
   const bl=(a,b,x,y)=>{blur.uniforms.m.value=a.texture;blur.uniforms.d.value.set(x,y);run(blur,b)};
   bl(B[0],B[1],1/B[0].width,0);bl(B[1],B[0],0,1/B[0].height);bl(B[0],B[2],1/B[2].width,0);bl(B[2],B[3],0,1/B[2].height);bl(B[3],B[2],2/B[2].width,0);bl(B[2],B[3],0,2/B[2].height);
   const u=fin.uniforms;u.m.value=A.texture;u.b1.value=B[0].texture;u.b2.value=B[3].texture;u.d.value.set(1/w,1/h);u.t.value=Math.floor(now/90)%64;run(fin,null);R.shadowMap.autoUpdate=au},
  dispose(){A.dispose();for(const b of B)b.dispose();for(const m of [bright,blur,fin])m.dispose();tri.dispose()}}};
// ---- agnir undan takkaskóm ----
G.R3spray=(T,S,o)=>{const N=140,P=new Float32Array(N*3),C=new Float32Array(N*3),Z=new Float32Array(N),V=[],g=new T.BufferGeometry();for(let i=0;i<N;i++)V.push({l:0});
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('sz',new T.BufferAttribute(Z,1));
 const m=new T.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,uniforms:{k:{value:600}},vertexShader:'attribute float sz;varying vec3 vC;uniform float k;void main(){vC=color;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=sz<=0.?0.:max(1.,sz*k/-q.z);}',
  fragmentShader:`varying vec3 vC;void main(){vec2 q=gl_PointCoord-.5;float a=1.-smoothstep(.3,.5,length(q));if(a<.05)discard;gl_FragColor=vec4(vC,a);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}),pt=new T.Points(g,m);pt.frustumCulled=false;pt.visible=false;S.add(pt);
 const col=(o.snow?['#eef3f7','#dfe7ee']:o.wet?['#a9bfc4','#c4d4d6','#3f4d2a','#4b3b26']:['#4f6a34','#5c4a2c','#6f8544','#3d5529']).map(c=>new T.Color(c).multiplyScalar(o.night?.7:1)),F=o.snow||o.wet?1.5:1;let at=0,on=0;
 return {burst(x,z,dx,dz,n,v){n=Math.round(n*F);for(let i=0;i<n;i++){const q=V[at],a=(Math.random()-.5)*1.5,c=Math.cos(a),s=Math.sin(a),r=v*(.35+Math.random()*.8);q.l=q.L=.45+Math.random()*.5;q.x=x+(Math.random()-.5)*.25;q.y=.03;q.z=z+(Math.random()-.5)*.25;q.a=(dx*c-dz*s)*r;q.c=(dz*c+dx*s)*r;q.b=v*(.35+Math.random()*.55);q.s=.018+Math.random()*.045;const k=col[Math.floor(Math.random()*col.length)];C[at*3]=k.r;C[at*3+1]=k.g;C[at*3+2]=k.b;at=(at+1)%N}on=1.2;g.attributes.color.needsUpdate=true},
  step(dt,k){m.uniforms.k.value=k;if(on<=0){pt.visible=false;return}on-=dt;pt.visible=true;for(let i=0;i<N;i++){const q=V[i];if(q.l<=0){Z[i]=0;continue}q.l-=dt;q.b-=9.8*dt;q.x+=q.a*dt;q.y+=q.b*dt;q.z+=q.c*dt;if(q.y<.02){q.y=.02;q.b=0;q.a*=.6;q.c*=.6}P[i*3]=q.x;P[i*3+1]=q.y;P[i*3+2]=q.z;Z[i]=q.l>0?q.s*cl(q.l/q.L*2.4,0,1):0}g.attributes.position.needsUpdate=true;g.attributes.sz.needsUpdate=true}}};
// ---- geislar frá flóðljósum ----
G.R3beams=(T,par,list,k)=>{if(!list.length)return;const L=62,g=new T.ConeGeometry(15,L,18,1,true);g.translate(0,-L/2,0);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false,uniforms:{k:{value:k}},vertexShader:'varying float vL,vN;void main(){vL=-position.y/62.;vec4 q=modelViewMatrix*vec4(position,1.);vN=abs(dot(normalize(normalMatrix*normal),normalize(-q.xyz)));gl_Position=projectionMatrix*q;}',
  fragmentShader:'uniform float k;varying float vL,vN;void main(){float a=pow(clamp(1.-vL,0.,1.),2.2)*pow(clamp(vN,0.,1.),2.4)*k*(1.-smoothstep(7.,15.,cameraPosition.y));gl_FragColor=vec4(vec3(1.,.97,.9)*a,a);}'});
 for(const [x,y,z] of list){const c=new T.Mesh(g,m);c.position.set(x,y,z);const d=new T.Vector3(-x*.8,-y,-z*.75).normalize();c.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),d);c.renderOrder=5;par.add(c)}};
})(globalThis.G);
