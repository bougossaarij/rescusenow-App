import '../../../core/constants/emergency_status.dart';
import 'emergency_submission.dart';
import 'emergency_type.dart';

/// One status change of a request. Only the 4 official statuses are used.
class StatusChange {
  const StatusChange({required this.status, required this.at});

  final EmergencyStatus status;
  final DateTime at;
}

/// A citizen's emergency request, as shown in tracking and history.
class EmergencyRequest {
  EmergencyRequest({
    required this.reference,
    required this.type,
    required this.history,
    this.currentStatus,
    this.latitude,
    this.longitude,
    this.address,
    this.description = '',
    this.isDemo = false,
    this.isSample = false,
  }) : assert(history.isNotEmpty, 'A request needs at least one status');

  /// Builds a request from a demo submission (status REPORTED).
  factory EmergencyRequest.fromSubmission(EmergencySubmission submission) {
    return EmergencyRequest(
      reference: submission.reference,
      type: submission.draft.type,
      history: [
        StatusChange(
          status: EmergencyStatus.reported,
          at: submission.submittedAt,
        ),
      ],
      latitude: submission.draft.latitude,
      longitude: submission.draft.longitude,
      address: submission.draft.address,
      description: submission.draft.description,
      isDemo: submission.isDemo,
    );
  }

  final String reference;
  final EmergencyType type;

  /// Status changes, oldest first. The last one is the current status.
  final List<StatusChange> history;

  /// Latest status returned by the backend when intermediate timestamps are
  /// unavailable. Demo requests derive it from [history].
  final EmergencyStatus? currentStatus;

  final double? latitude;
  final double? longitude;
  final String? address;
  final String description;

  /// True when the data does not come from the backend.
  final bool isDemo;

  /// True for hardcoded sample requests (never treated as "active").
  final bool isSample;

  EmergencyStatus get status => currentStatus ?? history.last.status;

  DateTime get createdAt => history.first.at;

  bool get isResolved => status == EmergencyStatus.resolved;

  /// When the request reached [status], or null if it has not yet.
  DateTime? timeOf(EmergencyStatus status) {
    for (final change in history) {
      if (change.status == status) return change.at;
    }
    return null;
  }

  String? get coordinatesLabel {
    final lat = latitude;
    final lng = longitude;
    if (lat == null || lng == null) return null;
    return '${lat.toStringAsFixed(5)}, ${lng.toStringAsFixed(5)}';
  }
}
