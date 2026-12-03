import 'dart:convert';

import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class StoredSession {
  const StoredSession({
    required this.accessToken,
    required this.userId,
    required this.ambulanceId,
  });

  final String accessToken;
  final String userId;
  final String ambulanceId;

  Map<String, Object> toJson() => {
        'accessToken': accessToken,
        'userId': userId,
        'ambulanceId': ambulanceId,
      };

  factory StoredSession.fromJson(Object? value) {
    if (value is! Map<String, dynamic>) {
      throw const FormatException('Session locale invalide.');
    }

    final accessToken = value['accessToken'];
    final userId = value['userId'];
    final ambulanceId = value['ambulanceId'];
    if (accessToken is! String ||
        accessToken.isEmpty ||
        userId is! String ||
        userId.isEmpty ||
        ambulanceId is! String) {
      throw const FormatException('Session locale incomplète.');
    }

    return StoredSession(
      accessToken: accessToken,
      userId: userId,
      ambulanceId: ambulanceId,
    );
  }
}

abstract interface class SessionStore {
  Future<StoredSession?> read();
  Future<void> write(StoredSession session);
  Future<void> clear();
}

class SecureSessionStore implements SessionStore {
  SecureSessionStore([FlutterSecureStorage? storage])
      : _storage = storage ?? const FlutterSecureStorage();

  static const _key = 'rescuenow_ambulance_session';
  final FlutterSecureStorage _storage;

  @override
  Future<StoredSession?> read() async {
    final value = await _storage.read(key: _key);
    if (value == null) return null;
    return StoredSession.fromJson(jsonDecode(value));
  }

  @override
  Future<void> write(StoredSession session) =>
      _storage.write(key: _key, value: jsonEncode(session.toJson()));

  @override
  Future<void> clear() => _storage.delete(key: _key);
}
