(() => {
 const form=document.getElementById('admin-login'),code=document.getElementById('admin-token'),list=document.getElementById('admin-list'),status=document.getElementById('admin-status');
 let token='';
 const msg=t=>status.textContent=t;
 async function api(data){
 const r=await fetch('/api/yorumlar/admin',{method:data?'POST':'GET',cache:'no-store',headers:{'Authorization':'Bearer '+token,...(data?{'Content-Type':'application/json'}:{})},...(data?{body:JSON.stringify(data)}:{})});
 const j=await r.json();if(!r.ok)throw Error(j.error||'İşlem başarısız.');return j;
 }
 async function load(){
 try{const d=await api();list.replaceChildren();msg(d.reviews.length?'Yorumlar yüklendi.':'Henüz yorum yok.');
 for(const r of d.reviews){
 const el=document.createElement('article');el.className='review-card';
 const h=document.createElement('h3');h.textContent=r.display_name+' · '+r.rating+'/5';
 const p=document.createElement('p');p.textContent=r.comment;
 const info=document.createElement('p');info.textContent=({pending:'Onay bekliyor',approved:'Yayında',rejected:'Yayın dışı'})[r.status]+' · '+new Date(r.created_at).toLocaleDateString('tr-TR');
 el.append(h,p,info);const actions=document.createElement('div');actions.className='review-actions';
 for(const [s,label] of [['approved','Yayımla'],['rejected','Yayın dışında tut'],['pending','İncelemeye al']]){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=s===r.status;b.className='btn '+(s==='approved'?'or':'gh');b.onclick=async()=>{b.disabled=true;try{await api({id:r.id,status:s});await load();}catch(e){msg(e.message);b.disabled=false;}};actions.append(b);}
 el.append(actions);list.append(el);
 }}catch(e){list.replaceChildren();msg(e.message);}
 }
 form.addEventListener('submit',e=>{e.preventDefault();token=code.value;code.value='';load();});
 document.getElementById('admin-logout').addEventListener('click',()=>{token='';code.value='';list.replaceChildren();msg('Oturum kapatıldı.');});
})();
