import '../models/citizen_user.dart';
import 'auth_repository.dart';

/// DEMO ONLY. Nothing is sent to the backend and nothing is stored
/// (no PostgreSQL, no local storage). Any valid form is accepted.
class DemoAuthRepository implements AuthRepository {
  @override
  Future<AuthSession> login({
    required String email,
    required String password,
  }) async {
    await Future<void>.delayed(const Duration(milliseconds: 1200));
    final name = email.split('@').first;
    return AuthSession(
      user: CitizenUser(
        id: 'demo-user',
        fullName: name.isEmpty ? 'Citizen' : name,
        email: email,
      ),
    );
  }

  @override
  Future<AuthSession> register({
    required String fullName,
    required String email,
    required String password,
  }) async {
    await Future<void>.delayed(const Duration(milliseconds: 1400));
    return AuthSession(
      user: CitizenUser(
        id: 'demo-user',
        fullName: fullName,
        email: email,
      ),
    );
  }
}
