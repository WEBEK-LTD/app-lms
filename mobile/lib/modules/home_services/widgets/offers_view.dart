import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/models/models.dart';
import '../../../core/format/bidi.dart';
import '../../../core/format/dates.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../data/hs_providers.dart';
import 'hs_widgets.dart';

const hsNight = Color(0xFF2C2C2E);

/// The black page prices come to.
class HsNight extends StatelessWidget {
  const HsNight({
    super.key,
    required this.onBack,
    required this.backLabel,
    required this.child,
  });

  final VoidCallback onBack;
  final String backLabel;
  final Widget child;

  @override
  Widget build(BuildContext context) => StatusBarOn(
    color: Colors.black,
    child: Scaffold(
      backgroundColor: Colors.black,
      body: SafeArea(
        bottom: false,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(14, 4, 14, 0),
              child: HsRound(
                icon: AppIcons.back,
                label: backLabel,
                color: hsNight,
                ink: Colors.white,
                onTap: onBack,
              ),
            ),
            Expanded(child: child),
          ],
        ),
      ),
    ),
  );
}

/// How many prices there are, as large as it gets.
class HsOfferCount extends StatelessWidget {
  const HsOfferCount(this.count, {super.key});

  final int count;

  @override
  Widget build(BuildContext context) => Semantics(
    liveRegion: true,
    child: Padding(
      padding: const EdgeInsets.fromLTRB(8, 14, 8, 18),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          HsRolling(
            count,
            style: const TextStyle(
              fontSize: 84,
              fontWeight: FontWeight.w800,
              color: Colors.white,
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: Text(
                context.l10n.hsPrices(count),
                style: const TextStyle(
                  fontSize: 24,
                  height: 1.25,
                  fontWeight: FontWeight.w700,
                  color: Colors.white,
                ),
              ),
            ),
          ),
        ],
      ),
    ),
  );
}

/// Until the first price: that the nearest have been asked.
class HsAskingNearest extends StatelessWidget {
  const HsAskingNearest({super.key, this.until});

  final DateTime? until;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.symmetric(horizontal: 8),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          context.l10n.hsAsking,
          style: const TextStyle(
            fontSize: 20,
            height: 1.4,
            fontWeight: FontWeight.w600,
            color: Colors.white,
          ),
        ),
        const SizedBox(height: 18),
        ClipRRect(
          borderRadius: BorderRadius.circular(3),
          child: LinearProgressIndicator(
            minHeight: 5,
            color: Colors.white,
            backgroundColor: hsNight,
            value: MediaQuery.disableAnimationsOf(context) ? 0.4 : null,
          ),
        ),
        if (until != null) ...[
          const SizedBox(height: 14),
          Text(
            context.l10n.hsUntil(clockTime(until!)),
            style: const TextStyle(fontSize: 15.5, color: Color(0xFFAEAEB2)),
          ),
        ],
      ],
    ),
  );
}

/// 331 The prices of a request as they come: the nearest first, each with
/// what sets it apart; a tap on the price takes it.
class HsOffersView extends StatefulWidget {
  const HsOffersView({
    super.key,
    required this.order,
    required this.choosing,
    required this.onBack,
    required this.onChoose,
    required this.onCancel,
  });

  final HsOrder order;
  final int? choosing;
  final VoidCallback onBack;
  final void Function(HsOffer offer, Offset from) onChoose;
  final VoidCallback onCancel;

  @override
  State<HsOffersView> createState() => _HsOffersViewState();
}

class _HsOffersViewState extends State<HsOffersView> {
  int? _open;

  /// What is best about a price, once there is another to compare it with.
  String? _tag(AppLocalizations l10n, HsOffer offer) {
    final all = widget.order.offers;
    if (all.length < 2) return null;
    if (offer == all.first && offer.pro.distanceKm != null) {
      return l10n.hsTagNearest;
    }
    if (all.every((o) => offer.price.amount <= o.price.amount)) {
      return l10n.hsTagCheapest;
    }
    double stars(HsOffer o) => o.pro.rating?.average ?? 0;
    if (stars(offer) > 0 && all.every((o) => stars(offer) >= stars(o))) {
      return l10n.hsTagRated;
    }
    return null;
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final offers = widget.order.offers;
    return HsNight(
      onBack: widget.onBack,
      backLabel: l10n.back,
      child: ListView(
        padding: EdgeInsets.fromLTRB(14, 0, 14, endRoom(context, 24)),
        children: [
          HsOfferCount(offers.length),
          if (offers.isEmpty) HsAskingNearest(until: widget.order.expiresAt),
          for (final (i, offer) in offers.indexed)
            _FlyIn(
              key: ValueKey(offer.id),
              order: i,
              child: Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: HsOfferCard(
                  offer: offer,
                  payment: widget.order.payment,
                  tag: _tag(l10n, offer),
                  open: _open == offer.id,
                  busy: widget.choosing == offer.id,
                  onOpen: () => setState(
                    () => _open = _open == offer.id ? null : offer.id,
                  ),
                  onChoose: (from) => widget.onChoose(offer, from),
                ),
              ),
            ),
          const SizedBox(height: 14),
          Center(
            child: HsPress(
              onTap: widget.onCancel,
              child: Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: 20,
                  vertical: 14,
                ),
                child: Text(
                  l10n.hsCancelRequest,
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                    color: Color(0xFFAEAEB2),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// A card rising into its place the first time it is there.
class _FlyIn extends StatelessWidget {
  const _FlyIn({super.key, required this.order, required this.child});

  final int order;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    if (MediaQuery.disableAnimationsOf(context)) return child;
    final wait = (order * 0.1).clamp(0.0, 0.4);
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: Duration(milliseconds: 750 + (wait * 800).round()),
      curve: Interval(wait, 1, curve: hsSpring),
      builder: (context, t, child) => Opacity(
        opacity: t.clamp(0, 1),
        child: Transform.translate(
          offset: Offset(0, 220 * (1 - t)),
          child: child,
        ),
      ),
      child: child,
    );
  }
}

class HsOfferCard extends StatelessWidget {
  const HsOfferCard({
    super.key,
    required this.offer,
    required this.payment,
    required this.open,
    required this.onOpen,
    required this.onChoose,
    this.tag,
    this.busy = false,
  });

  final HsOffer offer;
  final HsPayment payment;
  final String? tag;
  final bool open;
  final bool busy;
  final VoidCallback onOpen;
  final ValueChanged<Offset> onChoose;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    const ink = Colors.black, quiet = Color(0xFF6C6C70);
    final pro = offer.pro;
    final distance = pro.distanceKm;
    return Material(
      color: Colors.white,
      borderRadius: BorderRadius.circular(34),
      clipBehavior: Clip.antiAlias,
      child: AnimatedSize(
        duration: hsTime(context, 450),
        curve: hsEase,
        alignment: Alignment.topCenter,
        child: Column(
          children: [
            InkWell(
              onTap: onOpen,
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Row(
                  children: [
                    HsFace.of(pro, size: 80, radius: 24),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            pro.name,
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              fontSize: 18,
                              height: 1.25,
                              fontWeight: FontWeight.w700,
                              color: ink,
                            ),
                          ),
                          const SizedBox(height: 3),
                          Wrap(
                            spacing: 8,
                            crossAxisAlignment: WrapCrossAlignment.center,
                            children: [
                              HsStars(pro.rating, color: ink),
                              if (distance != null)
                                Text(
                                  hsDistance(l10n, distance),
                                  style: const TextStyle(
                                    fontSize: 14.5,
                                    color: quiet,
                                  ),
                                ),
                            ],
                          ),
                          if (tag != null)
                            Text(
                              tag!,
                              style: TextStyle(
                                fontSize: 14.5,
                                height: 1.5,
                                fontWeight: FontWeight.w600,
                                color: p.isDark
                                    ? const Color(0xFF0071E3)
                                    : p.primary,
                              ),
                            ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 10),
                    Builder(
                      builder: (context) => HsPress(
                        label: l10n.hsChoosePrice(
                          isolate(offer.price.formatted),
                        ),
                        onTap: busy
                            ? null
                            : () {
                                final box =
                                    context.findRenderObject()! as RenderBox;
                                onChoose(
                                  box.localToGlobal(
                                    box.size.center(Offset.zero),
                                  ),
                                );
                              },
                        child: Container(
                          constraints: const BoxConstraints(
                            minHeight: 52,
                            maxWidth: 132,
                          ),
                          padding: const EdgeInsets.symmetric(horizontal: 18),
                          decoration: BoxDecoration(
                            color: p.primary,
                            borderRadius: BorderRadius.circular(26),
                          ),
                          child: Center(
                            widthFactor: 1,
                            child: FittedBox(
                              fit: BoxFit.scaleDown,
                              child: Text(
                                offer.price.formatted,
                                style: TextStyle(
                                  fontSize: 19,
                                  fontWeight: FontWeight.w800,
                                  color: p.onPrimary,
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
            if (open) _More(offer: offer, payment: payment),
          ],
        ),
      ),
    );
  }
}

/// Behind a price: their earlier work, when they come and what they promise.
class _More extends ConsumerWidget {
  const _More({required this.offer, required this.payment});

  final HsOffer offer;
  final HsPayment payment;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final works =
        ref.watch(hsProProvider(offer.pro.id)).value?.works ?? const <String>[];
    Widget fact(String label, String value) => Expanded(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: const TextStyle(fontSize: 14, color: Color(0xFF6C6C70)),
          ),
          Text(
            value,
            style: const TextStyle(
              fontSize: 16.5,
              height: 1.3,
              fontWeight: FontWeight.w700,
              color: Colors.black,
            ),
          ),
        ],
      ),
    );
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 0, 16, 18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (works.isNotEmpty) ...[
            HsPhotos(works),
            const SizedBox(height: 14),
          ],
          if (offer.note case final note? when note.isNotEmpty) ...[
            Text(
              note,
              style: const TextStyle(
                fontSize: 16,
                height: 1.45,
                color: Colors.black,
              ),
            ),
            const SizedBox(height: 14),
          ],
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              fact(l10n.hsArrival, hsTakes(l10n, offer.minutes)),
              fact(
                l10n.hsWarranty,
                offer.warrantyDays == 0 ? '—' : l10n.hsDays(offer.warrantyDays),
              ),
              fact(
                l10n.hsPaying,
                payment == HsPayment.cash ? l10n.hsCash : l10n.hsCard,
              ),
            ],
          ),
        ],
      ),
    );
  }
}
