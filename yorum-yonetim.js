{
const $=i=>document.getElementById(i);
const el=(t,c,m)=>{const e=document.createElement(t);if(c)e.className=c;if(m!=null)e.textContent=m;return e};
let anahtar=localStorage.getItem("yonetim")||"";
const iste=async(g,yol="/api/yonetim")=>{
 const r=await fetch(yol,{method:g?"POST":"GET",headers:{Authorization:"Bearer "+anahtar,...(g?{"Content-Type":"application/json"}:{})},body:g?JSON.stringify(g):undefined});
 const v=await r.json();if(!r.ok)throw Error(v.hata);return v};
async function goster(){
 try{
  const v=await iste();localStorage.setItem("yonetim",anahtar);$("giris").hidden=true;$("panel").hidden=false;$("durum").textContent="";bildirimDurum();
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
 }catch(h){localStorage.removeItem("yonetim");$("panel").hidden=true;$("giris").hidden=false;$("durum").textContent=h.message||"Bağlantı kurulamadı."}
}
const B="/api/bildirim",bm=m=>{$("bildirimMetin").textContent=m};
const abone=async()=>(await navigator.serviceWorker.getRegistration("/yorum-yonetim"))?.pushManager.getSubscription();
async function bildirimDurum(){
 if(!("serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window)){
  bm("iPhone'da önce bu sayfayı ana ekrana ekleyin: Safari'de Paylaş düğmesi → Ana Ekrana Ekle. Sonra ana ekrandaki Florya Yorum simgesinden açıp yeniden giriş yapın.");return}
 let a=null;try{a=Notification.permission==="granted"?await abone():null}catch{}
 $("bildirimAc").hidden=!!a;$("bildirimDene").hidden=$("bildirimKapat").hidden=!a;
 bm(a?"Bu telefonda bildirimler açık. Yeni yorum gelince haber verilir.":"Yeni yorum gelince bu telefona haber verilsin.");
}
const bdugme=(id,is)=>$(id).addEventListener("click",async()=>{$(id).disabled=true;try{await is()}catch(h){bm(h.message||"İşlem tamamlanamadı.")}$(id).disabled=false});
bdugme("bildirimAc",async()=>{
 if(await Notification.requestPermission()!=="granted")throw Error("Bildirim izni verilmedi. Telefonun ayarlarından Florya Yorum için bildirimlere izin verin.");
 const {anahtar:k}=await iste(null,B);
 await navigator.serviceWorker.register("/yonetim-bildirim.js",{scope:"/yorum-yonetim"});
 const r=await navigator.serviceWorker.ready;
 const s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(k.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0))});
 try{await iste({islem:"ac",adres:s.endpoint},B)}catch(h){await s.unsubscribe();throw h}
 await bildirimDurum();
});
bdugme("bildirimDene",async()=>{const v=await iste({islem:"dene"},B);bm(v.giden?"Deneme bildirimi gönderildi, birkaç saniyede gelir.":"Bildirim gönderilemedi. Kapatıp yeniden açın.")});
bdugme("bildirimKapat",async()=>{const s=await abone();if(s){await iste({islem:"kapat",adres:s.endpoint},B);await s.unsubscribe()}await bildirimDurum()});
$("giris").addEventListener("submit",e=>{e.preventDefault();anahtar=$("anahtar").value.trim();goster()});
$("cikis").addEventListener("click",()=>{localStorage.removeItem("yonetim");location.reload()});
if(anahtar)goster();
}
