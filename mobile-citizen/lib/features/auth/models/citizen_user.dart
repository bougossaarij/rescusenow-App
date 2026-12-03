class CitizenUser {
  const CitizenUser({
    required this.id,
    required this.fullName,
    required this.email,
    this.phone,
  });

  final String id;
  final String fullName;
  final String email;
  final String? phone;
}
