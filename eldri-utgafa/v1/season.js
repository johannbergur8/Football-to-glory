function standingHead(){const h={is:['Félag','L','U','J','T','Mörk','+/−','Stig'],en:['Club','P','W','D','L','Goals','+/−','Pts'],es:['Club','PJ','G','E','P','Goles','+/−','Pts'],pl:['Klub','M','W','R','P','Bramki','+/−','Pkt'],fr:['Club','J','G','N','P','Buts','+/−','Pts'],de:['Verein','Sp','S','U','N','Tore','+/−','Pkt']};let l='is';try{l=language}catch{}return h[l]||h.is}
const fieldZones=[['GK',9,50,'M'],...['LB','LCB','CB','RCB','RB'].map((n,i)=>[n,34,10+i*20,'V']),...['LWB','DM','RWB'].map((n,i)=>[n,47,10+i*40,'T']),...['LM','LCM','CM','RCM','RM'].map((n,i)=>[n,61,10+i*20,'T']),...['LW','AM','RW'].map((n,i)=>[n,75,10+i*40,i===1?'T':'S']),...['LF','ST','RF'].map((n,i)=>[n,89,22+i*28,'S'])];
function closestZone(pt,role){return fieldZones.filter(z=>!role||z[3]===role).sort((a,b)=>Math.hypot(pt.x-a[1],pt.y-a[2])-Math.hypot(pt.x-b[1],pt.y-b[2]))[0]}
function specialties(p){
 const tier=fieldZones.filter(z=>z[3]===p.role),seed=parseInt(p.playerKey.slice(0,6),16)||0;
 const primary=tier[seed%tier.length][0],secondary=tier[(seed+1)%tier.length][0];return [primary,secondary]
}
function fit(p,z){
 if((z[0]==='GK')!==(p.role==='M'))return -1;
 const [a,b]=specialties(p);if(z[0]===a)return 3;if(z[0]===b)return 2;if(z[3]===p.role)return 1;
 if((p.role==='V'&&z[0]==='DM')||(p.role==='T'&&['LW','RW'].includes(z[0]))||(p.role==='S'&&z[0]==='AM'))return 1;
 return -1
}
function showZones(g){
 for(const z of fieldZones){
  if(fit(startingXI()[g.index],z)<0)continue;
  const dot=document.createElement('span');dot.className='zone';dot.textContent=z[0];const mobile=window.matchMedia('(max-width:760px)').matches;dot.style.left=(mobile?z[2]:z[1])+'%';dot.style.top=(mobile?100-z[1]:z[2])+'%';pitchBoard.append(dot)
 }
}
function snap(index,x,y){
 const z=closestZone({x,y}),slots=tacticalSlots().map(p=>({...p}));if(Math.hypot(x-z[1],y-z[2])>9||fit(startingXI()[index],z)<0)return false;
 const occupied=slots.findIndex((p,i)=>i!==index&&closestZone(p,p.role)[0]===z[0]);
 if(occupied>=0){if(fit(startingXI()[occupied],closestZone(slots[index],slots[index].role))<0)return false;slots[occupied]=slots[index]}
 slots[index]={x:z[1],y:z[2],role:z[3]};s.positions=slots;return true
}
function xpState(){
 s.careerId??=crypto.randomUUID();s.listings??={};s.expansion??=0;s.appliedReceipts??=[];s.skin??={};
 if(s.ticket){s.cash+=s.ticket.amount;s.ticket=null}
 s.stats??=teams.map(()=>({w:0,d:0,l:0,gf:0,ga:0}));
}
function objective(){return s.round%2===0?'Haltu hreinu':'Skoraðu þrjú mörk'}
function weekEnd(acct){
 const won=goals[0]>goals[1],achieved=s.round%2===0?goals[1]===0:goals[0]>=3;
 const tv=Math.round(s.referenceWages*.06),bonus=achieved?Math.round(s.referenceWages*.12):0;
 const extra=Math.round(acct.tickets*s.expansion*.12);s.cash+=tv+bonus+extra;
 const today=new Date().toISOString().slice(0,10);
 if(s.daily?.date!==today)s.daily={date:today,count:0};s.daily.count++;
 const daily=s.daily.count===3?Math.round(s.referenceWages*.15):0;s.cash+=daily;
 s.summary={result:s.club+' '+goals.join(' – ')+' '+teams[pairs()[0][1]],...liveStats,tv,bonus,extra,daily,tickets:acct.tickets,attendance:acct.attendance,sponsor:acct.sponsor,wages:payroll(),operating:acct.operating};
 if(s.building&&--s.building.left===0)completeBuild();
 for(const [key,l] of Object.entries(s.listings)){
  const p=s.team.find(p=>p.playerKey===key);if(!p){delete s.listings[key];continue}
  if(l.offer||rand(100)>60)continue;
  const buyer=teams.filter(n=>n!==s.club&&budget(n)>=price(p)*.5&&((profile(n).hash+s.round)%4===['M','V','T','S'].indexOf(p.role)))[0];
  if(buyer){const amount=Math.min(budget(buyer),Math.round(price(p)*(.82+rand(24)/100)));if(l.ask<=amount*1.35)l.offer={buyer,amount}}
 }
}
function completeBuild(){if(s.building?.type==='academy')s.academy++;else if(s.building)s.expansion++;s.building=null}
function startBuild(type){const cost=type==='academy'?upgradeCost():Math.max(5000,Math.round(budget(s.club)*.1*(1+s.expansion)));
 if(active||s.dismissed||s.building||s.cash<cost||type==='academy'&&s.academy>=5)return;s.cash-=cost;s.building={type,left:3};save();render()}
function seasonResult(rank){
 const prize=Math.round(s.referenceWages*(teams.length-rank+1)/teams.length),cup=s.cupIncome||0;
 s.cash+=prize+cup;s.seasonResult={season:s.season,rank,prize,cup,report:s.euroReport,news:['Komnir: '+(s.arrivals||[]).join(', '),'Farnir: '+(s.departures||[]).join(', '),...(s.notices||[]).slice(-2)]};s.cupIncome=0;s.arrivals=[];s.departures=[]
}
function recordGame(a,b,x,y){
 for(const [i,f,g] of [[a,x,y],[b,y,x]]){const t=s.stats[i];t[f>g?'w':f<g?'l':'d']++;t.gf+=f;t.ga+=g}
}
function listed(p){
 const l=s.listings[p.playerKey];if(l){if(confirm('Taka af sölulista?'))delete s.listings[p.playerKey]}else{
 const ask=Number(prompt('Ásett verð ('+currency+')',Math.round(price(p)*fx[currency])));if(!Number.isFinite(ask)||ask<=0)return;s.listings[p.playerKey]={ask:Math.round(ask/fx[currency])}}
 save();render()
}
function offersView(){
 const box=el('negotiations');box.replaceChildren();
 for(const [key,l] of Object.entries(s.listings)){
 const p=s.team.find(p=>p.playerKey===key);if(!p)continue;
 const row=document.createElement('article');row.textContent=p.name+' · '+cashText(l.ask)+(l.offer?' · '+l.offer.buyer+' býður '+cashText(l.offer.amount):' · Bíður eftir boði');box.append(row);
 if(!l.offer)continue;
 for(const action of ['Samþykkja','Hafna','Móttilboð']){
 const b=document.createElement('button');b.textContent=action;b.disabled=active||s.dismissed||s.debtAge>=3;
 b.onclick=()=>{if(action==='Samþykkja'){s.cash+=l.offer.amount;s.team.splice(s.team.indexOf(p),1);delete s.listings[key]}
 else if(action==='Hafna')delete l.offer;
 else{const n=Number(prompt('Móttilboð ('+currency+')',Math.round(l.offer.amount*1.1*fx[currency])));if(!n||n<0)return;const euro=Math.round(n/fx[currency]);
 if(euro<=Math.min(budget(l.offer.buyer),price(p)*1.2))l.offer.amount=euro;else if(euro<price(p)*1.5)l.offer.amount=Math.min(budget(l.offer.buyer),Math.round((euro+l.offer.amount)/2));else delete l.offer}
 save();render()};row.append(b)
 }}
}
function updateRosterHistory(){
 const now=Object.fromEntries(s.team.map(p=>[p.playerKey,p.name]));
 if(s.rosterHistory){for(const key of Object.keys(now))if(!(key in s.rosterHistory))s.arrivals.push(now[key]);for(const key of Object.keys(s.rosterHistory))if(!(key in now))s.departures.push(s.rosterHistory[key])}
 s.rosterHistory=now
}
let liveStats;
function recordMoment(event,who,shooter){
 liveStats.pos[who]++;if(['Skot','Mark hjá','Dauðafæri'].includes(event))liveStats.shots[who]++;
 if(event==='Mark hjá'||event==='Dauðafæri'&&min%4===0)liveStats.target[who]++;
 if(event==='Mark hjá')liveStats.scorers.push({min,name:shooter,who})
}
function seasonView(){s.arrivals??=[];s.departures??=[];updateRosterHistory();
 offersView();el('funds').textContent='Laust til kaupa · '+cashText(Math.max(0,s.cash));el('mission').textContent='Styrktarmarkmið: '+objective()+' · '+cashText(Math.round(s.referenceWages*.12))+' · Daglegt verkefni: kláraðu 3 leiki ('+Math.min(3,s.daily?.date===new Date().toISOString().slice(0,10)?s.daily.count:0)+'/3)';
 el('buildStatus').textContent=s.building?'Framkvæmd · '+s.building.left+' leikir eftir':'Vallarstig '+(s.expansion+1);
 el('expand').textContent='Stækka völl · '+cashText(Math.max(5000,Math.round(budget(s.club)*.1*(1+s.expansion))));
 el('upgrade').disabled=el('upgrade').disabled||!!s.building;el('expand').disabled=active||!!s.building||s.cash<Math.max(5000,Math.round(budget(s.club)*.1*(1+s.expansion)));
 const a=s.summary;if(a){const scorer=a.scorers.map(x=>x.min+'′ '+x.name).join(' · '),motm=[...a.scorers].sort((x,y)=>a.scorers.filter(v=>v.name===y.name).length-a.scorers.filter(v=>v.name===x.name).length)[0]?.name||a.standout;
 el('matchSummary').textContent=a.result+'\n'+scorer+'\nBolti '+Math.round(a.pos[0]/45*100)+'% – '+Math.round(a.pos[1]/45*100)+'% · Skot '+a.shots.join('–')+' · Á mark '+a.target.join('–')+'\nMaður leiksins: '+motm+'\nMiðasala '+cashText(a.tickets+a.extra)+' · Sjónvarp '+cashText(a.tv)+' · Styrkur '+cashText(a.sponsor+a.bonus)+' · Daglegt verkefni '+cashText(a.daily)+' · Laun '+cashText(a.wages)+' · Rekstur '+cashText(a.operating)}
 const end=s.seasonResult;if(end)el('seasonSummary').textContent=(end.rank===1?'🏆 ':'')+'Tímabil '+end.season+' · '+end.rank+'. sæti · Verðlaun '+cashText(end.prize)+' · Bikarinn '+cashText(end.cup)+' · Mat stjórnar: '+(end.rank===1?'frábært':end.rank<teams.length/2?'gott':'bætingar þörf')+' · '+end.report+' '+end.news.join(' · ');
 const table=el('table');table.innerHTML='<div class="standing">'+standingHead().map(h=>'<b>'+h+'</b>').join('')+'</div>'+order().map((i,j)=>{const t=s.stats[i];return '<div class="standing '+(j===0?'promote':j===teams.length-1?'drop':'')+'"><span>'+teams[i]+'</span>'+[t.w+t.d+t.l,t.w,t.d,t.l,t.gf+'–'+t.ga,t.gf-t.ga,s.points[i]].map(n=>'<span>'+n+'</span>').join('')+'</div>'}).join('');
 el('shopCash').textContent='Félagssjóður · '+cashText(s.cash)
}
