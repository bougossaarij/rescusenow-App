import 'emergency_type.dart';

/// Data prepared by the citizen app for an emergency request:
/// latitude, longitude, address, emergency type and description.
class EmergencyDraft {
  const EmergencyDraft({
    required this.type,
    required this.latitude,
    required this.longitude,
    required this.description,
    this.address,
  });

  final EmergencyType type;
  final double latitude;
  final double longitude;

  /// Null when no readable address could be found.
  final String? address;

  /// Empty string when the citizen added no details.
  final String description;
}
