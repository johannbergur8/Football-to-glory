// profill.js — Þjálfaraprófíll: sex eiginleikar stjórans á kvarðanum 1–20, dregnir í upphafi ferils.
// Summan er alltaf 60 (meðaltal 10), svo hver prófíll er skipti en ekki forgjöf: styrkur á einum stað kostar veikleika á öðrum.
//  ung  Uppeldi: 21 árs og yngri í þínu liði bæta sig hraðar eða hægar (1,2% á stig frá 10)
//  sam  Samningar: launakröfur (0,6% á stig) og verðmiðar annarra félaga (0,5% á stig) lækka eða hækka
//  thr  Þrek: leikmenn jafna sig hraðar eða hægar á milli leikja (1% á stig)
//  kle  Klefinn: ræður og köll hitta aðeins oftar eða sjaldnar í mark (hlidarlina.js)
//  fjo  Fjölmiðlar: stemningin í stúkunni leitar í hærra eða lægra jafnvægi (1 stig á stig)
//  aug  Auga fyrir leikmönnum: þú veist meira eða minna um leikmenn sem þú hefur ekki njósnað um (0,8 á stig)
// Að auki eitt sérkenni sem hefur engin áhrif. Draga má nýjan prófíl þrisvar fram að næsta keppnisleik; eftir það er hann fastur.
// Engin áhrif í áskorunum, stökum leikjum né Vinadeild, og ekkert á leikina sjálfa umfram ræðurnar sem fyrir voru.
// Vistast í s.manager.prof={v:{…},q: sérkenni,r: drættir eftir,lock: fastur}. Notar eigin slembigjafa svo slembiröð leiksins hreyfist ekki.
(function(G){
'use strict';
if(!G)return;
const S=()=>G.S,is=()=>G.lang==='is',T=(a,b)=>is()?a:b,B=(a,b)=>is()?G.pair(a,b):G.pair(b,a),esc=s=>G.esc(String(s??''));
const me=()=>{const s=S();return s&&s.user>=0?s.clubs[s.user]:null};
const on=()=>{const s=S();return !!(s&&!s.net&&!s.scen&&!s.mom&&s.user>=0&&s.manager&&me())};
const KEYS=['ung','sam','thr','kle','fjo','aug'];
const pm=(x,d=0)=>{const v=Math.abs(x).toFixed(d);return is()?v.replace('.',','):v};
const TR={
 ung:{n:['Uppeldi','Youth work'],e:d=>T(`Leikmenn 21 árs og yngri bæta sig ${pm(d*1.2)}% ${d>0?'hraðar':'hægar'}.`,`Players aged 21 and under improve ${pm(d*1.2)}% ${d>0?'faster':'slower'}.`)},
 sam:{n:['Samningar','Deals'],e:d=>T(`Leikmenn biðja um ${pm(d*.6,1)}% ${d>0?'lægri':'hærri'} laun og félög um ${pm(d*.5,1)}% ${d>0?'lægra':'hærra'} verð.`,`Players ask for ${pm(d*.6,1)}% ${d>0?'lower':'higher'} wages and clubs for ${pm(d*.5,1)}% ${d>0?'lower':'higher'} fees.`)},
 thr:{n:['Þrek','Fitness'],e:d=>T(`Leikmenn jafna sig ${pm(d)}% ${d>0?'hraðar':'hægar'} á milli leikja.`,`Players recover ${pm(d)}% ${d>0?'faster':'slower'} between matches.`)},
 kle:{n:['Klefinn','Dressing room'],e:d=>T(d>0?'Ræður og köll hitta oftar í mark.':'Ræður og köll missa oftar marks.',d>0?'Your talks and shouts land more often.':'Your talks and shouts miss more often.')},
 fjo:{n:['Fjölmiðlar','Media'],e:d=>T(d>0?'Stúkan er að jafnaði ánægðari með þig.':'Stúkan er að jafnaði tortryggnari í þinn garð.',d>0?'The stand is usually happier with you.':'The stand is usually warier of you.')},
 aug:{n:['Auga fyrir leikmönnum','Eye for a player'],e:d=>T(d>0?'Þú veist meira um leikmenn sem þú hefur ekki látið njósna um.':'Þú veist minna um leikmenn sem þú hefur ekki látið njósna um.',d>0?'You know more about players you have not had scouted.':'You know less about players you have not had scouted.')}};
const AVG=['Eins og hjá flestum stjórum.','About the same as most managers.'];
// sérkenni: hafa engin áhrif á neitt
const QUIRK=[['Bakkar í stæði í fyrstu tilraun.','Reverse-parks in one go.'],['Á þrjár alveg eins úlpur.','Owns three identical coats.'],['Man afmælisdaga allra vallarstjóra í deildinni.','Remembers the birthday of every groundsman in the league.'],
 ['Getur opnað hvaða nestisbox sem er.','Can open any lunchbox.'],['Skrifar leikkerfið á servíettur. Alltaf á servíettur.','Draws tactics on napkins. Always on napkins.'],['Hefur aldrei tapað skæri, blað, steinn gegn búningastjóranum.','Has never lost rock, paper, scissors to the kit manager.'],
 ['Kann veðurspána utanbókar og treystir henni samt ekki.','Knows the forecast by heart and still does not trust it.'],['Drekkur kaffið kalt. Viljandi.','Drinks coffee cold. On purpose.'],['Telur keilurnar eftir hverja æfingu. Þær eru alltaf einni færri.','Counts the cones after every session. There is always one missing.'],
 ['Flautar sama lagið fyrir hvern leik og veit ekki hvað það heitir.','Whistles the same tune before every match and does not know what it is called.'],['Stendur alltaf nákvæmlega á sama stað í boðvangnum.','Always stands on exactly the same spot in the technical area.'],['Á lukkutrefil sem enginn má þvo.','Owns a lucky scarf that nobody is allowed to wash.']];
// eigin slembigjafi (mulberry32)
const rng=seed=>{let a=seed>>>0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}};
const hashStr=str=>{let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
// einn skýr styrkur og einn skýr veikleiki, hitt nær miðju; summan er alltaf 60 og gildin á bilinu 4–17
function draw(seed){
 const r=rng(seed),ks=KEYS.slice(),d=[6,3,1,-1,-3,-6];
 for(let i=ks.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[ks[i],ks[j]]=[ks[j],ks[i]]}
 for(let n=Math.floor(r()*5);n>0;n--){const i=Math.floor(r()*6),j=Math.floor(r()*6);if(i!==j&&d[i]<7&&d[j]>-6){d[i]++;d[j]--}}
 const v={};ks.forEach((k,i)=>v[k]=10+d[i]);
 return {v,q:Math.floor(r()*QUIRK.length)}}
const seedNow=()=>(Date.now()^Math.floor(Math.random()*4294967296))>>>0;
function ensure(){
 const s=S();if(!s||!s.manager||s.user<0)return null;const m=s.manager;
 if(!m.prof||!m.prof.v||KEYS.some(k=>typeof m.prof.v[k]!=='number')){m.prof={...draw(hashStr((m.name||'')+'|'+(m.joined||0)+'|'+(s.clubs[s.user]?s.clubs[s.user].name:''))),r:3,lock:0}}
 return m.prof}
G.prof=()=>on()?ensure():null;
// frávik frá miðju (−6…+7); 0 þar sem prófíllinn gildir ekki
G.profAdj=k=>{const p=G.prof();return p?(p.v[k]||10)-10:0};
G.profDraw=draw;
G.profReroll=seed=>{const p=G.prof();if(!p||p.lock||!(p.r>0))return {ok:false};const n=draw(seed??seedNow());p.v=n.v;p.q=n.q;p.r--;if(p.r<=0)p.lock=1;return {ok:true}};
// ---- áhrifin ----
// uppeldi: aðeins vöxtur hjá 21 árs og yngri í þínu liði
{const b=G.growMonth;if(b)G.growMonth=(p,club,focus,mul)=>{const d=mul&&club&&p.age<=21?G.profAdj('ung'):0;return b(p,club,focus,d&&p.c===S().user?{...mul,up:mul.up*(1+d*.012)}:mul)}}
// samningar: launakröfur til þín og verðmiðar sem þú færð
{const b=G.wageDemand;if(b)G.wageDemand=(p,club)=>{const w=b(p,club),s=S(),d=club&&s&&club.id===s.user?G.profAdj('sam'):0;return d?Math.max(50,Math.round(w*(1-d*.006)/50)*50):w}}
{const b=G.asking;if(b)G.asking=(p,buyer)=>{const f=b(p,buyer),s=S(),d=buyer&&s&&buyer.id===s.user?G.profAdj('sam'):0;return d?Math.round(f*(1-d*.005)/1e3)*1e3:f}}
// þrek: endurheimt þinna manna
{const b=G.recover;if(b)G.recover=(p,base)=>{const r=b(p,base),s=S(),d=p&&s&&p.c===s.user?G.profAdj('thr'):0;return d?r*(1+d*.01):r}}
// auga: aðeins grunnþekkingin færist; það sem njósnarar hafa safnað stendur óbreytt
{const b=G.knows;if(b)G.knows=p=>{const r=b(p);if(r>=100)return r;const s=S(),d=G.profAdj('aug');if(!d||((s.know||{})[p.id]||0)>=r)return r;return Math.max(5,Math.min(99,Math.round(r+d*.8)))}}
// fjölmiðlar: stemningin leitar vikulega í 55 (events.js); hér færist það jafnvægi um eitt stig á stig
// keppnisleikur festir prófílinn
function day(){const s=S();if(!on())return;const p=ensure();if(!p)return;
 if(!p.told){p.told=1;tell(p)}
 const d=p.v.fjo-10;if(d&&G.weekday(s.day)===1&&s.ev&&typeof s.ev.fans==='number')s.ev.fans=Math.max(0,Math.min(100,s.ev.fans+d*.08))}
if(G.dayTick){const b=G.dayTick;G.dayTick=()=>{b();try{day()}catch(e){console.warn('profill',e)}}}
if(G.finishUserMatch){const b=G.finishUserMatch;G.finishUserMatch=(f,m)=>{try{const s=S();if(f&&!f.fr&&s&&!s.net&&!s.scen&&!s.mom&&s.manager&&s.manager.prof)s.manager.prof.lock=1}catch(e){console.warn('profill',e)}return b(f,m)}}
// ---- kynning: Hliðarlínan tekur nýja stjórann fyrir ----
const best=p=>KEYS.slice().sort((a,b)=>p.v[b]-p.v[a])[0],worst=p=>KEYS.slice().sort((a,b)=>p.v[a]-p.v[b])[0];
function tell(p){
 const s=S(),c=me(),nm=s.manager.name||T('stjórinn','the manager'),b=TR[best(p)].n,w=TR[worst(p)].n,q=QUIRK[p.q%QUIRK.length];
 if(!G.inbox)return;
 G.inbox({type:'press',title:B(`Hliðarlínan: hver er ${nm}?`,`Hliðarlínan: who is ${nm}?`),
  body:B(`Dísa Diktafónn hefur grafið upp það sem hægt er um stjórann hjá ${c.name}.\n\nSterkasta hliðin: ${b[0].toLowerCase()}.\nSú veikasta: ${w[0].toLowerCase()}.\nOg eitt enn, haft eftir ónefndum heimildarmanni í þvottahúsinu: ${q[0]}\n\nAllan prófílinn finnur þú undir Ferill.${p.lock?'':' Þar má draga nýjan fram að næsta keppnisleik.'}`,
   `Dísa Diktafónn has dug up what there is to know about the manager of ${c.name}.\n\nStrongest side: ${b[1].toLowerCase()}.\nWeakest: ${w[1].toLowerCase()}.\nAnd one more thing, according to an unnamed source in the laundry room: ${q[1]}\n\nThe full profile is under Career.${p.lock?'':' You can draw a new one there until your next competitive match.'}`)})}
// ---- viðmót: spjald á ferilsíðunni ----
if(typeof document==='undefined')return;
G.profCard=()=>{
 const p=G.prof();if(!p)return '';const q=QUIRK[p.q%QUIRK.length];
 const row=k=>{const v=p.v[k],d=v-10;return `<div class="prRow"><div class="attr"><span>${esc(T(...TR[k].n))}</span><div class="bar"><i data-t="${G.atTier?G.atTier(v):3}" style="width:${v*5}%"></i></div><b class="n">${v}</b></div><div class="small mut">${esc(d?TR[k].e(d):T(...AVG))}</div></div>`};
 return `<div class="card prof"><div class="row sp"><h2>${T('Þjálfaraprófíll','Manager profile')}</h2><span class="small mut">${T('Summan er alltaf 60','The total is always 60')}</span></div>
 <div class="small mut">${T('Sex eiginleikar á kvarðanum 1–20. Styrkur á einum stað kostar veikleika á öðrum, svo enginn prófíll er betri en annar. Hann er bara þinn.','Six traits on a scale of 1–20. Strength in one place costs weakness in another, so no profile is better than any other. It is just yours.')}</div>
 <div class="prGrid">${KEYS.map(row).join('')}</div>
 <div class="prQ"><span class="k">${T('Sérkenni','Quirk')}</span> ${esc(T(...q))} <span class="small mut">${T('Hefur engin áhrif. Er samt satt.','Has no effect. True all the same.')}</span></div>
 ${p.lock?`<div class="small mut">${T('Prófíllinn er fastur út ferilinn.','The profile is fixed for the rest of your career.')}</div>`:`<div class="row" style="align-items:center;flex-wrap:wrap"><button data-act="profre">${T('Draga nýjan prófíl','Draw a new profile')}</button><span class="small mut">${T(`${p.r} ${p.r===1?'dráttur':'drættir'} eftir. Festist við næsta keppnisleik.`,`${p.r} ${p.r===1?'draw':'draws'} left. Locks at your next competitive match.`)}</span></div>`}</div>`};
document.addEventListener('click',e=>{const el=e.target.closest('[data-act="profre"]');if(!el)return;const r=G.profReroll();if(r.ok){G.save&&G.save();G.render()}});
})(globalThis.G=globalThis.G||{});
