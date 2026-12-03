import '../models/emergency_draft.dart';
import '../models/emergency_submission.dart';

class EmergencyException implements Exception {
  const EmergencyException(this.message);

  final String message;

  @override
  String toString() => message;
}

/// App-level contract used by the emergency screens.
abstract class EmergencyRepository {
  Future<EmergencySubmission> submit(EmergencyDraft draft);
}
