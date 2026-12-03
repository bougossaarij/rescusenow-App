import '../../../core/constants/emergency_status.dart';
import '../models/emergency_request.dart';
import '../models/emergency_type.dart';
import 'demo_request_store.dart';
import 'emergency_requests_repository.dart';

/// DEMO ONLY. Returns 3 clearly labeled sample requests plus the reports
/// created during this session. Nothing comes from the backend and nothing
/// is stored in PostgreSQL.
class DemoEmergencyRequestsRepository implements EmergencyRequestsRepository {
  @override
  Future<List<EmergencyRequest>> getMyRequests() async {
    await Future<void>.delayed(const Duration(milliseconds: 400));
    final all = <EmergencyRequest>[
      ...DemoRequestStore.instance.sessionRequests,
      ..._samples(),
    ];
    all.sort((a, b) => b.createdAt.compareTo(a.createdAt));
    return all;
  }

  @override
  Future<EmergencyRequest?> getActiveRequest() async {
    // Only reports created in this session can be "active".
    // Sample requests never are.
    for (final request in DemoRequestStore.instance.sessionRequests) {
      if (!request.isResolved) return request;
    }
    return null;
  }

  @override
  Future<EmergencyRequest?> getRequest(String reference) async {
    final requests = await getMyRequests();
    for (final request in requests) {
      if (request.reference == reference) return request;
    }
    return null;
  }

  List<EmergencyRequest> _samples() {
    final now = DateTime.now();
    DateTime ago(Duration duration) => now.subtract(duration);

    return [
      EmergencyRequest(
        reference: 'SAMPLE-003',
        type: EmergencyType.accident,
        history: [
          StatusChange(
            status: EmergencyStatus.reported,
            at: ago(const Duration(minutes: 25)),
          ),
          StatusChange(
            status: EmergencyStatus.assigned,
            at: ago(const Duration(minutes: 22)),
          ),
          StatusChange(
            status: EmergencyStatus.onTheWay,
            at: ago(const Duration(minutes: 18)),
          ),
        ],
        address: 'Sample address (demo data)',
        description: 'Sample request used to preview an in-progress timeline.',
        isDemo: true,
        isSample: true,
      ),
      EmergencyRequest(
        reference: 'SAMPLE-002',
        type: EmergencyType.medical,
        history: [
          StatusChange(
            status: EmergencyStatus.reported,
            at: ago(const Duration(days: 1, hours: 2)),
          ),
          StatusChange(
            status: EmergencyStatus.assigned,
            at: ago(
              const Duration(days: 1, hours: 2) - const Duration(minutes: 3),
            ),
          ),
          StatusChange(
            status: EmergencyStatus.onTheWay,
            at: ago(
              const Duration(days: 1, hours: 2) - const Duration(minutes: 6),
            ),
          ),
          StatusChange(
            status: EmergencyStatus.resolved,
            at: ago(const Duration(days: 1, hours: 1)),
          ),
        ],
        address: 'Sample address (demo data)',
        description: 'Sample resolved request.',
        isDemo: true,
        isSample: true,
      ),
      EmergencyRequest(
        reference: 'SAMPLE-001',
        type: EmergencyType.fire,
        history: [
          StatusChange(
            status: EmergencyStatus.reported,
            at: ago(const Duration(days: 3, hours: 5)),
          ),
          StatusChange(
            status: EmergencyStatus.assigned,
            at: ago(
              const Duration(days: 3, hours: 5) - const Duration(minutes: 4),
            ),
          ),
          StatusChange(
            status: EmergencyStatus.onTheWay,
            at: ago(
              const Duration(days: 3, hours: 5) - const Duration(minutes: 8),
            ),
          ),
          StatusChange(
            status: EmergencyStatus.resolved,
            at: ago(const Duration(days: 3, hours: 4)),
          ),
        ],
        address: 'Sample address (demo data)',
        description: 'Sample resolved request.',
        isDemo: true,
        isSample: true,
      ),
    ];
  }
}
