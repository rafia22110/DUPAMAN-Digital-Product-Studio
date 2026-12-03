-- DUPAMAN production schema. Run once with: psql "$DATABASE_URL" -f db/schema.sql
BEGIN;

CREATE TABLE IF NOT EXISTS users (
  email text PRIMARY KEY CHECK (email = lower(email)),
  created_at timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz
);

CREATE TABLE IF NOT EXISTS magic_links (
  id uuid PRIMARY KEY,
  email text NOT NULL,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS magic_links_email_created_idx
  ON magic_links (email, created_at DESC);

CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY,
  user_email text NOT NULL REFERENCES users(email) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions (user_email);
CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON sessions (expires_at);

CREATE TABLE IF NOT EXISTS enquiries (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  company text,
  interest text NOT NULL,
  budget text,
  timeline text,
  message text NOT NULL,
  consent boolean NOT NULL DEFAULT false,
  notification_status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS enquiries_created_idx ON enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS enquiries_email_idx ON enquiries (email);

CREATE TABLE IF NOT EXISTS rate_limits (
  key text NOT NULL,
  window_start timestamptz NOT NULL,
  count integer NOT NULL DEFAULT 1,
  PRIMARY KEY (key, window_start)
);

CREATE TABLE IF NOT EXISTS work_orders (
  id uuid PRIMARY KEY,
  reference text NOT NULL UNIQUE,
  contact_name text NOT NULL,
  contact_email text NOT NULL,
  company text,
  user_email text REFERENCES users(email) ON DELETE SET NULL,
  project_type text NOT NULL,
  budget text NOT NULL,
  timeline text NOT NULL,
  scope text NOT NULL,
  goals text NOT NULL,
  consent boolean NOT NULL DEFAULT false,
  estimate_min integer NOT NULL,
  estimate_max integer NOT NULL,
  currency text NOT NULL DEFAULT 'USD',
  status text NOT NULL DEFAULT 'received',
  notification_status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS work_orders_email_created_idx
  ON work_orders (contact_email, created_at DESC);
CREATE INDEX IF NOT EXISTS work_orders_user_created_idx
  ON work_orders (user_email, created_at DESC);

CREATE TABLE IF NOT EXISTS download_events (
  id uuid PRIMARY KEY,
  user_email text NOT NULL REFERENCES users(email) ON DELETE CASCADE,
  resource_slug text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS download_events_user_idx
  ON download_events (user_email, created_at DESC);

COMMIT;
