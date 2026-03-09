CREATE DATABASE qr_access_control;

-- Connect to qr_access_control database before running the statements below.

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  first_name VARCHAR(80) NOT NULL,
  last_name VARCHAR(80) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  role VARCHAR(120),
  photo_url TEXT,
  card_id VARCHAR(40) NOT NULL UNIQUE,
  notification_frequency VARCHAR(20) NOT NULL DEFAULT 'daily'
    CHECK (notification_frequency IN ('daily', 'weekly', 'monthly')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_qr_codes (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  qr_token UUID NOT NULL UNIQUE,
  qr_payload TEXT NOT NULL,
  qr_image TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS access_logs (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_type VARCHAR(10) NOT NULL CHECK (event_type IN ('entry', 'exit')),
  gate_name VARCHAR(80) NOT NULL DEFAULT 'Main Gate',
  scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_access_logs_user_scanned_at
  ON access_logs(user_id, scanned_at DESC);
