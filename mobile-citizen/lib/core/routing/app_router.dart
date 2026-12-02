import 'package:flutter/material.dart';

import '../../features/dev/phase1_preview_screen.dart';
import '../../shared/widgets/placeholder_screen.dart';
import '../constants/app_routes.dart';

class AppRouter {
  AppRouter._();

  static Route<dynamic> onGenerateRoute(RouteSettings settings) {
    switch (settings.name) {
      case AppRoutes.phase1Preview:
        return _build(settings, const Phase1PreviewScreen());

      // Each placeholder below is replaced by the real screen in its phase.
      case AppRoutes.splash:
        return _build(
          settings,
          const PlaceholderScreen(
            title: 'Splash',
            phase: 'Phase 2',
            icon: Icons.flash_on_rounded,
          ),
        );
      case AppRoutes.login:
        return _build(
          settings,
          const PlaceholderScreen(
            title: 'Login',
            phase: 'Phase 2',
            icon: Icons.login_rounded,
          ),
        );
      case AppRoutes.register:
        return _build(
          settings,
          const PlaceholderScreen(
            title: 'Registration',
            phase: 'Phase 2',
            icon: Icons.person_add_alt_1_rounded,
          ),
        );
      case AppRoutes.home:
        return _build(
          settings,
          const PlaceholderScreen(
            title: 'Home',
            phase: 'Phase 3',
            icon: Icons.home_rounded,
          ),
        );
      case AppRoutes.reportEmergency:
        return _build(
          settings,
          const PlaceholderScreen(
            title: 'Report Emergency',
            phase: 'Phase 4',
            icon: Icons.report_rounded,
          ),
        );
      case AppRoutes.emergencyConfirmation:
        return _build(
          settings,
          const PlaceholderScreen(
            title: 'Emergency Confirmation',
            phase: 'Phase 4',
            icon: Icons.check_circle_rounded,
          ),
        );
      case AppRoutes.liveTracking:
        return _build(
          settings,
          const PlaceholderScreen(
            title: 'Live Tracking',
            phase: 'Phase 5',
            icon: Icons.map_rounded,
          ),
        );
      case AppRoutes.emergencyTracking:
        return _build(
          settings,
          const PlaceholderScreen(
            title: 'Track Request',
            phase: 'Phase 6',
            icon: Icons.timeline_rounded,
          ),
        );
      case AppRoutes.history:
        return _build(
          settings,
          const PlaceholderScreen(
            title: 'My Requests',
            phase: 'Phase 6',
            icon: Icons.history_rounded,
          ),
        );
      case AppRoutes.profile:
        return _build(
          settings,
          const PlaceholderScreen(
            title: 'My Profile',
            phase: 'Phase 6',
            icon: Icons.person_rounded,
          ),
        );
      case AppRoutes.settings:
        return _build(
          settings,
          const PlaceholderScreen(
            title: 'Settings',
            phase: 'Phase 6',
            icon: Icons.settings_rounded,
          ),
        );
      default:
        return _build(
          settings,
          PlaceholderScreen(
            title: 'Page not found',
            phase: 'Unknown route: ${settings.name}',
            icon: Icons.error_outline_rounded,
          ),
        );
    }
  }

  static PageRoute<T> _build<T>(RouteSettings settings, Widget page) {
    return PageRouteBuilder<T>(
      settings: settings,
      transitionDuration: const Duration(milliseconds: 300),
      reverseTransitionDuration: const Duration(milliseconds: 250),
      pageBuilder: (context, animation, secondaryAnimation) => page,
      transitionsBuilder: (context, animation, secondaryAnimation, child) {
        final curved = CurvedAnimation(
          parent: animation,
          curve: Curves.easeOutCubic,
        );
        return FadeTransition(
          opacity: curved,
          child: SlideTransition(
            position: Tween<Offset>(
              begin: const Offset(0.06, 0),
              end: Offset.zero,
            ).animate(curved),
            child: child,
          ),
        );
      },
    );
  }
}
