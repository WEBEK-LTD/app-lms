import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';

import '../../../core/api/models/models.dart';
import '../../../core/providers.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/theme/map_tint.dart';
import '../../../core/theme/palette.dart';

/// 113.10 The bus on the platform's map (`SchoolConfig.map`, as 104's live
/// map): the trip's stops (those reached ticked, the child's own marked) and
/// the bus, all in view. Built only when the tiles are set; without them
/// the screens list the stops.
/// 267.5 In the look's colours: the tiles quiet and warm toward the page
/// ([tintedTiles]), the route in the look's main colour (the way already
/// driven faded), small stops, the child's own stop a badge, and the bus
/// in the main colour with a slow ring (still when the phone asks for less
/// motion).
class BusMap extends ConsumerWidget {
  const BusMap({
    super.key,
    required this.config,
    required this.stops,
    this.bus,
    this.mine,
    this.height = 240,
  });

  final SchoolConfig config;
  final List<BusStop> stops;
  final ({double lat, double lng})? bus;

  /// The child's stop.
  final int? mine;
  final double height;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final tiles = config.tilesUrl;
    final at = bus;
    final points = [
      for (final s in stops) LatLng(s.lat, s.lng),
      if (at != null) LatLng(at.lat, at.lng),
    ];
    if (tiles == null || points.isEmpty) return const SizedBox.shrink();
    final package = ref.watch(appEnvironmentProvider).build.androidPackage;
    return ClipRRect(
      borderRadius: BorderRadius.circular(context.shapes.card),
      child: SizedBox(
        key: const ValueKey('bus-map'),
        height: height,
        child: Stack(
          children: [
            Positioned.fill(child: _map(context, tiles, package, points)),
            // The map company's credit, on one line in a corner.
            if (config.attribution case final credit?)
              PositionedDirectional(
                end: 8,
                bottom: 6,
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 220),
                  child: DecoratedBox(
                    key: const ValueKey('bus-map-credit'),
                    decoration: BoxDecoration(
                      color: p.surface.withValues(alpha: 0.85),
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 6,
                        vertical: 2,
                      ),
                      child: Text(
                        credit,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(fontSize: 10, color: p.textSecondary),
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _map(
    BuildContext context,
    String tiles,
    String package,
    List<LatLng> points,
  ) {
    final p = context.palette;
    final at = bus;
    // The way already driven (to the bus, or the last stop reached) and the
    // way ahead from there.
    final done = [
      for (final s in stops)
        if (s.passed) LatLng(s.lat, s.lng),
    ];
    final here = at != null
        ? LatLng(at.lat, at.lng)
        : (done.isEmpty ? null : done.last);
    final driven = [...done, if (at != null && done.isNotEmpty) here!];
    final ahead = [
      ?here,
      for (final s in stops)
        if (!s.passed) LatLng(s.lat, s.lng),
    ];
    return FlutterMap(
      // A new camera when the bus moves.
      key: ValueKey(
        points.map((x) => '${x.latitude},${x.longitude}').join('|'),
      ),
      options: MapOptions(
        initialCenter: points.last,
        initialZoom: 15,
        initialCameraFit: points.length > 1
            ? CameraFit.coordinates(
                coordinates: points,
                padding: const EdgeInsets.all(40),
                maxZoom: 16,
              )
            : null,
        backgroundColor: p.background,
        interactionOptions: const InteractionOptions(
          flags: InteractiveFlag.all & ~InteractiveFlag.rotate,
        ),
      ),
      children: [
        tintedTiles(
          p,
          TileLayer(urlTemplate: tiles, userAgentPackageName: package),
        ),
        PolylineLayer(
          key: const ValueKey('bus-route'),
          polylines: [
            if (driven.length > 1)
              Polyline(
                points: driven,
                strokeWidth: 4,
                color: p.primary.withValues(alpha: 0.32),
              ),
            if (ahead.length > 1)
              Polyline(
                points: ahead,
                strokeWidth: 4.5,
                color: p.primary,
                borderStrokeWidth: 1.5,
                borderColor: p.surface,
              ),
          ],
        ),
        MarkerLayer(
          markers: [
            for (final s in stops)
              if (s.id != mine)
                Marker(
                  point: LatLng(s.lat, s.lng),
                  width: 18,
                  height: 18,
                  child: _Stop(
                    key: ValueKey('bus-map-stop-${s.id}'),
                    passed: s.passed,
                  ),
                ),
            for (final s in stops)
              if (s.id == mine)
                Marker(
                  point: LatLng(s.lat, s.lng),
                  width: 38,
                  height: 38,
                  child: _MyStop(
                    key: ValueKey('bus-map-stop-${s.id}'),
                    passed: s.passed,
                  ),
                ),
            if (at != null)
              Marker(
                point: LatLng(at.lat, at.lng),
                width: 76,
                height: 76,
                child: const _Bus(key: ValueKey('bus-map-bus')),
              ),
          ],
        ),
      ],
    );
  }
}

/// A stop on the way: a ring in the main colour ahead, a small faded tick
/// once the bus has been.
class _Stop extends StatelessWidget {
  const _Stop({super.key, required this.passed});

  final bool passed;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final soft = Color.alphaBlend(p.primary.withValues(alpha: 0.32), p.surface);
    return Center(
      child: Container(
        width: passed ? 15 : 16,
        height: passed ? 15 : 16,
        decoration: BoxDecoration(
          color: passed ? soft : p.surface,
          shape: BoxShape.circle,
          border: Border.all(
            color: passed ? p.surface : p.primary,
            width: passed ? 1.5 : 3,
          ),
        ),
        child: passed
            ? Center(child: AppIcon(AppIcons.check, size: 10, color: p.surface))
            : null,
      ),
    );
  }
}

/// The child's own stop: a badge on the page's card colour, ringed in the
/// main colour, with someone waiting.
class _MyStop extends StatelessWidget {
  const _MyStop({super.key, required this.passed});

  final bool passed;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return DecoratedBox(
      decoration: BoxDecoration(
        color: p.surface,
        shape: BoxShape.circle,
        border: Border.all(color: p.primary, width: 2.5),
        boxShadow: _lift,
      ),
      child: Center(
        child: AppIcon(
          passed ? AppIcons.check : AppIcons.pickupPerson,
          size: 20,
          filled: true,
          color: p.primary,
        ),
      ),
    );
  }
}

/// The bus: a disc in the main colour, and a thin ring slowly widening
/// from it and fading.
class _Bus extends StatefulWidget {
  const _Bus({super.key});

  @override
  State<_Bus> createState() => _BusState();
}

class _BusState extends State<_Bus> with SingleTickerProviderStateMixin {
  AnimationController? _ring;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final still = MediaQuery.disableAnimationsOf(context);
    if (!still && _ring == null) {
      _ring = AnimationController(
        vsync: this,
        duration: const Duration(milliseconds: 2400),
      )..repeat();
    } else if (still && _ring != null) {
      _ring!.dispose();
      _ring = null;
    }
  }

  @override
  void dispose() {
    _ring?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final disc = DecoratedBox(
      decoration: BoxDecoration(
        color: p.primary,
        shape: BoxShape.circle,
        border: Border.all(color: p.surface, width: 2.5),
        boxShadow: _lift,
      ),
      child: Center(
        child: AppIcon(
          AppIcons.bus,
          size: 20,
          filled: true,
          color: p.onPrimary,
        ),
      ),
    );
    final ring = _ring;
    return Stack(
      alignment: Alignment.center,
      children: [
        if (ring != null)
          AnimatedBuilder(
            animation: ring,
            builder: (context, _) {
              final t = Curves.easeOut.transform(ring.value);
              final size = 40 + 34 * t;
              return IgnorePointer(
                child: Container(
                  key: const ValueKey('bus-map-ring'),
                  width: size,
                  height: size,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    border: Border.all(
                      color: p.primary.withValues(alpha: 0.55 * (1 - t)),
                      width: 1.5,
                    ),
                  ),
                ),
              );
            },
          ),
        SizedBox(width: 40, height: 40, child: disc),
      ],
    );
  }
}

/// A small drop under the badges, so they sit on the map.
const _lift = [
  BoxShadow(color: Color(0x29000000), blurRadius: 4, offset: Offset(0, 1)),
];

/// The trip's stops as a list, in order: those reached ticked, the child's own marked.
class BusStopList extends StatelessWidget {
  const BusStopList({super.key, required this.stops, this.mine});

  final List<BusStop> stops;
  final int? mine;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Column(
      children: [
        for (final s in stops)
          Padding(
            key: ValueKey('bus-stop-${s.id}'),
            padding: const EdgeInsets.symmetric(vertical: 6),
            child: Row(
              children: [
                AppIcon(
                  s.passed ? AppIcons.checkCircle : AppIcons.location,
                  size: 20,
                  color: s.passed
                      ? p.success
                      : s.id == mine
                      ? p.primary
                      : p.textSecondary,
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    s.name,
                    style: TextStyle(
                      fontSize: 14,
                      fontWeight: s.id == mine
                          ? FontWeight.w700
                          : FontWeight.w400,
                      color: p.text,
                    ),
                  ),
                ),
                if (s.time != null)
                  Text(
                    s.time!,
                    style: TextStyle(fontSize: 13, color: p.textSecondary),
                  ),
              ],
            ),
          ),
      ],
    );
  }
}
