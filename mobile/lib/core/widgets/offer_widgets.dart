import 'package:flutter/material.dart';

import '../api/models/offer_models.dart';
import '../format/bidi.dart';
import '../l10n/l10n.dart';
import '../theme/app_icons.dart';
import '../theme/palette.dart';

/// 289.14 A "Buy X, get Y" offer in the app's language: "Buy 2, get 1
/// free", "Buy 3, get 1 at 50% off" (its number and percent the right way
/// round in Arabic).
String offerText(
  BuildContext context, {
  required int buy,
  required int getCount,
  required int percent,
}) {
  final l10n = context.l10n;
  return percent >= 100
      ? l10n.offerBuyGetFree(buy, getCount)
      : percentText(l10n.offerBuyGetPercent(buy, getCount, percent));
}

/// [offerText] of a product's offer.
String productOfferText(BuildContext context, ProductOffer offer) => offerText(
  context,
  buy: offer.buy,
  getCount: offer.getCount,
  percent: offer.percent,
);

/// [offerText] of an offer the cart applied.
String cartOfferText(BuildContext context, CartOffer offer) => offerText(
  context,
  buy: offer.buy,
  getCount: offer.getCount,
  percent: offer.percent,
);

/// 289.14 The badge of a product's offer, on its card's picture and its
/// page: a gift's mark and the offer's words, in the app's colours. It
/// fades in once, so it reads as news on the card.
class OfferBadge extends StatelessWidget {
  const OfferBadge({
    super.key,
    required this.offer,
    this.color,
    this.large = false,
  });

  final ProductOffer offer;

  /// The badge's colour; the app's main colour by default.
  final Color? color;

  /// On a product's page: a little bigger.
  final bool large;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final bg = color ?? p.primary;
    final fg = contrastRatio(Colors.white, bg) >= 3 ? Colors.white : p.text;
    final text = productOfferText(context, offer);
    return TweenAnimationBuilder<double>(
      key: ValueKey('offer-badge-${offer.id}'),
      tween: Tween(begin: 0, end: 1),
      duration: MediaQuery.disableAnimationsOf(context)
          ? Duration.zero
          : const Duration(milliseconds: 320),
      curve: Curves.easeOutCubic,
      builder: (context, t, child) => Opacity(
        opacity: t,
        child: Transform.translate(
          offset: Offset(0, (1 - t) * 4),
          child: child,
        ),
      ),
      child: Semantics(
        label: text,
        excludeSemantics: true,
        child: DecoratedBox(
          decoration: BoxDecoration(
            color: bg,
            borderRadius: BorderRadius.circular(999),
          ),
          child: Padding(
            padding: EdgeInsets.symmetric(
              horizontal: large ? 10 : 8,
              vertical: large ? 5 : 3,
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                AppIcon(AppIcons.gift, size: large ? 16 : 13, color: fg),
                SizedBox(width: large ? 5 : 4),
                Flexible(
                  child: Text(
                    text,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: large ? 13 : 11,
                      fontWeight: FontWeight.w800,
                      color: fg,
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
