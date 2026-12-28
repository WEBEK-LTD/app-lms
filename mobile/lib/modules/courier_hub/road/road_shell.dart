import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/l10n/l10n.dart';
import '../../../core/routing/app_module.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/common.dart';
import '../../delivery/data/delivery_providers.dart';
import 'road_data.dart';
import 'road_look.dart';
import 'road_widgets.dart';

/// 302 Yallapp Courier's tabs inside a company.
abstract final class RoadPaths {
  static const now = '/courier';
  static const jobs = '/courier-jobs';
  static const days = '/courier-days';
}

final roadTabs = [
  ShellTab(
    icon: AppIcons.headingNow,
    label: (c) => c.l10n.roadTabNow,
    location: RoadPaths.now,
  ),
  ShellTab(
    icon: AppIcons.jobs,
    label: (c) => c.l10n.roadTabJobs,
    location: RoadPaths.jobs,
  ),
  ShellTab(
    icon: AppIcons.days,
    label: (c) => c.l10n.roadTabDays,
    location: RoadPaths.days,
  ),
  ShellTab(
    icon: AppIcons.account,
    label: (c) => c.l10n.tabAccount,
    location: '/account',
  ),
];

/// How often the work is asked for again while the app is on screen: a
/// notification may be off, or late.
const roadReloadEvery = Duration(seconds: 60);

/// 302 The tabs, with on and off duty in the middle, under the thumb.
class RoadShell extends ConsumerStatefulWidget {
  const RoadShell({super.key, required this.shell});

  final StatefulNavigationShell shell;

  @override
  ConsumerState<RoadShell> createState() => _RoadShellState();
}

class _RoadShellState extends ConsumerState<RoadShell>
    with WidgetsBindingObserver {
  Timer? _again;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _start();
  }

  void _start() => _again ??= Timer.periodic(roadReloadEvery, (_) {
    if (ref.read(isCourierProvider)) roadReload(ref);
  });

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      if (_again == null && ref.read(isCourierProvider)) roadReload(ref);
      _start();
    } else if (state == AppLifecycleState.paused) {
      _again?.cancel();
      _again = null;
    }
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _again?.cancel();
    super.dispose();
  }

  void _go(int i) {
    FocusManager.instance.primaryFocus?.unfocus();
    widget.shell.goBranch(i, initialLocation: i == widget.shell.currentIndex);
  }

  @override
  Widget build(BuildContext context) {
    final road = Road.of(context);
    final courier = ref.watch(isCourierProvider);
    if (courier) {
      // A new job is felt, not only seen.
      ref.listen(availableJobsProvider, (before, now) {
        if (before != null && !now.loading && now.count > before.count) {
          HapticFeedback.heavyImpact();
        }
      });
    }
    final waiting = courier ? ref.watch(availableJobsProvider).count : 0;
    Widget tab(int i) => Expanded(
      child: _Tab(
        key: ValueKey('road-tab-$i'),
        icon: roadTabs[i].icon,
        label: roadTabs[i].label(context),
        selected: widget.shell.currentIndex == i,
        count: i == 1 ? waiting : 0,
        onTap: () => _go(i),
      ),
    );
    return Scaffold(
      backgroundColor: road.ground,
      body: widget.shell,
      // The round switch stands out over the page, which goes on behind it.
      extendBody: true,
      bottomNavigationBar: MediaQuery.withClampedTextScaling(
        maxScaleFactor: 1.35,
        child: Stack(
          alignment: Alignment.bottomCenter,
          children: [
            Padding(
              padding: EdgeInsets.only(top: courier ? 28 : 0),
              child: Material(
                color: road.panel,
                child: SafeArea(
                  top: false,
                  child: SizedBox(
                    height: 72,
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        tab(0),
                        tab(1),
                        if (courier) const SizedBox(width: 96),
                        tab(2),
                        tab(3),
                      ],
                    ),
                  ),
                ),
              ),
            ),
            if (courier)
              const SafeArea(
                top: false,
                child: Padding(
                  padding: EdgeInsets.only(bottom: 6),
                  child: _Duty(),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _Tab extends StatelessWidget {
  const _Tab({
    super.key,
    required this.icon,
    required this.label,
    required this.selected,
    required this.count,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final bool selected;
  final int count;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final road = Road.of(context);
    final color = selected ? road.ink : road.soft;
    return Semantics(
      button: true,
      selected: selected,
      label: count > 0 ? '$label, $count' : label,
      excludeSemantics: true,
      onTap: onTap,
      child: InkResponse(
        onTap: onTap,
        radius: 44,
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Badge(
              isLabelVisible: count > 0,
              label: Text('$count'),
              backgroundColor: Road.ember,
              textColor: Road.onEmber,
              textStyle: TextStyle(
                fontFamily: roadFont(context),
                fontSize: 12,
                fontWeight: FontWeight.w800,
              ),
              child: AppIcon(icon, size: 27, color: color, filled: selected),
            ),
            const SizedBox(height: 2),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 2),
              child: FittedBox(
                fit: BoxFit.scaleDown,
                child: Text(
                  label,
                  maxLines: 1,
                  style: TextStyle(
                    fontSize: 12,
                    height: 1.5,
                    fontWeight: selected ? FontWeight.w800 : FontWeight.w600,
                    color: color,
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

/// On and off duty: a round switch that stands out of the bar.
class _Duty extends ConsumerStatefulWidget {
  const _Duty();

  @override
  ConsumerState<_Duty> createState() => _DutyState();
}

class _DutyState extends ConsumerState<_Duty> {
  bool _busy = false;

  Future<void> _switch(bool on) async {
    HapticFeedback.mediumImpact();
    setState(() => _busy = true);
    await roadSetDuty(context, ref, on);
    if (mounted) setState(() => _busy = false);
  }

  @override
  Widget build(BuildContext context) {
    final road = Road.of(context);
    final l10n = context.l10n;
    final me = ref.watch(courierProfileProvider).value;
    final on = me?.onDuty ?? false;
    final ink = on ? road.onBar : road.ink;
    return Semantics(
      key: const ValueKey('courier-duty'),
      toggled: on,
      label: l10n.courierOnDuty,
      excludeSemantics: true,
      onTap: me == null || _busy ? null : () => _switch(!on),
      child: AnimatedContainer(
        duration: roadStill(context)
            ? Duration.zero
            : const Duration(milliseconds: 260),
        width: 92,
        height: 92,
        decoration: BoxDecoration(
          color: on ? road.bar : road.raised,
          shape: BoxShape.circle,
          border: Border.all(color: road.ground, width: 6),
        ),
        child: Material(
          type: MaterialType.transparency,
          child: InkResponse(
            onTap: me == null || _busy ? null : () => _switch(!on),
            radius: 46,
            containedInkWell: true,
            customBorder: const CircleBorder(),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 9),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  if (_busy)
                    SizedBox.square(
                      dimension: 28,
                      child: CircularProgressIndicator(
                        strokeWidth: 3,
                        color: ink,
                      ),
                    )
                  else
                    AppIcon(
                      AppIcons.duty,
                      size: 32,
                      color: on ? Road.ember : ink,
                    ),
                  FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Text(
                      on ? l10n.courierOnDuty : l10n.hubOffDuty,
                      maxLines: 1,
                      style: TextStyle(
                        fontSize: 12,
                        height: 1.5,
                        fontWeight: FontWeight.w800,
                        color: ink,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// A screen of the courier's work, for the company's couriers only: anyone
/// else is told so, and nothing is asked of the server for them.
class RoadCouriersOnly extends ConsumerWidget {
  const RoadCouriersOnly({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    if (ref.watch(isCourierProvider)) return child;
    return Scaffold(
      body: SafeArea(
        child: MessageView(
          icon: AppIcons.courier,
          title: context.l10n.notCourierTitle,
          message: context.l10n.notCourierMessage,
        ),
      ),
    );
  }
}

/// The status bar's icons over the scene or the map at the top of a screen.
class RoadBarOver extends StatelessWidget {
  const RoadBarOver({super.key, required this.scene, required this.child});

  /// The scene is Midnight by day too; the map is the ground's colour.
  final bool scene;
  final Widget child;

  @override
  Widget build(BuildContext context) => AnnotatedRegion<SystemUiOverlayStyle>(
    value: overlayStyleOn(scene ? Road.night.ground : Road.of(context).ground),
    child: child,
  );
}
