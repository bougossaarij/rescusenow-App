import 'package:flutter_test/flutter_test.dart';
import 'package:flutter/material.dart';

import 'package:rescuenow_citizen/app.dart';
import 'package:rescuenow_citizen/shared/widgets/location_card.dart';

void main() {
  testWidgets('RescueNow app builds', (WidgetTester tester) async {
    await tester.pumpWidget(const RescueNowApp());
    expect(find.byType(MaterialApp), findsOneWidget);
  });

  testWidgets('Location card builds without a geocoding platform', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(
      const MaterialApp(home: Scaffold(body: LocationCard())),
    );
    expect(tester.takeException(), isNull);
  });
}
