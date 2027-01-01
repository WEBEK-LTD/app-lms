import 'dart:async';
import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import '../dye_bath.dart';
import '../look_face.dart';

/// 311 What the look Malaab is painted with.
abstract final class Pitch {
  static const night = Color(0xFF060B0C);
  static const board = Color(0xFF0C1415);
  static const ink = Color(0xFFF4F1E4);
  static const muted = Color(0xFFA3AEA6);
  static const cream = Color(0xFFEFE6D2);
  static const optic = Color(0xFFD9FF3F);
  static const onOptic = Color(0xFF0B1206);
  static const lamp = Color(0xFFFFB45C);
  static const sale = Color(0xFFFF6B4F);
  static const card = Color(0xFFEEEAE0);
  static const cardInk = Color(0xFF15231D);

  /// The scoreboard's own face, for sizes, prices and what is in lamps;
  /// until the app has it, the look's text face.
  static const digits = 'Handjet';

  static TextStyle led(
    LookFace text, {
    required double size,
    Color color = ink,
    bool glow = false,
    FontWeight weight = FontWeight.w500,
    TextDecoration? decoration,
  }) => TextStyle(
    fontFamily: digits,
    fontFamilyFallback: [text.family, ...text.fallback],
    fontSize: size,
    height: 1.15,
    fontWeight: weight,
    color: color,
    decoration: decoration,
    decorationColor: color,
    shadows: glow
        ? const [
            Shadow(color: Color(0x8CFFBE6E), blurRadius: 4),
            Shadow(color: Color(0x42FF9632), blurRadius: 20),
          ]
        : null,
  );

  static ui.Image? _noise;
  static Future<ui.Image>? _making;

  /// The noise that turf, haze and wear are made of, once for the app.
  static Future<ui.Image> noise() async =>
      _noise ??= await (_making ??= _make());

  static Future<ui.Image> _make() {
    const n = 256;
    final d = Uint8List(n * n * 4);
    var s = 7;
    double rnd() => (s = (s * 16807) % 2147483647) / 2147483647;
    Float32List octave(int k) {
      final a = Float32List.fromList([for (var i = 0; i < k * k; i++) rnd()]);
      final out = Float32List(n * n);
      for (var y = 0; y < n; y++) {
        final fy = y * k / n, j = fy.floor();
        var v = fy - j;
        v *= v * (3 - 2 * v);
        final r0 = j % k * k, r1 = (j + 1) % k * k;
        for (var x = 0; x < n; x++) {
          final fx = x * k / n, i = fx.floor();
          var u = fx - i;
          u *= u * (3 - 2 * u);
          final i1 = (i + 1) % k;
          out[y * n + x] =
              (a[r0 + i] * (1 - u) + a[r0 + i1] * u) * (1 - v) +
              (a[r1 + i] * (1 - u) + a[r1 + i1] * u) * v;
        }
      }
      return out;
    }

    final l = [
      for (final k in const [4, 8, 16, 32, 64, 128]) octave(k),
    ];
    for (var i = 0; i < n * n; i++) {
      d[i * 4] =
          (255 * (l[0][i] * .5 + l[1][i] * .28 + l[2][i] * .14 + l[3][i] * .08))
              .toInt();
      d[i * 4 + 1] = (255 * (l[2][i] * .4 + l[3][i] * .35 + l[4][i] * .25))
          .toInt();
      d[i * 4 + 2] = (255 * (l[4][i] * .45 + l[5][i] * .55)).toInt();
      d[i * 4 + 3] = 255;
    }
    final done = Completer<ui.Image>();
    ui.decodeImageFromPixels(d, n, n, ui.PixelFormat.rgba8888, done.complete);
    return done.future;
  }
}

/// 311 A stretch of turf seen from above, with [paint] on it in white: the
/// page tops of the look and the product's own ground.
class TurfTop extends StatefulWidget {
  const TurfTop({
    super.key,
    required this.height,
    required this.page,
    required this.paint,
    required this.token,
    this.fade = 70,
    this.lamp = const Offset(.26, .62),
    this.lamp2 = const Offset(.84, .2),
    this.child,
  });

  final double height;
  final Color page;

  /// Draws what is on the grass, in any one colour.
  final void Function(Canvas canvas, Size size) paint;

  /// What the paint depends on: another one paints again.
  final Object token;
  final double fade;
  final Offset lamp;
  final Offset lamp2;
  final Widget? child;

  @override
  State<TurfTop> createState() => _TurfTopState();
}

class _TurfTopState extends State<TurfTop> with SingleTickerProviderStateMixin {
  late final _light = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1100),
  );
  ui.FragmentProgram? _program;
  ui.Image? _noise, _paint;
  Size _for = Size.zero;

  @override
  void initState() {
    super.initState();
    unawaited(_load());
  }

  Future<void> _load() async {
    try {
      final program = await LookShaders.of('look_malaab');
      final noise = await Pitch.noise();
      if (!mounted) return;
      setState(() {
        _program = program;
        _noise = noise;
      });
      if (MediaQuery.disableAnimationsOf(context)) {
        _light.value = 1;
      } else {
        unawaited(_light.forward());
      }
    } catch (_) {
      // A phone that can't draw it keeps the still turf.
    }
  }

  @override
  void didUpdateWidget(TurfTop old) {
    super.didUpdateWidget(old);
    if (old.token != widget.token) _for = Size.zero;
  }

  @override
  void dispose() {
    _light.dispose();
    _paint?.dispose();
    super.dispose();
  }

  ui.Image _painted(Size size) {
    final ratio = math.min(2.0, MediaQuery.devicePixelRatioOf(context));
    if (_for != size || _paint == null) {
      _for = size;
      _paint?.dispose();
      final recorder = ui.PictureRecorder();
      widget.paint(Canvas(recorder)..scale(ratio), size);
      _paint = recorder.endRecording().toImageSync(
        (size.width * ratio).ceil(),
        (size.height * ratio).ceil(),
      );
    }
    return _paint!;
  }

  @override
  Widget build(BuildContext context) => SizedBox(
    height: widget.height,
    child: LayoutBuilder(
      builder: (context, box) {
        final size = Size(box.maxWidth, widget.height);
        return Stack(
          fit: StackFit.expand,
          children: [
            RepaintBoundary(
              child: CustomPaint(
                painter: _TurfPainter(
                  light: _light,
                  program: _program,
                  noise: _noise,
                  paper: _painted(size),
                  page: widget.page,
                  fade: widget.fade,
                  lamp: widget.lamp,
                  lamp2: widget.lamp2,
                  ratio: MediaQuery.devicePixelRatioOf(context),
                ),
              ),
            ),
            ?widget.child,
          ],
        );
      },
    ),
  );
}

/// Floodlights that catch: out, a flicker, out, then on.
double flicker(double t) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < .12) return .5;
  if (t < .26) return .08;
  if (t < .42) return .72;
  if (t < .50) return .22;
  return .6 + .4 * Curves.easeOut.transform((t - .5) / .5);
}

class _TurfPainter extends CustomPainter {
  _TurfPainter({
    required this.light,
    required this.program,
    required this.noise,
    required this.paper,
    required this.page,
    required this.fade,
    required this.lamp,
    required this.lamp2,
    required this.ratio,
  }) : super(repaint: light);

  final Animation<double> light;
  final ui.FragmentProgram? program;
  final ui.Image? noise;
  final ui.Image paper;
  final Color page;
  final double fade;
  final Offset lamp;
  final Offset lamp2;
  final double ratio;

  @override
  void paint(Canvas canvas, Size size) {
    final all = Offset.zero & size;
    final program = this.program, noise = this.noise;
    if (program == null || noise == null) {
      canvas
        ..drawRect(all, Paint()..color = const Color(0xFF16241A))
        ..drawImageRect(
          paper,
          Offset.zero & Size(paper.width.toDouble(), paper.height.toDouble()),
          all,
          Paint()
            ..colorFilter = const ColorFilter.mode(
              Color(0xCCD8D6C6),
              BlendMode.srcIn,
            ),
        )
        ..drawRect(
          all,
          Paint()
            ..shader = ui.Gradient.linear(
              Offset(0, size.height - fade),
              Offset(0, size.height),
              [page.withValues(alpha: 0), page],
            ),
        );
      return;
    }
    final a = flicker(light.value * 1.25),
        b = flicker(light.value * 1.25 - .25);
    final shader = program.fragmentShader();
    var i = 0;
    for (final v in [
      size.width, size.height, //
      0.0, 1.0, .16 + .5 * a + .34 * b, ratio,
      0.0, 0.0, 1.0, 11 / 390,
      0.0, 0.0, 0.0, 0.0,
      1.0, 1.0, 1.0, 1.0,
      0.0, 0.0, 0.0, 1.0,
      0.0, 0.0, size.height - fade, size.height,
      page.r, page.g, page.b,
      lamp.dx, lamp.dy, 260.0, a,
      lamp2.dx, lamp2.dy, 230.0, b,
      for (var k = 0; k < 8 + 12 + 6; k++) 0.0,
    ]) {
      shader.setFloat(i++, v);
    }
    shader
      ..setImageSampler(0, noise, filterQuality: FilterQuality.low)
      ..setImageSampler(1, paper, filterQuality: FilterQuality.low)
      ..setImageSampler(2, noise, filterQuality: FilterQuality.low);
    canvas.drawRect(all, Paint()..shader = shader);
  }

  @override
  bool shouldRepaint(_TurfPainter old) =>
      old.program != program ||
      old.noise != noise ||
      old.paper != paper ||
      old.page != page;
}

/// A leaning plate: the one thing to press.
class SlantButton extends StatelessWidget {
  const SlantButton({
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
      color: Pitch.optic,
      shape: const _Slant(),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: ConstrainedBox(
          constraints: const BoxConstraints(
            minHeight: 54,
            minWidth: double.infinity,
          ),
          child: Center(
            heightFactor: 1,
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 26, vertical: 8),
              child: Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontFamily: face.family,
                  fontFamilyFallback: face.fallback,
                  fontSize: 16.5,
                  height: 1.3,
                  fontWeight: FontWeight.w700,
                  color: Pitch.onOptic,
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

class _Slant extends ShapeBorder {
  const _Slant();
  @override
  EdgeInsetsGeometry get dimensions => EdgeInsets.zero;
  @override
  Path getInnerPath(Rect rect, {TextDirection? textDirection}) =>
      getOuterPath(rect);
  @override
  Path getOuterPath(Rect rect, {TextDirection? textDirection}) =>
      Path()..addPolygon([
        Offset(rect.left + 8, rect.top),
        rect.topRight,
        Offset(rect.right - 8, rect.bottom),
        rect.bottomLeft,
      ], true);
  @override
  void paint(Canvas canvas, Rect rect, {TextDirection? textDirection}) {}
  @override
  ShapeBorder scale(double t) => this;
}

/// The board's face: small dark lamps behind a grid.
class LampDots extends CustomPainter {
  const LampDots();

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawRect(
      Offset.zero & size,
      Paint()
        ..shader = ui.Gradient.linear(
          Offset.zero,
          Offset(0, size.height),
          const [Color(0xFF0C1415), Color(0xFF070D0E)],
        ),
    );
    final dots = <double>[
      for (var y = 2.0; y < size.height; y += 4)
        for (var x = 2.0; x < size.width; x += 4) ...[x, y],
    ];
    canvas
      ..drawRawPoints(
        ui.PointMode.points,
        Float32List.fromList(dots),
        Paint()
          ..strokeWidth = 1.5
          ..strokeCap = StrokeCap.round
          ..color = const Color(0x16FFD6A0),
      )
      ..drawRect(
        Rect.fromLTWH(0, 0, size.width, 1),
        Paint()..color = const Color(0x57FFE2B8),
      );
  }

  @override
  bool shouldRepaint(LampDots old) => false;
}
