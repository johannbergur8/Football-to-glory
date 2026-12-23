// Lán á leikmönnum: lána út og fá að láni, út tímabilið.
(function(G){
'use strict';
const S=()=>G.S,is=()=>G.lang==='is';
const me=()=>S().clubs[S().user];
// næsti lokadagur tímabils í landinu
G.seasonEndDay=(country,day)=>{const c=G.country(country),[y]=G.ymd(day),e=c.season&&c.season.end||[5,31];let d=G.day(y,e[0],e[1]);if(d<=day+14)d=G.day(y+1,e[0],e[1]);return d};
function unlist(club,p){if(club&&club.lineup){club.lineup.xi=club.lineup.xi.map(x=>x===p.id?null:x);club.lineup.bench=club.lineup.bench.filter(x=>x!==p.id)}}
function move(p,toId,share){
 const s=S(),from=s.clubs[p.c];unlist(from,p);
 p.loan={from:p.c,until:G.seasonEndDay(s.clubs[toId].country,s.day),wage:p.wage};
 p.wage=Math.round(p.wage*share);p.c=toId;p.listed=false;p.nfs=false;G.touch();
}
// tölvulið sem vill fá leikmanninn að láni og lætur hann spila
G.loanTargets=p=>{
 const s=S(),ca=G.caOf(p),c0=me();
 return s.clubs.filter(c=>c.id!==s.user&&c.country===c0.country&&G.windowAt(c.country,s.day)&&G.squad(c.id).length<28&&c.str>=ca-14&&c.str<=ca+1)
  .sort((a,b)=>b.str-a.str).slice(0,6);
};
G.loanOut=(pid,clubId)=>{
 const s=S(),p=s.players.find(x=>x.id===pid);if(!p||p.c!==s.user||p.loan)return {ok:false,msg:is()?'Ekki hægt.':'Not possible.'};
 if(!G.userWindow())return {ok:false,msg:G.t('The transfer window is closed.')};
 const list=G.loanTargets(p),to=clubId!=null?list.find(c=>c.id===clubId):list[0];
 if(!to)return {ok:false,msg:is()?'Ekkert félag vill fá hann að láni núna.':'No club wants him on loan right now.'};
 move(p,to.id,1);if(me().lineup)G.fillLineup(me());
 G.inbox({type:'news',title:is()?`${p.n} lánaður til ${to.name}`:`${p.n} loaned to ${to.name}`,body:is()?`Hann spilar þar út tímabilið (til ${G.fmtDate(p.loan.until,{day:'numeric',month:'long'})}). ${to.name} greiðir launin hans.`:`He will play there until ${G.fmtDate(p.loan.until,{day:'numeric',month:'long'})}. ${to.name} pay his wages.`});
 return {ok:true,msg:is()?`${p.n} er farinn að láni til ${to.name}.`:`${p.n} has gone on loan to ${to.name}.`}
};
G.loanInTerms=p=>({fee:Math.round(G.value(p)*.04/1e3)*1e3,share:.75});
G.loanIn=pid=>{
 const s=S(),p=s.players.find(x=>x.id===pid),c=me();if(!p||p.c<0||p.c===s.user||p.loan)return {ok:false,msg:is()?'Ekki hægt.':'Not possible.'};
 if(!G.userWindow())return {ok:false,msg:G.t('The transfer window is closed.')};
 const owner=s.clubs[p.c],rank=G.squadRank(p),{fee,share}=G.loanInTerms(p);
 if(rank<=11&&!(p.age<=21&&rank>5))return {ok:false,msg:is()?`Svar frá ${G.dat(owner.name)}: þeir lána ekki fastamenn.`:`${owner.name} will not loan out a regular starter.`};
 if(G.interest(p,c)<.3)return {ok:false,msg:is()?`${p.n} hefur ekki áhuga á að koma til ykkar.`:`${p.n} is not interested in joining you.`};
 if(G.squad(s.user).length>=30)return {ok:false,msg:is()?'Hópurinn er fullur.':'Your squad is full.'};
 if(fee>c.tbud)return {ok:false,msg:is()?'Kaupféð dugar ekki fyrir lánsgjaldinu.':'Your transfer budget cannot cover the loan fee.'};
 c.tbud-=fee;c.bal-=fee;owner.bal+=fee;move(p,s.user,share);p.morale=Math.min(100,(p.morale||70)+5);
 G.inbox({type:'news',title:is()?`${p.n} kemur að láni frá ${owner.name}`:`${p.n} joins on loan from ${owner.name}`,body:is()?`Lánsgjald ${G.money(fee)}. Þú greiðir ${Math.round(share*100)}% launa hans út tímabilið.`:`Loan fee ${G.money(fee)}. You pay ${Math.round(share*100)}% of his wages until the end of the season.`});
 return {ok:true,msg:is()?`${p.n} er kominn að láni.`:`${p.n} has joined on loan.`}
};
// tölvulið lána unga leikmenn sem fá ekki að spila til félaga í neðri deildum (einu sinni í viku í glugga)
function aiLoans(){
 const s=S();if(G.weekday(s.day)!==2)return;
 for(const c of s.clubs){
  if(c.id===s.user||c.tier>=3||!G.windowAt(c.country,s.day)||G.rand()>.35)continue;
  const sq=G.squad(c.id);if(sq.length<20)continue;
  const ranked=sq.map(p=>[p,G.caOf(p)]).sort((a,b)=>b[1]-a[1]);
  const cand=ranked.slice(16).map(x=>x[0]).filter(p=>p.age<=21&&!p.loan&&p.pos!=='GK');if(!cand.length)continue;
  const p=G.pick(cand),ca=G.caOf(p);
  const to=s.clubs.filter(t=>t.id!==s.user&&t!==c&&t.country===c.country&&t.tier>c.tier&&!t.vacant&&G.squad(t.id).length<26&&t.str>=ca-10&&t.str<=ca+2);
  if(!to.length)continue;const t=G.pick(to);move(p,t.id,G.rf(.5,1));
  s.news.unshift({day:s.day,text:is()?`${p.n} fer að láni frá ${c.name} til ${t.name}`:`${p.n} joins ${t.name} on loan from ${c.name}`})
 }
}
// daglegt: lánum lýkur
G.loansDay=()=>{
 const s=S();aiLoans();
 for(const p of s.players){if(!p.loan||s.day<p.loan.until)continue;
  const back=p.loan.from,cur=s.clubs[p.c];unlist(cur,p);p.wage=p.loan.wage;const wasMine=p.c===s.user||back===s.user;
  p.c=back;delete p.loan;G.touch();
  if(wasMine){G.inbox({type:'news',title:is()?`Láninu er lokið: ${p.n}`:`${p.n}’s loan has ended`,body:is()?`Hann er kominn aftur til ${s.clubs[back].name}.`:`He has returned to ${s.clubs[back].name}.`});if(me().lineup)G.fillLineup(me())}
 }
};
})(globalThis.G);
