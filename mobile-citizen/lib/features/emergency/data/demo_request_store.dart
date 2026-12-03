import '../models/emergency_request.dart';

/// DEMO ONLY. In-memory list of the reports created during this session.
/// Nothing is sent to the backend or stored (no PostgreSQL, no disk).
/// It is emptied when the user signs out or the app is closed.
class DemoRequestStore {
  DemoRequestStore._();

  static final DemoRequestStore instance = DemoRequestStore._();

  final List<EmergencyRequest> _sessionRequests = [];

  /// Newest first.
  List<EmergencyRequest> get sessionRequests =>
      List.unmodifiable(_sessionRequests);

  void add(EmergencyRequest request) => _sessionRequests.insert(0, request);

  void clear() => _sessionRequests.clear();
}
