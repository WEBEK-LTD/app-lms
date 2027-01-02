import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:latlong2/latlong.dart';

import '../../../core/api/models/models.dart';
import '../../../core/providers.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/map_tint.dart';
import '../../../core/theme/palette.dart';
import '../data/hs_providers.dart';
import 'hs_widgets.dart';

/// Someone on the map, by their face.
typedef HsPin = ({HsPro pro, HsPoint at, bool near});

LatLng _at(HsPoint p) => LatLng(p.lat, p.lng);

/// 331 The map of the home services screens: who is where by their faces,
/// the nearest one larger and ringed, the customer's own door, and the way
/// between the two along the streets. The camera holds [focus] inside
/// [padding]; or, with [onMoved], the map is moved under a pin that stays
/// ([centre] is then where it opens, and the pin stands at [pinAt] of its
/// height).
class HsMap extends ConsumerStatefulWidget {
  const HsMap({
    super.key,
    this.controller,
    this.focus = const [],
    this.padding = const EdgeInsets.all(40),
    this.pins = const [],
    this.home,
    this.road = const [],
    this.straight = false,
    this.still = false,
    this.live,
    this.centre,
    this.onMoved,
    this.radiusKm,
    this.spots = const [],
    this.credit = Alignment.topLeft,
    this.onSpot,
  });

  final MapController? controller;
  final List<HsPoint> focus;
  final EdgeInsets padding;
  final List<HsPin> pins;

  /// The customer's door.
  final HsPoint? home;
  final List<HsPoint> road;

  /// [road] isn't the streets, only the direction.
  final bool straight;

  /// A picture of the map: it doesn't move under a finger.
  final bool still;

  /// Who is on the way, sliding to each place they are seen at.
  final HsPin? live;
  final HsPoint? centre;
  final void Function(HsPoint centre, {required bool settled})? onMoved;

  /// How far a professional goes, around the middle.
  final double? radiusKm;

  /// Requests on a professional's map.
  final List<({int id, HsPoint at, bool lit})> spots;
  final ValueChanged<int>? onSpot;
  final Alignment credit;

  @override
  ConsumerState<HsMap> createState() => _HsMapState();
}

class _HsMapState extends ConsumerState<HsMap>
    with SingleTickerProviderStateMixin {
  late final _controller = widget.controller ?? MapController();
  late final _slide = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1800),
    value: 1,
  );
  late HsPoint? _from = widget.live?.at;
  TileLayer? _tiles;
  bool _ready = false;
  late HsPoint? _centre = widget.centre;

  @override
  void initState() {
    super.initState();
    final tiles = ref.read(hsConfigProvider).map.tilesUrl;
    _tiles = tiles == null
        ? null
        : TileLayer(
            urlTemplate: tiles,
            userAgentPackageName: ref
                .read(appEnvironmentProvider)
                .build
                .androidPackage,
            tileProvider: NetworkTileProvider(silenceExceptions: true),
          );
  }

  @override
  void didUpdateWidget(HsMap old) {
    super.didUpdateWidget(old);
    final live = widget.live?.at;
    if (live != old.live?.at) {
      _from = old.live == null ? live : _between(old.live!.at);
      if (MediaQuery.disableAnimationsOf(context)) {
        _slide.value = 1;
      } else {
        _slide.forward(from: 0);
      }
    }
    if (widget.onMoved == null) _centre = widget.centre;
    if (!_same(old.focus, widget.focus)) _fit();
  }

  @override
  void dispose() {
    _slide.dispose();
    super.dispose();
  }

  static bool _same(List<HsPoint> a, List<HsPoint> b) {
    if (a.length != b.length) return false;
    for (var i = 0; i < a.length; i++) {
      if (a[i] != b[i]) return false;
    }
    return true;
  }

  HsPoint _between(HsPoint to) {
    final from = _from ?? to, t = Curves.easeInOut.transform(_slide.value);
    return (
      lat: from.lat + (to.lat - from.lat) * t,
      lng: from.lng + (to.lng - from.lng) * t,
    );
  }

  CameraFit get _camera => CameraFit.coordinates(
    coordinates: widget.focus.map(_at).toList(),
    padding: widget.padding,
    maxZoom: 16,
  );

  void _fit() {
    if (!_ready || widget.focus.isEmpty) return;
    if (widget.focus.toSet().length == 1) {
      _controller.move(_at(widget.focus.first), 15);
    } else {
      _controller.fitCamera(_camera);
    }
  }

  Marker _face(AppPalette p, HsPin pin) {
    final size = pin.near ? 60.0 : 44.0;
    return Marker(
      point: _at(pin.at),
      width: 64,
      height: 64,
      child: Center(
        child: AnimatedContainer(
          duration: hsTime(context, 400),
          curve: hsEase,
          width: size,
          height: size,
          padding: const EdgeInsets.all(3),
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            color: pin.near ? p.primary : Colors.white,
            boxShadow: const [
              BoxShadow(
                color: Color(0x33000000),
                blurRadius: 8,
                offset: Offset(0, 2),
              ),
            ],
          ),
          child: LayoutBuilder(
            builder: (context, box) => HsFace.of(
              pin.pro,
              size: box.maxWidth,
              radius: box.maxWidth / 2,
            ),
          ),
        ),
      ),
    );
  }

  Widget _dot(Color color, double size) => Center(
    child: Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: color,
        shape: BoxShape.circle,
        border: Border.all(color: Colors.white, width: 4),
        boxShadow: const [
          BoxShadow(
            color: Color(0x40000000),
            blurRadius: 8,
            offset: Offset(0, 2),
          ),
        ],
      ),
    ),
  );

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final centre = widget.centre ?? widget.focus.firstOrNull;
    // The nearest over the others.
    final pins = [...widget.pins]
      ..sort((a, b) => (a.near ? 1 : 0) - (b.near ? 1 : 0));
    final moves = widget.onMoved != null;
    final credit = ref.watch(hsConfigProvider).map.attribution;
    final map = FlutterMap(
      mapController: _controller,
      options: MapOptions(
        initialCenter: centre == null
            ? const LatLng(30.0444, 31.2357)
            : _at(centre),
        initialZoom: centre == null ? 11 : 15,
        initialCameraFit: widget.focus.toSet().length > 1 ? _camera : null,
        backgroundColor: context.hsGrey,
        onMapReady: () => _ready = true,
        onPositionChanged: !moves
            ? null
            : (camera, _) {
                final at = (
                  lat: camera.center.latitude,
                  lng: camera.center.longitude,
                );
                if (at == _centre) return;
                setState(() => _centre = at);
                widget.onMoved!(at, settled: false);
              },
        onMapEvent: !moves
            ? null
            : (event) {
                if (event is MapEventMoveEnd ||
                    event is MapEventFlingAnimationEnd ||
                    event is MapEventFlingAnimationNotStarted ||
                    event is MapEventScrollWheelZoom ||
                    event is MapEventDoubleTapZoomEnd) {
                  final c = event.camera.center;
                  widget.onMoved!((
                    lat: c.latitude,
                    lng: c.longitude,
                  ), settled: true);
                }
              },
        interactionOptions: InteractionOptions(
          flags: widget.still
              ? InteractiveFlag.none
              : InteractiveFlag.all & ~InteractiveFlag.rotate,
        ),
      ),
      children: [
        if (_tiles case final tiles?)
          // The streets in their own colours by day, turned over by night.
          p.isDark ? tintedTiles(p, tiles) : tiles
        else
          const SizedBox.shrink(key: ValueKey('hs-plain')),
        if (widget.radiusKm case final km? when _centre != null)
          CircleLayer(
            circles: [
              CircleMarker(
                point: _at(_centre!),
                radius: km * 1000,
                useRadiusInMeter: true,
                color: p.primary.withValues(alpha: 0.12),
                borderColor: p.primary.withValues(alpha: 0.6),
                borderStrokeWidth: 2,
              ),
            ],
          ),
        if (widget.road.length > 1)
          PolylineLayer(
            polylines: [
              Polyline(
                points: widget.road.map(_at).toList(),
                color: p.primary,
                strokeWidth: 5,
                strokeCap: StrokeCap.round,
                strokeJoin: StrokeJoin.round,
                pattern: widget.straight
                    ? const StrokePattern.dotted()
                    : const StrokePattern.solid(),
              ),
            ],
          ),
        MarkerLayer(
          markers: [
            for (final spot in widget.spots)
              Marker(
                point: _at(spot.at),
                width: 48,
                height: 48,
                child: GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  onTap: widget.onSpot == null
                      ? null
                      : () => widget.onSpot!(spot.id),
                  child: AnimatedOpacity(
                    duration: hsTime(context, 250),
                    opacity: spot.lit ? 1 : 0.3,
                    child: _dot(context.hsInk, 30),
                  ),
                ),
              ),
            for (final pin in pins) _face(p, pin),
            if (widget.home case final home?)
              Marker(
                point: _at(home),
                width: 30,
                height: 30,
                child: _dot(p.primary, 28),
              ),
          ],
        ),
        if (widget.live case final live?)
          AnimatedBuilder(
            animation: _slide,
            builder: (context, _) => MarkerLayer(
              markers: [
                _face(p, (pro: live.pro, at: _between(live.at), near: true)),
              ],
            ),
          ),
        if (credit != null && credit.isNotEmpty)
          Align(
            alignment: widget.credit,
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
              child: Text(
                credit,
                textDirection: TextDirection.ltr,
                textScaler: TextScaler.noScaling,
                style: TextStyle(fontSize: 11, color: p.textSecondary),
              ),
            ),
          ),
      ],
    );
    return widget.still
        ? ExcludeSemantics(child: IgnorePointer(child: map))
        : map;
  }
}

/// The pin that stays in the middle while the map moves under it.
class HsDropPin extends StatelessWidget {
  const HsDropPin({super.key, this.pro, this.lifted = false});

  /// Whose address it is; the customer's own without.
  final HsPro? pro;
  final bool lifted;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return IgnorePointer(
      child: Align(
        alignment: Alignment.center,
        // Its foot is the middle of the map.
        child: FractionalTranslation(
          translation: const Offset(0, -0.5),
          child: SizedBox(
            height: 92,
            child: Stack(
              alignment: Alignment.bottomCenter,
              clipBehavior: Clip.none,
              children: [
                Transform.translate(
                  offset: const Offset(0, 5),
                  child: Container(
                    width: 10,
                    height: 10,
                    decoration: const BoxDecoration(
                      color: Color(0x4D000000),
                      shape: BoxShape.circle,
                    ),
                  ),
                ),
                AnimatedPadding(
                  duration: hsTime(context, 300),
                  curve: hsEase,
                  padding: EdgeInsets.only(bottom: lifted ? 24 : 14),
                  child: Transform.rotate(
                    angle: 0.785398,
                    child: Container(
                      width: 56,
                      height: 56,
                      decoration: BoxDecoration(
                        color: p.primary,
                        border: Border.all(color: Colors.white, width: 4),
                        borderRadius: const BorderRadius.only(
                          topLeft: Radius.circular(28),
                          topRight: Radius.circular(28),
                          bottomLeft: Radius.circular(28),
                          bottomRight: Radius.circular(6),
                        ),
                        boxShadow: const [
                          BoxShadow(
                            color: Color(0x33000000),
                            blurRadius: 14,
                            offset: Offset(4, 4),
                          ),
                        ],
                      ),
                      child: Transform.rotate(
                        angle: -0.785398,
                        child: Center(
                          child: pro == null
                              ? AppIcon(
                                  AppIcons.home,
                                  size: 26,
                                  filled: true,
                                  color: p.onPrimary,
                                )
                              : HsFace.of(pro!, size: 48, radius: 24),
                        ),
                      ),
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
