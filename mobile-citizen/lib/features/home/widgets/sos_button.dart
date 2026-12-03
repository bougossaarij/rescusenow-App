import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../core/theme/app_colors.dart';

/// Large SOS button. Must be held for [holdDuration] to activate, which
/// prevents accidental triggers.
class SosButton extends StatefulWidget {
  const SosButton({super.key, required this.onActivated, this.onEarlyRelease});

  /// Called once the button has been held long enough.
  final VoidCallback onActivated;

  /// Called when the user releases the button before activation.
  final VoidCallback? onEarlyRelease;

  @override
  State<SosButton> createState() => _SosButtonState();
}

class _SosButtonState extends State<SosButton> with TickerProviderStateMixin {
  static const Duration holdDuration = Duration(seconds: 2);
  static const double _buttonSize = 170;
  static const double _ringSize = 192;
  static const double _boxSize = 250;

  late final AnimationController _pulse;
  late final AnimationController _hold;
  bool _triggered = false;

  @override
  void initState() {
    super.initState();
    _pulse = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1800),
    )..repeat();

    _hold = AnimationController(vsync: this, duration: holdDuration)
      ..addStatusListener((status) {
        if (status == AnimationStatus.completed) {
          _triggered = true;
          HapticFeedback.heavyImpact();
          _hold.value = 0;
          widget.onActivated();
        }
      });
  }

  @override
  void dispose() {
    _pulse.dispose();
    _hold.dispose();
    super.dispose();
  }

  void _start() {
    _triggered = false;
    HapticFeedback.selectionClick();
    _hold.forward(from: 0);
  }

  void _release({required bool showHint}) {
    if (_triggered) {
      _triggered = false;
      return;
    }
    _hold.reverse();
    if (showHint) widget.onEarlyRelease?.call();
  }

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      label: 'SOS. Hold for two seconds to start an emergency report.',
      child: GestureDetector(
        onTapDown: (_) => _start(),
        onTapUp: (_) => _release(showHint: true),
        onTapCancel: () => _release(showHint: false),
        child: SizedBox(
          width: _boxSize,
          height: _boxSize,
          child: AnimatedBuilder(
            animation: Listenable.merge([_pulse, _hold]),
            builder: (context, _) {
              final holdValue = _hold.value;
              return Stack(
                alignment: Alignment.center,
                children: [
                  // Pulsing rings
                  for (var i = 0; i < 2; i++)
                    _PulseRing(progress: (_pulse.value + i * 0.5) % 1),

                  // Hold progress ring
                  SizedBox(
                    width: _ringSize,
                    height: _ringSize,
                    child: CircularProgressIndicator(
                      value: holdValue,
                      strokeWidth: 8,
                      backgroundColor: AppColors.primaryLight,
                      color: AppColors.primaryDark,
                    ),
                  ),

                  // Main button
                  Transform.scale(
                    scale: 1 - 0.05 * holdValue,
                    child: Container(
                      width: _buttonSize,
                      height: _buttonSize,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        gradient: const LinearGradient(
                          begin: Alignment.topLeft,
                          end: Alignment.bottomRight,
                          colors: [AppColors.primary, AppColors.primaryDark],
                        ),
                        boxShadow: [
                          BoxShadow(
                            color: AppColors.primary.withValues(alpha: 0.45),
                            blurRadius: 28,
                            offset: const Offset(0, 12),
                          ),
                        ],
                      ),
                      child: const Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(
                            Icons.crisis_alert_rounded,
                            color: Colors.white,
                            size: 44,
                          ),
                          SizedBox(height: 4),
                          Text(
                            'SOS',
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 40,
                              fontWeight: FontWeight.w900,
                              letterSpacing: 3,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              );
            },
          ),
        ),
      ),
    );
  }
}

class _PulseRing extends StatelessWidget {
  const _PulseRing({required this.progress});

  final double progress;

  @override
  Widget build(BuildContext context) {
    final size = 180 + 70 * progress;
    final opacity = (1 - progress) * 0.22;
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        color: AppColors.primary.withValues(alpha: opacity),
      ),
    );
  }
}
