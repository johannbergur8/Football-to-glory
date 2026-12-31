// Næði: hvað má trufla þig og hvenær. „Áfram“ stoppar aðeins þegar eitthvað þarf svar eða skiptir máli, bréfið sem opnast er það
// sem bíður svars (ekki það nýjasta), talan við pósthólfið telur ekki slúður, og þú ræður sjálf(ur) hversu oft fólkið kemur með mál til þín.
// Líka samningar sem enda við lok tímabils í hverju landi og verkefni vikunnar á síðunni eftir leik í stað sprettiglugga.
(function(G){
'use strict';
const S=()=>G.S,T=(is,en)=>G.lang==='is'?is:en,esc=x=>G.esc?G.esc(x):String(x);
// ---------- Hversu oft koma mál til þín ----------
const BIL=[32,15,4]; // dagar á milli mála: sjaldan, hæfilega, oft
G.uppTidni=()=>{let v=null;try{v=localStorage.vs2upp}catch(e){}return v==='0'||v==='1'||v==='2'?+v:1};
const MAL={ev:1,evp:1,gossip:1,bribe:1,rant:1};
G.maUpp=()=>{const s=S();if(!s||!s.inbox)return true;let d=-999;for(const m of s.inbox)if(MAL[m.action]&&!m.vow&&!m.dif&&m.day>d)d=m.day;return s.day-d>=BIL[G.uppTidni()]};
G.naediKort=()=>{const v=G.uppTidni(),r=(k,a,b)=>`<button data-act="upp:${k}" aria-pressed="${v===k}" class="${v===k?'pri':''}" style="text-align:left;white-space:normal"><b>${a}</b><br><span class="small">${b}</span></button>`;
 return `<div class="card" id="naediK"><h2>${T('Hversu oft má trufla þig?','How often may we bother you?')}</h2><div class="grid g3">${r(0,T('Sjaldan','Rarely'),T('Eitt mál á mánuði. Restin er fótbolti.','One matter a month. The rest is football.'))}${r(1,T('Hæfilega','Now and then'),T('Um tvö mál á mánuði.','About two matters a month.'))}${r(2,T('Oft','Often'),T('Gerða, Steinþór og lundinn í hverri viku.','Gerða, Steinþór and the puffin every week.'))}</div><div class="small mut">${T('Á við um mál sem þurfa svar: skrifstofuna, leikmenn, slúður og uppákomur. Tilboð, samningar og stjórnin koma alltaf til skila.','Applies to matters that need an answer: the office, players, gossip and odd events. Offers, contracts and the board always get through.')}</div></div>`};
if(typeof document!=='undefined')document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act^="upp:"]');if(!b)return;try{localStorage.vs2upp=b.dataset.act.slice(4)}catch(x){}const y=scrollY,k=document.getElementById('naediK');if(k)k.outerHTML=G.naediKort();scrollTo(0,y)});

// ---------- Bréfin ----------
const LYKIL={offer:1,bid:1,contract:1,board:1,job:1,injury:1,dilemma:1};
// skiptir bréfið máli? (talið við pósthólfið og feitletrað þar til það er lesið)
// svarað eða útrunnið mál og gamlar fréttir (eldri en 10 daga) hætta að telja af sjálfu sér, annars hleðst talan upp allt tímabilið
G.brefLykil=m=>{const s=S();if(m.action&&G.tharfSvar&&s&&!s.net)return G.tharfSvar(m);if(s&&s.day-m.day>10)return false;return !!(m.important||m.action||LYKIL[m.type]||m.type==='window'&&m.w!=='c')};
const opinMal=()=>{const s=S();return (s.bids||[]).some(b=>['pending','countered','accepted'].includes(b.status)&&(b.buyer===s.user||b.seller===s.user||b.to===s.user))||(s.talks||[]).some(x=>x.status==='open')};
// á „Áfram“ að stoppa við bréfið?
G.brefStopp=m=>{if(m.read)return false;if(m.action)return true;if(m.type==='board')return !!m.important;if(m.type==='window')return m.w==='o'||m.w==='c1'&&opinMal();if(m.type==='youth')return !!m.important&&!m.auto;return !!m.important&&m.type!=='news'};
// hvaða bréf á að opna: fyrst það sem bíður svars (elsta ólesna), svo það sem skiptir máli, annars það nýjasta
G.brefFremst=()=>{const s=S(),A=s.inbox.slice(0,60);if(!A.length)return null;const sv=G.tharfSvar?A.filter(m=>!m.read&&G.tharfSvar(m)):[];if(sv.length)return sv[sv.length-1].id;const ny=A.filter(m=>!m.read&&G.brefStopp(m));if(ny.length)return ny[0].id;const ly=A.find(m=>!m.read&&G.brefLykil(m)&&s.day-m.day<8);return (ly||A.slice(0,6).find(m=>m.body||m.action)||A[0]).id};
G.olesin=()=>{const s=S();return s&&s.inbox?s.inbox.filter(m=>!m.read&&G.brefLykil(m)).length:0};

// ---------- Samningar enda þegar tímabilinu lýkur ----------
// Ísland, Noregur og Svíþjóð leika frá vori til hausts: þar enda samningar um áramót. Annars staðar 30. júní.
const SUMAR={isl:1,nor:1,swe:1};
G.sumarLand=c=>!!(c&&SUMAR[c.country]);
G.samLok=p=>{const s=S();if(!s||p.c==null||p.c<0||p.loan||p.ce==null||p.ce<=s.day)return;const c=s.clubs[p.c];if(!c)return;const w=SUMAR[c.country]?[12,31]:[6,30],y=G.ymd(p.ce)[0];let b=null,bd=1e9;for(const k of [y-1,y,y+1]){const d=G.day(k,w[0],w[1]);if(d<s.day+20)continue;const q=Math.abs(d-p.ce);if(q<bd||q===bd&&d>b){bd=q;b=d}}if(b!=null)p.ce=b};
const allir=()=>{const s=S();if(s&&s.players&&!s.net)for(const p of s.players)G.samLok(p)};
// hvenær endar nýr samningur? Framlenging leggst aftan við tímabilið sem er í gangi og styttir aldrei gildandi samning
G.samEndir=(p,ar,c,framl)=>{const s=S();c=c||s.clubs[p.c];if(!c)return s.day+Math.round(ar*365);const w=SUMAR[c.country]?[12,31]:[6,30],gild=framl&&p.ce>s.day,t=(gild&&p.ce-s.day<370?p.ce:s.day+20)+Math.round(ar*365),lagm=Math.max(s.day+20,gild?p.ce+30:0),y=G.ymd(Math.max(t,lagm))[0];
 let b=null,bd=1e9;for(let k=y-1;k<=y+2;k++){const d=G.day(k,w[0],w[1]);if(d<lagm)continue;const q=Math.abs(d-t);if(q<=bd){bd=q;b=d}}return b??t};
{const c0=G.setContract;if(c0)G.setContract=(p,ar,laun,dagur)=>{const fyrra=p.ce,r=c0(p,ar,laun,dagur);try{const s=S();if(s&&s.clubs&&!s.net&&p.c>=0&&!p.loan){if(dagur==null)p.ce=G.samEndir({c:p.c,ce:fyrra},ar,null,p.boughtDay!==s.day);else G.samLok(p)}}catch(e){}return r};
 const n0=G.newGame;if(n0)G.newGame=o=>{const r=n0(o);try{const s=S();if(s&&!s.net){if(s.samA==null)s.samA=2;s.samV=1}allir()}catch(e){console.warn('næði',e)}return r};
 // eldri ferlar: frá 4.00 spyr aðstoðarþjálfarinn fyrst. Þeir sem slökktu sjálfir á honum halda því.
 const l0=G.load;if(l0)G.load=()=>{const r=l0();if(r)try{const s=S();if(s&&!s.net&&!s.samV){s.samV=1;if(s.samA!==0)s.samA=2}allir()}catch(e){console.warn('næði',e)}return r};
 const d0=G.dayTick;if(d0)G.dayTick=(...a)=>{const r=d0(...a);try{const s=S();if(s&&!s.net&&G.ymd(s.day)[2]===1)allir()}catch(e){}return r}}

// ---------- Verkefni vikunnar á síðunni eftir leik ----------
{const p0=G.postmatch;if(p0)G.postmatch=()=>{const h=p0(),s=S(),n=s&&s.chNew;if(!h||!n||n.d!==s.day||!n.k.length||s.mom)return h;
 const b=`<div class="chDone"><b>${T(n.k.length>1?'Verkefni vikunnar kláruð':'Verkefni vikunnar klárað',n.k.length>1?'Weekly tasks done':'Weekly task done')}</b>${n.k.map(k=>`<span>✓ ${esc(G.challengeText(k))}</span>`).join('')}</div>`,i=h.indexOf('<div class="ftGrid">');return i>=0?h.slice(0,i)+b+h.slice(i):h+b}}
})(globalThis.G=globalThis.G||{});
