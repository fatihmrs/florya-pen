import { cevap, ozet, govde } from "../_ortak.js";
import { bildirimGonder } from "../_bildirim.js";
const ISLER = ["PVC pencere / kapı", "Cam balkon", "Sineklik", "Alüminyum doğrama", "Diğer"];
const temiz = (v, satir) => typeof v !== "string" ? "" :
  v.replace(satir ? /[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g : /[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, " ").trim();

export async function onRequestGet({ env, request }) {
  const once = Number(new URL(request.url).searchParams.get("once")) || Number.MAX_SAFE_INTEGER;
  const [liste, toplam] = await env.DB.batch([
    env.DB.prepare("SELECT id, ad, is_turu, puan, metin, tarih FROM yorumlar WHERE durum='yayinda' AND id < ? ORDER BY id DESC LIMIT 11").bind(once),
    env.DB.prepare("SELECT COUNT(*) AS adet, AVG(puan) AS ortalama FROM yorumlar WHERE durum='yayinda'")
  ]);
  return cevap({ yorumlar: liste.results.slice(0, 10), devam: liste.results.length > 10, ...toplam.results[0] });
}

export async function onRequestPost({ env, request, waitUntil }) {
  const v = await govde(request);
  if (!v) return cevap({ hata: "Yorum gönderilemedi. Sayfayı yenileyip tekrar deneyin." }, 400);
  if (v.site) return cevap({ tamam: true }); // gizli tuzak alan: yalnız robotlar doldurur
  const ad = temiz(v.ad), metin = temiz(v.metin, true), puan = v.puan;
  const telefon = temiz(v.telefon).replace(/\D/g, "").replace(/^(0090|90|0)/, "");
  if (ad.length < 2 || ad.length > 40) return cevap({ hata: "Adınızı 2-40 harf arasında yazın." }, 400);
  if (!/^5\d{9}$/.test(telefon)) return cevap({ hata: "Cep telefonunuzu 05xx xxx xx xx biçiminde yazın." }, 400);
  if (!ISLER.includes(v.is_turu)) return cevap({ hata: "Yaptırdığınız işi seçin." }, 400);
  if (!Number.isInteger(puan) || puan < 1 || puan > 5) return cevap({ hata: "1 ile 5 arasında puan verin." }, 400);
  if (metin.length < 10 || metin.length > 1000) return cevap({ hata: "Yorumunuz 10-1000 harf arasında olmalı." }, 400);
  if (v.onay !== true) return cevap({ hata: "Göndermek için onay kutusunu işaretleyin." }, 400);
  if (!env.YONETIM_ANAHTARI) return cevap({ hata: "Yorumlar şu an alınamıyor." }, 503);

  const izi = await ozet(env.YONETIM_ANAHTARI + "|" + (request.headers.get("CF-Connecting-IP") || "yok"));
  await env.DB.prepare("UPDATE yorumlar SET ip_izi=NULL WHERE ip_izi IS NOT NULL AND tarih < strftime('%Y-%m-%dT%H:%M:%SZ','now','-1 day')").run();
  const s = await env.DB.prepare("SELECT COALESCE(SUM(ip_izi=?),0) AS kisi, COUNT(*) AS bekleyen FROM yorumlar WHERE durum='bekliyor'").bind(izi).first();
  if (s.kisi >= 3 || s.bekleyen >= 300) return cevap({ hata: "Şu an yeni yorum alınamıyor. Lütfen yarın tekrar deneyin." }, 429);
  await env.DB.prepare("INSERT INTO yorumlar (ad, is_turu, puan, metin, telefon, ip_izi) VALUES (?,?,?,?,?,?)")
    .bind(ad, v.is_turu, puan, metin, "0" + telefon, izi).run();
  waitUntil(bildirimGonder(env).catch(h => console.log("bildirim hatası", h.message)));
  return cevap({ tamam: true }, 201);
}
