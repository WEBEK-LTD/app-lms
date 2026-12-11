import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/format/money.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/routing/paths.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../../../core/widgets/premium_chrome.dart';
import '../../../core/widgets/studio_screen_scope.dart';
import '../data/showroom_providers.dart';
import '../showroom_paths.dart';

/// 260 The car showroom's icons (Material Symbols Rounded).
abstract final class ShowroomIcons {
  static const car = Symbols.directions_car_rounded;
  static const rent = Symbols.car_rental_rounded;
  static const key = Symbols.key_rounded;
  static const testDrive = Symbols.event_available_rounded;
  static const sell = Symbols.sell_rounded;
  static const inquiry = Symbols.forum_rounded;
  static const mileage = Symbols.speed_rounded;
  static const fuel = Symbols.local_gas_station_rounded;
  static const electric = Symbols.bolt_rounded;
  static const transmission = Symbols.auto_transmission_rounded;
  static const year = Symbols.calendar_month_rounded;
  static const body = Symbols.directions_car_filled_rounded;
  static const seats = Symbols.airline_seat_recline_normal_rounded;
  static const doors = Symbols.door_front_rounded;
  static const colour = Symbols.palette_rounded;
  static const reference = Symbols.tag_rounded;
  static const engine = Symbols.settings_suggest_rounded;
  static const drive = Symbols.swap_horiz_rounded;
  static const warranty = Symbols.verified_rounded;
  static const inspection = Symbols.health_and_safety_rounded;
  static const insurance = Symbols.shield_rounded;
  static const delivery = Symbols.local_shipping_rounded;
  static const finance = Symbols.calculate_rounded;
  static const payments = Symbols.payments_rounded;
  static const deposit = Symbols.account_balance_wallet_rounded;
  static const photo = Symbols.add_a_photo_rounded;
  static const showroom = Symbols.storefront_rounded;
  static const garage = Symbols.garage_rounded;
  static const call = Symbols.call_rounded;
  static const busy = Symbols.event_busy_rounded;
  static const timer = Symbols.timer_rounded;
}

/// "Sedan", "SUV"; a body the app doesn't know, as the server names it.
String showroomBodyLabel(AppLocalizations l10n, String body) => switch (body) {
  'sedan' => l10n.showroomBodySedan,
  'suv' => l10n.showroomBodySuv,
  'hatchback' => l10n.showroomBodyHatchback,
  'coupe' => l10n.showroomBodyCoupe,
  'convertible' => l10n.showroomBodyConvertible,
  'pickup' => l10n.showroomBodyPickup,
  'van' => l10n.showroomBodyVan,
  'wagon' => l10n.showroomBodyWagon,
  'minivan' => l10n.showroomBodyMinivan,
  'sports' => l10n.showroomBodySports,
  'classic' => l10n.showroomBodyClassic,
  _ => body,
};

String showroomFuelLabel(AppLocalizations l10n, String fuel) => switch (fuel) {
  'petrol' => l10n.showroomFuelPetrol,
  'diesel' => l10n.showroomFuelDiesel,
  'hybrid' => l10n.showroomFuelHybrid,
  'plugin_hybrid' => l10n.showroomFuelPluginHybrid,
  'electric' => l10n.showroomFuelElectric,
  'lpg' => l10n.showroomFuelLpg,
  _ => fuel,
};

String showroomTransmissionLabel(AppLocalizations l10n, String value) =>
    switch (value) {
      'automatic' => l10n.showroomAutomatic,
      'manual' => l10n.showroomManual,
      _ => value,
    };

String showroomDriveLabel(AppLocalizations l10n, String drive) =>
    switch (drive) {
      'fwd' => l10n.showroomDriveFwd,
      'rwd' => l10n.showroomDriveRwd,
      'awd' => l10n.showroomDriveAwd,
      _ => drive,
    };

String showroomSortLabel(AppLocalizations l10n, ShowroomSort sort) =>
    switch (sort) {
      ShowroomSort.newest => l10n.sortNewest,
      ShowroomSort.priceAsc => l10n.sortPriceLowHigh,
      ShowroomSort.priceDesc => l10n.sortPriceHighLow,
      ShowroomSort.yearDesc => l10n.showroomSortYear,
      ShowroomSort.mileageAsc => l10n.showroomSortMileage,
    };

/// "New", "Used" or "For rent".
String showroomKindLabel(AppLocalizations l10n, ShowroomCar car) => car.forRent
    ? l10n.showroomForRent
    : car.condition == ShowroomCondition.used
    ? l10n.showroomUsed
    : l10n.showroomNew;

/// "Reserved", "Sold", "Rented"; null while available.
String? showroomCarStatusLabel(AppLocalizations l10n, ShowroomCarStatus s) =>
    switch (s) {
      ShowroomCarStatus.available => null,
      ShowroomCarStatus.reserved => l10n.showroomReserved,
      ShowroomCarStatus.sold => l10n.showroomSold,
      ShowroomCarStatus.rented => l10n.showroomRented,
    };

/// "45,000 km", in the app's language.
String showroomKm(BuildContext context, int km) => context.l10n.showroomKm(
  NumberFormat.decimalPattern('en').format(km),
);

/// A car's price: for sale, its price; for rent, its price a day; none,
/// "Price on request".
String showroomPriceText(AppLocalizations l10n, ShowroomCar car) {
  if (car.forRent) {
    final daily = car.dailyCents;
    return daily == null
        ? l10n.showroomPriceOnRequest
        : l10n.showroomPerDay(formatMoney(daily, car.currency));
  }
  final price = car.priceCents;
  return price == null
      ? l10n.showroomPriceOnRequest
      : formatMoney(price, car.currency);
}

/// "2023 · Toyota Land Cruiser · GXR".
String showroomCarName(ShowroomCar car) =>
    car.year > 0 ? '${car.year} ${car.title}' : car.title;

/// Opens the sign-in, back here once signed in.
void showroomSignIn(BuildContext context, String from) => context.push(
  Uri(path: Paths.signIn, queryParameters: {'from': from}).toString(),
);

/// Saves or stops saving a car, at once, with the sign-in for people
/// signed out.
Future<void> toggleSavedCar(
  BuildContext context,
  WidgetRef ref, {
  required int carId,
  required bool current,
}) async {
  if (!ref.read(authControllerProvider).isSignedIn) {
    showroomSignIn(context, ShowroomPaths.car(carId));
    return;
  }
  try {
    await ref
        .read(showroomSavedOverridesProvider.notifier)
        .toggle(carId, current: current);
  } on ApiException catch (e) {
    if (context.mounted) showMessage(context, e.message);
  }
}

/// The heart on a car's card and page.
class SaveCarButton extends ConsumerWidget {
  const SaveCarButton({
    super.key,
    required this.carId,
    required this.saved,
    this.size = 40,
  });

  final int carId;

  /// What the server last said.
  final bool saved;
  final double size;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final on = ref.watch(showroomSavedOverridesProvider)[carId] ?? saved;
    return Semantics(
      toggled: on,
      child: SquareIconButton(
        icon: AppIcons.favorite,
        label: on ? l10n.showroomUnsave : l10n.showroomSave,
        filled: on,
        size: size,
        iconSize: 20,
        radius: size / 2,
        bordered: false,
        background: p.surface,
        foreground: on ? p.accent : p.text,
        onPressed: () =>
            toggleSavedCar(context, ref, carId: carId, current: on),
      ),
    );
  }
}

/// A small label on a car's photo ("Used", "Featured", "Sold").
class ShowroomTag extends StatelessWidget {
  const ShowroomTag(this.label, {super.key, this.strong = false});

  final String label;

  /// In the brand's colour.
  final bool strong;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: strong ? p.primary : p.surface,
        borderRadius: BorderRadius.circular(8),
      ),
      child: Text(
        label,
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
        style: TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w700,
          color: strong ? p.onPrimary : p.text,
        ),
      ),
    );
  }
}

/// How a state reads: good, waiting, over, or neither.
enum ShowroomTone { good, waiting, over, plain }

/// A state's word in its colour ("Confirmed", "Waiting for payment").
class ShowroomStatusPill extends StatelessWidget {
  const ShowroomStatusPill(this.label, {super.key, required this.tone});

  final String label;
  final ShowroomTone tone;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final (background, foreground) = switch (tone) {
      ShowroomTone.good => (p.successSoft, p.success),
      ShowroomTone.waiting => (p.accentSoft, p.text),
      ShowroomTone.over => (p.surfaceMuted, p.textSecondary),
      ShowroomTone.plain => (p.primarySoft, p.onPrimarySoft),
    };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: background,
        borderRadius: BorderRadius.circular(context.shapes.chip),
      ),
      child: Text(
        label,
        style: TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w700,
          color: foreground,
        ),
      ),
    );
  }
}

/// Year, mileage, fuel and gearbox, as icon and word.
class ShowroomFactsRow extends StatelessWidget {
  const ShowroomFactsRow({super.key, required this.car});

  final ShowroomCar car;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    Widget fact(IconData icon, String text) => Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        AppIcon(icon, size: 16, color: p.textSecondary),
        const SizedBox(width: 4),
        Flexible(
          child: Text(
            text,
            style: TextStyle(fontSize: 13, color: p.textSecondary),
          ),
        ),
      ],
    );
    return Wrap(
      spacing: 14,
      runSpacing: 4,
      children: [
        if (car.year > 0) fact(ShowroomIcons.year, '${car.year}'),
        if (!car.forRent || car.mileageKm > 0)
          fact(ShowroomIcons.mileage, showroomKm(context, car.mileageKm)),
        fact(
          car.fuel == 'electric' ? ShowroomIcons.electric : ShowroomIcons.fuel,
          showroomFuelLabel(l10n, car.fuel),
        ),
        fact(
          ShowroomIcons.transmission,
          showroomTransmissionLabel(l10n, car.transmission),
        ),
      ],
    );
  }
}

/// What a screen reader says for a car's card.
String showroomCarSemantics(BuildContext context, ShowroomCar car) {
  final l10n = context.l10n;
  return [
    showroomCarName(car),
    ?car.trim,
    showroomKindLabel(l10n, car),
    showroomPriceText(l10n, car),
    if (car.negotiable && !car.forRent) l10n.showroomNegotiable,
    ?showroomCarStatusLabel(l10n, car.status),
    showroomKm(context, car.mileageKm),
    showroomFuelLabel(l10n, car.fuel),
    showroomTransmissionLabel(l10n, car.transmission),
  ].join(', ');
}

/// A car in a list: its photo with its kind and state, the heart, its
/// price, name and facts.
class ShowroomCarCard extends StatelessWidget {
  const ShowroomCarCard({super.key, required this.car, this.compact = false});

  final ShowroomCar car;

  /// Smaller, for the similar cars' row.
  final bool compact;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final status = showroomCarStatusLabel(l10n, car.status);
    return AppCard(
      radius: context.shapes.card,
      onTap: () => context.push(ShowroomPaths.car(car.id)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          AspectRatio(
            aspectRatio: compact ? 16 / 10 : 16 / 9,
            child: Stack(
              fit: StackFit.expand,
              children: [
                Semantics(
                  button: true,
                  label: showroomCarSemantics(context, car),
                  excludeSemantics: true,
                  child: AppNetworkImage(
                    url: car.photo,
                    seed: car.id,
                    placeholderIcon: ShowroomIcons.car,
                  ),
                ),
                PositionedDirectional(
                  top: 10,
                  start: 10,
                  end: 56,
                  child: ExcludeSemantics(
                    child: Wrap(
                      spacing: 6,
                      runSpacing: 6,
                      children: [
                        ShowroomTag(showroomKindLabel(l10n, car)),
                        if (car.featured)
                          ShowroomTag(l10n.showroomFeatured, strong: true),
                        if (status != null) ShowroomTag(status, strong: true),
                      ],
                    ),
                  ),
                ),
                PositionedDirectional(
                  top: 6,
                  end: 6,
                  child: SaveCarButton(carId: car.id, saved: car.saved),
                ),
              ],
            ),
          ),
          ExcludeSemantics(
            child: Padding(
              padding: EdgeInsets.fromLTRB(14, 12, 14, compact ? 12 : 14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Flexible(
                        child: Text(
                          showroomPriceText(l10n, car),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            fontSize: compact ? 16 : 18,
                            fontWeight: FontWeight.w800,
                            color: p.text,
                          ),
                        ),
                      ),
                      if (car.negotiable && !car.forRent) ...[
                        const SizedBox(width: 8),
                        Text(
                          l10n.showroomNegotiable,
                          style: TextStyle(fontSize: 12, color: p.link),
                        ),
                      ],
                    ],
                  ),
                  const SizedBox(height: 4),
                  Text(
                    showroomCarName(car),
                    maxLines: compact ? 1 : 2,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w600,
                      color: p.text,
                    ),
                  ),
                  if (car.trim != null && car.trim!.isNotEmpty) ...[
                    const SizedBox(height: 2),
                    Text(
                      car.trim!,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(fontSize: 13, color: p.textSecondary),
                    ),
                  ],
                  if (!compact) ...[
                    const SizedBox(height: 8),
                    ShowroomFactsRow(car: car),
                  ],
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// Car cards one per row on phones and two per row on tablets, loading
/// more near the end.
class ShowroomCarGrid extends StatelessWidget {
  const ShowroomCarGrid({
    super.key,
    required this.cars,
    required this.padding,
    this.loadingMore = false,
    this.onNearEnd,
  });

  final List<ShowroomCar> cars;
  final EdgeInsets padding;
  final bool loadingMore;
  final VoidCallback? onNearEnd;

  @override
  Widget build(BuildContext context) {
    return NotificationListener<ScrollNotification>(
      onNotification: (n) {
        if (n.metrics.extentAfter < 600) onNearEnd?.call();
        return false;
      },
      child: LayoutBuilder(
        builder: (context, box) {
          final columns = box.maxWidth >= 700 ? 2 : 1;
          final rows = (cars.length / columns).ceil();
          return ListView.builder(
            padding: padding,
            physics: const AlwaysScrollableScrollPhysics(),
            itemCount: rows + (loadingMore ? 1 : 0),
            itemBuilder: (context, r) {
              if (r >= rows) return const LoadingMore();
              return Padding(
                padding: EdgeInsets.only(top: r == 0 ? 0 : 14),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    for (var c = 0; c < columns; c++) ...[
                      if (c > 0) const SizedBox(width: 14),
                      Expanded(
                        child: r * columns + c < cars.length
                            ? ShowroomCarCard(
                                key: ValueKey(
                                  'showroom-car-${cars[r * columns + c].id}',
                                ),
                                car: cars[r * columns + c],
                              )
                            : const SizedBox.shrink(),
                      ),
                    ],
                  ],
                ),
              );
            },
          );
        },
      ),
    );
  }
}

/// The header of the showroom's tabs: a big title and optional actions,
/// left out under a Studio page's header (whose title stands for it).
class ShowroomHeader extends StatelessWidget {
  const ShowroomHeader({super.key, required this.title, this.trailing});

  final String title;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    if (StudioScreenScope.hidesTitleOf(context)) {
      return trailing == null
          ? const SizedBox(key: ValueKey('showroom-header-hidden'), height: 4)
          : Padding(
              key: const ValueKey('showroom-header-hidden'),
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 4),
              child: Align(
                alignment: AlignmentDirectional.centerEnd,
                child: trailing,
              ),
            );
    }
    // In the project's premium look: the title large, on the page.
    final premium = SystemScreenArea.lookOf(context) != null;
    return Padding(
      padding: premium
          ? const EdgeInsets.fromLTRB(20, 18, 20, 12)
          : const EdgeInsets.fromLTRB(20, 16, 20, 10),
      child: Row(
        children: [
          Expanded(
            child: Semantics(
              header: true,
              child: Text(
                title,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: premium ? 31 : 24,
                  fontWeight: FontWeight.w800,
                  letterSpacing: premium ? -0.6 : 0,
                  color: p.text,
                ),
              ),
            ),
          ),
          ?trailing,
        ],
      ),
    );
  }
}

/// A part of a page: its heading and what it holds.
class ShowroomSection extends StatelessWidget {
  const ShowroomSection({
    super.key,
    required this.title,
    required this.child,
    this.top = 24,
  });

  final String title;
  final Widget child;
  final double top;

  @override
  Widget build(BuildContext context) => Padding(
    padding: EdgeInsets.only(top: top),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SectionHeader(title: title),
        const SizedBox(height: 10),
        child,
      ],
    ),
  );
}

/// One line of a price or a booking: what, and how much or when. The
/// amount stays whole on its own line when the words are long.
class ShowroomLine extends StatelessWidget {
  const ShowroomLine({
    super.key,
    required this.label,
    required this.value,
    this.strong = false,
    this.note,
  });

  final String label;
  final String value;
  final bool strong;

  /// Under the words, smaller ("Refunded within 7 days of the return").
  final String? note;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final style = TextStyle(
      fontSize: strong ? 16 : 14,
      fontWeight: strong ? FontWeight.w800 : FontWeight.w500,
      color: strong ? p.text : p.textBody,
    );
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 5),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(label, style: style),
                if (note != null)
                  Padding(
                    padding: const EdgeInsets.only(top: 2),
                    child: Text(
                      note!,
                      style: TextStyle(fontSize: 12, color: p.textSecondary),
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(width: 12),
          Text(value, style: style),
        ],
      ),
    );
  }
}

/// A booked car's row: its photo, name and a line under it.
class ShowroomBookedRow extends StatelessWidget {
  const ShowroomBookedRow({
    super.key,
    required this.car,
    required this.line,
    this.trailing,
    this.onTap,
  });

  final ShowroomBookedCar car;
  final String line;
  final Widget? trailing;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return AppCard(
      onTap: onTap,
      padding: const EdgeInsets.all(12),
      child: Row(
        children: [
          AppNetworkImage(
            url: car.photo,
            seed: car.id ?? 0,
            width: 76,
            height: 56,
            radius: 10,
            placeholderIcon: ShowroomIcons.car,
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  car.name,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                    color: p.text,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  line,
                  style: TextStyle(fontSize: 13, color: p.textSecondary),
                ),
                if (trailing != null) ...[
                  const SizedBox(height: 8),
                  trailing!,
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// A phone field, filled with the person's own number.
class ShowroomPhoneField extends ConsumerWidget {
  const ShowroomPhoneField({super.key, required this.controller});

  final TextEditingController controller;

  @override
  Widget build(BuildContext context, WidgetRef ref) => TextField(
    controller: controller,
    keyboardType: TextInputType.phone,
    textDirection: TextDirection.ltr,
    decoration: InputDecoration(
      labelText: context.l10n.showroomYourPhone,
      helperText: context.l10n.showroomPhoneHelp,
    ),
  );
}

/// The person's phone, for a phone field's first text.
String showroomOwnPhone(WidgetRef ref) =>
    ref.read(authControllerProvider).user?.phone ?? '';

/// A list's end above a tab bar floating over the screen (158).
EdgeInsets showroomListPadding(BuildContext context, {double top = 4}) =>
    EdgeInsets.fromLTRB(20, top, 20, endRoom(context, 24));
