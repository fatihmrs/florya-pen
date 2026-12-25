{
const $=i=>document.getElementById(i);
const el=(t,c,m)=>{const e=document.createElement(t);if(c)e.className=c;if(m!=null)e.textContent=m;return e};
const yildiz=p=>{const e=el("span","yildiz","★".repeat(p)+"☆".repeat(5-p));e.setAttribute("role","img");e.setAttribute("aria-label",`5 üzerinden ${p} puan`);return e};
let son=null;
async function yukle(){
 const d=$("yorumDahasi");d.disabled=true;
 try{
  const r=await fetch("/api/yorum"+(son?"?once="+son:""));if(!r.ok)throw 0;const v=await r.json();
  $("yorumOzet").textContent=v.adet?`${v.ortalama.toFixed(1).replace(".",",")} / 5 · ${v.adet} yorum`:"Henüz yorum yok. İlk yorumu siz yazın.";
  for(const y of v.yorumlar){
   const k=el("article","yorum"),b=el("div","yorumBas");b.append(el("b","",y.ad),yildiz(y.puan));
   k.append(b,el("p","",y.metin),el("small","",`${y.is_turu} · ${new Date(y.tarih).toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric",timeZone:"Europe/Istanbul"})}`));
   $("yorumListe").append(k);son=y.id;
  }
  d.hidden=!v.devam;
 }catch{$("yorumOzet").textContent="Yorumlar şu an yüklenemedi. Biraz sonra tekrar deneyin."}
 d.disabled=false;
}
$("yorumDahasi").addEventListener("click",yukle);yukle();
$("yf").addEventListener("submit",async e=>{
 e.preventDefault();const f=e.target,s=$("yorumSonuc"),b=$("yorumGonder");
 b.disabled=true;s.className="yorumSonuc";s.textContent="Gönderiliyor…";
 try{
  const g=new FormData(f);
  const r=await fetch("/api/yorum",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ad:g.get("ad"),telefon:g.get("telefon"),is_turu:g.get("is_turu"),puan:+g.get("puan"),metin:g.get("metin"),site:g.get("site"),onay:g.get("onay")==="on"})});
  const v=await r.json();
  if(r.ok){f.reset();s.classList.add("iyi");s.textContent="Teşekkürler, yorumunuz bize ulaştı. Kontrol edildikten sonra burada yayımlanacak."}
  else{s.classList.add("kotu");s.textContent=v.hata}
 }catch{s.classList.add("kotu");s.textContent="Bağlantı kurulamadı. Yazdıklarınız duruyor, tekrar deneyin."}
 b.disabled=false;
});
}
