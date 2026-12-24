# Florya Pen – müşteri yorumları kurulumu

Mevcut site Cloudflare Pages'e doğrudan Wrangler ile yayımlanıyor. Bu değişiklik, mevcut teklif ve diğer sayfaları değiştirmeden ayrı yorum API'si, veritabanı ve yönetim ekranı ekler. Henüz canlıda aktif değildir. Yeni yorumları test etmek için gerçek müşterilere mesaj göndermeyin veya sahte değerlendirme yayımlamayın.

## Tek seferlik hazırlık (mevcut Florya Pen Cloudflare hesabında)
1. Workers & Pages → D1 → yeni veritabanı oluştur: `florya-pen-yorumlar`. Var olan uygulama veritabanlarını değiştirmeyin. Önce ayrı bir test veritabanı tercih edin.
2. `npx --yes wrangler@4.176.2 d1 execute florya-pen-yorumlar --remote --file reviews-schema.sql` (doğru hesap ve doğru DB doğrulandıktan sonra).
3. Workers & Pages → florya-pen → Settings → Bindings → D1: `REVIEWS_DB` olarak bağlayın. Önizleme için ayrı test DB bağlayın.
4. Settings → Variables and Secrets → **Secret**: `REVIEWS_ADMIN_TOKEN`. 32 karakterden uzun, kriptografik rastgele yönetim kodu üretin; ör. parola yöneticisinin 48+ karakter üreticisi. Kodu GitHub'a, loglara, e-postaya veya herkese açık sayfaya koymayın. Test ve üretim kodları farklı olmalı.
5. `bash yayinla.sh yorumlar-preview` ile yalnızca önizleme dalına dağıtın. Üretim alan adında henüz değişiklik yapmayın. Preview URL'yi Cloudflare çıktısından alın.
6. Önizleme ortamındaki dummy yorumun yeni tarayıcıda onay öncesi görünmediğini, yönetim koduyla görünür olduğunu ve yayın dışına alınabildiğini test edin. Geçersiz/hatalı gönderim, mobil ekran, sayfa yenileme, teklif ve diğer sayfalar da kontrol edilmeli. Üretim DB boş ve gerçek yorumlar için ayrılmış olmalı.
7. Kullanıcı onayıyla PR'ı birleştirin, üretim bağlarını doğrulayın, `bash yayinla.sh` çalıştırın. https://floryapen.com/#yorumlar ve https://floryapen.com/yorum-yonetim üzerinden kontrol edin.

Yönetici: /yorum-yonetim ekranına erişim kodu girilir. Yetkilendirme sunucuda doğrulanır, onay bekleyen yorumlar yalnız yönetim API'sinden okunur. Olumlu/olumsuz yorumlara aynı içerik kuralları uygulanmalıdır. Gerçek kullanıcıların kişisel bilgileri gereksiz yere yayınlanmamalıdır. İşletme, gizlilik açıklamasını ve yorumların saklama süresini uygulamaya almadan önce gözden geçirmelidir. Gerekiyorsa KVKK talepleri kapsamında D1 üzerinden yetkili yönetici tarafından silme yapılabilir.

Yerel API testi: `node --test reviews.test.mjs` (Node 24 ve yerel SQLite kullanılır; Cloudflare üretim hesabına bağlanmaz).
