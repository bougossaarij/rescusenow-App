import '../gen/rescuenow/ambulance/v1/ambulance.pb.dart' as ambulance_pb;
import '../gen/rescuenow/auth/v1/auth.pb.dart' as auth_pb;

class ActiveSession {
  const ActiveSession({
    required this.accessToken,
    required this.user,
    this.ambulanceId,
    this.ambulance,
  });

  final String accessToken;
  final auth_pb.User user;
  final String? ambulanceId;
  final ambulance_pb.Ambulance? ambulance;

  ActiveSession withAmbulance(ambulance_pb.Ambulance value) => ActiveSession(
        accessToken: accessToken,
        user: user,
        ambulanceId: value.id,
        ambulance: value,
      );
}
