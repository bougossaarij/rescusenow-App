import 'dart:async';

import 'package:geocoding/geocoding.dart';
import 'package:geolocator/geolocator.dart';

import '../models/citizen_location.dart';

enum LocationFailure {
  serviceDisabled,
  permissionDenied,
  permissionDeniedForever,
  timeout,
  unknown,
}

class LocationException implements Exception {
  const LocationException(this.failure, this.message);

  final LocationFailure failure;
  final String message;

  @override
  String toString() => message;
}

/// Real device GPS (geolocator) + readable address (geocoding).
class LocationService {
  Future<CitizenLocation> getCurrentLocation() async {
    final serviceEnabled = await Geolocator.isLocationServiceEnabled();
    if (!serviceEnabled) {
      throw const LocationException(
        LocationFailure.serviceDisabled,
        'Location services are turned off. Please turn on GPS.',
      );
    }

    var permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
    }
    if (permission == LocationPermission.denied) {
      throw const LocationException(
        LocationFailure.permissionDenied,
        'Location permission was denied. We need it to send help to you.',
      );
    }
    if (permission == LocationPermission.deniedForever) {
      throw const LocationException(
        LocationFailure.permissionDeniedForever,
        'Location permission is permanently denied. '
        'Please enable it in the app settings.',
      );
    }

    final Position position;
    try {
      position = await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(
          accuracy: LocationAccuracy.high,
          timeLimit: Duration(seconds: 20),
        ),
      );
    } on TimeoutException {
      throw const LocationException(
        LocationFailure.timeout,
        'Getting your location took too long. Try again, '
        'ideally outdoors or near a window.',
      );
    } on LocationServiceDisabledException {
      throw const LocationException(
        LocationFailure.serviceDisabled,
        'Location services are turned off. Please turn on GPS.',
      );
    } catch (_) {
      throw const LocationException(
        LocationFailure.unknown,
        'Unable to get your location. Please try again.',
      );
    }

    final address = await _reverseGeocode(
      position.latitude,
      position.longitude,
    );

    return CitizenLocation(
      latitude: position.latitude,
      longitude: position.longitude,
      accuracyMeters: position.accuracy,
      timestamp: DateTime.now(),
      address: address,
    );
  }

  /// Returns null when no address can be found (no network, no geocoder...).
  /// The coordinates are still valid in that case.
  Future<String?> _reverseGeocode(double latitude, double longitude) async {
    try {
      final placemarks = await Geocoding()
          .placemarkFromCoordinates(latitude, longitude)
          .timeout(const Duration(seconds: 8));
      if (placemarks.isEmpty) return null;

      final p = placemarks.first;
      final parts = <String>[];
      for (final value in [
        p.street,
        p.subLocality,
        p.locality,
        p.administrativeArea,
        p.country,
      ]) {
        final text = value?.trim();
        if (text != null && text.isNotEmpty && !parts.contains(text)) {
          parts.add(text);
        }
      }
      return parts.isEmpty ? null : parts.join(', ');
    } catch (_) {
      return null;
    }
  }

  Future<bool> openLocationSettings() => Geolocator.openLocationSettings();

  Future<bool> openAppSettings() => Geolocator.openAppSettings();
}
