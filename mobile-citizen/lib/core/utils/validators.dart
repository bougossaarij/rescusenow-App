import 'dart:convert';

class Validators {
  Validators._();

  static String? requiredField(
    String? value, {
    String fieldName = 'This field',
  }) {
    if (value == null || value.trim().isEmpty) {
      return '$fieldName is required';
    }
    return null;
  }

  static String? email(String? value) {
    final empty = requiredField(value, fieldName: 'Email');
    if (empty != null) return empty;
    final valid = RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$').hasMatch(value!.trim());
    return valid ? null : 'Enter a valid email address';
  }

  static String? password(String? value) {
    if (value == null || value.isEmpty) return 'Password is required';
    if (value.length < 6) return 'Password must be at least 6 characters';
    return null;
  }

  static String? registrationPassword(String? value) {
    if (value == null || value.isEmpty) return 'Password is required';
    final byteLength = utf8.encode(value).length;
    if (byteLength < 8 || byteLength > 72) {
      return 'Password must be between 8 and 72 UTF-8 bytes';
    }
    return null;
  }

  static String? confirmPassword(String? value, String original) {
    if (value == null || value.isEmpty) return 'Please confirm your password';
    if (value != original) return 'Passwords do not match';
    return null;
  }

  static String? phone(String? value) {
    final empty = requiredField(value, fieldName: 'Phone number');
    if (empty != null) return empty;
    final valid = RegExp(r'^\+?[0-9 ]{8,15}$').hasMatch(value!.trim());
    return valid ? null : 'Enter a valid phone number';
  }

  static String? fullName(String? value) {
    final empty = requiredField(value, fieldName: 'Full name');
    if (empty != null) return empty;
    if (value!.trim().length < 3) return 'Name is too short';
    return null;
  }
}
