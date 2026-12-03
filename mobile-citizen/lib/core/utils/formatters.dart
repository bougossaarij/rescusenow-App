class Formatters {
  Formatters._();

  static const List<String> _months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  /// Example: `02 Dec 2026 · 14:05`
  static String dateTime(DateTime value) {
    final local = value.toLocal();
    final day = local.day.toString().padLeft(2, '0');
    return '$day ${_months[local.month - 1]} ${local.year} · ${time(local)}';
  }

  /// Example: `14:05`
  static String time(DateTime value) {
    final local = value.toLocal();
    final hour = local.hour.toString().padLeft(2, '0');
    final minute = local.minute.toString().padLeft(2, '0');
    return '$hour:$minute';
  }

  /// Example: `Today · 14:05`, `Yesterday · 18:15`, or a full date.
  static String dayAndTime(DateTime value) {
    final local = value.toLocal();
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final day = DateTime(local.year, local.month, local.day);
    final diff = today.difference(day).inDays;
    if (diff == 0) return 'Today · ${time(local)}';
    if (diff == 1) return 'Yesterday · ${time(local)}';
    return dateTime(local);
  }

  /// Example: `Just now`, `5 min ago`, `3 h ago`, or a full date.
  static String relative(DateTime value) {
    final diff = DateTime.now().difference(value);
    if (diff.inSeconds < 60) return 'Just now';
    if (diff.inMinutes < 60) return '${diff.inMinutes} min ago';
    if (diff.inHours < 24) return '${diff.inHours} h ago';
    return dateTime(value);
  }
}
