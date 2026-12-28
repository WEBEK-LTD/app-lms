import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';

import '../../../core/api/models/models.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/providers.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/map_tint.dart';
import '../../../core/theme/palette.dart';
import '../../delivery/data/delivery_providers.dart';
import '../../taxi/data/taxi_providers.dart';
import '../../taxi/widgets/trip_map.dart' show TripMap;
import 'road_look.dart';

/// The road still to drive: from the point of [road] nearest to [at].
List<TaxiSpot> roadAhead(List<TaxiSpot> road, TaxiSpot at) {
  var nearest = 0;
  for (var i = 1; i < road.length; i++) {
    if (distanceKm(at, road[i]) < distanceKm(at, road[nearest])) nearest = i;
  }
  // The straight line of a map without roads has only its two ends.
  if (road.length < 3) return [at, road.last];
  return [at, ...road.skip(nearest)];
}

/// 302 The job on the map in the look's own colours, by day and by night:
/// the road as one thick line, Ember where it is still to be driven, the
/// pickup, the drop-off and the courier.
class RoadMap extends ConsumerStatefulWidget {
  const RoadMap({
    super.key,
    required this.job,
    this.courier,
    this.still = false,
    this.padding = EdgeInsets.zero,
  });

  final CourierJob job;
  final TaxiSpot? courier;

  /// A picture of the road, not to be moved (inside a list).
  final bool still;

  /// What covers the map.
  final EdgeInsets padding;

  @override
  ConsumerState<RoadMap> createState() => _RoadMapState();
}

class _RoadMapState extends ConsumerState<RoadMap> {
  final _controller = MapController();
  bool _ready = false;

  /// The courier moved the map: it stays there until asked back.
  bool _moved = false;

  List<LatLng> get _points {
    final job = widget.job;
    final at = widget.courier;
    return [
      for (final spot in [
        // On the way: what is left of the road; before, all of it.
        if (at == null || !job.status.live) TripMap.spotOf(job.pickup),
        TripMap.spotOf(job.dropoff),
        at,
      ])
        if (spot != null) LatLng(spot.lat, spot.lng),
    ];
  }

  CameraFit get _camera => CameraFit.coordinates(
    coordinates: _points,
    padding: widget.padding + const EdgeInsets.all(48),
    maxZoom: 16,
  );

  void _fit() {
    if (_ready && _points.isNotEmpty) _controller.fitCamera(_camera);
  }

  @override
  void didUpdateWidget(RoadMap old) {
    super.didUpdateWidget(old);
    if (_moved) return;
    if (old.courier != widget.courier ||
        old.job.status != widget.job.status ||
        old.job.id != widget.job.id) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) _fit();
      });
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final road = Road.of(context);
    final job = widget.job;
    final at = widget.courier;
    final map = TripMap.mapOf(ref.watch(deliveryConfigProvider));
    final from = TripMap.spotOf(job.pickup);
    final to = TripMap.spotOf(job.dropoff);
    final line = from != null && to != null
        ? ref
                  .watch(
                    routeLineProvider((
                      from: roundSpot(from),
                      to: roundSpot(to),
                    )),
                  )
                  .value ??
              [from, to]
        : const <TaxiSpot>[];
    final ahead = at != null && job.status.live && line.isNotEmpty
        ? roadAhead(line, at)
        : line;
    List<LatLng> on(List<TaxiSpot> spots) => [
      for (final s in spots) LatLng(s.lat, s.lng),
    ];
    Marker pin(TaxiSpot at, IconData icon, Color color, Color ink, double r) =>
        Marker(
          point: LatLng(at.lat, at.lng),
          width: r,
          height: r,
          child: DecoratedBox(
            decoration: BoxDecoration(
              color: color,
              shape: BoxShape.circle,
              border: Border.all(color: ink, width: 3),
            ),
            child: Center(
              child: AppIcon(icon, size: r * 0.52, color: ink, filled: true),
            ),
          ),
        );
    return Stack(
      fit: StackFit.expand,
      children: [
        ExcludeSemantics(
          child: IgnorePointer(
            ignoring: widget.still,
            child: FlutterMap(
              mapController: _controller,
              options: MapOptions(
                initialCameraFit: _camera,
                backgroundColor: road.ground,
                onMapReady: () => _ready = true,
                onPositionChanged: (_, byHand) {
                  if (byHand && !_moved) setState(() => _moved = true);
                },
                interactionOptions: const InteractionOptions(
                  flags: InteractiveFlag.all & ~InteractiveFlag.rotate,
                ),
              ),
              children: [
                if (map.tilesUrl case final tiles?)
                  tintedTiles(
                    context.palette,
                    TileLayer(
                      urlTemplate: tiles,
                      userAgentPackageName: ref
                          .watch(appEnvironmentProvider)
                          .build
                          .androidPackage,
                      tileProvider: NetworkTileProvider(
                        silenceExceptions: true,
                      ),
                    ),
                  ),
                if (line.length > 1)
                  PolylineLayer(
                    polylines: [
                      if (ahead != line)
                        Polyline(
                          points: on(line),
                          color: road.idle,
                          strokeWidth: 12,
                          borderColor: road.ground,
                          borderStrokeWidth: 3,
                        ),
                      Polyline(
                        points: on(ahead),
                        color: Road.ember,
                        strokeWidth: 12,
                        borderColor: road.ground,
                        borderStrokeWidth: 3,
                      ),
                    ],
                  ),
                MarkerLayer(
                  markers: [
                    if (from != null)
                      pin(from, AppIcons.parcel, road.bar, road.onBar, 44),
                    if (to != null)
                      pin(to, AppIcons.location, Road.ember, Road.onEmber, 44),
                    if (at != null)
                      pin(at, AppIcons.courier, road.bar, road.onBar, 58),
                  ],
                ),
              ],
            ),
          ),
        ),
        if (map.attribution != null || map.tilesUrl == null)
          PositionedDirectional(
            end: 8,
            bottom: widget.padding.bottom + 4,
            child: DecoratedBox(
              decoration: BoxDecoration(
                color: road.panel,
                borderRadius: BorderRadius.circular(6),
              ),
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                child: Text(
                  map.tilesUrl == null
                      ? context.l10n.mapNotShown
                      : map.attribution!,
                  maxLines: 1,
                  textScaler: TextScaler.noScaling,
                  style: TextStyle(fontSize: 11, color: road.soft),
                ),
              ),
            ),
          ),
        if (_moved)
          PositionedDirectional(
            start: 12,
            bottom: widget.padding.bottom + 12,
            child: IconButton.filled(
              key: const ValueKey('road-recenter'),
              tooltip: context.l10n.roadRecenter,
              style: IconButton.styleFrom(
                backgroundColor: road.afloat,
                foregroundColor: road.ink,
                minimumSize: const Size.square(52),
              ),
              onPressed: () {
                setState(() => _moved = false);
                _fit();
              },
              icon: AppIcon(AppIcons.myLocation, size: 26, color: road.ink),
            ),
          ),
      ],
    );
  }
}
