import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/models/models.dart';
import '../../../core/format/bidi.dart';
import '../../../core/format/money.dart';
import '../../../core/gate/app_gate.dart' show appConfigProvider;
import '../../../core/l10n/l10n.dart';

/// The phone's clock, for the shop's cut-off; a test's own.
final giftClockProvider = Provider<DateTime Function()>((ref) => DateTime.now);

/// 313 "100" of "Bouquet of 100 pink roses": how many stems the name says.
int? stemsIn(String name) {
  final found = RegExp(r'\d+').firstMatch(name)?.group(0);
  final n = found == null ? null : int.tryParse(found);
  return n == null || n < 3 || n > 999 ? null : n;
}

/// 313 "18 ج.م a stem", written as the shop writes its prices.
String eachStem(
  BuildContext context,
  int stems, {
  required String shown,
  required String amount,
  required String currency,
}) {
  final whole = (centsOf(amount) / stems / 100).round();
  final numbers = RegExp(r'\d[\d,.]*').allMatches(shown).toList();
  final one = numbers.length != 1
      ? formatMoney(whole * 100, currency)
      : shown.replaceRange(numbers.first.start, numbers.first.end, '$whole');
  return context.l10n.flowerEach(isolate(one));
}

/// "13:00" as "13", "13:30" whole.
String shortHour(String time) =>
    time.endsWith(':00') ? time.substring(0, time.length - 3) : time;

/// 313 "Today 13–16": the first of today's times still to come while the
/// shop takes orders for today; "Today" for a shop without times; null once
/// today has closed, or without delivery days.
String? todaySlot(BuildContext context, WidgetRef ref) {
  final rules = ref.watch(appConfigProvider).store?.deliveryDate;
  if (rules == null || !rules.enabled) return null;
  final now = rules.shopNow(ref.watch(giftClockProvider)());
  if (!rules.todayOpen(now)) return null;
  final today = context.l10n.deliveryToday;
  if (rules.slots.isEmpty) return today;
  String two(int n) => '$n'.padLeft(2, '0');
  final at = '${two(now.hour)}:${two(now.minute)}';
  final next = rules.slots.where((s) => s.start.compareTo(at) > 0).firstOrNull;
  return next == null
      ? null
      : '$today \u2066${shortHour(next.start)}–${shortHour(next.end)}\u2069';
}
