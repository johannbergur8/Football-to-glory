// Spilar ferilinn áfram í rúm 2 ár og athugar að heimurinn haldist í jafnvægi
const G=require('../load.cjs')(['util.js','data.js','rosters.js','world.js','engine.js','market.js','career.js','funnynews.js','media.js','funny.js','squadrel.js','loans.js','cups.js','matchfx.js','rivals.js','staff.js','awards.js','intl.js','avatar.js','pics.js']);
const country=process.argv[2]||'isl',tier=+(process.argv[3]||0),days=+(process.argv[4]||800);
G.newGame({country,tier,clubIndex:5,seed:21});
const S=G.S,t0=Date.now();let matches=0,stops={};
const startStr=G.avg(S.leagues.map(l=>G.avg(l.clubs.map(G.clubStrength))));
while(S.day<G.day(2026,1,1)+days){
 const r=G.continueGame();stops[r.stop]=(stops[r.stop]||0)+1;
 const f=G.todayUserFixture();
 if(f){const H=S.clubs[f.h],A=S.clubs[f.a];G.autoLineup(H);G.autoLineup(A);const m=new G.Match(H,A,{user:f.h===S.user?0:1}).simulate();G.finishUserMatch(f,m);matches++}
 // svara tilboðum: hafna öllu nema yfirverði
 for(const b of S.bids)if(b.dir==='in'&&b.status==='pending'){const p=S.players.find(x=>x.id===b.pid);G.answerIncoming(b.id,b.fee>G.value(p)*1.1?'accept':'reject')}
 for(const o of (S.manager.offers||[]))if(Math.random()<.2)G.acceptJob(o.id);
 if(S.user<0){const v=S.clubs.filter(c=>c.vacant);if(v.length)G.applyForJob(G.pick(v).id)}
}
const me=S.user>=0?S.clubs[S.user]:null;
console.log('days',days,'secs',((Date.now()-t0)/1000).toFixed(1),'userMatches',matches,'stops',JSON.stringify(stops));
console.log('date',G.fmtDate(S.day),'manager rep',S.manager.rep.toFixed(1),'club',me?me.name+' ('+G.leagueOf(me).name+') conf '+Math.round(me.conf)+' bal '+G.money(me.bal):'unemployed');
console.log('seasons',JSON.stringify(S.manager.seasons));
console.log('players',S.players.length,'free',S.players.filter(p=>p.c<0).length,'transfers',S.history.length,'save KB',Math.round(JSON.stringify(S).length/1024));
const endStr=G.avg(S.leagues.map(l=>G.avg(l.clubs.map(G.clubStrength))));console.log('avg strength',startStr.toFixed(1),'->',endStr.toFixed(1));
const bals=S.clubs.map(c=>c.bal).sort((a,b)=>a-b);console.log('club balances min/med/max',G.money(bals[0]),G.money(bals[bals.length>>1]),G.money(bals[bals.length-1]),'negative',bals.filter(b=>b<0).length);
const sq=S.clubs.map(c=>G.squad(c.id).length).sort((a,b)=>a-b);console.log('squad sizes min/med/max',sq[0],sq[sq.length>>1],sq[sq.length-1]);
for(const l of S.leagues.filter(l=>l.country===country))console.log(l.name,G.standings(l).slice(0,3).map(r=>S.clubs[r.id].name+' '+r.pts).join(', '),'played',G.standings(l)[0].p);
console.log('inbox last',S.inbox.slice(0,6).map(m=>G.fmtDate(m.day)+' '+m.title).join('\n'));
