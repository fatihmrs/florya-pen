import { cevap, ozet, govde } from "../_ortak.js";
const yetkili = async (request, env) => {
  const a = (request.headers.get("Authorization") || "").replace(/^Bearer /, "");
  return !!env.YONETIM_ANAHTARI && (await ozet(a)) === (await ozet(env.YONETIM_ANAHTARI));
};
export async function onRequestGet({ env, request }) {
  if (!await yetkili(request, env)) return cevap({ hata: "Anahtar yanlış." }, 401);
  const { results } = await env.DB.prepare("SELECT id, ad, is_turu, puan, metin, telefon, durum, tarih FROM yorumlar ORDER BY durum='bekliyor' DESC, id DESC LIMIT 400").all();
  return cevap({ yorumlar: results });
}
export async function onRequestPost({ env, request }) {
  if (!await yetkili(request, env)) return cevap({ hata: "Anahtar yanlış." }, 401);
  const v = await govde(request);
  if (!v || !Number.isInteger(v.id)) return cevap({ hata: "Geçersiz istek." }, 400);
  const sql = { yayinla: "UPDATE yorumlar SET durum='yayinda', telefon=NULL, ip_izi=NULL WHERE id=?", sil: "DELETE FROM yorumlar WHERE id=?" };
  if (!Object.hasOwn(sql, v.islem)) return cevap({ hata: "Geçersiz istek." }, 400);
  const r = await env.DB.prepare(sql[v.islem]).bind(v.id).run();
  return r.meta.changes ? cevap({ tamam: true }) : cevap({ hata: "Yorum bulunamadı." }, 404);
}
