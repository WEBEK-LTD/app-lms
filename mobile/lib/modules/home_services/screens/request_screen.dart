import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/format/dates.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../../chat/data/chat_api.dart';
import '../data/hs_api.dart';
import '../data/hs_providers.dart';
import '../hs_paths.dart';
import '../widgets/hs_widgets.dart';
import '../widgets/offers_view.dart';
import '../widgets/over_view.dart';
import '../widgets/track_view.dart';

/// 331 Sends what was asked ([hsDraftProvider]) with its photos, already on
/// the black page its prices come to, then follows it.
class HsSendScreen extends ConsumerStatefulWidget {
  const HsSendScreen({super.key});

  @override
  ConsumerState<HsSendScreen> createState() => _HsSendScreenState();
}

class _HsSendScreenState extends ConsumerState<HsSendScreen> {
  Object? _problem;
  bool _sending = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _send());
  }

  void _leave() => context.canPop() ? context.pop() : context.go(HsPaths.home);

  Future<void> _send() async {
    if (_sending || !mounted) return;
    final draft = ref.read(hsDraftProvider);
    if (draft == null) return context.go(HsPaths.home);
    setState(() {
      _sending = true;
      _problem = null;
    });
    try {
      final uploads = ref.read(hsUploadsProvider);
      final photos = [
        for (final photo in draft.photos) await uploadChatFile(uploads, photo),
      ];
      final order = await ref.read(hsApiProvider).ask(draft, photos);
      if (!mounted) return;
      ref.read(hsDraftProvider.notifier).set(null);
      ref
        ..invalidate(hsLiveProvider)
        ..invalidate(hsOrdersProvider);
      context.pushReplacement(HsPaths.order(order.id));
    } on Object catch (e) {
      if (mounted) {
        setState(() {
          _problem = e;
          _sending = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    return HsNight(
      onBack: _leave,
      backLabel: l10n.back,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(14, 0, 14, 30),
        children: [
          const HsOfferCount(0),
          if (_problem case final problem?) ...[
            Padding(
              padding: const EdgeInsets.fromLTRB(8, 0, 8, 22),
              child: Text(
                friendlyError(problem),
                style: const TextStyle(
                  fontSize: 18,
                  height: 1.45,
                  fontWeight: FontWeight.w600,
                  color: Colors.white,
                ),
              ),
            ),
            HsButton(label: l10n.tryAgain, onTap: _send),
          ] else
            const HsAskingNearest(),
        ],
      ),
    );
  }
}

/// 331 One request from its first price to its warranty: the prices on
/// black, the professional's way on the map, then how it went.
class HsRequestScreen extends ConsumerStatefulWidget {
  const HsRequestScreen({super.key, required this.id});

  final int id;

  @override
  ConsumerState<HsRequestScreen> createState() => _HsRequestScreenState();
}

class _HsRequestScreenState extends ConsumerState<HsRequestScreen>
    with SingleTickerProviderStateMixin {
  Timer? _look;
  late final _flood = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 750),
  );
  Offset _from = Offset.zero;
  bool _flooding = false;
  bool _clearing = false;
  int? _choosing;

  @override
  void initState() {
    super.initState();
    ref.listenManual(hsOrderProvider(widget.id), (_, next) {
      if (next.isLoading) return;
      final order = next.value;
      _look?.cancel();
      if (order != null && !order.status.live) return;
      _look = Timer(hsLookEvery(order?.status), _reload);
    }, fireImmediately: true);
  }

  @override
  void dispose() {
    _look?.cancel();
    _flood.dispose();
    super.dispose();
  }

  void _reload() => ref.invalidate(hsOrderProvider(widget.id));

  void _changed() {
    _reload();
    ref
      ..invalidate(hsLiveProvider)
      ..invalidate(hsOrdersProvider);
  }

  void _leave() => context.canPop() ? context.pop() : context.go(HsPaths.home);

  /// The price chosen floods the screen from under the finger, and the way
  /// here is behind it.
  Future<void> _choose(HsOffer offer, Offset from) async {
    if (_choosing != null) return;
    final still = MediaQuery.disableAnimationsOf(context);
    setState(() {
      _choosing = offer.id;
      _from = from;
      _flooding = true;
      _clearing = false;
    });
    final flood = still
        ? Future<void>.value()
        : _flood.forward(from: 0).orCancel.catchError((Object _) {});
    if (still) _flood.value = 1;
    try {
      await ref.read(hsApiProvider).choose(widget.id, offer.id);
      await flood;
      if (!mounted) return;
      _changed();
      await ref.read(hsOrderProvider(widget.id).future);
      await Future<void>.delayed(Duration(milliseconds: still ? 0 : 350));
      if (!mounted) return;
      setState(() => _clearing = true);
    } on Object catch (e) {
      await flood;
      if (!mounted) return;
      if (!still) await _flood.reverse();
      if (!mounted) return;
      setState(() => _flooding = false);
      showMessage(context, friendlyError(e));
      _reload();
    } finally {
      if (mounted) setState(() => _choosing = null);
    }
  }

  Future<void> _cancel() async {
    final l10n = context.l10n;
    final sure = await showHsSheet<bool>(
      context,
      (context) => Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            HsSheetHead(l10n.hsCancelSure),
            const SizedBox(height: 14),
            HsButton(
              label: l10n.hsCancelRequest,
              color: context.palette.text,
              ink: context.palette.background,
              onTap: () => Navigator.of(context).pop(true),
            ),
          ],
        ),
      ),
    );
    if (sure != true || !mounted) return;
    try {
      await ref.read(hsApiProvider).cancel(widget.id);
    } on ApiException catch (e) {
      if (mounted) showMessage(context, e.message);
    }
    if (mounted) _changed();
  }

  /// Asked again as it was; the nearest may be someone else by now.
  void _again(HsOrder order) {
    final service = order.service;
    if (service == null) return context.go(HsPaths.home);
    ref
        .read(hsDraftProvider.notifier)
        .set(
          HsDraft(
            service: service,
            problem: order.problem,
            note: order.note,
            place: order.place,
            payment: order.payment,
          ),
        );
    context.pushReplacement(HsPaths.send);
  }

  @override
  Widget build(BuildContext context) {
    final loaded = ref.watch(hsOrderProvider(widget.id));
    final order = loaded.value;
    final Widget page;
    if (order == null) {
      page = loaded.hasError
          ? Scaffold(
              appBar: AppBar(leading: _back(context)),
              body: ErrorView(error: loaded.error!, onRetry: _reload),
            )
          : HsNight(
              onBack: _leave,
              backLabel: context.l10n.back,
              child: const SizedBox.expand(),
            );
    } else if (order.status == HsStatus.open) {
      page = HsOffersView(
        key: const ValueKey('offers'),
        order: order,
        choosing: _choosing,
        onBack: _leave,
        onChoose: _choose,
        onCancel: _cancel,
      );
    } else if (order.status.busy) {
      page = HsTrackView(
        key: const ValueKey('track'),
        order: order,
        onBack: _leave,
        onCancel: order.cancellable ? _cancel : null,
      );
    } else {
      page = HsOverView(
        key: const ValueKey('over'),
        order: order,
        onBack: _leave,
        onChanged: _changed,
        onAgain: () => _again(order),
      );
    }
    return Stack(
      children: [
        Positioned.fill(child: page),
        if (_flooding)
          Positioned.fill(
            child: IgnorePointer(
              child: AnimatedOpacity(
                opacity: _clearing ? 0 : 1,
                duration: hsTime(context, 450),
                onEnd: () {
                  if (_clearing) setState(() => _flooding = false);
                },
                child: AnimatedBuilder(
                  animation: _flood,
                  builder: (context, check) => ClipPath(
                    clipper: _Circle(_from, hsEase.transform(_flood.value)),
                    child: ColoredBox(
                      color: context.palette.primary,
                      child: Center(
                        child: Transform.scale(
                          scale: const Interval(
                            0.35,
                            1,
                            curve: hsSpring,
                          ).transform(_flood.value),
                          child: check,
                        ),
                      ),
                    ),
                  ),
                  child: AppIcon(
                    HsIcons.check,
                    size: 120,
                    color: context.palette.onPrimary,
                  ),
                ),
              ),
            ),
          ),
      ],
    );
  }

  Widget _back(BuildContext context) => IconButton(
    tooltip: context.l10n.back,
    onPressed: _leave,
    icon: const AppIcon(AppIcons.back),
  );
}

class _Circle extends CustomClipper<Path> {
  const _Circle(this.centre, this.t);

  final Offset centre;
  final double t;

  @override
  Path getClip(Size size) {
    final far = math.sqrt(
      math.pow(math.max(centre.dx, size.width - centre.dx), 2) +
          math.pow(math.max(centre.dy, size.height - centre.dy), 2),
    );
    return Path()
      ..addOval(Rect.fromCircle(center: centre, radius: far * t + 1));
  }

  @override
  bool shouldReclip(_Circle old) => old.t != t || old.centre != centre;
}

/// "5 January, 14:00" when a job has its day, else null.
String? hsAppointment(HsOrder order) =>
    order.at == null ? null : dayAndTime(order.at!);
