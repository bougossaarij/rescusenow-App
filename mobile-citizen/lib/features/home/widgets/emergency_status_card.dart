import 'package:flutter/material.dart';

import '../../../core/constants/emergency_status.dart';
import '../../../core/theme/app_colors.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/status_chip.dart';

/// Shows the status of the citizen's active emergency, or an empty state
/// when there is none. [status] uses only the 4 official backend values.
class EmergencyStatusCard extends StatelessWidget {
  const EmergencyStatusCard({
    super.key,
    this.status,
    this.requestLabel,
    this.onTrack,
  });

  final EmergencyStatus? status;
  final String? requestLabel;
  final VoidCallback? onTrack;

  @override
  Widget build(BuildContext context) {
    final current = status;

    if (current == null) {
      return AppCard(
        child: Row(
          children: [
            Container(
              width: 46,
              height: 46,
              decoration: BoxDecoration(
                color: AppColors.success.withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(14),
              ),
              child: const Icon(
                Icons.verified_user_rounded,
                color: AppColors.success,
              ),
            ),
            const SizedBox(width: 14),
            const Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Emergency status',
                    style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                  ),
                  SizedBox(height: 2),
                  Text(
                    'No active emergency. You have no request in progress.',
                    style: TextStyle(
                      fontSize: 12.5,
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      );
    }

    return AppCard(
      onTap: onTrack,
      child: Row(
        children: [
          Container(
            width: 46,
            height: 46,
            decoration: BoxDecoration(
              color: StatusChip.colorFor(current).withValues(alpha: 0.12),
              borderRadius: BorderRadius.circular(14),
            ),
            child: Icon(
              Icons.local_hospital_rounded,
              color: StatusChip.colorFor(current),
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  requestLabel ?? 'Active request',
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 6),
                StatusChip(status: current),
              ],
            ),
          ),
          if (onTrack != null)
            const Icon(
              Icons.chevron_right_rounded,
              color: AppColors.textSecondary,
            ),
        ],
      ),
    );
  }
}
