import 'package:flutter/material.dart';

import '../../core/services/location_controller.dart';
import '../../core/services/location_service.dart';
import '../../core/theme/app_colors.dart';
import 'app_card.dart';
import 'secondary_button.dart';

/// Shows the real GPS state: loading, location, or an error with the
/// right recovery action. Includes a refresh button.
class LocationCard extends StatefulWidget {
  const LocationCard({super.key, this.title = 'Current location'});

  final String title;

  @override
  State<LocationCard> createState() => _LocationCardState();
}

class _LocationCardState extends State<LocationCard> {
  final LocationController _controller = LocationController.instance;

  @override
  void initState() {
    super.initState();
    // Post-frame: avoids notifying listeners while the tree is building.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_controller.status == LocationStatus.idle) {
        _controller.refresh();
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: _controller,
      builder: (context, _) {
        final status = _controller.status;
        final isError = status == LocationStatus.error;
        final isLoading =
            status == LocationStatus.loading || status == LocationStatus.idle;
        final accent = isError ? AppColors.primaryDark : AppColors.primary;

        return AppCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    width: 46,
                    height: 46,
                    decoration: BoxDecoration(
                      color: AppColors.primaryLight,
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Icon(
                      isError
                          ? Icons.location_off_rounded
                          : Icons.my_location_rounded,
                      color: accent,
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          widget.title,
                          style: const TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        const SizedBox(height: 4),
                        _buildBody(),
                      ],
                    ),
                  ),
                  IconButton(
                    onPressed: isLoading ? null : () => _controller.refresh(),
                    tooltip: 'Refresh location',
                    icon: const Icon(Icons.refresh_rounded),
                  ),
                ],
              ),
              if (isError) ...[const SizedBox(height: 12), _buildErrorAction()],
            ],
          ),
        );
      },
    );
  }

  Widget _buildBody() {
    switch (_controller.status) {
      case LocationStatus.idle:
      case LocationStatus.loading:
        return const Row(
          children: [
            SizedBox(
              width: 14,
              height: 14,
              child: CircularProgressIndicator(
                strokeWidth: 2,
                color: AppColors.primary,
              ),
            ),
            SizedBox(width: 8),
            Flexible(
              child: Text(
                'Getting your location…',
                style: TextStyle(
                  fontSize: 12.5,
                  color: AppColors.textSecondary,
                ),
              ),
            ),
          ],
        );
      case LocationStatus.ready:
        {
          final location = _controller.location!;
          final accuracy = location.accuracyMeters;
          return Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                location.address ?? 'Address not available',
                style: const TextStyle(
                  fontSize: 13.5,
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                location.coordinatesLabel,
                style: const TextStyle(
                  fontSize: 12,
                  color: AppColors.textSecondary,
                ),
              ),
              if (accuracy != null)
                Text(
                  'Accuracy: about ${accuracy.round()} m',
                  style: const TextStyle(
                    fontSize: 12,
                    color: AppColors.textSecondary,
                  ),
                ),
            ],
          );
        }
      case LocationStatus.error:
        return Text(
          _controller.error?.message ?? 'Unable to get your location.',
          style: const TextStyle(fontSize: 12.5, color: AppColors.primaryDark),
        );
    }
  }

  Widget _buildErrorAction() {
    switch (_controller.error?.failure) {
      case LocationFailure.serviceDisabled:
        return SecondaryButton(
          label: 'Turn on location',
          icon: Icons.location_on_rounded,
          onPressed: () => _controller.openLocationSettings(),
        );
      case LocationFailure.permissionDeniedForever:
        return SecondaryButton(
          label: 'Open app settings',
          icon: Icons.settings_rounded,
          onPressed: () => _controller.openAppSettings(),
        );
      default:
        return SecondaryButton(
          label: 'Try again',
          icon: Icons.refresh_rounded,
          onPressed: () => _controller.refresh(),
        );
    }
  }
}
