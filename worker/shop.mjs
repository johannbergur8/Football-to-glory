const items={pack:{isk:990,gold:100},shirt:{cost:25},badge:{cost:25},turf:{cost:25},speed:{cost:10},fund:{cost:30}};
function reply(v,status=200,headers={}){return Response.json(v,{status,headers:{'cache-control':'no-store',...headers}})}
export default {async fetch(req,env){
 const url=new URL(req.url);
 if(url.pathname!=='/api/shop'){const a=assets[url.pathname==='/'?'/index.html':url.pathname];return a?new Response(a[1],{headers:{'content-type':a[0]+'; charset=utf-8','cache-control':'no-cache'}}):new Response('Not found',{status:404})}
 if(!env.BUCKET)return reply({error:'Gagnageymsla ótengd'},503);
 const id=req.headers.get('cookie')?.match(/(?:^|; )vallar_shop=([a-f0-9-]{36})(?:;|$)/)?.[1];
 const key='wallet/'+(id||crypto.randomUUID());
 const cookie={'set-cookie':'vallar_shop='+key.slice(7)+'; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=31536000'};
 const obj=await env.BUCKET.get(key),wallet=obj?await obj.json():{gold:0,history:[]};
 if(req.method==='GET')return reply(wallet,200,cookie);
 if(req.method!=='POST'||!id||req.headers.get('origin')!==url.origin)return reply({error:'Ógild beiðni'},403);
 const data=await req.json().catch(()=>({})),product=items[data.item];
 if(!Object.hasOwn(items,data.item)||data.adult!==true||!/^[-a-z0-9]{36}$/.test(data.request||'')||!/^[-a-z0-9]{36}$/.test(data.career||'')||!Number.isSafeInteger(data.season)||data.season<1)return reply({error:'Staðfestu aldur og kaup'},400);
 if(wallet.history.some(x=>x.id===data.request))return reply(wallet);
 const previous=wallet.history.filter(x=>x.career===data.career&&x.item===data.item);
 if(['badge','shirt','turf'].includes(data.item)&&previous.length)return reply({error:'Þegar í eigu'},409);
 if(data.item==='fund'&&previous.some(x=>x.season===data.season))return reply({error:'Hámarki tímabilsins náð'},409);
 if((product.cost||0)>wallet.gold)return reply({error:'Gull vantar'},400);
 wallet.gold+=(product.gold||0)-(product.cost||0);
 wallet.history.push({id:data.request,date:new Date().toISOString(),item:data.item,isk:product.isk||0,gold:product.gold||-product.cost,career:data.career,season:data.season});
 const done=await env.BUCKET.put(key,JSON.stringify(wallet),{onlyIf:obj?{etagMatches:obj.etag}:{etagDoesNotMatch:'*'}});
 return done?reply(wallet):reply({error:'Staða breyttist. Endurhlaðið búðinni.'},409)
}};
