CREATE TABLE dispatch.assignments (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  emergency_id        UUID NOT NULL,
  ambulance_id        UUID NOT NULL,
  status              TEXT NOT NULL DEFAULT 'PENDING',
  assigned_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  responded_at        TIMESTAMPTZ,
  rejection_reason    TEXT,
  cancellation_reason TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT assignments_status_check
    CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'COMPLETED')),
  CONSTRAINT assignments_response_timestamp_check
    CHECK (
      (status IN ('PENDING', 'CANCELLED') AND responded_at IS NULL)
      OR
      (status IN ('ACCEPTED', 'REJECTED', 'COMPLETED') AND responded_at IS NOT NULL)
    ),
  CONSTRAINT assignments_rejection_reason_check
    CHECK (rejection_reason IS NULL OR status = 'REJECTED'),
  CONSTRAINT assignments_cancellation_reason_check
    CHECK (cancellation_reason IS NULL OR status = 'CANCELLED')
);

CREATE UNIQUE INDEX assignments_one_active_per_emergency_idx
  ON dispatch.assignments (emergency_id)
  WHERE status IN ('PENDING', 'ACCEPTED');

CREATE UNIQUE INDEX assignments_one_active_per_ambulance_idx
  ON dispatch.assignments (ambulance_id)
  WHERE status IN ('PENDING', 'ACCEPTED');

CREATE INDEX assignments_ambulance_assigned_at_idx
  ON dispatch.assignments (ambulance_id, assigned_at DESC);

CREATE INDEX assignments_emergency_assigned_at_idx
  ON dispatch.assignments (emergency_id, assigned_at DESC);

CREATE INDEX assignments_status_assigned_at_idx
  ON dispatch.assignments (status, assigned_at DESC);
