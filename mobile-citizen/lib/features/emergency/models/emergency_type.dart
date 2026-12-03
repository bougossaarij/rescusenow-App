import 'package:flutter/material.dart';

import '../../../core/theme/app_colors.dart';

/// Emergency types presented in the UI and mapped to the protobuf contract.
enum EmergencyType {
  medical(
    'Medical Emergency',
    Icons.medical_services_rounded,
    AppColors.primary,
  ),
  accident('Accident', Icons.directions_car_rounded, AppColors.info),
  fire('Fire', Icons.local_fire_department_rounded, AppColors.warning),
  other('Other', Icons.more_horiz_rounded, AppColors.textSecondary);

  const EmergencyType(this.label, this.icon, this.color);

  final String label;
  final IconData icon;
  final Color color;
}
