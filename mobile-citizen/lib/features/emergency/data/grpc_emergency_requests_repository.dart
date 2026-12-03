import 'package:grpc/grpc.dart';
import 'package:rescuenow_citizen/generated/rescuenow/emergency/v1/emergency.pbgrpc.dart'
    as api;

import '../../../core/network/grpc_clients.dart';
import '../../../core/network/grpc_config.dart';
import '../../../core/network/grpc_error_message.dart';
import '../../../core/services/session_service.dart';
import '../models/emergency_request.dart';
import 'emergency_repository.dart';
import 'emergency_requests_repository.dart';
import 'grpc_emergency_mapper.dart';

class GrpcEmergencyRequestsRepository implements EmergencyRequestsRepository {
  GrpcEmergencyRequestsRepository({api.EmergencyServiceClient? client})
    : _client = client ?? GrpcClients.emergency;

  final api.EmergencyServiceClient _client;

  @override
  Future<List<EmergencyRequest>> getMyRequests() async {
    try {
      final response = await _client.listEmergencies(
        api.ListEmergenciesRequest(),
        options: _callOptions,
      );
      final requests =
          response.emergencies.map(GrpcEmergencyMapper.toRequest).toList()
            ..sort((left, right) => right.createdAt.compareTo(left.createdAt));
      return requests;
    } on GrpcError catch (error) {
      throw EmergencyException(_messageFor(error));
    }
  }

  @override
  Future<EmergencyRequest?> getActiveRequest() async {
    final requests = await getMyRequests();
    for (final request in requests) {
      if (!request.isResolved) return request;
    }
    return null;
  }

  @override
  Future<EmergencyRequest?> getRequest(String reference) async {
    try {
      final response = await _client.getEmergency(
        api.GetEmergencyRequest()..id = reference,
        options: _callOptions,
      );
      if (!response.hasEmergency()) {
        throw const EmergencyException(
          'EmergencyService returned no report for this ID.',
        );
      }
      return GrpcEmergencyMapper.toRequest(response.emergency);
    } on GrpcError catch (error) {
      throw EmergencyException(_messageFor(error));
    }
  }

  CallOptions get _callOptions {
    final token = SessionService.instance.accessToken;
    if (token == null || token.isEmpty) {
      throw const EmergencyException(
        'Please sign in again to view your emergency requests.',
      );
    }
    return CallOptions(
      timeout: GrpcConfig.callTimeout,
      metadata: {'authorization': 'Bearer $token'},
    );
  }

  String _messageFor(GrpcError error) {
    return grpcErrorMessage(
      error,
      unavailableMessage:
          'Cannot reach EmergencyService at '
          '${GrpcConfig.host}:${GrpcConfig.emergencyPort}. '
          'Check the emulator and backend.',
      fallbackMessage: 'Unable to load your emergency request.',
    );
  }
}
