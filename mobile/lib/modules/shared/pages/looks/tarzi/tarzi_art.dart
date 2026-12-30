import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import '../look_face.dart';
import '../look_scene.dart';

/// 311 The look Tarzi's colours by day and by night: paper is the plan,
/// white the pattern and the tape, blue is measuring, red is sewn, ink is
/// the line.
class Cloth {
  const Cloth._(this.dark);

  factory Cloth.of(LookSceneArgs a) => Cloth._(a.dark);

  final bool dark;

  Color get paper => Color(dark ? 0xFF23211D : 0xFFECE3D0);
  Color get white => Color(dark ? 0xFF302D27 : 0xFFFFFFFF);
  Color get ink => Color(dark ? 0xFFF1E9D8 : 0xFF1B1C20);
  Color get muted => Color(dark ? 0xFFB5AC9A : 0xFF5A554A);
  Color get line => Color(dark ? 0xFF565044 : 0xFFB8AD97);

  /// The blue of words and lines, and of a blue thing itself.
  Color get blue => Color(dark ? 0xFF8EA6FF : 0xFF2449C8);
  static const tape = Color(0xFF2449C8);
  static const red = Color(0xFFD2352C);
  Color get sale => Color(dark ? 0xFFFF8A78 : 0xFFB3261E);
  static const sand = Color(0xFFC9A878);
  static const black = Color(0xFF1B1C20);

  /// How wide the upright ruler is, and how high the one under the header.
  static const rule = 14.0;
  static const head = 13.0;

  /// Spot-and-cross paper: a spot and a cross in turn, every 80 points.
  void sheet(Canvas canvas, Rect r, {required bool rtl}) {
    canvas.drawRect(r, Paint()..color = paper);
    final p = Paint()
      ..strokeWidth = 1
      ..color = ink.withValues(alpha: .36);
    for (var y = r.top + 40, j = 0; y < r.bottom; y += 80, j++) {
      for (var x = 40.0, i = 0; x < r.width; x += 80, i++) {
        final at = Offset(rtl ? r.right - x : r.left + x, y);
        if ((i + j).isEven) {
          canvas
            ..drawLine(at.translate(-5, 0), at.translate(5, 0), p)
            ..drawLine(at.translate(0, -5), at.translate(0, 5), p);
        } else {
          canvas.drawCircle(at, 1.3, p);
        }
      }
    }
  }

  /// The tailor's square round a scene: white behind the header with a
  /// ruler along its foot, and a ruler down the starting edge.
  void square(Canvas canvas, Size size, double top, {required bool rtl}) {
    final hair = Paint()
      ..strokeWidth = 1
      ..color = ink;
    final soft = Paint()
      ..strokeWidth = 1
      ..color = ink.withValues(alpha: .7);
    if (top > 0) {
      canvas.drawRect(
        Rect.fromLTWH(0, 0, size.width, top),
        Paint()..color = white,
      );
      for (var i = 0; i * 4 < size.width; i++) {
        final x = rtl ? size.width - i * 4 - .5 : i * 4 + .5;
        final h = i % 10 == 0 ? head : (i % 5 == 0 ? 8.0 : 4.0);
        canvas.drawLine(
          Offset(x, top - h),
          Offset(x, top),
          i % 10 == 0 ? hair : soft,
        );
      }
      canvas.drawLine(Offset(0, top - .5), Offset(size.width, top - .5), hair);
    }
    final edge = rtl ? size.width - rule : 0.0;
    canvas.drawRect(
      Rect.fromLTRB(edge, top, edge + rule, size.height),
      Paint()..color = white,
    );
    final inner = rtl ? edge + .5 : edge + rule - .5, way = rtl ? 1 : -1;
    for (var i = 0; top + i * 4 < size.height; i++) {
      final y = top + i * 4 + .5;
      final w = i % 10 == 0 ? 12.0 : (i % 5 == 0 ? 8.0 : 4.0);
      canvas.drawLine(
        Offset(inner, y),
        Offset(inner + way * w, y),
        i % 10 == 0 ? hair : soft,
      );
    }
    canvas.drawLine(Offset(inner, top), Offset(inner, size.height), hair);
  }
}

/// A line in stitches of [on] points with [off] between them, up to a
/// [share] of its length.
Path stitched(Path path, {double on = 5, double off = 3.5, double share = 1}) {
  final out = Path();
  for (final m in path.computeMetrics()) {
    final end = m.length * share;
    for (var at = 0.0; at < end; at += on + off) {
      out.addPath(m.extractPath(at, math.min(end, at + on)), Offset.zero);
    }
  }
  return out;
}

/// The paper and the square behind a scene's own things.
class TableTop extends StatelessWidget {
  const TableTop(
    this.a, {
    super.key,
    required this.height,
    this.paint,
    this.child,
  });

  final LookSceneArgs a;
  final double height;
  final void Function(Canvas canvas, Size size, Cloth cloth)? paint;
  final Widget? child;

  @override
  Widget build(BuildContext context) => SizedBox(
    height: height,
    child: CustomPaint(
      size: Size.infinite,
      painter: _Table(
        a,
        Directionality.of(context) == TextDirection.rtl,
        paint,
      ),
      child: child,
    ),
  );
}

class _Table extends CustomPainter {
  const _Table(this.a, this.rtl, this.more);

  final LookSceneArgs a;
  final bool rtl;
  final void Function(Canvas canvas, Size size, Cloth cloth)? more;

  @override
  void paint(Canvas canvas, Size size) {
    final cloth = Cloth.of(a);
    canvas.clipRect(Offset.zero & size);
    cloth.sheet(
      canvas,
      Rect.fromLTRB(
        rtl ? 0 : Cloth.rule,
        a.topInset,
        size.width - (rtl ? Cloth.rule : 0),
        size.height,
      ),
      rtl: rtl,
    );
    more?.call(canvas, size, cloth);
    cloth.square(canvas, size, a.topInset, rtl: rtl);
  }

  @override
  bool shouldRepaint(_Table old) => true;
}

/// The ruler down the starting edge beside [child].
class Edged extends StatelessWidget {
  const Edged(this.a, {super.key, required this.child});

  final LookSceneArgs a;
  final Widget child;

  @override
  Widget build(BuildContext context) => CustomPaint(
    foregroundPainter: _Edge(
      Cloth.of(a),
      Directionality.of(context) == TextDirection.rtl,
    ),
    child: Padding(
      padding: const EdgeInsetsDirectional.only(start: Cloth.rule),
      child: child,
    ),
  );
}

class _Edge extends CustomPainter {
  const _Edge(this.cloth, this.rtl);

  final Cloth cloth;
  final bool rtl;

  @override
  void paint(Canvas canvas, Size size) =>
      cloth.square(canvas, size, 0, rtl: rtl);

  @override
  bool shouldRepaint(_Edge old) =>
      old.cloth.dark != cloth.dark || old.rtl != rtl;
}

/// Red cloth with a running stitch along its edge: what is pressed.
class SewnButton extends StatelessWidget {
  const SewnButton({
    super.key,
    required this.label,
    required this.face,
    required this.onTap,
  });

  final String label;
  final LookFace face;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    child: Material(
      color: Cloth.red,
      child: InkWell(
        onTap: onTap,
        child: CustomPaint(
          painter: const Stitches(inset: 5, color: Color(0x9EFFFFFF)),
          child: ConstrainedBox(
            constraints: const BoxConstraints(
              minHeight: 54,
              minWidth: double.infinity,
            ),
            child: Center(
              heightFactor: 1,
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 8, 20, 10),
                child: Text(
                  label,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontFamily: face.family,
                    fontFamilyFallback: face.fallback,
                    fontSize: 17,
                    height: 1.3,
                    fontWeight: FontWeight.w700,
                    color: const Color(0xFFFFFFFF),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

class Stitches extends CustomPainter {
  const Stitches({required this.inset, required this.color, this.open = false});

  final double inset;
  final Color color;

  /// Not sewn along the foot.
  final bool open;

  @override
  void paint(Canvas canvas, Size size) {
    final r = (Offset.zero & size).deflate(inset);
    if (r.isEmpty) return;
    final path = Path();
    if (open) {
      path
        ..moveTo(r.left, size.height)
        ..lineTo(r.left, r.top)
        ..lineTo(r.right, r.top)
        ..lineTo(r.right, size.height);
    } else {
      path.addRect(r);
    }
    canvas.drawPath(
      stitched(path, on: 6, off: 4),
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.3
        ..color = color,
    );
  }

  @override
  bool shouldRepaint(Stitches old) =>
      old.color != color || old.inset != inset || old.open != open;
}

/// A word as wide as [width] and no larger than [size], as it is written.
TextPainter tarziWord(
  String text,
  LookFace face, {
  required double width,
  required double size,
  required Color color,
}) {
  TextPainter pen(String t, double s) => TextPainter(
    text: TextSpan(
      text: t,
      style: TextStyle(
        fontFamily: face.family,
        fontFamilyFallback: face.fallback,
        fontSize: s,
        height: 1.24,
        fontWeight: FontWeight.w700,
        color: color,
      ),
    ),
    textDirection: t.contains(RegExp('[\u0600-\u06FF]'))
        ? TextDirection.rtl
        : TextDirection.ltr,
  )..layout();
  var best = text, most = pen(text, 100).width;
  if (most / width > 100 / size * 1.4) {
    for (final m in RegExp(r'\s+').allMatches(text)) {
      final t = '${text.substring(0, m.start)}\n${text.substring(m.end)}';
      final w = pen(t, 100).width;
      if (w < most) {
        most = w;
        best = t;
      }
    }
  }
  return pen(best, math.min(size, width / math.max(1, most) * 100));
}

/// Uneven ink: small bare places in what is under it.
void bareSpots(Canvas canvas, Rect r) {
  final rnd = math.Random(11);
  final p = Paint()..blendMode = BlendMode.dstOut;
  for (var i = 0; i < 90; i++) {
    p.color = Color.fromRGBO(0, 0, 0, .25 + rnd.nextDouble() * .5);
    canvas.drawOval(
      Rect.fromCenter(
        center: Offset(
          r.left + rnd.nextDouble() * r.width,
          r.top + rnd.nextDouble() * r.height,
        ),
        width: .6 + rnd.nextDouble() * 2.6,
        height: .6 + rnd.nextDouble() * 1.6,
      ),
      p,
    );
  }
}

/// A steel ruler standing across the table.
void steel(Canvas canvas, Rect r, Cloth cloth, {required bool rtl}) {
  canvas
    ..drawRect(
      r.shift(const Offset(3, 4)),
      Paint()
        ..color = const Color(0x3D1B1C20)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 4),
    )
    ..drawRect(r, Paint()..color = cloth.white);
  final hair = Paint()
    ..strokeWidth = 1
    ..color = cloth.ink;
  final lines = <Offset>[];
  for (var i = 0; i * 4 < r.height; i++) {
    final y = r.top + i * 4 + .5, w = i % 10 == 0 ? 8.0 : 4.0;
    final x = rtl ? r.right : r.left;
    lines
      ..add(Offset(x, y))
      ..add(Offset(rtl ? x - w : x + w, y));
  }
  canvas
    ..drawPoints(ui.PointMode.lines, lines, hair)
    ..drawLine(r.topLeft, r.bottomLeft, hair)
    ..drawLine(r.topRight, r.bottomRight, hair);
}
