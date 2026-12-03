CREATE SCHEMA IF NOT EXISTS auth;

CREATE TABLE IF NOT EXISTS auth.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL CHECK (length(btrim(name)) > 0),
  email VARCHAR(254) NOT NULL UNIQUE
    CHECK (email = lower(btrim(email))),
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'CITIZEN'
    CHECK (role IN ('CITIZEN', 'DISPATCH', 'AMBULANCE', 'ADMIN')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION auth.set_user_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS users_set_updated_at ON auth.users;
CREATE TRIGGER users_set_updated_at
BEFORE UPDATE ON auth.users
FOR EACH ROW
EXECUTE FUNCTION auth.set_user_updated_at();

CREATE TABLE IF NOT EXISTS auth.ambulance_registration_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL CHECK (length(btrim(name)) > 0),
  email VARCHAR(254) NOT NULL CHECK (email = lower(btrim(email))),
  password_hash TEXT,
  status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES auth.users(id),
  user_id UUID UNIQUE REFERENCES auth.users(id),
  CONSTRAINT ambulance_registration_request_review_state_check CHECK (
    (status = 'PENDING' AND password_hash IS NOT NULL AND reviewed_at IS NULL
      AND reviewed_by IS NULL AND user_id IS NULL)
    OR
    (status = 'APPROVED' AND password_hash IS NULL AND reviewed_at IS NOT NULL
      AND reviewed_by IS NOT NULL AND user_id IS NOT NULL)
    OR
    (status = 'REJECTED' AND password_hash IS NULL AND reviewed_at IS NOT NULL
      AND reviewed_by IS NOT NULL AND user_id IS NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS ambulance_registration_requests_pending_email_key
  ON auth.ambulance_registration_requests (email)
  WHERE status = 'PENDING';

CREATE INDEX IF NOT EXISTS ambulance_registration_requests_pending_created_at_idx
  ON auth.ambulance_registration_requests (created_at)
  WHERE status = 'PENDING';
