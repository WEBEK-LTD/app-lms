import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';

import 'package:intl/intl.dart' show NumberFormat;

import '../../../core/format/bidi.dart';
import '../../../core/format/dates.dart';
import '../../../core/format/money.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/providers.dart';
import '../../../core/widgets/common.dart';
import '../../delivery/data/delivery_providers.dart';
import '../../shared/auth/country_codes.dart' show ltrIsolate;
import '../../taxi/data/taxi_providers.dart' show TaxiSpot, distanceKm;

/// 302 The courier's position goes to the customer while a parcel is on the
/// way and a screen that shows it is open (104's rule): each of those
/// screens holds this, and it stops when none does. (With one switch each,
/// closing the job stopped it for the screen under it too.)
class RoadSharing {
  RoadSharing(this.sharer);

  final LocationSharer sharer;
  final _holders = <Object>{};

  void hold(Object screen, bool on) {
    on ? _holders.add(screen) : _holders.remove(screen);
    _holders.isEmpty ? sharer.stop() : sharer.start();
  }
}

final roadSharingProvider = Provider.autoDispose<RoadSharing>(
  (ref) => RoadSharing(ref.watch(locationSharerProvider)),
);

/// The company follows its parcels live, and this one is on the way.
bool roadLive(WidgetRef ref, CourierJob? job) =>
    job != null &&
    job.status.live &&
    ref.watch(deliveryConfigProvider).tracking == DeliveryTracking.live;

/// The job to work on first: the one on the way, else the oldest.
CourierJob? roadCurrent(List<CourierJob> jobs) =>
    jobs.where((j) => j.status.live).firstOrNull ?? jobs.firstOrNull;

/// Where the courier goes now: the pickup, then the drop-off.
Place roadTarget(CourierJob job) => job.status.live ? job.dropoff : job.pickup;

/// How far is left: from where the courier is, when that is known, else the
/// job's own distance once it is with them. Null when nobody knows.
double? roadLeft(CourierJob job, TaxiSpot? at) {
  final to = roadTarget(job);
  if (at != null && to.located) {
    return distanceKm(at, (lat: to.lat!, lng: to.lng!));
  }
  return job.status.live ? job.distanceKm : null;
}

/// The signs the server writes after an amount in Arabic (its `formatCents`).
const _arabicSigns = {
  'EGP': 'ج.م.', 'SAR': 'ر.س.', 'AED': 'د.إ.', 'KWD': 'د.ك.', //
  'QAR': 'ر.ق.', 'BHD': 'د.ب.', 'OMR': 'ر.ع.', 'JOD': 'د.أ.',
  'IQD': 'د.ع.', 'LYD': 'د.ل.', 'TND': 'د.ت.', 'DZD': 'د.ج.',
  'MAD': 'د.م.', 'LBP': 'ل.ل.', 'SDG': 'ج.س.',
};

/// An amount the app adds up itself, as the server writes a job's cash:
/// "E£62", and "62 ج.م." in Arabic.
String roadMoney(double amount, String currency) {
  final cents = (amount * 100).round();
  final sign = currentL10n.localeName.startsWith('ar')
      ? _arabicSigns[currency]
      : null;
  if (sign == null) return ltrIsolate(formatMoney(cents, currency));
  final digits = cents % 100 == 0 ? 0 : currencyDigits(currency);
  final number = NumberFormat.currency(
    locale: 'en_US',
    symbol: '',
    decimalDigits: digits,
  ).format(amount);
  return isolate('$number $sign');
}

/// The cash to collect on [job], or null: in the courier's language when the
/// server says its currency, else as the server wrote it.
String? roadCash(CourierJob job) {
  final currency = job.currency;
  if (job.collect > 0 && currency != null) {
    return roadMoney(job.collect, currency);
  }
  final written = job.collectFormatted;
  return written == null ? null : isolate(written);
}

/// What the company pays the courier for [job]; null when it doesn't say.
String? roadPay(CourierJob job) {
  final pay = job.pay, currency = job.currency;
  return pay == null || currency == null ? null : roadMoney(pay, currency);
}

/// Since when: the time alone today, the day too before.
String roadSince(AppLocalizations l10n, DateTime at) {
  final local = at.toLocal();
  final today = DateUtils.isSameDay(local, DateTime.now());
  return l10n.roadSince(today ? clockTime(at) : dayAndTime(at));
}

/// Everything the courier's work shows, asked for again. The rows on screen
/// stay until the new ones are in.
void roadReload(WidgetRef ref) {
  ref.read(activeJobsProvider.notifier).reload();
  ref.read(availableJobsProvider.notifier).reload();
  ref
    ..invalidate(courierProfileProvider)
    ..invalidate(courierSummaryProvider);
}

Future<void> roadSetDuty(
  BuildContext context,
  WidgetRef ref,
  bool onDuty,
) async {
  try {
    await ref.read(yallappApiProvider).setCourierDuty(onDuty);
    if (context.mounted) roadReload(ref);
  } on ApiException catch (e) {
    if (context.mounted) showMessage(context, e.message);
  }
}

/// Runs a step of [job] and asks for the lists again, also when it failed
/// (another courier took it, the company moved it). True when it worked.
Future<bool> roadStep(
  BuildContext context,
  WidgetRef ref,
  int jobId,
  Future<CourierJob> Function() step,
) async {
  var done = false;
  try {
    await step();
    done = true;
  } on ApiException catch (e) {
    if (context.mounted) showMessage(context, e.message);
  }
  if (context.mounted) {
    ref
      ..invalidate(courierJobProvider(jobId))
      ..invalidate(doneJobsProvider);
    roadReload(ref);
  }
  return done;
}
