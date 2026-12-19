import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/routing/paths.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';

/// 289 A boutique's logo in a circle (its initials without one), ringed so
/// it reads over its cover.
class BoutiqueLogo extends StatelessWidget {
  const BoutiqueLogo({
    super.key,
    required this.name,
    this.url,
    this.size = 40,
    this.ring = 1,
  });

  final String name;
  final String? url;
  final double size;

  /// The ring's width, in the card's colour.
  final double ring;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Container(
      width: size + ring * 2,
      height: size + ring * 2,
      padding: EdgeInsets.all(ring),
      decoration: BoxDecoration(
        color: ring > 1 ? p.surface : p.border,
        shape: BoxShape.circle,
      ),
      child: ExcludeSemantics(
        child: InitialsAvatar(name: name, imageUrl: url, size: size),
      ),
    );
  }
}

/// 289 A boutique's rating: the star, its average and how many rated it;
/// nothing before anyone did.
class BoutiqueRating extends StatelessWidget {
  const BoutiqueRating({super.key, required this.vendor, this.color});

  final StoreVendor vendor;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final rating = vendor.rating;
    if (rating == null || vendor.ratingCount < 1) {
      return const SizedBox.shrink();
    }
    final p = context.palette;
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        AppIcon(AppIcons.star, size: 16, color: p.star, filled: true),
        const SizedBox(width: 4),
        Text(
          rating.toStringAsFixed(1),
          style: TextStyle(
            fontSize: 13,
            fontWeight: FontWeight.w700,
            color: color ?? p.text,
          ),
        ),
        const SizedBox(width: 4),
        Flexible(
          child: Text(
            '(${context.l10n.ratingCount(vendor.ratingCount)})',
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(fontSize: 12, color: p.textSecondary),
          ),
        ),
      ],
    );
  }
}

/// 289 A boutique's card: its cover with the logo over its foot, its name,
/// area, rating and how many products it has. Opens its screen.
class BoutiqueCard extends StatelessWidget {
  const BoutiqueCard({
    super.key,
    required this.vendor,
    this.width,
    this.coverHeight = 120,
    this.color,
  });

  final StoreVendor vendor;
  final double? width;
  final double coverHeight;

  /// The words' colour (a Studio element's); null: the theme's.
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    const logo = 48.0;
    final card = AppCard(
      key: ValueKey('boutique-card-${vendor.id}'),
      radius: context.shapes.card,
      semanticLabel: l10n.boutiqueOpen(vendor.name),
      onTap: () => context.push(Paths.boutique(vendor.id)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          SizedBox(
            height: coverHeight + logo / 2,
            child: Stack(
              children: [
                PositionedDirectional(
                  top: 0,
                  start: 0,
                  end: 0,
                  height: coverHeight,
                  child: AppNetworkImage(
                    url: vendor.coverUrl,
                    seed: vendor.id,
                    placeholderIcon: AppIcons.shop,
                  ),
                ),
                PositionedDirectional(
                  start: 12,
                  bottom: 0,
                  child: BoutiqueLogo(
                    name: vendor.name,
                    url: vendor.logoUrl,
                    size: logo,
                    ring: 3,
                  ),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsetsDirectional.fromSTEB(12, 6, 12, 12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  vendor.name,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w800,
                    color: color ?? p.text,
                  ),
                ),
                if (vendor.area != null) ...[
                  const SizedBox(height: 2),
                  Text(
                    vendor.area!,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(fontSize: 12, color: p.textSecondary),
                  ),
                ],
                const SizedBox(height: 6),
                Wrap(
                  spacing: 10,
                  runSpacing: 4,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    // 289 No gap before the count when there is no rating yet.
                    if (vendor.rating != null && vendor.ratingCount > 0)
                      BoutiqueRating(vendor: vendor, color: color),
                    Text(
                      l10n.boutiqueProductCount(vendor.productCount),
                      style: TextStyle(fontSize: 12, color: p.textSecondary),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
    return width == null ? card : SizedBox(width: width, child: card);
  }
}

/// 289 A boutique as a round logo with its name under it (the Studio
/// element's `logos` style).
class BoutiqueLogoTile extends StatelessWidget {
  const BoutiqueLogoTile({
    super.key,
    required this.vendor,
    this.size = 64,
    this.color,
  });

  final StoreVendor vendor;
  final double size;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Semantics(
      button: true,
      label: context.l10n.boutiqueOpen(vendor.name),
      excludeSemantics: true,
      child: InkWell(
        key: ValueKey('boutique-logo-${vendor.id}'),
        borderRadius: BorderRadius.circular(context.shapes.card),
        onTap: () => context.push(Paths.boutique(vendor.id)),
        child: SizedBox(
          width: size + 16,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              BoutiqueLogo(name: vendor.name, url: vendor.logoUrl, size: size),
              const SizedBox(height: 6),
              Text(
                vendor.name,
                maxLines: 2,
                textAlign: TextAlign.center,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                  height: 1.2,
                  color: color ?? p.text,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// 289 On a product's page: "From" and the boutique's name with its logo,
/// opening the boutique. Nothing for the store's own products.
class ProductBoutiqueChip extends StatelessWidget {
  const ProductBoutiqueChip({super.key, required this.vendor});

  final ProductVendor? vendor;

  @override
  Widget build(BuildContext context) {
    final v = vendor;
    if (v == null) return const SizedBox.shrink();
    final p = context.palette;
    return Align(
      alignment: AlignmentDirectional.centerStart,
      child: Semantics(
        button: true,
        label: context.l10n.boutiqueFrom(v.name),
        excludeSemantics: true,
        child: Material(
          color: p.surfaceMuted,
          shape: StadiumBorder(side: BorderSide(color: p.border)),
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            key: ValueKey('product-boutique-${v.id}'),
            onTap: () => context.push(Paths.boutique(v.id)),
            child: Padding(
              padding: const EdgeInsetsDirectional.fromSTEB(4, 4, 10, 4),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  BoutiqueLogo(name: v.name, url: v.logoUrl, size: 24),
                  const SizedBox(width: 8),
                  Flexible(
                    child: Text(
                      context.l10n.boutiqueFrom(v.name),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w700,
                        color: p.text,
                      ),
                    ),
                  ),
                  const SizedBox(width: 4),
                  AppIcon(AppIcons.forward, size: 16, color: p.textSecondary),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// 289 The head of a boutique's lines in the cart: its logo, its name and
/// the subtotal of its lines; opens the boutique.
class CartBoutiqueHeader extends StatelessWidget {
  const CartBoutiqueHeader({super.key, required this.vendor});

  final CartVendor vendor;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Semantics(
      header: true,
      label: vendor.subtotal.isEmpty
          ? vendor.name
          : context.l10n.boutiqueSubtotal(vendor.name, vendor.subtotal),
      excludeSemantics: true,
      child: InkWell(
        key: ValueKey('cart-boutique-${vendor.id}'),
        borderRadius: BorderRadius.circular(context.shapes.button),
        onTap: () => context.push(Paths.boutique(vendor.id)),
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 8),
          child: Row(
            children: [
              BoutiqueLogo(name: vendor.name, url: vendor.logoUrl, size: 28),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  vendor.name,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w800,
                    color: p.text,
                  ),
                ),
              ),
              if (vendor.subtotal.isNotEmpty)
                Text(
                  vendor.subtotal,
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w700,
                    color: p.textSecondary,
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

/// 289 The cart's lines (their indexes, in the order shown) as the store's
/// own first, ungrouped, then each boutique's under its head, in the order
/// the cart's `vendors` gives. A line of a boutique the cart doesn't name
/// stays with the store's own. Without `vendors`, one ungrouped list.
List<({CartVendor? vendor, List<int> indexes})> cartBoutiqueGroups(
  List<int> order,
  List<CartQuoteLine> lines,
  List<CartVendor> vendors,
) {
  if (vendors.isEmpty) return [(vendor: null, indexes: order)];
  final byId = {for (final v in vendors) v.id: v};
  final own = <int>[];
  final grouped = {for (final v in vendors) v.id: <int>[]};
  for (final i in order) {
    final id = i < lines.length ? lines[i].vendorId : null;
    if (id != null && byId.containsKey(id)) {
      grouped[id]!.add(i);
    } else {
      own.add(i);
    }
  }
  return [
    if (own.isNotEmpty) (vendor: null, indexes: own),
    for (final v in vendors)
      if (grouped[v.id]!.isNotEmpty) (vendor: v, indexes: grouped[v.id]!),
  ];
}
