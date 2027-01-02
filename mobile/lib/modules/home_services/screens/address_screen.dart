import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart' show MapController;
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
import '../../delivery/data/delivery_providers.dart'
    show LocateProblem, locatorProvider;
import '../../delivery/data/my_address.dart' show addressLine;
import '../data/hs_providers.dart';
import '../hs_paths.dart';
import '../widgets/hs_map.dart';
import '../widgets/hs_widgets.dart';

/// 331 The customer's address: the map moves under a pin that stays, and
/// whoever is nearest to it shows at once. Pops true once it is kept.
class HsAddressScreen extends ConsumerStatefulWidget {
  const HsAddressScreen({super.key});

  @override
  ConsumerState<HsAddressScreen> createState() => _HsAddressScreenState();
}

class _HsAddressScreenState extends ConsumerState<HsAddressScreen> {
  final _map = MapController();
  final _details = TextEditingController();
  Timer? _rest;
  late HsPoint _centre;
  String? _name;
  bool _naming = false;
  bool _moving = false;
  bool _locating = false;
  List<HsPro> _pros = const [];
  int _asked = 0;

  /// Nearest to the middle of the map, by the streets once it rests.
  HsPro? _near;

  @override
  void initState() {
    super.initState();
    final place = ref.read(hsPlaceProvider);
    final front = ref.read(hsFrontProvider).value;
    _pros = front?.nearest ?? const [];
    _details.text = place?.details ?? '';
    _name = place?.address;
    _centre =
        place?.at ??
        front?.areas.firstOrNull?.at ??
        _pros.firstOrNull?.position ??
        (lat: 30.0444, lng: 31.2357);
    _near = _closest();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      if (place == null) {
        _locate(quiet: true);
      }
      _look();
    });
  }

  @override
  void dispose() {
    _rest?.cancel();
    _details.dispose();
    super.dispose();
  }

  HsPro? _closest() => _pros.isEmpty
      ? null
      : _pros.reduce(
          (a, b) =>
              hsKm(a.position, _centre) <= hsKm(b.position, _centre) ? a : b,
        );

  void _moved(HsPoint centre, {required bool settled}) {
    _centre = centre;
    _rest?.cancel();
    _rest = Timer(const Duration(milliseconds: 450), () {
      if (mounted) _look();
    });
    setState(() {
      _moving = !settled;
      _near = _closest();
    });
  }

  /// The place's name, and who is nearest to it by the streets.
  Future<void> _look() async {
    final asked = ++_asked, at = _centre;
    setState(() {
      _naming = true;
      _moving = false;
    });
    String? name;
    var pros = _pros;
    await Future.wait([
      () async {
        try {
          name = addressLine(
            await ref.read(yallappApiProvider).getMapAddress(at.lat, at.lng),
          );
        } on ApiException {
          // The door is typed then.
        }
      }(),
      () async {
        try {
          pros = await ref.read(hsApiProvider).pros(at);
        } on ApiException {
          // Who is nearest stays as the crow flies.
        }
      }(),
    ]);
    if (!mounted || asked != _asked) return;
    setState(() {
      _naming = false;
      _name = name;
      _pros = pros;
      _near = pros.firstOrNull;
    });
  }

  Future<void> _locate({bool quiet = false}) async {
    if (_locating) return;
    setState(() => _locating = true);
    final found = await ref.read(locatorProvider).current();
    if (!mounted) return;
    setState(() => _locating = false);
    final l10n = context.l10n;
    if (found.position case final at?) {
      _map.move(LatLng(at.lat, at.lng), 17);
      _moved((lat: at.lat, lng: at.lng), settled: true);
    } else if (!quiet) {
      showMessage(context, switch (found.problem) {
        LocateProblem.off => l10n.locateOff,
        LocateProblem.denied => l10n.locateDenied,
        _ => l10n.locateFailed,
      });
    }
  }

  Future<void> _search() async {
    final place = await showHsSheet<TaxiPlace>(
      context,
      (_) => HsPlaceSearch(near: _centre),
    );
    if (place == null || !mounted) return;
    _map.move(LatLng(place.lat!, place.lng!), 17);
    _moved((lat: place.lat!, lng: place.lng!), settled: true);
  }

  Future<void> _keep() async {
    final details = _details.text.trim();
    await ref
        .read(hsPlaceProvider.notifier)
        .set(
          HsPlace(
            address: _name ?? (details.isEmpty ? null : details),
            details: details.isEmpty ? null : details,
            at: _centre,
          ),
        );
    if (!mounted) return;
    context.canPop() ? context.pop(true) : context.go(HsPaths.home);
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final near = _near;
    final map = ref.watch(hsConfigProvider.select((c) => c.map));
    final jobs = {
      for (final s
          in ref.watch(hsFrontProvider).value?.services ?? const <HsService>[])
        s.id: s.job,
    };
    final road = near == null || _moving || _naming
        ? null
        : ref.watch(hsRoadProvider((near.position, _centre))).value;
    final top = MediaQuery.paddingOf(context).top;
    // Without a name for the place, the door has to be written.
    final ready = _name != null || _details.text.trim().isNotEmpty;
    return Scaffold(
      resizeToAvoidBottomInset: true,
      body: LayoutBuilder(
        builder: (context, box) => Stack(
          children: [
            Positioned(
              top: 0,
              left: 0,
              right: 0,
              height: math.max(260, box.maxHeight * 0.74),
              child: Stack(
                children: [
                  HsMap(
                    controller: _map,
                    centre: _centre,
                    onMoved: _moved,
                    credit: const Alignment(0, -1),
                    road: near == null || _moving
                        ? const []
                        : road?.points ?? [near.position, _centre],
                    straight: road == null,
                    pins: [
                      for (final pro in _pros.take(12))
                        (pro: pro, at: pro.position, near: pro.id == near?.id),
                    ],
                  ),
                  HsDropPin(lifted: _moving),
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
                        ? context.pop(false)
                        : context.go(HsPaths.home),
                  ),
                  const Spacer(),
                  if (map.search) ...[
                    HsRound(
                      icon: HsIcons.search,
                      label: l10n.hsSearchStreet,
                      color: p.background,
                      onTap: _search,
                    ),
                    const SizedBox(width: 10),
                  ],
                  HsRound(
                    icon: HsIcons.me,
                    label: l10n.rideMyLocation,
                    color: p.background,
                    onTap: _locating ? null : _locate,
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
                        l10n.hsYourAddress,
                        style: TextStyle(fontSize: 15, color: p.textSecondary),
                      ),
                      Text(
                        _name ?? (_naming ? '…' : l10n.hsMoveMap),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: hsBig(context, 22),
                      ),
                      const SizedBox(height: 10),
                      if (near != null)
                        SizedBox(
                          height: math.max(
                            64,
                            MediaQuery.textScalerOf(context).scale(1) * 52 + 8,
                          ),
                          child: AnimatedSwitcher(
                            duration: hsTime(context, 300),
                            child: HsProRow(
                              key: ValueKey(near.id),
                              pro: near,
                              job:
                                  near.services
                                      .map((s) => jobs[s])
                                      .nonNulls
                                      .firstOrNull ??
                                  '',
                              onTap: null,
                            ),
                          ),
                        )
                      else if (!_naming)
                        Text(
                          l10n.hsNobodyNear,
                          style: TextStyle(
                            fontSize: 16,
                            color: p.textSecondary,
                          ),
                        ),
                      const SizedBox(height: 10),
                      HsField(
                        controller: _details,
                        hint: l10n.hsDoor,
                        maxLength: 200,
                        onChanged: (_) => setState(() {}),
                      ),
                      const SizedBox(height: 10),
                      HsButton(
                        label: l10n.hsConfirmAddress,
                        onTap: ready && !_moving ? _keep : null,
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

/// A street by its name.
class HsPlaceSearch extends ConsumerStatefulWidget {
  const HsPlaceSearch({super.key, required this.near});

  final HsPoint near;

  @override
  ConsumerState<HsPlaceSearch> createState() => _HsPlaceSearchState();
}

class _HsPlaceSearchState extends ConsumerState<HsPlaceSearch> {
  final _words = TextEditingController();
  final _session = DateTime.now().microsecondsSinceEpoch.toRadixString(36);
  Timer? _wait;
  List<TaxiPlace> _found = const [];
  String? _problem;
  bool _busy = false;

  @override
  void dispose() {
    _wait?.cancel();
    _words.dispose();
    super.dispose();
  }

  void _typed(String words) {
    _wait?.cancel();
    if (words.trim().length < 2) {
      setState(() => _found = const []);
      return;
    }
    _wait = Timer(const Duration(milliseconds: 350), () => _ask(words.trim()));
  }

  Future<void> _ask(String words) async {
    setState(() => _busy = true);
    List<TaxiPlace>? found;
    String? problem;
    try {
      found = await ref
          .read(yallappApiProvider)
          .searchTaxiPlaces(
            words,
            lat: widget.near.lat,
            lng: widget.near.lng,
            session: _session,
          );
    } on ApiException catch (e) {
      problem = e.message;
    }
    if (!mounted || _words.text.trim() != words) return;
    setState(() {
      _busy = false;
      _found = found ?? _found;
      _problem = problem ?? (found!.isEmpty ? context.l10n.hsNoStreet : null);
    });
  }

  Future<void> _choose(TaxiPlace place) async {
    var chosen = place;
    if (!place.located) {
      try {
        chosen = await ref
            .read(yallappApiProvider)
            .getTaxiPlace(place.id, session: _session);
      } on ApiException catch (e) {
        if (mounted) setState(() => _problem = e.message);
        return;
      }
    }
    if (mounted && chosen.located) Navigator.of(context).pop(chosen);
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return SizedBox(
      height: MediaQuery.sizeOf(context).height * 0.7,
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
            child: HsField(
              controller: _words,
              hint: context.l10n.hsSearchStreet,
              icon: HsIcons.search,
              autofocus: true,
              onChanged: _typed,
            ),
          ),
          SizedBox(
            height: 2,
            child: _busy ? const LinearProgressIndicator() : null,
          ),
          Expanded(
            child: ListView(
              padding: const EdgeInsets.fromLTRB(16, 4, 16, 16),
              children: [
                if (_problem != null)
                  Padding(
                    padding: const EdgeInsets.all(12),
                    child: Text(
                      _problem!,
                      style: TextStyle(fontSize: 16, color: p.textSecondary),
                    ),
                  ),
                for (final place in _found)
                  HsPress(
                    onTap: () => _choose(place),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 6,
                        vertical: 11,
                      ),
                      child: Row(
                        children: [
                          AppIcon(
                            HsIcons.place,
                            size: 26,
                            filled: true,
                            color: p.primary,
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  place.name,
                                  style: TextStyle(
                                    fontSize: 17,
                                    fontWeight: FontWeight.w600,
                                    color: context.hsInk,
                                  ),
                                ),
                                if (place.address case final address?)
                                  Text(
                                    address,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(
                                      fontSize: 14.5,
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
              ],
            ),
          ),
        ],
      ),
    );
  }
}
