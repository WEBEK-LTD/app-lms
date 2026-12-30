import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';

import '../look_piece.dart';
import 'look_bake.dart';
import 'look_photos.dart';

/// 311 The wardrobe's colours: a morning's by day, a lamp's by night.
class OakTone {
  const OakTone._({
    required this.wall,
    required this.lit,
    required this.ink,
    required this.muted,
    required this.wood,
    required this.oak,
    required this.sill,
    required this.back,
    required this.paper,
    required this.sun,
  });

  static OakTone of({required bool dark}) => dark ? _night : _day;

  static const _day = OakTone._(
    wall: Color(0xFFDCD3C4),
    lit: Color(0xFFF9F1E1),
    ink: Color(0xFF2A2420),
    muted: Color(0xFF66594B),
    wood: Color(0xFFA58B6F),
    oak: Color(0xFFB59775),
    sill: Color(0xFFA3876A),
    back: Color(0xFFD5CAB8),
    paper: Color(0xFFF8F3E8),
    sun: 1,
  );
  static const _night = OakTone._(
    wall: Color(0xFF453A2F),
    lit: Color(0xFF453A2F),
    ink: Color(0xFFF3E9D8),
    muted: Color(0xFFC0B29C),
    wood: Color(0xFF7A6148),
    oak: Color(0xFF8A7053),
    sill: Color(0xFF7A6249),
    back: Color(0xFF6E604E),
    paper: Color(0xFFEFE6D4),
    sun: 0,
  );

  final Color wall, lit, ink, muted, wood, oak, sill, back, paper;
  final double sun;

  /// What is written on paper, day and night.
  static const pen = Color(0xFF2A2420);
  static const pencil = Color(0xFF66594B);
  static const gap = Color(0xFF1B1410);
  static const cream = Color(0xFFF3EAD9);
  static const sale = Color(0xFFA03324);
  static const saleOnWood = Color(0xFFFFB3A0);
  static const felt = Color(0xFF243029);
  static const stitch = Color(0xFFC5B08A);

  static const rod = [
    Color(0xFFE6D8BA),
    Color(0xFFC6AA79),
    Color(0xFFA3834E),
    Color(0xFF6D5532),
    Color(0xFF86693F),
    Color(0xFF483720),
  ];
  static const rodStops = [0.0, .2, .52, .82, .92, 1.0];
}

/// 311 The materials of `look_dolab.frag`, and the small things painted with
/// them: the rail, its hooks, a rolled top, a length of cloth, a hanger.
class Oak {
  static const shader = 'look_dolab';
  static const plaster = 0, standing = 1, lying = 2, fluted = 3;

  /// Lays a material over [r]; without the shader, its plain colour.
  static void lay(
    Canvas canvas,
    ui.FragmentProgram? program,
    Rect r,
    int mode,
    Color color, {
    Color lit = const Color(0xFFFFFFFF),
    double sun = 0,
    double seed = 0,
    Size? view,
  }) {
    if (r.isEmpty) return;
    final paint = Paint()..color = color;
    if (program != null) {
      final v = view ?? r.size;
      paint.shader = program.fragmentShader()
        ..setFloat(0, r.width)
        ..setFloat(1, r.height)
        ..setFloat(2, mode.toDouble())
        ..setFloat(3, color.r)
        ..setFloat(4, color.g)
        ..setFloat(5, color.b)
        ..setFloat(6, lit.r)
        ..setFloat(7, lit.g)
        ..setFloat(8, lit.b)
        ..setFloat(9, sun)
        ..setFloat(10, seed)
        ..setFloat(11, v.width)
        ..setFloat(12, v.height);
    } else if (mode == standing) {
      paint.color = Color.lerp(color, OakTone.gap, .45)!;
    }
    canvas
      ..save()
      ..translate(r.left, r.top)
      ..drawRect(Offset.zero & r.size, paint)
      ..restore();
  }

  /// The brass rail over the whole width, its middle at [y].
  static void rail(
    Canvas canvas,
    double left,
    double right,
    double y, {
    double thick = 12,
  }) {
    final r = Rect.fromLTRB(left, y - thick / 2, right, y + thick / 2);
    canvas
      ..drawRect(
        r.shift(Offset(0, thick * 1.9)),
        Paint()
          ..color = const Color(0x520A0500)
          ..maskFilter = MaskFilter.blur(BlurStyle.normal, thick * .6),
      )
      ..drawRect(
        r.shift(Offset(0, thick * .3)),
        Paint()
          ..color = const Color(0x590A0500)
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 2),
      )
      ..drawRect(
        r,
        Paint()
          ..shader = ui.Gradient.linear(
            r.topLeft,
            r.bottomLeft,
            OakTone.rod,
            OakTone.rodStops,
          ),
      );
  }

  static void hook(
    Canvas canvas,
    double x,
    double top,
    double bottom, {
    double wide = 4,
  }) {
    final r = Rect.fromLTRB(x - wide / 2, top, x + wide / 2, bottom);
    canvas.drawRRect(
      RRect.fromRectAndCorners(
        r,
        topLeft: Radius.circular(wide * .75),
        topRight: Radius.circular(wide * .75),
      ),
      Paint()
        ..shader = ui.Gradient.linear(
          r.topLeft,
          r.topRight,
          OakTone.rod,
          OakTone.rodStops,
        ),
    );
  }

  /// A dark gap between two boards.
  static void gap(Canvas canvas, Rect r) =>
      canvas.drawRect(r, Paint()..color = OakTone.gap);

  /// Light or shade over a rectangle, straight across it.
  static void shade(
    Canvas canvas,
    Rect r,
    Offset from,
    Offset to,
    List<Color> colors, [
    List<double>? stops,
  ]) => canvas.drawRect(
    r,
    Paint()..shader = ui.Gradient.linear(from, to, colors, stops),
  );

  static ui.Image? _roll, _sheet;

  /// A rolled top in its slot, grey: the dye colours it.
  static ui.Image roll(ui.FragmentProgram program) => _roll ??= bakeImage(
    const Size(132, 208),
    1,
    program,
    (canvas, size, p) =>
        lay(canvas, p, Offset.zero & size, 4, const Color(0xFFFFFFFF)),
  );

  static ui.Image _cloth(ui.FragmentProgram program) => _sheet ??= bakeImage(
    const Size(480, 600),
    1,
    program,
    (canvas, size, p) =>
        lay(canvas, p, Offset.zero & size, 5, const Color(0xFFFFFFFF)),
  );

  /// A length of cloth in [dye], for a piece without a photo.
  static ScenePhoto sheet(ui.FragmentProgram? program, Color dye) =>
      ScenePhoto.drawn(
        bakeImage(const Size(480, 600), 1, program, (canvas, size, p) {
          if (p == null) {
            canvas.drawRRect(
              RRect.fromRectAndRadius(
                const Rect.fromLTWH(6, 24, 468, 566),
                const Radius.circular(8),
              ),
              Paint()..color = dye,
            );
            return;
          }
          canvas.drawImage(_cloth(p), Offset.zero, tint(dye));
        }),
        mean: dye,
      );

  /// Grey cloth in a colour; a near-black keeps a little of its folds.
  static Paint tint(Color dye) => Paint()
    ..filterQuality = FilterQuality.medium
    ..colorFilter = ColorFilter.matrix(
      [
        dye.r * .93, 0, 0, 0, 16, //
        0, dye.g * .93, 0, 0, 16,
        0, 0, dye.b * .93, 0, 16,
        0, 0, 0, 1, 0,
      ].map((v) => v.toDouble()).toList(),
    );

  /// The bare wooden hanger, its hook over the rail at the origin.
  static void hanger(Canvas canvas, double width) {
    final s = width / 560;
    canvas
      ..save()
      ..scale(s)
      ..translate(-280, -24);
    final wood = Path()
      ..moveTo(280, 128)
      ..cubicTo(300, 126, 318, 138, 342, 150)
      ..lineTo(536, 246)
      ..cubicTo(566, 262, 556, 292, 524, 288)
      ..cubicTo(496, 286, 470, 270, 440, 254)
      ..cubicTo(390, 230, 340, 222, 280, 222)
      ..cubicTo(220, 222, 170, 230, 120, 254)
      ..cubicTo(90, 270, 64, 286, 36, 288)
      ..cubicTo(4, 292, -6, 262, 24, 246)
      ..lineTo(218, 150)
      ..cubicTo(242, 138, 260, 126, 280, 128)
      ..close();
    final wire = Path()
      ..moveTo(280, 132)
      ..lineTo(280, 104)
      ..cubicTo(280, 84, 316, 78, 316, 44)
      ..cubicTo(316, 20, 298, 6, 280, 6)
      ..cubicTo(262, 6, 246, 20, 246, 40);
    Paint line(Color c, double w) => Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = w
      ..strokeCap = StrokeCap.round
      ..color = c;
    canvas
      ..drawPath(wire, line(const Color(0xFF6D5532), 10))
      ..drawPath(
        wire.shift(const Offset(-1.5, -1)),
        line(const Color(0xFFC6AA79), 5),
      )
      ..drawPath(
        wire.shift(const Offset(-2.5, -1.5)),
        line(const Color(0xFFEBDDBE), 1.6),
      )
      ..drawPath(
        wood,
        Paint()
          ..shader = ui.Gradient.linear(
            const Offset(0, 128),
            const Offset(0, 290),
            const [Color(0xFFD0A067), Color(0xFFB07F48), Color(0xFF6E4A26)],
            const [0, .5, 1],
          ),
      )
      ..save()
      ..clipPath(wood);
    // The grain follows both arms; the upper edge catches the light.
    for (var i = 0; i < 9; i++) {
      final d = 14.0 + i * 14;
      canvas.drawPath(
        Path()
          ..moveTo(0, 262 + d)
          ..quadraticBezierTo(
            200,
            150 + d + 6 * math.sin(i * 2.1),
            280,
            128 + d,
          )
          ..quadraticBezierTo(
            360,
            150 + d + 6 * math.cos(i * 1.7),
            560,
            262 + d,
          ),
        line(const Color(0x2E4A2A0C), 2.2),
      );
    }
    canvas
      ..drawPath(wood, line(const Color(0x66482A10), 7))
      ..drawPath(
        wood.shift(const Offset(2, 7)),
        line(const Color(0x59F2CF9C), 5),
      )
      ..restore()
      ..restore();
  }
}

/// 311 One garment on its hook as cloth: it turns, swings, and its hem comes
/// later than its neck.
void drawHung(
  Canvas canvas,
  ScenePhoto photo, {
  required Offset hook,
  required Size box,
  double neck = 12,
  double scale = 1,
  double swing = 0,
  double hem = 0,
  double turn = 0,
  double hemTurn = 0,
  double light = 1,
  double shadow = 1,
  Offset fall = const Offset(20, 22),
  double wave = 0,
  double hookWide = 4,
  bool bar = true,
}) {
  final size = hungSize(photo, box);
  final w = size.width, h = size.height;
  final eye = box.height * .4;
  Offset at(double u, double v) {
    final lx = (u - .5) * w * scale, ly = (neck + v * h) * scale;
    final a = swing + hem * v * v * (photo.cut ? 1 : .3),
        y = ui.lerpDouble(turn, hemTurn, v)!;
    final sx = lx * math.cos(y) + wave * math.sin(v * 5 + u * 4) * v * 3;
    final d = 1500 / (1500 + lx * math.sin(y));
    final x = sx * math.cos(a) + ly * math.sin(a);
    final yy = ly * math.cos(a) - sx * math.sin(a);
    return hook + Offset(x * d, (yy - eye) * d + eye);
  }

  void cloth(
    ui.Shader paint,
    Size picture,
    Rect part,
    Color color,
    Offset by, {
    double out = 0,
  }) {
    const nx = 6, ny = 9;
    final pos = <Offset>[], tex = <Offset>[], colors = <Color>[];
    for (var j = 0; j <= ny; j++) {
      for (var i = 0; i <= nx; i++) {
        // [out] reaches past the piece, where its shadow fades.
        final u = i / nx, v = j / ny;
        final pu = -out + u * (1 + 2 * out), pv = -out + v * (1 + 2 * out);
        pos.add(at(pu, pv) + by);
        tex.add(
          Offset(
            (part.left + part.width * u) * picture.width,
            (part.top + part.height * v) * picture.height,
          ),
        );
        colors.add(color);
      }
    }
    final index = <int>[];
    for (var j = 0; j < ny; j++) {
      for (var i = 0; i < nx; i++) {
        final k = j * (nx + 1) + i;
        index.addAll([k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1]);
      }
    }
    final mesh = ui.Vertices(
      VertexMode.triangles,
      pos,
      textureCoordinates: tex,
      colors: colors,
      indices: index,
    );
    canvas.drawVertices(
      mesh,
      BlendMode.modulate,
      Paint()
        ..shader = paint
        ..filterQuality = FilterQuality.medium,
    );
    mesh.dispose();
  }

  if (shadow > 0) {
    // The shade has room round the picture; take the piece's part of it,
    // and a little of that room.
    const p = ScenePhoto.pad, all = 1 + 2 * p, out = .13;
    final ink = photo.ink;
    final part = Rect.fromLTRB(
      (ink.left - out * ink.width + p) / all,
      (ink.top - out * ink.height + p) / all,
      (ink.right + out * ink.width + p) / all,
      (ink.bottom + out * ink.height + p) / all,
    );
    cloth(
      photo.shadow,
      Size(photo.shade.width.toDouble(), photo.shade.height.toDouble()),
      part,
      Color.fromRGBO(255, 255, 255, .46 * shadow),
      fall,
      out: out,
    );
  }
  Oak.hook(
    canvas,
    hook.dx,
    hook.dy - 9,
    hook.dy + (neck + 34) * scale,
    wide: hookWide,
  );
  final l = (255 * light).round().clamp(0, 255);
  cloth(
    photo.paint,
    Size(photo.image.width.toDouble(), photo.image.height.toDouble()),
    photo.ink,
    Color.fromARGB(255, l, l, l),
    Offset.zero,
  );
}

/// How large a piece hangs in [box]: tall ones by their height, wide ones by
/// their width; a print is smaller.
Size hungSize(ScenePhoto photo, Size box) {
  final r = photo.inkRatio;
  final share = photo.cut ? 1.0 : .84;
  final h = math.min(box.height, box.width / r) * share;
  return Size(h * r, h);
}

/// 311 The dyes as rolled tops in a slot, the chosen one pulled up.
class RollsPainter extends CustomPainter {
  RollsPainter({
    required this.program,
    required this.dyes,
    required this.up,
    required this.rtl,
    required this.pitch,
    required this.low,
    required this.high,
    super.repaint,
  });

  final ui.FragmentProgram? program;
  final List<LookDye> dyes;

  /// How far each one is pulled up, 0 to 1.
  final double Function(int i) up;
  final bool rtl;
  final double pitch;
  final double low;
  final double high;

  static double left(
    int i,
    int n,
    double width,
    double pitch, {
    required bool rtl,
  }) {
    final x = (width - n * pitch) / 2 + i * pitch;
    return rtl ? width - x - pitch : x;
  }

  @override
  void paint(Canvas canvas, Size size) {
    for (final (i, d) in dyes.indexed) {
      final tall = low + (high - low) * up(i);
      final r = Rect.fromLTWH(
        left(i, dyes.length, size.width, pitch, rtl: rtl) + pitch * .07,
        size.height - tall,
        pitch * .86,
        tall,
      );
      final p = program;
      if (p == null) {
        canvas.drawRRect(
          RRect.fromRectAndCorners(
            r,
            topLeft: Radius.circular(pitch * .24),
            topRight: Radius.circular(pitch * .24),
          ),
          Paint()..color = d.color,
        );
        continue;
      }
      final roll = Oak.roll(p);
      canvas.drawImageRect(
        roll,
        Rect.fromLTWH(0, 0, 132, math.min(208, 132 * r.height / r.width)),
        r,
        Oak.tint(d.color)..color = Color.fromRGBO(0, 0, 0, d.inStock ? 1 : .55),
      );
    }
  }

  @override
  bool shouldRepaint(RollsPainter old) =>
      old.program != program ||
      old.dyes != dyes ||
      old.pitch != pitch ||
      old.rtl != rtl;
}
