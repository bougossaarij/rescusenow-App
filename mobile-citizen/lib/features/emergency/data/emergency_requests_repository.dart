import '../models/emergency_request.dart';

/// App-level contract used by tracking, history and the home status card.
abstract class EmergencyRequestsRepository {
  /// All of the citizen's requests, newest first.
  Future<List<EmergencyRequest>> getMyRequests();

  /// The citizen's current unresolved request, or null if there is none.
  Future<EmergencyRequest?> getActiveRequest();

  /// Looks up a request by its backend ID.
  Future<EmergencyRequest?> getRequest(String reference);
}
