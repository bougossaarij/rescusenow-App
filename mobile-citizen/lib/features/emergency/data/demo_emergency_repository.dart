import '../models/emergency_draft.dart';
import '../models/emergency_request.dart';
import '../models/emergency_submission.dart';
import 'demo_request_store.dart';
import 'emergency_repository.dart';

/// DEMO ONLY. Nothing is sent to the backend and nothing is stored
/// (no PostgreSQL, no local storage). It only simulates a short delay,
/// builds a local reference and keeps the report in memory for this
/// session so tracking and history can display it.
class DemoEmergencyRepository implements EmergencyRepository {
  static int _counter = 0;

  @override
  Future<EmergencySubmission> submit(EmergencyDraft draft) async {
    await Future<void>.delayed(const Duration(milliseconds: 1500));
    _counter++;
    final submission = EmergencySubmission(
      reference: 'DEMO-${_counter.toString().padLeft(4, '0')}',
      draft: draft,
      submittedAt: DateTime.now(),
      isDemo: true,
    );
    DemoRequestStore.instance.add(EmergencyRequest.fromSubmission(submission));
    return submission;
  }
}
