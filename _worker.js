const enc = new TextEncoder();
const headers = {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer'};
const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers});
const fail=(msg,status)=>json({error:msg},status);
const ready=env=>env.REVIEWS_DB && typeof env.REVIEWS_ADMIN_TOKEN==='string' && env.REVIEWS_ADMIN_TOKEN.length>=32;
async function admin(req,env){
 const value=req.headers.get('Authorization')||'';
 if(value.length>512||!value.startsWith('Bearer ')) return false;
 const dig=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s)));
 const [a,b]=await Promise.all([dig(value.slice(7)),dig(env.REVIEWS_ADMIN_TOKEN)]);
 let diff=0; for(let i=0;i<a.length;i++)diff|=a[i]^b[i]; return diff===0;
}
async function body(req){
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('Content-Type')||'')) throw Error('JSON');
 const r=req.body?.getReader(); if(!r)throw Error('body');
 const chunks=[]; let length=0;
 for(;;){const {done,value}=await r.read();if(done)break;length+=value.length;if(length>8192){await r.cancel();throw Error('size');}chunks.push(value);}
 const bytes=new Uint8Array(length);let pos=0;for(const b of chunks){bytes.set(b,pos);pos+=b.length;}
 const o=JSON.parse(new TextDecoder().decode(bytes));if(!o||Array.isArray(o)||typeof o!=='object')throw Error('body');return o;
}
const clean=(x,min,max)=>typeof x==='string' && x.trim().length>=min && x.trim().length<=max;
async function rate(req,env){
 const ip=req.headers.get('CF-Connecting-IP')||'unknown';
 const hour=Math.floor(Date.now()/3600000);
 const k=await crypto.subtle.importKey('raw',enc.encode(env.REVIEWS_ADMIN_TOKEN),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const h=new Uint8Array(await crypto.subtle.sign('HMAC',k,enc.encode('reviews:'+hour+':'+ip)));
 const key=Array.from(h,x=>x.toString(16).padStart(2,'0')).join('');
 const db=env.REVIEWS_DB;
 await db.prepare('DELETE FROM review_rate WHERE hour < ?').bind(hour-1).run();
 const result=await db.prepare('INSERT INTO review_rate (key,hour,count) VALUES (?,?,1) ON CONFLICT(key) DO UPDATE SET count=count+1 WHERE count<5').bind(key,hour).run();
 return result.meta.changes>0;
}
export default {async fetch(req,env){
 const url=new URL(req.url),path=url.pathname;
 if(!path.startsWith('/api/yorumlar'))return env.ASSETS.fetch(req);
 const pub=path==='/api/yorumlar',adm=path==='/api/yorumlar/admin';
 if(!pub&&!adm)return fail('Bulunamadı.',404);
 if(!ready(env))return fail('Yorum hizmeti şu anda kullanılamıyor.',503);
 if(req.method==='POST' && req.headers.get('Origin')!==url.origin)return fail('İstek reddedildi.',403);
 try{
 const db=env.REVIEWS_DB;
 if(pub&&req.method==='GET'){
 const page=Number(url.searchParams.get('page')||0);
 if(!Number.isSafeInteger(page)||page<0||page>1000)return fail('Geçersiz sayfa.',400);
 const {results}=await db.prepare("SELECT display_name,rating,comment,created_at FROM reviews WHERE status='approved' ORDER BY created_at DESC,id DESC LIMIT 21 OFFSET ?").bind(page*20).all();
 return json({reviews:results.slice(0,20),more:results.length>20});
 }
 if(adm&&!(await admin(req,env)))return fail('Yetkisiz erişim.',401);
 if(adm&&req.method==='GET'){
 const {results}=await db.prepare("SELECT id,display_name,rating,comment,status,created_at FROM reviews ORDER BY CASE WHEN status='pending' THEN 0 ELSE 1 END, created_at DESC LIMIT 500").all();
 return json({reviews:results});
 }
 if(!['POST'].includes(req.method))return fail('Desteklenmeyen işlem.',405);
 let data;try{data=await body(req);}catch{return fail('Geçersiz veya çok uzun istek.',400);}
 if(pub){
 if(data.website!==''||data.consent!==true||!clean(data.name,2,60)||!clean(data.comment,5,1000)||!Number.isInteger(data.rating)||data.rating<1||data.rating>5)return fail('Alanları ve onayı kontrol edin. Yorum 5–1000 karakter olmalı.',400);
 if(!await rate(req,env))return fail('Çok fazla yorum denemesi. Daha sonra tekrar deneyin.',429);
 await db.prepare("INSERT INTO reviews(id,display_name,rating,comment,status,created_at) VALUES(?,?,?,?,'pending',?)").bind(crypto.randomUUID(),data.name.trim(),data.rating,data.comment.trim(),new Date().toISOString()).run();
 return json({message:'Yorumunuz alındı; inceleme sonrasında yayımlanacaktır.'},201);
 }
 if(!clean(data.id,36,36)||!['approved','rejected','pending'].includes(data.status))return fail('Geçersiz işlem.',400);
 const result=await db.prepare('UPDATE reviews SET status=? WHERE id=?').bind(data.status,data.id).run();
 return result.meta.changes?json({ok:true}):fail('Yorum bulunamadı.',404);
 }catch{return fail('Yorum hizmetine ulaşılamadı. Daha sonra tekrar deneyin.',503);}
}};
