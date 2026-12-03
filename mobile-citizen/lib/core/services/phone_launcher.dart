import 'package:url_launcher/url_launcher.dart';

/// Opens the phone dialer with a number. It does not start the call:
/// the user presses the call button in the dialer.
class PhoneLauncher {
  PhoneLauncher._();

  /// Returns true when the dialer was opened.
  static Future<bool> dial(String number) async {
    final uri = Uri(scheme: 'tel', path: number);
    try {
      return await launchUrl(uri);
    } catch (_) {
      return false;
    }
  }
}
