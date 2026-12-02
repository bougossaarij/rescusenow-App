import 'package:flutter/material.dart';

import 'core/constants/app_routes.dart';
import 'core/routing/app_router.dart';
import 'core/theme/app_theme.dart';

class RescueNowApp extends StatelessWidget {
  const RescueNowApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'RescueNow',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      initialRoute: AppRoutes.phase1Preview,
      onGenerateRoute: AppRouter.onGenerateRoute,
    );
  }
}
