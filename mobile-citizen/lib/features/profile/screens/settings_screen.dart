import 'package:flutter/material.dart';

import '../../../core/constants/app_constants.dart';
import '../../../core/services/phone_launcher.dart';
import '../../../core/theme/app_colors.dart';
import '../../../shared/widgets/app_card.dart';
import '../../../shared/widgets/app_logo.dart';
import '../../../shared/widgets/secondary_button.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  // Demo only: this preference is not saved or applied anywhere yet.
  bool _notifications = true;

  void _showMessage(String message) {
    final messenger = ScaffoldMessenger.of(context);
    messenger.hideCurrentSnackBar();
    messenger.showSnackBar(SnackBar(content: Text(message)));
  }

  void _showAbout() {
    showAboutDialog(
      context: context,
      applicationName: AppConstants.appName,
      applicationVersion: AppConstants.appVersion,
      applicationIcon: const AppLogo(size: 48),
      children: const [
        SizedBox(height: 12),
        Text(
          'Authentication and emergency reports use the RescueNow gRPC '
          'services when the local backend is available.',
        ),
      ],
    );
  }

  void _showHelp() {
    showDialog<void>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: const Text('Help & Support'),
        content: Text(
          'If you are in danger, use the "Emergency Call" button or dial '
          '${AppConstants.emergencyPhoneNumber} directly.\n\n'
          'To report an emergency in the app, hold the SOS button on the '
          'home screen for 2 seconds, or use "Report Emergency".',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialogContext),
            child: const Text('Close'),
          ),
        ],
      ),
    );
  }

  Future<void> _callEmergency() async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: const Text('Call emergency services?'),
        content: Text(
          'This opens your phone dialer with '
          '${AppConstants.emergencyPhoneNumber} '
          '(${AppConstants.emergencyPhoneLabel}). '
          'Press the call button in the dialer to start the call.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialogContext, false),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(dialogContext, true),
            child: const Text('Open dialer'),
          ),
        ],
      ),
    );

    if (confirmed != true || !mounted) return;

    final opened = await PhoneLauncher.dial(AppConstants.emergencyPhoneNumber);
    if (opened || !mounted) return;
    _showMessage(
      'Could not open the dialer. Please dial '
      '${AppConstants.emergencyPhoneNumber} manually.',
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Settings')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(20, 20, 20, 28),
        children: [
          AppCard(
            padding: EdgeInsets.zero,
            child: Column(
              children: [
                SwitchListTile(
                  secondary: const Icon(
                    Icons.notifications_none_rounded,
                    color: AppColors.primary,
                  ),
                  title: const Text('Notifications'),
                  subtitle: const Text(
                    'Demo: not saved or applied yet',
                    style: TextStyle(fontSize: 12),
                  ),
                  value: _notifications,
                  onChanged: (value) => setState(() => _notifications = value),
                ),
                const Divider(),
                ListTile(
                  leading: const Icon(
                    Icons.language_rounded,
                    color: AppColors.primary,
                  ),
                  title: const Text('Language'),
                  trailing: const Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        'English',
                        style: TextStyle(color: AppColors.textSecondary),
                      ),
                      Icon(Icons.chevron_right_rounded),
                    ],
                  ),
                  onTap: () => _showMessage(
                    'Only English is available in this version.',
                  ),
                ),
                const Divider(),
                ListTile(
                  leading: const Icon(
                    Icons.info_outline_rounded,
                    color: AppColors.primary,
                  ),
                  title: const Text('About App'),
                  trailing: const Icon(Icons.chevron_right_rounded),
                  onTap: _showAbout,
                ),
                const Divider(),
                ListTile(
                  leading: const Icon(
                    Icons.help_outline_rounded,
                    color: AppColors.primary,
                  ),
                  title: const Text('Help & Support'),
                  trailing: const Icon(Icons.chevron_right_rounded),
                  onTap: _showHelp,
                ),
              ],
            ),
          ),
          const SizedBox(height: 28),
          SecondaryButton(
            label: 'Emergency Call',
            icon: Icons.call_rounded,
            onPressed: _callEmergency,
          ),
          const SizedBox(height: 8),
          Text(
            'Opens the phone dialer with '
            '${AppConstants.emergencyPhoneNumber}.',
            textAlign: TextAlign.center,
            style: const TextStyle(
              fontSize: 12.5,
              color: AppColors.textSecondary,
            ),
          ),
        ],
      ),
    );
  }
}
