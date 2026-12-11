// Getumunur: lið úr íslensku úrvalsdeildinni á móti liðum úr ensku úrvalsdeildinni og neðri deildum
const G=require('./load.cjs')(['util.js','data.js','realclubs.js','rosters.js','rosters2.js','rosters3.js','world.js','engine.js']);
G.boardSetup=c=>{c.target='x';c.conf=60};G.inbox=()=>{};G.save=()=>{};
G.newGame({country:'isl',tier:0,clubIndex:0,seed:11});
const S=G.S,isl=S.leagues.find(l=>l.country==='isl'&&l.tier===0),eng=S.leagues.find(l=>l.country==='eng'&&l.tier===0);
const top=isl.clubs.map(id=>S.clubs[id]).sort((a,b)=>G.clubStrength(b.id)-G.clubStrength(a.id))[0];
const engMid=eng.clubs.map(id=>S.clubs[id]).sort((a,b)=>G.clubStrength(b.id)-G.clubStrength(a.id))[10];
console.log('ISL best',top.name,G.clubStrength(top.id).toFixed(0),'ENG mid',engMid.name,G.clubStrength(engMid.id).toFixed(0));
let w=0,d=0,l=0,gf=0,ga=0;const N=+process.argv[2]||12;
for(let i=0;i<N;i++){G.autoLineup(top);G.autoLineup(engMid);const m=new G.Match(top,engMid,{neutral:true}).simulate();gf+=m.score[0];ga+=m.score[1];if(m.score[0]>m.score[1])w++;else if(m.score[0]<m.score[1])l++;else d++}
console.log('ISL best vs ENG mid: W',w,'D',d,'L',l,'goals',gf,'-',ga);
