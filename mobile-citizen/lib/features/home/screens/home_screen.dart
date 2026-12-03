import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../core/constants/app_routes.dart';
import '../../../core/services/session_service.dart';
import '../../../core/theme/app_colors.dart';
import '../widgets/home_location_card.dart';
import '../widgets/home_status_section.dart';
import '../widgets/quick_action_tile.dart';
import '../widgets/sos_button.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  String get _firstName {
    final fullName = SessionService.instance.user?.fullName.trim() ?? '';
    if (fullName.isEmpty) return 'Citizen';
    return fullName.split(' ').first;
  }

  void _open(BuildContext context, String route) {
    Navigator.pushNamed(context, route);
  }

  void _showSosHint(BuildContext context) {
    final messenger = ScaffoldMessenger.of(context);
    messenger.hideCurrentSnackBar();
    messenger.showSnackBar(
      const SnackBar(
        content: Text('Hold the SOS button for 2 seconds to report.'),
        duration: Duration(seconds: 2),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: SystemUiOverlayStyle.light,
      child: Scaffold(
        body: SingleChildScrollView(
          child: Column(
            children: [
              _Header(
                firstName: _firstName,
                onProfileTap: () => _open(context, AppRoutes.profile),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Center(
                      child: SosButton(
                        onActivated: () =>
                            _open(context, AppRoutes.reportEmergency),
                        onEarlyRelease: () => _showSosHint(context),
                      ),
                    ),
                    const Center(
                      child: Text(
                        'Hold the SOS button for 2 seconds\n'
                        'to start an emergency report',
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          color: AppColors.textSecondary,
                          fontSize: 13.5,
                        ),
                      ),
                    ),
                    const SizedBox(height: 24),
                    const HomeLocationCard(),
                    const SizedBox(height: 12),
                    const HomeStatusSection(),
                    const SizedBox(height: 24),
                    const Text(
                      'Quick actions',
                      style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    const SizedBox(height: 12),
                    GridView.count(
                      crossAxisCount: 2,
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      mainAxisSpacing: 12,
                      crossAxisSpacing: 12,
                      childAspectRatio: 1.25,
                      children: [
                        QuickActionTile(
                          icon: Icons.warning_amber_rounded,
                          label: 'Report Emergency',
                          onTap: () =>
                              _open(context, AppRoutes.reportEmergency),
                        ),
                        QuickActionTile(
                          icon: Icons.manage_search_rounded,
                          label: 'Track My Request',
                          color: AppColors.info,
                          onTap: () =>
                              _open(context, AppRoutes.emergencyTracking),
                        ),
                        QuickActionTile(
                          icon: Icons.history_rounded,
                          label: 'My Requests',
                          color: AppColors.warning,
                          onTap: () => _open(context, AppRoutes.history),
                        ),
                        QuickActionTile(
                          icon: Icons.settings_rounded,
                          label: 'Settings',
                          color: AppColors.textSecondary,
                          onTap: () => _open(context, AppRoutes.settings),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Header extends StatelessWidget {
  const _Header({required this.firstName, required this.onProfileTap});

  final String firstName;
  final VoidCallback onProfileTap;

  @override
  Widget build(BuildContext context) {
    final topPadding = MediaQuery.of(context).padding.top;

    return Container(
      width: double.infinity,
      padding: EdgeInsets.fromLTRB(20, topPadding + 16, 20, 28),
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [AppColors.primary, AppColors.primaryDark],
        ),
        borderRadius: BorderRadius.only(
          bottomLeft: Radius.circular(32),
          bottomRight: Radius.circular(32),
        ),
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Welcome back,',
                  style: TextStyle(color: Colors.white70, fontSize: 14),
                ),
                const SizedBox(height: 2),
                Text(
                  firstName,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 26,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 4),
                const Text(
                  'Your Safety, Our Priority',
                  style: TextStyle(color: Colors.white, fontSize: 13.5),
                ),
              ],
            ),
          ),
          InkWell(
            onTap: onProfileTap,
            customBorder: const CircleBorder(),
            child: Container(
              width: 46,
              height: 46,
              decoration: BoxDecoration(
                color: Colors.white.withValues(alpha: 0.2),
                shape: BoxShape.circle,
              ),
              child: const Icon(Icons.person_rounded, color: Colors.white),
            ),
          ),
        ],
      ),
    );
  }
}
