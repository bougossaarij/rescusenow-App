class CitizenLocation {
  const CitizenLocation({
    required this.latitude,
    required this.longitude,
    required this.timestamp,
    this.address,
    this.accuracyMeters,
  });

  final double latitude;
  final double longitude;
  final DateTime timestamp;

  /// Human-readable address. Null when reverse geocoding is unavailable.
  final String? address;

  final double? accuracyMeters;

  String get coordinatesLabel =>
      '${latitude.toStringAsFixed(5)}, ${longitude.toStringAsFixed(5)}';
}
