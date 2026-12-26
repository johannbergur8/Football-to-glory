// friendly.js — Æfingaleikir á undirbúningstímabilinu (og í íslenska vetrarhléinu, sem er langt).
// Úrslitin telja hvergi: engin stig, engin bönn, engin meiðsli, engin áhrif á stjórnina eða orðspor.
// Þeir eru geymdir sem „keppni“ í bikarkerfinu (kind:'friendly'), svo dagatalið, leikdagurinn og leikurinn sjálfur virka óbreytt.
(function(G){
'use strict';
if(!G)return;
const S=()=>G.S,T=(a,b)=>G.lang==='is'?G.pair(a,b):G.pair(b,a);
const LAB={easy:['Upphitun','Warm-up'],local:['Undirbúningstímabil','Pre-season'],trip:['Æfingaferð','Training camp'],big:['Stórleikur undirbúningstímabilsins','Pre-season showpiece']};
// félagið má ekki eiga annan leik sama dag eða dagana í kring
const busy=(id,d)=>{const s=S(),lg=G.leagueOf(s.clubs[id]);if(lg&&lg.fixtures.some(f=>f.hg==null&&Math.abs(f.d-d)<=1&&(f.h===id||f.a===id)))return true;
 for(const c of s.cups||[])for(const r of c.rounds||[])for(const t of r.ties||[])if(t.hg==null&&Math.abs(t.d-d)<=1&&(t.h===id||t.a===id))return true;return false};
const mine=c=>c.rounds.some(r=>(r.ties||[]).some(t=>t.hg==null&&(t.h===S().user||t.a===S().user)));
function plan(){const s=S();if(!s||s.net||s.user<0||s.mom||!s.cups)return;
 const me=s.clubs[s.user],lg=G.leagueOf(me);if(!lg||!lg.fixtures.length||lg.fixtures.some(f=>f.hg!=null))return; // nýtt tímabil er ekki hafið
 const first=Math.min(...lg.fixtures.map(f=>f.d)),left=first-s.day,key=lg.country+'|'+lg.season+'|'+s.user;
 if(s.frPlan===key||left>56||left<21)return;s.frPlan=key;
 s.cups=s.cups.filter(c=>c.kind!=='friendly'||mine(c)&&!c.done);if(s.cups.some(c=>c.kind==='friendly'))return;
 const isl=me.country==='isl',offs=(isl?[49,40,31,22,12]:[34,26,18,10]).filter(o=>o<=left-3),kinds=isl?['easy','local','trip','big','local']:['easy','trip','big','local'];
 const all=s.clubs.filter(c=>c.id!==me.id&&!c.vacantClub&&G.leagueOf(c)),used=new Set(),d0=me.str;
 const pick=(kind,d)=>{const home=c=>c.country===me.country,ok=c=>!used.has(c.id)&&!busy(c.id,d);let L=[];
  if(kind==='easy'){L=all.filter(c=>home(c)&&G.leagueOf(c).tier>lg.tier&&c.str<=d0-2&&c.str>=d0-18&&ok(c));if(!L.length)L=all.filter(c=>home(c)&&c.str<=d0-3&&c.str>=d0-16&&ok(c))}
  if(kind==='local')L=all.filter(c=>home(c)&&Math.abs(c.str-d0)<=6&&lg.clubs.indexOf(c.id)<0&&ok(c));
  if(kind==='trip')L=all.filter(c=>!home(c)&&Math.abs(c.str-d0)<=3&&ok(c));
  if(kind==='big')L=all.filter(c=>c.str>=d0+4&&c.str<=d0+13&&ok(c));
  if(!L.length)L=all.filter(c=>Math.abs(c.str-d0)<=8&&ok(c)); // ekkert fannst í flokknum: einhver álíka sterkur
  if(!L.length)return null;L.sort((a,b)=>Math.abs(a.str-d0)-Math.abs(b.str-d0));const c=L[Math.floor(G.rand()*Math.min(L.length,kind==='big'?10:7))];used.add(c.id);return c};
 const c={id:G.uid(),kind:'friendly',country:null,name:'Friendly',nm:['Æfingaleikur','Friendly'],eid:null,size:2,pre:false,entrants:[me.id],alive:[],rounds:[],ri:0,done:false,winner:null,season:lg.season};
 const rows=[];
 offs.forEach((o,i)=>{let d=first-o;for(let k=0;k<4&&busy(me.id,d);k++)d++;if(busy(me.id,d)||d>=first-2)return;const kind=kinds[i%kinds.length],op=pick(kind,d);if(!op)return;
  const atHome=kind==='easy'||kind==='big'||kind==='local'&&i%2===1,t={d,h:atHome?me.id:op.id,a:atHome?op.id:me.id,hg:null,ag:null,cup:c.id,ri:c.rounds.length,g:0,fr:1,neutral:kind==='trip'};
  c.rounds.push({d,type:'fr',lab:LAB[kind],ties:[t]});c.entrants.push(op.id);rows.push([d,op,atHome,kind])});
 if(!c.rounds.length)return;s.cups.push(c);
 const dt=d=>G.fmtDate(d,{day:'numeric',month:'long'}),line=(l,[d,op,h,k])=>'• '+dt(d)+': '+op.name+' ('+(k==='trip'?(l?'æfingaferð':'training camp'):h?(l?'heima':'home'):(l?'úti':'away'))+')';
 const body=l=>{const save=G.lang;G.lang=l?'is':'en';try{return rows.map(r=>line(l,r)).join('\n')}finally{G.lang=save}};
 G.inbox({type:'news',title:T('Æfingaleikirnir eru komnir á dagatalið','The friendlies are in the calendar'),
  body:T(`Dagbjört gjaldkeri hefur bókað ${rows.length} æfingaleiki fyrir tímabilið:\n\n${body(1)}\n\nÚrslitin telja ekki, enginn fer í bann og enginn meiðist að ráði. Notaðu leikina til að prófa leikkerfi og gefa ungum leikmönnum mínútur. Rútan er bókuð. Hún var sú ódýrasta sem fannst.`,
   `Dagbjört the treasurer has booked ${rows.length} friendlies before the season:\n\n${body(0)}\n\nThe results do not count, nobody gets suspended and nobody picks up a real injury. Use them to try formations and give young players minutes. The bus is booked. It was the cheapest one available.`)})}
// eftir æfingaleik: aðeins úrslitin, þreytan og smá leikgleði
function end(f,m){const s=S(),[hg,ag]=m.score,uT=f.h===s.user?0:1,res=uT===0?hg-ag:ag-hg;
 G.cupResult(f,hg,ag);G.cupAfterUser();
 for(const o of m.p){const p=o.pl;if(o.mins<1||p.c!==s.user)continue;p.cond=Math.round(G.clamp(o.e+(100-o.e)*.3,40,100));p.morale=G.clamp((p.morale??70)+(o.mins>=30?1:0)+(res>0?1:0),0,100)}
 s.lastMatch={f:{...f},score:[hg,ag],stats:m.st,events:m.events.filter(e=>['goal','card','sub','injury'].includes(e.type)).map(e=>({...e})),ratings:[m.ratings(0),m.ratings(1)],home:f.h,away:f.a,xg:[m.st[0].xg,m.st[1].xg],shots:m.events.filter(e=>e.type==='shot').map(e=>[e.min,e.t,Math.round((e.xg||0)*1000)/1000])};
 const op=s.clubs[uT?f.h:f.a].name,my=uT?ag:hg,th=uT?hg:ag;
 if(s.news)s.news.unshift({day:s.day,text:T(`Æfingaleikur: ${s.clubs[f.h].name} ${hg}–${ag} ${s.clubs[f.a].name}.`,`Friendly: ${s.clubs[f.h].name} ${hg}–${ag} ${s.clubs[f.a].name}.`)});
 G.autoLineupIfNeeded&&G.autoLineupIfNeeded();G.save&&G.save()}
G.isFriendly=f=>!!(f&&f.fr);
{const b=G.finishUserMatch;if(b)G.finishUserMatch=(f,m)=>f&&f.fr?end(f,m):b(f,m)}
{const b=G.dayTick;if(b)G.dayTick=(...a)=>{const r=b(...a);try{plan()}catch(e){console.warn('friendly',e)}return r}}
G.friendlyPlan=plan;
})(typeof globalThis!=='undefined'?globalThis.G:undefined);
