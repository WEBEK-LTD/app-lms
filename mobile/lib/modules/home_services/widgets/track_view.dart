import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/format/bidi.dart';
import '../../../core/format/dates.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/services/external_links.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../data/hs_providers.dart';
import '../hs_paths.dart';
import 'hs_map.dart';
import 'hs_widgets.dart';
import 'offers_view.dart' show hsNight;

/// The last message read in each conversation, until the app closes.
class HsReadMessages extends Notifier<Map<int, int>> {
  @override
  Map<int, int> build() => const {};

  void read(int order, int message) {
    if ((state[order] ?? 0) < message) state = {...state, order: message};
  }
}

final hsReadProvider = NotifierProvider<HsReadMessages, Map<int, int>>(
  HsReadMessages.new,
);

/// 331 Who took the job, on their way along the streets: their face moving
/// on the map, and in how many minutes they are at the door.
class HsTrackView extends ConsumerStatefulWidget {
  const HsTrackView({
    super.key,
    required this.order,
    required this.onBack,
    required this.onCancel,
  });

  final HsOrder order;
  final VoidCallback onBack;
  final VoidCallback? onCancel;

  @override
  ConsumerState<HsTrackView> createState() => _HsTrackViewState();
}

class _HsTrackViewState extends ConsumerState<HsTrackView> {
  final _card = GlobalKey();
  double _cardHeight = 300;

  /// Where the streets were last asked from: again only once they left
  /// them or went a good part of the way.
  HsPoint? _asked;

  HsPoint get _now {
    final pro = widget.order.pro!;
    return widget.order.live?.at ?? pro.position;
  }

  HsPoint _from() {
    final now = _now, asked = _asked;
    if (asked == null || hsKm(asked, now) > 0.5) return _asked = now;
    return asked;
  }

  /// What is left of [line] from where they are.
  static List<HsPoint> _left(List<HsPoint> line, HsPoint now) {
    if (line.length < 2) return line;
    final near = line.map((p) => hsKm(p, now)).reduce(math.min);
    // Streets that pass the same corner twice: they are on the later one.
    final best = line.lastIndexWhere((p) => hsKm(p, now) < near + 0.02);
    return [now, ...line.skip(math.min(best + 1, line.length - 1))];
  }

  static double _length(List<HsPoint> line) {
    var km = 0.0;
    for (var i = 1; i < line.length; i++) {
      km += hsKm(line[i - 1], line[i]);
    }
    return km;
  }

  void _measure() {
    final box = _card.currentContext?.findRenderObject() as RenderBox?;
    if (box != null && (box.size.height - _cardHeight).abs() > 2) {
      setState(() => _cardHeight = box.size.height);
    }
  }

  @override
  Widget build(BuildContext context) {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _measure();
    });
    final l10n = context.l10n;
    final order = widget.order;
    final pro = order.pro;
    if (pro == null) return const Scaffold();
    final home = order.place.at, now = _now;
    final coming =
        order.status == HsStatus.chosen || order.status == HsStatus.onTheWay;
    // At the corner already: no streets to draw.
    final there = hsKm(now, home) < 0.06;
    final road = coming && !there
        ? ref.watch(hsRoadProvider((_from(), home))).value
        : null;
    final line = !coming
        ? const <HsPoint>[]
        : road == null
        ? [now, home]
        : _left(road.points, now);
    // By the streets when the map knows them, else at a city's pace.
    final minutes = road == null
        ? (hsKm(now, home) * 1.35 / 25 * 60).ceil() + 1
        : math.max(
            1,
            (road.minutes *
                    (_length(line) / math.max(0.01, _length(road.points))))
                .ceil(),
          );
    final name = pro.name.split(' ').first;
    final later = order.status == HsStatus.chosen && order.at != null;
    final title = switch (order.status) {
      HsStatus.onTheWay => l10n.hsOnTheWay(name),
      HsStatus.arrived => l10n.hsArrived(name),
      HsStatus.working => l10n.hsWorking(name),
      _ => l10n.hsChosen(name),
    };
    final read = ref.watch(hsReadProvider)[order.id] ?? 0;
    final unread = (order.lastMessageId ?? 0) > read;
    final top = MediaQuery.paddingOf(context).top;
    const white = Colors.white, quiet = Color(0xFFAEAEB2);
    return Scaffold(
      body: Stack(
        children: [
          Positioned.fill(
            child: HsMap(
              padding: EdgeInsets.fromLTRB(56, top + 70, 56, _cardHeight + 46),
              focus: coming ? [home, now] : [home],
              home: home,
              live: (pro: pro, at: coming ? now : home, near: true),
              road: line,
              straight: road == null,
              credit: Alignment(0, -1 + (top + 8) / 400),
            ),
          ),
          Positioned(
            top: top + 4,
            left: 16,
            right: 16,
            child: Align(
              alignment: AlignmentDirectional.topStart,
              child: HsRound(
                icon: AppIcons.back,
                label: l10n.back,
                color: context.palette.background,
                onTap: widget.onBack,
              ),
            ),
          ),
          Positioned(
            left: 10,
            right: 10,
            bottom: endRoom(context, 10),
            child: Container(
              key: _card,
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: Colors.black,
                borderRadius: BorderRadius.circular(hsSheet),
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      HsFace.of(pro),
                      const SizedBox(width: 14),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              title,
                              style: const TextStyle(
                                fontSize: 19,
                                height: 1.3,
                                fontWeight: FontWeight.w700,
                                color: white,
                              ),
                            ),
                            Text(
                              [
                                ?order.service?.name,
                                if (order.price case final price?)
                                  isolate(price.formatted),
                                order.reference,
                              ].join(' · '),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(
                                fontSize: 14.5,
                                color: quiet,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  if (coming) ...[
                    const SizedBox(height: 8),
                    if (later)
                      Padding(
                        padding: const EdgeInsets.symmetric(vertical: 8),
                        child: Text(
                          dayAndTime(order.at!),
                          style: hsBig(context, 38, white),
                        ),
                      )
                    else
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          HsRolling(
                            minutes,
                            style: const TextStyle(
                              fontSize: 100,
                              fontWeight: FontWeight.w800,
                              letterSpacing: -2,
                              color: white,
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Padding(
                              padding: const EdgeInsets.only(bottom: 14),
                              child: Text(
                                l10n.hsMinutes(minutes),
                                style: const TextStyle(
                                  fontSize: 24,
                                  fontWeight: FontWeight.w700,
                                  color: white,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                  ],
                  const SizedBox(height: 14),
                  Row(
                    children: [
                      if (order.proPhone case final phone?) ...[
                        Expanded(
                          child: HsButton(
                            label: l10n.call,
                            icon: HsIcons.call,
                            color: white,
                            ink: Colors.black,
                            onTap: () =>
                                ref.read(openExternalProvider)('tel:$phone'),
                          ),
                        ),
                        const SizedBox(width: 10),
                        Badge(
                          isLabelVisible: unread,
                          smallSize: 14,
                          backgroundColor: context.palette.primary,
                          child: HsRound(
                            icon: HsIcons.message,
                            label: l10n.hsMessage,
                            size: 58,
                            color: hsNight,
                            ink: white,
                            onTap: () =>
                                context.push(HsPaths.messages(order.id)),
                          ),
                        ),
                      ] else
                        Expanded(
                          child: HsButton(
                            label: l10n.hsMessage,
                            icon: HsIcons.message,
                            color: white,
                            ink: Colors.black,
                            onTap: () =>
                                context.push(HsPaths.messages(order.id)),
                          ),
                        ),
                    ],
                  ),
                  if (widget.onCancel != null && coming)
                    Center(
                      child: HsPress(
                        onTap: widget.onCancel,
                        child: Padding(
                          padding: const EdgeInsets.fromLTRB(20, 14, 20, 2),
                          child: Text(
                            l10n.hsCancelRequest,
                            style: const TextStyle(
                              fontSize: 15.5,
                              fontWeight: FontWeight.w600,
                              color: quiet,
                            ),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
