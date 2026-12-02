import 'package:flutter/material.dart';

import '../../core/constants/app_routes.dart';
import '../../core/constants/emergency_status.dart';
import '../../core/theme/app_colors.dart';
import '../../core/utils/validators.dart';
import '../../shared/widgets/app_card.dart';
import '../../shared/widgets/app_logo.dart';
import '../../shared/widgets/app_text_field.dart';
import '../../shared/widgets/primary_button.dart';
import '../../shared/widgets/secondary_button.dart';
import '../../shared/widgets/status_chip.dart';

class Phase1PreviewScreen extends StatefulWidget {
  const Phase1PreviewScreen({super.key});

  @override
  State<Phase1PreviewScreen> createState() => _Phase1PreviewScreenState();
}

class _Phase1PreviewScreenState extends State<Phase1PreviewScreen> {
  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController();
  bool _loading = false;

  static const List<(String, String)> _routes = [
    ('Splash', AppRoutes.splash),
    ('Login', AppRoutes.login),
    ('Registration', AppRoutes.register),
    ('Home', AppRoutes.home),
    ('Report Emergency', AppRoutes.reportEmergency),
    ('Emergency Confirmation', AppRoutes.emergencyConfirmation),
    ('Emergency Tracking', AppRoutes.emergencyTracking),
    ('Live Tracking', AppRoutes.liveTracking),
    ('My Requests', AppRoutes.history),
    ('Profile', AppRoutes.profile),
    ('Settings', AppRoutes.settings),
  ];

  @override
  void dispose() {
    _emailController.dispose();
    super.dispose();
  }

  Future<void> _simulateLoading() async {
    setState(() => _loading = true);
    await Future<void>.delayed(const Duration(seconds: 2));
    if (!mounted) return;
    setState(() => _loading = false);
  }

  void _validate() {
    final ok = _formKey.currentState?.validate() ?? false;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(ok ? 'Form is valid' : 'Form has errors')),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('RescueNow · Phase 1 Preview')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const Center(child: AppLogo()),
          const SizedBox(height: 12),
          const Center(
            child: Text(
              'RescueNow Emergency',
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.w800,
                color: AppColors.primary,
              ),
            ),
          ),
          const SizedBox(height: 4),
          const Center(
            child: Text(
              'Theme, widgets and navigation check',
              style: TextStyle(color: AppColors.textSecondary),
            ),
          ),
          const SizedBox(height: 24),

          const Text(
            'Status chips',
            style: TextStyle(fontWeight: FontWeight.w700),
          ),
          const SizedBox(height: 8),
          AppCard(
            child: Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final s in EmergencyStatus.values) StatusChip(status: s),
              ],
            ),
          ),
          const SizedBox(height: 20),

          const Text('Buttons', style: TextStyle(fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          PrimaryButton(
            label: 'Report an Emergency',
            icon: Icons.warning_amber_rounded,
            onPressed: () =>
                Navigator.pushNamed(context, AppRoutes.reportEmergency),
          ),
          const SizedBox(height: 12),
          SecondaryButton(
            label: 'Track My Request',
            icon: Icons.search_rounded,
            onPressed: () =>
                Navigator.pushNamed(context, AppRoutes.emergencyTracking),
          ),
          const SizedBox(height: 12),
          PrimaryButton(
            label: 'Test loading state',
            isLoading: _loading,
            onPressed: _simulateLoading,
          ),
          const SizedBox(height: 20),

          const Text(
            'Text field + validation',
            style: TextStyle(fontWeight: FontWeight.w700),
          ),
          const SizedBox(height: 8),
          AppCard(
            child: Form(
              key: _formKey,
              child: Column(
                children: [
                  AppTextField(
                    label: 'Email',
                    hint: 'you@example.com',
                    prefixIcon: Icons.email_outlined,
                    controller: _emailController,
                    keyboardType: TextInputType.emailAddress,
                    validator: Validators.email,
                  ),
                  const SizedBox(height: 12),
                  const AppTextField(
                    label: 'Password',
                    hint: 'Your password',
                    prefixIcon: Icons.lock_outline_rounded,
                    isPassword: true,
                  ),
                  const SizedBox(height: 16),
                  PrimaryButton(label: 'Validate', onPressed: _validate),
                ],
              ),
            ),
          ),
          const SizedBox(height: 20),

          const Text(
            'Navigation (placeholders)',
            style: TextStyle(fontWeight: FontWeight.w700),
          ),
          const SizedBox(height: 8),
          for (final route in _routes) ...[
            AppCard(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
              onTap: () => Navigator.pushNamed(context, route.$2),
              child: Row(
                children: [
                  Expanded(
                    child: Text(
                      route.$1,
                      style: const TextStyle(fontWeight: FontWeight.w600),
                    ),
                  ),
                  const Icon(
                    Icons.chevron_right_rounded,
                    color: AppColors.textSecondary,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 8),
          ],
        ],
      ),
    );
  }
}
