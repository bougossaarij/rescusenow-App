/// The ONLY four statuses used by the backend. Do not add more.
enum EmergencyStatus {
  reported('REPORTED', 'Reported'),
  assigned('ASSIGNED', 'Assigned'),
  onTheWay('ON_THE_WAY', 'On the Way'),
  resolved('RESOLVED', 'Resolved');

  const EmergencyStatus(this.value, this.label);

  /// Exact backend value.
  final String value;

  /// Human-readable label for the UI.
  final String label;

  static EmergencyStatus? fromValue(String? value) {
    for (final status in EmergencyStatus.values) {
      if (status.value == value) return status;
    }
    return null;
  }
}
