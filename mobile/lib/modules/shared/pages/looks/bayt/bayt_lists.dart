import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../look_piece.dart';
import '../look_scene.dart';
import 'bayt_photo.dart';
import 'bayt_rooms.dart';
import 'bayt_scenes.dart';

/// Where a photo hangs: one with a background is a print, a little smaller.
Rect _place(LookPic pic, Rect room, Alignment at) =>
    pic.place(pic.cut ? room : room.deflate(10), at: at);

/// Its shade on the wall behind it.
void _shade(
  Canvas canvas,
  LookPic pic,
  Rect room,
  Color shade,
  Offset away, {
  Alignment at = Alignment.topCenter,
}) {
  final to = _place(pic, room, at);
  if (pic.cut) return BaytBrush.shade(canvas, pic.image, to, shade, away, 3);
  canvas.drawRect(
    to.inflate(5).shift(away * .16),
    Paint()
      ..color = shade
      ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 2),
  );
}

/// The photo itself, a print with its pale border.
void _hang(
  Canvas canvas,
  LookPic pic,
  Rect room, {
  Alignment at = Alignment.topCenter,
}) {
  final to = _place(pic, room, at);
  if (!pic.cut) {
    canvas.drawRect(to.inflate(5), Paint()..color = const Color(0xFFF3EBDF));
  }
  canvas.drawImageRect(
    pic.image,
    pic.all,
    to,
    Paint()..filterQuality = FilterQuality.medium,
  );
}

/// 311 The products pegged on a washing line before a wall in full sun;
/// what they are and what they cost is written on the low wall.
class BaytWashing extends StatefulWidget {
  const BaytWashing(this.a, {super.key});

  final LookSceneArgs a;

  @override
  State<BaytWashing> createState() => _BaytWashingState();
}

class _BaytWashingState extends State<BaytWashing>
    with LookPics<BaytWashing>, BaytTiled<BaytWashing> {
  late final _scroll = ScrollController()..addListener(_look);
  double _each = 1;
  double _wide = 0;
  (int, int)? _seen;

  /// Only the pieces that are seen, and the next ones, are looked at.
  void _look() {
    final items = widget.a.items;
    final at = _scroll.hasClients ? _scroll.offset : 0.0;
    final from = (at / _each).floor() - 1,
        to = ((at + _wide) / _each).ceil() + 1;
    final now = (from.clamp(0, items.length), to.clamp(0, items.length));
    if (now == _seen) return;
    _seen = now;
    want([for (final i in items.sublist(now.$1, now.$2)) i.imageUrl]);
  }

  @override
  void didUpdateWidget(BaytWashing old) {
    super.didUpdateWidget(old);
    _seen = null;
  }

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.a, room = BaytRoom.washing;
    if (a.items.isEmpty) return const SizedBox.shrink();
    final words = (a.title ?? '').trim();
    final ink = Color.lerp(room.shade, Colors.black, .44)!;
    final rope = a.topInset + (words.isEmpty ? 56.0 : 158.0);
    final high = a.height ?? rope + 438;
    return LayoutBuilder(
      builder: (context, box) {
        final w = box.maxWidth, n = a.items.length;
        _each = math.max(w < 600 ? w * .58 : 260.0, w / n);
        _wide = w;
        _look();
        return SizedBox(
          height: high,
          child: Stack(
            children: [
              Positioned.fill(
                child: RepaintBoundary(
                  child: CustomPaint(
                    painter: _Pegged(
                      scroll: _scroll,
                      pics: [for (final i in a.items) pic(i.imageUrl)],
                      each: _each,
                      room: room,
                      rope: rope,
                      rtl: Directionality.of(context) == TextDirection.rtl,
                      tiles: tiles,
                    ),
                  ),
                ),
              ),
              Positioned.fill(
                child: ListView.builder(
                  controller: _scroll,
                  scrollDirection: Axis.horizontal,
                  padding: EdgeInsets.zero,
                  itemExtent: _each,
                  itemCount: n,
                  itemBuilder: (context, i) {
                    final item = a.items[i];
                    return Semantics(
                      button: true,
                      child: GestureDetector(
                        key: ValueKey('look-item-${item.id}'),
                        behavior: HitTestBehavior.opaque,
                        onTap: () => a.onItem?.call(item.id),
                        child: Align(
                          alignment: Alignment.bottomCenter,
                          child: SizedBox(
                            height: 95,
                            child: Center(
                              child: Padding(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 10,
                                ),
                                child: _Said(item, a, size: 19, centred: true),
                              ),
                            ),
                          ),
                        ),
                      ),
                    );
                  },
                ),
              ),
              if (words.isNotEmpty)
                PositionedDirectional(
                  start: baytGutter(w),
                  end: w * .28,
                  top: a.topInset + 34,
                  height: 104,
                  child: IgnorePointer(
                    child: Align(
                      alignment: AlignmentDirectional.topStart,
                      child: FittedBox(
                        fit: BoxFit.scaleDown,
                        alignment: AlignmentDirectional.topStart,
                        child: ConstrainedBox(
                          constraints: BoxConstraints(maxWidth: w * .66),
                          child: Semantics(
                            header: true,
                            child: BaytPaint(
                              words,
                              face: a.face,
                              size: 36,
                              weight: FontWeight.w800,
                              color: ink,
                              height: 1.24,
                              lines: 2,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
            ],
          ),
        );
      },
    );
  }
}

/// An item's name and price as they are painted on a wall.
class _Said extends StatelessWidget {
  const _Said(this.item, this.a, {required this.size, this.centred = false});

  final LookItem item;
  final LookSceneArgs a;
  final double size;
  final bool centred;

  @override
  Widget build(BuildContext context) {
    TextStyle text(double size, [double opacity = 1]) => TextStyle(
      fontFamily: a.textFace.family,
      fontFamilyFallback: a.textFace.fallback,
      fontSize: size,
      height: 1.5,
      fontWeight: opacity < 1 ? FontWeight.w400 : FontWeight.w600,
      color: BaytRoom.paint.withValues(alpha: opacity),
    );
    return LayoutBuilder(
      builder: (context, box) => FittedBox(
        fit: BoxFit.scaleDown,
        alignment: centred
            ? Alignment.center
            : AlignmentDirectional.centerStart,
        child: ConstrainedBox(
          constraints: BoxConstraints(maxWidth: box.maxWidth),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: centred
                ? CrossAxisAlignment.center
                : CrossAxisAlignment.start,
            children: [
              BaytPaint(item.name, face: a.face, size: size, height: 1.5),
              if (item.price != null)
                Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Flexible(
                      child: Text(
                        item.price!,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: text(17),
                      ),
                    ),
                    if (item.wasPrice != null) ...[
                      const SizedBox(width: 10),
                      Flexible(
                        child: Text(
                          item.wasPrice!,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: text(14.5, .85).copyWith(
                            decoration: TextDecoration.lineThrough,
                            decorationColor: BaytRoom.paint,
                          ),
                        ),
                      ),
                    ],
                  ],
                ),
            ],
          ),
        ),
      ),
    );
  }
}

/// The wall, the line and what hangs on it, all of it as far as it is seen.
class _Pegged extends CustomPainter {
  _Pegged({
    required this.scroll,
    required this.pics,
    required this.each,
    required this.room,
    required this.rope,
    required this.rtl,
    required this.tiles,
  }) : super(repaint: scroll);

  final ScrollController scroll;
  final List<LookPic?> pics;
  final double each;
  final BaytRoom room;
  final double rope;
  final bool rtl;
  final BaytTiles? tiles;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width, h = size.height, n = pics.length;
    canvas.clipRect(Offset.zero & size);
    final gone = scroll.hasClients ? scroll.offset : 0.0;
    // Where the long wall begins, seen from here.
    final from = rtl ? w - n * each + gone : -gone;
    BaytBrush.wall(
      canvas,
      Offset.zero & size,
      room.lit,
      tiles,
      at: Offset(from, 0),
    );
    double sag(double x) {
      final k = (x - from) / (n * each);
      return rope + 30 * 4 * k * (1 - k);
    }

    final low = Rect.fromLTRB(0, h - 104, w, h);
    final seen = <(LookPic, Rect, Offset)>[];
    for (final (i, pic) in pics.indexed) {
      final x = from + (rtl ? n - 1 - i : i) * each;
      if (pic == null || x > w + 60 || x + each < -90) continue;
      final peg = Offset(x + each / 2, sag(x + each / 2));
      seen.add((
        pic,
        Rect.fromLTRB(x + each * .02, peg.dy - 6, x + each * .98, low.top - 46),
        peg,
      ));
    }
    canvas.save();
    canvas.clipRect(Rect.fromLTRB(0, 0, w, low.top + 4));
    for (final (pic, to, _) in seen) {
      _shade(canvas, pic, to, room.shade, const Offset(48, 60));
    }
    for (final (pic, to, _) in seen) {
      _hang(canvas, pic, to);
    }
    canvas.restore();
    final line = Path()..moveTo(-8, sag(-8));
    for (var x = 0.0; x <= w + 8; x += 8) {
      line.lineTo(x, sag(x));
    }
    canvas.drawPath(
      line,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3
        ..color = const Color(0xFFFBF1E2),
    );
    for (final (_, _, peg) in seen) {
      final box = Rect.fromLTWH(peg.dx - 5, peg.dy - 11, 10, 31);
      canvas
        ..drawRect(
          box.shift(const Offset(9, 8)),
          Paint()
            ..color = room.shade.withValues(alpha: .6)
            ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 1.5),
        )
        ..drawRect(
          box,
          Paint()
            ..shader = const LinearGradient(
              colors: [Color(0xFFB98A52), Color(0xFFE4BD8A), Color(0xFF93663A)],
              stops: [0, .45, 1],
            ).createShader(box),
        );
    }
    BaytBrush.low(canvas, low, room, tiles, at: Offset(from, 0));
  }

  @override
  bool shouldRepaint(_Pegged old) => true;
}

/// 311 The categories: each has a wall of its own in another room, one band
/// of sun across it.
class BaytWalls extends StatefulWidget {
  const BaytWalls(this.a, {super.key});

  final LookSceneArgs a;

  @override
  State<BaytWalls> createState() => _BaytWallsState();
}

class _BaytWallsState extends State<BaytWalls> with BaytTiled<BaytWalls> {
  // The rooms in the order the house shows them.
  static const _order = [2, 3, 4, 0, 5, 6, 1, 7];

  @override
  Widget build(BuildContext context) {
    final a = widget.a, n = a.items.length;
    if (n == 0) return const SizedBox.shrink();
    return LayoutBuilder(
      builder: (context, box) {
        final w = box.maxWidth;
        final per = math.min(n, w < 600 ? 2 : 4),
            high = w < 600 ? w * .68 : w * .4;
        final rows = (n / per).ceil();
        return Column(
          children: [
            for (var r = 0; r < rows; r++)
              SizedBox(
                height: a.height != null ? a.height! / rows : high,
                child: Row(
                  children: [
                    // What is left of the last row shares its width.
                    for (var i = r * per; i < math.min(n, (r + 1) * per); i++)
                      Expanded(child: _wall(a, i)),
                  ],
                ),
              ),
          ],
        );
      },
    );
  }

  Widget _wall(LookSceneArgs a, int i) {
    final item = a.items[i];
    return Semantics(
      button: true,
      child: GestureDetector(
        key: ValueKey('look-item-${item.id}'),
        behavior: HitTestBehavior.opaque,
        onTap: () => a.onItem?.call(item.id),
        child: LookPicBuilder(
          item.imageUrl,
          (context, pic) => RepaintBoundary(
            child: CustomPaint(
              painter: _Bay(pic, BaytRoom.all[_order[i % 8]], i, tiles),
              child: Align(
                alignment: AlignmentDirectional.bottomStart,
                child: SizedBox(
                  height: 54,
                  child: Padding(
                    padding: const EdgeInsetsDirectional.fromSTEB(16, 0, 12, 4),
                    child: Align(
                      alignment: AlignmentDirectional.centerStart,
                      child: _Said(item, a, size: 18),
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
}

class _Bay extends CustomPainter {
  const _Bay(this.pic, this.room, this.at, this.tiles);

  final LookPic? pic;
  final BaytRoom room;
  final int at;
  final BaytTiles? tiles;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width, h = size.height;
    canvas.clipRect(Offset.zero & size);
    BaytBrush.wall(
      canvas,
      Offset.zero & size,
      room.shade,
      tiles,
      at: Offset(70.0 * at, 0),
    );
    // The band stands a little higher on every other wall.
    final top = h * (at % 4 == 1 || at % 4 == 2 ? .04 : .10);
    final sun = Rect.fromLTRB(-20, top, w + 20, top + h * .69);
    BaytBrush.sun(canvas, sun, room.lit, tiles, lean: 0);
    final p = pic;
    if (p == null) return;
    final to = Rect.fromLTRB(w * .17, h * .14, w * .83, h * .66);
    // Its shade is only seen where the sun lies.
    canvas
      ..save()
      ..clipRect(sun);
    _shade(
      canvas,
      p,
      to,
      room.shade,
      Offset(w * .125, w * .15),
      at: Alignment.center,
    );
    canvas.restore();
    _hang(canvas, p, to, at: Alignment.center);
  }

  @override
  bool shouldRepaint(_Bay old) =>
      old.pic != pic || old.tiles != tiles || old.room != room || old.at != at;
}
