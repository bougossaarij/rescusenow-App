import 'emergency_draft.dart';

/// Result of a submission attempt.
///
/// [isDemo] is true when it came from the demo repository: nothing was
/// sent to the backend and nothing was stored in PostgreSQL.
class EmergencySubmission {
  const EmergencySubmission({
    required this.reference,
    required this.draft,
    required this.submittedAt,
    required this.isDemo,
  });

  final String reference;
  final EmergencyDraft draft;
  final DateTime submittedAt;
  final bool isDemo;
}
