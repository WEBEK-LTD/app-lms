import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/services/external_links.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../data/realty_api.dart';
import '../realty_paths.dart';
import '../widgets/panorama.dart';
import '../widgets/realty_widgets.dart';

/// 310 A home: its photos, its rooms all around, what it is, what it costs
/// and how it is paid, where it is, and booking a visit.
class RealtyUnitScreen extends ConsumerWidget {
  const RealtyUnitScreen({super.key, required this.id});

  final int id;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final unit = ref.watch(realtyUnitProvider(id));
    return Scaffold(
      body: switch (unit) {
        AsyncData(:final value) => _Unit(detail: value),
        AsyncError(:final error) => Stack(
          children: [
            Positioned.fill(
              child: ErrorView(
                error: error,
                onRetry: () => ref.invalidate(realtyUnitProvider(id)),
              ),
            ),
            PositionedDirectional(
              top: MediaQuery.paddingOf(context).top + 12,
              start: 16,
              child: const GlassBack(),
            ),
          ],
        ),
        _ => const LoadingView(),
      },
    );
  }
}

class _Unit extends ConsumerWidget {
  const _Unit({required this.detail});

  final RealtyUnitDetail detail;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final config = ref.watch(realtyConfigProvider);
    final d = detail;
    final u = d.unit;
    final free = u.status == RealtyStatus.available;
    final price = realtyPrice(l10n, config, u.status, u.price);
    final top = MediaQuery.paddingOf(context).top;
    return Column(
      children: [
        Expanded(
          child: ClockVeil(
            after: MediaQuery.sizeOf(context).height * 0.4,
            child: ListView(
              padding: EdgeInsets.zero,
              children: [
                Stack(
                  children: [
                    Padding(
                      padding: const EdgeInsets.only(bottom: 46),
                      child: SizedBox(
                        height: MediaQuery.sizeOf(context).height * 0.5,
                        child: PhotoPager(photos: d.photos, seed: u.id),
                      ),
                    ),
                    PositionedDirectional(
                      top: top + 12,
                      start: 16,
                      child: const GlassBack(),
                    ),
                    PositionedDirectional(
                      top: top + 12,
                      end: 16,
                      child: HeartButton(unit: u),
                    ),
                    Positioned(
                      left: 14,
                      right: 14,
                      bottom: 0,
                      child: RiseIn(
                        child: Frosted(
                          strength: 0.9,
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              if ((u.projectName ?? u.city) != null)
                                Text(
                                  [u.projectName, u.city].nonNulls.join(' · '),
                                  style: TextStyle(
                                    fontSize: 15.5,
                                    color: p.textSecondary,
                                  ),
                                ),
                              Text(
                                realtyUnitName(l10n, u),
                                style: TextStyle(
                                  fontSize: 30,
                                  height: 1.18,
                                  fontWeight: FontWeight.w700,
                                  color: p.text,
                                ),
                              ),
                              const SizedBox(height: 8),
                              Row(
                                children: [
                                  Expanded(
                                    child: Text(
                                      price ??
                                          realtyStatusLabel(l10n, u.status),
                                      style: TextStyle(
                                        fontSize: 21,
                                        fontWeight: FontWeight.w700,
                                        color: p.text,
                                      ),
                                    ),
                                  ),
                                  if (u.forRent)
                                    Text(
                                      l10n.realtyForRent,
                                      style: TextStyle(
                                        fontSize: 15,
                                        color: p.textSecondary,
                                      ),
                                    )
                                  else if (free)
                                    _State(status: u.status),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                Padding(
                  padding: readablePadding(context, top: 20, bottom: 30),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      _Facts(unit: u, config: config),
                      if (d.rooms.isNotEmpty) ...[
                        const SizedBox(height: 14),
                        _TourCard(id: u.id, room: d.rooms.first),
                      ],
                      if (d.plan != null && u.price != null)
                        PlanCard(
                          plan: d.plan!,
                          price: u.price!,
                          currency: config.currency,
                        ),
                      if (d.description != null) ...[
                        RealtyHeading(l10n.realtyAbout),
                        Text(
                          d.description!,
                          style: TextStyle(
                            fontSize: 16.5,
                            height: 1.65,
                            color: p.textBody,
                          ),
                        ),
                      ],
                      if (d.video != null) ...[
                        const SizedBox(height: 18),
                        VideoButton(url: d.video!),
                      ],
                      if (d.floorPlan != null) ...[
                        RealtyHeading(l10n.realtyFloorPlan),
                        _FloorPlan(url: d.floorPlan!),
                      ],
                      if (d.features.isNotEmpty) ...[
                        RealtyHeading(l10n.realtyFeatures),
                        FeatureList(d.features),
                      ],
                      const SizedBox(height: 30),
                      PlaceCard(
                        place: [d.address, u.city].nonNulls.join(' · '),
                        lat: d.lat,
                        lng: d.lng,
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
        BottomActionBar(
          child: Row(
            children: [
              if (config.visits && free) ...[
                Expanded(
                  child: PrimaryButton(
                    label: l10n.realtyBookVisit,
                    onPressed: () => context.push(
                      RealtyPaths.visit(unit: u.id, project: u.projectId),
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                SquareIconButton(
                  icon: RealtyIcons.ask,
                  label: l10n.realtyAsk,
                  size: 56,
                  radius: 22,
                  bordered: false,
                  background: p.accentSoft,
                  foreground: p.primary,
                  onPressed: () => _ask(context, ref),
                ),
              ] else
                Expanded(
                  child: PrimaryButton(
                    label: l10n.realtyAsk,
                    onPressed: () => _ask(context, ref),
                  ),
                ),
            ],
          ),
        ),
      ],
    );
  }

  void _ask(BuildContext context, WidgetRef ref) => askOffice(
    context,
    ref,
    unit: detail.unit.id,
    from: RealtyPaths.unit(detail.unit.id),
  );
}

class _State extends StatelessWidget {
  const _State({required this.status});

  final RealtyStatus status;

  @override
  Widget build(BuildContext context) => Row(
    mainAxisSize: MainAxisSize.min,
    children: [
      Container(
        width: 9,
        height: 9,
        decoration: BoxDecoration(
          color: realtyStatusColor(status),
          shape: BoxShape.circle,
        ),
      ),
      const SizedBox(width: 7),
      Text(
        realtyStatusLabel(context.l10n, status),
        style: TextStyle(fontSize: 15, color: context.palette.textSecondary),
      ),
    ],
  );
}

class _Facts extends StatelessWidget {
  const _Facts({required this.unit, required this.config});

  final RealtyUnit unit;
  final RealtyConfig config;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final facts = [
      if (unit.area case final area?)
        (
          RealtyIcons.area,
          realtyAreaText(l10n, config, area),
          l10n.realtyAreaLabel,
        ),
      if (unit.bedrooms case final n? when n > 0)
        (RealtyIcons.bed, '$n', l10n.realtyBedroomsLabel),
      if (unit.bathrooms case final n? when n > 0)
        (RealtyIcons.bath, '$n', l10n.realtyBathroomsLabel),
      if (unit.floor case final n?)
        (RealtyIcons.stairs, n == 0 ? 'G' : '$n', l10n.realtyFloorLabel),
    ];
    if (facts.isEmpty) return const SizedBox.shrink();
    return LayoutBuilder(
      builder: (context, box) {
        // Two in a row where four don't fit with their words whole.
        final each = box.maxWidth < 420 && facts.length > 2
            ? (box.maxWidth - 10) / 2
            : (box.maxWidth - 10 * (facts.length - 1)) / facts.length;
        return Wrap(
          spacing: 10,
          runSpacing: 10,
          children: [
            for (final (icon, value, label) in facts)
              Container(
                width: each.floorToDouble(),
                padding: const EdgeInsets.fromLTRB(18, 16, 14, 16),
                decoration: BoxDecoration(
                  color: p.surface,
                  borderRadius: BorderRadius.circular(24),
                ),
                child: MergeSemantics(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      AppIcon(icon, size: 24, color: p.primary),
                      const SizedBox(height: 10),
                      Text(
                        value,
                        style: TextStyle(
                          fontSize: 20,
                          height: 1.2,
                          fontWeight: FontWeight.w700,
                          color: p.text,
                        ),
                      ),
                      Text(
                        label,
                        style: TextStyle(fontSize: 14, color: p.textSecondary),
                      ),
                    ],
                  ),
                ),
              ),
          ],
        );
      },
    );
  }
}

/// The way into the rooms: the first one, already turning.
class _TourCard extends StatelessWidget {
  const _TourCard({required this.id, required this.room});

  final int id;
  final RealtyRoom room;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    void open() => context.push(RealtyPaths.tour(id));
    return Semantics(
      button: true,
      label: l10n.realtyTour,
      excludeSemantics: true,
      onTap: open,
      child: GestureDetector(
        onTap: open,
        child: ClipRRect(
          borderRadius: BorderRadius.circular(realtyCard),
          child: SizedBox(
            height: 230,
            child: Stack(
              fit: StackFit.expand,
              children: [
                Panorama(image: NetworkImage(room.picture), touch: false),
                PositionedDirectional(
                  start: 14,
                  bottom: 14,
                  child: Frosted(
                    radius: 22,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 16,
                      vertical: 10,
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        AppIcon(RealtyIcons.tour, size: 22, color: p.text),
                        const SizedBox(width: 8),
                        Text(
                          l10n.realtyTour,
                          style: TextStyle(
                            fontSize: 17,
                            fontWeight: FontWeight.w700,
                            color: p.text,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// The instalments, moved by the person: more down, or fewer years.
class PlanCard extends StatefulWidget {
  const PlanCard({
    super.key,
    required this.plan,
    required this.price,
    required this.currency,
  });

  final RealtyPlan plan;
  final int price;
  final String currency;

  @override
  State<PlanCard> createState() => _PlanCardState();
}

class _PlanCardState extends State<PlanCard> {
  late int _down = widget.plan.downPercent;
  late int _years = widget.plan.years;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final plan = widget.plan;
    final s = realtySchedule(
      widget.price,
      downPercent: _down,
      years: _years,
      everyMonths: plan.everyMonths,
    );
    final every = switch (plan.everyMonths) {
      1 => l10n.realtyEvery1,
      6 => l10n.realtyEvery6,
      12 => l10n.realtyEvery12,
      _ => l10n.realtyEvery3,
    };
    String money(int cents) => realtyMoney(l10n, cents, widget.currency);
    // From the office's own down payment up, in steps of five.
    final most = plan.downPercent >= 70 ? plan.downPercent : 70;
    final steps = (most - plan.downPercent + 4) ~/ 5;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        RealtyHeading(l10n.realtyInstalments),
        Container(
          padding: const EdgeInsets.all(22),
          decoration: BoxDecoration(
            color: p.surface,
            borderRadius: BorderRadius.circular(realtyCard),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                money(s.each),
                style: TextStyle(
                  fontSize: 34,
                  height: 1.1,
                  fontWeight: FontWeight.w700,
                  color: p.text,
                ),
              ),
              Text(
                '$every · ${l10n.realtyOverYears(_years)}',
                style: TextStyle(fontSize: 16, color: p.textSecondary),
              ),
              const SizedBox(height: 18),
              Wrap(
                alignment: WrapAlignment.spaceBetween,
                spacing: 12,
                children: [
                  Text(
                    l10n.realtyDown,
                    style: TextStyle(fontSize: 16, color: p.text),
                  ),
                  Text(
                    '${money(s.down)} · $_down%',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                      color: p.text,
                    ),
                  ),
                ],
              ),
              if (steps > 0)
                Slider(
                  value: _down.toDouble(),
                  min: plan.downPercent.toDouble(),
                  max: (plan.downPercent + steps * 5).toDouble(),
                  divisions: steps,
                  label: '$_down%',
                  semanticFormatterCallback: (v) =>
                      '${l10n.realtyDown} ${v.round()}%',
                  onChanged: (v) => setState(() => _down = v.round()),
                ),
              if (plan.years > 1) ...[
                const SizedBox(height: 6),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    for (final y in {
                      for (var k = 1; k <= 4; k++) (plan.years * k / 4).ceil(),
                    })
                      CalmChip(
                        label: l10n.realtyOverYears(y),
                        selected: y == _years,
                        onCard: true,
                        onTap: () => setState(() => _years = y),
                      ),
                  ],
                ),
              ],
              const SizedBox(height: 14),
              Text(
                l10n.realtyPlanNote,
                style: TextStyle(
                  fontSize: 14,
                  height: 1.4,
                  color: p.textSecondary,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _FloorPlan extends StatelessWidget {
  const _FloorPlan({required this.url});

  final String url;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    label: context.l10n.realtyFloorPlan,
    child: GestureDetector(
      onTap: () => showDialog<void>(
        context: context,
        builder: (context) => Dialog.fullscreen(
          backgroundColor: Colors.white,
          child: Stack(
            children: [
              Positioned.fill(
                child: InteractiveViewer(
                  maxScale: 6,
                  child: AppNetworkImage(url: url, fit: BoxFit.contain),
                ),
              ),
              PositionedDirectional(
                top: MediaQuery.paddingOf(context).top + 12,
                end: 16,
                child: GlassButton(
                  icon: AppIcons.close,
                  label: context.l10n.close,
                  onPressed: () => Navigator.pop(context),
                ),
              ),
            ],
          ),
        ),
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(realtyCard),
        child: ColoredBox(
          color: Colors.white,
          child: AspectRatio(
            aspectRatio: 1.2,
            child: AppNetworkImage(url: url, fit: BoxFit.contain),
          ),
        ),
      ),
    ),
  );
}

/// Photos swiped through, with where one is among them.
class PhotoPager extends StatefulWidget {
  const PhotoPager({super.key, required this.photos, this.seed = 0});

  final List<String> photos;
  final int seed;

  @override
  State<PhotoPager> createState() => _PhotoPagerState();
}

class _PhotoPagerState extends State<PhotoPager> {
  int _at = 0;

  @override
  Widget build(BuildContext context) {
    final photos = widget.photos;
    if (photos.isEmpty) {
      return AppNetworkImage(
        url: null,
        seed: widget.seed,
        placeholderIcon: RealtyIcons.building,
      );
    }
    return Stack(
      fit: StackFit.expand,
      children: [
        PageView.builder(
          itemCount: photos.length,
          onPageChanged: (i) => setState(() => _at = i),
          itemBuilder: (context, i) =>
              DriftingPhoto(url: photos[i], seed: widget.seed + i),
        ),
        if (photos.length > 1)
          PositionedDirectional(
            end: 18,
            bottom: 60,
            child: Frosted(
              radius: 14,
              padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 4),
              child: Text(
                '${_at + 1} / ${photos.length}',
                textDirection: TextDirection.ltr,
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w700,
                  color: context.palette.text,
                ),
              ),
            ),
          ),
      ],
    );
  }
}

class FeatureList extends StatelessWidget {
  const FeatureList(this.features, {super.key});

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
            padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 11),
            decoration: BoxDecoration(
              color: p.surface,
              borderRadius: BorderRadius.circular(realtyChip),
            ),
            child: Text(f, style: TextStyle(fontSize: 15.5, color: p.text)),
          ),
      ],
    );
  }
}

class VideoButton extends ConsumerWidget {
  const VideoButton({super.key, required this.url});

  final String url;

  @override
  Widget build(BuildContext context, WidgetRef ref) => Align(
    alignment: AlignmentDirectional.centerStart,
    child: CalmButton(
      icon: AppIcons.playCircle,
      label: context.l10n.realtyVideo,
      onPressed: () => ref.read(openExternalProvider)(url),
    ),
  );
}

/// Where it is, opened in the phone's own maps.
class PlaceCard extends ConsumerWidget {
  const PlaceCard({super.key, required this.place, this.lat, this.lng});

  final String place;
  final double? lat;
  final double? lng;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    if (place.isEmpty && lat == null) return const SizedBox.shrink();
    final p = context.palette;
    final l10n = context.l10n;
    final where = lat != null && lng != null ? '$lat,$lng' : place;
    return Container(
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(
        color: p.surface,
        borderRadius: BorderRadius.circular(realtyCard),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            l10n.realtyLocation,
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.w700,
              color: p.text,
            ),
          ),
          if (place.isNotEmpty)
            Text(
              place,
              style: TextStyle(
                fontSize: 16,
                height: 1.5,
                color: p.textSecondary,
              ),
            ),
          const SizedBox(height: 14),
          CalmButton(
            icon: RealtyIcons.map,
            label: l10n.realtyOpenMap,
            onPressed: () => ref.read(openExternalProvider)(
              'https://www.google.com/maps/search/?api=1&query=${Uri.encodeComponent(where)}',
            ),
          ),
        ],
      ),
    );
  }
}
