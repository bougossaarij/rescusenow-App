CREATE SCHEMA IF NOT EXISTS emergency;

CREATE TABLE IF NOT EXISTS emergency.emergencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  citizen_id TEXT NOT NULL,
  type TEXT NOT NULL
    CHECK (type IN ('ACCIDENT', 'MEDICAL_EMERGENCY', 'FIRE', 'OTHER')),
  description TEXT NOT NULL DEFAULT '',
  latitude DOUBLE PRECISION NOT NULL
    CHECK (latitude BETWEEN -90 AND 90),
  longitude DOUBLE PRECISION NOT NULL
    CHECK (longitude BETWEEN -180 AND 180),
  status TEXT NOT NULL DEFAULT 'REPORTED'
    CHECK (status IN ('REPORTED', 'ASSIGNED', 'ON_THE_WAY', 'RESOLVED')),
  reported_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ambulance_id TEXT,
  ambulance_plate TEXT,
  ambulance_crew TEXT
);

CREATE INDEX IF NOT EXISTS idx_emergencies_status
  ON emergency.emergencies (status);

CREATE INDEX IF NOT EXISTS idx_emergencies_citizen_id
  ON emergency.emergencies (citizen_id);