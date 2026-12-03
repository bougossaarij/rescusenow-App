import 'package:flutter/material.dart';

import '../../features/auth/screens/login_screen.dart';
import '../../features/auth/screens/register_screen.dart';
import '../../features/auth/screens/splash_screen.dart';
import '../../features/dev/phase1_preview_screen.dart';
import '../../features/emergency/models/emergency_request.dart';
import '../../features/emergency/models/emergency_submission.dart';
import '../../features/emergency/screens/emergency_confirmation_screen.dart';
import '../../features/emergency/screens/emergency_report_screen.dart';
import '../../features/home/screens/home_screen.dart';
import '../../features/profile/screens/profile_screen.dart';
import '../../features/profile/screens/settings_screen.dart';
import '../../features/tracking/screens/emergency_tracking_screen.dart';
import '../../features/tracking/screens/history_screen.dart';
import '../../shared/widgets/placeholder_screen.dart';
import '../constants/app_routes.dart';

class AppRouter {
  AppRouter._();

  static Route<dynamic> onGenerateRoute(RouteSettings settings) {
    switch (settings.name) {
      // Dev-only route, kept reachable at '/' for component checks.
      case AppRoutes.phase1Preview:
        return _build(settings, const Phase1PreviewScreen());

      // Phase 2
      case AppRoutes.splash:
        return _build(settings, const SplashScreen());
      case AppRoutes.login:
        return _build(settings, const LoginScreen());
      case AppRoutes.register:
        return _build(settings, const RegisterScreen());

      // Phase 3
      case AppRoutes.home:
        return _build(settings, const HomeScreen());

      // Phase 4
      case AppRoutes.reportEmergency:
        return _build(settings, const EmergencyReportScreen());
      case AppRoutes.emergencyConfirmation:
        final args = settings.arguments;
        if (args is EmergencySubmission) {
          return _build(
            settings,
            EmergencyConfirmationScreen(submission: args),
          );
        }
        return _build(
          settings,
          const PlaceholderScreen(
            title: 'Emergency Confirmation',
            phase: 'Missing report data. Submit a report first.',
            icon: Icons.check_circle_rounded,
          ),
        );

      // Phase 6
      case AppRoutes.emergencyTracking:
        final args = settings.arguments;
        return _build(
          settings,
          EmergencyTrackingScreen(
            request: args is EmergencyRequest ? args : null,
          ),
        );
      case AppRoutes.history:
        return _build(settings, const HistoryScreen());
      case AppRoutes.profile:
        return _build(settings, const ProfileScreen());
      case AppRoutes.settings:
        return _build(settings, const SettingsScreen());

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
