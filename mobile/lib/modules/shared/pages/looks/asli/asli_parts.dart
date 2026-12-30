import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../bayt/bayt_photo.dart';
import '../look_scene.dart';

/// 311 The inks of the look, by day and by night.
class AsliInks {
  const AsliInks._({
    required this.ink,
    required this.onInk,
    required this.muted,
    required this.line,
    required this.sale,
    required this.night,
  });

  factory AsliInks.of(LookSceneArgs a) => a.dark ? _night : _day;

  static const _day = AsliInks._(
    ink: Color(0xFF0F172A),
    onInk: Colors.white,
    muted: Color(0xFF666159),
    line: Color(0xFFE4DFD5),
    sale: Color(0xFF8A1F2E),
    night: 0,
  );
  static const _night = AsliInks._(
    ink: Color(0xFFF4F1EB),
    onInk: Color(0xFF0F172A),
    muted: Color(0xFFB3ABA0),
    line: Color(0xFF353C4B),
    sale: Color(0xFFE99AA4),
    night: .34,
  );

  final Color ink;
  final Color onInk;
  final Color muted;
  final Color line;
  final Color sale;

  /// How far the lights of the studio are down.
  final double night;

  /// The wall, lit from the viewer's upper left.
  Gradient get wall => LinearGradient(
    begin: const Alignment(-1, -.55),
    end: const Alignment(1, .55),
    colors: [
      for (final c in const [
        Color(0xFFC6BAAC),
        Color(0xFFB8AB9B),
        Color(0xFFA99B8A),
      ])
        dim(c),
    ],
    stops: const [0, .52, 1],
  );

  Color dim(Color c) => Color.lerp(c, Colors.black, night)!;
}

const asliGutter = 16.0;

/// A word or a sentence in the look's display face.
Widget asliTitle(
  String text,
  LookSceneArgs a, {
  required double size,
  required Color color,
  int lines = 1,
  double height = 1.3,
}) => Semantics(
  header: true,
  child: Text(
    text,
    maxLines: lines,
    overflow: TextOverflow.ellipsis,
    style: TextStyle(
      fontFamily: a.face.family,
      fontFamilyFallback: a.face.fallback,
      fontSize: size,
      height: height,
      fontWeight: FontWeight.w400,
      color: color,
    ),
  ),
);

/// 311 A photo before the wall: a cut-out whole, with air around it; one
/// with a background fills its place, the wall is in it already. It comes
/// out of the wall when it is there.
class AsliPhoto extends StatelessWidget {
  const AsliPhoto(
    this.url,
    this.inks, {
    super.key,
    this.air = const EdgeInsets.fromLTRB(.09, .10, .09, .09),
    this.at = const Alignment(0, -.2),
    this.round = false,
    this.instead,
    this.pic,
  });

  final String? url;
  final AsliInks inks;

  /// The photo, when the scene holds it already.
  final LookPic? pic;

  /// The room round a cut-out, as shares of the place's width.
  final EdgeInsets air;
  final Alignment at;
  final bool round;

  /// The colour of a piece that is not photographed.
  final Color? instead;

  @override
  Widget build(BuildContext context) =>
      pic != null ? _show(context, pic) : LookPicBuilder(url, _show);

  Widget _show(BuildContext context, LookPic? pic) =>
      TweenAnimationBuilder<double>(
        tween: Tween(end: pic == null ? 0 : 1),
        duration: MediaQuery.disableAnimationsOf(context)
            ? Duration.zero
            : const Duration(milliseconds: 650),
        curve: const Cubic(.22, 1, .36, 1),
        builder: (_, t, _) => RepaintBoundary(
          child: CustomPaint(
            painter: _Before(
              pic,
              inks,
              air,
              at,
              round,
              t,
              (url ?? '').isEmpty ? instead : null,
            ),
            child: const SizedBox.expand(),
          ),
        ),
      );
}

class _Before extends CustomPainter {
  const _Before(
    this.pic,
    this.inks,
    this.air,
    this.at,
    this.round,
    this.t,
    this.instead,
  );

  final LookPic? pic;
  final AsliInks inks;
  final EdgeInsets air;
  final Alignment at;
  final bool round;
  final double t;
  final Color? instead;

  @override
  void paint(Canvas canvas, Size size) {
    final r = Offset.zero & size, w = size.width;
    canvas.clipPath(round ? (Path()..addOval(r)) : (Path()..addRect(r)));
    canvas.drawRect(r, Paint()..shader = inks.wall.createShader(r));
    final p = pic;
    if (p == null) {
      if (instead case final c?) {
        canvas.drawCircle(r.center, w * (round ? .5 : .26), Paint()..color = c);
      }
      return;
    }
    final paint = Paint()
      ..filterQuality = FilterQuality.medium
      ..color = Color.fromRGBO(0, 0, 0, t);
    if (inks.night > 0) {
      paint.colorFilter = ColorFilter.mode(
        Colors.black.withValues(alpha: inks.night * (p.cut ? .35 : 1)),
        BlendMode.srcATop,
      );
    }
    if (p.cut) {
      final room = Rect.fromLTRB(
        w * air.left,
        w * air.top,
        w - w * air.right,
        size.height - w * air.bottom,
      );
      canvas.drawImageRect(p.image, p.all, p.place(room), paint);
    } else {
      asliCover(canvas, p, r, at, paint);
    }
  }

  @override
  bool shouldRepaint(_Before old) =>
      old.pic != pic ||
      old.t != t ||
      old.inks != inks ||
      old.instead != instead;
}

/// Draws a photograph over all of [r], the part of it at [at].
void asliCover(Canvas canvas, LookPic p, Rect r, Alignment at, Paint paint) {
  final fit = applyBoxFit(BoxFit.cover, p.all.size, r.size);
  canvas.drawImageRect(p.image, at.inscribe(fit.source, p.all), r, paint);
}

/// 311 The round picture: a category, a colour, a piece.
class AsliRound extends StatelessWidget {
  const AsliRound({
    super.key,
    required this.url,
    required this.inks,
    required this.size,
    required this.page,
    this.ring,
    this.gap = 5,
    this.wide = 1,
    this.dyes = const [],
    this.instead,
    this.out = false,
  });

  final String? url;
  final AsliInks inks;
  final double size;
  final Color page;

  /// The line around it, after a [gap] of the page.
  final Color? ring;
  final double gap;
  final double wide;

  /// Or a ring of the shop's dyes.
  final List<Color> dyes;
  final Color? instead;
  final bool out;

  @override
  Widget build(BuildContext context) => SizedBox.square(
    dimension: size,
    child: CustomPaint(
      foregroundPainter: _Ring(ring, gap, wide, dyes, out ? inks.ink : null),
      child: AsliPhoto(
        url,
        inks,
        round: true,
        instead: instead,
        at: const Alignment(0, -.56),
        air: const EdgeInsets.all(.14),
      ),
    ),
  );
}

class _Ring extends CustomPainter {
  const _Ring(this.color, this.gap, this.wide, this.dyes, this.out);

  final Color? color;
  final double gap;
  final double wide;
  final List<Color> dyes;
  final Color? out;

  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero), r = size.width / 2;
    if (out case final line?) {
      final k = r * math.sqrt1_2;
      canvas
        ..drawCircle(c, r, Paint()..color = const Color(0x73FFFFFF))
        ..drawLine(
          c + Offset(-k, k),
          c + Offset(k, -k),
          Paint()
            ..color = line
            ..strokeWidth = 1.5,
        );
    }
    if (dyes.length > 1) {
      final paint = Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.6;
      final each = math.pi * 2 / dyes.length;
      for (final (i, dye) in dyes.indexed) {
        canvas.drawArc(
          Rect.fromCircle(center: c, radius: r + gap + 1.6),
          -math.pi / 2 + each * i,
          each + .01,
          false,
          paint..color = dye,
        );
      }
    } else if (color case final color?) {
      canvas.drawCircle(
        c,
        r + gap + wide / 2,
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = wide
          ..color = color,
      );
    }
  }

  @override
  bool shouldRepaint(_Ring old) =>
      old.color != color ||
      old.dyes != dyes ||
      old.out != out ||
      old.wide != wide;
}
