-- Site yorumları. Telefon ve ip_izi yalnız onay beklerken tutulur; karar verilince silinir.
CREATE TABLE IF NOT EXISTS yorumlar (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ad TEXT NOT NULL,
  is_turu TEXT NOT NULL,
  puan INTEGER NOT NULL CHECK (puan BETWEEN 1 AND 5),
  metin TEXT NOT NULL,
  telefon TEXT,
  ip_izi TEXT,
  durum TEXT NOT NULL DEFAULT 'bekliyor' CHECK (durum IN ('bekliyor','yayinda')),
  tarih TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
CREATE INDEX IF NOT EXISTS yorum_durum ON yorumlar (durum, id);

-- Yeni yorum bildirimi alacak telefonlar (tarayıcının verdiği bildirim adresi).
CREATE TABLE IF NOT EXISTS bildirim_telefon (
  adres TEXT PRIMARY KEY,
  tarih TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
