import 'package:flutter/material.dart';

import '../look_pace.dart';
import 'bayt_photo.dart';
import 'bayt_rooms.dart';
import 'bayt_word.dart';

/// 311 A wall under the sun and what stands before it, for one picture:
/// everything look_bayt.frag is told.
class BaytWall {
  const BaytWall({
    required this.room,
    required this.sun,
    this.before,
    this.turn = 1,
    this.slab = -360,
    this.word,
    this.band = 0,
    this.window = Rect.zero,
    this.panes = false,
    this.cross = 0,
    this.bar = 7,
    this.shut = 0,
    this.ledge = 0,
    this.lip = 10,
    this.go = Rect.zero,
    this.corner = 0,
    this.slit = 0,
    this.bench = Offset.zero,
    this.benchLean = 0,
    this.pic,
    this.at = Rect.zero,
    this.picBefore,
    this.atBefore = Rect.zero,
    this.depth = 0,
    this.shown = 0,
  });

  final BaytRoom room;
  final BaytSun sun;

  /// The room before a change, and how far the new one has come (0..1).
  final BaytRoom? before;
  final double turn;

  /// Where the slab meets the wall, over the picture.
  final double slab;
  final BaytWord? word;

  /// From here down the wall lies in the open sun (0: nowhere).
  final double band;

  /// A window's light, its bars, and how far its shutters are down.
  final Rect window;
  final bool panes;
  final double cross;
  final double bar;
  final double shut;

  /// The low wall in front (its top; 0: none) with its bright edge, and the
  /// patch of light on it.
  final double ledge;
  final double lip;
  final Rect go;

  /// Where the next wall begins at the right (0: nowhere), and the door
  /// standing open there.
  final double corner;
  final double slit;

  /// A bench under the window: its back and its front edge.
  final Offset bench;
  final double benchLean;

  /// Who or what stands there, how far before the wall.
  final LookPic? pic;
  final Rect at;
  final LookPic? picBefore;
  final Rect atBefore;
  final double depth;

  /// How far it is lit wherever it stands (0..1).
  final double shown;
}

class BaytWallPainter extends CustomPainter {
  BaytWallPainter(
    this.wall,
    this.tiles, {
    this.moving = false,
    this.ratio = 1,
    this.still,
  });

  final BaytWall wall;
  final BaytTiles? tiles;

  /// While the sun or the paint moves it is drawn with fewer dots.
  final bool moving;
  final double ratio;

  /// Where it is kept while it stands still.
  final LookStill? still;

  @override
  void paint(Canvas canvas, Size size) {
    final w = wall;
    final tiles = this.tiles;
    if (tiles == null) return _still(canvas, size);
    final a = w.before ?? w.room, b = w.room;
    final side = BaytRoom.all[b.next];
    final turn = w.before == null ? 1.0 : w.turn;
    final shader = tiles.program.fragmentShader();
    var i = 0;
    final told = <double>[];
    void put(List<double> values) {
      told.addAll(values);
      for (final v in values) {
        shader.setFloat(i++, v);
      }
    }

    void tone(Color c) => put([c.r * c.r, c.g * c.g, c.b * c.b]);
    void rect(Rect r) => put([r.left, r.top, r.width, r.height]);
    void middle(Rect r) =>
        put([r.center.dx, r.center.dy, r.width / 2, r.height / 2]);

    put([size.width, size.height]);
    put([
      0,
      turn >= 1 ? size.width * 2 : turn * (size.width + 30) - 15,
      turn,
      w.corner,
    ]);
    for (final c in [
      a.shade,
      a.lit,
      a.low,
      b.shade,
      b.lit,
      b.low,
      side.shade,
      side.lit,
    ]) {
      tone(c);
    }
    rect(w.word?.box ?? Rect.zero);
    put([w.slab, w.sun.slant, w.sun.stretch, w.sun.soft]);
    put([w.sun.awayX, w.sun.awayY]);
    put(w.sun.warm);
    middle(w.window);
    put([.42, w.panes ? 1 : 0, w.cross, w.bar]);
    put([w.band, w.ledge, w.shut, w.slit]);
    put([w.bench.dx, w.bench.dy, w.benchLean, w.lip]);
    middle(w.go);
    final now = w.pic, was = w.picBefore;
    rect(was == null ? (now == null ? Rect.zero : w.at) : w.atBefore);
    rect(now == null ? Rect.zero : w.at);
    final print = now != null && !now.cut;
    put([
      w.depth * (print ? .12 : 1),
      print ? 5 : 0,
      was == null && now != null ? 1 : turn,
      w.shown,
    ]);
    final blank = BaytTiles.pixel;
    const q = FilterQuality.medium;
    shader
      ..setImageSampler(0, tiles.wall, filterQuality: FilterQuality.low)
      ..setImageSampler(
        1,
        w.word?.image ?? blank,
        filterQuality: FilterQuality.low,
      )
      ..setImageSampler(2, was?.image ?? now?.image ?? blank, filterQuality: q)
      ..setImageSampler(3, now?.image ?? blank, filterQuality: q);
    final paint = Paint()..shader = shader;
    if (still case final still? when !moving) {
      still.draw(
        canvas,
        size,
        ratio,
        LookKey(told, [tiles.wall, w.word?.image, was?.image, now?.image]),
        (canvas) => canvas.drawRect(Offset.zero & size, paint),
      );
    } else {
      LookPace.draw(
        canvas,
        Offset.zero & size,
        paint,
        ratio: ratio,
        dots: moving ? null : ratio,
      );
    }
    LookPace.spend(shader);
  }

  /// The same wall without the shader, standing still.
  void _still(Canvas canvas, Size size) {
    final w = wall, r = w.room;
    BaytBrush.wall(canvas, Offset.zero & size, r.shade, null);
    final end = w.ledge > 0 ? w.ledge : size.height;
    if (w.band > 0) {
      canvas.drawRect(
        Rect.fromLTRB(-9, w.band, size.width + 9, end + 9),
        Paint()
          ..color = r.lit
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 3),
      );
    }
    canvas.save();
    canvas.clipRect(
      Rect.fromLTRB(0, 0, size.width, w.bench.dx > 0 ? w.bench.dx : end),
    );
    if (w.window.width > 0 && w.shut < 1) {
      BaytBrush.sun(canvas, w.window, r.lit, null);
    }
    if (w.word case final word?) {
      canvas.drawImageRect(
        word.image,
        Rect.fromLTWH(
          0,
          0,
          word.image.width.toDouble(),
          word.image.height.toDouble(),
        ),
        word.box,
        Paint()
          ..filterQuality = FilterQuality.low
          ..colorFilter = ColorFilter.mode(r.lit, BlendMode.srcIn),
      );
    }
    if (w.pic case final p?) {
      BaytBrush.shade(
        canvas,
        p.image,
        w.at,
        r.shade,
        Offset(w.sun.awayX, w.sun.awayY) * w.depth * (p.cut ? 1 : .12),
        3,
      );
      canvas.drawImageRect(
        p.image,
        p.all,
        w.at,
        Paint()..filterQuality = FilterQuality.medium,
      );
    }
    canvas.restore();
    if (w.corner > 0) {
      canvas.drawRect(
        Rect.fromLTRB(w.corner, 0, size.width, end),
        Paint()..color = BaytRoom.all[r.next].shade,
      );
    }
    if (w.ledge > 0) {
      BaytBrush.low(
        canvas,
        Rect.fromLTRB(0, w.ledge, size.width, size.height),
        r,
        null,
      );
      if (w.go.width > 0) BaytBrush.sun(canvas, w.go, r.lit, null);
    }
  }

  @override
  bool shouldRepaint(BaytWallPainter old) =>
      old.wall != wall || old.tiles != tiles || old.moving != moving;
}

/// 311 The wall in its place: with few dots while it [moves], kept as a
/// picture while it stands still.
class BaytWallView extends StatefulWidget {
  const BaytWallView(this.wall, this.tiles, {super.key, this.moves = false});

  final BaytWall wall;
  final BaytTiles? tiles;
  final bool moves;

  @override
  State<BaytWallView> createState() => _BaytWallViewState();
}

class _BaytWallViewState extends State<BaytWallView> {
  final _still = LookStill();

  @override
  void dispose() {
    _still.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => RepaintBoundary(
    child: CustomPaint(
      painter: BaytWallPainter(
        widget.wall,
        widget.tiles,
        moving: widget.moves,
        ratio: MediaQuery.devicePixelRatioOf(context),
        still: _still,
      ),
    ),
  );
}
