import 'package:flutter/material.dart';

import '../../../shared/widgets/location_card.dart';

/// Home location card. Uses the real GPS location through [LocationCard].
class HomeLocationCard extends StatelessWidget {
  const HomeLocationCard({super.key});

  @override
  Widget build(BuildContext context) {
    return const LocationCard(title: 'Current location');
  }
}
