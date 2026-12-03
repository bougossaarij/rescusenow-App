import 'package:flutter/material.dart';

import '../../core/theme/app_colors.dart';

/// Small badge marking data that does not come from the backend.
class DemoBadge extends StatelessWidget {
  const DemoBadge({super.key, this.label = 'DEMO'});

  final String label;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
      decoration: BoxDecoration(
        color: AppColors.warning.withValues(alpha: 0.15),
        borderRadius: BorderRadius.circular(6),
      ),
      child: Text(
        label,
        style: const TextStyle(
          fontSize: 10,
          fontWeight: FontWeight.w800,
          letterSpacing: 0.5,
          color: Color(0xFFB45309),
        ),
      ),
    );
  }
}
