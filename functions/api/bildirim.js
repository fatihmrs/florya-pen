import { cevap, govde, yetkili } from "../_ortak.js";
import { acikAnahtar, bildirimGonder, gecerliAdres } from "../_bildirim.js";
export async function onRequestGet({ env, request }) {
  if (!await yetkili(request, env)) return cevap({ hata: "Anahtar yanlış." }, 401);
  return env.BILDIRIM_ANAHTARI ? cevap({ anahtar: acikAnahtar(env) }) : cevap({ hata: "Bildirimler henüz kurulmadı." }, 503);
}
export async function onRequestPost({ env, request }) {
  if (!await yetkili(request, env)) return cevap({ hata: "Anahtar yanlış." }, 401);
  const v = await govde(request);
  if (!v) return cevap({ hata: "Geçersiz istek." }, 400);
  if (v.islem === "dene") return cevap({ giden: await bildirimGonder(env) });
  if (typeof v.adres !== "string" || !gecerliAdres(v.adres)) return cevap({ hata: "Bu telefon desteklenmiyor." }, 400);
  if (v.islem === "kapat") await env.DB.prepare("DELETE FROM bildirim_telefon WHERE adres=?").bind(v.adres).run();
  else if (v.islem === "ac") {
    await env.DB.prepare("INSERT OR IGNORE INTO bildirim_telefon (adres) SELECT ? WHERE (SELECT COUNT(*) FROM bildirim_telefon) < 10").bind(v.adres).run();
    if (!await env.DB.prepare("SELECT 1 FROM bildirim_telefon WHERE adres=?").bind(v.adres).first()) return cevap({ hata: "En çok 10 telefon eklenebilir." }, 409);
  } else return cevap({ hata: "Geçersiz istek." }, 400);
  return cevap({ tamam: true });
}
