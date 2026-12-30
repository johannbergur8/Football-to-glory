// Merki félaganna: okkar eigin teikningar (skjöldur í litum og mynstri félagsins, stafir og lítil mynd úr heimabyggð). Aldrei eftirmyndir af raunverulegum merkjum.
(function(G){
'use strict';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// {F}: litur myndarinnar, {B}: bakgrunnur. Teiknað í reitinn x 8–32, y 4–19
const st=(d,w=1.7)=>`<path d="${d}" fill="none" stroke="{F}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,fl=d=>`<path d="${d}" fill="{F}"/>`,bg=d=>`<path d="${d}" fill="{B}"/>`,dot=(x,y,r,c='{F}')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const M={
 fiskur:fl('M10 13C13.5 8 21 8 25 12.6L30 8.8V17.2L25 13.4C21 18 13.5 18 10 13Z')+dot(14.4,12.1,1,'{B}')+`<path d="M18.2 9.8C19.6 11.8 19.6 14.2 18.2 16.2" fill="none" stroke="{B}" stroke-width=".9"/>`,
 kanina:`<ellipse cx="17.2" cy="8.4" rx="1.7" ry="4.6" transform="rotate(-10 17.2 8.4)" fill="{F}"/><ellipse cx="22.8" cy="8.4" rx="1.7" ry="4.6" transform="rotate(10 22.8 8.4)" fill="{F}"/><circle cx="20" cy="15" r="4.6" fill="{F}"/>`+dot(18.3,14.4,.75,'{B}')+dot(21.7,14.4,.75,'{B}')+`<path d="M19 16.8L20 17.6L21 16.8" fill="none" stroke="{B}" stroke-width=".8"/>`,
 fjall:fl('M8 19L16 7L19.6 12.2L23 8.6L32 19Z')+bg('M16 7L18.2 10.2L16.6 10.9L15.6 9.9L14.1 10.9L13.8 10.3Z'),
 selur:fl('M8.6 17.6C10 12.4 15.4 11.6 18.4 9C20.6 7 25 7 25.8 10.2C26.2 11.8 24.8 13 23.4 13.2C25 15 28.6 15.6 31.4 17.8C28.6 18.6 26 18.4 24 18.2C18 19.6 12 19.4 8.6 17.6Z')+dot(23,9.7,.75,'{B}'),
 tre:fl('M20 4.6L24.6 10H22.4L26.6 15.4H13.4L17.6 10H15.4Z')+fl('M18.9 15.4H21.1V19H18.9Z'),
 viti:fl('M17.6 19L18.5 9.8H21.5L22.4 19Z')+fl('M18.2 7H21.8V9H18.2Z')+fl('M20 4.4L22.4 6.6H17.6Z')+fl('M17.2 8L9 5.8V10.4Z')+fl('M22.8 8L31 5.8V10.4Z')+bg('M18.2 13H21.8L21.95 14.6H18.05Z'),
 flug:fl('M8.6 13.8L17.4 12.4L21 6.4H23.2L22.2 11.7L28.4 10.8L30 7.8H31.6L30.8 13L22.6 14.6L25 19H22.8L17.6 15.6L9.6 15.8C8.2 15.8 7.8 14.2 8.6 13.8Z'),
 hjarta:fl('M20 18.8C12.4 14 11.8 10.4 13.2 8.2C14.8 5.8 18.6 6 20 9C21.4 6 25.2 5.8 26.8 8.2C28.2 10.4 27.6 14 20 18.8Z'),
 hol:fl('M8.6 19C10 12 15 8.4 20 8.4C25 8.4 30 12 31.4 19Z')+bg('M18.2 19V14.8A1.8 1.8 0 0 1 21.8 14.8V19Z')+dot(14.4,15,1.1,'{B}')+dot(25.6,15,1.1,'{B}')+fl('M23.4 9V5.4H25.2V10Z'),
 snjor:st('M20 5V19M13.9 8.5L26.1 15.5M13.9 15.5L26.1 8.5',1.6)+st('M18 6.4L20 8.2L22 6.4M18 17.6L20 15.8L22 17.6M13.6 11L16 10.6L15.8 8.2M26.4 13L24 13.4L24.2 15.8M13.6 13L16 13.4L15.8 15.8M26.4 11L24 10.6L24.2 8.2',1.1),
 eldfjall:fl('M8 19L16.6 10.6H23.4L32 19Z')+fl('M20 10C16.6 8 18.6 6.4 17 4.4C19.6 4.6 19.2 6.4 20 6.6C20.8 6.4 20.4 4.6 23 4.4C21.4 6.4 23.4 8 20 10Z')+bg('M18.4 10.6H21.6L20.8 14.4L20 12.8L19.2 15.6Z'),
 hana:fl('M11 9.6C12 10.8 13.6 11.6 16 11.6C19.4 11.6 21.4 10.4 22.4 8C23.2 5.8 26.6 5.8 27.2 8.2L29.8 9.4L27.2 10.4C27.6 14.6 24.8 17.4 20.8 17.4C15.6 17.4 11.8 14.6 11 9.6Z')+st('M19 17.4V19.4M22 17.4V19.4',1.1)+fl('M23.4 5.6C23.6 4.4 24.6 4.6 24.8 5.2C25.2 4.4 26.4 4.6 26.2 6Z')+dot(25.2,8.2,.7,'{B}'),
 gufa:st('M13.6 18C10.8 15.4 16.4 12.6 13.6 9.8C12.4 8.6 12.6 7.2 13.6 6M20 18C17.2 15.4 22.8 12.6 20 9.8C18.8 8.6 19 7.2 20 6M26.4 18C23.6 15.4 29.2 12.6 26.4 9.8C25.2 8.6 25.4 7.2 26.4 6',1.9),
 skip:fl('M7.6 9C9.4 10 10 12.2 11 14H29C30 12.2 30.6 10 32.4 9C32.4 14.4 29.6 18.6 24 18.6H16C10.4 18.6 7.6 14.4 7.6 9Z')+fl('M14 5H26L24.8 12.6H15.2Z')+`<path d="M18 5L17.8 12.6M22 5L22.2 12.6" stroke="{B}" stroke-width="1"/>`,
 blokkir:fl('M9 19V10.4H15.6V19Z')+fl('M16.7 19V5.4H23.3V19Z')+fl('M24.4 19V9H31V19Z')+[[10.4,12],[13,12],[10.4,15],[13,15],[18.1,7.4],[20.7,7.4],[18.1,10.4],[20.7,10.4],[18.1,13.4],[20.7,13.4],[25.8,11],[28.4,11],[25.8,14],[28.4,14]].map(([x,y])=>`<rect x="${x}" y="${y}" width="1.3" height="1.5" fill="{B}"/>`).join(''),
 straeto:`<rect x="9" y="7" width="22" height="9.6" rx="1.8" fill="{F}"/>`+[[10.6,8.8],[15.2,8.8],[19.8,8.8],[24.4,8.8]].map(([x,y])=>`<rect x="${x}" y="${y}" width="3.6" height="3" fill="{B}"/>`).join('')+dot(14,17,2)+dot(26,17,2)+dot(14,17,.8,'{B}')+dot(26,17,.8,'{B}'),
 kria:fl('M7.6 9.6C13 7 17.4 8.8 20 12.2C22.6 8.8 27 7 32.4 9.6C27.6 10.4 24.6 12.6 22.4 15.8L23 19L20 17.2L17 19L17.6 15.8C15.4 12.6 12.4 10.4 7.6 9.6Z'),
 firdir:fl('M7.6 17L11.6 7.4H16L18.2 17Z')+fl('M21.8 17L24 6.4H28.4L32.4 17Z')+st('M8 18.8C11 17.8 13 19.6 16 18.8S21 17.8 24 18.8S29 19.6 32 18.8',1.1),
 hvalur:fl('M8 12.8C11.6 8.2 21 8 25.4 12.6C27 12.2 27.6 10.6 27.2 8.2C29 8.6 30 9.6 30.2 10.8C31 9.8 32 9.6 33 9.8C32.8 13.4 30.2 16 26 17.2C19 19.2 10.4 18.4 8 12.8Z')+dot(12.6,12.6,.85,'{B}')+st('M16 7.6C16 5.8 14.6 5 13.4 5.4M16 7.6C16 5.8 17.4 5 18.6 5.4',1.1),
 bylgjur:st('M8.6 9C11.4 6.4 14.2 6.4 17 9S22.6 11.6 25.4 9S30 7 31.6 8.4M8.6 13.4C11.4 10.8 14.2 10.8 17 13.4S22.6 16 25.4 13.4S30 11.4 31.6 12.8M8.6 17.8C11.4 15.2 14.2 15.2 17 17.8S22.6 20.4 25.4 17.8S30 15.8 31.6 17.2',1.7),
 bru:st('M8 16.4H32M14 18.8V6M26 18.8V6',1.8)+st('M14 6.4C17 13.4 23 13.4 26 6.4M14 6.4C12.6 10.6 10.8 13.6 8 15.6M26 6.4C27.4 10.6 29.2 13.6 32 15.6M17.4 16V11.2M20 16V12M22.6 16V11.2',1),
 vindur:st('M8.6 9.4H22.4C25.6 9.4 25.6 5 22.6 5C21 5 20.4 6.2 20.8 7.4M8.6 13H28C31.6 13 31.6 17.8 28.2 17.8C26.4 17.8 25.8 16.4 26.4 15.4M8.6 16.6H18.6C21.2 16.6 21.2 19.6 19 19.4',1.7),
 jokull:fl('M7.6 19L17.4 6.6H22.6L32.4 19Z')+bg('M13.2 12.8L15.4 14.6L17.6 12.4L20 15L22.4 12.4L24.6 14.6L26.8 12.8L32.4 19.2H7.6Z')+fl('M10.6 16.2H29.4L32.4 19H7.6Z'),
 bok:fl('M9 7.4C13 5.8 17.6 6.2 20 8.6C22.4 6.2 27 5.8 31 7.4V17.8C27 16.4 22.4 16.8 20 19C17.6 16.8 13 16.4 9 17.8Z')+`<path d="M20 9V18M11.4 10C14 9.2 16.2 9.4 17.8 10.6M11.4 13C14 12.2 16.2 12.4 17.8 13.6M28.6 10C26 9.2 23.8 9.4 22.2 10.6M28.6 13C26 12.2 23.8 12.4 22.2 13.6" stroke="{B}" stroke-width=".9" fill="none"/>`,
 hreindyr:st('M18 14C13.4 13 11.6 9.6 12.2 5.4M12.4 10.2C10.8 10 9.6 9 9.2 7.4M14 12.4C14.6 10 16 9 16.4 7M22 14C26.6 13 28.4 9.6 27.8 5.4M27.6 10.2C29.2 10 30.4 9 30.8 7.4M26 12.4C25.4 10 24 9 23.6 7',1.5)+fl('M17.2 13.4H22.8L21.6 18.4C21 19.8 19 19.8 18.4 18.4Z'),
 hestur:fl('M12.6 19C12.4 12.6 15 8.6 20.2 6.8L21 4.4L23.2 7C26.4 8.6 28.4 12 29.8 15L27.2 17L23 14.8C22.2 16.2 23.2 17.6 24 19Z')+dot(23.4,10,.8,'{B}'),
 pylsa:`<rect x="8.6" y="10.4" width="22.8" height="6.8" rx="3.4" fill="{F}"/><rect x="7.4" y="8.2" width="25.2" height="4.6" rx="2.3" fill="{F}" stroke="{B}" stroke-width=".9"/>`+`<path d="M10.6 10.6C12.2 9 13.8 12 15.4 10.4S18.6 9 20.2 10.4S23.4 12 25 10.4S28 9.4 29.4 10.6" fill="none" stroke="{B}" stroke-width="1"/>`,
 stigvel:fl('M15 5H22V13C24.6 13.4 28 14.2 28 17.2V19H15Z')+bg('M15 7.2H22V8.4H15Z'),
 hufa:fl('M11.4 16C11.4 9.6 15 7 20 7S28.6 9.6 28.6 16Z')+dot(20,5.6,1.9)+`<rect x="10.4" y="15.4" width="19.2" height="3.8" rx="1.9" fill="{F}" stroke="{B}" stroke-width=".9"/>`,
 kaffi:fl('M12 9H25V14.6C25 17.4 23 19 20.4 19H16.6C14 19 12 17.4 12 14.6Z')+st('M25 10.4H27C29.6 10.4 29.6 15 27 15H25',1.4)+st('M16 7.2C15 6 17 5.4 16 4.2M20.6 7.2C19.6 6 21.6 5.4 20.6 4.2',1.1)
};
// hvert félag: [mynd, lögun]. Myndin er úr heimabyggð liðsins og valin þannig að hún líki ekki eftir merkinu þeirra
const K={'KR':['fiskur',0],'Víkingur R.':['bylgjur',3],'Valur':['kanina',1],'Fram':['fjall',2],'Breiðablik':['selur',1],'Stjarnan':['tre',3],'ÍA':['viti',0],'Keflavík':['flug',2],'KA':['hjarta',3],'FH':['hol',1],'Þór Ak.':['snjor',0],'ÍBV':['eldfjall',2],
 'Afturelding':['hana',1],'Þróttur R.':['gufa',2],'Fylkir':['fiskur',3],'HK':['blokkir',0],'Njarðvík':['skip',2],'Leiknir R.':['blokkir',1],'ÍR':['straeto',3],'Grótta':['kria',0],'Vestri':['firdir',1],'Völsungur':['hvalur',2],'Grindavík':['fiskur',0],'Ægir':['bylgjur',2],
 'Haukar':['viti',1],'Selfoss':['bru',0],'Kári':['vindur',2],'Dalvík/Reynir':['fiskur',1],'Víkingur Ó.':['jokull',3],'Fjölnir':['bok',0],'KFA':['hreindyr',1],'Kormákur/Hvöt':['hestur',2],'Magni':['skip',3],'Þróttur V.':['selur',0],'KFG':['tre',1],'Hvíti riddarinn':['hana',2],
 'Víðir':['viti',2],'KH':['kanina',3],'Reynir S.':['skip',0],'Tindastóll':['hestur',1],'KV':['kaffi',2],'Höttur':['hreindyr',0],'Sindri':['jokull',1],'KF':['snjor',2],'Ýmir':['blokkir',3],'Augnablik':['hufa',1],'KÁ':['hol',3],'Árbær':['fiskur',2],
 'Álftanes':['kria',1],'Hamar':['gufa',0],'Árborg':['bru',1],'Vængir Júpiters':['kria',3],'Elliði':['fiskur',1],'Úlfarnir':['fjall',0],'KFR':['eldfjall',1],'Álafoss':['hufa',0],'ÍH':['hol',0],'Hafnir':['skip',1],
 'Smári':['selur',3],'Skallagrímur':['skip',0],'SR':['pylsa',1],'Hörður Í.':['firdir',2],'Þorlákur':['bylgjur',0],'KFS':['eldfjall',0],'Uppsveitir':['gufa',3],'Afríka':['pylsa',0],'Hamrarnir':['snjor',1],'Stokkseyri':['bylgjur',1],'BF 108':['stigvel',0],'RB':['flug',1],'KB':['straeto',0],'Léttir':['stigvel',2],'Kría':['kria',2],'KM':['pylsa',3]};
const SH=['M20 1.6L36.4 6V19C36.4 29.4 29.4 35.6 20 38.6C10.6 35.6 3.6 29.4 3.6 19V6Z','M4.4 3H35.6V21C35.6 31 27.6 36 20 38.6C12.4 36 4.4 31 4.4 21Z','M20 1.4A18.6 18.6 0 1 1 19.99 1.4Z','M8 2.6H32L37 9.4V24.6L20 38.8L3 24.6V9.4Z'];
const lum=h=>{const n=parseInt(String(h||'#888888').slice(1),16),f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255)},cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const hash=x=>{let h=2166136261;for(const c of String(x))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};let uid=0;
G.merki=(club,size=34,flat)=>{
 if(!club)return '';const a=/^#[0-9a-f]{6}$/i.test(club.col&&club.col[0])?club.col[0]:'#5b6e64',b0=/^#[0-9a-f]{6}$/i.test(club.col&&club.col[1])?club.col[1]:'#ffffff',k=club.country==='isl'||club.isl?K[club.name]:null,kit=G.kitStyle?G.kitStyle(club):{pat:'plain'},h=hash(club.name),sh=SH[k?k[1]:h%4],big=size>=30&&k;
 const best=c=>lum(c)>.35?'#17201c':'#ffffff',b=cr(a,b0)>=2.2?b0:best(a),mk=cr(a,b)>=3.3?b:best(a),id='mk'+(++uid%1e6),pat=kit.pat,txt=String(club.short||'').slice(0,4),n=txt.length;
 // reiturinn: mynstur búningsins, og borði með stöfunum svo þeir sjáist alltaf
 let f=`<rect width="40" height="40" fill="${a}"/>`;const y0=big?31:0;
 if(pat==='stripes'||pat==='pinstripes')f+=[6.4,14.2,22,29.8].map(x=>`<rect x="${x}" y="${y0}" width="${pat==='stripes'?3.9:1.4}" height="40" fill="${b}"/>`).join('');
 else if(pat==='hoops')f+=[3,14,25,36].filter(y=>y>=y0-6).map(y=>`<rect y="${y}" width="40" height="5" fill="${b}"/>`).join('');else if(pat==='halves')f+=`<rect x="20" y="${y0}" width="20" height="40" fill="${b}"/>`;else if(pat==='sash')f+=`<path d="M0 ${y0+4}L40 34V42L0 ${y0+12}Z" fill="${b}"/>`;
 const busy=pat!=='plain',by=big?20:busy?12:0,bh=big?11.6:15,ty=big?26.5:busy?19.7:20.2,fs=big?(n>3?8.4:n>2?9.6:11):n>3?9.6:n>2?12:15,ink=cr(a,b)>=(k?3.6:2.2)?b:best(a);
 const band=big?`<rect y="${by}" width="40" height="${bh}" fill="${b}"/>`:busy?`<rect y="${by}" width="40" height="${bh}" fill="${a}"/>`:'';
 const t=`<text x="20" y="${ty}" dy=".36em" text-anchor="middle" font-family="BSD,Barlow Condensed,Barlow,Arial Narrow,Arial,sans-serif" font-weight="900" font-size="${fs}" fill="${big?(cr(a,b)>=3.3?a:best(b)):ink}">${esc(txt)}</text>`;
 const m=big?`<g>${M[k[0]].replace(/\{F\}/g,mk).replace(/\{B\}/g,a)}</g>`:'';
 const rim=cr(a,'#0f2219')<1.7?b:lum(a)>.8?b:a,rim2=lum(rim)>.55?'rgba(0,0,0,.35)':'rgba(255,255,255,.45)';
 return `<svg xmlns="http://www.w3.org/2000/svg" class="crest" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true"><defs><clipPath id="${id}"><path d="${sh}"/></clipPath></defs><g clip-path="url(#${id})">${f}${m}${band}${t}</g><path d="${sh}" fill="none" stroke="${big||busy?b:rim2}" stroke-width="${big?1.7:1.3}"/><path d="${sh}" fill="none" stroke="rgba(0,0,0,.28)" stroke-width=".5"/></svg>`};
G.MERKI=K;
})(globalThis.G=globalThis.G||{});
