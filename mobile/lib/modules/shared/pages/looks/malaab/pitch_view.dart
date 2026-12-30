import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import '../look_face.dart';

/// 311 Where a shirt stands: metres from the centre spot, x to the right and
/// z towards us.
typedef Spot = (double x, double z);

/// The formations, from the captain back, on an upright and a wide screen.
class Plan {
  const Plan(this.tall, this.wide);

  final List<List<Spot>> tall;
  final List<List<Spot>> wide;

  static const all = [
    Plan(
      [
        [(0, 15.4)],
        [(-5.3, 7.2), (5.3, 7.2)],
        [(-8.4, -4.2), (0, -3.4), (8.4, -4.2)],
        [(-4.7, -16), (4.7, -16)],
      ],
      [
        [(0, 14.2)],
        [(-8.2, 7.6), (8.2, 7.6)],
        [(-13.6, -2.6), (0, -1.4), (13.6, -2.6)],
        [(-7.2, -14.5), (7.2, -14.5)],
      ],
    ),
    Plan(
      [
        [(0, 14.2), (-6.1, 11.2), (6.1, 11.2)],
        [(-7.7, -2.2), (0, -.6), (7.7, -2.2)],
        [(-4.7, -15), (4.7, -15)],
      ],
      [
        [(0, 12.8), (-10.4, 9.8), (10.4, 9.8)],
        [(-13.2, -2.4), (0, -1.2), (13.2, -2.4)],
        [(-7.4, -14.5), (7.4, -14.5)],
      ],
    ),
    Plan(
      [
        [(0, 15.4)],
        [(-3.5, 6.2), (3.5, 6.2), (-8.6, .6), (8.6, .6)],
        [(-8, -14), (0, -12.6), (8, -14)],
      ],
      [
        [(0, 14.2)],
        [(-5.8, 5), (5.8, 5), (-15, 1), (15, 1)],
        [(-11.4, -13.5), (0, -12.4), (11.4, -13.5)],
      ],
    ),
  ];

  /// The places of [n] players, and the plan's name for that many.
  (List<Spot>, String) of(int n, {required bool upright}) {
    final rows = upright ? tall : wide;
    if (n == 2) {
      final (_, z) = rows[0][0];
      return ([(-3.4, z - 3), (3.4, z - 3)], '2');
    }
    final spots = <Spot>[], name = <int>[];
    for (final row in rows) {
      final left = n - spots.length;
      if (left <= 0) break;
      if (left >= row.length) {
        spots.addAll(row);
        name.add(row.length);
        continue;
      }
      // Those left stand evenly over the row.
      final wide = row.map((s) => s.$1).reduce(math.max);
      final z = row.map((s) => s.$2).reduce((a, b) => a + b) / row.length;
      for (var i = 0; i < left; i++) {
        spots.add((left == 1 ? 0 : wide * (2 * i / (left - 1) - 1), z));
      }
      name.add(left);
    }
    return (spots, name.join('-'));
  }
}

/// One framing of the stadium.
class Shot {
  const Shot({
    required this.eye,
    required this.look,
    required this.fov,
    required this.shift,
    required this.pools,
    required this.fall,
  });

  /// Height and distance of the eye, and of the point it looks at.
  final (double, double) eye;
  final (double, double) look;
  final double fov;
  final double shift;
  final List<(double, double, double)> pools;
  final (double, double) fall;

  static Shot mix(Shot a, Shot b, double t) {
    double m(double x, double y) => x + (y - x) * t;
    return Shot(
      eye: (m(a.eye.$1, b.eye.$1), m(a.eye.$2, b.eye.$2)),
      look: (m(a.look.$1, b.look.$1), m(a.look.$2, b.look.$2)),
      fov: m(a.fov, b.fov),
      shift: m(a.shift, b.shift),
      pools: [
        for (var i = 0; i < 4; i++)
          (
            m(a.pools[i].$1, b.pools[i].$1),
            m(a.pools[i].$2, b.pools[i].$2),
            m(a.pools[i].$3, b.pools[i].$3),
          ),
      ],
      fall: (m(a.fall.$1, b.fall.$1), m(a.fall.$2, b.fall.$2)),
    );
  }

  Shot shifted(double by) => Shot(
    eye: eye,
    look: look,
    fov: fov,
    shift: shift + by,
    pools: pools,
    fall: fall,
  );
}

/// The two framings of a screen's shape: [team] at the touchline behind the
/// photo, [pitch] above the grass.
class Framing {
  const Framing({
    required this.team,
    required this.pitch,
    required this.lamp,
    required this.bank,
    required this.cols,
    required this.rows,
    required this.cw,
    required this.ch,
    required this.men,
    required this.shirt,
    required this.wave,
  });

  final Shot team;
  final Shot pitch;
  final (double, double) lamp;
  final double bank;
  final int cols;
  final int rows;
  final double cw;
  final double ch;

  /// How far out the men of the photo stand, and how wide a shirt is.
  final double men;
  final double shirt;
  final double wave;

  static const tall = Framing(
    team: Shot(
      eye: (1.7, 34),
      look: (1.7, -39),
      fov: 60,
      shift: .2,
      pools: [(7, -8, 10), (-7, -8, 10), (-6, 15, 9), (6, 15, 9)],
      fall: (.2, -.3),
    ),
    pitch: Shot(
      eye: (21, 38),
      look: (0, -9),
      fov: 55,
      shift: .125,
      pools: [(6, 8, 9), (-6, 8, 9), (-8, -11, 10), (8, -11, 10)],
      fall: (.18, -.4),
    ),
    lamp: (.66, .098),
    bank: 2.4,
    cols: 120,
    rows: 86,
    cw: .42,
    ch: .5,
    men: 31.4,
    shirt: 6.1,
    wave: 30,
  );

  static const wide = Framing(
    team: Shot(
      eye: (1.7, 34),
      look: (1.7, -39),
      fov: 38,
      shift: -.04,
      pools: [(9, -8, 10), (-9, -8, 10), (-7, 15, 10), (7, 15, 10)],
      fall: (.2, -.3),
    ),
    pitch: Shot(
      eye: (13, 32),
      look: (0, -12),
      fov: 48,
      shift: .085,
      pools: [(8, 8, 9.5), (-8, 8, 9.5), (-11, -12, 11), (11, -12, 11)],
      fall: (.18, -.4),
    ),
    lamp: (.895, .125),
    bank: 2.9,
    cols: 300,
    rows: 64,
    cw: .4,
    ch: .485,
    men: 30.6,
    shirt: 6.5,
    wave: 56,
  );

  /// Two lamps in the picture, always as far from its edge, two behind us.
  List<(double, double, double)> lamps(double aspect, double top) {
    final k = 1 / math.tan(team.fov * math.pi / 360) / (team.eye.$2 + 64);
    final x = lamp.$1 * aspect / k;
    final y = 1.7 + (1 - 2 * top - team.shift) / k;
    return [(-x, y, -64), (x, y, -64), (-38, 34, 64), (38, 34, 64)];
  }
}

/// The camera of a [Shot] on a screen of [size].
class Eye {
  Eye(this.shot, this.size) {
    final dy = shot.look.$1 - shot.eye.$1, dz = shot.look.$2 - shot.eye.$2;
    final l = math.sqrt(dy * dy + dz * dz);
    fy = dy / l;
    fz = dz / l;
    zoom = 1 / math.tan(shot.fov * math.pi / 360);
  }

  final Shot shot;
  final Size size;
  late final double fy, fz, zoom;

  double get _y => shot.eye.$1;
  double get _z => shot.eye.$2;
  double get half => size.height / 2;

  /// Where a point lands (x and y from -1 to 1 of the height), how deep it
  /// is and how large a metre is there.
  ({double x, double y, double z, double k}) see(double x, double y, double z) {
    final a = y - _y, b = z - _z;
    final deep = a * fy + b * fz, up = a * -fz + b * fy;
    return (
      x: x / deep * zoom,
      y: up / deep * zoom + shot.shift,
      z: deep,
      k: zoom / deep,
    );
  }

  /// The same as a place on the screen and points a metre.
  (Offset, double) on(double x, double y, double z) {
    final p = see(x, y, z);
    return (Offset(size.width / 2 + p.x * half, (1 - p.y) * half), p.k * half);
  }

  /// The grass under a place of the screen; null above the horizon.
  Spot? ground(Offset at) {
    final u = (at.dx - size.width / 2) / half;
    final v = 1 - at.dy / half - shot.shift;
    final dy = fy * zoom - fz * v, dz = fz * zoom + fy * v;
    if (dy > -.02) return null;
    final t = -_y / dy;
    return (u * t, _z + dz * t);
  }

  /// A row of the stand, 0 at its foot.
  static const slope = 1.0;
  (double, double) seat(double row, double ch) =>
      (1.3 + row * ch * math.sin(slope), -39 - row * ch * math.cos(slope));

  double rowAt(double y, Framing f) {
    var a = -8.0, b = f.rows + 20.0;
    for (var i = 0; i < 16; i++) {
      final m = (a + b) / 2;
      final (sy, sz) = seat(m, f.ch);
      if (see(0, sy, sz).y < 1 - 2 * y) {
        a = m;
      } else {
        b = m;
      }
    }
    return a;
  }

  /// Carries a flat picture that stands at ([x], [z]) onto the grass, away
  /// from the lamp [l]: [sx] and [sy] metres a point of it, its foot at
  /// [foot] points and its middle at [mid].
  Float64List shadow({
    required (double, double, double) l,
    required double x,
    required double z,
    required double metres,
    required double mid,
    required double foot,
  }) {
    final (lx, ly, lz) = l;
    // From points of the picture to the grass, all over W = ly - y.
    // px = x + (u - mid) * metres, py = (foot - v) * metres
    final x0 = x - mid * metres, y0 = foot * metres;
    final X = [ly * metres, lx * metres, ly * x0 - lx * y0];
    final Z = [0.0, lz * metres, ly * z - lz * y0];
    final W = [0.0, metres, ly - y0];
    final cx = size.width / 2;
    final out = List.filled(9, 0.0);
    for (var i = 0; i < 3; i++) {
      final a = -_y * W[i], b = Z[i] - _z * W[i];
      final deep = a * fy + b * fz, up = a * -fz + b * fy;
      out[i] = X[i] * zoom * half + cx * deep;
      out[3 + i] = (1 - shot.shift) * half * deep - up * zoom * half;
      out[6 + i] = deep;
    }
    return Float64List.fromList([
      out[0], out[3], 0, out[6], //
      out[1], out[4], 0, out[7],
      0, 0, 1, 0,
      out[2], out[5], 0, out[8],
    ]);
  }
}

/// 311 Words for the stand: one point is one person's card. The same picture
/// again below it, soft: the light the word gives.
ui.Image crowd(
  String text, {
  required Framing framing,
  required Eye eye,
  required double top,
  required double bottom,
  required double width,
  required LookFace face,
  required Color ink,
  Color? paper,
}) {
  final cols = framing.cols, rows = framing.rows;
  // Never lower than the stand's own first rows.
  final low = math.max(2.0, eye.rowAt(bottom, framing));
  final high = math.max(low + 8, math.min(eye.rowAt(top, framing), rows - 1.0));
  final (sy, sz) = eye.seat((low + high) / 2, framing.ch);
  final (ty, tz) = eye.seat((low + high) / 2 + 4, framing.ch);
  final cell = eye.see(0, sy, sz).k * framing.cw;
  final rise = (eye.see(0, ty, tz).y - eye.see(0, sy, sz).y) / 4;
  final stretch = cell / math.max(rise, 1e-4);
  final (fy, fz) = eye.seat(low, framing.ch);
  final room = math.min(
    cols - 4.0,
    2 *
        eye.size.width /
        eye.size.height /
        (eye.see(0, fy, fz).k * framing.cw) *
        width,
  );
  final latin = !text.contains(RegExp('[\u0600-\u06FF]'));
  final words = (latin ? text.toUpperCase() : text).trim().split(
    RegExp(r'\s+'),
  );
  TextPainter pen(String t, double size) => TextPainter(
    text: TextSpan(
      text: t,
      style: TextStyle(
        fontFamily: face.family,
        fontFamilyFallback: face.fallback,
        fontSize: size,
        height: 1,
        fontWeight: FontWeight.w900,
        color: ink,
      ),
    ),
    textDirection: latin ? TextDirection.ltr : TextDirection.rtl,
    maxLines: 1,
  )..layout();
  final cap = latin ? .72 : .80, down = latin ? .02 : .30;
  final step = latin ? .86 : 1.02;
  // One to three lines, whichever lets the letters grow most.
  var size = 0.0;
  var lines = <String>[];
  void split(List<String> done, List<String> rest) {
    if (rest.isEmpty) {
      final w = done.map((l) => pen(l, 100).width).reduce(math.max) / 100;
      final s = math.min(
        room / math.max(w, .1),
        (high - low) / stretch / (cap + down + step * (done.length - 1)),
      );
      if (s > size * 1.04) {
        size = s;
        lines = done;
      }
    } else if (done.length < 3) {
      for (var n = 1; n <= math.min(rest.length, 12); n++) {
        split([...done, rest.take(n).join(' ')], rest.sublist(n));
      }
    }
  }

  split([], words.length > 9 ? words.sublist(0, 9) : words);
  void draw(Canvas canvas) {
    if (paper != null) {
      canvas.drawRect(
        Rect.fromLTWH(0, 0, cols + 0.0, rows + 0.0),
        Paint()..color = paper,
      );
    }
    final tall = size * (cap + down + step * (lines.length - 1));
    final foot =
        low + (high - low - tall * stretch) * .4 + size * down * stretch;
    for (final (i, l) in lines.indexed) {
      final p = pen(l, size);
      final base = rows - foot - (lines.length - 1 - i) * step * size * stretch;
      canvas
        ..save()
        ..translate(cols / 2 - p.width / 2, base)
        ..scale(1, stretch);
      p.paint(
        canvas,
        Offset(0, -p.computeDistanceToActualBaseline(TextBaseline.alphabetic)),
      );
      canvas.restore();
    }
  }

  final all = Rect.fromLTWH(0, 0, cols + 0.0, rows + 0.0);
  final recorder = ui.PictureRecorder();
  final canvas = Canvas(recorder)
    ..save()
    ..clipRect(all);
  draw(canvas);
  canvas
    ..restore()
    ..translate(0, rows + 0.0)
    ..clipRect(all)
    ..saveLayer(
      all,
      Paint()
        ..imageFilter = ui.ImageFilter.blur(
          sigmaX: 5,
          sigmaY: 5,
          tileMode: TileMode.decal,
        ),
    );
  draw(canvas);
  canvas.restore();
  return recorder.endRecording().toImageSync(cols, rows * 2);
}
