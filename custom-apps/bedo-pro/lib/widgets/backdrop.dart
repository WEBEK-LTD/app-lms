import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import '../core/theme/tokens.dart';
import '../core/theme/type.dart';

/// The ground under every screen. Two tones only, never a photo or a
/// gradient: the page's colour, a fine grain like heavy paper, and the
/// academy's crest drawn as a few thin contour lines at very low contrast,
/// anchored at the top end corner (mirrored in Arabic).
enum Ground { paper, navy }

class Backdrop extends StatelessWidget {
  const Backdrop({super.key, required this.child, this.ground = Ground.paper, this.motif = true});
  final Widget child;
  final Ground ground;
  final bool motif;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final navy = ground == Ground.navy;
    final base = navy ? (p.isDark ? const Color(0xFF051729) : Brand.navy) : p.ground;
    final line = navy ? Colors.white.withValues(alpha: 0.06) : (p.isDark ? Colors.white.withValues(alpha: 0.045) : Brand.navy.withValues(alpha: 0.055));
    return ColoredBox(
      color: base,
      child: Stack(
        children: [
          // Drawn once and cached: the page scrolls over a still layer.
          Positioned.fill(
            child: RepaintBoundary(
              child: IgnorePointer(
                child: Stack(
                  children: [
                    if (motif)
                      Positioned.fill(
                        child: CustomPaint(
                          painter: CrestLines(color: line, rtl: context.isRtl),
                        ),
                      ),
                    Positioned.fill(
                      child: Opacity(
                        opacity: navy || p.isDark ? 0.05 : 0.035,
                        child: Image.asset(
                          'assets/texture/grain.png',
                          repeat: ImageRepeat.repeat,
                          filterQuality: FilterQuality.none,
                          excludeFromSemantics: true,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
          child,
        ],
      ),
    );
  }
}

/// Nested contours of the crest's shield, as if engraved: three outlines,
/// one inside the other, partly off the page at the top end, and a short
/// ledger of rules beside them.
class CrestLines extends CustomPainter {
  CrestLines({required this.color, required this.rtl, this.scale = 1});
  final Color color;
  final bool rtl;
  final double scale;

  static Path shield(Rect r) {
    final w = r.width, h = r.height;
    return Path()
      ..moveTo(r.left, r.top + h * 0.08)
      ..quadraticBezierTo(r.left + w * 0.5, r.top - h * 0.04, r.right, r.top + h * 0.08)
      ..lineTo(r.right, r.top + h * 0.52)
      ..cubicTo(r.right, r.top + h * 0.78, r.left + w * 0.72, r.top + h * 0.92, r.left + w * 0.5, r.bottom)
      ..cubicTo(r.left + w * 0.28, r.top + h * 0.92, r.left, r.top + h * 0.78, r.left, r.top + h * 0.52)
      ..close();
  }

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1;
    canvas.save();
    if (rtl) {
      canvas.translate(size.width, 0);
      canvas.scale(-1, 1);
    }
    final w = math.min(size.width * 0.78, 340.0) * scale;
    final origin = Offset(size.width - w * 0.62, -w * 0.32);
    for (var i = 0; i < 3; i++) {
      final inset = i * w * 0.075;
      final r = Rect.fromLTWH(origin.dx + inset, origin.dy + inset * 1.15, w - inset * 2, w * 1.18 - inset * 2.3);
      canvas.drawPath(shield(r), paint);
    }
    // A ledger of short rules down the start margin, like a notebook's.
    final x = 12.0;
    for (var y = 160.0; y < 160 + 7 * 14; y += 14) {
      canvas.drawLine(Offset(x, y), Offset(x + 8, y), paint);
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(CrestLines old) => old.color != color || old.rtl != rtl || old.scale != scale;
}

/// The top of a screen as an architectural block: a slightly deeper tone of
/// the page across the full width, closed by a hairline, holding the screen's
/// title. Inside a padded list it still reaches the screen's edges.
class TitleBlock extends StatelessWidget {
  const TitleBlock({super.key, required this.title, this.line, this.leading, this.bleed = Space.gutter, this.bottom = Space.xxl, this.navy = false});
  final String title;
  final String? line;
  final Widget? leading;

  /// How far the block reaches past its padding on each side.
  final double bleed;
  final double bottom;
  final bool navy;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    final band = navy ? (p.isDark ? const Color(0xFF051729) : Brand.navy) : (p.isDark ? const Color(0xFF08213A) : const Color(0xFFEBF0F5));
    final ink = navy ? Colors.white : p.ink;
    final soft = navy ? Brand.mist : p.muted;
    return SizedBox(
      width: double.infinity,
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          Positioned(
            left: -bleed,
            right: -bleed,
            top: -1200,
            bottom: 0,
            child: DecoratedBox(
              decoration: BoxDecoration(
                color: band,
                border: Border(bottom: BorderSide(color: navy ? Colors.transparent : p.line)),
              ),
              child: navy
                  ? CustomPaint(
                      painter: CrestLines(color: Colors.white.withValues(alpha: 0.07), rtl: context.isRtl, scale: 0.8),
                    )
                  : null,
            ),
          ),
          Padding(
            padding: EdgeInsets.only(bottom: bottom),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                ?leading,
                Text(title, style: t.display.copyWith(color: ink)),
                if (line != null) ...[const SizedBox(height: Space.s), Text(line!, style: t.body.copyWith(color: soft))],
              ],
            ),
          ),
        ],
      ),
    );
  }
}
