-- Table des ambulances (schéma propriétaire : ambulance).

CREATE TABLE ambulance.ambulances (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                TEXT NOT NULL,
  plate_number        TEXT NOT NULL UNIQUE,
  crew_name           TEXT NOT NULL DEFAULT '',
  status              TEXT NOT NULL DEFAULT 'OFFLINE',
  latitude            DOUBLE PRECISION,
  longitude           DOUBLE PRECISION,
  location_updated_at TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT ambulances_status_check
    CHECK (status IN ('AVAILABLE', 'BUSY', 'OFFLINE')),
  CONSTRAINT ambulances_latitude_check
    CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
  CONSTRAINT ambulances_longitude_check
    CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180),
  CONSTRAINT ambulances_location_pair_check
    CHECK ((latitude IS NULL) = (longitude IS NULL))
);

-- Accélère la recherche des ambulances disponibles.
CREATE INDEX ambulances_status_idx ON ambulance.ambulances (status);
