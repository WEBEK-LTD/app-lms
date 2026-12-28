import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:intl/intl.dart' show Bidi;

import '../../core/api/models.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';

/// 306 A gift card as it prints: the customer's own words on it, laid out as
/// the server lays them out (platform/web/src/lib/cards/print.ts), at the
/// page's size in points and drawn as large as there is room for.
class GiftCardPaper extends StatelessWidget {
  const GiftCardPaper({
    super.key,
    required this.design,
    required this.cards,
    required this.message,
    this.signer,
  });

  final GiftCardDesign design;
  final GiftCards cards;
  final String message;
  final String? signer;

  static const ratio = _w / _h;
  static const _w = 419.53;
  static const _h = 297.64;

  @override
  Widget build(BuildContext context) {
    final picture = design.picture;
    final words = MediaQuery.withNoTextScaling(
      child: FittedBox(
        child: SizedBox(
          width: _w,
          height: _h,
          child: Stack(
            children: [
              for (final m in design.marks)
                _at(
                  m.box,
                  DecoratedBox(
                    decoration: m.line == null
                        ? BoxDecoration(color: Color(cards.shopColor))
                        : BoxDecoration(
                            border: Border.all(
                              color: Color(cards.shopColor),
                              width: m.line!,
                            ),
                          ),
                  ),
                ),
              _at(
                design.words,
                CardWords(
                  message: message,
                  signer: signer,
                  largest: design.largest,
                  ink: Color(design.ink),
                ),
              ),
              _at(design.foot, _foot()),
            ],
          ),
        ),
      ),
    );
    return AspectRatio(
      aspectRatio: ratio,
      child: picture == null
          ? ColoredBox(color: Colors.white, child: words)
          : LayoutBuilder(
              builder: (context, box) => Image.network(
                picture,
                fit: BoxFit.cover,
                width: box.maxWidth,
                height: box.maxHeight,
                cacheWidth: math.min(
                  720,
                  (box.maxWidth * MediaQuery.devicePixelRatioOf(context))
                      .round(),
                ),
                excludeFromSemantics: true,
                // The words come with the picture, never on an empty page.
                frameBuilder: (context, child, frame, _) => frame == null
                    ? ColoredBox(color: context.yb.muted)
                    : Stack(fit: StackFit.expand, children: [child, words]),
                errorBuilder: (context, _, _) => ColoredBox(
                  color: context.yb.muted,
                  child: Icon(AppIcons.image, color: context.yb.ink2),
                ),
              ),
            ),
    );
  }

  Widget _at(CardBox box, Widget child) => Positioned(
    left: box.$1 * _w,
    top: box.$2 * _h,
    width: box.$3 * _w,
    height: box.$4 * _h,
    child: child,
  );

  Widget _foot() {
    final name = Center(
      child: Text(
        cards.shopName,
        maxLines: 1,
        softWrap: false,
        overflow: TextOverflow.visible,
        style: _sign(11, Color(design.soft)),
      ),
    );
    final logo = cards.shopLogo;
    if (logo == null || !design.logo) return name;
    final picture = Image.network(
      logo,
      fit: BoxFit.contain,
      cacheWidth: 640,
      excludeFromSemantics: true,
      errorBuilder: (_, _, _) => name,
    );
    return _OnPaper(child: picture);
  }
}

/// Printed on the paper under it: what is white takes the paper's colour, so
/// a logo saved on white has no box round it (as on the printed page).
class _OnPaper extends SingleChildRenderObjectWidget {
  const _OnPaper({required Widget super.child});

  @override
  RenderObject createRenderObject(BuildContext context) => _RenderOnPaper();
}

class _RenderOnPaper extends RenderProxyBox {
  @override
  void paint(PaintingContext context, Offset offset) {
    context.canvas.saveLayer(
      offset & size,
      Paint()..blendMode = BlendMode.multiply,
    );
    super.paint(context, offset);
    context.canvas.restore();
  }
}

TextStyle _sign(double size, Color color) => TextStyle(
  inherit: false,
  textBaseline: TextBaseline.alphabetic,
  fontFamily: 'Bricolage Grotesque',
  fontFamilyFallback: const ['IBM Plex Sans Arabic'],
  fontVariations: const [FontVariation('wght', 700)],
  fontWeight: FontWeight.w700,
  fontSize: size,
  height: 1,
  color: color,
);

/// A gift card's words, as large as they fit, centred, with who signs under
/// them; each paragraph in the direction its first letters have.
class CardWords extends StatelessWidget {
  const CardWords({
    super.key,
    required this.message,
    this.signer,
    required this.largest,
    required this.ink,
  });

  final String message;
  final String? signer;
  final double largest;
  final Color ink;

  static const _smallest = 7.0;
  static const _leading = 1.35;

  // Measured and drawn alike: nothing of the app's own text style is added.
  TextStyle _style(double size) => TextStyle(
    inherit: false,
    textBaseline: TextBaseline.alphabetic,
    fontFamily: 'Cormorant Garamond',
    fontFamilyFallback: const ['Amiri', 'Noto Emoji'],
    fontSize: size,
    height: _leading,
    leadingDistribution: TextLeadingDistribution.even,
    color: ink,
  );

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, box) {
      final paragraphs = [
        for (final p in message.trim().split('\n'))
          (
            text: p.trim(),
            direction: Bidi.startsWithRtl(p)
                ? TextDirection.rtl
                : TextDirection.ltr,
          ),
      ];
      int lines(double width, double size) {
        var count = 0;
        for (final p in paragraphs) {
          if (p.text.isEmpty) {
            count++;
            continue;
          }
          final painter = TextPainter(
            text: TextSpan(text: p.text, style: _style(size)),
            textDirection: p.direction,
          )..layout(maxWidth: width);
          count += painter.computeLineMetrics().length;
          painter.dispose();
        }
        return count;
      }

      double tall(int lines, double size) =>
          lines * size * _leading + (signer == null ? 0 : size + 11);
      var size = largest;
      var count = lines(box.maxWidth, size);
      while (size > _smallest && tall(count, size) > box.maxHeight) {
        size--;
        count = lines(box.maxWidth, size);
      }
      // No word left alone on the last line: the narrowest lines that are as many.
      var width = box.maxWidth;
      if (count > 1) {
        for (final part in [for (var p = .97; p > .55; p -= .03) p]) {
          if (lines(box.maxWidth * part, size) > count) break;
          width = box.maxWidth * part;
        }
      }
      final signSize = math.min(13.0, size);
      return OverflowBox(
        minHeight: 0,
        maxHeight: double.infinity,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            for (final p in paragraphs)
              SizedBox(
                width: width,
                child: Text(
                  p.text,
                  textAlign: TextAlign.center,
                  textDirection: p.direction,
                  style: _style(size),
                ),
              ),
            if (signer case final name?) ...[
              SizedBox(height: math.max(4, size + 8 - signSize)),
              Text(
                name,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: _sign(signSize, ink),
              ),
            ],
          ],
        ),
      );
    },
  );
}
