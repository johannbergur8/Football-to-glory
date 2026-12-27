// Rangstöðureglan: staða þegar boltinn er sleginn, jafn næstaftasta er réttstæður, ekki beint úr horni/markspyrnu/innkasti, móttaka og fráköst
const G=require('./load.cjs')(['util.js','data.js','realclubs.js','rosters.js','rosters2.js','rosters3.js','world.js','engine.js']);
G.boardSetup=c=>{c.target='x';c.conf=60};G.inbox=()=>{};G.save=()=>{};G.newGame({country:'eng',tier:0,clubIndex:0,seed:7});
const S=G.S,lg=S.leagues[0],PW=105,PH=68;let ok=0,bad=0;const eq=(n,a,b)=>{if(a===b)ok++;else{bad++;console.log('RANGT',n,'fékk',a,'átti að vera',b)}};
const mk=()=>{const [a,b]=lg.clubs,A=S.clubs[a],B=S.clubs[b];G.autoLineup(A);G.autoLineup(B);const m=new G.Match(A,B,{user:-1});const ev=[];m.on(e=>ev.push(e.type));m.ev=ev;
 // lið 0 sækir til hægri (x upp). Varnarmenn liðs 1 á x=70, markvörður á 100.
 for(const o of m.p){o.vx=o.vy=0;o.run=null;if(o.t===1){o.x=o.pos==='GK'?100:70;o.y=10+Math.random()*48}else{o.x=40;o.y=10+Math.random()*48}}return m};
{const m=mk(),att=m.team(0).filter(o=>o.pos!=='GK'),o=att[0],q=att[1],z=att[2];o.x=60;o.y=34;m.giveBall(o);
 q.x=80;q.y=30;eq('fyrir innan',m.offside(q),true);eq('metrar',+m.offMargin(q).toFixed(1),9.7);
 q.x=70.2;eq('jafn næstaftasta',m.offside(q),false);q.x=70.4;eq('rétt fyrir innan',m.offside(q),true);
 q.x=80;m.ball.x=85;eq('aftan við boltann',m.offside(q),false);m.ball.x=60.6;
 q.x=50;for(const d of m.team(1))if(d.pos!=='GK')d.x=45;eq('á eigin vallarhelmingi er enginn rangstæður',(q.x=52,m.offside(q)),false);m.ball.x=50;eq('rétt yfir miðju, varnarlínan framar',(q.x=53.5,m.offside(q)),true);m.ball.x=60.6;q.x=52.4;for(const d of m.team(1))if(d.pos!=='GK')d.x=60;q.x=51;eq('réttstæður aftan við línuna',m.offside(q),false);
 for(const d of m.team(1))if(d.pos!=='GK')d.x=70;
 // sending á rangstæðan mann: flaggað strax, aukaspyrna til varnarliðsins
 q.x=80;q.y=30;const n0=m.st[0].offsides;m.pass(o,q,false);eq('flagg við sendingu',m.st[0].offsides,n0+1);eq('atburður',m.ev.includes('offside'),true);eq('boltinn dauður',m.ball.state,'dead');eq('aukaspyrna varnarliðs',m.spTaker.t,1)}
{const m=mk(),att=m.team(0).filter(o=>o.pos!=='GK'),o=att[0],q=att[1],z=att[2];o.x=60;o.y=34;m.giveBall(o);q.x=66;q.y=30;z.x=82;z.y=31;
 // sending á réttstæðan mann, annar stóð fyrir innan: ekkert flagg fyrr en sá tekur við
 const n0=m.st[0].offsides;m.pass(o,q,false);eq('ekkert flagg við sendingu',m.st[0].offsides,n0);eq('skráður fyrir innan',!!(m.ball.offs&&m.ball.offs.includes(z)),true);eq('réttstæður ekki skráður',!!(m.ball.offs&&m.ball.offs.includes(q)),false);
 m.ball.state='loose';m.ball.x=z.x+.3;m.ball.y=z.y;m.ball.z=0;m.ball.vx=m.ball.vy=0;for(const d of m.p)if(d!==z&&Math.hypot(d.x-m.ball.x,d.y-m.ball.y)<3)d.y+=6;m.looseCheck();eq('flagg þegar hann hirðir boltann',m.st[0].offsides,n0+1)}
{const m=mk(),att=m.team(0).filter(o=>o.pos!=='GK'),o=att[0],q=att[1];o.x=60;o.y=34;m.giveBall(o);q.x=80;q.y=30;
 // beint úr innkasti: engin rangstaða
 m._dir=[o,m.t];const n0=m.st[0].offsides;m.pass(o,q,false);eq('ekki rangstaða úr innkasti',m.st[0].offsides,n0);eq('sending í gangi',m.ball.state,'pass')}
{const m=mk(),att=m.team(0).filter(o=>o.pos!=='GK'),o=att[0],q=att[1];o.x=95;o.y=8;m.giveBall(o);q.x=90;q.y=34;
 // fyrirgjöf frá endalínu á mann aftan við boltann: réttstæður þótt hann sé fyrir innan varnarlínuna
 const n0=m.st[0].offsides;m.pass(o,q,true);eq('útspil frá endalínu',m.st[0].offsides,n0);
 const m2=mk(),a2=m2.team(0).filter(o=>o.pos!=='GK'),o2=a2[0],q2=a2[1];o2.x=78;o2.y=8;m2.giveBall(o2);q2.x=90;q2.y=34;const n2=m2.st[0].offsides;m2.pass(o2,q2,true);eq('fyrirgjöf á rangstæðan',m2.st[0].offsides,n2+1)}
{const m=mk(),att=m.team(0).filter(o=>o.pos!=='GK'),o=att[0],z=att[2];o.x=85;o.y=34;m.giveBall(o);z.x=96;z.y=36;
 // skot: sá sem stóð fyrir innan má ekki hirða frákastið
 m.shoot(o,.2);eq('skráður við skot',!!(m.ball.offs&&m.ball.offs.includes(z)),true);const n0=m.st[0].offsides;m.ball.state='loose';m.ball.x=z.x+.2;m.ball.y=z.y;m.ball.z=0;m.ball.vx=m.ball.vy=0;for(const d of m.p)if(d!==z&&Math.hypot(d.x-m.ball.x,d.y-m.ball.y)<3)d.y+=6;m.looseCheck();eq('flagg á frákasti',m.st[0].offsides,n0+1)}
console.log('rangstöðupróf: rétt',ok,'rangt',bad);
