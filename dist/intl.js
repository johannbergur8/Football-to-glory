// Landsliðsverkefni: leikmenn valdir í landslið í landsleikjahléum og koma heim þreyttir eða meiddir.
(function(G){
'use strict';
const S=()=>G.S,is=()=>G.lang==='is';
const BREAKS=[[3,23,8],[6,1,8],[9,1,8],[10,5,8],[11,9,8]]; // [mánuður, dagur, lengd]
// leikir eru ekki settir á landsleikjadaga (leikmenn fjarverandi)
G.inBreak=d=>{const [y,m,dd]=G.ymd(d);return BREAKS.some(b=>{const st=G.day(y,b[0],b[1]);return d>=st&&d<st+b[2]})};
const BAR={eng:80,esp:80,fra:80,ger:79,ita:78,den:70,nor:68,swe:67,isl:52};
// landsliðshópur hvers lands: 3 markverðir, 9 varnarmenn, 9 miðjumenn og 6 framherjar, þeir bestu í leiknum. Áður dugði að ná lágmarki og þá
// fóru yfir hundrað Íslendingar í landsliðið í einu, helmingurinn af KR þar á meðal
const KV={GK:3,DF:9,MF:9,FW:6};
function hopar(){const s=S(),R=new Set(),N={};for(const p of s.players){if(p.c<0||p.inj||p.age<18||!BAR[p.nat])continue;(N[p.nat]=N[p.nat]||[]).push(p)}
 for(const n in N){const q={...KV};N[n].map(p=>[p,G.caOf(p)]).sort((a,b)=>b[1]-a[1]).forEach(([p])=>{const g=G.POS_GROUP[p.pos];if(q[g]>0){q[g]--;R.add(p.id)}})}return R}
const natName=p=>p.nat==='oth'?(p.natName?G.t(p.natName):(is()?'Annað':'Other')):G.t(G.country(p.nat)?G.country(p.nat).name:p.nat);
G.intlDay=()=>{
 const s=S();if(!s||s.net||s.user<0)return;const [y,m,d]=G.ymd(s.day);
 const br=BREAKS.find(b=>b[0]===m&&b[1]===d);
 // lið sem eiga eftir að spila umspil sleppa (deildirnar klára umspilið fyrir landsleikjahlé)
 const busy=new Set((s.cups||[]).filter(c=>c.kind==='playoff'&&!c.done).flatMap(c=>c.alive));
 const LH=br?hopar():null,valinn=p=>{if(LH&&BAR[p.nat])return LH.has(p.id)&&G.rand()<.9;const ca=G.caOf(p);return ca>=66&&G.rand()<G.clamp(.55+(ca-66)*.08,.55,.97)};
 if(br&&!busy.has(s.user)){
  const picked=[];
  for(const p of G.squad(s.user)){if(p.inj||p.age<18||p.loan&&p.loan.from!==s.user)continue;
   if(valinn(p)){p.intl=s.day+br[2];picked.push(p)}}
  if(picked.length)G.inbox({type:'news',title:(is()?G.pair('Landsliðsval','International call-ups'):G.pair('International call-ups','Landsliðsval')),body:((is()?G.pair('Valdir í landsliðsverkefni: ','Called up for international duty: '):G.pair('Called up for international duty: ','Valdir í landsliðsverkefni: ')))+picked.map(p=>`${p.n} (${natName(p)})`).join(', ')+((is()?G.pair('. Þeir eru frá í um viku.','. They will be away for about a week.'):G.pair('. They will be away for about a week.','. Þeir eru frá í um viku.')))});
 }
 // önnur félög missa líka menn í landsliðsverkefni (annars væru tölvuliðin alltaf fullmönnuð)
 if(br)for(const p of s.players){if(p.c<0||p.c===s.user||p.inj||p.age<18||busy.has(p.c))continue;if(valinn(p))p.intl=s.day+br[2]}
 for(const p of s.players)if(p.intl&&p.intl===s.day&&p.c!==s.user){p.intl=s.day<0?undefined:0;p.cond=Math.max(40,(p.cond??100)-G.ri(12,26));if(G.rand()<.06)G.makeInjury(p)}
 // heimkoma
 const back=G.squad(s.user).filter(p=>p.intl&&p.intl===s.day);
 if(back.length){const lines=[];
  for(const p of back){p.caps=(p.caps||0)+G.ri(1,2);p.cond=Math.max(40,p.cond-G.ri(12,26));p.morale=Math.min(100,(p.morale||70)+4);
   let note='';if(G.rand()<.06){G.makeInjury(p);note=is()?` meiddist (${G.injName(p)}, ${p.inj} dagar)`:` picked up an injury (${G.injName(p)}, ${p.inj} days)`}
   else if(G.rand()<.15&&['FW','MF'].includes(G.POS_GROUP[p.pos])){p.intlGoals=(p.intlGoals||0)+1;note=(is()?G.pair(' skoraði í landsleik',' scored for his country'):G.pair(' scored for his country',' skoraði í landsleik'))}
   if(note)lines.push(p.n+note);p.intl=s.day<0?undefined:0}
  // aðeins skilaboð ef eitthvað gerðist (meiðsli eða mark), annars koma menn bara heim
  if(lines.length)G.inbox({type:'news',title:(is()?G.pair('Fréttir úr landsliðsverkefnum','News from international duty'):G.pair('News from international duty','Fréttir úr landsliðsverkefnum')),body:lines.join(', ')+((is()?G.pair('. Hinir eru komnir heim, sumir þreyttir.','. The rest are back, some of them tired.'):G.pair('. The rest are back, some of them tired.','. Hinir eru komnir heim, sumir þreyttir.')))})}
};
})(globalThis.G);
