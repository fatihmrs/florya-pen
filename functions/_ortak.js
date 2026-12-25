export const cevap = (veri, kod = 200) => new Response(JSON.stringify(veri), {
  status: kod,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  }
});
export const ozet = async s =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))]
    .map(b => b.toString(16).padStart(2, "0")).join("");
// Başka sitelerden gönderimi ve aşırı büyük gövdeyi geri çevirir; geçerliyse nesneyi verir.
export async function govde(request) {
  if (request.headers.get("Origin") !== new URL(request.url).origin) return null;
  if (!(request.headers.get("Content-Type") || "").startsWith("application/json")) return null;
  const ham = await request.text();
  if (ham.length > 6000) return null;
  try { const v = JSON.parse(ham); return v && typeof v === "object" && !Array.isArray(v) ? v : null; } catch { return null; }
}
export const yetkili = async (request, env) => {
  const a = (request.headers.get("Authorization") || "").replace(/^Bearer /, "");
  return !!env.YONETIM_ANAHTARI && (await ozet(a)) === (await ozet(env.YONETIM_ANAHTARI));
};
