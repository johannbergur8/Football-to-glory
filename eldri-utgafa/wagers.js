const markets={win:['Sigur míns liðs',2],draw:['Jafntefli',3],loss:['Sigur mótherja',2],over:['3 mörk eða fleiri',2],under:['0–2 mörk',2],scorer:['Leikmaður minn skorar',4]};
let matchScorers=[];
function identifyPlayers(){for(const p of s.team){if(!p.playerKey)p.playerKey=crypto.randomUUID()}}
function stakeAmount(){return Math.round(Number(el('betAmount').value)/fx[currency])}
function matchOdds(kind){
 const gap=(elevenStrength()-profile(teams[pairs()[0][1]]).rating)/90;
 const win=Math.min(.72,Math.max(.12,.38+gap)),draw=.24-.1*Math.min(1,Math.abs(gap));
 const attack=Number(s.tactic||0)*.08,over=.51+attack;
 const probability={win,draw,loss:1-win-draw,over,under:1-over,scorer:.16};
 return Math.max(1.05,Math.round(94/probability[kind])/100)
}
function quote(){
 const kind=el('betKind').value,amount=stakeAmount(),market=markets[kind];
 el('scorerLabel').hidden=kind!=='scorer';
 const valid=market&&Number.isSafeInteger(amount)&&amount>=1&&amount<=s.cash;
 el('bet').disabled=active||!!s.ticket||!valid;
 el('quote').textContent=market?'Stuðull '+matchOdds(kind)+(valid?' · Möguleg útborgun '+cashText(amount*matchOdds(kind)):' · Veldu fjárhæð innan félagssjóðs.'):'';
}
function wagerView(){
 identifyPlayers();
 const selected=el('scorer').value;
 el('scorer').replaceChildren(...startingXI().map(p=>new Option(p.name+' · '+p.q,p.playerKey)));
 if(startingXI().some(p=>p.playerKey===selected))el('scorer').value=selected;
 el('balance').textContent='Félagssjóður · '+cashText(s.cash);
 el('slip').textContent=s.ticket?'Veðseðill: '+s.ticket.label+' · '+cashText(s.ticket.amount)+' · útborgun við vinning '+cashText(s.ticket.amount*s.ticket.odds):s.lastTicket||'';
 el('cancelBet').hidden=!s.ticket||active;
 quote()
}
function placeBet(){
 quote();if(el('bet').disabled)return;
 const kind=el('betKind').value,p=startingXI().find(p=>p.playerKey===el('scorer').value);
 if(kind==='scorer'&&!p)return;
 const amount=stakeAmount(),[label]=markets[kind],odds=matchOdds(kind);
 s.ticket={kind,amount,odds,player:p?.playerKey,label:kind==='scorer'?p.name+' skorar':label};
 s.cash-=amount;save();render()
}
function cancelTicket(message){if(s.ticket){s.cash+=s.ticket.amount;s.ticket=null;s.lastTicket=message}}
function beginScoring(){
 matchScorers=[];
 if(s.ticket?.kind==='scorer'&&!startingXI().some(p=>p.playerKey===s.ticket.player)){
  cancelTicket('Leikmaður utan byrjunarliðs. Veðfjárhæð endurgreidd.');save()
 }
}
function settleTicket(){
 const t=s.ticket;if(!t)return;
 const [a,b]=goals;
 const won={win:a>b,draw:a===b,loss:a<b,over:a+b>=3,under:a+b<3,scorer:matchScorers.includes(t.player)}[t.kind];
 if(won)s.cash+=Math.round(t.amount*t.odds);
 s.lastTicket=t.label+' · '+(won?'Veð vann. Útborgun '+cashText(t.amount*t.odds):'Veð tapaðist. Fjárhæð '+cashText(t.amount))+'.';s.ticket=null
}
el('betKind').replaceChildren(...Object.entries(markets).map(([key,[label]])=>new Option(label,key)));
el('betKind').onchange=quote;el('betAmount').oninput=quote;el('bet').onclick=placeBet;
el('cancelBet').onclick=()=>{if(active)return;cancelTicket('Veð afturkallað. Fjárhæð endurgreidd.');save();render()};
