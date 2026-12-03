import '../../features/auth/models/citizen_user.dart';

class SessionService {
  SessionService._();

  static final SessionService instance = SessionService._();

  CitizenUser? _user;
  String? _accessToken;

  CitizenUser? get user => _user;
  String? get accessToken => _accessToken;

  void setSession(CitizenUser user, String? accessToken) {
    _user = user;
    _accessToken = accessToken;
  }

  void clear() {
    _user = null;
    _accessToken = null;
  }
}
