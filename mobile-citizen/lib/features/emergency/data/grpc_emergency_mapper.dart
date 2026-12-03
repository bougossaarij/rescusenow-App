import 'package:rescuenow_citizen/generated/rescuenow/emergency/v1/emergency.pbgrpc.dart'
    as api;

import '../../../core/constants/emergency_status.dart' as app_status;
import '../models/emergency_request.dart';
import '../models/emergency_type.dart' as app_type;
import 'emergency_repository.dart';

class GrpcEmergencyMapper {
  GrpcEmergencyMapper._();

  static api.EmergencyType toProtoType(app_type.EmergencyType type) {
    return switch (type) {
      app_type.EmergencyType.medical =>
        api.EmergencyType.EMERGENCY_TYPE_MEDICAL_EMERGENCY,
      app_type.EmergencyType.accident =>
        api.EmergencyType.EMERGENCY_TYPE_ACCIDENT,
      app_type.EmergencyType.fire => api.EmergencyType.EMERGENCY_TYPE_FIRE,
      app_type.EmergencyType.other => api.EmergencyType.EMERGENCY_TYPE_OTHER,
    };
  }

  static app_type.EmergencyType fromProtoType(api.EmergencyType type) {
    return switch (type) {
      api.EmergencyType.EMERGENCY_TYPE_MEDICAL_EMERGENCY =>
        app_type.EmergencyType.medical,
      api.EmergencyType.EMERGENCY_TYPE_ACCIDENT =>
        app_type.EmergencyType.accident,
      api.EmergencyType.EMERGENCY_TYPE_FIRE => app_type.EmergencyType.fire,
      api.EmergencyType.EMERGENCY_TYPE_OTHER => app_type.EmergencyType.other,
      _ => throw const EmergencyException(
        'EmergencyService returned an unknown emergency type.',
      ),
    };
  }

  static app_status.EmergencyStatus fromProtoStatus(api.EmergencyStatus status) {
    return switch (status) {
      api.EmergencyStatus.EMERGENCY_STATUS_REPORTED =>
        app_status.EmergencyStatus.reported,
      api.EmergencyStatus.EMERGENCY_STATUS_ASSIGNED =>
        app_status.EmergencyStatus.assigned,
      api.EmergencyStatus.EMERGENCY_STATUS_ON_THE_WAY =>
        app_status.EmergencyStatus.onTheWay,
      api.EmergencyStatus.EMERGENCY_STATUS_RESOLVED =>
        app_status.EmergencyStatus.resolved,
      _ => throw const EmergencyException(
        'EmergencyService returned an unknown emergency status.',
      ),
    };
  }

  static DateTime reportedAt(api.Emergency emergency) {
    if (!emergency.hasReportedAt()) {
      throw const EmergencyException(
        'EmergencyService response is missing reported_at.',
      );
    }

    final timestamp = emergency.reportedAt;
    final milliseconds =
        timestamp.seconds.toInt() * Duration.millisecondsPerSecond +
        timestamp.nanos ~/ 1000000;
    return DateTime.fromMillisecondsSinceEpoch(
      milliseconds,
      isUtc: true,
    ).toLocal();
  }

  static EmergencyRequest toRequest(api.Emergency emergency) {
    final createdAt = reportedAt(emergency);
    final currentStatus = fromProtoStatus(emergency.status);
    return EmergencyRequest(
      reference: emergency.id,
      type: fromProtoType(emergency.type),
      history: [
        StatusChange(status: app_status.EmergencyStatus.reported, at: createdAt),
      ],
      currentStatus: currentStatus,
      latitude: emergency.latitude,
      longitude: emergency.longitude,
      description: emergency.description,
    );
  }
}
