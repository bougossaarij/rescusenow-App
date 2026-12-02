ALTER TABLE dispatch.assignments
  ADD COLUMN coordination_state TEXT NOT NULL DEFAULT 'CONSISTENT',
  ADD COLUMN coordination_error TEXT,
  ADD CONSTRAINT assignments_coordination_state_check
    CHECK (
      coordination_state IN (
        'CONSISTENT',
        'IN_PROGRESS',
        'RECONCILIATION_REQUIRED'
      )
    );

CREATE TABLE dispatch.assignment_sagas (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL
    REFERENCES dispatch.assignments (id) ON DELETE CASCADE,
  operation     TEXT NOT NULL
    CHECK (
      operation IN (
        'RESPOND_ACCEPT',
        'RESPOND_REJECT',
        'CANCEL',
        'UPDATE_INTERVENTION',
        'CHANGE_AMBULANCE'
      )
    ),
  state         TEXT NOT NULL DEFAULT 'IN_PROGRESS'
    CHECK (
      state IN (
        'IN_PROGRESS',
        'COMPLETED',
        'FAILED',
        'RECONCILIATION_REQUIRED'
      )
    ),
  request_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  last_error   TEXT,
  started_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT assignment_sagas_completion_check
    CHECK (
      (state = 'IN_PROGRESS' AND completed_at IS NULL)
      OR
      (state <> 'IN_PROGRESS' AND completed_at IS NOT NULL)
    )
);

CREATE UNIQUE INDEX assignment_sagas_one_unresolved_per_assignment_idx
  ON dispatch.assignment_sagas (assignment_id)
  WHERE state IN ('IN_PROGRESS', 'RECONCILIATION_REQUIRED');

CREATE INDEX assignment_sagas_assignment_started_at_idx
  ON dispatch.assignment_sagas (assignment_id, started_at DESC);

CREATE TABLE dispatch.assignment_saga_steps (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  saga_id        UUID NOT NULL
    REFERENCES dispatch.assignment_sagas (id) ON DELETE CASCADE,
  sequence_no    INTEGER NOT NULL CHECK (sequence_no > 0),
  step_name      TEXT NOT NULL,
  step_type      TEXT NOT NULL
    CHECK (step_type IN ('VERIFY', 'FORWARD', 'COMPENSATION')),
  service        TEXT NOT NULL
    CHECK (service IN ('DISPATCH', 'EMERGENCY', 'AMBULANCE')),
  attempt_number INTEGER NOT NULL DEFAULT 1 CHECK (attempt_number > 0),
  state          TEXT NOT NULL DEFAULT 'IN_PROGRESS'
    CHECK (state IN ('IN_PROGRESS', 'SUCCEEDED', 'FAILED', 'SKIPPED')),
  request_data   JSONB NOT NULL DEFAULT '{}'::jsonb,
  result_data    JSONB,
  error_code     TEXT,
  error_message  TEXT,
  started_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at   TIMESTAMPTZ,
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT assignment_saga_steps_completion_check
    CHECK (
      (state = 'IN_PROGRESS' AND completed_at IS NULL)
      OR
      (state <> 'IN_PROGRESS' AND completed_at IS NOT NULL)
    ),
  CONSTRAINT assignment_saga_steps_attempt_key
    UNIQUE (saga_id, step_name, step_type, attempt_number)
);

CREATE INDEX assignment_saga_steps_saga_sequence_idx
  ON dispatch.assignment_saga_steps (saga_id, sequence_no, attempt_number);
