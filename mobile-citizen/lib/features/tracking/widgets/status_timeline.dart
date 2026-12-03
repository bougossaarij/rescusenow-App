import 'package:flutter/material.dart';

import '../../../core/constants/emergency_status.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/status_chip.dart';
import '../../emergency/models/emergency_request.dart';

/// Vertical timeline of the 4 official statuses:
/// REPORTED, ASSIGNED, ON_THE_WAY, RESOLVED.
class StatusTimeline extends StatelessWidget {
  const StatusTimeline({super.key, required this.request});

  final EmergencyRequest request;

  static const Map<EmergencyStatus, String> _descriptions = {
    EmergencyStatus.reported: 'Your request was received.',
    EmergencyStatus.assigned: 'An ambulance was assigned to your request.',
    EmergencyStatus.onTheWay: 'The ambulance is on its way to you.',
    EmergencyStatus.resolved: 'The emergency has been closed.',
  };

  @override
  Widget build(BuildContext context) {
    final statuses = EmergencyStatus.values;

    return Column(
      children: [
        for (var i = 0; i < statuses.length; i++)
          _TimelineStep(
            status: statuses[i],
            description: _descriptions[statuses[i]] ?? '',
            reachedAt: request.timeOf(statuses[i]),
            isReached: i <= request.status.index,
            isCurrent: statuses[i] == request.status,
            isLast: i == statuses.length - 1,
            nextReached: i + 1 <= request.status.index,
          ),
      ],
    );
  }
}

class _TimelineStep extends StatelessWidget {
  const _TimelineStep({
    required this.status,
    required this.description,
    required this.reachedAt,
    required this.isReached,
    required this.isCurrent,
    required this.isLast,
    required this.nextReached,
  });

  final EmergencyStatus status;
  final String description;
  final DateTime? reachedAt;
  final bool isReached;
  final bool isCurrent;
  final bool isLast;
  final bool nextReached;

  bool get _reached => isReached;

  /// The step being worked on right now (not the final RESOLVED step).
  bool get _inProgress => isCurrent && status != EmergencyStatus.resolved;

  @override
  Widget build(BuildContext context) {
    final markerColor = _inProgress
        ? StatusChip.colorFor(status)
        : AppColors.success;
    final at = reachedAt;

    return IntrinsicHeight(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          SizedBox(
            width: 32,
            child: Column(
              children: [
                _buildMarker(markerColor),
                if (!isLast)
                  Expanded(
                    child: Container(
                      width: 2,
                      color: nextReached ? AppColors.success : AppColors.border,
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Padding(
              padding: EdgeInsets.only(bottom: isLast ? 0 : 22),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Flexible(
                        child: Text(
                          status.label,
                          style: TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.w700,
                            color: _reached
                                ? AppColors.textPrimary
                                : AppColors.textHint,
                          ),
                        ),
                      ),
                      if (_inProgress) ...[
                        const SizedBox(width: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 2,
                          ),
                          decoration: BoxDecoration(
                            color: markerColor.withValues(alpha: 0.12),
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Text(
                            'Current',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                              color: markerColor,
                            ),
                          ),
                        ),
                      ],
                    ],
                  ),
                  const SizedBox(height: 2),
                  Text(
                    at != null
                        ? '${Formatters.dayAndTime(at)} · $description'
                        : description,
                    style: TextStyle(
                      fontSize: 12.5,
                      color: _reached
                          ? AppColors.textSecondary
                          : AppColors.textHint,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMarker(Color color) {
    if (!_reached) {
      return Container(
        width: 28,
        height: 28,
        decoration: BoxDecoration(
          color: Colors.white,
          shape: BoxShape.circle,
          border: Border.all(color: AppColors.disabled, width: 2),
        ),
      );
    }

    return Container(
      width: 28,
      height: 28,
      decoration: BoxDecoration(
        color: color,
        shape: BoxShape.circle,
        boxShadow: _inProgress
            ? [BoxShadow(color: color.withValues(alpha: 0.25), spreadRadius: 4)]
            : null,
      ),
      child: const Icon(Icons.check_rounded, size: 18, color: Colors.white),
    );
  }
}
