// spila.js — Fyrstu mínúturnar: „Spila strax“ (lið valið og beint á völlinn), vísbending til þeirra sem eru inni í Facebook-appinu
// og sjálfgefin þrívídd í tölvum sem ráða við hana. Hleðst á eftir i18n/realclubs en á undan start.js og matchui.js þarf G.sjalfgefid3d.
(function(G){
'use strict';
if(typeof document==='undefined'||!G)return;
const T=(a,b)=>G.lang==='is'?a:b,esc=s=>G.esc(String(s??''));
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};

// ---- þrívídd sjálfgefin: tölva með mús, nógu stór gluggi og alvöru skjákort. Símar byrja í tvívídd (3D-takkinn er alltaf við höndina) ----
let tolva=null;
G.sjalfgefid3d=()=>{
 if(tolva!=null)return tolva;tolva=false;
 try{
  if(!matchMedia('(pointer:fine)').matches||innerWidth<900||navigator.webdriver||navigator.connection&&navigator.connection.saveData||navigator.deviceMemory&&navigator.deviceMemory<4)return false;
  const c=document.createElement('canvas'),g=c.getContext('webgl2');if(!g)return false;
  const x=g.getExtension('WEBGL_debug_renderer_info'),n=String(x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'');
  tolva=!/swiftshader|llvmpipe|software|basic render/i.test(n);const l=g.getExtension('WEBGL_lose_context');if(l)l.loseContext()
 }catch(e){tolva=false}
 return tolva};
// ráði tölvan illa við hana er skipt yfir í tvívídd einu sinni, með skýringu. Eigið val spilarans er aldrei tekið af honum.
if(ls.get('vs2three')==null){let n=0,sum=0,sidast=0,buid=false;
 const maela=now=>{if(buid)return;const l=G.liveMatch&&G.liveMatch();if(ls.get('vs2three')!=null){buid=true;return}
  if(l&&l.r3&&!l.paused&&document.visibilityState==='visible'){const d=now-sidast;if(sidast&&d<850){sum+=d;n++} // falinn eða hálffalinn gluggi teiknar einn ramma á sekúndu; það segir ekkert um tölvuna
   sidast=now;
   if(sum>9000){buid=true;if(sum/n>95){const b=document.getElementById('l2d');if(b){b.click();G.toast&&G.toast(T('Tölvan réð illa við þrívíddina, svo við skiptum í tvívídd. 3D-takkinn er undir vellinum.','3D was too heavy for this computer, so we switched to 2D. The 3D button is below the pitch.'))}}return}}
  else sidast=0;
  setTimeout(()=>requestAnimationFrame(maela),l&&l.r3?0:1200)};
 requestAnimationFrame(maela)}

// ---- innbyggðir vafrar samfélagsmiðla geyma ferilinn sér ----
const app=()=>{const u=navigator.userAgent||'';return /Instagram/i.test(u)?'Instagram':/FBAN|FBAV|FB_IAB|FBIOS/i.test(u)?/Messenger/i.test(u)?'Messenger':'Facebook':/Snapchat/i.test(u)?'Snapchat':/TikTok|musical_ly|Bytedance/i.test(u)?'TikTok':''};
G.innanApps=()=>{
 const a=app();if(!a||ls.get('ahl_app')==='1')return '';const vf=/Android/i.test(navigator.userAgent)?'Chrome':'Safari';
 return `<div class="nsApp" role="note"><p><b>${T(`Þú ert inni í ${a}-appinu.`,`You are inside the ${a} app.`)}</b> ${T(`Ferillinn þinn vistast þá bara hér og finnst ekki í ${vf}. Ýttu á punktana þrjá og veldu að opna síðuna í vafra, eða afritaðu slóðina.`,`Your career would only be saved here and cannot be found in ${vf}. Tap the three dots and choose to open the page in your browser, or copy the link.`)}</p><div><button type="button" data-sp="afrita">${T('Afrita slóðina','Copy the link')}</button><button type="button" data-sp="skil">${T('Skil','Got it')}</button></div></div>`};
async function afrita(b){
 const u=location.origin+'/';let ok=false;
 try{await navigator.clipboard.writeText(u);ok=true}catch(e){try{const i=document.createElement('input');i.value=u;i.readOnly=true;b.after(i);i.select();i.setSelectionRange(0,99);ok=document.execCommand('copy');i.remove()}catch(e2){}}
 b.textContent=ok?T('Afritað','Copied'):u.replace(/^https?:\/\/|\/$/g,'')}
document.addEventListener('click',e=>{const el=e.target.closest('[data-sp]');if(!el)return;if(el.dataset.sp==='afrita')afrita(el);else if(el.dataset.sp==='skil'){ls.set('ahl_app','1');const n=el.closest('.nsApp');if(n)n.remove()}});

// ---- „Spila strax“: listinn ----
const DEILDIR={is:['isl','eng'],en:['eng','isl']};
// Einn stór takki sem fer beint í leik (liðið dregið úr hattinum), svo liðin fyrir þá sem vilja velja sjálfir.
// Áður var „Spila strax“ flipi sem var þegar valinn: í síma gerðist ekkert sýnilegt þegar ýtt var á hann og liðin voru fyrir neðan skjáinn.
const leidir=()=>`<div class="nsQw"><button data-ns="mode:sc"><b>${T('Veldu áskorun','Pick a challenge')}</b><span>${T('Bjargaðu liði á síðustu mínútunum','Save a team in the final minutes')}</span></button><button data-ns="mode:free"><b>${T('Frjáls ferill','Free career')}</b><span>${T('Hvaða félag sem er, þínar reglur','Any club, your rules')}</span></button></div>`;
G.spilaListi=(zone,shield)=>`<div class="nsScr nsQ" id="nsScr"><button class="nsHat" data-ns="spila:?"><b>${T('Spila strax','Play now')}</b><span>${T('Við drögum lið úr hattinum og flautum á','We draw a team from the hat and kick off')}</span></button>
 <div class="nsQh"><h2>${T('Eða veldu þitt lið','Or pick your team')}</h2><p>${T('Þú ferð beint á völlinn í fyrsta leik tímabilsins. Þér líkar við liðið? Þá heldurðu bara áfram með það.','You go straight to the first match of the season. Like the team? Then you simply carry on with it.')}</p></div>
 ${DEILDIR[G.lang==='is'?'is':'en'].map((cc,i)=>{const t=G.country(cc).tiers[0];return `<section><h3>${esc(t.name)}</h3><div class="nsQg">${t.clubs.map(([n,s,a,b])=>{const c={name:n,short:s,col:[a,b]};return `<button data-ns="spila:${cc}|${esc(n)}">${zone(c,shield(c,44))}<b>${esc(n)}</b></button>`}).join('')}</div></section>${i?'':'<div class="nsDag"></div>'+leidir()}`}).join('')}
 <p class="nsQm"><button data-ns="mode:free">${T('Sjá öll félög í níu löndum','See every club in nine countries')}</button></p>
 ${G.innanApps()}</div>`;
// hatturinn: lið úr efri hlutanum en ekki það allra besta, svo fyrsti leikurinn sé hvorki gefinn né vonlaus
G.spilaHattur=(clubs,str)=>{const a=clubs.slice().sort((x,y)=>str(y.id)-str(x.id)),n=a.length;return a[1+Math.floor(Math.random()*Math.max(1,Math.min(n-1,Math.round(n*.55))))]};

// ---- frá nýjum ferli að upphafsflautinu: dagarnir líða, svo er leikurinn opnaður ----
G.spilaByrja=async(club,bid)=>{
 const s=G.S;let k=0;if(s.fw)s.fw.d.play=1;if(G.samByrjun)G.samByrjun();if(G.sjalfgefid3d()&&G.R3)G.R3.load();
 while(!G.todayUserFixture()&&k++<60){G.dayTick();if(k%5===0)await bid()}
 return !!G.todayUserFixture()};
const st=document.createElement('style');st.textContent=`
.nsRoot[data-mode=q] .nsBody{grid-template-columns:minmax(0,1fr);padding-inline:24px}.nsRoot[data-mode=q] .nsPanel{display:none}
.nsQ{padding-bottom:28px}.nsQh{margin:4px 0 14px}.nsQh h2{font:900 34px/1.05 var(--disp);margin:0 0 4px}.nsQh p{margin:0;font-size:16.5px;max-width:62ch;color:var(--mut)}
.nsQ h3{font-size:15px;margin:18px 0 8px;color:var(--mut);font-weight:600}
.nsQg{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:10px}
.nsQg button{display:flex;flex-direction:column;padding:0;border-radius:12px;overflow:hidden;background:var(--panel);text-align:left;min-height:0;border:2px solid transparent}.nsQg button:hover{border-color:var(--chalk)}
.nsQg .nsZ{min-height:66px;padding:8px 12px}.nsQg b{padding:9px 12px 10px;font-size:15.5px;line-height:1.2;overflow-wrap:anywhere}
.nsQm{margin:20px 0 0}
.nsRoot .nsHat{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:min(100%,560px);min-height:88px;padding:14px 20px;margin:4px 0 20px;border-radius:14px;background:var(--acc);color:#fff;text-align:center}:root.dark .nsRoot .nsHat{color:#06281a}.nsHat b{font:900 38px/1 var(--disp)}.nsHat span{font-size:16px;font-weight:600;line-height:1.25}.nsRoot .nsHat:hover{filter:brightness(1.06)}.nsRoot .nsHat:active{transform:translateY(1px)}
.nsQw{display:none}.nsDag:empty{display:none}.nsDag{margin-top:18px}
.nsApp{background:#f3f7f1;color:#10291c;border-radius:12px;padding:12px 14px;margin:10px 0 0;font-size:15px}.nsApp p{margin:0 0 10px}.nsApp div{display:flex;gap:8px;flex-wrap:wrap}.nsApp button{background:#10291c;color:#f3f7f1}.nsApp button+button{background:transparent;color:#10291c;border:1px solid #10291c55}
@media (max-width:980px){.nsRoot[data-mode=q] .nsWays{display:none}.nsRoot[data-mode=q] .nsTop:not(:has(.nsHeld)){padding-bottom:14px}.nsRoot[data-mode=q] .nsLow:not(:has(.nsHeld)){display:none}.nsRoot .nsHat{width:100%;margin:2px 0 16px}
.nsQw{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:22px 0 4px}.nsQw button{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;padding:13px 14px;background:var(--panel);border:1px solid var(--line);border-radius:12px;white-space:normal}.nsQw b{font:900 21px/1.05 var(--disp)}.nsQw span{font-size:14px;font-weight:500;line-height:1.3;color:var(--mut)}
.nsRoot[data-mode=q] .nsBody{padding-inline:0}.nsQ{padding-inline:0;margin-inline:0}.nsQh h2{font-size:28px}.nsQh p{font-size:15.5px}}
@media (max-width:600px){.nsRoot[data-mode=q] .nsTop:not(:has(.nsHeld)){padding-top:148px;background:linear-gradient(180deg,#0b2a1b00 96px,#0b2a1bb3 158px,#0b2a1b 206px),url(hq/vollur-s.webp) 50% 0/auto 216px no-repeat #0b2a1b}.nsQg{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.nsQg .nsZ{min-height:58px;padding:6px 8px}.nsQg .nsZ .crest{width:38px;height:38px}.nsQg b{padding:7px 8px 9px;font-size:14px}}`;
document.head.append(st)
})(globalThis.G);
