// Onay sayfasının arka plan betiği: telefona "yeni yorum" bildirimini gösterir.
self.addEventListener("push", e => e.waitUntil(self.registration.showNotification("Florya Pen: yeni yorum", {
  body: "Onay bekleyen yeni bir müşteri yorumu var. Görmek için dokunun.", icon: "/img/logo-kucuk.png", tag: "yorum", renotify: true })));
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil((async () => {
    for (const p of await clients.matchAll({ type: "window" })) if (new URL(p.url).pathname.startsWith("/yorum-yonetim")) { await p.navigate("/yorum-yonetim"); return p.focus(); }
    return clients.openWindow("/yorum-yonetim");
  })());
});
