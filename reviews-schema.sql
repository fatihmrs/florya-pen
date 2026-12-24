CREATE TABLE IF NOT EXISTS reviews (
 id TEXT PRIMARY KEY, display_name TEXT NOT NULL CHECK(length(display_name) BETWEEN 2 AND 60),
 rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5), comment TEXT NOT NULL CHECK(length(comment) BETWEEN 5 AND 1000),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')), created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS reviews_status_created ON reviews(status,created_at DESC,id DESC);
CREATE TABLE IF NOT EXISTS review_rate(key TEXT PRIMARY KEY,hour INTEGER NOT NULL,count INTEGER NOT NULL);
