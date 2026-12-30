import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import '../dye_bath.dart';
import '../look_face.dart';

/// 311 A room of the house: its wall in the shade and in the sun, and the
/// low wall in front. A dye has the room it looks best in.
class BaytRoom {
  const BaytRoom._(this.dye, this.shade, this.lit, this.low, this.next);

  final Color dye;
  final Color shade;
  final Color lit;
  final Color low;

  /// The room round the corner: its wall is seen at the side.
  final int next;

  static const all = [
    BaytRoom._(
      Color(0xFFBCA184),
      Color(0xFF560D03),
      Color(0xFFDA7E53),
      Color(0xFF4E0800),
      1,
    ),
    BaytRoom._(
      Color(0xFFA6713B),
      Color(0xFF03222A),
      Color(0xFF389B8A),
      Color(0xFF00181C),
      0,
    ),
    BaytRoom._(
      Color(0xFF3A281F),
      Color(0xFF36321A),
      Color(0xFFB4B979),
      Color(0xFF342911),
      5,
    ),
    BaytRoom._(
      Color(0xFF1C382F),
      Color(0xFF6C3001),
      Color(0xFFE2BA63),
      Color(0xFF742900),
      5,
    ),
    BaytRoom._(
      Color(0xFF561620),
      Color(0xFF14364D),
      Color(0xFF86B9B9),
      Color(0xFF15323E),
      3,
    ),
    BaytRoom._(
      Color(0xFF161617),
      Color(0xFF600225),
      Color(0xFFDB6E8D),
      Color(0xFF650017),
      3,
    ),
    BaytRoom._(
      Color(0xFF1B2340),
      Color(0xFF6E2000),
      Color(0xFFE5A658),
      Color(0xFF741600),
      7,
    ),
    BaytRoom._(
      Color(0xFFF1EDE7),
      Color(0xFF010C50),
      Color(0xFF517CBE),
      Color(0xFF000840),
      0,
    ),
  ];

  /// Terracotta, where the house begins; ochre, where the washing hangs.
  static BaytRoom get first => all[0];
  static BaytRoom get washing => all[3];

  /// The room of a dye: the one whose own dye is nearest.
  static BaytRoom of(Color c) {
    double far(BaytRoom r) {
      double sq(double v) => v * v;
      return sq(c.r - r.dye.r) * 2 +
          sq(c.g - r.dye.g) * 4 +
          sq(c.b - r.dye.b) * 3;
    }

    return all.reduce((a, b) => far(b) < far(a) ? b : a);
  }

  /// What is painted on a wall in the shade, and what is read in the sun.
  static const paint = Color(0xFFFFE3CF);
  Color get onLit => Color.lerp(shade, Colors.black, .34)!;
}

/// 311 The sun over the house by the hour, seen from before a wall that
/// looks south, and what it does to the light on that wall.
class BaytSun {
  BaytSun(this.hour) {
    const d = -8 * math.pi / 180;
    final h = (hour - 12) * math.pi / 12;
    _x = -math.cos(d) * math.sin(h);
    _y = .5 * math.sin(d) + .8660254 * math.cos(d) * math.cos(h);
    _z = .5 * math.cos(d) * math.cos(h) - .8660254 * math.sin(d);
  }

  /// The hour at which the letters stand as they were drawn.
  static const rest = 14.0;
  static const from = 12.6;
  static const to = 16.4;
  static final _rest = BaytSun(rest);

  final double hour;
  late final double _x, _y, _z;

  double get awayX => -_x / _z;
  double get awayY => _y / _z;
  double get slant => (_x - _z * _rest._x / _rest._z) / _y;
  double get stretch => awayY / _rest.awayY;
  double get soft => .0036 / _y;

  List<double> get _light {
    final air = 1 / (_y + .5 * math.pow(6 + math.asin(_y) * 57.3, -1.63));
    return [
      for (final t in const [.075, .15, .3]) math.exp(-t * air),
    ];
  }

  /// Its colour after its way through the air, 1 at [rest].
  List<double> get warm {
    final a = _light, b = _rest._light;
    return [for (var i = 0; i < 3; i++) a[i] / b[i]];
  }
}

/// 311 The plaster and the worn paint, drawn once by the look's shader.
class BaytTiles {
  const BaytTiles(this.program, this.wall, this.worn, this.grain);

  final ui.FragmentProgram program;

  /// Slope and tone, for the shader; the pits of old paint; the plaster in
  /// grey, for what is painted without the shader.
  final ui.Image wall;
  final ui.Image worn;
  final ui.Image grain;

  static BaytTiles? now;
  static Future<BaytTiles>? _loading;

  static Future<BaytTiles> load() => _loading ??= () async {
    final program = await LookShaders.of('look_bayt');
    ui.Image tile(double kind) {
      final one = pixel;
      final shader = program.fragmentShader()
        ..setFloat(0, 512)
        ..setFloat(1, 512)
        ..setFloat(2, kind);
      for (var i = 0; i < 4; i++) {
        shader.setImageSampler(i, one);
      }
      final recorder = ui.PictureRecorder();
      Canvas(
        recorder,
      ).drawRect(const Rect.fromLTWH(0, 0, 512, 512), Paint()..shader = shader);
      final picture = recorder.endRecording();
      final image = picture.toImageSync(512, 512);
      picture.dispose();
      shader.dispose();
      return image;
    }

    return now = BaytTiles(program, tile(1), tile(2), tile(3));
  }();

  /// Nothing, where a shader wants a picture.
  static final ui.Image pixel = () {
    final recorder = ui.PictureRecorder();
    Canvas(recorder);
    return recorder.endRecording().toImageSync(1, 1);
  }();

  static ui.ImageShader repeat(
    ui.Image image,
    double size, [
    Offset at = Offset.zero,
  ]) => ui.ImageShader(
    image,
    TileMode.repeated,
    TileMode.repeated,
    (Matrix4.translationValues(
      at.dx,
      at.dy,
      0,
    )..scaleByDouble(size / image.width, size / image.height, 1, 1)).storage,
    filterQuality: FilterQuality.low,
  );
}

/// Loads the tiles for a widget that paints with them.
mixin BaytTiled<T extends StatefulWidget> on State<T> {
  BaytTiles? tiles = BaytTiles.now;

  @override
  void initState() {
    super.initState();
    if (tiles != null) return;
    BaytTiles.load().then(
      (t) {
        if (mounted) setState(() => tiles = t);
      },
      onError: (_) {
        // A phone that can't draw it keeps the plain walls.
      },
    );
  }
}

/// 311 The parts of a wall that is painted without the shader.
abstract final class BaytBrush {
  /// A wall of [color], with its plaster.
  static void wall(
    Canvas canvas,
    Rect r,
    Color color,
    BaytTiles? tiles, {
    Offset at = Offset.zero,
    double force = 1,
  }) {
    canvas.drawRect(r, Paint()..color = color);
    if (tiles == null) return;
    canvas.drawRect(
      r,
      Paint()
        ..shader = BaytTiles.repeat(tiles.grain, 380, at)
        ..color = Color.fromRGBO(0, 0, 0, force)
        ..blendMode = BlendMode.softLight,
    );
  }

  /// A patch of sun: a window's light, leaning like the hour.
  static void sun(
    Canvas canvas,
    Rect r,
    Color lit,
    BaytTiles? tiles, {
    double lean = .42,
    double blur = 1.6,
  }) {
    final d = r.height / 2 * lean;
    final path = Path()
      ..moveTo(r.left - d, r.top)
      ..lineTo(r.right - d, r.top)
      ..lineTo(r.right + d, r.bottom)
      ..lineTo(r.left + d, r.bottom)
      ..close();
    canvas.drawPath(
      path,
      Paint()
        ..color = lit
        ..maskFilter = blur > 0
            ? MaskFilter.blur(BlurStyle.normal, blur)
            : null,
    );
    if (tiles == null) return;
    canvas.drawPath(
      path,
      Paint()
        ..shader = BaytTiles.repeat(tiles.grain, 330)
        ..blendMode = BlendMode.softLight,
    );
  }

  /// The low wall: its edge in the sun, the rest in the shade.
  static void low(
    Canvas canvas,
    Rect r,
    BaytRoom room,
    BaytTiles? tiles, {
    Offset at = Offset.zero,
  }) {
    wall(canvas, r, room.low, tiles, at: at, force: .6);
    canvas.drawRect(
      Rect.fromLTWH(r.left, r.top, r.width, 9),
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            Color.lerp(room.low, room.lit, .52)!,
            room.low.withValues(alpha: 0),
          ],
        ).createShader(Rect.fromLTWH(r.left, r.top, r.width, 9)),
    );
  }

  /// A dab of colour from a dry brush: its ends are ragged. [across]: the
  /// brush went from side to side.
  static Path dab(
    Rect r, {
    int seed = 1,
    bool across = false,
    double rag = .1,
  }) {
    final random = math.Random(seed);
    final long = across ? r.width : r.height,
        wide = across ? r.height : r.width;
    final n = math.max(8, (wide / 1.6).round());
    final a = <double>[], b = <double>[];
    var u = 0.0, v = 0.0;
    for (var i = 0; i < n; i++) {
      u = u * .35 + random.nextDouble() * .65;
      v = v * .35 + random.nextDouble() * .65;
      a.add(u * rag * long);
      b.add(long - v * rag * long);
    }
    final path = Path();
    Offset at(double along, double over) => across
        ? Offset(r.left + along, r.top + over)
        : Offset(r.left + over, r.top + along);
    final step = wide / n;
    for (var i = 0; i < n; i++) {
      // A hair of the brush, a little over its neighbour.
      final p = at(a[i], i * step),
          q = at(b[i], (i + 1) * step + (i < n - 1 ? .5 : 0));
      path.addRect(Rect.fromPoints(p, q));
    }
    return path;
  }

  /// A picture and its shade on the wall behind it.
  static void shade(
    Canvas canvas,
    ui.Image image,
    Rect to,
    Color color,
    Offset away,
    double blur,
  ) {
    canvas.drawImageRect(
      image,
      Rect.fromLTWH(0, 0, image.width.toDouble(), image.height.toDouble()),
      to.shift(away),
      Paint()
        ..filterQuality = FilterQuality.low
        ..colorFilter = ColorFilter.mode(color, BlendMode.srcIn)
        ..imageFilter = ui.ImageFilter.blur(
          sigmaX: blur,
          sigmaY: blur,
          tileMode: TileMode.decal,
        ),
    );
  }
}

/// 311 Words painted on the plaster, worn like old paint.
class BaytPaint extends StatefulWidget {
  const BaytPaint(
    this.text, {
    super.key,
    required this.face,
    required this.size,
    this.weight = FontWeight.w700,
    this.color = BaytRoom.paint,
    this.lines = 1,
    this.align,
    this.height = 1.4,
    this.underline = false,
  });

  final String text;
  final LookFace face;
  final double size;
  final FontWeight weight;
  final Color color;
  final int lines;
  final TextAlign? align;
  final double height;
  final bool underline;

  @override
  State<BaytPaint> createState() => _BaytPaintState();
}

class _BaytPaintState extends State<BaytPaint> with BaytTiled {
  @override
  Widget build(BuildContext context) {
    final text = Text(
      widget.text,
      maxLines: widget.lines,
      overflow: TextOverflow.ellipsis,
      textAlign: widget.align,
      style: TextStyle(
        fontFamily: widget.face.family,
        fontFamilyFallback: widget.face.fallback,
        fontSize: widget.size,
        height: widget.height,
        fontWeight: widget.weight,
        color: widget.color,
        decoration: widget.underline ? TextDecoration.underline : null,
        decorationColor: widget.color,
      ),
    );
    final tiles = this.tiles;
    if (tiles == null) return text;
    return ShaderMask(
      blendMode: BlendMode.dstIn,
      shaderCallback: (_) => BaytTiles.repeat(tiles.worn, 300),
      child: text,
    );
  }
}
