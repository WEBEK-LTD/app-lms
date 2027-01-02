import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart' show CameraFit, MapController;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:latlong2/latlong.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/providers.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../../delivery/data/delivery_providers.dart' show locatorProvider;
import '../../delivery/data/my_address.dart' show addressLine;
import '../data/hs_providers.dart';
import '../hs_paths.dart';
import '../widgets/hs_map.dart';
import '../widgets/hs_widgets.dart';

typedef HsWorkArea = ({HsPoint base, String? address, double radiusKm});

/// 331 Where a professional works from and how far they go: the map moves
/// under their face and the circle around it grows. Kept at once for one who
/// works here, else ([start], while applying) given back.
class HsAreaScreen extends ConsumerStatefulWidget {
  const HsAreaScreen({super.key, this.start, this.applying = false});

  final HsWorkArea? start;
  final bool applying;

  @override
  ConsumerState<HsAreaScreen> createState() => _HsAreaScreenState();
}

class _HsAreaScreenState extends ConsumerState<HsAreaScreen> {
  static const _far = [1.0, 2.0, 3.0, 5.0, 7.0, 10.0, 15.0, 20.0, 30.0, 50.0];

  final _map = MapController();
  Timer? _rest;
  late HsPoint _centre;
  late double _radius;
  String? _name;
  bool _moving = false;
  bool _busy = false;
  int _asked = 0;
  HsPro? _pro;

  @override
  void initState() {
    super.initState();
    final me = ref.read(hsMeProvider).value?.me;
    final front = ref.read(hsFrontProvider).value;
    final start = widget.start;
    _pro = me?.pro;
    _centre =
        start?.base ??
        me?.base ??
        front?.areas.firstOrNull?.at ??
        ref.read(hsPlaceProvider)?.at ??
        front?.nearest.firstOrNull?.position ??
        (lat: 30.0444, lng: 31.2357);
    _radius = start?.radiusKm ?? me?.radiusKm ?? 10;
    _name = start?.address ?? me?.address;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      _fit();
      if (start == null && me == null) _locate();
      _look();
    });
  }

  @override
  void dispose() {
    _rest?.cancel();
    super.dispose();
  }

  /// The whole circle in sight.
  void _fit() {
    final up = _radius / 111.32;
    final side = up / math.max(0.2, math.cos(_centre.lat * math.pi / 180));
    _map.fitCamera(
      CameraFit.coordinates(
        coordinates: [
          LatLng(_centre.lat + up, _centre.lng + side),
          LatLng(_centre.lat - up, _centre.lng - side),
        ],
        padding: const EdgeInsets.all(18),
      ),
    );
  }

  Future<void> _locate() async {
    final found = (await ref.read(locatorProvider).current()).position;
    if (!mounted || found == null) return;
    _centre = (lat: found.lat, lng: found.lng);
    _fit();
    await _look();
  }

  void _moved(HsPoint centre, {required bool settled}) {
    _centre = centre;
    _rest?.cancel();
    _rest = Timer(const Duration(milliseconds: 450), () {
      if (mounted) _look();
    });
    setState(() => _moving = !settled);
  }

  Future<void> _look() async {
    final asked = ++_asked, at = _centre;
    String? name;
    try {
      name = addressLine(
        await ref.read(yallappApiProvider).getMapAddress(at.lat, at.lng),
      );
    } on ApiException {
      // The circle says enough.
    }
    if (!mounted || asked != _asked) return;
    setState(() {
      _name = name;
      _moving = false;
    });
  }

  Future<void> _keep() async {
    final area = (base: _centre, address: _name, radiusKm: _radius);
    if (widget.applying) return context.pop(area);
    setState(() => _busy = true);
    try {
      await ref
          .read(hsApiProvider)
          .changeMe(base: _centre, address: _name ?? '', radiusKm: _radius);
      ref.invalidate(hsMeProvider);
      await ref.read(hsMeProvider.future);
      if (!mounted) return;
      context.canPop() ? context.pop() : context.go(HsPaths.work);
    } on Object catch (e) {
      if (mounted) {
        setState(() => _busy = false);
        showMessage(context, friendlyError(e));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final top = MediaQuery.paddingOf(context).top;
    final at = _far.indexWhere((km) => km >= _radius - 0.01);
    final step = at < 0 ? _far.length - 1 : at;
    return Scaffold(
      body: LayoutBuilder(
        builder: (context, box) => Stack(
          children: [
            Positioned(
              top: 0,
              left: 0,
              right: 0,
              height: math.max(260, box.maxHeight * 0.78),
              child: Stack(
                children: [
                  HsMap(
                    controller: _map,
                    centre: _centre,
                    onMoved: _moved,
                    radiusKm: _radius,
                    credit: const Alignment(0, -1),
                  ),
                  HsDropPin(pro: _pro, lifted: _moving),
                ],
              ),
            ),
            Positioned(
              top: top + 4,
              left: 16,
              right: 16,
              child: Row(
                children: [
                  HsRound(
                    icon: AppIcons.back,
                    label: l10n.back,
                    color: p.background,
                    onTap: () => context.canPop()
                        ? context.pop()
                        : context.go(HsPaths.work),
                  ),
                  const Spacer(),
                  HsRound(
                    icon: HsIcons.me,
                    label: l10n.rideMyLocation,
                    color: p.background,
                    onTap: _locate,
                  ),
                ],
              ),
            ),
            Positioned(
              left: 10,
              right: 10,
              bottom: endRoom(context, 10),
              child: Material(
                color: p.isDark ? p.surface : p.background,
                borderRadius: BorderRadius.circular(hsSheet),
                elevation: 8,
                shadowColor: const Color(0x33000000),
                child: Padding(
                  padding: const EdgeInsets.all(18),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        l10n.hsWorkArea,
                        style: TextStyle(fontSize: 15, color: p.textSecondary),
                      ),
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Expanded(
                            child: Text(
                              _name ?? l10n.hsMoveMapWork,
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                              style: hsBig(context, 22),
                            ),
                          ),
                          const SizedBox(width: 12),
                          Text(
                            l10n.distanceKm('${_radius.round()}'),
                            style: hsBig(context, 22),
                          ),
                        ],
                      ),
                      Slider(
                        value: step.toDouble(),
                        max: _far.length - 1,
                        inactiveColor: context.hsGrey,
                        divisions: _far.length - 1,
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 14,
                        ),
                        semanticFormatterCallback: (v) =>
                            l10n.distanceKm('${_far[v.round()].round()}'),
                        onChanged: (v) {
                          setState(() => _radius = _far[v.round()]);
                          _fit();
                        },
                      ),
                      HsButton(
                        label: l10n.save,
                        busy: _busy,
                        onTap: _moving ? null : _keep,
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
