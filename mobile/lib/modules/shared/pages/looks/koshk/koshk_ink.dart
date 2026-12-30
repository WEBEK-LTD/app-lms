import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';

import '../dolab/look_bake.dart';
import '../dolab/look_photos.dart';
import '../look_face.dart';

/// 311 The kiosk's three inks, its paper and its black.
class Riso {
  static const red = Color(0xFFFF4326);
  static const blue = Color(0xFF2A3CFF);
  static const yolk = Color(0xFFFFC400);
  static const paper = Color(0xFFFFFAF0);
  static const black = Color(0xFF14110F);

  static const shader = 'look_koshk';

  /// The still shadow of a sticker.
  static const lift = [
    BoxShadow(color: Color(0x3814110F), blurRadius: 1, offset: Offset(1, 1)),
    BoxShadow(
      color: Color(0x6114110F),
      blurRadius: 9,
      spreadRadius: -2,
      offset: Offset(3, 6),
    ),
  ];

  /// Every line of the poster face stands in a box as high as itself.
  static TextStyle poster(
    LookFace face,
    double size,
    Color color, {
    double height = 1,
  }) => TextStyle(
    fontFamily: face.family,
    fontFamilyFallback: face.fallback,
    fontSize: size,
    height: height,
    leadingDistribution: TextLeadingDistribution.even,
    color: color,
  );

  static List<double> _lab(Color c) {
    double lin(double v) =>
        v <= .04045 ? v / 12.92 : math.pow((v + .055) / 1.055, 2.4).toDouble();
    final r = lin(c.r), g = lin(c.g), b = lin(c.b);
    double f(double t) =>
        t > .008856 ? math.pow(t, 1 / 3).toDouble() : 7.787 * t + 16 / 116;
    final x = f((.4124 * r + .3576 * g + .1805 * b) / .9505);
    final y = f(.2126 * r + .7152 * g + .0722 * b);
    final z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089);
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }

  static double _far(Color p, Color q) {
    final x = _lab(p), y = _lab(q);
    num sq(double v) => v * v;
    return math.sqrt(
      sq(.85 * (x[0] - y[0])) + .7 * sq(x[1] - y[1]) + .7 * sq(x[2] - y[2]),
    );
  }
}

/// 311 Which inks a piece is printed with: the ground it stands out from,
/// the ink over it, the ink of the words on its cellophane, of its button
/// and of its text. The same dye always gets the same poster.
class Plates {
  const Plates._(
    this.ground,
    this.second,
    this.words,
    this.press,
    this.pressed,
    this.on,
  );

  factory Plates.of(Color dye) {
    final lab = Riso._lab(dye), l = lab[0], a = lab[1], b = lab[2];
    final ground = switch (null) {
      _ when l > 82 => Riso.red, // White, cream.
      _ when l > 46 => a > 4 || b > 4 ? Riso.blue : Riso.red, // Sand, camel.
      _ when math.sqrt(a * a + b * b) < 6 => Riso.red, // Black, charcoal.
      _ when b > -8 && a > 5 => Riso.paper, // Burgundy, espresso.
      _ => Riso.yolk, // Navy, forest, petrol.
    };
    final liked = switch (ground) {
      Riso.red => {Riso.blue: 0.0, Riso.paper: 0.0},
      Riso.blue => {Riso.paper: 4.0, Riso.yolk: 0.0},
      Riso.yolk => {Riso.blue: 0.0},
      _ => {Riso.red: 0.0, Riso.blue: 0.0},
    };
    var words = Riso.blue, most = -1.0;
    for (final MapEntry(:key, :value) in liked.entries) {
      final score =
          math.min(60, math.min(Riso._far(dye, key), Riso._far(ground, key))) +
          .5 * (l - Riso._lab(key)[0]).abs() +
          value;
      if (score > most) {
        most = score;
        words = key;
      }
    }
    final blue = ground == Riso.blue;
    return Plates._(
      ground,
      switch (ground) {
        Riso.red => Riso.blue,
        Riso.blue || Riso.yolk => Riso.red,
        _ => Riso.yolk,
      },
      words,
      blue ? Riso.yolk : Riso.black,
      blue ? Riso.black : Riso.paper,
      blue ? Riso.paper : Riso.black,
    );
  }

  final Color ground, second, words, press, pressed, on;

  /// A sticker that stands out from the ground.
  Color get sticker => ground == Riso.yolk ? Riso.paper : Riso.yolk;
}

/// The program's numbers in the order `look_koshk.frag` names them.
ui.FragmentShader koshkShader(
  ui.FragmentProgram program, {
  required double mode,
  required Size size,
  Rect? sheet,
  Offset mid = Offset.zero,
  double r = 0,
  double seed = 1,
  double scale = 1,
  Offset dir = const Offset(1, 0),
  Offset light = Offset.zero,
  Offset move = Offset.zero,
  Offset press = Offset.zero,
  double pressed = 0,
  double fold = 0,
  double torn = 0,
  double curl = 1,
  double pull = 0,
  double band = 16,
  double flutter = 0,
  double time = 0,
  double fade = 1,
  Color ink = Riso.paper,
  Color over = Riso.paper,
  ui.Image? folds,
  ui.Image? sticker,
  ui.Image? print,
}) {
  final s = sheet ?? (Offset.zero & size), shader = program.fragmentShader();
  for (final (i, v) in [
    mode, size.width, size.height, s.left, s.top, s.width, s.height, //
    mid.dx, mid.dy, r, seed, scale, dir.dx, dir.dy, light.dx, light.dy,
    move.dx, move.dy, press.dx, press.dy, pressed, fold, torn, curl, pull,
    band, flutter, time, fade, print == null ? 0.0 : 1.0, ink.r, ink.g, ink.b,
    over.r, over.g, over.b,
  ].indexed) {
    shader.setFloat(i, v);
  }
  return shader
    ..setImageSampler(0, folds ?? _blank, filterQuality: FilterQuality.low)
    ..setImageSampler(1, sticker ?? _blank, filterQuality: FilterQuality.low)
    ..setImageSampler(2, print ?? _blank, filterQuality: FilterQuality.low);
}

final ui.Image _blank = bakeImage(const Size(1, 1), 1, null, (_, _, _) {});

/// A solid of ink over [r], with a disc of [over] printed on it.
void layInk(
  Canvas canvas,
  ui.FragmentProgram? program,
  Rect r,
  Color color, {
  Offset disc = Offset.zero,
  double radius = 0,
  Color over = Riso.paper,
}) {
  canvas
    ..save()
    ..translate(r.left, r.top)
    ..clipRect(Offset.zero & r.size);
  final paint = Paint()..color = color;
  if (program != null) {
    paint.shader = koshkShader(
      program,
      mode: 2,
      size: r.size,
      mid: disc,
      r: radius,
      ink: color,
      over: over,
    );
  }
  canvas.drawRect(Offset.zero & r.size, paint);
  if (program == null && radius > 0) {
    canvas.drawCircle(
      disc,
      radius,
      Paint()
        ..color = over
        ..blendMode = BlendMode.multiply,
    );
  }
  canvas.restore();
}

/// How large the folds of a sheet of [size] are.
double filmScale(Size size) =>
    (math.sqrt(size.width * size.height) / 640).clamp(.5, 1.9);

/// Folds a new sheet: which way it faces at every point.
ui.Image foldSheet(
  ui.FragmentProgram program,
  Size size, {
  required double seed,
  Offset mid = Offset.zero,
  double r = 0,
}) => bakeImage(
  size,
  math.min(1.5, 1200 / math.max(size.width, size.height)),
  program,
  (canvas, s, p) => canvas.drawRect(
    Offset.zero & s,
    Paint()
      ..shader = koshkShader(
        p!,
        mode: 0,
        size: s,
        mid: mid,
        r: r,
        seed: seed,
        scale: filmScale(s),
      ),
  ),
);

/// Two stills of cellophane, shared by every packet on the shelf.
final _stills = <int, ui.Image>{};
ui.Image stillFilm(ui.FragmentProgram program, int which) =>
    _stills[which % 3] ??= () {
      const size = Size(300, 375);
      final seed = 3.0 + (which % 3) * 7.3;
      final folds = foldSheet(program, size, seed: seed);
      final image = bakeImage(
        size,
        1.7,
        program,
        (canvas, s, p) => canvas.drawRect(
          Offset.zero & s,
          Paint()
            ..shader = koshkShader(
              p!,
              mode: 1,
              size: s,
              seed: seed,
              scale: filmScale(s),
              band: 9,
              folds: folds,
            ),
        ),
      );
      folds.dispose();
      return image;
    }();

final ui.Image _dots = bakeImage(const Size(7, 7), 4, null, (canvas, size, _) {
  final paint = Paint()..color = const Color(0xFF000000);
  for (final o in const [
    Offset(3.5, 3.5),
    Offset.zero,
    Offset(7, 0),
    Offset(0, 7),
    Offset(7, 7),
  ]) {
    canvas.drawCircle(o, 1.98, paint);
  }
});

/// 311 A piece on paper: its shadow is a second plate, a flat screen of
/// dots; a photo with its own background is a print stuck on a little askew.
class PlatePainter extends CustomPainter {
  PlatePainter(this.photo, this.second, {this.fill = false});

  final ScenePhoto? photo;
  final Color second;

  /// A cut-out piece fills the box's height; otherwise it only fits.
  final bool fill;

  static Rect place(ScenePhoto photo, Size size) {
    final r = photo.inkRatio;
    final share = photo.cut ? 1.0 : .9;
    final h = math.min(size.height, size.width / r) * share;
    return Rect.fromCenter(
      center: size.center(Offset.zero),
      width: h * r,
      height: h,
    );
  }

  @override
  void paint(Canvas canvas, Size size) {
    final p = photo;
    if (p == null || size.isEmpty) return;
    final to = place(p, size);
    final w = p.image.width.toDouble(), h = p.image.height.toDouble();
    final from = Rect.fromLTRB(
      p.ink.left * w,
      p.ink.top * h,
      p.ink.right * w,
      p.ink.bottom * h,
    );
    final good = Paint()..filterQuality = FilterQuality.medium;
    if (!p.cut) {
      canvas
        ..save()
        ..translate(size.width / 2, size.height / 2)
        ..rotate(-2.4 * math.pi / 180)
        ..translate(-size.width / 2, -size.height / 2)
        ..drawRect(
          to.shift(const Offset(5, 9)),
          Paint()
            ..color = const Color(0x5714110F)
            ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 7),
        )
        ..drawImageRect(p.image, from, to, good)
        ..restore();
      return;
    }
    final by = Offset(to.width * .058, to.height * .042);
    final shade = to.shift(by);
    canvas
      ..saveLayer(shade.inflate(2), Paint()..blendMode = BlendMode.multiply)
      ..drawRect(
        shade,
        Paint()
          ..shader = ui.ImageShader(
            _dots,
            TileMode.repeated,
            TileMode.repeated,
            _quarter,
            filterQuality: FilterQuality.medium,
          )
          ..colorFilter = ColorFilter.mode(second, BlendMode.srcIn),
      )
      ..drawImageRect(
        p.image,
        from,
        shade,
        Paint()
          ..blendMode = BlendMode.dstIn
          ..filterQuality = FilterQuality.medium,
      )
      ..restore()
      ..drawImageRect(p.image, from, to, good);
  }

  static final Float64List _quarter = Matrix4.diagonal3Values(
    .25,
    .25,
    1,
  ).storage;

  @override
  bool shouldRepaint(PlatePainter old) =>
      old.photo != photo || old.second != second;
}

/// 311 A piece without a photo: folded cloth in its dye, as a packet holds it.
mixin FoldedCloth<T extends StatefulWidget> on ScenePhotos<T> {
  final _cloths = <Color, ScenePhoto>{};

  /// The photo, or its cloth; nothing while the photo may still come.
  ScenePhoto? shown(String? url, Color dye) => coming(url)
      ? null
      : photoOf(url) ??
            (_cloths[dye] ??= ScenePhoto.drawn(_fold(dye), mean: dye));

  static ui.Image _fold(Color dye) => bakeImage(const Size(400, 460), 1, null, (
    canvas,
    size,
    _,
  ) {
    final body = RRect.fromLTRBR(22, 20, 378, 440, const Radius.circular(26));
    canvas
      ..drawRRect(body, Paint()..color = dye)
      ..save()
      ..clipRRect(body);
    void soft(Rect r, Offset a, Offset b, List<Color> c) =>
        canvas.drawRect(r, Paint()..shader = ui.Gradient.linear(a, b, c));
    const clear = Color(0x00000000);
    // Both sides are turned in behind, the lower half lies up over them.
    soft(
      const Rect.fromLTRB(22, 20, 70, 440),
      const Offset(22, 0),
      const Offset(70, 0),
      const [Color(0x47000000), clear],
    );
    soft(
      const Rect.fromLTRB(300, 20, 378, 440),
      const Offset(300, 0),
      const Offset(378, 0),
      const [clear, Color(0x57000000)],
    );
    soft(
      const Rect.fromLTRB(22, 236, 378, 262),
      const Offset(0, 236),
      const Offset(0, 262),
      const [clear, Color(0x52000000)],
    );
    soft(
      const Rect.fromLTRB(22, 262, 378, 300),
      const Offset(0, 262),
      const Offset(0, 300),
      const [Color(0x3DFFFFFF), Color(0x00FFFFFF)],
    );
    soft(
      const Rect.fromLTRB(22, 390, 378, 440),
      const Offset(0, 390),
      const Offset(0, 440),
      const [clear, Color(0x4D000000)],
    );
    soft(
      const Rect.fromLTRB(22, 20, 378, 236),
      const Offset(200, 20),
      const Offset(200, 200),
      const [Color(0x24FFFFFF), Color(0x00FFFFFF)],
    );
    canvas.restore();
  });

  @override
  void dispose() {
    for (final c in _cloths.values) {
      c.dispose();
    }
    super.dispose();
  }
}

/// The paper's lower edge, cut in teeth of [color].
class TeethPainter extends CustomPainter {
  const TeethPainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final n = math.max(1, (size.width / 18).round()), w = size.width / n;
    final path = Path()..moveTo(0, size.height + 1);
    for (var i = 0; i < n; i++) {
      path
        ..lineTo(w * i, 0)
        ..lineTo(w * (i + .5), size.height)
        ..lineTo(w * (i + 1), 0);
    }
    path
      ..lineTo(size.width, size.height + 1)
      ..close();
    // The tooth points down: what is left of the page shows between them.
    canvas.drawPath(path, Paint()..color = color);
  }

  @override
  bool shouldRepaint(TeethPainter old) => old.color != color;
}
