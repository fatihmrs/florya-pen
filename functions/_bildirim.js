// Telefon bildirimi (Web Push). İçerik gönderilmez, yalnız "yeni yorum var" işareti gider; kişisel bilgi taşınmaz.
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const coz = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const yazi = s => b64(new TextEncoder().encode(s));
export const acikAnahtar = env => {
  const a = JSON.parse(env.BILDIRIM_ANAHTARI);
  return b64(new Uint8Array([4, ...coz(a.x), ...coz(a.y)]));
};
// Yalnız bilinen bildirim sunucularına istek atılır.
export const gecerliAdres = s => {
  try {
    const u = new URL(s), h = u.hostname;
    return s.length < 1000 && u.protocol === "https:" && !u.port && !u.username &&
      (h === "fcm.googleapis.com" || h === "updates.push.services.mozilla.com" || h.endsWith(".push.apple.com") || h.endsWith(".notify.windows.com"));
  } catch { return false; }
};
async function gonderBir(env, adres) {
  const a = JSON.parse(env.BILDIRIM_ANAHTARI);
  const anahtar = await crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", x: a.x, y: a.y, d: a.d }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const govde = yazi('{"typ":"JWT","alg":"ES256"}') + "." + yazi(JSON.stringify({ aud: new URL(adres).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: "https://floryapen.com" }));
  const imza = b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, anahtar, new TextEncoder().encode(govde)));
  const r = await fetch(adres, { method: "POST", headers: { Authorization: `vapid t=${govde}.${imza}, k=${acikAnahtar(env)}`, TTL: "259200", Urgency: "high" }, signal: AbortSignal.timeout(10000) });
  if (r.status === 404 || r.status === 410) await env.DB.prepare("DELETE FROM bildirim_telefon WHERE adres=?").bind(adres).run();
  if (!r.ok) console.log("bildirim gitmedi", new URL(adres).hostname, r.status);
  return r.ok;
}
export async function bildirimGonder(env) {
  if (!env.BILDIRIM_ANAHTARI) return 0;
  const { results } = await env.DB.prepare("SELECT adres FROM bildirim_telefon").all();
  const s = await Promise.allSettled(results.map(x => gonderBir(env, x.adres)));
  return s.filter(x => x.value === true).length;
}
