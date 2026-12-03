import 'package:flutter_test/flutter_test.dart';
import 'package:rescuenow_citizen/core/utils/validators.dart';

void main() {
  test('registration password validation matches backend byte limits', () {
    expect(Validators.registrationPassword('1234567'), isNotNull);
    expect(Validators.registrationPassword('12345678'), isNull);
    expect(Validators.registrationPassword('éééé'), isNull);
    expect(Validators.registrationPassword(List.filled(73, 'a').join()), isNotNull);
  });
}
