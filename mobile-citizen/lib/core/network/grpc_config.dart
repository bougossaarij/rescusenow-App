class GrpcConfig {
  GrpcConfig._();

  static const host = String.fromEnvironment(
    'RESCUENOW_GRPC_HOST',
    defaultValue: '10.0.2.2',
  );
  static const authPort = int.fromEnvironment(
    'RESCUENOW_AUTH_GRPC_PORT',
    defaultValue: 50054,
  );
  static const emergencyPort = int.fromEnvironment(
    'RESCUENOW_EMERGENCY_GRPC_PORT',
    defaultValue: 50051,
  );
  static const callTimeout = Duration(seconds: 10);
}
