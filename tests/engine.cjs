// Kvörðun: hermir marga leiki og ber saman við raunverulegar tölur
const G=require('./load.cjs')(['util.js','data.js','realclubs.js','rosters.js','rosters2.js','rosters3.js','world.js','engine.js']);
G.boardSetup=c=>{c.target='x';c.conf=60};G.inbox=()=>{};G.save=()=>{};
G.newGame({country:'eng',tier:0,clubIndex:0,seed:7});
const S=G.S,lg=S.leagues[0],N=+process.argv[2]||60;
const agg={};let home=0,draw=0,away=0,goals=0,t0=Date.now(),strongWin=0,strongN=0;
for(let i=0;i<N;i++){
 const [a,b]=G.shuffle([...lg.clubs]).slice(0,2),A=S.clubs[a],B=S.clubs[b];G.autoLineup(A);G.autoLineup(B);
 const m=new G.Match(A,B).simulate();
 for(const t of [0,1])for(const k in m.st[t])agg[k]=(agg[k]||0)+m.st[t][k];
 goals+=m.score[0]+m.score[1];if(m.score[0]>m.score[1])home++;else if(m.score[0]<m.score[1])away++;else draw++;
 const sa=G.clubStrength(a),sb=G.clubStrength(b);if(Math.abs(sa-sb)>5){strongN++;if((sa>sb)===(m.score[0]>m.score[1])&&m.score[0]!==m.score[1])strongWin++}
}
const per=k=>(agg[k]/N/2).toFixed(1);
console.log('ms/match',((Date.now()-t0)/N).toFixed(0),'goals/match',(goals/N).toFixed(2),'H/D/A',home,draw,away);
console.log('per team: poss(s)',per('poss'),'shots',per('shots'),'onT',per('ot'),'xG',(agg.xg/N/2).toFixed(2),'passes',per('passes'),'pass%',(agg.passOk/agg.passes*100).toFixed(0),'corners',per('corners'),'fouls',per('fouls'),'yel',per('yel'),'red',per('red'),'tackles',per('tackles'),'saves',per('saves'),'offs',per('offsides'));
console.log('stronger (>5) wins',strongWin,'/',strongN);
