import 'package:flutter/foundation.dart';

import '../models/citizen_location.dart';
import 'location_service.dart';

enum LocationStatus { idle, loading, ready, error }

/// Shared location state used by the home screen and the report screen.
/// Plain ChangeNotifier: no extra state-management dependency needed.
class LocationController extends ChangeNotifier {
  LocationController._();

  static final LocationController instance = LocationController._();

  final LocationService _service = LocationService();

  LocationStatus _status = LocationStatus.idle;
  CitizenLocation? _location;
  LocationException? _error;

  LocationStatus get status => _status;
  CitizenLocation? get location => _location;
  LocationException? get error => _error;

  Future<void> refresh() async {
    if (_status == LocationStatus.loading) return;

    _status = LocationStatus.loading;
    _error = null;
    notifyListeners();

    try {
      _location = await _service.getCurrentLocation();
      _status = LocationStatus.ready;
    } on LocationException catch (e) {
      // Never keep an outdated position when a refresh fails.
      _location = null;
      _error = e;
      _status = LocationStatus.error;
    } catch (_) {
      _location = null;
      _error = const LocationException(
        LocationFailure.unknown,
        'Unable to get your location. Please try again.',
      );
      _status = LocationStatus.error;
    }
    notifyListeners();
  }

  Future<bool> openLocationSettings() => _service.openLocationSettings();

  Future<bool> openAppSettings() => _service.openAppSettings();
}
