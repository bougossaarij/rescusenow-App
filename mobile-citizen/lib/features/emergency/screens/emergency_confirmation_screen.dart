import 'package:flutter/material.dart';

import '../../../core/constants/app_routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/utils/formatters.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/primary_button.dart';
import '../../../shared/widgets/secondary_button.dart';
import '../../auth/widgets/demo_mode_notice.dart';
import '../models/emergency_submission.dart';

class EmergencyConfirmationScreen extends StatelessWidget {
  const EmergencyConfirmationScreen({super.key, required this.submission});

  final EmergencySubmission submission;

  void _goHome(BuildContext context) {
    Navigator.pushNamedAndRemoveUntil(
      context,
      AppRoutes.home,
      (route) => false,
    );
  }

  @override
  Widget build(BuildContext context) {
    final draft = submission.draft;
    final isDemo = submission.isDemo;

    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _goHome(context);
      },
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Confirmation'),
          automaticallyImplyLeading: false,
        ),
        body: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(20, 24, 20, 28),
          child: Column(
            children: [
              Container(
                width: 96,
                height: 96,
                decoration: BoxDecoration(
                  color: AppColors.success.withValues(alpha: 0.12),
                  shape: BoxShape.circle,
                ),
                child: const Icon(
                  Icons.check_rounded,
                  size: 56,
                  color: AppColors.success,
                ),
              ),
              const SizedBox(height: 16),
              Text(
                isDemo ? 'Demo report created' : 'Emergency report sent',
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontSize: 22,
                  fontWeight: FontWeight.w800,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                isDemo
                    ? 'This is only a demonstration. No emergency service '
                          'has been notified.'
                    : 'Help has been notified. Keep your phone with you.',
                textAlign: TextAlign.center,
                style: const TextStyle(color: AppColors.textSecondary),
              ),
              if (isDemo) ...[
                const SizedBox(height: 16),
                const DemoModeNotice(),
              ],
              const SizedBox(height: 20),
              AppCard(
                child: Column(
                  children: [
                    _DetailRow(label: 'Reference', value: submission.reference),
                    const _Separator(),
                    _DetailRow(label: 'Type', value: draft.type.label),
                    const _Separator(),
                    _DetailRow(
                      label: 'Created',
                      value: Formatters.dateTime(submission.submittedAt),
                    ),
                    const _Separator(),
                    _DetailRow(
                      label: 'Address',
                      value: draft.address ?? 'Address not available',
                    ),
                    const _Separator(),
                    _DetailRow(
                      label: 'Coordinates',
                      value:
                          '${draft.latitude.toStringAsFixed(5)}, '
                          '${draft.longitude.toStringAsFixed(5)}',
                    ),
                    if (draft.description.isNotEmpty) ...[
                      const _Separator(),
                      _DetailRow(label: 'Details', value: draft.description),
                    ],
                  ],
                ),
              ),
              const SizedBox(height: 24),
              PrimaryButton(
                label: 'Track My Request',
                icon: Icons.manage_search_rounded,
                onPressed: () =>
                    Navigator.pushNamed(context, AppRoutes.emergencyTracking),
              ),
              const SizedBox(height: 12),
              SecondaryButton(
                label: 'Back to Home',
                icon: Icons.home_rounded,
                onPressed: () => _goHome(context),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _DetailRow extends StatelessWidget {
  const _DetailRow({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 10),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 104,
            child: Text(
              label,
              style: const TextStyle(
                fontSize: 13.5,
                color: AppColors.textSecondary,
              ),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: const TextStyle(
                fontSize: 13.5,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _Separator extends StatelessWidget {
  const _Separator();

  @override
  Widget build(BuildContext context) => const Divider();
}
