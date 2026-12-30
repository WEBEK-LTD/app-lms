import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/format/text_case.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/palette.dart';
import '../../store/widgets/flower_card.dart';
import '../../store/widgets/flower_facts.dart';
import '../../store/widgets/shop_features.dart';
import 'studio_flower_cut.dart';
import 'studio_product.dart' show ProductPageController;
import 'studio_showcase.dart' show flowerWord;

/// 313 A product page's photos in the flower looks: the bouquet without its
/// backdrop on a petal, in the middle of circles with what is known of it
/// around, in a white frame with the same on glass, or in an arch. Only what
/// the shop's own data says is written: the stems when the name has them,
/// the price of one, today's delivery while it is open, the photo's colour.
class FlowerGallery extends ConsumerWidget {
  const FlowerGallery({
    super.key,
    required this.look,
    required this.controller,
    required this.accent,
    required this.id,
    this.ratio,
  });

  final String look;
  final ProductPageController controller;
  final Color accent;
  final String id;
  final double? ratio;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final c = controller;
    final images = c.images;
    final count = images.isEmpty ? 1 : images.length;
    final url = images.elementAtOrNull(c.image) ?? images.firstOrNull;
    final price = c.price;
    final stems = stemsIn(c.product.name);
    final each = stems == null || price.range
        ? null
        : eachStem(
            context,
            stems,
            shown: price.shown,
            amount: price.amount,
            currency: price.currency,
          );
    final slot = todaySlot(context, ref);
    final arrives = slot == null
        ? null
        : context.l10n.giftSentenceWhen(slot.toLowerCaseIn(context));

    Widget photos(EdgeInsets padding, {BorderRadius? whole}) =>
        PageView.builder(
          key: ValueKey('product-gallery-$id'),
          itemCount: count,
          onPageChanged: c.setImage,
          itemBuilder: (context, i) => FlowerPicture(
            url: images.elementAtOrNull(i),
            padding: padding,
            whole: whole,
            semanticLabel: count > 1
                ? context.l10n.productPhotoOf(i + 1, count)
                : context.l10n.productPhoto,
          ),
        );
    final dots = count < 2
        ? const SizedBox.shrink()
        : ExcludeSemantics(
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                for (var i = 0; i < count; i++)
                  AnimatedContainer(
                    duration: const Duration(milliseconds: 200),
                    width: i == c.image ? 18 : 6,
                    height: 6,
                    margin: const EdgeInsets.symmetric(horizontal: 3),
                    decoration: BoxDecoration(
                      color: i == c.image
                          ? accent
                          : p.text.withValues(alpha: 0.18),
                      borderRadius: BorderRadius.circular(3),
                    ),
                  ),
              ],
            ),
          );
    final heart = WishlistHeart(productId: c.product.id, size: 22);

    final Widget frame = switch (look) {
      'orbit' => Stack(
        fit: StackFit.expand,
        children: [
          CustomPaint(painter: _Orbit(accent)),
          photos(
            const EdgeInsets.fromLTRB(52, 34, 52, 26),
            whole: BorderRadius.circular(26),
          ),
          if (stems != null)
            PositionedDirectional(
              start: 14,
              top: 48,
              child: _Fact(context.l10n.flowerStems(stems)),
            ),
          if (each != null)
            PositionedDirectional(end: 14, top: 128, child: _Fact(each)),
          if (arrives != null)
            PositionedDirectional(
              start: 14,
              bottom: 56,
              child: _Fact(arrives, dot: accent),
            ),
          PositionedDirectional(top: 8, end: 14, child: heart),
        ],
      ),
      'glass' => Stack(
        fit: StackFit.expand,
        children: [
          // The morning's sun behind the greenhouse.
          if (!p.isDark)
            const Align(
              alignment: Alignment(0, -0.9),
              child: SizedBox.square(
                dimension: 260,
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    gradient: RadialGradient(
                      colors: [Color(0xFFFFEDB8), Color(0x00FFEDB8)],
                    ),
                  ),
                ),
              ),
            ),
          Container(
            margin: const EdgeInsets.fromLTRB(24, 6, 24, 14),
            padding: const EdgeInsets.all(9),
            decoration: BoxDecoration(
              color: p.surface.withValues(alpha: 0.55),
              borderRadius: BorderRadius.circular(30),
              border: Border.all(
                color: p.isDark ? p.border : Colors.white,
                width: 1.5,
              ),
            ),
            child: DecoratedBox(
              decoration: BoxDecoration(
                color: p.surface,
                borderRadius: BorderRadius.circular(22),
              ),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(22),
                child: photos(const EdgeInsets.fromLTRB(26, 18, 26, 26)),
              ),
            ),
          ),
          PositionedDirectional(
            end: 10,
            bottom: 0,
            child: FlowerColour(
              url: url,
              builder: (context, colour) => _Glass(
                children: [
                  if (colour != null)
                    _line(
                      context,
                      flowerWord(context.l10n, colour),
                      dot: colour,
                    ),
                  if (stems != null)
                    _line(context, context.l10n.flowerStems(stems), big: true),
                  if (each != null) _line(context, each),
                  if (arrives != null)
                    _line(context, arrives, dot: const Color(0xFF2E9E63)),
                ],
              ),
            ),
          ),
          PositionedDirectional(top: 18, end: 36, child: heart),
        ],
      ),
      'arch' => Stack(
        fit: StackFit.expand,
        children: [
          Container(
            margin: const EdgeInsets.symmetric(horizontal: 34),
            decoration: BoxDecoration(
              border: Border.all(color: accent.withValues(alpha: 0.35)),
              borderRadius: const BorderRadius.vertical(
                top: Radius.circular(190),
                bottom: Radius.circular(10),
              ),
            ),
          ),
          Container(
            margin: const EdgeInsets.fromLTRB(42, 8, 42, 8),
            clipBehavior: Clip.antiAlias,
            decoration: BoxDecoration(
              color: p.isDark ? p.surface : const Color(0xFFF1E4DA),
              borderRadius: const BorderRadius.vertical(
                top: Radius.circular(182),
                bottom: Radius.circular(5),
              ),
            ),
            child: photos(const EdgeInsets.fromLTRB(26, 56, 26, 26)),
          ),
          PositionedDirectional(bottom: 14, start: 48, child: heart),
        ],
      ),
      _ => Stack(
        fit: StackFit.expand,
        children: [
          Container(
            margin: const EdgeInsets.symmetric(horizontal: 20),
            decoration: BoxDecoration(
              borderRadius: petalRadius(170, 34),
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                colors: p.isDark
                    ? [p.surface, p.surfaceMuted]
                    : const [Color(0xFFE2D5F0), Color(0xFFF6DDE9)],
              ),
            ),
          ),
          Container(
            margin: const EdgeInsets.fromLTRB(32, 12, 32, 12),
            decoration: BoxDecoration(
              borderRadius: petalRadius(158, 26),
              border: Border.all(
                color: Colors.white.withValues(alpha: p.isDark ? 0.2 : 0.85),
                width: 1.5,
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: ClipRRect(
              borderRadius: petalRadius(170, 34),
              child: photos(const EdgeInsets.fromLTRB(30, 34, 30, 30)),
            ),
          ),
          PositionedDirectional(top: 8, end: 24, child: heart),
        ],
      ),
    };
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        AspectRatio(aspectRatio: ratio ?? 1, child: frame),
        if (count > 1) ...[const SizedBox(height: 12), dots],
      ],
    );
  }

  Widget _line(
    BuildContext context,
    String text, {
    Color? dot,
    bool big = false,
  }) {
    final p = context.palette;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 2),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (dot != null) ...[
            Container(
              width: 10,
              height: 10,
              decoration: BoxDecoration(
                color: dot,
                shape: BoxShape.circle,
                border: Border.all(color: p.border, width: 0.5),
              ),
            ),
            const SizedBox(width: 7),
          ],
          Flexible(
            child: Text(
              text,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: big ? 17 : 12.5,
                fontWeight: big ? FontWeight.w800 : FontWeight.w600,
                color: p.text,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// A word about the bouquet beside it, white on the page.
class _Fact extends StatelessWidget {
  const _Fact(this.text, {this.dot});

  final String text;
  final Color? dot;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Container(
      constraints: const BoxConstraints(maxWidth: 190),
      padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 9),
      decoration: BoxDecoration(
        color: p.surface.withValues(alpha: 0.94),
        borderRadius: BorderRadius.circular(14),
        border: p.isDark ? Border.all(color: p.border) : null,
        boxShadow: p.isDark
            ? null
            : const [
                BoxShadow(
                  color: Color(0x16000000),
                  blurRadius: 18,
                  offset: Offset(0, 6),
                ),
              ],
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (dot != null) ...[
            Container(
              width: 7,
              height: 7,
              decoration: BoxDecoration(color: dot, shape: BoxShape.circle),
            ),
            const SizedBox(width: 7),
          ],
          Flexible(
            child: Text(
              text,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: 12.5,
                fontWeight: FontWeight.w700,
                color: p.text,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _Glass extends StatelessWidget {
  const _Glass({required this.children});

  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    if (children.isEmpty) return const SizedBox.shrink();
    final p = context.palette;
    return Container(
      constraints: const BoxConstraints(maxWidth: 210),
      padding: const EdgeInsets.symmetric(horizontal: 15, vertical: 11),
      decoration: BoxDecoration(
        color: p.surface.withValues(alpha: 0.92),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: p.isDark ? p.border : Colors.white),
        boxShadow: p.isDark
            ? null
            : const [
                BoxShadow(
                  color: Color(0x1A1B3527),
                  blurRadius: 22,
                  offset: Offset(0, 8),
                ),
              ],
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: children,
      ),
    );
  }
}

/// Thin circles around the bouquet, a glow in the look's colour behind it.
class _Orbit extends CustomPainter {
  const _Orbit(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final middle = size.center(Offset.zero);
    final r = size.shortestSide / 2;
    canvas.drawCircle(
      middle,
      r,
      Paint()
        ..shader = RadialGradient(
          colors: [color.withValues(alpha: 0.2), color.withValues(alpha: 0)],
        ).createShader(Rect.fromCircle(center: middle, radius: r)),
    );
    final line = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1;
    canvas
      ..drawCircle(
        middle,
        r * 0.96,
        line..color = color.withValues(alpha: 0.16),
      )
      ..drawCircle(
        middle,
        r * 0.76,
        line..color = color.withValues(alpha: 0.3),
      );
    for (final at in const [
      Offset(-0.54, -0.54),
      Offset(0.76, 0),
      Offset(-0.6, 0.47),
    ]) {
      canvas.drawCircle(middle + at * r, 3.5, Paint()..color = color);
    }
  }

  @override
  bool shouldRepaint(_Orbit old) => old.color != color;
}
