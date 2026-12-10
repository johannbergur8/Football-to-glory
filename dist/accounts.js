// Monetary values in the ledger are whole euros.
function leagueAccounts(reference,home,bonus,win,random=Math.random){
 const target=reference/.65;
 const attendance=home?Math.max(1,Math.round(target*.8*(.85+.3*random())/10)):0;
 const tickets=attendance*10;
 const sponsor=Math.round(target*(bonus?(.48+(win?.36:0)):.60));
 const operating=Math.round(target*.345);
 return {attendance,tickets,sponsor,operating}
}
if(typeof module!=='undefined')module.exports={leagueAccounts};
