import 'package:flutter_test/flutter_test.dart';
import 'package:flutter/material.dart';

import '../lib/app.dart';

void main() {
  testWidgets('RescueNow app builds', (WidgetTester tester) async {
    await tester.pumpWidget(const RescueNowApp());
    expect(find.byType(MaterialApp), findsOneWidget);
  });
}
