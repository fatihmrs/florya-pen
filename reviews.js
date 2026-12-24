(() => {
 const list=document.getElementById('review-list'),form=document.getElementById('review-form'),status=document.getElementById('review-status'),more=document.getElementById('review-more'),loading=document.getElementById('review-loading');if(!form)return;
 let page=0,loadingPage=false;
 const msg=(el,t)=>el.textContent=t;
 const card=r=>{
 const article=document.createElement('article');article.className='review-card';
 const h=document.createElement('h3');h.textContent=r.display_name;
 const stars=document.createElement('p');stars.className='review-stars';stars.textContent='★'.repeat(r.rating)+'☆'.repeat(5-r.rating);stars.setAttribute('aria-label',r.rating+' / 5 yıldız');
 const p=document.createElement('p');p.textContent=r.comment;
 const date=document.createElement('time');date.dateTime=r.created_at;date.textContent=new Date(r.created_at).toLocaleDateString('tr-TR');
 article.append(h,stars,p,date);return article;
 };
 async function load(){
 if(loadingPage)return;loadingPage=true;more.disabled=true;
 try{const res=await fetch('/api/yorumlar?page='+page,{cache:'no-store'});if(!res.ok)throw Error();const data=await res.json();if(!Array.isArray(data.reviews))throw Error();data.reviews.forEach(r=>list.append(card(r)));msg(loading,list.children.length?'':'Henüz yayımlanmış yorum yok. İlk deneyiminizi siz paylaşabilirsiniz.');more.hidden=!data.more;page++;}
 catch{msg(loading,'Yorumlar şu anda yüklenemiyor. Lütfen daha sonra tekrar deneyin.');more.hidden=true;form.querySelector('button').disabled=true;}
 finally{loadingPage=false;more.disabled=false;}
 }
 more.addEventListener('click',load);
 form.addEventListener('submit',async e=>{
 e.preventDefault();if(!form.reportValidity())return;
 const button=form.querySelector('button');if(button.disabled)return;button.disabled=true;msg(status,'Yorum gönderiliyor…');
 const d=new FormData(form);
 try{const res=await fetch('/api/yorumlar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:d.get('name'),rating:Number(d.get('rating')),comment:d.get('comment'),website:d.get('website'),consent:d.get('consent')==='on'})});const data=await res.json();if(!res.ok)throw Error(data.error||'Yorum gönderilemedi.');form.reset();msg(status,data.message);}
 catch(e){msg(status,e.message||'Yorum gönderilemedi. Lütfen tekrar deneyin.');}
 finally{button.disabled=false;}
 });
 load();
})();
