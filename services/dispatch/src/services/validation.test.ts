import { describe, expect, it } from "vitest";
import {
  assertAssignmentTransition,
  type AssignmentStatus,
} from "../domain/assignment";
import {
  FailedPreconditionError,
  InvalidArgumentError,
} from "../domain/error";
import {
  parseAssignmentStatus,
  parseInterventionStatus,
  validateAssignmentListFilters,
  validateNewAssignment,
} from "./validation";

describe("assignment validation", () => {
  it("normalizes UUIDs and accepts the status enum values from dispatch.proto", () => {
    const assignment = validateNewAssignment({
      emergencyId: "  10000000-0000-4000-8000-000000000001 ",
      ambulanceId: "20000000-0000-4000-8000-000000000001",
    });

    expect(assignment.emergencyId).toBe(
      "10000000-0000-4000-8000-000000000001",
    );
    expect(parseAssignmentStatus("ASSIGNMENT_STATUS_PENDING")).toBe("PENDING");
    expect(parseAssignmentStatus("ASSIGNMENT_STATUS_UNSPECIFIED")).toBeNull();
  });

  it("rejects malformed identifiers and unsupported statuses", () => {
    expect(() =>
      validateNewAssignment({ emergencyId: "bad", ambulanceId: "also-bad" }),
    ).toThrow(InvalidArgumentError);
    expect(() => parseAssignmentStatus("ASSIGNMENT_STATUS_UNKNOWN")).toThrow(
      InvalidArgumentError,
    );
  });

  it("allows only forward emergency statuses for intervention updates", () => {
    expect(
      parseInterventionStatus("EMERGENCY_STATUS_ON_THE_WAY"),
    ).toBe("ON_THE_WAY");
    expect(parseInterventionStatus("RESOLVED")).toBe("RESOLVED");
    expect(() => parseInterventionStatus("EMERGENCY_STATUS_UNSPECIFIED")).toThrow(
      InvalidArgumentError,
    );
    expect(() => parseInterventionStatus("ASSIGNED")).toThrow(
      FailedPreconditionError,
    );
  });

  it("treats omitted list filters as absent and validates supplied filters", () => {
    expect(
      validateAssignmentListFilters({
        ambulanceId: "",
        emergencyId: "",
        statusFilter: "ASSIGNMENT_STATUS_UNSPECIFIED",
      }),
    ).toEqual({});

    expect(() =>
      validateAssignmentListFilters({
        ambulanceId: "not-a-uuid",
        emergencyId: "",
        statusFilter: "",
      }),
    ).toThrow(InvalidArgumentError);
  });

  it("allows only pending responses/cancellation and completion after acceptance", () => {
    expect(() =>
      assertAssignmentTransition("PENDING", "ACCEPTED"),
    ).not.toThrow();
    expect(() =>
      assertAssignmentTransition("ACCEPTED", "COMPLETED"),
    ).not.toThrow();
    expect(() =>
      assertAssignmentTransition("REJECTED", "ACCEPTED" as AssignmentStatus),
    ).toThrow(FailedPreconditionError);
  });
});
