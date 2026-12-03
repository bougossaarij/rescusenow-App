import '../models/citizen_user.dart';

class AuthSession {
  const AuthSession({required this.user, this.accessToken});

  final CitizenUser user;
  final String? accessToken;
}

class AuthException implements Exception {
  const AuthException(this.message);

  final String message;

  @override
  String toString() => message;
}

/// Contract used by the authentication screens.
abstract class AuthRepository {
  Future<AuthSession> login({
    required String email,
    required String password,
  });

  Future<AuthSession> register({
    required String fullName,
    required String email,
    required String password,
  });
}
