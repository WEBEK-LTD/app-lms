import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:flutter/painting.dart';
// The tile layer's own image key: the tiles below are found under it.
// ignore: implementation_imports
import 'package:flutter_map/src/layer/tile_layer/tile_provider/network/image_provider/image_provider.dart';
// The key's client (flutter_map's own dependency); never used here.
// ignore: depend_on_referenced_packages
import 'package:http/http.dart' as http;

/// 110.5 A street map for the live taxi screenshots, drawn here because the
/// screenshots are made offline, painted for every tile the map may ask for
/// around a place and put in the image cache under the tile's address
/// before the map asks for it. Nothing is a real map.
/// 267.5 Drawn like a map company's quiet light style, so a screenshot shows
/// how the app's own tint (lib/core/theme/map_tint.dart) sits on real
/// tiles: a city of irregular blocks on a grid a little off north, with
/// houses close up, a few parks, avenues and main roads, the river with its
/// corniche and bridges, a metro line, and the districts' names.

/// The tiles' address in the demo config.
const demoTilesUrl = 'https://tiles.demo.yallapp.test/{z}/{x}/{y}.png';

const _tile = 256.0;
final _client = http.Client();
final _drawn = <String, ui.Image>{};

/// Normalised Web Mercator: 0 to 1 across the world.
double _u(double lng) => (lng + 180) / 360;
double _v(double lat) {
  final r = lat * math.pi / 180;
  return (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2;
}

/// Everything below is placed in pixels at zoom 17 (about a metre each in
/// Cairo).
const _world = _tile * 131072;

/// Puts the tiles around (lat, lng) for zooms 10 to 17 in the image cache
/// (the map opens at 11 before it knows where the rider is).
void seedMapTiles({double lat = 30.0452, double lng = 31.2330}) {
  final cache = PaintingBinding.instance.imageCache
    ..maximumSizeBytes = 1 << 30
    ..maximumSize = 4000;
  for (var z = 10; z <= 17; z++) {
    final n = 1 << z;
    final cx = (_u(lng) * n).floor();
    final cy = (_v(lat) * n).floor();
    for (var x = cx - 4; x <= cx + 4; x++) {
      for (var y = cy - 5; y <= cy + 5; y++) {
        final url = demoTilesUrl
            .replaceAll('{z}', '$z')
            .replaceAll('{x}', '$x')
            .replaceAll('{y}', '$y');
        final image = _drawn[url] ??= _draw(z, x, y);
        cache.putIfAbsent(
          NetworkTileImageProvider(
            url: url,
            fallbackUrl: null,
            headers: const {},
            httpClient: _client,
            abortTrigger: null,
            silenceExceptions: true,
            attemptDecodeOfHttpErrorResponses: true,
            cachingProvider: null,
          ),
          () => OneFrameImageStreamCompleter(
            SynchronousFuture(ImageInfo(image: image.clone())),
          ),
        );
      }
    }
  }
}

// The colours of a map company's quiet light style.
const _land = Color(0xFFF2EFE9);
const _parkColor = Color(0xFFD5E6C3);
const _house = Color(0xFFE5DFD6);
const _houseEdge = Color(0xFFD8D0C4);
const _water = Color(0xFFAAD0DE);
const _waterName = Color(0xFF5E8EA6);
const _name = Color(0xFF857E73);
const _rail = Color(0xFFBDB6AA);

/// Each kind of street: its colour, its edge, and its width close up.
const _streets = [
  (fill: Color(0xFFFFFFFF), edge: Color(0xFFDCD6CC), width: 8.0),
  (fill: Color(0xFFFFFFFF), edge: Color(0xFFD0C8B9), width: 12.0),
  (fill: Color(0xFFFBEBC2), edge: Color(0xFFDFC78F), width: 16.0),
];

/// The city's grid, turned a little off north.
const _turn = 0.21;
final _cos = math.cos(_turn);
final _sin = math.sin(_turn);

/// Along the grid and across it, from the world.
(double, double) _grid(double x, double y) =>
    (x * _cos + y * _sin, -x * _sin + y * _cos);

/// The world, from along the grid and across it.
Offset _fromGrid(double a, double b) =>
    Offset(a * _cos - b * _sin, a * _sin + b * _cos);

/// A street about every 95 m; every fourth an avenue, every twelfth a main
/// road.
const _block = 95.0;

int _hash(int a, int b, int seed) {
  var h = (a * 73856093) ^ (b * 19349663) ^ (seed * 83492791);
  h = (h ^ (h >> 13)) * 1274126177;
  return (h ^ (h >> 16)) & 0x7fffffff;
}

int _rank(int i) => i % 12 == 0
    ? 2
    : i % 4 == 0
    ? 1
    : 0;

/// The [i]th street along the grid ([axis] 0) or across it (1): the small
/// ones a little off their place, as streets are.
double _street(int axis, int i) => switch (_rank(i)) {
  2 => i * _block,
  1 => i * _block + _hash(i, axis, 7) % 41 - 20,
  _ => i * _block + _hash(i, axis, 7) % 37 - 18,
};

/// Long main roads across the grid, about every 3.6 km.
const _diagonal = 3600.0;

/// A park of four blocks, with no streets inside.
bool _bigPark(int i, int j) => _hash(i, j, 5) % 29 == 0;

/// A park on one block.
bool _isPark(int i, int j) =>
    _bigPark(i >> 1, j >> 1) || _hash(i, j, 3) % 13 == 0;

/// No small street between crossings [j] and [j] + 1 on street [i] of
/// [axis]: two blocks are one, or a big park.
bool _gap(int axis, int i, int j) {
  if (_rank(i) > 0) return false;
  final park = axis == 0 ? _bigPark(i >> 1, j >> 1) : _bigPark(j >> 1, i >> 1);
  return (i.isOdd && park) || _hash(i, j, 11 + axis) % 4 == 0;
}

/// The river, north to south: a little east of Zamalek by Tahrir Square,
/// bending east by Maadi, and gently winding.
final _riverX = _u(31.2305) * _world;
final _maadi = _v(29.97) * _world;
double _riverAt(double y) =>
    _riverX +
    150 +
    150 * math.cos((y - _maadi) / 2550) +
    40 * math.sin(y / 730);
double _riverHalf(double y) => 190 + 25 * math.sin(y / 1300 + 0.4);

/// The metro, about a kilometre east of the river.
double _metroAt(double y) => _riverAt(y) + 1250 + 120 * math.sin(y / 2600);

/// The districts' names, where they are.
final _places = [
  for (final (name, lat, lng) in const [
    ('MAADI', 29.9575, 31.2470),
    ('DAR EL SALAM', 29.9810, 31.2520),
    ('OLD CAIRO', 30.0085, 31.2348),
    ('GARDEN CITY', 30.0358, 31.2348),
    ('DOWNTOWN', 30.0515, 31.2445),
    ('DOKKI', 30.0400, 31.2085),
  ])
    (name, Offset(_u(lng) * _world, _v(lat) * _world)),
];

ui.Image _draw(int z, int x, int y) {
  final recorder = ui.PictureRecorder();
  final canvas = Canvas(recorder);
  // Zoom 17's pixels to the tile's.
  final k = math.pow(2, z - 17).toDouble();
  final size = _tile / k;
  final left = x * size, top = y * size;
  Offset at(Offset w) => Offset((w.dx - left) * k, (w.dy - top) * k);
  // Lines are drawn thicker than true further out, as maps are.
  final thin = math.pow(2, (z - 17) * 0.55).toDouble();
  canvas.drawRect(
    const Rect.fromLTWH(0, 0, _tile, _tile),
    Paint()..color = _land,
  );

  // The grid's streets that may cross the tile.
  final corners = [
    for (final (cx, cy) in [
      (left, top),
      (left + size, top),
      (left, top + size),
      (left + size, top + size),
    ])
      _grid(cx, cy),
  ];
  final aMin = corners.map((c) => c.$1).reduce(math.min) - 2 * _block;
  final aMax = corners.map((c) => c.$1).reduce(math.max) + 2 * _block;
  final bMin = corners.map((c) => c.$2).reduce(math.min) - 2 * _block;
  final bMax = corners.map((c) => c.$2).reduce(math.max) + 2 * _block;
  final i0 = (aMin / _block).floor(), i1 = (aMax / _block).ceil();
  final j0 = (bMin / _block).floor(), j1 = (bMax / _block).ceil();
  // Far out, the small streets, then the avenues, are left out.
  final locals = _block * k >= 9;
  // A little closer, they are thin white lines with no edges.
  final faint = _block * k < 20;
  final step = locals
      ? 1
      : 4 * _block * k >= 9
      ? 4
      : 12;
  int first(int n) => (n / step).floor() * step;

  Path quad(double a0, double b0, double a1, double b1) {
    final pts = [
      _fromGrid(a0, b0),
      _fromGrid(a1, b0),
      _fromGrid(a1, b1),
      _fromGrid(a0, b1),
    ].map(at).toList();
    return Path()..addPolygon(pts, true);
  }

  // The blocks: parks, and houses close up.
  if (locals) {
    final park = Paint()..color = _parkColor;
    final house = Paint()..color = _house;
    final edge = Paint()
      ..color = _houseEdge
      ..style = PaintingStyle.stroke
      ..strokeWidth = 0.6;
    for (var i = i0; i < i1; i++) {
      for (var j = j0; j < j1; j++) {
        final a0 = _street(0, i), a1 = _street(0, i + 1);
        final b0 = _street(1, j), b1 = _street(1, j + 1);
        if (_isPark(i, j)) {
          canvas.drawPath(quad(a0, b0, a1, b1), park);
          continue;
        }
        if (z < 15) continue;
        // Houses along the block, in one or two rows, a lot left empty here
        // and there.
        const inset = 9.0;
        final la = a1 - a0 - 2 * inset, lb = b1 - b0 - 2 * inset;
        final rows = math.min(la, lb) > 58 ? 2 : 1;
        final along = la >= lb;
        final count = 2 + _hash(i, j, 17) % 3;
        const gap = 4.0;
        final long = along ? la : lb, short = along ? lb : la;
        final part = (long - gap * (count - 1)) / count;
        final depth = rows == 1 ? short : (short - 10) / 2;
        for (var r = 0; r < rows; r++) {
          for (var n = 0; n < count; n++) {
            if (_hash(i * 7 + n, j * 5 + r, 23) % 6 == 0) continue;
            final s0 = n * (part + gap);
            final t0 = r * (depth + 10);
            final (qa0, qb0) = along
                ? (a0 + inset + s0, b0 + inset + t0)
                : (a0 + inset + t0, b0 + inset + s0);
            final (qa1, qb1) = along
                ? (qa0 + part, qb0 + depth)
                : (qa0 + depth, qb0 + part);
            final path = quad(qa0, qb0, qa1, qb1);
            canvas.drawPath(path, house);
            if (z >= 16) canvas.drawPath(path, edge);
          }
        }
      }
    }
  }

  // The streets: every edge, then the small ones, avenues and main roads.
  final lines = <(Offset, Offset, int)>[];
  for (final axis in [0, 1]) {
    final (lo, hi, from, to) = axis == 0
        ? (i0, i1, bMin, bMax)
        : (j0, j1, aMin, aMax);
    final (clo, chi) = axis == 0 ? (j0, j1) : (i0, i1);
    Offset point(double along, double across) =>
        axis == 0 ? _fromGrid(along, across) : _fromGrid(across, along);
    for (var i = first(lo); i <= hi; i += step) {
      final rank = _rank(i);
      final p = _street(axis, i);
      if (rank == 2) {
        lines.add((point(p, from), point(p, to), rank));
        continue;
      }
      final other = 1 - axis;
      for (var c = clo; c < chi; c++) {
        // An avenue now and then narrows to a small street for a while.
        final narrow = rank == 1 && _hash(i, c >> 2, 13 + axis) % 4 == 0;
        final kind = narrow ? 0 : rank;
        if (kind == 0 && (!locals || _gap(axis, i, c))) continue;
        lines.add((
          point(p, _street(other, c)),
          point(p, _street(other, c + 1)),
          kind,
        ));
      }
    }
  }
  // A few long main roads across the grid.
  const slant = 0.95;
  final (sc, ss) = (math.cos(slant), math.sin(slant));
  final ds = [for (final (a, b) in corners) a * sc + b * ss];
  final ts = [for (final (a, b) in corners) -a * ss + b * sc];
  final tMin = ts.reduce(math.min) - 400, tMax = ts.reduce(math.max) + 400;
  for (
    var n = ((ds.reduce(math.min) - 400) / _diagonal).floor();
    n * _diagonal < ds.reduce(math.max) + 400;
    n++
  ) {
    final d = n * _diagonal + 900;
    Offset along(double t) => _fromGrid(d * sc - t * ss, d * ss + t * sc);
    lines.add((along(tMin), along(tMax), 2));
  }
  void road(Offset p0, Offset p1, int rank, {required bool edge}) {
    final kind = _streets[rank];
    final quiet = rank == 0 && faint;
    if (quiet && edge) return;
    final width = quiet ? 1.4 : kind.width * thin;
    canvas.drawLine(
      at(p0),
      at(p1),
      Paint()
        ..color = edge ? kind.edge : kind.fill
        ..strokeWidth = edge ? width + math.max(1.0, 2.4 * thin) : width
        ..strokeCap = StrokeCap.square,
    );
  }

  for (final (p0, p1, rank) in lines) {
    road(p0, p1, rank, edge: true);
  }
  for (final rank in [0, 1, 2]) {
    for (final (p0, p1, r) in lines) {
      if (r == rank) road(p0, p1, r, edge: false);
    }
  }

  // The metro, under the roads' bridges.
  if (z >= 13) {
    final points = [
      for (var n = 0; n <= 48; n++)
        at(
          Offset(
            _metroAt(top - 64 / k + (size + 128 / k) * n / 48),
            top - 64 / k + (size + 128 / k) * n / 48,
          ),
        ),
    ];
    final track = Path()..addPolygon(points, false);
    canvas.drawPath(
      track,
      Paint()
        ..color = _rail
        ..style = PaintingStyle.stroke
        ..strokeWidth = math.max(1.6, 4.5 * thin),
    );
    if (z >= 15) {
      // Its sleepers, as white dashes along it.
      final dash = Paint()
        ..color = const Color(0xFFFFFFFF)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2 * thin;
      for (final metric in track.computeMetrics()) {
        for (var d = 0.0; d < metric.length; d += 16 * thin) {
          canvas.drawPath(metric.extractPath(d, d + 8 * thin), dash);
        }
      }
    }
  }

  // The river over the streets, with the corniches on its banks and the
  // bridges over it.
  const samples = 48;
  double sampleY(int n) => top - 64 / k + (size + 128 / k) * n / samples;
  final river = Path();
  for (var n = 0; n <= samples; n++) {
    final wy = sampleY(n);
    final p = at(Offset(_riverAt(wy) - _riverHalf(wy), wy));
    n == 0 ? river.moveTo(p.dx, p.dy) : river.lineTo(p.dx, p.dy);
  }
  for (var n = samples; n >= 0; n--) {
    final wy = sampleY(n);
    final p = at(Offset(_riverAt(wy) + _riverHalf(wy), wy));
    river.lineTo(p.dx, p.dy);
  }
  river.close();
  canvas.drawPath(river, Paint()..color = _water);
  final main = _streets[2];
  for (final side in [-1, 1]) {
    final corniche = Path()
      ..addPolygon([
        for (var n = 0; n <= samples; n++)
          at(
            Offset(
              _riverAt(sampleY(n)) + side * (_riverHalf(sampleY(n)) + 30),
              sampleY(n),
            ),
          ),
      ], false);
    for (final edge in [true, false]) {
      final width = main.width * thin;
      canvas.drawPath(
        corniche,
        Paint()
          ..color = edge ? main.edge : main.fill
          ..style = PaintingStyle.stroke
          ..strokeJoin = StrokeJoin.round
          ..strokeWidth = edge ? width + math.max(1.0, 2.4 * thin) : width,
      );
    }
  }
  // A bridge on every other avenue across the grid.
  for (var j = (j0 / 8).floor() * 8; j <= j1; j += 8) {
    final b = _street(1, j);
    // Where the avenue meets the river's middle.
    var a = _grid(_riverAt(top + size / 2), top + size / 2).$1;
    for (var n = 0; n < 6; n++) {
      final p = _fromGrid(a, b);
      a -= (p.dx - _riverAt(p.dy)) / _cos;
    }
    final mid = _fromGrid(a, b);
    final reach = (_riverHalf(mid.dy) + 34) / _cos;
    final p0 = _fromGrid(a - reach, b), p1 = _fromGrid(a + reach, b);
    if (math.max(p0.dy, p1.dy) < top - 200 ||
        math.min(p0.dy, p1.dy) > top + size + 200) {
      continue;
    }
    road(p0, p1, j % 12 == 0 ? 2 : 1, edge: true);
    road(p0, p1, j % 12 == 0 ? 2 : 1, edge: false);
  }

  // The names: the districts' close in, the river's along it.
  if (z >= 13 && z <= 16) {
    void name(String text, Offset world, TextStyle style) {
      final p = at(world);
      if (p.dx < -160 ||
          p.dx > _tile + 160 ||
          p.dy < -30 ||
          p.dy > _tile + 30) {
        return;
      }
      for (final halo in [true, false]) {
        final painter = TextPainter(
          text: TextSpan(
            text: text,
            style: halo
                ? style.copyWith(
                    foreground: Paint()
                      ..color = _land.withValues(alpha: 0.9)
                      ..style = PaintingStyle.stroke
                      ..strokeWidth = 3
                      ..strokeJoin = StrokeJoin.round,
                  )
                : style,
          ),
          textDirection: TextDirection.ltr,
        )..layout();
        painter.paint(
          canvas,
          p - Offset(painter.width / 2, painter.height / 2),
        );
        painter.dispose();
      }
    }

    for (final (text, world) in _places) {
      name(
        text,
        world,
        const TextStyle(
          fontFamily: 'Manrope',
          fontSize: 10.5,
          fontWeight: FontWeight.w700,
          letterSpacing: 1.6,
          color: _name,
        ),
      );
    }
    final every = 4000.0;
    for (
      var n = ((top - every) / every).floor();
      n * every < top + size + every;
      n++
    ) {
      final wy = n * every + 1700;
      name(
        'Nile',
        Offset(_riverAt(wy), wy),
        const TextStyle(
          fontFamily: 'Manrope',
          fontSize: 11.5,
          fontStyle: FontStyle.italic,
          fontWeight: FontWeight.w600,
          letterSpacing: 0.6,
          color: _waterName,
        ),
      );
    }
  }
  return recorder.endRecording().toImageSync(_tile.toInt(), _tile.toInt());
}
