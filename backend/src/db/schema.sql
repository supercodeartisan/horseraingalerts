-- Horse Racing Alert System MVP – SQLite schema

-- Users (basic signup/login)
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  telegram_chat_id TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Horses (centralised; normalised by name)
CREATE TABLE IF NOT EXISTS horses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

-- User tracks many horses; same horse can be tracked by many users
CREATE TABLE IF NOT EXISTS user_horses (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  horse_id INTEGER NOT NULL REFERENCES horses(id) ON DELETE CASCADE,
  created_at TEXT DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, horse_id)
);

-- Races (UK only; flat + jumps)
CREATE TABLE IF NOT EXISTS races (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  external_id TEXT UNIQUE NOT NULL,
  name TEXT,
  venue TEXT,
  race_date TEXT,
  race_type TEXT,
  raw_snapshot TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Runners per race; status progression: entered -> declared -> odds_available
CREATE TABLE IF NOT EXISTS race_horses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  race_id INTEGER NOT NULL REFERENCES races(id) ON DELETE CASCADE,
  horse_id INTEGER NOT NULL REFERENCES horses(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('entered', 'declared', 'odds_available')),
  odds_value TEXT,
  updated_at TEXT DEFAULT (datetime('now')),
  UNIQUE (race_id, horse_id)
);

-- Dedup: one alert per (user, horse, race, alert_type). Never duplicate.
CREATE TABLE IF NOT EXISTS alerts_sent (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  horse_id INTEGER NOT NULL REFERENCES horses(id) ON DELETE CASCADE,
  race_id INTEGER NOT NULL REFERENCES races(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL CHECK (alert_type IN ('entered', 'declared', 'odds_available')),
  sent_at TEXT DEFAULT (datetime('now')),
  UNIQUE (user_id, horse_id, race_id, alert_type)
);

CREATE INDEX IF NOT EXISTS idx_user_horses_user ON user_horses(user_id);
CREATE INDEX IF NOT EXISTS idx_user_horses_horse ON user_horses(horse_id);
CREATE INDEX IF NOT EXISTS idx_race_horses_race ON race_horses(race_id);
CREATE INDEX IF NOT EXISTS idx_race_horses_horse ON race_horses(horse_id);
CREATE INDEX IF NOT EXISTS idx_alerts_sent_lookup ON alerts_sent(user_id, horse_id, race_id, alert_type);
