import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../data/realty_api.dart';
import '../realty_paths.dart';
import '../widgets/realty_widgets.dart';
import 'unit_screen.dart' show PlaceCard, PhotoPager, FeatureList, VideoButton;

/// 310 A project: its building's picture whose storeys are tapped (or its
/// photos), the homes of the storey chosen, then all there is to know.
class RealtyProjectScreen extends ConsumerWidget {
  const RealtyProjectScreen({super.key, required this.id});

  final int id;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final project = ref.watch(realtyProjectProvider(id));
    return Scaffold(
      body: switch (project) {
        AsyncData(:final value) => _Project(detail: value),
        AsyncError(:final error) => _Under(
          child: ErrorView(
            error: error,
            onRetry: () => ref.invalidate(realtyProjectProvider(id)),
          ),
        ),
        _ => const _Under(child: LoadingView()),
      },
    );
  }
}

/// What is shown before there is a picture, with the way back over it.
class _Under extends StatelessWidget {
  const _Under({required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) => Stack(
    children: [
      Positioned.fill(child: child),
      PositionedDirectional(
        top: MediaQuery.paddingOf(context).top + 12,
        start: 16,
        child: const GlassBack(),
      ),
    ],
  );
}

class _Project extends ConsumerStatefulWidget {
  const _Project({required this.detail});

  final RealtyProjectDetail detail;

  @override
  ConsumerState<_Project> createState() => _ProjectState();
}

class _ProjectState extends ConsumerState<_Project> {
  late int? _building = widget.detail.buildings.firstOrNull?.id;
  late int? _floor = _firstFree();

  RealtyProjectDetail get _d => widget.detail;

  /// The highest storey with a home free: what is worth seeing first.
  int? _firstFree() {
    final floors = _d.floorsOf(_building);
    for (final f in floors) {
      if (_homes(f).any((h) => h.status == RealtyStatus.available)) return f;
    }
    return floors.firstOrNull;
  }

  List<RealtyHome> _homes(int? floor) => [
    for (final h in _d.homes)
      if (h.building == _building && h.floor == floor) h,
  ];

  void _pick(int floor) {
    if (floor == _floor) return;
    HapticFeedback.selectionClick();
    setState(() => _floor = floor);
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final config = ref.watch(realtyConfigProvider);
    final d = _d;
    final project = d.project;
    final floors = d.floorsOf(_building);
    final picture = d.picture;
    final top = MediaQuery.paddingOf(context).top;
    final height = MediaQuery.sizeOf(context).height;
    return Column(
      children: [
        Expanded(
          child: ClockVeil(
            after: height * 0.4,
            child: ListView(
              padding: EdgeInsets.zero,
              children: [
                Stack(
                  children: [
                    Padding(
                      padding: const EdgeInsets.only(bottom: 34),
                      child: picture != null && floors.isNotEmpty
                          ? StoreyPicture(
                              picture: picture,
                              floors: floors,
                              floor: _floor,
                              stateOf: (f) => _stateOf(_homes(f)),
                              onPick: _pick,
                              maxHeight: height * 0.72,
                            )
                          : SizedBox(
                              height: height * 0.52,
                              child: PhotoPager(
                                photos: d.photos,
                                seed: project.id,
                              ),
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
                      child: GlassButton(
                        icon: RealtyIcons.ask,
                        label: l10n.realtyAsk,
                        onPressed: () => askOffice(
                          context,
                          ref,
                          project: project.id,
                          from: RealtyPaths.project(project.id),
                        ),
                      ),
                    ),
                    Positioned(
                      left: 14,
                      right: 14,
                      bottom: 0,
                      child: RiseIn(
                        child: Frosted(
                          strength: 0.88,
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              Text(
                                project.name,
                                style: TextStyle(
                                  fontSize: 32,
                                  height: 1.15,
                                  fontWeight: FontWeight.w700,
                                  color: p.text,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                [
                                  project.city,
                                  realtyHandoverText(l10n, project.handover),
                                ].nonNulls.join(' · '),
                                style: TextStyle(
                                  fontSize: 15.5,
                                  height: 1.4,
                                  color: p.textSecondary,
                                ),
                              ),
                              Text(
                                l10n.realtyAvailableCount(project.available),
                                style: TextStyle(
                                  fontSize: 15.5,
                                  height: 1.4,
                                  color: p.textSecondary,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                if (d.buildings.length > 1) ...[
                  const SizedBox(height: 20),
                  ChipRow(
                    children: [
                      for (final b in d.buildings)
                        CalmChip(
                          label: b.name,
                          selected: b.id == _building,
                          onTap: () => setState(() {
                            _building = b.id;
                            _floor = _firstFree();
                          }),
                        ),
                    ],
                  ),
                ],
                if (floors.isNotEmpty) ...[
                  Padding(
                    padding: const EdgeInsets.fromLTRB(20, 22, 20, 12),
                    child: Text(
                      l10n.realtyPickFloor,
                      style: TextStyle(fontSize: 15.5, color: p.textSecondary),
                    ),
                  ),
                  ChipRow(
                    children: [
                      for (final f in floors)
                        _FloorChip(
                          floor: f,
                          state: _stateOf(_homes(f)),
                          selected: f == _floor,
                          onTap: () => _pick(f),
                        ),
                    ],
                  ),
                  Padding(
                    padding: const EdgeInsets.fromLTRB(20, 14, 20, 0),
                    child: AnimatedSwitcher(
                      duration: const Duration(milliseconds: 280),
                      child: Column(
                        key: ValueKey('$_building-$_floor'),
                        children: [
                          for (final h in _homes(_floor))
                            _HomeRow(home: h, config: config, detail: d),
                        ],
                      ),
                    ),
                  ),
                ] else if (d.homes.isNotEmpty)
                  Padding(
                    padding: const EdgeInsets.fromLTRB(20, 20, 20, 0),
                    child: Column(
                      children: [
                        for (final h in d.homes.take(60))
                          _HomeRow(home: h, config: config, detail: d),
                      ],
                    ),
                  ),
                Padding(
                  padding: readablePadding(context, bottom: 30),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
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
                      if (d.features.isNotEmpty) ...[
                        RealtyHeading(l10n.realtyFeatures),
                        FeatureList(d.features),
                      ],
                    ],
                  ),
                ),
                if (picture != null && d.photos.isNotEmpty)
                  Padding(
                    padding: const EdgeInsets.fromLTRB(20, 0, 20, 30),
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(realtyCard),
                      child: AspectRatio(
                        aspectRatio: 1.25,
                        child: PhotoPager(photos: d.photos, seed: project.id),
                      ),
                    ),
                  ),
                Padding(
                  padding: const EdgeInsets.fromLTRB(20, 0, 20, 30),
                  child: PlaceCard(
                    place: [d.address, project.city].nonNulls.join(' · '),
                    lat: d.lat,
                    lng: d.lng,
                  ),
                ),
              ],
            ),
          ),
        ),
        if (config.visits)
          BottomActionBar(
            child: PrimaryButton(
              label: l10n.realtyBookVisit,
              icon: RealtyIcons.visit,
              onPressed: () =>
                  context.push(RealtyPaths.visit(project: project.id)),
            ),
          ),
      ],
    );
  }
}

/// A storey's state: free while any of its homes is.
RealtyStatus _stateOf(List<RealtyHome> homes) =>
    homes.any((h) => h.status == RealtyStatus.available)
    ? RealtyStatus.available
    : homes.every((h) => h.status == RealtyStatus.sold)
    ? RealtyStatus.sold
    : RealtyStatus.reserved;

/// The building's picture. Its storeys lie between the lines the office
/// drew; the one chosen is lit in its state's colour, a finger slid over the
/// building goes through them.
class StoreyPicture extends StatelessWidget {
  const StoreyPicture({
    super.key,
    required this.picture,
    required this.floors,
    required this.floor,
    required this.stateOf,
    required this.onPick,
    required this.maxHeight,
  });

  final RealtyPicture picture;

  /// From the top.
  final List<int> floors;
  final int? floor;
  final RealtyStatus Function(int floor) stateOf;
  final ValueChanged<int> onPick;
  final double maxHeight;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final at = floor == null ? -1 : floors.indexOf(floor!);
    return ConstrainedBox(
      constraints: BoxConstraints(maxHeight: maxHeight),
      child: SizedBox(
        width: double.infinity,
        child: FittedBox(
          fit: BoxFit.cover,
          clipBehavior: Clip.hardEdge,
          // The picture gives the size the storeys are measured on.
          child: Stack(
            children: [
              Image(
                image: NetworkImage(picture.url),
                frameBuilder: (context, child, frame, sync) =>
                    frame == null && !sync
                    ? const SizedBox(width: 900, height: 1200)
                    : child,
                errorBuilder: (_, _, _) =>
                    const SizedBox(width: 900, height: 1200),
              ),
              Positioned.fill(
                child: LayoutBuilder(
                  builder: (context, box) {
                    final top = box.maxHeight * picture.top / 100;
                    final high =
                        box.maxHeight * (picture.bottom - picture.top) / 100;
                    final left = box.maxWidth * picture.left / 100;
                    final wide =
                        box.maxWidth * (picture.right - picture.left) / 100;
                    final each = high / floors.length;
                    void touch(Offset where) {
                      final i = ((where.dy - top) / each).floor();
                      if (i >= 0 && i < floors.length) onPick(floors[i]);
                    }

                    return Stack(
                      children: [
                        if (at >= 0)
                          AnimatedPositioned(
                            duration: const Duration(milliseconds: 260),
                            curve: Curves.easeOutCubic,
                            left: left - wide * 0.03,
                            top: top + at * each,
                            width: wide * 1.06,
                            height: each,
                            child: DecoratedBox(
                              decoration: BoxDecoration(
                                color: realtyStatusColor(stateOf(floors[at]))
                                    .withValues(alpha: 0.5),
                                borderRadius: BorderRadius.circular(
                                  each * 0.18,
                                ),
                                border: Border.all(
                                  color: Colors.white,
                                  width: each * 0.045,
                                ),
                              ),
                            ),
                          ),
                        Positioned(
                          left: left,
                          top: top,
                          width: wide,
                          height: high,
                          child: GestureDetector(
                            behavior: HitTestBehavior.opaque,
                            onTapDown: (d) =>
                                touch(d.localPosition + Offset(left, top)),
                            onHorizontalDragUpdate: (d) =>
                                touch(d.localPosition + Offset(left, top)),
                            child: Column(
                              children: [
                                for (final f in floors)
                                  Expanded(
                                    child: Semantics(
                                      button: true,
                                      selected: f == floor,
                                      label:
                                          '${realtyFloorText(l10n, f)}, ${realtyStatusLabel(l10n, stateOf(f))}',
                                      onTap: () => onPick(f),
                                      child: const SizedBox.expand(),
                                    ),
                                  ),
                              ],
                            ),
                          ),
                        ),
                      ],
                    );
                  },
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _FloorChip extends StatelessWidget {
  const _FloorChip({
    required this.floor,
    required this.state,
    required this.selected,
    required this.onTap,
  });

  final int floor;
  final RealtyStatus state;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    return Semantics(
      button: true,
      selected: selected,
      label:
          '${realtyFloorText(l10n, floor)}, ${realtyStatusLabel(l10n, state)}',
      excludeSemantics: true,
      child: Material(
        color: selected ? p.primary : p.surface,
        borderRadius: BorderRadius.circular(20),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: SizedBox(
            width: 54,
            height: 62,
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  floor == 0 ? 'G' : '$floor',
                  style: TextStyle(
                    fontSize: 20,
                    height: 1.1,
                    fontWeight: FontWeight.w700,
                    color: selected ? p.onPrimary : p.text,
                  ),
                ),
                const SizedBox(height: 5),
                Container(
                  width: 8,
                  height: 8,
                  decoration: BoxDecoration(
                    color: realtyStatusColor(state),
                    shape: BoxShape.circle,
                    border: selected
                        ? Border.all(color: p.onPrimary, width: 1.2)
                        : null,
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

/// A home of the storey: its number, how large, how much or its state.
class _HomeRow extends StatelessWidget {
  const _HomeRow({
    required this.home,
    required this.config,
    required this.detail,
  });

  final RealtyHome home;
  final RealtyConfig config;
  final RealtyProjectDetail detail;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final free = home.status == RealtyStatus.available;
    final model = detail.models.where((m) => m.id == home.model).firstOrNull;
    final photo = model?.photos.firstOrNull;
    final facts = realtyFacts(
      l10n,
      config,
      area: home.area,
      bedrooms: home.bedrooms,
    );
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Material(
        color: p.surface,
        borderRadius: BorderRadius.circular(26),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: () => context.push(RealtyPaths.unit(home.id)),
          child: Padding(
            padding: const EdgeInsets.all(10),
            child: Row(
              children: [
                SizedBox(
                  width: 82,
                  height: 82,
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(18),
                    child: photo == null
                        ? ColoredBox(
                            color: p.accentSoft,
                            child: Center(
                              child: Text(
                                home.code,
                                textAlign: TextAlign.center,
                                style: TextStyle(
                                  fontSize: 17,
                                  fontWeight: FontWeight.w700,
                                  color: p.primary,
                                ),
                              ),
                            ),
                          )
                        : AppNetworkImage(url: photo, seed: home.id),
                  ),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        l10n.realtyUnit(home.code),
                        style: TextStyle(
                          fontSize: 17.5,
                          fontWeight: FontWeight.w700,
                          color: p.text,
                        ),
                      ),
                      if (facts.isNotEmpty)
                        Text(
                          facts,
                          style: TextStyle(
                            fontSize: 14.5,
                            color: p.textSecondary,
                          ),
                        ),
                      const SizedBox(height: 3),
                      Text(
                        realtyPrice(l10n, config, home.status, home.price) ??
                            realtyStatusLabel(l10n, home.status),
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w700,
                          color: free
                              ? p.text
                              : Color.lerp(
                                  realtyStatusColor(home.status),
                                  p.text,
                                  0.25,
                                ),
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
    );
  }
}
