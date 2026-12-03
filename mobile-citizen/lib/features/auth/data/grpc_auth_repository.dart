import 'package:grpc/grpc.dart';
import 'package:rescuenow_citizen/generated/rescuenow/auth/v1/auth.pbgrpc.dart';
import 'package:rescuenow_citizen/generated/rescuenow/common/v1/common.pbenum.dart'
    as common;

import '../../../core/network/grpc_config.dart';
import '../../../core/network/grpc_clients.dart';
import '../../../core/network/grpc_error_message.dart';
import '../models/citizen_user.dart';
import 'auth_repository.dart';

class GrpcAuthRepository implements AuthRepository {
  GrpcAuthRepository({AuthServiceClient? client})
    : _client = client ?? GrpcClients.auth;

  final AuthServiceClient _client;

  @override
  Future<AuthSession> login({
    required String email,
    required String password,
  }) async {
    try {
      final response = await _client.login(
        LoginRequest()
          ..email = email
          ..password = password,
        options: CallOptions(timeout: GrpcConfig.callTimeout),
      );
      return _sessionFrom(response.user, response.accessToken);
    } on GrpcError catch (error) {
      throw AuthException(_messageFor(error));
    }
  }

  @override
  Future<AuthSession> register({
    required String fullName,
    required String email,
    required String password,
  }) async {
    try {
      final response = await _client.register(
        RegisterRequest()
          ..fullName = fullName
          ..email = email
          ..password = password,
        options: CallOptions(timeout: GrpcConfig.callTimeout),
      );
      return _sessionFrom(response.user, response.accessToken);
    } on GrpcError catch (error) {
      throw AuthException(_messageFor(error));
    }
  }

  AuthSession _sessionFrom(User user, String accessToken) {
    final token = accessToken.trim();
    if (token.isEmpty || user.id.isEmpty) {
      throw const AuthException(
        'AuthService returned an incomplete authentication response.',
      );
    }
    if (user.role != common.UserRole.USER_ROLE_CITIZEN) {
      throw const AuthException(
        'This application is available to citizen accounts only.',
      );
    }

    return AuthSession(
      user: CitizenUser(
        id: user.id,
        fullName: user.fullName,
        email: user.email,
      ),
      accessToken: token,
    );
  }

  String _messageFor(GrpcError error) {
    return grpcErrorMessage(
      error,
      unavailableMessage:
          'Cannot reach AuthService at ${GrpcConfig.host}:${GrpcConfig.authPort}. '
          'Check the emulator and backend.',
      fallbackMessage:
          'Authentication failed '
          '(${StatusCode.name(error.code) ?? error.code}).',
    );
  }
}
