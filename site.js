{
const P=[
 {k:"pvc",n:"PVC pencere ve kapı",d:"Maestro, Erplast, Euroline ve Erpen profil; ısı ve ses yalıtımlı, çift veya üçlü cam.",t:["Açılır-devrilir","Sürme","Balkon kapısı","Isıcam"],m:0},
 {k:"alu",n:"Alüminyum doğrama",d:"Dükkân vitrini, giriş kapısı, ofis bölmesi; ısı yalıtımlı seçenek.",t:["Vitrin","Giriş kapısı","Isı yalıtımlı","Bölme"],m:0},
 {k:"sin",n:"Sineklik",d:"Pencereye ve kapıya özel ölçü, toz ve böceğe karşı.",t:["Menteşeli","Pileli","Sürgülü","Stor (rulo)"],m:0},
 {k:"cam",n:"Cam balkon",d:"Katlanır veya sürme; ısıcamlı model ile kışın da kullanılır.",t:["Katlanır","Sürme","Isıcamlı","Eşiksiz"],m:0}
];
const $=i=>document.getElementById(i);
const im={pvc:["pvc","Beyaz PVC açılır-devrilir pencere"],alu:["alu","Antrasit alüminyum dükkân cephesi"],sin:["sineklik","Balkon kapısında pileli sineklik"],cam:["cambalkon","Deniz manzaralı balkonda katlanır cam balkon"]};
$("prods").innerHTML=P.map(p=>`<div class="card"><img src="img/${im[p.k][0]}.webp" alt="${im[p.k][1]}" loading="lazy" width="900" height="675"><h3>${p.n}</h3><p>${p.d}</p><div class="tags">${p.t.map(x=>`<span>${x}</span>`).join("")}</div></div>`).join("");
const opts=[["PVC pencere","pvc"],["PVC balkon kapısı","pvc"],["Alüminyum doğrama","alu"],["Menteşeli sineklik","sin"],["Pileli sineklik","sin"],["Sürgülü sineklik","sin"],["Katlanır cam balkon","cam"],["Isıcamlı cam balkon","cam"],["Alüminyum panjur","alu"],["Teras kapatma / kış bahçesi","cam"]];
$("urun").innerHTML=opts.map((o,i)=>`<option value="${i}">${o[0]}</option>`).join("");
const FIYAT=false; // Florya Pen m² fiyatlarını verince true yapılır ve P[].m güncellenir
const tl=n=>n.toLocaleString("tr-TR",{maximumFractionDigits:0})+" TL";
function calc(){
 const o=opts[+$("urun").value]||opts[0],p=P.find(x=>x.k===o[1]);
 const en=Math.max(30,+$("en").value||0),boy=Math.max(30,+$("boy").value||0),ad=Math.max(1,+$("adet").value||1);
 let m2=Math.max(.5,en*boy/10000);let birim=p.m*(o[0].includes("Isıcamlı")?1.35:1)*($("renk").value==="Beyaz"?1:1.15);
 const t=m2*birim*ad,mk=$("marka").value;
 if(FIYAT){$("fl").textContent="Tahmini fiyat aralığı";$("fiy").textContent=tl(Math.round(t*.9/100)*100)+" – "+tl(Math.round(t*1.1/100)*100);$("det").textContent=`${ad} adet × ${m2.toFixed(2).replace(".",",")} m² · birim fiyat ${tl(birim)}/m²`}
 else{$("fiy").textContent=(m2*ad).toFixed(2).replace(".",",")+" m²";$("det").textContent=`${ad} adet × ${m2.toFixed(2).replace(".",",")} m² · fiyatı ustamız hesaplayıp WhatsApp'tan iletir`}
 const m=`Merhaba, siteden yazıyorum.\nÜrün: ${o[0]}\nÖlçü: ${en} x ${boy} cm, ${ad} adet\nProfil markası: ${mk}\nRenk: ${$("renk").value}\n${$("ilce").value.trim()?"Mahalle/ilçe: "+$("ilce").value.trim()+"\n":""}${FIYAT?"Tahmini fiyat: "+$("fiy").textContent+"\n":""}Fiyat teklifi ve keşif randevusu almak istiyorum.`;
 $("msg").textContent=m;$("send").href="https://wa.me/905345838647?text="+encodeURIComponent(m);
}
$("f").addEventListener("input",calc);$("f").addEventListener("submit",e=>e.preventDefault());calc();
const G=[["Katlanır cam balkon, 5 kanat","hero"],["Isıcamlı cam balkon","b-isicam"],["Teras kapatma, kış bahçesi","b-teras"],["Deniz manzaralı cam balkon","cambalkon"],["PVC pencere montajı","montaj"],["Salon pencereleri yenilendi","b-pvc"],["Açılır-devrilir PVC pencere","pvc"],["Sürme teras kapısı","b-surme"],["Pileli sineklik, balkon kapısı","b-pileli"],["Pileli sineklik, iç görünüm","sineklik"],["Menteşeli sineklik, mutfak","b-mentese"],["Menteşeli sineklik, PVC pencere","mentese"],["Motorlu alüminyum panjur","b-panjur"],["Apartman giriş kapısı","b-giris"],["Kafe vitrini, alüminyum","b-vitrin"],["Fırın vitrini, alüminyum","vitrin"],["Dükkân cephesi, antrasit","alu"],["Atölyede üretim","atolye"]];
$("gal").innerHTML=G.map(g=>`<figure><img src="img/${g[1]}.webp" alt="${g[0]}" width="900" height="675"><figcaption>${g[0]}</figcaption></figure>`).join("");
const F=[["Keşif nasıl yapılıyor?","WhatsApp'tan veya telefonla randevu alırsınız; ustamız yerinde ölçü alır. Koşulları randevu sırasında söyleriz."],["Hangi marka PVC profil kullanıyorsunuz?","Maestro, Erplast, Euroline ve Erpen profilleriyle çalışıyoruz; bütçenize göre birlikte seçiyoruz."],["Üretim kaç gün sürer?","Ürüne ve yoğunluğa göre değişir; tahmini süreyi keşifte söylüyoruz."],["Cam balkon kışın sıcak tutar mı?","Isıcamlı model ısı kaybını azaltır; standart model rüzgâr ve yağmurun etkisini azaltır."],["Menteşeli mi pileli mi sineklik almalıyım?","Sık açılan balkon kapısı için pileli, pencere için menteşeli genelde daha kullanışlıdır."],["Garanti var mı?","Garanti süresi kullanılan profil markasına ve aksesuara göre belgelenir."]];
$("faq").innerHTML=F.map(f=>`<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join("");
const SL=[["hero","Katlanır cam balkon","Balkonunuzu dört mevsim kullanın","Çerçevesiz katlanır sistem; kanatlar tek tek açılır, yana toplanır.",6],
["b-isicam","Isıcamlı cam balkon","Isıcamlı cam balkonla daha az ısı kaybı","Çift cam ve yalıtımlı profil, balkonu soğuk günlerde daha kullanışlı yapar.",7],
["b-pvc","PVC pencere","Eski pencerelerinizi ısıcamlı PVC ile yenileyin","Maestro, Erplast, Euroline ve Erpen profil; ısıcam ses ve ısı geçişini azaltır.",0],
["b-pileli","Pileli sineklik","Kapıyı açın, sinek girmesin","Balkon kapısına özel ölçü; akordeon gibi toplanır, yer kaplamaz.",4],
["b-mentese","Menteşeli sineklik","Pencere gibi açılır, kolay temizlenir","Mutfak ve yatak odası pencerelerine sağlam çerçeveli sineklik.",3],
["b-surme","Sürme kapı","Geniş sürme kapıyla bahçe eve girsin","Kaldır-sür sistem; büyük cam, ince profil, kolay kullanım.",1],
["b-vitrin","Alüminyum vitrin","Dükkânınız uzaktan dikkat çeksin","Kafe, fırın ve mağazalara ısı yalıtımlı alüminyum cephe.",2],
["b-giris","Apartman kapısı","Sağlam ve şık apartman giriş kapısı","Alüminyum gövde, camlı panel, diyafon ve kilit yeri hazır.",2],
["b-panjur","Panjur","Motorlu alüminyum panjur","Tek tuşla iner kalkar; güneşi keser, gürültüyü azaltır.",8],
["b-teras","Teras kapatma","Terasınızı kış bahçesine çevirin","Alüminyum çerçeve, cam tavan ve sürme yan paneller.",9],
["b-kesif","Yerinde keşif","Ölçüyü biz alalım, fiyatı yerinde söyleyelim","Ustamız yerinde ölçü alır, size en uygun ürünü önerir.",-1]];
$("sl").innerHTML=SL.map((x,i)=>`<div class="sd" role="group" aria-roledescription="slide" aria-label="${i+1} / ${SL.length}"><img src="img/${x[0]}.webp" alt="${x[1]}" width="1600" height="900"${i?' loading="lazy"':''}><div class="cap"><span class="k">${x[1]}</span>${i?'<h2 class="t">':'<h1 class="t">'}${x[2]}${i?'</h2>':'</h1>'}<p>${x[3]}</p><div class="acts">${x[4]>=0?`<a class="btn or" href="#fiyat" data-u="${x[4]}">Fiyatını hesapla</a>`:'<a class="btn or" href="#iletisim">Keşif randevusu al</a>'}<a class="btn wa" href="https://wa.me/905345838647" target="_blank" rel="noopener">WhatsApp</a></div></div></div>`).join("");
$("dots").innerHTML=SL.map((x,i)=>`<button aria-label="${i+1}. reklam: ${x[1]}"></button>`).join("");
const sl=$("sl"),db=[...$("dots").children];let cur=0,stop=false;
const go=i=>{cur=(i+SL.length)%SL.length;sl.scrollTo({left:cur*sl.clientWidth})};
const mark=()=>{cur=Math.round(sl.scrollLeft/sl.clientWidth);db.forEach((b,i)=>b.setAttribute("aria-current",i===cur))};
sl.addEventListener("scroll",mark,{passive:true});mark();
db.forEach((b,i)=>b.onclick=()=>go(i));$("sp").onclick=()=>go(cur-1);$("sn").onclick=()=>go(cur+1);
const hero=$("ust");for(const [e,v] of [["mouseenter",true],["mouseleave",false],["focusin",true],["focusout",false]])hero.addEventListener(e,()=>stop=v);
hero.addEventListener("touchstart",()=>stop=true,{passive:true});hero.addEventListener("touchend",()=>setTimeout(()=>stop=false,4000),{passive:true});
hero.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")go(cur-1);if(e.key==="ArrowRight")go(cur+1)});
if(!matchMedia("(prefers-reduced-motion:reduce)").matches)setInterval(()=>{if(!stop&&!document.hidden)go(cur+1)},5000);
sl.addEventListener("click",e=>{const a=e.target.closest("[data-u]");if(a){$("urun").value=a.dataset.u;calc()}});
addEventListener("resize",()=>sl.scrollTo({left:cur*sl.clientWidth,behavior:"auto"}));
$("haritaAc").addEventListener("click",()=>{const f=document.createElement("iframe");f.className="map";f.title="Florya Pen konumu";f.referrerPolicy="no-referrer";f.src="https://maps.google.com/maps?q=37.538841,36.799816&z=16&output=embed";$("harita").replaceWith(f)});
}
