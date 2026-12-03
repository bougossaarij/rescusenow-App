import 'package:flutter_test/flutter_test.dart';
import 'package:protobuf/well_known_types/google/protobuf/timestamp.pb.dart';
import 'package:rescuenow_citizen/core/constants/emergency_status.dart'
    as app_status;
import 'package:rescuenow_citizen/features/emergency/data/emergency_repository.dart';
import 'package:rescuenow_citizen/features/emergency/data/grpc_emergency_mapper.dart';
import 'package:rescuenow_citizen/features/emergency/models/emergency_type.dart'
    as app;
import 'package:rescuenow_citizen/generated/rescuenow/emergency/v1/emergency.pbgrpc.dart'
    as api;

void main() {
  test('maps backend emergency types, status, and timestamp', () {
    final reportedAt = DateTime.utc(2026, 12, 3, 1, 2, 3, 456);
    final emergency = api.Emergency()
      ..id = 'emergency-id'
      ..type = api.EmergencyType.EMERGENCY_TYPE_MEDICAL_EMERGENCY
      ..status = api.EmergencyStatus.EMERGENCY_STATUS_ASSIGNED
      ..latitude = 36.8
      ..longitude = 10.1
      ..reportedAt = Timestamp.fromDateTime(reportedAt);

    final request = GrpcEmergencyMapper.toRequest(emergency);

    expect(request.reference, 'emergency-id');
    expect(request.type, app.EmergencyType.medical);
    expect(request.status, app_status.EmergencyStatus.assigned);
    expect(request.createdAt, reportedAt.toLocal());
    expect(request.timeOf(app_status.EmergencyStatus.assigned), isNull);
  });

  test('rejects an unspecified backend status', () {
    final emergency = api.Emergency()
      ..id = 'emergency-id'
      ..type = api.EmergencyType.EMERGENCY_TYPE_ACCIDENT
      ..status = api.EmergencyStatus.EMERGENCY_STATUS_UNSPECIFIED
      ..reportedAt = Timestamp.fromDateTime(DateTime.utc(2026));

    expect(
      () => GrpcEmergencyMapper.toRequest(emergency),
      throwsA(isA<EmergencyException>()),
    );
  });
}
