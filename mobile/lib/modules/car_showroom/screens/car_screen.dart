import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/format/dates.dart';
import '../../../core/format/money.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/services/external_links.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../data/showroom_providers.dart';
import '../showroom_paths.dart';
import '../widgets/showroom_widgets.dart';

/// 260 A car's page: its photos, price, specs, features, a used car's
/// inspection, the monthly estimate, the showroom, cars like it, and what
/// the person can do: ask, book a test drive, or rent it.
class ShowroomCarScreen extends ConsumerWidget {
  const ShowroomCarScreen({super.key, required this.carId});

  final int carId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final car = ref.watch(showroomCarProvider(carId));
    Future<void> refresh() => ref.refresh(showroomCarProvider(carId).future);
    return Scaffold(
      body: switch (car) {
        AsyncData(:final value) => _CarBody(car: value, onRefresh: refresh),
        AsyncError(:final error) => SafeArea(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Padding(
                padding: EdgeInsetsDirectional.fromSTEB(16, 8, 16, 0),
                child: AppBackButton(),
              ),
              Expanded(
                child: ErrorView(error: error, onRetry: refresh),
              ),
            ],
          ),
        ),
        _ => SkeletonDetail(label: context.l10n.showroomLoadingCar),
      },
    );
  }
}

class _CarBody extends ConsumerWidget {
  const _CarBody({required this.car, required this.onRefresh});

  final ShowroomCarDetail car;
  final Future<void> Function() onRefresh;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final config = ref.watch(showroomConfigProvider);
    final c = car.car;
    final status = showroomCarStatusLabel(l10n, c.status);
    final rentable = c.forRent && car.canRent && config.rentals != null;
    final testDrive =
        !c.forRent && car.canTestDrive && config.testDrives != null;
    final ask = car.canInquire && config.inquiries;

    final specs = <(IconData, String, String)>[
      if (c.year > 0) (ShowroomIcons.year, '${c.year}', l10n.showroomYear),
      (
        ShowroomIcons.mileage,
        showroomKm(context, c.mileageKm),
        l10n.showroomMileage,
      ),
      (
        c.fuel == 'electric' ? ShowroomIcons.electric : ShowroomIcons.fuel,
        showroomFuelLabel(l10n, c.fuel),
        l10n.showroomFuel,
      ),
      (
        ShowroomIcons.transmission,
        showroomTransmissionLabel(l10n, c.transmission),
        l10n.showroomTransmission,
      ),
      (ShowroomIcons.body, showroomBodyLabel(l10n, c.body), l10n.showroomBody),
      if (car.drive != null)
        (
          ShowroomIcons.drive,
          showroomDriveLabel(l10n, car.drive!),
          l10n.showroomDrive,
        ),
      if (car.engine != null)
        (ShowroomIcons.engine, car.engine!, l10n.showroomEngine),
      if (car.horsepower != null)
        (
          ShowroomIcons.engine,
          l10n.showroomHorsepower(car.horsepower!),
          l10n.showroomPower,
        ),
      if (car.seats != null)
        (ShowroomIcons.seats, '${car.seats}', l10n.showroomSeats),
      if (car.doors != null)
        (ShowroomIcons.doors, '${car.doors}', l10n.showroomDoors),
      if (c.colour != null)
        (ShowroomIcons.colour, c.colour!, l10n.showroomColour),
      if (car.warrantyMonths != null && car.warrantyMonths! > 0)
        (
          ShowroomIcons.warranty,
          l10n.showroomMonths(car.warrantyMonths!),
          l10n.showroomWarranty,
        ),
    ];

    return Column(
      children: [
        Expanded(
          child: RefreshIndicator(
            onRefresh: onRefresh,
            child: ListView(
              padding: EdgeInsets.zero,
              children: [
                _Gallery(car: car),
                Padding(
                  padding: readablePadding(context, top: 18, bottom: 24),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Wrap(
                        spacing: 8,
                        runSpacing: 6,
                        children: [
                          ShowroomStatusPill(
                            showroomKindLabel(l10n, c),
                            tone: ShowroomTone.plain,
                          ),
                          if (status != null)
                            ShowroomStatusPill(
                              status,
                              tone: ShowroomTone.over,
                            ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      Semantics(
                        header: true,
                        child: Text(
                          showroomCarName(c),
                          style: TextStyle(
                            fontSize: 22,
                            fontWeight: FontWeight.w800,
                            color: p.text,
                          ),
                        ),
                      ),
                      if (c.trim != null && c.trim!.isNotEmpty) ...[
                        const SizedBox(height: 2),
                        Text(
                          c.trim!,
                          style: TextStyle(
                            fontSize: 15,
                            color: p.textSecondary,
                          ),
                        ),
                      ],
                      const SizedBox(height: 10),
                      _Price(car: c),
                      if (c.reference != null && c.reference!.isNotEmpty) ...[
                        const SizedBox(height: 4),
                        Text(
                          l10n.showroomStockNumber(c.reference!),
                          style: TextStyle(
                            fontSize: 13,
                            color: p.textTertiary,
                          ),
                        ),
                      ],
                      if (car.finance != null && !c.forRent)
                        ShowroomSection(
                          title: l10n.showroomFinanceTitle,
                          child: _Finance(
                            finance: car.finance!,
                            currency: c.currency,
                          ),
                        ),
                      if (c.forRent && config.rentals == null)
                        Padding(
                          padding: const EdgeInsets.only(top: 16),
                          child: _Note(
                            icon: ShowroomIcons.call,
                            text: l10n.showroomRentByCall,
                          ),
                        ),
                      ShowroomSection(
                        title: l10n.showroomSpecs,
                        child: _Specs(specs: specs),
                      ),
                      if (car.features.isNotEmpty)
                        ShowroomSection(
                          title: l10n.showroomFeatures,
                          child: _Features(features: car.features),
                        ),
                      if (car.inspection != null)
                        ShowroomSection(
                          title: l10n.showroomInspection,
                          child: _Inspection(inspection: car.inspection!),
                        ),
                      if (car.description != null &&
                          car.description!.trim().isNotEmpty)
                        ShowroomSection(
                          title: l10n.description,
                          child: Text(
                            car.description!.trim(),
                            style: TextStyle(
                              fontSize: 15,
                              height: 1.5,
                              color: p.textBody,
                            ),
                          ),
                        ),
                      ShowroomSection(
                        title: l10n.showroomVisit,
                        child: ShowroomPlaceCard(place: config.place),
                      ),
                      if (car.similar.isNotEmpty)
                        ShowroomSection(
                          title: l10n.showroomSimilar,
                          child: _Similar(cars: car.similar),
                        ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
        if (rentable || testDrive || ask)
          BottomActionBar(
            child: _Actions(
              car: c,
              ask: ask,
              testDrive: testDrive,
              rent: rentable,
            ),
          ),
      ],
    );
  }
}

/// The bar's buttons: the main one (rent, or book a test drive) and asking.
class _Actions extends ConsumerWidget {
  const _Actions({
    required this.car,
    required this.ask,
    required this.testDrive,
    required this.rent,
  });

  final ShowroomCar car;
  final bool ask;
  final bool testDrive;
  final bool rent;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final main = rent
        ? PrimaryButton(
            label: l10n.showroomRentThis,
            icon: ShowroomIcons.key,
            onPressed: () => context.push(ShowroomPaths.rentCar(car.id)),
          )
        : testDrive
        ? PrimaryButton(
            label: l10n.showroomBookTestDrive,
            icon: ShowroomIcons.testDrive,
            onPressed: () => context.push(ShowroomPaths.testDrive(car.id)),
          )
        : null;
    final question = ask
        ? (main == null
              ? PrimaryButton(
                  label: l10n.showroomAsk,
                  icon: ShowroomIcons.inquiry,
                  onPressed: () => openShowroomInquiry(context, ref, car: car),
                )
              : SecondaryButton(
                  label: l10n.showroomAsk,
                  icon: ShowroomIcons.inquiry,
                  height: 56,
                  onPressed: () => openShowroomInquiry(context, ref, car: car),
                ))
        : null;
    final buttons = [?question, ?main];
    if (buttons.length == 1) return buttons.single;
    // Side by side when the words fit; one above the other with large text.
    final large = MediaQuery.textScalerOf(context).scale(16) > 22;
    return LayoutBuilder(
      builder: (context, box) => large || box.maxWidth < 320
          ? Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [main!, const SizedBox(height: 8), question!],
            )
          : Row(
              children: [
                Expanded(flex: 2, child: question!),
                const SizedBox(width: 10),
                Expanded(flex: 3, child: main!),
              ],
            ),
    );
  }
}

/// A car for sale's price (and whether it's negotiable), or a car for
/// rent's price a day and a week.
class _Price extends StatelessWidget {
  const _Price({required this.car});

  final ShowroomCar car;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final weekly = car.weeklyCents;
    return Wrap(
      crossAxisAlignment: WrapCrossAlignment.center,
      spacing: 10,
      runSpacing: 6,
      children: [
        Text(
          showroomPriceText(l10n, car),
          style: TextStyle(
            fontSize: 24,
            fontWeight: FontWeight.w800,
            color: p.text,
          ),
        ),
        if (car.negotiable && !car.forRent)
          ShowroomStatusPill(
            l10n.showroomNegotiable,
            tone: ShowroomTone.waiting,
          ),
        if (car.forRent && weekly != null)
          Text(
            l10n.showroomPerWeek(formatMoney(weekly, car.currency)),
            style: TextStyle(fontSize: 14, color: p.textSecondary),
          ),
      ],
    );
  }
}

class _Gallery extends StatefulWidget {
  const _Gallery({required this.car});

  final ShowroomCarDetail car;

  @override
  State<_Gallery> createState() => _GalleryState();
}

class _GalleryState extends State<_Gallery> {
  int _index = 0;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final car = widget.car;
    final photos = car.photos.isNotEmpty ? car.photos : [?car.car.photo];
    final top = MediaQuery.paddingOf(context).top;
    return AspectRatio(
      aspectRatio: MediaQuery.sizeOf(context).width >= 600 ? 16 / 9 : 4 / 3,
      child: Stack(
        fit: StackFit.expand,
        children: [
          if (photos.isEmpty)
            AppNetworkImage(
              url: null,
              seed: car.id,
              placeholderIcon: ShowroomIcons.car,
            )
          else
            Semantics(
              label: l10n.photoOf(_index + 1, photos.length),
              child: PageView.builder(
                itemCount: photos.length,
                onPageChanged: (i) => setState(() => _index = i),
                itemBuilder: (context, i) => AppNetworkImage(
                  url: photos[i],
                  seed: car.id + i,
                  placeholderIcon: ShowroomIcons.car,
                ),
              ),
            ),
          PositionedDirectional(
            top: top + 8,
            start: 16,
            child: const AppBackButton(),
          ),
          PositionedDirectional(
            top: top + 8,
            end: 16,
            child: SaveCarButton(carId: car.id, saved: car.car.saved, size: 44),
          ),
          if (photos.length > 1)
            PositionedDirectional(
              bottom: 12,
              end: 16,
              child: ExcludeSemantics(
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 4,
                  ),
                  decoration: BoxDecoration(
                    color: const Color(0xA60E0D24),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Text(
                    '${_index + 1} / ${photos.length}',
                    textDirection: TextDirection.ltr,
                    style: const TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: Colors.white,
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// The specs, two or three to a row.
class _Specs extends StatelessWidget {
  const _Specs({required this.specs});

  final List<(IconData, String, String)> specs;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return LayoutBuilder(
      builder: (context, box) {
        const spacing = 10.0;
        // 158 One to a row with large text, so no value is cut.
        final large = MediaQuery.textScalerOf(context).scale(15) > 22;
        final columns = large ? 1 : (box.maxWidth >= 560 ? 3 : 2);
        final width = (box.maxWidth - spacing * (columns - 1)) / columns;
        return Wrap(
          spacing: spacing,
          runSpacing: spacing,
          children: [
            for (final (icon, value, label) in specs)
              SizedBox(
                width: width,
                child: Semantics(
                  label: '$label: $value',
                  excludeSemantics: true,
                  child: Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: p.surface,
                      border: Border.all(color: p.border),
                      borderRadius: BorderRadius.circular(context.shapes.r(12)),
                    ),
                    child: Row(
                      children: [
                        AppIcon(icon, size: 20, color: p.text),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                value,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  fontSize: 15,
                                  fontWeight: FontWeight.w700,
                                  color: p.text,
                                ),
                              ),
                              Text(
                                label,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  fontSize: 12,
                                  color: p.textSecondary,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
          ],
        );
      },
    );
  }
}

class _Features extends StatelessWidget {
  const _Features({required this.features});

  final List<String> features;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Wrap(
      spacing: 8,
      runSpacing: 8,
      children: [
        for (final f in features)
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
            decoration: BoxDecoration(
              color: p.surfaceMuted,
              border: Border.all(color: p.border),
              borderRadius: BorderRadius.circular(context.shapes.chip),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                AppIcon(AppIcons.check, size: 16, color: p.success),
                const SizedBox(width: 6),
                Flexible(
                  child: Text(
                    f,
                    style: TextStyle(fontSize: 13, color: p.text),
                  ),
                ),
              ],
            ),
          ),
      ],
    );
  }
}

/// A score out of 100 as a bar, in the brand's colour.
class _ScoreBar extends StatelessWidget {
  const _ScoreBar({required this.score});

  final int score;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return ClipRRect(
      borderRadius: BorderRadius.circular(4),
      child: LinearProgressIndicator(
        value: score.clamp(0, 100) / 100,
        minHeight: 6,
        color: score >= 80 ? p.success : p.primary,
        backgroundColor: p.surfaceMuted,
      ),
    );
  }
}

/// A used car's inspection at the showroom: its score, each part and the
/// notes.
class _Inspection extends StatelessWidget {
  const _Inspection({required this.inspection});

  final ShowroomInspection inspection;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final date = inspection.date;
    return AppCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              AppIcon(ShowroomIcons.inspection, size: 28, color: p.success),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      l10n.showroomScore(inspection.score),
                      style: TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w800,
                        color: p.text,
                      ),
                    ),
                    if (date != null)
                      Text(
                        l10n.showroomInspectedOn(isoDayLabel(date)),
                        style: TextStyle(
                          fontSize: 13,
                          color: p.textSecondary,
                        ),
                      ),
                  ],
                ),
              ),
            ],
          ),
          for (final part in inspection.parts) ...[
            const SizedBox(height: 12),
            Semantics(
              label: '${part.name}: ${l10n.showroomScore(part.score)}',
              excludeSemantics: true,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          part.name,
                          style: TextStyle(fontSize: 14, color: p.text),
                        ),
                      ),
                      Text(
                        '${part.score}',
                        textDirection: TextDirection.ltr,
                        style: TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w700,
                          color: p.text,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 6),
                  _ScoreBar(score: part.score),
                ],
              ),
            ),
          ],
          if (inspection.notes != null &&
              inspection.notes!.trim().isNotEmpty) ...[
            const SizedBox(height: 14),
            Text(
              inspection.notes!.trim(),
              style: TextStyle(fontSize: 14, height: 1.5, color: p.textBody),
            ),
          ],
        ],
      ),
    );
  }
}

/// The monthly estimate for each term, with the down payment and the rate:
/// an estimate, not a finance offer.
class _Finance extends StatefulWidget {
  const _Finance({required this.finance, required this.currency});

  final ShowroomCarFinance finance;
  final String currency;

  @override
  State<_Finance> createState() => _FinanceState();
}

class _FinanceState extends State<_Finance> {
  late int _term = widget.finance.terms.isEmpty
      ? 0
      : widget.finance.terms.length - 1;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final f = widget.finance;
    if (f.terms.isEmpty) return const SizedBox.shrink();
    final chosen = f.terms[_term.clamp(0, f.terms.length - 1)];
    return AppCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            l10n.showroomPerMonth(
              formatMoney(chosen.monthlyCents, widget.currency),
            ),
            style: TextStyle(
              fontSize: 22,
              fontWeight: FontWeight.w800,
              color: p.text,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            l10n.showroomFinanceLine(
              formatMoney(f.downCents, widget.currency),
              '${f.downPercent}',
              f.ratePercent == f.ratePercent.roundToDouble()
                  ? f.ratePercent.toStringAsFixed(0)
                  : f.ratePercent.toStringAsFixed(1),
            ),
            style: TextStyle(fontSize: 13, color: p.textSecondary),
          ),
          const SizedBox(height: 12),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (var i = 0; i < f.terms.length; i++)
                PillChip(
                  label: l10n.showroomMonths(f.terms[i].months),
                  selected: i == _term,
                  onTap: () => setState(() => _term = i),
                ),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            l10n.showroomFinanceNote,
            style: TextStyle(fontSize: 12, color: p.textTertiary),
          ),
        ],
      ),
    );
  }
}

class _Note extends StatelessWidget {
  const _Note({required this.icon, required this.text});

  final IconData icon;
  final String text;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: p.surfaceMuted,
        borderRadius: BorderRadius.circular(context.shapes.r(12)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          AppIcon(icon, size: 20, color: p.textSecondary),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              text,
              style: TextStyle(fontSize: 14, height: 1.4, color: p.textBody),
            ),
          ),
        ],
      ),
    );
  }
}

/// The showroom: where it is, its hours, and calling or messaging it.
class ShowroomPlaceCard extends StatelessWidget {
  const ShowroomPlaceCard({super.key, required this.place});

  final ShowroomPlace place;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final where = place.where;
    final closed = [
      for (final day in place.closedDays) weekdayName(day == 0 ? 7 : day),
    ];
    final buttons = [
      if (place.phone != null)
        SecondaryButton(
          label: l10n.call,
          icon: ShowroomIcons.call,
          height: 48,
          onPressed: () => openExternal('tel:${place.phone}'),
        ),
      if (place.whatsapp != null)
        SecondaryButton(
          label: l10n.whatsapp,
          icon: AppIcons.chat,
          height: 48,
          onPressed: () => openExternal(whatsappLink(place.whatsapp!)),
        ),
      if (place.lat != null && place.lng != null)
        SecondaryButton(
          label: l10n.openInMaps,
          icon: AppIcons.location,
          height: 48,
          onPressed: () => openExternal(
            'https://www.google.com/maps/search/?api=1&query='
            '${place.lat},${place.lng}',
          ),
        ),
    ];
    Widget line(IconData icon, String text) => Padding(
      padding: const EdgeInsets.only(top: 6),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          AppIcon(icon, size: 18, color: p.textSecondary),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              text,
              style: TextStyle(fontSize: 14, height: 1.4, color: p.textBody),
            ),
          ),
        ],
      ),
    );
    return AppCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (place.name != null)
            Text(
              place.name!,
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w700,
                color: p.text,
              ),
            ),
          if (where != null) line(AppIcons.location, where),
          line(
            AppIcons.schedule,
            l10n.showroomHours(ltrTime(place.opens), ltrTime(place.closes)),
          ),
          if (closed.isNotEmpty)
            line(ShowroomIcons.busy, l10n.showroomClosedOn(closed.join(', '))),
          if (buttons.isNotEmpty) ...[
            const SizedBox(height: 12),
            LayoutBuilder(
              builder: (context, box) {
                final perRow = box.maxWidth >= 130.0 * buttons.length
                    ? buttons.length
                    : 1;
                final width = (box.maxWidth - 8 * (perRow - 1)) / perRow;
                return Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    for (final b in buttons) SizedBox(width: width, child: b),
                  ],
                );
              },
            ),
          ],
        ],
      ),
    );
  }
}

/// A clock time ("09:00") kept left to right in right-to-left text.
String ltrTime(String time) => '⁦$time⁩';

class _Similar extends StatelessWidget {
  const _Similar({required this.cars});

  final List<ShowroomCar> cars;

  @override
  Widget build(BuildContext context) {
    final height = 170 + MediaQuery.textScalerOf(context).scale(80);
    return SizedBox(
      height: height,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        clipBehavior: Clip.none,
        itemCount: cars.length,
        separatorBuilder: (_, _) => const SizedBox(width: 12),
        itemBuilder: (context, i) => SizedBox(
          width: 250,
          child: Align(
            alignment: AlignmentDirectional.topStart,
            child: ShowroomCarCard(car: cars[i], compact: true),
          ),
        ),
      ),
    );
  }
}

/// Asks about [car] (or the showroom): a question, a quote or a call back.
/// Signed out, the sign-in first.
Future<void> openShowroomInquiry(
  BuildContext context,
  WidgetRef ref, {
  ShowroomCar? car,
}) async {
  if (!ref.read(authControllerProvider).isSignedIn) {
    showroomSignIn(
      context,
      car == null ? ShowroomPaths.cars : ShowroomPaths.car(car.id),
    );
    return;
  }
  final sent = await showModalBottomSheet<ShowroomInquiry>(
    context: context,
    isScrollControlled: true,
    showDragHandle: true,
    backgroundColor: context.palette.surface,
    builder: (context) => ShowroomInquirySheet(car: car),
  );
  if (sent != null && context.mounted) {
    ref.invalidate(showroomInquiriesProvider);
    showMessage(context, context.l10n.showroomInquirySent);
  }
}

/// The inquiry's kind, words and phone. Pops with the inquiry sent.
class ShowroomInquirySheet extends ConsumerStatefulWidget {
  const ShowroomInquirySheet({super.key, this.car});

  final ShowroomCar? car;

  @override
  ConsumerState<ShowroomInquirySheet> createState() =>
      _ShowroomInquirySheetState();
}

class _ShowroomInquirySheetState extends ConsumerState<ShowroomInquirySheet> {
  ShowroomInquiryKind _kind = ShowroomInquiryKind.question;
  late final _text = TextEditingController(
    text: widget.car == null
        ? ''
        : context.l10n.showroomInquiryTemplate(showroomCarName(widget.car!)),
  );
  late final _phone = TextEditingController(text: showroomOwnPhone(ref));
  bool _sending = false;
  String? _error;

  @override
  void dispose() {
    _text.dispose();
    _phone.dispose();
    super.dispose();
  }

  Future<void> _send() async {
    final text = _text.text.trim();
    if (_sending) return;
    if (text.isEmpty && _kind == ShowroomInquiryKind.question) {
      setState(() => _error = context.l10n.showroomWriteQuestion);
      return;
    }
    setState(() {
      _sending = true;
      _error = null;
    });
    try {
      final phone = _phone.text.trim();
      final inquiry = await ref
          .read(showroomApiProvider)
          .sendInquiry(
            kind: _kind,
            message: text,
            carId: widget.car?.id,
            phone: phone.isEmpty ? null : phone,
          );
      if (mounted) Navigator.of(context).pop(inquiry);
    } on ApiException catch (e) {
      if (mounted) {
        setState(() {
          _sending = false;
          _error = e.message;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final car = widget.car;
    return SafeArea(
      child: Padding(
        padding: EdgeInsets.fromLTRB(
          20,
          0,
          20,
          16 + MediaQuery.viewInsetsOf(context).bottom,
        ),
        child: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                l10n.showroomAskTitle,
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.w700,
                  color: p.text,
                ),
              ),
              if (car != null) ...[
                const SizedBox(height: 4),
                Text(
                  showroomCarName(car),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(fontSize: 14, color: p.textSecondary),
                ),
              ],
              const SizedBox(height: 14),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (final kind in ShowroomInquiryKind.values)
                    PillChip(
                      label: showroomInquiryKindLabel(l10n, kind),
                      selected: _kind == kind,
                      onTap: () => setState(() => _kind = kind),
                    ),
                ],
              ),
              const SizedBox(height: 14),
              TextField(
                controller: _text,
                minLines: 3,
                maxLines: 6,
                maxLength: 2000,
                textCapitalization: TextCapitalization.sentences,
                decoration: InputDecoration(
                  hintText: l10n.writeMessage,
                  errorText: _error,
                ),
              ),
              const SizedBox(height: 8),
              ShowroomPhoneField(controller: _phone),
              const SizedBox(height: 16),
              PrimaryButton(
                label: l10n.send,
                icon: AppIcons.send,
                loading: _sending,
                onPressed: _send,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// "Question", "Quote" or "Call me back".
String showroomInquiryKindLabel(
  AppLocalizations l10n,
  ShowroomInquiryKind kind,
) => switch (kind) {
  ShowroomInquiryKind.question => l10n.showroomKindQuestion,
  ShowroomInquiryKind.quote => l10n.showroomKindQuote,
  ShowroomInquiryKind.callBack => l10n.showroomKindCallBack,
};
