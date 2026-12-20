import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart' show HapticFeedback;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/format/bidi.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/providers.dart';
import '../../../core/routing/paths.dart';
import '../../../core/services/share_links.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../data/groups.dart';
import 'delivery_place.dart';
import 'gift_checkout.dart' show GiftForm;
import 'product_widgets.dart' show QuantityControl;

/// 289.16 Group buying: a product's group price, how full its open group is
/// and the time it has left, joining and leaving it, and inviting friends
/// to fill it. Joining is free; once the group is complete each member gets
/// an order at the group price to pay within 24 hours (My groups).

/// Shares [title] with the link that opens the product in the app.
void shareGroupProduct(
  WidgetRef ref, {
  required int productId,
  required String title,
}) {
  final gate = ref.read(appGateProvider);
  final appName = gate is GateReady
      ? gate.config.site.name
      : ref.read(appEnvironmentProvider).build.appName;
  ref.read(shareTextProvider)(
    shareMessage(
      title: title,
      link: itemLink(ref, 'product', productId),
      appName: appName,
    ),
  );
}

/// How many joined a group of [size]: one seat each, filling from the
/// start side in turn (one bar for a large group). With reduced motion it
/// shows at once.
class GroupProgress extends StatelessWidget {
  const GroupProgress({
    super.key,
    required this.members,
    required this.size,
    this.color,
    this.height = 8,
  });

  final int members;
  final int size;
  final Color? color;
  final double height;

  /// Up to this many, a seat each.
  static const _seatsUpTo = 12;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final fill = color ?? p.primary;
    final done = members.clamp(0, size);
    final still = MediaQuery.disableAnimationsOf(context);
    final radius = BorderRadius.circular(height / 2);
    Widget seat(double filled) => ClipRRect(
      borderRadius: radius,
      child: SizedBox(
        height: height,
        child: Stack(
          fit: StackFit.expand,
          children: [
            ColoredBox(color: p.segment),
            FractionallySizedBox(
              alignment: AlignmentDirectional.centerStart,
              widthFactor: filled.clamp(0.0, 1.0),
              child: DecoratedBox(
                decoration: BoxDecoration(color: fill, borderRadius: radius),
              ),
            ),
          ],
        ),
      ),
    );
    return Semantics(
      container: true,
      label: context.l10n.groupProgressSemantics(done, size),
      excludeSemantics: true,
      child: TweenAnimationBuilder<double>(
        key: const ValueKey('group-progress'),
        tween: Tween(begin: 0, end: done.toDouble()),
        duration: still
            ? Duration.zero
            : Duration(milliseconds: 420 + 60 * done.clamp(0, 8)),
        curve: Curves.easeOutCubic,
        builder: (context, value, _) {
          if (size > _seatsUpTo || size < 1) {
            return seat(size < 1 ? 0 : value / size);
          }
          return Row(
            children: [
              for (var i = 0; i < size; i++) ...[
                if (i > 0) const SizedBox(width: 4),
                Expanded(
                  key: ValueKey('group-seat-$i'),
                  child: seat(value - i),
                ),
              ],
            ],
          );
        },
      ),
    );
  }
}

/// "Ends in 05:21:09", ticking every second while the group is open;
/// [onEnded] once its time has passed.
class GroupTimeLeft extends StatefulWidget {
  const GroupTimeLeft({
    super.key,
    required this.endsAt,
    this.color,
    this.onEnded,
    this.now,
  });

  final DateTime endsAt;
  final Color? color;
  final VoidCallback? onEnded;

  /// For tests: the clock.
  final DateTime Function()? now;

  /// "05:21:09", or "2d 05:21:09" a day or more ahead.
  static String clock(Duration left) {
    String two(int n) => n.toString().padLeft(2, '0');
    final time =
        '${two(left.inHours % 24)}:${two(left.inMinutes % 60)}:'
        '${two(left.inSeconds % 60)}';
    return left.inDays > 0 ? '${left.inDays}d $time' : time;
  }

  @override
  State<GroupTimeLeft> createState() => _GroupTimeLeftState();
}

class _GroupTimeLeftState extends State<GroupTimeLeft> {
  Timer? _timer;

  DateTime _now() => widget.now?.call() ?? DateTime.now();

  @override
  void initState() {
    super.initState();
    _start();
  }

  @override
  void didUpdateWidget(GroupTimeLeft old) {
    super.didUpdateWidget(old);
    if (old.endsAt != widget.endsAt) _start();
  }

  void _start() {
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (!mounted) return;
      if (!widget.endsAt.isAfter(_now())) {
        _timer?.cancel();
        widget.onEnded?.call();
      }
      setState(() {});
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final left = widget.endsAt.difference(_now());
    if (left <= Duration.zero) return const SizedBox.shrink();
    final color = widget.color ?? p.textSecondary;
    final label = context.l10n.groupEndsIn(ltrRun(GroupTimeLeft.clock(left)));
    return Semantics(
      container: true,
      label: label,
      excludeSemantics: true,
      child: Row(
        key: const ValueKey('group-time-left'),
        mainAxisSize: MainAxisSize.min,
        children: [
          AppIcon(AppIcons.timer, size: 16, color: color),
          const SizedBox(width: 5),
          Flexible(
            child: Text(
              label,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w700,
                color: color,
                fontFeatures: const [FontFeature.tabularFigures()],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// A group's state on a small pill: open, complete or didn't complete.
class GroupStatusPill extends StatelessWidget {
  const GroupStatusPill({super.key, required this.status});

  final GroupStatus status;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final (label, ink, bg) = switch (status) {
      GroupStatus.open => (
        l10n.groupStatusOpen,
        p.onPrimarySoft,
        p.primarySoft,
      ),
      GroupStatus.complete => (
        l10n.groupStatusComplete,
        p.success,
        p.successSoft,
      ),
      GroupStatus.failed => (
        l10n.groupStatusFailed,
        p.textSecondary,
        p.surfaceMuted,
      ),
    };
    return DecoratedBox(
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(999),
      ),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3),
        child: Text(
          label,
          key: ValueKey('group-status-${status.name}'),
          maxLines: 1,
          style: TextStyle(
            fontSize: 11.5,
            fontWeight: FontWeight.w800,
            color: ink,
          ),
        ),
      ),
    );
  }
}

/// A product's group deal on its page: the group price beside the usual
/// one, the open group's seats and time left (or how to start one), and
/// Join (with how many, up to the deal's most) or, once in, the customer's
/// place and Leave; Invite friends shares the product. The deal shows as
/// the last join or leave left it until the page loads the product again.
class ProductGroupDealBlock extends ConsumerStatefulWidget {
  const ProductGroupDealBlock({
    super.key,
    required this.productId,
    required this.productName,
    required this.deal,
    this.accent,
  });

  final int productId;
  final String productName;
  final ProductGroupDeal deal;

  /// The seats' colour; missing, the app's primary.
  final Color? accent;

  @override
  ConsumerState<ProductGroupDealBlock> createState() =>
      _ProductGroupDealBlockState();
}

class _ProductGroupDealBlockState extends ConsumerState<ProductGroupDealBlock> {
  /// As the last join or leave (or the open group's end) left it.
  ProductGroupDeal? _now;
  int _quantity = 1;
  bool _busy = false;

  /// Where the order goes, as the checkout's place picker keeps it: kept
  /// while the page is open, for another try.
  final _place = GiftForm();

  ProductGroupDeal get _deal => _now ?? widget.deal;

  @override
  void dispose() {
    _place.dispose();
    super.dispose();
  }

  @override
  void didUpdateWidget(ProductGroupDealBlock old) {
    super.didUpdateWidget(old);
    // The product loaded again: the server's word.
    if (old.deal != widget.deal) _now = null;
  }

  void _share() => shareGroupProduct(
    ref,
    productId: widget.productId,
    title: widget.productName,
  );

  void _signIn() => context.push(
    Uri(
      path: Paths.signIn,
      queryParameters: {'from': Paths.product(widget.productId)},
    ).toString(),
  );

  Future<void> _join() async {
    final deal = _deal;
    final quantity = _quantity.clamp(1, deal.maxQuantity);
    // The shop asks where it goes (its areas, or shipping by place): the
    // checkout's own place picker, in a sheet that joins once it's chosen.
    final shipping = ref.read(appConfigProvider).store?.shipping;
    if (deal.needsPlace && shipping != null) {
      final group = await showGroupPlaceSheet(
        context,
        deal: deal,
        quantity: quantity,
        form: _place,
        shipping: shipping,
      );
      if (group != null && mounted) _joined(group);
      return;
    }
    setState(() => _busy = true);
    try {
      final group = await ref
          .read(yallappApiProvider)
          .joinGroup(dealId: deal.id, quantity: quantity);
      if (mounted) _joined(group);
    } on ApiException catch (e) {
      if (mounted) showMessage(context, e.message);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  /// In the group: as the join left it, and the order to pay when it filled it.
  void _joined(StoreGroup group) {
    final l10n = context.l10n;
    HapticFeedback.mediumImpact();
    ref.invalidate(myGroupsProvider);
    setState(() => _now = _deal.after(group));
    if (group.status != GroupStatus.complete) {
      showMessage(context, l10n.groupJoinedMessage);
      return;
    }
    // This join filled it: the order to pay, or why there is none.
    switch (group.me?.outcome) {
      case GroupOutcome.outOfStock:
        showMessage(context, l10n.groupSoldOut);
      case GroupOutcome.unavailable:
        showMessage(context, l10n.groupUnavailable);
      case GroupOutcome.ordered || null:
        showMessage(context, l10n.groupCompleteMessage);
        if (group.me?.order != null) {
          context.push(Paths.myGroupsPay(group.id));
        }
    }
  }

  Future<void> _leave() async {
    final groupId = _deal.groupId;
    if (groupId == null) return;
    final l10n = context.l10n;
    setState(() => _busy = true);
    try {
      final group = await ref.read(yallappApiProvider).leaveGroup(groupId);
      if (!mounted) return;
      HapticFeedback.selectionClick();
      ref.invalidate(myGroupsProvider);
      setState(() => _now = _deal.after(group));
      showMessage(context, l10n.groupLeftMessage);
    } on ApiException catch (e) {
      if (mounted) showMessage(context, e.message);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  /// The open group's time ran out: the next customer starts a new one.
  void _ended() {
    if (!mounted) return;
    ref.invalidate(myGroupsProvider);
    setState(() => _now = _deal.after(null));
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final deal = _deal;
    final signedIn = ref.watch(
      authControllerProvider.select((s) => s.isSignedIn),
    );
    final accent = widget.accent ?? p.primary;
    final endsAt = deal.endsAt;
    final open =
        deal.groupId != null &&
        endsAt != null &&
        endsAt.isAfter(DateTime.now());
    final me = signedIn && open ? deal.me : null;
    final members = open ? deal.members : 0;
    final still = MediaQuery.disableAnimationsOf(context);
    final motion = still ? Duration.zero : const Duration(milliseconds: 280);
    final max = deal.maxQuantity;
    final quantity = _quantity.clamp(1, max);

    final Widget action;
    if (me != null) {
      action = Column(
        key: const ValueKey('group-in'),
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          DecoratedBox(
            decoration: BoxDecoration(
              color: p.successSoft,
              borderRadius: BorderRadius.circular(14),
            ),
            child: Padding(
              padding: const EdgeInsetsDirectional.fromSTEB(12, 11, 12, 11),
              child: Row(
                children: [
                  AppIcon(AppIcons.checkCircle, size: 20, color: p.success),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      l10n.groupYouAreIn(me.quantity),
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w700,
                        color: p.text,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 10),
          SecondaryButton(
            key: const ValueKey('group-invite'),
            label: l10n.groupInvite,
            icon: AppIcons.share,
            onPressed: _share,
          ),
          const SizedBox(height: 4),
          Center(
            child: TextButton(
              key: const ValueKey('group-leave'),
              onPressed: _busy ? null : _leave,
              style: TextButton.styleFrom(foregroundColor: p.textSecondary),
              child: Text(l10n.groupLeave),
            ),
          ),
        ],
      );
    } else {
      action = Column(
        key: const ValueKey('group-join'),
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              if (signedIn && max > 1) ...[
                QuantityControl(
                  key: const ValueKey('group-quantity'),
                  quantity: quantity,
                  max: max,
                  onChanged: (q) => setState(() => _quantity = q),
                ),
                const SizedBox(width: 12),
              ],
              Expanded(
                child: PrimaryButton(
                  key: const ValueKey('group-join-button'),
                  label: signedIn ? l10n.groupJoin : l10n.groupSignInToJoin,
                  icon: AppIcons.group,
                  loading: _busy,
                  onPressed: _busy ? null : (signedIn ? _join : _signIn),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          SecondaryButton(
            key: const ValueKey('group-invite'),
            label: l10n.groupInvite,
            icon: AppIcons.share,
            onPressed: _share,
          ),
        ],
      );
    }

    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: still ? Duration.zero : const Duration(milliseconds: 420),
      curve: Curves.easeOutCubic,
      builder: (context, t, child) => Opacity(
        opacity: t,
        child: Transform.translate(
          offset: Offset(0, (1 - t) * 12),
          child: child,
        ),
      ),
      child: Container(
        key: const ValueKey('product-group-deal'),
        padding: const EdgeInsetsDirectional.fromSTEB(16, 16, 16, 14),
        decoration: BoxDecoration(
          color: p.surface,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: p.border),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              children: [
                Container(
                  width: 36,
                  height: 36,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: p.primarySoft,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: AppIcon(
                    AppIcons.group,
                    size: 20,
                    color: p.onPrimarySoft,
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    l10n.groupBuyTitle,
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w800,
                      color: p.text,
                    ),
                  ),
                ),
                if (deal.percentOff > 0)
                  DecoratedBox(
                    decoration: BoxDecoration(
                      color: p.text,
                      borderRadius: BorderRadius.circular(999),
                    ),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 9,
                        vertical: 3,
                      ),
                      child: Text(
                        // Its number and percent the right way round in Arabic.
                        percentText(l10n.saleOff(deal.percentOff)),
                        key: const ValueKey('group-percent'),
                        maxLines: 1,
                        style: TextStyle(
                          fontSize: 11.5,
                          fontWeight: FontWeight.w800,
                          color: p.surface,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              runSpacing: 2,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                Text(
                  deal.price,
                  key: const ValueKey('group-price'),
                  style: TextStyle(
                    fontSize: 24,
                    fontWeight: FontWeight.w800,
                    height: 1.15,
                    color: p.text,
                  ),
                ),
                Text(
                  deal.regularPrice,
                  key: const ValueKey('group-usual-price'),
                  semanticsLabel: l10n.groupUsualPrice(deal.regularPrice),
                  style: TextStyle(
                    fontSize: 15,
                    color: p.textTertiary,
                    decoration: TextDecoration.lineThrough,
                    decorationColor: p.textTertiary,
                  ),
                ),
              ],
            ),
            if (deal.variationName case final variant?
                when variant.trim().isNotEmpty) ...[
              const SizedBox(height: 2),
              Text(
                variant,
                style: TextStyle(fontSize: 13, color: p.textSecondary),
              ),
            ],
            const SizedBox(height: 14),
            GroupProgress(members: members, size: deal.size, color: accent),
            const SizedBox(height: 8),
            AnimatedSwitcher(
              duration: motion,
              layoutBuilder: (current, previous) => Stack(
                alignment: AlignmentDirectional.topStart,
                children: [...previous, ?current],
              ),
              child: open
                  ? Column(
                      key: ValueKey('group-open-$members'),
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Expanded(
                              child: Text(
                                l10n.groupJoinedOf(members, deal.size),
                                key: const ValueKey('group-joined'),
                                style: TextStyle(
                                  fontSize: 13.5,
                                  fontWeight: FontWeight.w700,
                                  color: p.text,
                                ),
                              ),
                            ),
                            const SizedBox(width: 8),
                            Text(
                              l10n.groupPlacesLeft(deal.placesLeft),
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                                color: accent,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 6),
                        GroupTimeLeft(endsAt: endsAt, onEnded: _ended),
                      ],
                    )
                  : Text(
                      l10n.groupStartHint(deal.size),
                      key: const ValueKey('group-start'),
                      style: TextStyle(
                        fontSize: 13.5,
                        height: 1.4,
                        color: p.textSecondary,
                      ),
                    ),
            ),
            const SizedBox(height: 14),
            AnimatedSize(
              duration: motion,
              curve: Curves.easeOutCubic,
              alignment: AlignmentDirectional.topStart,
              child: AnimatedSwitcher(duration: motion, child: action),
            ),
            const SizedBox(height: 10),
            Text(
              l10n.groupHowItWorks,
              style: TextStyle(
                fontSize: 12.5,
                height: 1.45,
                color: p.textSecondary,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// 289.16 Where a group's order goes, when the shop asks (its areas, or
/// shipping by place): the checkout's own place picker ([DeliveryPlaceFields])
/// in a sheet whose button joins. The server checks the place against the
/// shop's areas now; its answer shows here, and the sheet stays open to
/// choose again. The group, once joined; null when closed without joining.
Future<StoreGroup?> showGroupPlaceSheet(
  BuildContext context, {
  required ProductGroupDeal deal,
  required int quantity,
  required GiftForm form,
  required StoreShippingRules shipping,
}) => showModalBottomSheet<StoreGroup>(
  context: context,
  isScrollControlled: true,
  showDragHandle: true,
  builder: (context) => _GroupPlaceSheet(
    deal: deal,
    quantity: quantity,
    form: form,
    shipping: shipping,
  ),
);

class _GroupPlaceSheet extends ConsumerStatefulWidget {
  const _GroupPlaceSheet({
    required this.deal,
    required this.quantity,
    required this.form,
    required this.shipping,
  });

  final ProductGroupDeal deal;
  final int quantity;
  final GiftForm form;
  final StoreShippingRules shipping;

  @override
  ConsumerState<_GroupPlaceSheet> createState() => _GroupPlaceSheetState();
}

class _GroupPlaceSheetState extends ConsumerState<_GroupPlaceSheet> {
  String? _failure;
  bool _sending = false;

  /// A new choice: the server's last answer was about the one before.
  void _changed() => setState(() => _failure = null);

  Future<void> _join() async {
    final f = widget.form;
    setState(() {
      _sending = true;
      _failure = null;
    });
    try {
      final group = await ref
          .read(yallappApiProvider)
          .joinGroup(
            dealId: widget.deal.id,
            quantity: widget.quantity,
            place: DeliveryPlace(
              country: f.country,
              city: f.chosenCity,
              lat: f.pin?.lat,
              lng: f.pin?.lng,
            ),
          );
      if (mounted) Navigator.of(context).pop(group);
    } on ApiException catch (e) {
      if (mounted) {
        setState(() {
          _sending = false;
          _failure = e.message;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final problem = DeliveryPlaceFields.problem(
      context,
      widget.form,
      widget.shipping,
    );
    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
      child: SafeArea(
        child: SingleChildScrollView(
          key: const ValueKey('group-place-sheet'),
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Semantics(
                header: true,
                child: Text(
                  l10n.deliveryPlaceTitle,
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w800,
                    color: p.text,
                  ),
                ),
              ),
              const SizedBox(height: 4),
              Text(
                l10n.groupPlaceHint,
                style: TextStyle(fontSize: 13, color: p.textSecondary),
              ),
              const SizedBox(height: 16),
              DeliveryPlaceFields(
                form: widget.form,
                shipping: widget.shipping,
                onChanged: _changed,
              ),
              if (_failure ?? problem case final note?) ...[
                const SizedBox(height: 8),
                Text(
                  note,
                  key: const ValueKey('group-place-problem'),
                  style: TextStyle(
                    fontSize: 13,
                    color: _failure != null ? p.danger : p.textSecondary,
                  ),
                ),
              ],
              const SizedBox(height: 16),
              PrimaryButton(
                key: const ValueKey('group-place-join'),
                label: l10n.groupJoin,
                icon: AppIcons.group,
                loading: _sending,
                onPressed: _sending || problem != null ? null : _join,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
