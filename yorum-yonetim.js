{
const $=i=>document.getElementById(i);
const el=(t,c,m)=>{const e=document.createElement(t);if(c)e.className=c;if(m!=null)e.textContent=m;return e};
let anahtar=sessionStorage.getItem("yonetim")||"";
const iste=async g=>{
 const r=await fetch("/api/yonetim",{method:g?"POST":"GET",headers:{Authorization:"Bearer "+anahtar,...(g?{"Content-Type":"application/json"}:{})},body:g?JSON.stringify(g):undefined});
 const v=await r.json();if(!r.ok)throw Error(v.hata);return v};
async function goster(){
 try{
  const v=await iste();sessionStorage.setItem("yonetim",anahtar);$("giris").hidden=true;$("panel").hidden=false;$("durum").textContent="";
  for(const [id,d] of [["bekleyen","bekliyor"],["yayinda","yayinda"]]){
   const l=v.yorumlar.filter(y=>y.durum===d);$(id).replaceChildren();$(id+"Say").textContent=l.length;
   if(!l.length)$(id).append(el("p","kucuk","Burada yorum yok."));
   for(const y of l){
    const k=el("article","yorum"),a=el("div","dug");
    k.append(el("b","",`${y.ad} · ${y.puan}/5 · ${y.is_turu}`),el("p","",y.metin),el("small","",new Date(y.tarih).toLocaleString("tr-TR",{timeZone:"Europe/Istanbul"})+(y.telefon?" · "+y.telefon:"")));
    const dg=(ad,sinif,islem)=>{const b=el("button","btn "+sinif,ad);b.type="button";b.onclick=async()=>{if(islem==="sil"&&!confirm(`${y.ad} adlı kişinin yorumu kalıcı olarak silinsin mi?`))return;b.disabled=true;try{await iste({id:y.id,islem});await goster()}catch(h){$("durum").textContent=h.message;b.disabled=false}};a.append(b)};
    if(d==="bekliyor")dg("Yayınla","wa","yayinla");dg("Sil","gh","sil");
    k.append(a);$(id).append(k);
   }
  }
 }catch(h){sessionStorage.removeItem("yonetim");$("panel").hidden=true;$("giris").hidden=false;$("durum").textContent=h.message||"Bağlantı kurulamadı."}
}
$("giris").addEventListener("submit",e=>{e.preventDefault();anahtar=$("anahtar").value.trim();goster()});
$("cikis").addEventListener("click",()=>{sessionStorage.removeItem("yonetim");location.reload()});
if(anahtar)goster();
}
