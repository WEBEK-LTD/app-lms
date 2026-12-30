import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/models/models.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/sale_widgets.dart';
import '../../shared/pages/studio_flower_cut.dart';
import '../../shared/pages/studio_showcase.dart' show flowerWord;
import 'flower_facts.dart';
import 'product_widgets.dart' show ProductPriceLabel;
import 'quick_add.dart';
import 'shop_features.dart';

/// 313 How the flower looks draw the shop (`Config.screens.shop`); null
/// before the config is here, or for every other app.
ShopLook? shopLookOf(WidgetRef ref) {
  final gate = ref.watch(appGateProvider);
  return gate is GateReady ? gate.config.screens?.shop : null;
}

/// The colour [url]'s flowers are once the photo was read, null until then.
class FlowerColour extends StatefulWidget {
  const FlowerColour({super.key, required this.url, required this.builder});

  final String? url;
  final Widget Function(BuildContext context, Color? colour) builder;

  @override
  State<FlowerColour> createState() => _FlowerColourState();
}

class _FlowerColourState extends State<FlowerColour> {
  Color? _colour;

  @override
  void initState() {
    super.initState();
    _read();
  }

  @override
  void didUpdateWidget(FlowerColour old) {
    super.didUpdateWidget(old);
    if (old.url != widget.url) _read();
  }

  void _read() {
    final url = widget.url;
    _colour = url == null ? null : FlowerCuts.made(url)?.colour;
    if (url == null || url.isEmpty || _colour != null) return;
    unawaited(
      FlowerCuts.of(url).then((cut) {
        if (mounted && widget.url == url && cut?.colour != null) {
          setState(() => _colour = cut!.colour);
        }
      }),
    );
  }

  @override
  Widget build(BuildContext context) => widget.builder(context, _colour);
}

/// The look's quiet fill behind a flower: its [colour] over the card.
Color flowerTint(BuildContext context, Color? colour, {double day = 0.13}) {
  final p = context.palette;
  return Color.alphaBlend(
    (colour ?? p.primary).withValues(
      alpha: colour == null ? day / 2 : (p.isDark ? 0.2 : day),
    ),
    p.surface,
  );
}

/// Ruban's petal: two deep corners across from each other.
BorderRadius petalRadius(double deep, double small) => BorderRadius.only(
  topLeft: Radius.circular(deep),
  topRight: Radius.circular(small),
  bottomRight: Radius.circular(deep),
  bottomLeft: Radius.circular(small),
);

/// 313 A product in the shop's grid and every list of the flower looks: the
/// bouquet without its backdrop on a petal, on its own colour, on glass or
/// in an arch, with a round + to add it.
class FlowerProductCard extends ConsumerWidget {
  const FlowerProductCard({
    super.key,
    required this.product,
    required this.look,
    required this.onTap,
    required this.label,
    this.quickAdd = true,
    this.heart = true,
  });

  final ProductSummary product;
  final ShopLook look;
  final VoidCallback onTap;

  /// Read out for the card.
  final String label;
  final bool quickAdd;
  final bool heart;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final style = look.style;
    final radius = style == ShopLookStyle.arch ? 10.0 : 22.0;
    final card = Semantics(
      button: true,
      label: label,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(radius),
        child: ExcludeSemantics(
          child: switch (style) {
            ShopLookStyle.petal => _petal(context, ref),
            ShopLookStyle.tint => _boxed(context, ref, tinted: true),
            ShopLookStyle.glass => _boxed(context, ref, tinted: false),
            ShopLookStyle.arch => _arch(context, ref),
          },
        ),
      ),
    );
    final boxed = style == ShopLookStyle.tint || style == ShopLookStyle.glass;
    final p = context.palette;
    final add = QuickAddButton(
      productId: product.id,
      summary: product,
      compact: true,
      fill: switch (style) {
        ShopLookStyle.petal => p.surface,
        ShopLookStyle.arch => null,
        _ => p.text,
      },
      ink: switch (style) {
        ShopLookStyle.petal => p.text,
        ShopLookStyle.arch => null,
        _ => p.surface,
      },
    );
    return Stack(
      children: [
        // A row's cards are as tall as its tallest.
        if (boxed) Positioned.fill(child: _box(context)) else const SizedBox(),
        card,
        if (heart && !product.addon)
          PositionedDirectional(
            top: style == ShopLookStyle.arch ? null : 2,
            end: style == ShopLookStyle.arch ? null : 2,
            start: null,
            child: style == ShopLookStyle.arch
                ? const SizedBox.shrink()
                : WishlistHeart(productId: product.id),
          ),
        if (style == ShopLookStyle.arch || style == ShopLookStyle.petal)
          // Over the foot of the picture, whatever the words under it take.
          Positioned.fill(
            child: Align(
              alignment: Alignment.topCenter,
              child: AspectRatio(
                aspectRatio: _ratio,
                child: Stack(
                  children: [
                    if (style == ShopLookStyle.arch && heart && !product.addon)
                      PositionedDirectional(
                        start: 2,
                        bottom: 2,
                        child: WishlistHeart(productId: product.id),
                      ),
                    if (quickAdd)
                      PositionedDirectional(end: 4, bottom: 4, child: add),
                  ],
                ),
              ),
            ),
          )
        else if (quickAdd)
          PositionedDirectional(end: 8, bottom: 8, child: add),
      ],
    );
  }

  double get _ratio => look.style == ShopLookStyle.arch ? 0.8 : 0.86;

  bool get _out => product.stockStatus == StockStatus.outOfStock;

  /// Out of stock, else its sale, else when it can arrive.
  Widget? _tag(BuildContext context, WidgetRef ref, {bool sale = true}) {
    final p = context.palette;
    if (_out) return _Chip(context.l10n.outOfStock);
    if (sale) {
      if (product.sale case final s? when s.liveAt(DateTime.now())) {
        return SaleChip(percentOff: s.percentOff, color: p.primary);
      }
      if (product.price.onSale) {
        return _Chip(context.l10n.sale, fill: p.primary);
      }
    }
    final today = todaySlot(context, ref);
    return today == null ? null : _Chip(today, bolt: true);
  }

  Widget _picture({EdgeInsets padding = EdgeInsets.zero}) => Opacity(
    opacity: _out ? 0.55 : 1,
    child: FlowerPicture(url: product.imageUrl, padding: padding),
  );

  Text _name(
    BuildContext context, {
    double size = 14.5,
    FontWeight weight = FontWeight.w600,
    TextAlign align = TextAlign.start,
    int lines = 2,
  }) => Text(
    product.name,
    maxLines: lines,
    textAlign: align,
    overflow: TextOverflow.ellipsis,
    style: TextStyle(
      fontSize: size,
      fontWeight: weight,
      height: 1.35,
      color: context.palette.text,
    ),
  );

  /// "50 stems · 26 a stem", when its name says how many.
  String? _facts(BuildContext context) {
    final stems = stemsIn(product.name);
    if (stems == null) return null;
    final price = product.price;
    return [
      context.l10n.flowerStems(stems),
      if (!price.range)
        eachStem(
          context,
          stems,
          shown: price.shown,
          amount: price.amount,
          currency: price.currency,
        ),
    ].join(' · ');
  }

  Widget _petal(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final tag = _tag(context, ref);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        AspectRatio(
          aspectRatio: _ratio,
          child: Stack(
            fit: StackFit.expand,
            children: [
              Container(
                margin: const EdgeInsets.only(top: 10),
                clipBehavior: Clip.antiAlias,
                decoration: BoxDecoration(
                  borderRadius: petalRadius(74, 20),
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: p.isDark
                        ? [p.surface, p.surfaceMuted]
                        : const [Color(0xFFE6D9F1), Color(0xFFF6E6EE)],
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.only(top: 10),
                child: ClipRRect(
                  borderRadius: petalRadius(74, 20),
                  child: _picture(
                    padding: const EdgeInsets.fromLTRB(12, 34, 12, 14),
                  ),
                ),
              ),
              if (tag != null)
                PositionedDirectional(
                  top: 0,
                  start: 0,
                  end: 44,
                  child: Align(
                    alignment: AlignmentDirectional.centerStart,
                    child: tag,
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 10),
        _name(context, weight: FontWeight.w500),
        const SizedBox(height: 3),
        ProductPriceLabel(product.price, size: 14.5),
        const SizedBox(height: 8),
      ],
    );
  }

  Widget _box(BuildContext context) => look.style == ShopLookStyle.glass
      ? DecoratedBox(
          decoration: BoxDecoration(
            color: context.palette.surface.withValues(
              alpha: context.palette.isDark ? 0.8 : 0.86,
            ),
            borderRadius: BorderRadius.circular(22),
            border: Border.all(
              color: context.palette.isDark
                  ? context.palette.border
                  : Colors.white,
              width: 1.5,
            ),
            boxShadow: context.palette.isDark
                ? null
                : const [
                    BoxShadow(
                      color: Color(0x141B3527),
                      blurRadius: 18,
                      offset: Offset(0, 8),
                    ),
                  ],
          ),
        )
      : FlowerColour(
          url: product.imageUrl,
          builder: (context, colour) => AnimatedContainer(
            duration: MediaQuery.disableAnimationsOf(context)
                ? Duration.zero
                : const Duration(milliseconds: 260),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(22),
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                colors: [
                  flowerTint(context, colour, day: 0.24),
                  flowerTint(context, colour, day: 0.12),
                ],
              ),
            ),
          ),
        );

  Widget _boxed(BuildContext context, WidgetRef ref, {required bool tinted}) {
    final p = context.palette;
    final tag = _tag(context, ref);
    final facts = _facts(context);
    return Padding(
      padding: const EdgeInsets.fromLTRB(12, 12, 12, 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          SizedBox(
            height: 26,
            child: Padding(
              padding: const EdgeInsetsDirectional.only(end: 32),
              child: Align(
                alignment: AlignmentDirectional.centerStart,
                child: tag,
              ),
            ),
          ),
          const SizedBox(height: 6),
          AspectRatio(
            aspectRatio: tinted ? 1 : 1.12,
            child: ClipRRect(
              borderRadius: BorderRadius.circular(16),
              child: _picture(),
            ),
          ),
          const SizedBox(height: 10),
          _name(context, weight: FontWeight.w700),
          const SizedBox(height: 3),
          if (tinted)
            Text(
              facts ?? '',
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(fontSize: 11.5, color: p.textSecondary),
            )
          else
            FlowerColour(
              url: product.imageUrl,
              builder: (context, colour) => _Dot(colour: colour),
            ),
          const SizedBox(height: 8),
          Padding(
            padding: const EdgeInsetsDirectional.only(end: 46),
            child: ConstrainedBox(
              constraints: const BoxConstraints(minHeight: 34),
              child: Align(
                alignment: AlignmentDirectional.centerStart,
                child: ProductPriceLabel(product.price, size: 14.5),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _arch(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final tag = _tag(context, ref);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        AspectRatio(
          aspectRatio: _ratio,
          child: FlowerColour(
            url: product.imageUrl,
            builder: (context, colour) => Container(
              clipBehavior: Clip.antiAlias,
              decoration: BoxDecoration(
                color: p.isDark ? p.surface : const Color(0xFFF1E4DA),
                borderRadius: const BorderRadius.vertical(
                  top: Radius.circular(100),
                  bottom: Radius.circular(6),
                ),
              ),
              child: Stack(
                fit: StackFit.expand,
                children: [
                  _picture(padding: const EdgeInsets.fromLTRB(16, 44, 16, 20)),
                  if (tag != null)
                    Positioned(
                      top: 18,
                      left: 24,
                      right: 24,
                      child: Center(child: tag),
                    ),
                ],
              ),
            ),
          ),
        ),
        const SizedBox(height: 10),
        _name(
          context,
          size: 17,
          weight: FontWeight.w400,
          align: TextAlign.center,
        ),
        const SizedBox(height: 2),
        Center(child: ProductPriceLabel(product.price, size: 14)),
        const SizedBox(height: 10),
      ],
    );
  }
}

/// A flower's colour, a dot and its word.
class _Dot extends StatelessWidget {
  const _Dot({required this.colour});

  final Color? colour;

  @override
  Widget build(BuildContext context) => Row(
    children: [
      Container(
        width: 9,
        height: 9,
        decoration: BoxDecoration(
          color: colour ?? Colors.transparent,
          shape: BoxShape.circle,
          border: Border.all(color: context.palette.border, width: 0.5),
        ),
      ),
      const SizedBox(width: 6),
      Text(
        colour == null ? '' : flowerWord(context.l10n, colour),
        style: TextStyle(fontSize: 11.5, color: context.palette.textSecondary),
      ),
    ],
  );
}

class _Chip extends StatelessWidget {
  const _Chip(this.text, {this.bolt = false, this.fill});

  final String text;
  final bool bolt;
  final Color? fill;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final bg = fill ?? p.surface;
    final ink = fill == null ? p.text : inkOn(bg);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(99),
        boxShadow: fill != null || p.isDark
            ? null
            : const [
                BoxShadow(
                  color: Color(0x12000000),
                  blurRadius: 8,
                  offset: Offset(0, 2),
                ),
              ],
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (bolt) ...[
            AppIcon(AppIcons.schedule, size: 12, color: ink),
            const SizedBox(width: 4),
          ],
          Flexible(
            child: Text(
              text,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w600,
                color: ink,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// 313 A product as a line of the greenhouse's index: its number, its name,
/// its colour and price, hairlines between.
class FlowerIndexRow extends StatelessWidget {
  const FlowerIndexRow({
    super.key,
    required this.product,
    required this.number,
    required this.onTap,
    required this.label,
  });

  final ProductSummary product;
  final int number;
  final VoidCallback onTap;
  final String label;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Semantics(
      button: true,
      label: label,
      child: InkWell(
        onTap: onTap,
        child: ExcludeSemantics(
          child: Container(
            padding: const EdgeInsets.symmetric(vertical: 12),
            decoration: BoxDecoration(
              border: Border(bottom: BorderSide(color: p.border)),
            ),
            child: Row(
              children: [
                SizedBox(
                  width: 34,
                  child: Text(
                    '$number'.padLeft(2, '0'),
                    style: TextStyle(fontSize: 12.5, color: p.textSecondary),
                  ),
                ),
                SizedBox.square(
                  dimension: 46,
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(12),
                    child: FlowerPicture(url: product.imageUrl),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        product.name,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 16,
                          height: 1.3,
                          fontWeight: FontWeight.w700,
                          color: p.text,
                        ),
                      ),
                      const SizedBox(height: 3),
                      FlowerColour(
                        url: product.imageUrl,
                        builder: (context, colour) => _Dot(colour: colour),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 10),
                ProductPriceLabel(product.price, size: 14),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
