import 'dart:async';
import 'dart:math' as math;
import 'dart:ui' show PointerDeviceKind;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../data/hs_providers.dart';
import '../hs_paths.dart';
import '../widgets/ask_sheet.dart';
import '../widgets/hs_map.dart';
import '../widgets/hs_widgets.dart';
import '../widgets/pro_sheet.dart';

/// 331 Where the home services app opens: the customer's address, who is
/// nearest in each trade swiped through, every service, and the nearest
/// people on the map and under it.
class HsHomeScreen extends ConsumerStatefulWidget {
  const HsHomeScreen({super.key, this.ask});

  /// The service whose question opens over the home.
  final int? ask;

  @override
  ConsumerState<HsHomeScreen> createState() => _HsHomeScreenState();
}

class _HsHomeScreenState extends ConsumerState<HsHomeScreen> {
  bool _asked = false;
  Timer? _look;

  @override
  void initState() {
    super.initState();
    // What is under way moves on its own.
    _look = Timer.periodic(const Duration(seconds: 15), (_) {
      if (ref.read(hsLiveProvider).value != null) {
        ref.invalidate(hsLiveProvider);
      }
    });
  }

  @override
  void dispose() {
    _look?.cancel();
    super.dispose();
  }

  @override
  void didUpdateWidget(HsHomeScreen old) {
    super.didUpdateWidget(old);
    if (old.ask != widget.ask) _asked = false;
  }

  void _askOnce(HsFront front) {
    final service = front.services.where((s) => s.id == widget.ask).firstOrNull;
    if (_asked || service == null) return;
    _asked = true;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) askFor(context, service);
    });
  }

  @override
  Widget build(BuildContext context) {
    final front = ref.watch(hsFrontProvider);
    // The last answer stays while a new address is looked up.
    final value = front.value;
    if (value != null) _askOnce(value);
    return Scaffold(
      body: value != null
          ? RefreshIndicator(
              onRefresh: () {
                ref.invalidate(hsLiveProvider);
                return ref.refresh(hsFrontProvider.future);
              },
              child: _Front(front: value),
            )
          : front.hasError
          ? ErrorView(
              error: front.error!,
              onRetry: () => ref.invalidate(hsFrontProvider),
            )
          : const LoadingView(),
    );
  }
}

class _Front extends ConsumerWidget {
  const _Front({required this.front});

  final HsFront front;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final place = ref.watch(hsPlaceProvider);
    final live = ref.watch(hsLiveProvider).value;
    final top = MediaQuery.paddingOf(context).top;
    final heroes = [
      for (final s in front.services)
        if (s.nearest != null) s,
    ];
    void address() => context.push(HsPaths.address);
    return Stack(
      children: [
        ListView(
          padding: EdgeInsets.fromLTRB(
            16,
            top + 4,
            16,
            endRoom(context, live == null ? 24 : 100),
          ),
          children: [
            Row(
              children: [
                Expanded(
                  child: HsPress(
                    onTap: address,
                    child: ConstrainedBox(
                      constraints: const BoxConstraints(minHeight: 50),
                      child: Row(
                        children: [
                          AppIcon(
                            HsIcons.place,
                            size: 26,
                            filled: true,
                            color: p.primary,
                          ),
                          const SizedBox(width: 6),
                          Expanded(
                            child: Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  l10n.hsYourAddress,
                                  style: TextStyle(
                                    fontSize: 14,
                                    height: 1.3,
                                    color: p.textSecondary,
                                  ),
                                ),
                                Text(
                                  place?.address ?? l10n.hsSetAddress,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                    fontSize: 18,
                                    height: 1.3,
                                    fontWeight: FontWeight.w700,
                                    color: context.hsInk,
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
                const SizedBox(width: 12),
                HsRound(
                  icon: HsIcons.requests,
                  label: l10n.hsTabOrders,
                  onTap: () => context.go(HsPaths.orders),
                ),
              ],
            ),
            if (!front.served) ...[
              const SizedBox(height: 12),
              _Quiet(l10n.hsNotServed),
            ],
            if (heroes.isNotEmpty) ...[
              const SizedBox(height: 12),
              _Hero(services: heroes),
            ],
            const SizedBox(height: 22),
            _Services(front.services),
            if (front.nearest.isNotEmpty) ...[
              const SizedBox(height: 26),
              Row(
                children: [
                  Expanded(
                    child: Text(
                      place == null ? l10n.hsTopRated : l10n.hsNearYou,
                      style: hsBig(context, 22),
                    ),
                  ),
                  HsPress(
                    onTap: address,
                    child: Padding(
                      padding: const EdgeInsets.symmetric(vertical: 10),
                      child: Text(
                        place == null
                            ? l10n.hsSetAddress
                            : l10n.hsChangeAddress,
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w600,
                          color: p.primary,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              _MiniMap(front: front, place: place, onTap: address),
              const SizedBox(height: 8),
              _Nearest(front: front),
            ] else if (front.services.isNotEmpty && place != null) ...[
              const SizedBox(height: 26),
              _Quiet(l10n.hsNobodyNear),
            ],
            const _WorkWithUs(),
          ],
        ),
        PositionedDirectional(
          start: 16,
          end: 16,
          bottom: endRoom(context, 12),
          child: AnimatedSwitcher(
            duration: hsTime(context, 500),
            transitionBuilder: (child, t) => SlideTransition(
              position: Tween(
                begin: const Offset(0, 1.6),
                end: Offset.zero,
              ).animate(CurvedAnimation(parent: t, curve: hsSpring)),
              child: child,
            ),
            child: live == null
                ? const SizedBox.shrink()
                : HsLiveBar(key: ValueKey(live.id), order: live),
          ),
        ),
      ],
    );
  }
}

/// The way to the work for someone who does it here, or may apply.
class _WorkWithUs extends ConsumerWidget {
  const _WorkWithUs();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final works = ref.watch(hsMeProvider).value?.me != null;
    final joining = ref.watch(hsConfigProvider.select((c) => c.joining));
    if (!works && !joining) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.only(top: 22),
      child: HsChoice(
        label: works ? l10n.hsTabWork : l10n.hsWorkWithUs,
        onTap: () => context.push(HsPaths.work),
      ),
    );
  }
}

class _Quiet extends StatelessWidget {
  const _Quiet(this.text);

  final String text;

  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
    decoration: BoxDecoration(
      color: context.hsGrey,
      borderRadius: BorderRadius.circular(26),
    ),
    child: Text(
      text,
      style: TextStyle(
        fontSize: 16,
        height: 1.4,
        fontWeight: FontWeight.w600,
        color: context.hsInk,
      ),
    ),
  );
}

/// Each trade by its photo and who is nearest in it, turned over like the
/// leaves of a book: the photo moves slower than the face in front of it.
class _Hero extends ConsumerStatefulWidget {
  const _Hero({required this.services});

  final List<HsService> services;

  @override
  ConsumerState<_Hero> createState() => _HeroState();
}

class _HeroState extends ConsumerState<_Hero> {
  final _pages = PageController();

  @override
  void dispose() {
    _pages.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final flat = MediaQuery.disableAnimationsOf(context);
    final side = Directionality.of(context) == TextDirection.rtl ? -1.0 : 1.0;
    final scale = MediaQuery.textScalerOf(context).scale(100) / 100;
    return ClipRRect(
      borderRadius: BorderRadius.circular(hsCard),
      child: SizedBox(
        height: 172 + 60 * (scale.clamp(1, 2) - 1),
        child: ColoredBox(
          color: Colors.black,
          child: Stack(
            children: [
              PageView.builder(
                controller: _pages,
                // A mouse turns them too.
                scrollBehavior: const MaterialScrollBehavior().copyWith(
                  dragDevices: PointerDeviceKind.values.toSet(),
                  scrollbars: false,
                ),
                itemCount: widget.services.length,
                itemBuilder: (context, i) {
                  final s = widget.services[i];
                  return AnimatedBuilder(
                    animation: _pages,
                    builder: (context, _) {
                      final page = _pages.hasClients && _pages.page != null
                          ? _pages.page!
                          : 0.0;
                      final d = flat ? 0.0 : (i - page).clamp(-1.0, 1.0);
                      return _HeroPage(
                        service: s,
                        offset: d * side,
                        onTap: () => askFor(context, s),
                      );
                    },
                  );
                },
              ),
              PositionedDirectional(
                top: 18,
                end: 20,
                child: ExcludeSemantics(
                  child: AnimatedBuilder(
                    animation: _pages,
                    builder: (context, _) {
                      final page = _pages.hasClients && _pages.page != null
                          ? _pages.page!
                          : 0.0;
                      return Row(
                        children: [
                          for (var i = 0; i < widget.services.length; i++)
                            Container(
                              width: 7,
                              height: 7,
                              margin: const EdgeInsetsDirectional.only(
                                start: 6,
                              ),
                              decoration: BoxDecoration(
                                shape: BoxShape.circle,
                                color: Colors.white.withValues(
                                  alpha:
                                      0.4 +
                                      0.6 * math.max(0, 1 - (i - page).abs()),
                                ),
                              ),
                            ),
                        ],
                      );
                    },
                  ),
                ),
              ),
              // For a screen reader and a mouse: the page's own name.
              Positioned.fill(
                child: IgnorePointer(
                  child: Semantics(label: l10n.hsNearYou, container: true),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _HeroPage extends StatelessWidget {
  const _HeroPage({
    required this.service,
    required this.offset,
    required this.onTap,
  });

  final HsService service;

  /// How far this page is from the middle, in pages.
  final double offset;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final pro = service.nearest!;
    final away = offset.abs();
    return Semantics(
      button: true,
      onTap: onTap,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: onTap,
        child: Transform(
          alignment: offset > 0 ? Alignment.centerLeft : Alignment.centerRight,
          transform: Matrix4.identity()
            ..setEntry(3, 2, 0.0011)
            ..rotateY(-offset * 28 * math.pi / 180)
            ..scaleByDouble(1 - 0.1 * away, 1 - 0.1 * away, 1, 1),
          child: ClipRect(
            child: Stack(
              fit: StackFit.expand,
              children: [
                Transform.translate(
                  offset: Offset(-offset * 130, 0),
                  child: Transform.scale(
                    scale: 1.16,
                    child: AppNetworkImage(
                      url: service.image,
                      seed: service.id,
                      placeholderIcon: HsIcons.tools,
                    ),
                  ),
                ),
                const ColoredBox(color: Color(0x6B000000)),
                Opacity(
                  opacity: (1 - away * 1.6).clamp(0, 1),
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(18, 34, 18, 18),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Container(
                          padding: const EdgeInsets.all(3),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(29),
                          ),
                          child: HsFace.of(pro, size: 74, radius: 26),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.end,
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                pro.distanceKm == null
                                    ? service.job
                                    : '${l10n.hsNearestJob(service.job)} · '
                                          '${hsDistance(l10n, pro.distanceKm!)}',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontSize: 15.5,
                                  height: 1.3,
                                  fontWeight: FontWeight.w500,
                                  color: Colors.white,
                                ),
                              ),
                              Text(
                                pro.name,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontSize: 25,
                                  height: 1.3,
                                  fontWeight: FontWeight.w800,
                                  color: Colors.white,
                                ),
                              ),
                              const SizedBox(height: 2),
                              HsStars(pro.rating, color: Colors.white),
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
        ),
      ),
    );
  }
}

/// Every service at once, by its photo.
class _Services extends ConsumerWidget {
  const _Services(this.services);

  final List<HsService> services;

  @override
  Widget build(BuildContext context, WidgetRef ref) => LayoutBuilder(
    builder: (context, box) {
      final across = math.max(3, box.maxWidth ~/ 150);
      final wide = (box.maxWidth - 12 * (across - 1)) / across;
      return Wrap(
        spacing: 12,
        runSpacing: 16,
        children: [
          for (final s in services)
            SizedBox(
              width: wide - 0.01,
              child: HsPress(
                onTap: () => askFor(context, s),
                child: Column(
                  children: [
                    AppNetworkImage(
                      url: s.image,
                      seed: s.id,
                      radius: 26,
                      width: wide,
                      height: wide / 1.12,
                      placeholderIcon: HsIcons.tools,
                    ),
                    const SizedBox(height: 7),
                    Text(
                      s.name,
                      maxLines: 2,
                      textAlign: TextAlign.center,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 15,
                        height: 1.3,
                        fontWeight: FontWeight.w600,
                        color: context.hsInk,
                      ),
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

/// Who is around, by their faces, and the nearest one's way here.
class _MiniMap extends ConsumerWidget {
  const _MiniMap({
    required this.front,
    required this.place,
    required this.onTap,
  });

  final HsFront front;
  final HsPlace? place;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final shown = front.nearest.take(4).toList();
    final first = shown.first;
    final home = place?.at;
    final road = home == null
        ? null
        : ref.watch(hsRoadProvider((first.position, home))).value;
    return HsPress(
      onTap: onTap,
      label: context.l10n.hsChangeAddress,
      child: ClipRRect(
        borderRadius: BorderRadius.circular(hsCard),
        child: SizedBox(
          height: 196,
          child: HsMap(
            still: true,
            padding: const EdgeInsets.all(38),
            focus: [?home, for (final pro in shown) pro.position],
            pins: [
              for (final pro in shown)
                (
                  pro: pro,
                  at: pro.position,
                  near: home != null && pro == first,
                ),
            ],
            home: home,
            road: home == null
                ? const []
                : road?.points ?? [first.position, home],
            straight: road == null,
          ),
        ),
      ),
    );
  }
}

/// The nearest four; each slides to its new place when the address changes.
class _Nearest extends StatelessWidget {
  const _Nearest({required this.front});

  final HsFront front;

  @override
  Widget build(BuildContext context) {
    final jobs = {for (final s in front.services) s.id: s.job};
    final shown = front.nearest.take(4).toList();
    final row = math.max(
      76.0,
      MediaQuery.textScalerOf(context).scale(1) * 52 + 14,
    );
    return SizedBox(
      height: row * shown.length,
      child: Stack(
        children: [
          for (final (i, pro) in shown.indexed)
            AnimatedPositionedDirectional(
              key: ValueKey(pro.id),
              duration: hsTime(context, 700),
              curve: hsSpring,
              top: row * i,
              start: 0,
              end: 0,
              height: row,
              child: HsProRow(
                pro: pro,
                job:
                    pro.services.map((s) => jobs[s]).nonNulls.firstOrNull ?? '',
                onTap: () => showPro(context, pro),
              ),
            ),
        ],
      ),
    );
  }
}

/// The request under way, seen from the home: who is coming and when.
class HsLiveBar extends StatelessWidget {
  const HsLiveBar({super.key, required this.order});

  final HsOrder order;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final pro = order.pro;
    final name = pro?.name.split(' ').first ?? '';
    final words = switch (order.status) {
      HsStatus.onTheWay => l10n.hsOnTheWay(name),
      HsStatus.arrived => l10n.hsArrived(name),
      HsStatus.working => l10n.hsWorking(name),
      HsStatus.chosen => l10n.hsChosen(name),
      _ => order.service?.name ?? order.problem,
    };
    return Semantics(
      button: true,
      child: HsPress(
        onTap: () => context.push(HsPaths.order(order.id)),
        child: Container(
          constraints: const BoxConstraints(minHeight: 64),
          padding: const EdgeInsetsDirectional.fromSTEB(9, 9, 20, 9),
          decoration: BoxDecoration(
            color: Colors.black,
            borderRadius: BorderRadius.circular(32),
            border: context.palette.isDark
                ? Border.all(color: const Color(0xFF2C2C2E))
                : null,
          ),
          child: Row(
            children: [
              if (pro != null)
                HsFace.of(pro, size: 46, radius: 23)
              else
                Container(
                  width: 46,
                  height: 46,
                  decoration: const BoxDecoration(
                    color: Color(0xFF2C2C2E),
                    shape: BoxShape.circle,
                  ),
                  child: const AppIcon(
                    HsIcons.time,
                    size: 24,
                    color: Colors.white,
                  ),
                ),
              const SizedBox(width: 12),
              Expanded(
                child: Text(
                  words,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 16.5,
                    height: 1.3,
                    fontWeight: FontWeight.w700,
                    color: Colors.white,
                  ),
                ),
              ),
              if (order.status == HsStatus.open) ...[
                const SizedBox(width: 10),
                Text(
                  '${order.offers.length}',
                  style: const TextStyle(
                    fontSize: 22,
                    fontWeight: FontWeight.w800,
                    color: Colors.white,
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
