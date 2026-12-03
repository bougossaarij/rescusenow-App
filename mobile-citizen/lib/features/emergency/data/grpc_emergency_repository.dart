import 'package:grpc/grpc.dart';
import 'package:rescuenow_citizen/generated/rescuenow/emergency/v1/emergency.pbgrpc.dart'
    as api;

import '../../../core/network/grpc_clients.dart';
import '../../../core/network/grpc_config.dart';
import '../../../core/network/grpc_error_message.dart';
import '../../../core/services/session_service.dart';
import '../models/emergency_draft.dart';
import '../models/emergency_submission.dart';
import 'emergency_repository.dart';
import 'grpc_emergency_mapper.dart';

class GrpcEmergencyRepository implements EmergencyRepository {
  GrpcEmergencyRepository({api.EmergencyServiceClient? client})
    : _client = client ?? GrpcClients.emergency;

  final api.EmergencyServiceClient _client;

  @override
  Future<EmergencySubmission> submit(EmergencyDraft draft) async {
    final user = SessionService.instance.user;
    final token = SessionService.instance.accessToken;
    if (user == null || token == null || token.isEmpty) {
      throw const EmergencyException(
        'Please sign in again before sending an emergency report.',
      );
    }

    try {
      final response = await _client.createEmergency(
        api.CreateEmergencyRequest()
          ..citizenId = user.id
          ..type = GrpcEmergencyMapper.toProtoType(draft.type)
          ..description = draft.description
          ..latitude = draft.latitude
          ..longitude = draft.longitude,
        options: CallOptions(
          timeout: GrpcConfig.callTimeout,
          metadata: {'authorization': 'Bearer $token'},
        ),
      );
      if (!response.hasEmergency() || response.emergency.id.isEmpty) {
        throw const EmergencyException(
          'EmergencyService returned an incomplete report.',
        );
      }

      return EmergencySubmission(
        reference: response.emergency.id,
        draft: draft,
        submittedAt: GrpcEmergencyMapper.reportedAt(response.emergency),
        isDemo: false,
      );
    } on GrpcError catch (error) {
      throw EmergencyException(
        grpcErrorMessage(
          error,
          unavailableMessage:
              'Cannot reach EmergencyService at '
              '${GrpcConfig.host}:${GrpcConfig.emergencyPort}. '
              'Check the emulator and backend.',
          fallbackMessage: 'Emergency report failed.',
        ),
      );
    }
  }
}
