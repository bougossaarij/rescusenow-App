import 'package:flutter/material.dart';
import 'theme.dart';

void main() => runApp(const RescueNowApp());

class RescueNowApp extends StatelessWidget {
  const RescueNowApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'RescueNow Ambulance',
        debugShowCheckedModeBanner: false,
        theme: buildTheme(),
        home: const SplashScreen(),
      );
}

class SplashScreen extends StatelessWidget {
  const SplashScreen({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.monitor_heart, size: 96, color: kPrimary),
              const SizedBox(height: 12),
              Text.rich(
                TextSpan(
                  style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.bold),
                  children: const [
                    TextSpan(text: 'Rescue'),
                    TextSpan(text: 'Now', style: TextStyle(color: kPrimary)),
                  ],
                ),
              ),
              const SizedBox(height: 8),
              const Text('Together for a faster response'),
            ],
          ),
        ),
      );
}
