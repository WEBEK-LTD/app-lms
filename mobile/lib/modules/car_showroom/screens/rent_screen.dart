import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/format/dates.dart';
import '../../../core/format/money.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/routing/paths.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/theme/palette.dart';
import '../../../core/web/web_page_screen.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../../../core/widgets/studio_screen_scope.dart';
import '../../store/screens/cart_screen.dart' show isOrderReceived;
import '../data/showroom_api.dart';
import '../data/showroom_providers.dart';
import '../showroom_paths.dart';
import '../widgets/showroom_widgets.dart';
import 'car_screen.dart' show ltrTime;

/// 260 Renting a car: the days on a calendar (taken and closed days can't
/// be chosen), the pick-up time, the extras, the price as quoted (what is
/// paid now, the rest at pick-up, the security deposit and where it is
/// paid), then booking and paying on the payment page.
class ShowroomRentScreen extends ConsumerStatefulWidget {
  const ShowroomRentScreen({super.key, required this.carId});

  final int carId;

  @override
  ConsumerState<ShowroomRentScreen> createState() => _ShowroomRentScreenState();
}

class _ShowroomRentScreenState extends ConsumerState<ShowroomRentScreen> {
  DateTime? _pickup;
  DateTime? _back;
  String? _time;
  bool _insurance = false;
  bool _delivery = false;
  final _address = TextEditingController();
  final _note = TextEditingController();
  late final _phone = TextEditingController(text: showroomOwnPhone(ref));
  String? _quotedAddress;
  Timer? _debounce;
  bool _busy = false;
  String? _rangeError;

  @override
  void dispose() {
    _debounce?.cancel();
    _address.dispose();
    _note.dispose();
    _phone.dispose();
    super.dispose();
  }

  DateTime get _today {
    final now = DateTime.now();
    return DateTime(now.year, now.month, now.day);
  }

  /// The pick-up times: each hour the showroom is open, the ones still to
  /// come on a pick-up today.
  List<String> _times(ShowroomPlace place) {
    int minutesOf(String clock) {
      final parts = clock.split(':');
      final h = int.tryParse(parts.first) ?? 0;
      final m = parts.length > 1 ? int.tryParse(parts[1]) ?? 0 : 0;
      return h * 60 + m;
    }

    final opens = minutesOf(place.opens);
    final closes = minutesOf(place.closes);
    final now = DateTime.now();
    final today = _pickup == _today;
    final nowMinutes = now.hour * 60 + now.minute;
    String clock(int m) =>
        '${(m ~/ 60).toString().padLeft(2, '0')}:'
        '${(m % 60).toString().padLeft(2, '0')}';
    return [
      for (var m = opens; m < closes; m += 60)
        if (!today || m > nowMinutes) clock(m),
    ];
  }

  void _tapDay(DateTime day, ShowroomAvailability free, ShowroomRentals r) {
    final l10n = context.l10n;
    setState(() {
      _rangeError = null;
      final pickup = _pickup;
      if (pickup != null && _back == null && day.isAfter(pickup)) {
        final days = day.difference(pickup).inDays;
        if (free.isClosed(day)) {
          _rangeError = l10n.showroomClosedThatDay;
        } else if (!free.freeBetween(pickup, day)) {
          _rangeError = l10n.showroomDaysTaken;
        } else if (days < r.minDays || days > r.maxDays) {
          _rangeError = l10n.showroomDaysRule(r.minDays, r.maxDays);
        } else {
          _back = day;
        }
        return;
      }
      _pickup = day;
      _back = null;
      final times = _times(ref.read(showroomConfigProvider).place);
      if (!times.contains(_time)) _time = times.firstOrNull;
    });
  }

  ShowroomRentalAsk? get _ask {
    final pickup = _pickup;
    final back = _back;
    if (pickup == null || back == null || _time == null) return null;
    return ShowroomRentalAsk(
      carId: widget.carId,
      pickup: pickup,
      back: back,
      pickupTime: _time,
      insurance: _insurance,
      deliveryAddress: _delivery ? _quotedAddress : null,
    );
  }

  void _addressChanged(String text) {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 600), () {
      if (!mounted) return;
      final address = text.trim();
      setState(() => _quotedAddress = address.length >= 5 ? address : null);
    });
  }

  Future<void> _rent() async {
    final l10n = context.l10n;
    final ask = _ask;
    if (ask == null || _busy) return;
    if (!ref.read(authControllerProvider).isSignedIn) {
      showroomSignIn(context, ShowroomPaths.rentCar(widget.carId));
      return;
    }
    if (_delivery && _quotedAddress == null) {
      showMessage(context, l10n.showroomWriteAddress);
      return;
    }
    setState(() => _busy = true);
    final api = ref.read(showroomApiProvider);
    try {
      final phone = _phone.text.trim();
      final note = _note.text.trim();
      final rental = await api.rent(
        ask,
        phone: phone.isEmpty ? null : phone,
        note: note.isEmpty ? null : note,
      );
      ref.invalidate(showroomRentalsProvider);
      ref.invalidate(showroomAvailabilityProvider(widget.carId));
      if (!mounted) return;
      if (rental.canPay && rental.dueNowCents > 0) {
        await payShowroomRental(context, ref, rental.id, replace: true);
      } else {
        showMessage(context, l10n.showroomRentalBooked);
        context.pushReplacement(ShowroomPaths.rental(rental.id));
      }
    } on ApiException catch (e) {
      if (mounted) {
        ref.invalidate(showroomAvailabilityProvider(widget.carId));
        showMessage(context, e.message);
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final p = context.palette;
    final config = ref.watch(showroomConfigProvider);
    final rules = config.rentals;
    final car = ref.watch(showroomCarProvider(widget.carId));
    final free = ref.watch(showroomAvailabilityProvider(widget.carId));
    if (rules == null) {
      return Scaffold(
        appBar: studioBar(context, AppBar(leading: appBarBack(context))),
        body: MessageView(
          icon: ShowroomIcons.rent,
          title: l10n.showroomRentOff,
          message: l10n.showroomRentOffMessage,
        ),
      );
    }
    final ask = _ask;
    final quote = ask == null ? null : ref.watch(showroomQuoteProvider(ask));
    final quoted = quote?.value;
    final canRent = quoted != null && quoted.available && !quote!.isLoading;
    return Scaffold(
      appBar: studioBar(
        context,
        AppBar(
          leading: appBarBack(context),
          title: Text(l10n.showroomRentThis),
        ),
      ),
      body: switch (free) {
        AsyncError(:final error) => ErrorView(
          error: error,
          onRetry: () =>
              ref.invalidate(showroomAvailabilityProvider(widget.carId)),
        ),
        AsyncData(:final value) => ListView(
          padding: readablePadding(context, top: 8, bottom: 32),
          children: [
            if (car.value case final detail?) _CarLine(car: detail.car),
            if (!value.bookable)
              Padding(
                padding: const EdgeInsets.only(top: 16),
                child: MessageView(
                  icon: ShowroomIcons.busy,
                  title: l10n.showroomNotBookable,
                  message: l10n.showroomNotBookableMessage,
                ),
              )
            else ...[
              ShowroomSection(
                title: l10n.showroomChooseDays,
                top: 16,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      _pickup == null || _back != null
                          ? l10n.showroomTapPickup
                          : l10n.showroomTapReturn,
                      style: TextStyle(fontSize: 14, color: p.textSecondary),
                    ),
                    const SizedBox(height: 12),
                    ShowroomCalendar(
                      first: _today,
                      last: addDays(_today, rules.daysAhead + rules.maxDays),
                      lastPickup: addDays(_today, rules.daysAhead),
                      availability: value,
                      pickup: _pickup,
                      back: _back,
                      onTap: (day) => _tapDay(day, value, rules),
                    ),
                    if (_rangeError != null) ...[
                      const SizedBox(height: 8),
                      Text(
                        _rangeError!,
                        style: TextStyle(fontSize: 14, color: p.danger),
                      ),
                    ],
                    if (_pickup != null) ...[
                      const SizedBox(height: 12),
                      _DaysSummary(pickup: _pickup!, back: _back),
                    ],
                  ],
                ),
              ),
              if (_pickup != null)
                ShowroomSection(
                  title: _delivery
                      ? l10n.showroomDeliveryTime
                      : l10n.showroomPickupTime,
                  child: _TimeChips(
                    times: _times(config.place),
                    selected: _time,
                    onTap: (t) => setState(() => _time = t),
                  ),
                ),
              if (rules.insurancePerDayCents != null ||
                  rules.deliveryCents != null)
                ShowroomSection(
                  title: l10n.showroomExtras,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      if (rules.insurancePerDayCents case final perDay?)
                        _ExtraSwitch(
                          icon: ShowroomIcons.insurance,
                          title: l10n.showroomInsurance,
                          subtitle: l10n.showroomPerDay(
                            formatMoney(perDay, config.currency),
                          ),
                          value: _insurance,
                          onChanged: (v) => setState(() => _insurance = v),
                        ),
                      if (rules.deliveryCents case final cents?) ...[
                        _ExtraSwitch(
                          icon: ShowroomIcons.delivery,
                          title: l10n.showroomDelivery,
                          subtitle: cents == 0
                              ? l10n.showroomFree
                              : formatMoney(cents, config.currency),
                          value: _delivery,
                          onChanged: (v) => setState(() => _delivery = v),
                        ),
                        if (_delivery) ...[
                          const SizedBox(height: 8),
                          TextField(
                            controller: _address,
                            minLines: 1,
                            maxLines: 3,
                            maxLength: 300,
                            onChanged: _addressChanged,
                            decoration: InputDecoration(
                              labelText: l10n.showroomDeliveryAddress,
                            ),
                          ),
                        ],
                      ],
                    ],
                  ),
                ),
              if (quote != null)
                ShowroomSection(
                  title: l10n.showroomPriceTitle,
                  child: switch (quote) {
                    AsyncData(:final value) => ShowroomPriceCard(
                      price: value.price,
                      currency: value.currency,
                      available: value.available,
                      terms: value.terms ?? rules.terms,
                      cancelHours: rules.cancelHours,
                    ),
                    AsyncError(:final error) => Text(
                      friendlyError(error),
                      style: TextStyle(fontSize: 14, color: p.danger),
                    ),
                    _ => const Padding(
                      padding: EdgeInsets.all(24),
                      child: Center(child: CircularProgressIndicator()),
                    ),
                  },
                ),
              if (quoted != null && quoted.available)
                ShowroomSection(
                  title: l10n.showroomYourDetails,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      ShowroomPhoneField(controller: _phone),
                      const SizedBox(height: 8),
                      TextField(
                        controller: _note,
                        minLines: 1,
                        maxLines: 4,
                        maxLength: 500,
                        decoration: InputDecoration(
                          labelText: l10n.showroomNoteHint,
                        ),
                      ),
                    ],
                  ),
                ),
            ],
          ],
        ),
        _ => LoadingView(label: l10n.showroomLoadingDays),
      },
      bottomNavigationBar: quoted != null && canRent
          ? BottomActionBar(
              child: PrimaryButton(
                label: quoted.price.dueNowCents > 0
                    ? l10n.showroomRentAndPay(
                        formatMoney(quoted.price.dueNowCents, quoted.currency),
                      )
                    : l10n.showroomRentNow,
                icon: AppIcons.lock,
                loading: _busy,
                onPressed: _rent,
              ),
            )
          : null,
    );
  }
}

class _CarLine extends StatelessWidget {
  const _CarLine({required this.car});

  final ShowroomCar car;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Row(
      children: [
        AppNetworkImage(
          url: car.photo,
          seed: car.id,
          width: 72,
          height: 54,
          radius: 10,
          placeholderIcon: ShowroomIcons.car,
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                showroomCarName(car),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w700,
                  color: p.text,
                ),
              ),
              Text(
                showroomPriceText(context.l10n, car),
                style: TextStyle(fontSize: 14, color: p.textSecondary),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _DaysSummary extends StatelessWidget {
  const _DaysSummary({required this.pickup, this.back});

  final DateTime pickup;
  final DateTime? back;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final back = this.back;
    return Row(
      children: [
        Expanded(
          child: ShowroomLine(
            label: l10n.showroomPickupDay,
            value: shortDayLabel(pickup),
          ),
        ),
        const SizedBox(width: 16),
        Expanded(
          child: ShowroomLine(
            label: l10n.showroomReturnDay,
            value: back == null ? '—' : shortDayLabel(back),
            note: back == null
                ? null
                : l10n.showroomDaysCount(back.difference(pickup).inDays),
          ),
        ),
      ],
    );
  }
}

class _TimeChips extends StatelessWidget {
  const _TimeChips({
    required this.times,
    required this.selected,
    required this.onTap,
  });

  final List<String> times;
  final String? selected;
  final ValueChanged<String> onTap;

  @override
  Widget build(BuildContext context) {
    if (times.isEmpty) {
      return Text(
        context.l10n.showroomNoTimesToday,
        style: TextStyle(fontSize: 14, color: context.palette.textSecondary),
      );
    }
    return Wrap(
      spacing: 8,
      runSpacing: 8,
      children: [
        for (final t in times)
          PillChip(
            label: ltrTime(t),
            selected: t == selected,
            onTap: () => onTap(t),
          ),
      ],
    );
  }
}

class _ExtraSwitch extends StatelessWidget {
  const _ExtraSwitch({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.value,
    required this.onChanged,
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final bool value;
  final ValueChanged<bool> onChanged;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return MergeSemantics(
      child: SwitchListTile.adaptive(
        contentPadding: EdgeInsets.zero,
        secondary: AppIcon(icon, size: 24, color: p.text),
        title: Text(
          title,
          style: TextStyle(
            fontSize: 15,
            fontWeight: FontWeight.w600,
            color: p.text,
          ),
        ),
        subtitle: Text(
          subtitle,
          style: TextStyle(fontSize: 13, color: p.textSecondary),
        ),
        value: value,
        onChanged: onChanged,
      ),
    );
  }
}

/// A month at a time: past, taken and closed days can't be chosen; the days
/// between the pick-up and the return are filled in the brand's colour.
class ShowroomCalendar extends StatefulWidget {
  const ShowroomCalendar({
    super.key,
    required this.first,
    required this.last,
    required this.lastPickup,
    required this.availability,
    required this.onTap,
    this.pickup,
    this.back,
  });

  final DateTime first;
  final DateTime last;

  /// The last day a rental can start.
  final DateTime lastPickup;
  final ShowroomAvailability availability;
  final DateTime? pickup;
  final DateTime? back;
  final ValueChanged<DateTime> onTap;

  @override
  State<ShowroomCalendar> createState() => _ShowroomCalendarState();
}

class _ShowroomCalendarState extends State<ShowroomCalendar> {
  late DateTime _month = DateTime(widget.first.year, widget.first.month);

  bool get _canGoBack =>
      _month.isAfter(DateTime(widget.first.year, widget.first.month));

  bool get _canGoOn =>
      DateTime(_month.year, _month.month + 1).isBefore(widget.last) ||
      DateTime(_month.year, _month.month + 1) == widget.last;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final material = MaterialLocalizations.of(context);
    final firstWeekday = material.firstDayOfWeekIndex; // 0 Sunday
    final leading = (_month.weekday % 7 - firstWeekday + 7) % 7;
    final daysInMonth = DateTime(_month.year, _month.month + 1, 0).day;
    final cells = leading + daysInMonth;
    final rows = (cells / 7).ceil();
    final free = widget.availability;
    final pickup = widget.pickup;
    final back = widget.back;
    final choosingReturn = pickup != null && back == null;

    bool selectable(DateTime day) {
      if (day.isBefore(widget.first) || day.isAfter(widget.last)) return false;
      if (free.isClosed(day)) return false;
      if (choosingReturn && day.isAfter(pickup)) {
        return free.freeBetween(pickup, day);
      }
      return !day.isAfter(widget.lastPickup) && !free.isBusy(day);
    }

    Widget cell(DateTime day) {
      final isEnd = day == pickup || day == back;
      final between =
          pickup != null &&
          back != null &&
          day.isAfter(pickup) &&
          day.isBefore(back);
      final can = selectable(day);
      final taken = free.isBusy(day);
      final label = [
        dayLabel(day),
        if (day == pickup) l10n.showroomPickupDay,
        if (day == back) l10n.showroomReturnDay,
        if (taken) l10n.showroomTaken,
        if (!taken && free.isClosed(day)) l10n.showroomClosed,
      ].join(', ');
      return Semantics(
        button: can,
        selected: isEnd,
        enabled: can,
        label: label,
        excludeSemantics: true,
        child: InkWell(
          key: ValueKey('showroom-day-${isoDate(day)}'),
          onTap: can ? () => widget.onTap(day) : null,
          borderRadius: BorderRadius.circular(10),
          child: Container(
            margin: const EdgeInsets.all(2),
            decoration: BoxDecoration(
              color: isEnd
                  ? p.primary
                  : between
                  ? p.primarySoft
                  : null,
              borderRadius: BorderRadius.circular(10),
            ),
            alignment: Alignment.center,
            child: FittedBox(
              fit: BoxFit.scaleDown,
              child: Text(
                '${day.day}',
                style: TextStyle(
                  fontSize: 15,
                  fontWeight: isEnd ? FontWeight.w700 : FontWeight.w500,
                  color: isEnd
                      ? p.onPrimary
                      : between
                      ? p.onPrimarySoft
                      : can
                      ? p.text
                      : p.textTertiary,
                  decoration: taken ? TextDecoration.lineThrough : null,
                  decorationColor: p.textTertiary,
                ),
              ),
            ),
          ),
        ),
      );
    }

    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: p.surface,
        border: Border.all(color: p.border),
        borderRadius: BorderRadius.circular(context.shapes.card),
      ),
      child: Column(
        children: [
          Row(
            children: [
              SquareIconButton(
                key: const ValueKey('showroom-month-back'),
                icon: AppIcons.back,
                label: l10n.showroomEarlierMonth,
                size: 40,
                onPressed: _canGoBack
                    ? () => setState(
                        () => _month = DateTime(_month.year, _month.month - 1),
                      )
                    : null,
              ),
              Expanded(
                child: Text(
                  monthLabel(_month),
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w700,
                    color: p.text,
                  ),
                ),
              ),
              SquareIconButton(
                key: const ValueKey('showroom-month-next'),
                icon: AppIcons.forward,
                label: l10n.showroomLaterMonth,
                size: 40,
                onPressed: _canGoOn
                    ? () => setState(
                        () => _month = DateTime(_month.year, _month.month + 1),
                      )
                    : null,
              ),
            ],
          ),
          const SizedBox(height: 8),
          ExcludeSemantics(
            child: Row(
              children: [
                for (var i = 0; i < 7; i++)
                  Expanded(
                    child: Center(
                      child: Text(
                        material.narrowWeekdays[(firstWeekday + i) % 7],
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: p.textSecondary,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(height: 4),
          for (var r = 0; r < rows; r++)
            Row(
              children: [
                for (var c = 0; c < 7; c++)
                  Expanded(
                    child: AspectRatio(
                      aspectRatio: 1,
                      child: switch (r * 7 + c - leading + 1) {
                        final d when d >= 1 && d <= daysInMonth => cell(
                          DateTime(_month.year, _month.month, d),
                        ),
                        _ => const SizedBox.shrink(),
                      },
                    ),
                  ),
              ],
            ),
        ],
      ),
    );
  }
}

/// A rental's price: the rent (and its days), the extras, the total, what
/// is paid now and at pick-up, and the security deposit with where it is
/// paid and when it comes back.
class ShowroomPriceCard extends StatelessWidget {
  const ShowroomPriceCard({
    super.key,
    required this.price,
    required this.currency,
    this.available = true,
    this.terms,
    this.cancelHours,
  });

  final ShowroomPrice price;
  final String currency;
  final bool available;
  final String? terms;
  final int? cancelHours;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    String money(int cents) => formatMoney(cents, currency);
    final security = price.security;
    final deposit = price.paymentMode == ShowroomPaymentMode.deposit;
    return AppCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (!available) ...[
            Text(
              l10n.showroomDaysTaken,
              style: TextStyle(fontSize: 14, color: p.danger),
            ),
            const SizedBox(height: 12),
          ],
          ShowroomLine(
            label: l10n.showroomRentLabel,
            value: money(price.rentCents),
            note: l10n.showroomDaysCount(price.days),
          ),
          if (price.insuranceCents > 0)
            ShowroomLine(
              label: l10n.showroomInsurance,
              value: money(price.insuranceCents),
            ),
          if (price.deliveryCents > 0)
            ShowroomLine(
              label: l10n.showroomDelivery,
              value: money(price.deliveryCents),
            ),
          Divider(height: 20, color: p.border),
          ShowroomLine(
            label: l10n.showroomTotal,
            value: money(price.totalCents),
            strong: true,
          ),
          const SizedBox(height: 8),
          ShowroomLine(
            label: deposit ? l10n.showroomDepositNow : l10n.showroomPayInApp,
            value: money(price.payNowCents),
          ),
          if (price.atPickupCents > 0)
            ShowroomLine(
              label: l10n.showroomAtPickup,
              value: money(price.atPickupCents),
            ),
          if (security != null && security.cents > 0) ...[
            Divider(height: 20, color: p.border),
            ShowroomLine(
              label: l10n.showroomSecurityDeposit,
              value: money(security.cents),
              note: security.mode == ShowroomSecurityMode.online
                  ? l10n.showroomSecurityOnline(security.returnDays)
                  : l10n.showroomSecurityAtShowroom(security.returnDays),
            ),
          ],
          if (price.dueNowCents > 0) ...[
            Divider(height: 20, color: p.border),
            ShowroomLine(
              label: l10n.showroomDueNow,
              value: money(price.dueNowCents),
              strong: true,
            ),
          ],
          if (cancelHours != null && cancelHours! > 0) ...[
            const SizedBox(height: 12),
            Text(
              l10n.showroomCancelHours(cancelHours!),
              style: TextStyle(fontSize: 13, color: p.textSecondary),
            ),
          ],
          if (terms != null && terms!.trim().isNotEmpty) ...[
            const SizedBox(height: 12),
            Text(
              l10n.showroomRentalTerms,
              style: TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w700,
                color: p.text,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              terms!.trim(),
              style: TextStyle(fontSize: 13, height: 1.5, color: p.textBody),
            ),
          ],
        ],
      ),
    );
  }
}

/// Pays what a rental owes now on the payment page, then shows the rental
/// ([replace]: in place of the screen that asked).
Future<void> payShowroomRental(
  BuildContext context,
  WidgetRef ref,
  int id, {
  bool replace = false,
}) async {
  final l10n = context.l10n;
  try {
    final link = await ref.read(showroomApiProvider).payRental(id);
    if (!context.mounted) return;
    final paid = await context.push<bool>(
      Paths.web,
      extra: WebPageArgs(
        url: link.url,
        title: l10n.inAppPayTitle,
        completesOn: isOrderReceived,
      ),
    );
    if (!context.mounted) return;
    showMessage(
      context,
      paid == true ? l10n.showroomPaidMessage : l10n.showroomNotPaidMessage,
    );
  } on ApiException catch (e) {
    if (context.mounted) showMessage(context, e.message);
  }
  ref
    ..invalidate(showroomRentalProvider(id))
    ..invalidate(showroomRentalsProvider);
  if (replace && context.mounted) {
    context.pushReplacement(ShowroomPaths.rental(id));
  }
}
