import assert from 'node:assert/strict';
import shop from '../worker/shop.mjs';
const rows=new Map;
const env={BUCKET:{get:async k=>rows.get(k),put:async(k,v,opt)=>{const prev=rows.get(k);if(prev&&opt.onlyIf.etagMatches!==prev.etag)return null;const row={etag:crypto.randomUUID(),json:async()=>JSON.parse(v)};rows.set(k,row);return row}}};
const base='https://test.example';
const initial=await shop.fetch(new Request(base+'/api/shop'),env),cookie=initial.headers.get('set-cookie').split(';')[0];
const data={item:'pack',request:crypto.randomUUID(),career:crypto.randomUUID(),season:1,adult:true};
const post=x=>shop.fetch(new Request(base+'/api/shop',{method:'POST',headers:{origin:base,cookie},body:JSON.stringify(x)}),env);
assert.equal((await post({...data,adult:false})).status,400);
assert.equal((await (await post(data)).json()).gold,100);
assert.equal((await (await post(data)).json()).history.length,1);
assert.equal((await (await post({...data,item:'fund',request:crypto.randomUUID()})).json()).gold,70);
assert.equal((await post({...data,item:'fund',request:crypto.randomUUID()})).status,409);
console.log('Wallet tests passed')
