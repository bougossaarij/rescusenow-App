import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:rescuenow_ambulance/app.dart';
import 'package:rescuenow_ambulance/gen/rescuenow/ambulance/v1/ambulance.pb.dart'
    as ambulance_pb;
import 'package:rescuenow_ambulance/gen/rescuenow/auth/v1/auth.pb.dart'
    as auth_pb;
import 'package:rescuenow_ambulance/gen/rescuenow/common/v1/common.pb.dart'
    as common_pb;
import 'package:rescuenow_ambulance/gen/rescuenow/dispatch/v1/dispatch.pb.dart'
    as dispatch_pb;
import 'package:rescuenow_ambulance/gen/rescuenow/emergency/v1/emergency.pb.dart'
    as emergency_pb;
import 'package:rescuenow_ambulance/services/rescue_now_gateway.dart';
import 'package:rescuenow_ambulance/services/session_store.dart';

void main() {
  testWidgets('shows the ambulance login after the splash screen', (
    tester,
  ) async {
    await tester.pumpWidget(
      RescueNowApp(
        gateway: _FakeGateway(),
        sessionStore: _MemorySessionStore(),
        enableLocationTracking: false,
      ),
    );

    expect(find.text('Together for a faster rescue'), findsOneWidget);
    await tester.pump(const Duration(milliseconds: 700));
    await tester.pumpAndSettle();

    expect(find.text('Se connecter'), findsOneWidget);
    expect(find.text('Mot de passe oublié ?'), findsNothing);
  });

  testWidgets('does not open the dashboard for a non-ambulance account', (
    tester,
  ) async {
    await tester.pumpWidget(
      RescueNowApp(
        gateway: _FakeGateway(role: common_pb.UserRole.USER_ROLE_CITIZEN),
        sessionStore: _MemorySessionStore(),
        enableLocationTracking: false,
      ),
    );
    await tester.pump(const Duration(milliseconds: 700));
    await tester.pumpAndSettle();

    await tester.enterText(
      find.byKey(const ValueKey('login-email')),
      'citizen@example.test',
    );
    await tester.enterText(
      find.byKey(const ValueKey('login-password')),
      'valid-password',
    );
    await tester.tap(find.text('Se connecter'));
    await tester.pumpAndSettle();

    expect(
      find.text(
        'Ce compte n’a pas le rôle Ambulance. Contactez un administrateur.',
      ),
      findsOneWidget,
    );
    expect(find.text('Prochaine affectation'), findsNothing);
  });

  testWidgets('submits ambulance registration and shows approval notice', (
    tester,
  ) async {
    final gateway = _FakeGateway();
    await tester.pumpWidget(
      RescueNowApp(
        gateway: gateway,
        sessionStore: _MemorySessionStore(),
        enableLocationTracking: false,
      ),
    );
    await tester.pump(const Duration(milliseconds: 700));
    await tester.pumpAndSettle();

    await tester.tap(find.byKey(const ValueKey('open-registration')));
    await tester.pumpAndSettle();
    await tester.enterText(
      find.byKey(const ValueKey('registration-name')),
      'Alex Martin',
    );
    await tester.enterText(
      find.byKey(const ValueKey('registration-email')),
      'alex@example.test',
    );
    await tester.enterText(
      find.byKey(const ValueKey('registration-password')),
      'secure-password',
    );
    await tester.enterText(
      find.byKey(const ValueKey('registration-confirmation')),
      'secure-password',
    );
    await tester.tap(find.text('Envoyer la demande'));
    await tester.pumpAndSettle();

    expect(gateway.registrationEmail, 'alex@example.test');
    expect(find.text('Demande envoyée'), findsOneWidget);
    expect(find.textContaining('approbation'), findsOneWidget);
  });
}

class _MemorySessionStore implements SessionStore {
  StoredSession? _session;

  @override
  Future<void> clear() async => _session = null;

  @override
  Future<StoredSession?> read() async => _session;

  @override
  Future<void> write(StoredSession session) async => _session = session;
}

class _FakeGateway implements RescueNowGateway {
  _FakeGateway({this.role = common_pb.UserRole.USER_ROLE_AMBULANCE});

  final common_pb.UserRole role;
  String? registrationEmail;

  auth_pb.User get _user => auth_pb.User()
    ..id = 'user-123'
    ..fullName = 'Alex Martin'
    ..email = 'alex@example.test'
    ..role = role;

  @override
  Future<void> close() async {}

  @override
  Future<ambulance_pb.Ambulance> getAmbulance(
    String accessToken,
    String ambulanceId,
  ) => throw UnimplementedError();

  @override
  Future<auth_pb.User> getProfile(String accessToken, String userId) async =>
      _user;

  @override
  Future<emergency_pb.Emergency> getEmergency(
    String accessToken,
    String emergencyId,
  ) => throw UnimplementedError();

  @override
  Future<LoginResult> login(String email, String password) async =>
      LoginResult(user: _user, accessToken: 'test-token');

  @override
  Future<auth_pb.AmbulanceRegistrationRequest> requestAmbulanceRegistration(
    String fullName,
    String email,
    String password,
  ) async {
    registrationEmail = email;
    return auth_pb.AmbulanceRegistrationRequest()
      ..id = 'request-123'
      ..fullName = fullName
      ..email = email
      ..status = auth_pb
          .AmbulanceRegistrationStatus
          .AMBULANCE_REGISTRATION_STATUS_PENDING;
  }

  @override
  Future<void> logout(String accessToken, String userId) async {}

  @override
  Future<List<dispatch_pb.Assignment>> listAssignments(
    String accessToken,
    String ambulanceId,
  ) => throw UnimplementedError();

  @override
  Future<ambulance_pb.Ambulance> updateAvailability(
    String accessToken,
    String ambulanceId,
    common_pb.AmbulanceStatus status,
  ) => throw UnimplementedError();

  @override
  Future<ambulance_pb.Ambulance> updateLocation(
    String accessToken,
    String ambulanceId,
    double latitude,
    double longitude,
  ) => throw UnimplementedError();

  @override
  Future<dispatch_pb.Assignment> respondToAssignment(
    String accessToken,
    String assignmentId,
    bool accepted,
  ) => throw UnimplementedError();

  @override
  Stream<dispatch_pb.SubscribeToAssignmentsResponse> subscribeToAssignments(
    String accessToken,
    String ambulanceId,
  ) => const Stream.empty();

  @override
  Future<dispatch_pb.Assignment> updateInterventionStatus(
    String accessToken,
    String assignmentId,
    common_pb.EmergencyStatus status,
  ) => throw UnimplementedError();
}
