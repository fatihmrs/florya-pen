import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import worker from './_worker.js';
const origin='https://floryapen.com';
const token='test-only-token-not-for-production-12345';
function makeDb(){
 const raw=new DatabaseSync(':memory:');raw.exec(fs.readFileSync(new URL('./reviews-schema.sql',import.meta.url),'utf8'));
 return {raw,prepare(sql){const s=raw.prepare(sql);function methods(args){return {async all(){return {results:s.all(...args)}},async run(){return {meta:{changes:Number(s.run(...args).changes)}}}}}return {bind(...args){return methods(args)},...methods([])}}};
}
const create=(env,path='/api/yorumlar',data,auth,site=origin,ip='192.0.2.1')=>worker.fetch(new Request(origin+path,{method:data?'POST':'GET',headers:{'CF-Connecting-IP':ip,...(data?{'Content-Type':'application/json',Origin:site}:{}),...(auth?{Authorization:'Bearer '+auth}:{})},...(data?{body:JSON.stringify(data)}:{})}),env);
const valid={name:'Test ziyaretçisi',rating:1,comment:'TEST ONLY – not a real review.',website:'',consent:true};
test('persistent moderation workflow, negative reviews, hidden state, separate admin access',async()=>{
 const db=makeDb(),env={REVIEWS_DB:db,REVIEWS_ADMIN_TOKEN:token};
 assert.equal((await create(env,'/api/yorumlar',valid)).status,201);
 assert.deepEqual((await (await create(env)).json()).reviews,[]);
 assert.equal((await create(env,'/api/yorumlar/admin')).status,401);
 assert.equal((await create(env,'/api/yorumlar/admin',undefined,'wrong')).status,401);
 const p=(await(await create(env,'/api/yorumlar/admin',undefined,token)).json()).reviews[0];assert.equal(p.status,'pending');assert.equal(p.rating,1);
 assert.equal((await create(env,'/api/yorumlar/admin',{id:p.id,status:'approved'},token)).status,200);
 const visible=(await(await create(env)).json()).reviews;assert.equal(visible.length,1);assert.equal(visible[0].rating,1);assert.equal(visible[0].id,undefined);
 assert.equal((await create(env,'/api/yorumlar/admin',{id:p.id,status:'rejected'},token)).status,200);assert.deepEqual((await(await create(env)).json()).reviews,[]);
});
test('validation, same origin, honeypot and rate limit',async()=>{
 const env={REVIEWS_DB:makeDb(),REVIEWS_ADMIN_TOKEN:token};
 for(const partial of [{rating:0},{rating:6},{name:''},{comment:'a'},{consent:false},{website:'spam'}])assert.equal((await create(env,'/api/yorumlar',{...valid,...partial})).status,400);
 assert.equal((await create(env,'/api/yorumlar',valid,undefined,'https://evil.invalid')).status,403);
 for(let i=0;i<5;i++)assert.equal((await create(env,'/api/yorumlar',valid)).status,201);
 assert.equal((await create(env,'/api/yorumlar',valid)).status,429);
 assert.equal((await create(env,'/api/yorumlar',valid,undefined,origin,'192.0.2.2')).status,201);
 assert.equal((await create({})).status,503);
});
test('existing static assets passed unchanged',async()=>{const req=new Request(origin+'/');const out=await worker.fetch(req,{ASSETS:{fetch(r){assert.equal(r,req);return new Response('existing site')}}});assert.equal(await out.text(),'existing site');});
