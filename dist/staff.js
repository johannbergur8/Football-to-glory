// Starfslið (aðstoðarþjálfari, sjúkraþjálfari, njósnari) og njósnir um leikmenn.
(function(G){
'use strict';
const S=()=>G.S,is=()=>G.lang==='is';
const ROLES={
 assistant:{en:'Assistant manager',is:'Aðstoðarþjálfari',desc:{en:'Faster development of young players. Takes over if you are sent off.',is:'Ungir leikmenn bæta sig hraðar. Tekur við ef þú ert rekinn upp í stúku.'}},
 physio:{en:'Physio',is:'Sjúkraþjálfari',desc:{en:'Injured players recover faster.',is:'Meiddir leikmenn ná sér hraðar.'}},
 scout:{en:'Chief scout',is:'Yfirnjósnari',desc:{en:'Know more about other players and scout several at once.',is:'Þú veist meira um aðra leikmenn og getur njósnað um fleiri í einu.'}}
};
G.STAFF_ROLES=ROLES;
G.staff=()=>{const s=S();if(!s.staff)s.staff={assistant:1,physio:1,scout:1};return s.staff};
const eco=()=>{const c=S().clubs[S().user];return G.tierEconomy(c.country,c.tier)};
G.staffWage=(lvl)=>Math.round(eco().ticket*35*lvl*lvl/10)*10;
G.staffFee=(lvl)=>Math.round(eco().ticket*900*lvl*lvl/1000)*1000;
G.staffUpgrade=role=>{
 const s=S(),c=s.clubs[s.user],st=G.staff(),lvl=st[role];if(lvl>=5)return {ok:false,msg:(is()?G.pair('Þegar besti mögulegi.','Already the best available.'):G.pair('Already the best available.','Þegar besti mögulegi.'))};
 const fee=G.staffFee(lvl+1);if(fee>c.bal)return {ok:false,msg:(is()?G.pair('Félagið hefur ekki efni á því.','The club cannot afford it.'):G.pair('The club cannot afford it.','Félagið hefur ekki efni á því.'))};
 c.bal-=fee;st[role]=lvl+1;
 return {ok:true,msg:(is()?G.pair(`Nýr ${ROLES[role].is.toLowerCase()} ráðinn (stig ${lvl+1}).`,`New ${ROLES[role].en.toLowerCase()} hired (level ${lvl+1}).`):G.pair(`New ${ROLES[role].en.toLowerCase()} hired (level ${lvl+1}).`,`Nýr ${ROLES[role].is.toLowerCase()} ráðinn (stig ${lvl+1}).`))};
};
G.staffWeeklyCost=()=>{const st=G.staff();return Object.values(st).reduce((a,l)=>a+G.staffWage(l),0)};
G.staffMul=role=>1+(G.staff()[role]-1)*.07;

// ---- þekking á leikmönnum ----
function hash(n){let h=n*2654435761>>>0;h^=h>>>15;return h>>>0}
G.knows=p=>{
 const s=S();if(!s||s.user<0||s.net)return 100;if(p.c===s.user||(p.loan&&p.loan.from===s.user))return 100;
 const k=(s.know||{})[p.id]||0,me=s.clubs[s.user],lvl=G.staff().scout,club=p.c>=0?s.clubs[p.c]:null;
 let base=club&&me&&club.country===me.country?(G.leagueOf(club)===G.leagueOf(me)?45:28):12;base+=lvl*6;if(p.c<0)base-=5;
 return Math.min(100,Math.max(k,base));
};
// matið má aldrei fara út fyrir bilið sem sýnt er: raungetan er alltaf innan þess
const rw=k=>Math.max(1,Math.round((100-k)/9));
G.caEst=p=>{const k=G.knows(p);if(k>=90)return G.caOf(p);const err=Math.max(0,rw(k)-1);return G.caOf(p)+((hash(p.id)%(2*err+1))-err)};
G.rtRange=p=>{const k=G.knows(p);if(k>=90)return null;const c=G.caEst(p),w=rw(k);return [Math.max(1,c-w),Math.min(99,c+w)]};
// njósnir
G.scoutSlots=()=>G.staff().scout;
G.scoutPlayer=pid=>{
 const s=S();s.scouting=s.scouting||[];if(s.scouting.includes(pid))return {ok:false,msg:(is()?G.pair('Njósnari er þegar að skoða hann.','Already being scouted.'):G.pair('Already being scouted.','Njósnari er þegar að skoða hann.'))};
 if(s.scouting.length>=G.scoutSlots())return {ok:false,msg:(is()?G.pair(`Njósnararnir eru uppteknir (${s.scouting.length}/${G.scoutSlots()}). Ráðið betri yfirnjósnara fyrir fleiri.`,`Your scouts are busy (${s.scouting.length}/${G.scoutSlots()}). Hire a better chief scout for more.`):G.pair(`Your scouts are busy (${s.scouting.length}/${G.scoutSlots()}). Hire a better chief scout for more.`,`Njósnararnir eru uppteknir (${s.scouting.length}/${G.scoutSlots()}). Ráðið betri yfirnjósnara fyrir fleiri.`))};
 s.scouting.push(pid);return {ok:true,msg:(is()?G.pair('Njósnari sendur af stað.','Scout sent.'):G.pair('Scout sent.','Njósnari sendur af stað.'))};
};
G.staffDay=()=>{
 const s=S();if(!s||s.net||s.user<0)return;const st=G.staff();
 // sjúkraþjálfari
 for(const p of G.squad(s.user))if(p.inj>1&&G.rand()<(st.physio-1)*.07)p.inj--;
 // njósnir
 s.know=s.know||{};s.scouting=s.scouting||[];
 for(const pid of s.scouting.slice()){const p=s.players.find(x=>x.id===pid);if(!p){s.scouting=s.scouting.filter(x=>x!==pid);continue}
  const cur=G.knows(p);s.know[pid]=Math.min(100,cur+4+st.scout*2);
  if(s.know[pid]>=100){s.scouting=s.scouting.filter(x=>x!==pid);
   const gap=p.pot-G.caOf(p),verdict=is()?(gap>15?'Gæti orðið stjarna.':gap>6?'Á eftir að bæta sig.':'Nær ekki mikið lengra.'):(gap>15?'Could become a star.':gap>6?'Still improving.':'Close to his ceiling.');
   G.inbox({type:'news',title:(is()?G.pair(`Njósnaskýrsla: ${p.n}`,`Scout report: ${p.n}`):G.pair(`Scout report: ${p.n}`,`Njósnaskýrsla: ${p.n}`)),body:((is()?G.pair(`Geta ${G.caOf(p)}. `,`Ability ${G.caOf(p)}. `):G.pair(`Ability ${G.caOf(p)}. `,`Geta ${G.caOf(p)}. `)))+verdict})}}
 // vikuleg laun starfsliðs
 if(G.weekday(s.day)===1){const c=s.clubs[s.user],base=G.staffWage(1)*3;c.bal-=Math.max(0,G.staffWeeklyCost()-base)}
};
})(globalThis.G);
