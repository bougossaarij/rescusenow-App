import 'package:grpc/grpc.dart';
import 'package:rescuenow_citizen/generated/rescuenow/auth/v1/auth.pbgrpc.dart';
import 'package:rescuenow_citizen/generated/rescuenow/emergency/v1/emergency.pbgrpc.dart';

import 'grpc_config.dart';

class GrpcClients {
  GrpcClients._();

  static final AuthServiceClient auth = AuthServiceClient(
    ClientChannel(
      GrpcConfig.host,
      port: GrpcConfig.authPort,
      options: const ChannelOptions(
        credentials: ChannelCredentials.insecure(),
        connectTimeout: Duration(seconds: 5),
      ),
    ),
  );

  static final EmergencyServiceClient emergency = EmergencyServiceClient(
    ClientChannel(
      GrpcConfig.host,
      port: GrpcConfig.emergencyPort,
      options: const ChannelOptions(
        credentials: ChannelCredentials.insecure(),
        connectTimeout: Duration(seconds: 5),
      ),
    ),
  );
}
