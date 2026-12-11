// Teiknaðir avatarar: þjálfarinn (þú velur útlitið) og skáldaðir leikmenn (myndaðir af handahófi).
// Raunverulegir leikmenn eru sýndir sem skuggamyndir, ekki með teiknuðu andliti.
(G=>{
const OPT={
 skin:['#f6d3b3','#ecbf98','#d9a273','#b07a4f','#8a5a36','#5e3b22'],
 hair:['short','buzz','side','curly','long','bun','ponytail','mohawk','bald'],
 hairCol:['#1b1b1b','#3f2a1d','#7a4b25','#b9853f','#e3cf7d','#a3401f','#9ca3af','#f1f1f1'],
 beard:['none','stubble','full','goatee','moustache'],
 glasses:['none','round','square','sun'],
 outfit:['suit','tracksuit','coat','hoodie','polo'],
 outfitCol:['#111827','#1e3a8a','#7f1d1d','#14532d','#374151','#6b21a8','#b45309','#e5e7eb']
};
G.AVATAR_OPT=OPT;
const hash=s=>{let h=2166136261;for(const ch of String(s))h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0};
function rng(seed){let x=seed||1;return()=>((x=Math.imul(x^x>>>15,2246822507)^Math.imul(x^x>>>13,3266489909),(x^=x>>>16)>>>0)/4294967296)}
const pk=(a,r)=>a[Math.floor(r()*a.length)];
G.randomAvatar=seed=>{const r=rng(hash(seed||Math.random()));return {skin:pk(OPT.skin,r),hair:pk(OPT.hair.filter(h=>h!=='bun'&&h!=='ponytail'||r()<.3),r),hairCol:pk(OPT.hairCol.slice(0,7),r),beard:pk(OPT.beard,r),glasses:r()<.3?pk(OPT.glasses.slice(1),r):'none',outfit:pk(OPT.outfit,r),outfitCol:pk(OPT.outfitCol,r)}};
G.AVATAR_PRESETS=[
 {skin:'#ecbf98',hair:'side',hairCol:'#3f2a1d',beard:'stubble',glasses:'none',outfit:'suit',outfitCol:'#111827'},
 {skin:'#f6d3b3',hair:'bald',hairCol:'#1b1b1b',beard:'full',glasses:'square',outfit:'coat',outfitCol:'#374151'},
 {skin:'#8a5a36',hair:'buzz',hairCol:'#1b1b1b',beard:'goatee',glasses:'none',outfit:'tracksuit',outfitCol:'#1e3a8a'},
 {skin:'#f6d3b3',hair:'long',hairCol:'#e3cf7d',beard:'none',glasses:'none',outfit:'suit',outfitCol:'#1e3a8a'},
 {skin:'#d9a273',hair:'curly',hairCol:'#1b1b1b',beard:'none',glasses:'round',outfit:'hoodie',outfitCol:'#14532d'},
 {skin:'#ecbf98',hair:'short',hairCol:'#9ca3af',beard:'moustache',glasses:'none',outfit:'coat',outfitCol:'#7f1d1d'},
 {skin:'#5e3b22',hair:'mohawk',hairCol:'#1b1b1b',beard:'stubble',glasses:'sun',outfit:'tracksuit',outfitCol:'#111827'},
 {skin:'#f6d3b3',hair:'bun',hairCol:'#7a4b25',beard:'none',glasses:'none',outfit:'polo',outfitCol:'#e5e7eb'},
 {skin:'#b07a4f',hair:'ponytail',hairCol:'#1b1b1b',beard:'none',glasses:'square',outfit:'suit',outfitCol:'#6b21a8'},
 {skin:'#f6d3b3',hair:'side',hairCol:'#a3401f',beard:'full',glasses:'none',outfit:'hoodie',outfitCol:'#b45309'},
 {skin:'#ecbf98',hair:'buzz',hairCol:'#b9853f',beard:'none',glasses:'sun',outfit:'polo',outfitCol:'#111827'},
 {skin:'#d9a273',hair:'short',hairCol:'#f1f1f1',beard:'full',glasses:'round',outfit:'coat',outfitCol:'#14532d'}
];

// Höfuð (miðja cx,cy, radíus r)
function head(c,cx,cy,r){
 const hc=c.hairCol,eyeY=cy-r*.05,parts=[];
 // hár fyrir aftan (sítt/tagl)
 if(c.hair==='long')parts.push(`<path d="M${cx-r*1.05} ${cy-r*.2} Q${cx-r*1.15} ${cy+r*1.3} ${cx-r*.6} ${cy+r*1.35} L${cx+r*.6} ${cy+r*1.35} Q${cx+r*1.15} ${cy+r*1.3} ${cx+r*1.05} ${cy-r*.2} Z" fill="${hc}"/>`);
 if(c.hair==='ponytail')parts.push(`<path d="M${cx+r*.8} ${cy-r*.5} q${r*.9} ${r*.4} ${r*.5} ${r*1.5}" stroke="${hc}" stroke-width="${r*.45}" stroke-linecap="round" fill="none"/>`);
 parts.push(`<ellipse cx="${cx-r*.98}" cy="${cy+r*.05}" rx="${r*.16}" ry="${r*.22}" fill="${c.skin}"/><ellipse cx="${cx+r*.98}" cy="${cy+r*.05}" rx="${r*.16}" ry="${r*.22}" fill="${c.skin}"/>`);
 parts.push(`<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r*1.1}" fill="${c.skin}"/>`);
 // skegg
 if(c.beard==='full')parts.push(`<path d="M${cx-r*.95} ${cy+r*.05} Q${cx-r*.9} ${cy+r*1.2} ${cx} ${cy+r*1.25} Q${cx+r*.9} ${cy+r*1.2} ${cx+r*.95} ${cy+r*.05} Q${cx+r*.5} ${cy+r*.55} ${cx} ${cy+r*.5} Q${cx-r*.5} ${cy+r*.55} ${cx-r*.95} ${cy+r*.05} Z" fill="${hc}"/>`);
 if(c.beard==='stubble')parts.push(`<path d="M${cx-r*.9} ${cy+r*.15} Q${cx} ${cy+r*1.35} ${cx+r*.9} ${cy+r*.15} Q${cx} ${cy+r*.75} ${cx-r*.9} ${cy+r*.15} Z" fill="${hc}" opacity=".28"/>`);
 if(c.beard==='goatee')parts.push(`<path d="M${cx-r*.28} ${cy+r*.62} Q${cx} ${cy+r*1.22} ${cx+r*.28} ${cy+r*.62} Z" fill="${hc}"/>`);
 if(c.beard==='moustache'||c.beard==='goatee')parts.push(`<path d="M${cx-r*.38} ${cy+r*.42} Q${cx} ${cy+r*.28} ${cx+r*.38} ${cy+r*.42} Q${cx} ${cy+r*.55} ${cx-r*.38} ${cy+r*.42} Z" fill="${hc}"/>`);
 // augu, munnur, nef
 parts.push(`<circle cx="${cx-r*.35}" cy="${eyeY}" r="${r*.09}" fill="#1f2937"/><circle cx="${cx+r*.35}" cy="${eyeY}" r="${r*.09}" fill="#1f2937"/>`);
 parts.push(`<path d="M${cx-r*.36} ${eyeY-r*.24} l${r*.22} -${r*.04} M${cx+r*.14} ${eyeY-r*.28} l${r*.22} ${r*.04}" stroke="${c.beard==='full'||c.hair==='bald'?'#3f2a1d':hc}" stroke-width="${r*.08}" stroke-linecap="round"/>`);
 parts.push(`<path d="M${cx} ${cy+r*.05} l-${r*.08} ${r*.22} l${r*.12} 0" stroke="#00000033" stroke-width="${r*.05}" fill="none"/>`);
 parts.push(`<path d="M${cx-r*.25} ${cy+r*.58} Q${cx} ${cy+r*.75} ${cx+r*.25} ${cy+r*.58}" stroke="#7c2d12" stroke-width="${r*.07}" fill="none" stroke-linecap="round"/>`);
 // gleraugu
 if(c.glasses==='round')parts.push(`<g stroke="#111" stroke-width="${r*.07}" fill="#ffffff22"><circle cx="${cx-r*.35}" cy="${eyeY}" r="${r*.24}"/><circle cx="${cx+r*.35}" cy="${eyeY}" r="${r*.24}"/><path d="M${cx-r*.11} ${eyeY} h${r*.22}"/></g>`);
 if(c.glasses==='square')parts.push(`<g stroke="#111" stroke-width="${r*.07}" fill="#ffffff22"><rect x="${cx-r*.62}" y="${eyeY-r*.2}" width="${r*.5}" height="${r*.38}" rx="${r*.06}"/><rect x="${cx+r*.12}" y="${eyeY-r*.2}" width="${r*.5}" height="${r*.38}" rx="${r*.06}"/><path d="M${cx-r*.12} ${eyeY} h${r*.24}"/></g>`);
 if(c.glasses==='sun')parts.push(`<g fill="#0b0b0b"><rect x="${cx-r*.66}" y="${eyeY-r*.2}" width="${r*.56}" height="${r*.36}" rx="${r*.12}"/><rect x="${cx+r*.1}" y="${eyeY-r*.2}" width="${r*.56}" height="${r*.36}" rx="${r*.12}"/><rect x="${cx-r*.12}" y="${eyeY-r*.08}" width="${r*.24}" height="${r*.06}"/></g>`);
 // hár ofan á
 const top={
  short:`<path d="M${cx-r*1.02} ${cy-r*.15} Q${cx-r} ${cy-r*1.25} ${cx} ${cy-r*1.2} Q${cx+r} ${cy-r*1.25} ${cx+r*1.02} ${cy-r*.15} Q${cx+r*.7} ${cy-r*.75} ${cx} ${cy-r*.72} Q${cx-r*.7} ${cy-r*.75} ${cx-r*1.02} ${cy-r*.15} Z" fill="${hc}"/>`,
  buzz:`<path d="M${cx-r*.98} ${cy-r*.25} Q${cx} ${cy-r*1.35} ${cx+r*.98} ${cy-r*.25} Q${cx} ${cy-r*.9} ${cx-r*.98} ${cy-r*.25} Z" fill="${hc}" opacity=".75"/>`,
  side:`<path d="M${cx-r*1.05} ${cy-r*.05} Q${cx-r*1.1} ${cy-r*1.3} ${cx+r*.1} ${cy-r*1.25} Q${cx+r*1.15} ${cy-r*1.15} ${cx+r*1.04} ${cy-r*.2} Q${cx+r*.3} ${cy-r*.95} ${cx-r*.5} ${cy-r*.55} Q${cx-r*.85} ${cy-r*.4} ${cx-r*1.05} ${cy-r*.05} Z" fill="${hc}"/>`,
  curly:[...Array(9)].map((_,i)=>{const a=Math.PI*(1.05+i*.11);return `<circle cx="${cx+Math.cos(a)*r*.95}" cy="${cy-r*.2+Math.sin(a)*r*1.05}" r="${r*.34}" fill="${hc}"/>`}).join(''),
  long:`<path d="M${cx-r*1.05} ${cy-r*.1} Q${cx-r} ${cy-r*1.3} ${cx} ${cy-r*1.22} Q${cx+r} ${cy-r*1.3} ${cx+r*1.05} ${cy-r*.1} Q${cx+r*.4} ${cy-r*.85} ${cx-r*.2} ${cy-r*.7} Q${cx-r*.7} ${cy-r*.6} ${cx-r*1.05} ${cy-r*.1} Z" fill="${hc}"/>`,
  bun:`<circle cx="${cx}" cy="${cy-r*1.35}" r="${r*.38}" fill="${hc}"/><path d="M${cx-r*1.02} ${cy-r*.15} Q${cx} ${cy-r*1.45} ${cx+r*1.02} ${cy-r*.15} Q${cx} ${cy-r*.8} ${cx-r*1.02} ${cy-r*.15} Z" fill="${hc}"/>`,
  ponytail:`<path d="M${cx-r*1.02} ${cy-r*.15} Q${cx} ${cy-r*1.45} ${cx+r*1.02} ${cy-r*.15} Q${cx} ${cy-r*.8} ${cx-r*1.02} ${cy-r*.15} Z" fill="${hc}"/>`,
  mohawk:`<path d="M${cx-r*.22} ${cy-r*.85} L${cx-r*.18} ${cy-r*1.55} L${cx+r*.18} ${cy-r*1.55} L${cx+r*.22} ${cy-r*.85} Z" fill="${hc}"/><path d="M${cx-r*.95} ${cy-r*.3} Q${cx} ${cy-r*1.2} ${cx+r*.95} ${cy-r*.3}" stroke="${hc}" stroke-width="${r*.06}" fill="none" opacity=".4"/>`,
  bald:`<ellipse cx="${cx-r*.3}" cy="${cy-r*.7}" rx="${r*.25}" ry="${r*.12}" fill="#fff" opacity=".25"/>`
 };
 parts.push(top[c.hair]||'');
 return parts.join('')
}
// Heil persóna: x,y = fætur, h = hæð; pose: stand | clap | armsUp | point | sad | hold
G.avatarFigure=(c,x,y,h,pose='stand',kit)=>{
 c=c||G.randomAvatar('x');
 const r=h*.105,hx=x,hy=y-h+r*1.15,sh=y-h*.78,hip=y-h*.42,w=h*.2;
 const top=kit?kit.main:c.outfitCol,trim=kit?kit.trim:'#ffffff',legs=kit?'#111827':(c.outfit==='tracksuit'?c.outfitCol:'#1f2937');
 const arm=(sx,ex,ey,col)=>`<path d="M${sx} ${sh+h*.03} L${ex} ${ey}" stroke="${col}" stroke-width="${h*.075}" stroke-linecap="round"/><circle cx="${ex}" cy="${ey}" r="${h*.04}" fill="${c.skin}"/>`;
 const ac=kit?top:(c.outfit==='suit'||c.outfit==='coat'?c.outfitCol:top);
 let arms='';
 if(pose==='armsUp')arms=arm(x-w*.9,x-w*1.6,sh-h*.32,ac)+arm(x+w*.9,x+w*1.6,sh-h*.32,ac);
 else if(pose==='clap')arms=arm(x-w*.9,x-w*.1,sh+h*.14,ac)+arm(x+w*.9,x+w*.1,sh+h*.12,ac);
 else if(pose==='point')arms=arm(x-w*.9,x-w*1.1,hip+h*.04,ac)+arm(x+w*.9,x+w*2,sh-h*.06,ac);
 else if(pose==='sad')arms=arm(x-w*.9,x-w*.35,hy+r*.2,ac)+arm(x+w*.9,x+w*.35,hy+r*.2,ac);
 else if(pose==='hold')arms=arm(x-w*.9,x-w*1.25,sh+h*.18,ac)+arm(x+w*.9,x+w*1.25,sh+h*.18,ac);
 else arms=arm(x-w*.9,x-w*1.05,hip+h*.05,ac)+arm(x+w*.9,x+w*1.05,hip+h*.05,ac);
 const legsSvg=`<path d="M${x-w*.4} ${hip} L${x-w*.45} ${y} M${x+w*.4} ${hip} L${x+w*.45} ${y}" stroke="${legs}" stroke-width="${h*.1}" stroke-linecap="round"/><ellipse cx="${x-w*.5}" cy="${y}" rx="${h*.06}" ry="${h*.025}" fill="#111"/><ellipse cx="${x+w*.5}" cy="${y}" rx="${h*.06}" ry="${h*.025}" fill="#111"/>`;
 const len=c.outfit==='coat'&&!kit?h*.15:0;
 let torso=`<path d="M${x-w} ${sh} Q${x} ${sh-h*.04} ${x+w} ${sh} L${x+w*.85} ${hip+len} L${x-w*.85} ${hip+len} Z" fill="${top}"/>`;
 if(kit)torso+=`<path d="M${x-w} ${sh} L${x-w*.85} ${hip}" stroke="${trim}" stroke-width="${h*.02}"/><path d="M${x+w} ${sh} L${x+w*.85} ${hip}" stroke="${trim}" stroke-width="${h*.02}"/>`;
 else if(c.outfit==='suit')torso+=`<path d="M${x-w*.3} ${sh} L${x} ${sh+h*.18} L${x+w*.3} ${sh} Z" fill="#f8fafc"/><path d="M${x} ${sh+h*.02} l-${h*.02} ${h*.06} l${h*.02} ${h*.12} l${h*.02} -${h*.12} Z" fill="#b91c1c"/>`;
 else if(c.outfit==='tracksuit')torso+=`<path d="M${x-w*.95} ${sh+h*.02} L${x-w*.82} ${hip}" stroke="#fff" stroke-width="${h*.018}"/><path d="M${x+w*.95} ${sh+h*.02} L${x+w*.82} ${hip}" stroke="#fff" stroke-width="${h*.018}"/><path d="M${x} ${sh} L${x} ${hip}" stroke="#ffffff88" stroke-width="${h*.01}"/>`;
 else if(c.outfit==='coat')torso+=`<path d="M${x} ${sh+h*.02} L${x} ${hip+len}" stroke="#00000055" stroke-width="${h*.015}"/><path d="M${x-w*.35} ${sh} L${x} ${sh+h*.12} L${x+w*.35} ${sh}" stroke="#e5e7eb" stroke-width="${h*.03}" fill="none"/>`;
 else if(c.outfit==='hoodie')torso+=`<path d="M${x-w*.6} ${sh-h*.01} Q${x} ${sh+h*.12} ${x+w*.6} ${sh-h*.01}" stroke="#00000044" stroke-width="${h*.03}" fill="none"/><rect x="${x-w*.45}" y="${hip-h*.12}" width="${w*.9}" height="${h*.08}" rx="${h*.02}" fill="#00000022"/>`;
 else if(c.outfit==='polo')torso+=`<path d="M${x-w*.25} ${sh} L${x} ${sh+h*.08} L${x+w*.25} ${sh}" stroke="#ffffff99" stroke-width="${h*.02}" fill="none"/>`;
 return `<g>${legsSvg}${torso}${arms}${head(c,hx,hy,r)}</g>`
};
// Skuggamynd í stað andlits (raunverulegir leikmenn)
G.silhouetteFigure=(x,y,h,pose='stand',kit)=>{
 const c={skin:'#1f2937',hair:'short',hairCol:'#0b0f19',beard:'none',glasses:'none',outfit:'polo',outfitCol:'#1f2937'};
 const s=G.avatarFigure(c,x,y,h,pose,kit);
 const r=h*.105;return s.replace(/<g>([\s\S]*)<\/g>$/,(m,inner)=>`<g>${inner}<ellipse cx="${x}" cy="${y-h+r*1.15}" rx="${r*1.08}" ry="${r*1.2}" fill="#111827"/></g>`)
};
// Forskoðun fyrir ritilinn
G.avatarCard=(c,size=160)=>`<svg viewBox="0 0 120 150" width="${size}" height="${size*1.25}" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="150" rx="14" fill="#e2e8f0"/><circle cx="60" cy="70" r="52" fill="#cbd5e1"/>${G.avatarFigure(c,60,146,130,'stand')}</svg>`;
})(globalThis.G=globalThis.G||{});
