import 'dart:async';

import 'package:grpc/grpc.dart';

import '../gen/rescuenow/ambulance/v1/ambulance.pb.dart' as ambulance_pb;
import '../gen/rescuenow/ambulance/v1/ambulance.pbgrpc.dart'
    as ambulance_grpc;
import '../gen/rescuenow/auth/v1/auth.pb.dart' as auth_pb;
import '../gen/rescuenow/auth/v1/auth.pbgrpc.dart' as auth_grpc;
import '../gen/rescuenow/common/v1/common.pb.dart' as common_pb;
import '../gen/rescuenow/dispatch/v1/dispatch.pb.dart' as dispatch_pb;
import '../gen/rescuenow/dispatch/v1/dispatch.pbgrpc.dart' as dispatch_grpc;
import '../gen/rescuenow/emergency/v1/emergency.pb.dart' as emergency_pb;
import '../gen/rescuenow/emergency/v1/emergency.pbgrpc.dart'
    as emergency_grpc;

class LoginResult {
  const LoginResult({required this.user, required this.accessToken});

  final auth_pb.User user;
  final String accessToken;
}

abstract interface class RescueNowGateway {
  Future<LoginResult> login(String email, String password);
  Future<auth_pb.AmbulanceRegistrationRequest> requestAmbulanceRegistration(
    String fullName,
    String email,
    String password,
  );
  Future<auth_pb.User> getProfile(String accessToken, String userId);
  Future<ambulance_pb.Ambulance> getAmbulance(
    String accessToken,
    String ambulanceId,
  );
  Future<List<dispatch_pb.Assignment>> listAssignments(
    String accessToken,
    String ambulanceId,
  );
  Future<emergency_pb.Emergency> getEmergency(
    String accessToken,
    String emergencyId,
  );
  Future<ambulance_pb.Ambulance> updateAvailability(
    String accessToken,
    String ambulanceId,
    common_pb.AmbulanceStatus status,
  );
  Future<ambulance_pb.Ambulance> updateLocation(
    String accessToken,
    String ambulanceId,
    double latitude,
    double longitude,
  );
  Future<dispatch_pb.Assignment> respondToAssignment(
    String accessToken,
    String assignmentId,
    bool accepted,
  );
  Future<dispatch_pb.Assignment> updateInterventionStatus(
    String accessToken,
    String assignmentId,
    common_pb.EmergencyStatus status,
  );
  Stream<dispatch_pb.SubscribeToAssignmentsResponse> subscribeToAssignments(
    String accessToken,
    String ambulanceId,
  );
  Future<void> logout(String accessToken, String userId);
  Future<void> close();
}

class GrpcRescueNowGateway implements RescueNowGateway {
  GrpcRescueNowGateway({
    String? host,
    int authPort = const int.fromEnvironment(
      'RESCUENOW_AUTH_PORT',
      defaultValue: 50054,
    ),
    int ambulancePort = const int.fromEnvironment(
      'RESCUENOW_AMBULANCE_PORT',
      defaultValue: 50052,
    ),
    int dispatchPort = const int.fromEnvironment(
      'RESCUENOW_DISPATCH_PORT',
      defaultValue: 50053,
    ),
    int emergencyPort = const int.fromEnvironment(
      'RESCUENOW_EMERGENCY_PORT',
      defaultValue: 50051,
    ),
  }) : _host = host ??
            const String.fromEnvironment(
              'RESCUENOW_HOST',
              defaultValue: '10.0.2.2',
            ) {
    _authChannel = _channel(authPort);
    _ambulanceChannel = _channel(ambulancePort);
    _dispatchChannel = _channel(dispatchPort);
    _emergencyChannel = _channel(emergencyPort);
    _auth = auth_grpc.AuthServiceClient(_authChannel);
    _ambulance = ambulance_grpc.AmbulanceServiceClient(_ambulanceChannel);
    _dispatch = dispatch_grpc.DispatchServiceClient(_dispatchChannel);
    _emergency = emergency_grpc.EmergencyServiceClient(_emergencyChannel);
  }

  final String _host;
  late final ClientChannel _authChannel;
  late final ClientChannel _ambulanceChannel;
  late final ClientChannel _dispatchChannel;
  late final ClientChannel _emergencyChannel;
  late final auth_grpc.AuthServiceClient _auth;
  late final ambulance_grpc.AmbulanceServiceClient _ambulance;
  late final dispatch_grpc.DispatchServiceClient _dispatch;
  late final emergency_grpc.EmergencyServiceClient _emergency;

  ClientChannel _channel(int port) => ClientChannel(
        _host,
        port: port,
        options: const ChannelOptions(
          credentials: ChannelCredentials.insecure(),
        ),
      );

  CallOptions _authorized(String token) =>
      CallOptions(metadata: {'authorization': 'Bearer $token'});

  @override
  Future<LoginResult> login(String email, String password) async {
    final response = await _auth.login(
      auth_pb.LoginRequest()
        ..email = email
        ..password = password,
    );
    return LoginResult(
      user: response.user,
      accessToken: response.accessToken,
    );
  }

  @override
  Future<auth_pb.AmbulanceRegistrationRequest> requestAmbulanceRegistration(
    String fullName,
    String email,
    String password,
  ) async {
    final response = await _auth.requestAmbulanceRegistration(
      auth_pb.RequestAmbulanceRegistrationRequest()
        ..fullName = fullName
        ..email = email
        ..password = password,
    );
    if (!response.hasRequest()) {
      throw StateError('Le service Auth n’a pas confirmé la demande.');
    }
    return response.request;
  }

  @override
  Future<auth_pb.User> getProfile(String accessToken, String userId) async {
    final response = await _auth.getProfile(
      auth_pb.GetProfileRequest()..userId = userId,
      options: _authorized(accessToken),
    );
    return response.user;
  }

  @override
  Future<ambulance_pb.Ambulance> getAmbulance(
    String accessToken,
    String ambulanceId,
  ) async {
    final response = await _ambulance.getAmbulanceById(
      ambulance_pb.GetAmbulanceByIdRequest()..id = ambulanceId,
      options: _authorized(accessToken),
    );
    return response.ambulance;
  }

  @override
  Future<List<dispatch_pb.Assignment>> listAssignments(
    String accessToken,
    String ambulanceId,
  ) async {
    final response = await _dispatch.listAssignments(
      dispatch_pb.ListAssignmentsRequest()..ambulanceId = ambulanceId,
      options: _authorized(accessToken),
    );
    return response.assignments;
  }

  @override
  Future<emergency_pb.Emergency> getEmergency(
    String accessToken,
    String emergencyId,
  ) async {
    final response = await _emergency.getEmergency(
      emergency_pb.GetEmergencyRequest()..id = emergencyId,
      options: _authorized(accessToken),
    );
    return response.emergency;
  }

  @override
  Future<ambulance_pb.Ambulance> updateAvailability(
    String accessToken,
    String ambulanceId,
    common_pb.AmbulanceStatus status,
  ) async {
    final response = await _ambulance.updateAmbulanceStatus(
      ambulance_pb.UpdateAmbulanceStatusRequest()
        ..id = ambulanceId
        ..newStatus = status,
      options: _authorized(accessToken),
    );
    return response.ambulance;
  }

  @override
  Future<ambulance_pb.Ambulance> updateLocation(
    String accessToken,
    String ambulanceId,
    double latitude,
    double longitude,
  ) async {
    final location = common_pb.Location()
      ..latitude = latitude
      ..longitude = longitude;
    final response = await _ambulance.updateAmbulanceLocation(
      ambulance_pb.UpdateAmbulanceLocationRequest()
        ..id = ambulanceId
        ..latitude = latitude
        ..longitude = longitude
        ..location = location,
      options: _authorized(accessToken),
    );
    return response.ambulance;
  }

  @override
  Future<dispatch_pb.Assignment> respondToAssignment(
    String accessToken,
    String assignmentId,
    bool accepted,
  ) async {
    final response = await _dispatch.respondToAssignment(
      dispatch_pb.RespondToAssignmentRequest()
        ..assignmentId = assignmentId
        ..accepted = accepted,
      options: _authorized(accessToken),
    );
    return response.assignment;
  }

  @override
  Future<dispatch_pb.Assignment> updateInterventionStatus(
    String accessToken,
    String assignmentId,
    common_pb.EmergencyStatus status,
  ) async {
    final response = await _dispatch.updateInterventionStatus(
      dispatch_pb.UpdateInterventionStatusRequest()
        ..assignmentId = assignmentId
        ..newStatus = status,
      options: _authorized(accessToken),
    );
    return response.assignment;
  }

  @override
  Stream<dispatch_pb.SubscribeToAssignmentsResponse> subscribeToAssignments(
    String accessToken,
    String ambulanceId,
  ) =>
      _dispatch.subscribeToAssignments(
        dispatch_pb.SubscribeToAssignmentsRequest()..ambulanceId = ambulanceId,
        options: _authorized(accessToken),
      );

  @override
  Future<void> logout(String accessToken, String userId) async {
    await _auth.logout(
      auth_pb.LogoutRequest()..userId = userId,
      options: _authorized(accessToken),
    );
  }

  @override
  Future<void> close() async {
    await Future.wait([
      _authChannel.shutdown(),
      _ambulanceChannel.shutdown(),
      _dispatchChannel.shutdown(),
      _emergencyChannel.shutdown(),
    ]);
  }
}
