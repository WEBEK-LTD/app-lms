import 'dart:async';
import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import '../dolab/look_photos.dart';
import '../dye_bath.dart';
import '../look_piece.dart';
import '../look_scene.dart';
import 'koshk_hero.dart';
import 'koshk_ink.dart';

/// 311 The shelf: a dense, uneven wall of packets, each printed in the inks
/// of its own piece, every fifth as wide as two.
class KoshkShelf extends StatelessWidget {
  const KoshkShelf(this.a, {super.key});

  final LookSceneArgs a;

  @override
  Widget build(BuildContext context) {
    final items = a.items;
    if (items.isEmpty) return const SizedBox.shrink();
    return LayoutBuilder(
      builder: (context, box) {
        final w = box.maxWidth;
        final across = w < 560 ? 2 : (w / 230).floor().clamp(3, 5);
        final cell = w / across, low = cell * 1.25;
        final rows = <Widget>[];
        for (var i = 0; i < items.length;) {
          final left = items.length - i;
          // One alone fills its line: no hole is left in the wall.
          if (across == 2 && (rows.length % 3 == 1 || left == 1)) {
            rows.add(_line([(items[i], i)], w, w * .92, 1));
            i++;
          } else {
            final n = math.min(across, left);
            rows.add(
              _line(
                [for (var k = 0; k < n; k++) (items[i + k], i + k)],
                w,
                low,
                n == across || n > 1 ? n : across,
              ),
            );
            i += n;
          }
        }
        return Column(children: rows);
      },
    );
  }

  Widget _line(
    List<(LookItem, int)> items,
    double w,
    double tall,
    int across,
  ) => SizedBox(
    height: tall,
    child: Row(
      mainAxisAlignment: MainAxisAlignment.start,
      children: [
        for (final (item, i) in items)
          SizedBox(
            width: w / across,
            height: tall,
            child: _Packet(item, a, which: i, large: across == 1 && w < 560),
          ),
      ],
    ),
  );
}

/// One packet: its ink, its piece and the second plate behind it, a still of
/// the film, its name and its price.
class _Packet extends StatefulWidget {
  const _Packet(this.item, this.a, {required this.which, required this.large});

  final LookItem item;
  final LookSceneArgs a;
  final int which;
  final bool large;

  @override
  State<_Packet> createState() => _PacketState();
}

class _PacketState extends State<_Packet> with ScenePhotos, FoldedCloth {
  ui.FragmentProgram? _program;

  @override
  int get photoWidth => widget.large ? 900 : 560;

  @override
  ScenePhoto printed(ScenePhoto photo) => photo.print(paper: Riso.paper);

  @override
  void initState() {
    super.initState();
    unawaited(_load());
  }

  Future<void> _load() async {
    try {
      final program = await LookShaders.of(Riso.shader);
      if (mounted) setState(() => _program = program);
    } catch (_) {}
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    listenTo([widget.item.imageUrl]);
  }

  @override
  void didUpdateWidget(_Packet old) {
    super.didUpdateWidget(old);
    listenTo([widget.item.imageUrl]);
  }

  @override
  Widget build(BuildContext context) {
    final item = widget.item, a = widget.a;
    // Without a photo the inks take turns.
    final photo = shown(
      item.imageUrl,
      const [
        Color(0xFF3B281E),
        Color(0xFF1C4032),
        Color(0xFFF2F0EC),
        Color(0xFFA9743A),
      ][widget.which % 4],
    );
    final plates = Plates.of(photo?.mean ?? Riso.paper);
    final large = widget.large, program = _program;
    final still = program == null ? null : stillFilm(program, widget.which);
    return Semantics(
      button: true,
      child: GestureDetector(
        key: ValueKey('look-item-${item.id}'),
        behavior: HitTestBehavior.opaque,
        onTap: () => a.onItem?.call(item.id),
        child: LayoutBuilder(
          builder: (context, box) {
            final w = box.maxWidth, k = large ? 1.3 : 1.0;
            final price = large ? 104.0 : math.min(w * .32, 72.0);
            return ClipRect(
              child: Stack(
                children: [
                  Positioned.fill(
                    child: RepaintBoundary(
                      child: CustomPaint(
                        painter: _PacketPainter(
                          plates,
                          photo,
                          still,
                          w * .1,
                          48 * k,
                        ),
                      ),
                    ),
                  ),
                  PositionedDirectional(
                    start: 14,
                    end: 14,
                    top: large ? 18 : 14,
                    child: Text(
                      item.name,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      textScaler: MediaQuery.textScalerOf(context)
                          .clamp(maxScaleFactor: 1.3),
                      style:
                          Riso.poster(
                            a.face,
                            large ? 25 : 18,
                            plates.on,
                            height: 1.2,
                          ).copyWith(
                            decoration: TextDecoration.underline,
                            decorationColor: plates.on,
                          ),
                    ),
                  ),
                  if ((item.price ?? '').isNotEmpty)
                    Positioned(
                      // The light falls right: the sticker sits in it.
                      right: 10,
                      bottom: large ? 18 : 12,
                      width: price,
                      height: price,
                      child: PriceSticker(
                        price: item.price!,
                        was: item.wasPrice,
                        size: price,
                        face: a.face,
                        small: a.textFace,
                        color: plates.sticker,
                        turn: -6,
                      ),
                    ),
                ],
              ),
            );
          },
        ),
      ),
    );
  }
}

class _PacketPainter extends CustomPainter {
  _PacketPainter(this.plates, this.photo, this.film, this.side, this.head);

  final Plates plates;
  final ScenePhoto? photo;
  final ui.Image? film;
  final double side, head;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawRect(Offset.zero & size, Paint()..color = plates.ground);
    final box = Rect.fromLTRB(side, head, size.width - side, size.height - 26);
    canvas
      ..save()
      ..translate(box.left, box.top);
    PlatePainter(photo, plates.second).paint(canvas, box.size);
    canvas.restore();
    final f = film;
    if (f == null) return;
    final w = f.width.toDouble(), h = f.height.toDouble();
    canvas.drawImageRect(
      f,
      Rect.fromLTWH(0, 0, w, h),
      Offset.zero & size,
      Paint()..filterQuality = FilterQuality.medium,
    );
  }

  @override
  bool shouldRepaint(_PacketPainter old) =>
      old.photo != photo ||
      old.film != film ||
      old.plates.ground != plates.ground;
}

/// 311 The categories set like a poster in wood type: every name as wide as
/// its line, each with a bottle cap that rolls as the page goes by.
class KoshkCaps extends StatelessWidget {
  const KoshkCaps(this.a, {super.key});

  final LookSceneArgs a;

  @override
  Widget build(BuildContext context) {
    if (a.items.isEmpty) return const SizedBox.shrink();
    return LayoutBuilder(
      builder: (context, box) {
        final wide = box.maxWidth >= 640;
        final w = box.maxWidth - 32, line = wide ? (w - 40) / 2 : w;
        final title = (a.title ?? '').trim();
        final rows = [
          for (final (i, item) in a.items.indexed)
            _Cap(
              item,
              a,
              width: line,
              turned: i.isOdd && !wide,
              ring: const [Riso.red, Riso.blue, Riso.paper][i % 3],
              which: i,
            ),
        ];
        final fit = title.isEmpty
            ? null
            : FitText.of(
                title,
                Riso.poster(a.face, 100, Riso.black),
                width: w,
                maxSize: 74,
              );
        return ColoredBox(
          color: Riso.yolk,
          child: Padding(
            padding: const EdgeInsets.fromLTRB(16, 26, 16, 26),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (fit != null)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 16),
                    child: Semantics(
                      header: true,
                      label: title,
                      excludeSemantics: true,
                      child: Text(
                        fit.lines.join('\n'),
                        softWrap: false,
                        textScaler: TextScaler.noScaling,
                        style: Riso.poster(
                          a.face,
                          fit.size,
                          Riso.black,
                          height: 1.02,
                        ),
                      ),
                    ),
                  ),
                Wrap(spacing: 40, runSpacing: 6, children: rows),
              ],
            ),
          ),
        );
      },
    );
  }
}

class _Cap extends StatefulWidget {
  const _Cap(
    this.item,
    this.a, {
    required this.width,
    required this.turned,
    required this.ring,
    required this.which,
  });

  final LookItem item;
  final LookSceneArgs a;
  final double width;
  final bool turned;
  final Color ring;
  final int which;

  @override
  State<_Cap> createState() => _CapState();
}

class _CapState extends State<_Cap> with ScenePhotos {
  ScrollPosition? _scroll;

  @override
  int get photoWidth => 480;

  @override
  ScenePhoto printed(ScenePhoto photo) =>
      photo.print(paper: widget.ring, ratio: 1, margin: 0, foot: 0);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    listenTo([widget.item.imageUrl]);
    _scroll = MediaQuery.disableAnimationsOf(context)
        ? null
        : Scrollable.maybeOf(context)?.position;
  }

  @override
  void didUpdateWidget(_Cap old) {
    super.didUpdateWidget(old);
    listenTo([widget.item.imageUrl]);
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.a, name = widget.item.name, w = widget.width;
    // The name and a cap as high as its letters fill the line.
    const probe = 100.0;
    final t = TextPainter(
      text: TextSpan(text: name, style: Riso.poster(a.face, probe, Riso.blue)),
      textDirection: Directionality.of(context),
      maxLines: 1,
    )..layout();
    final em = t.width / probe + 1.12;
    t.dispose();
    final size = math.min(w * .99 / em, w * .36);
    final row = [
      Flexible(
        child: Padding(
          padding: EdgeInsets.only(top: size * .1),
          child: Text(
            name,
            maxLines: 1,
            softWrap: false,
            overflow: TextOverflow.visible,
            textScaler: TextScaler.noScaling,
            style: Riso.poster(a.face, size, Riso.blue),
          ),
        ),
      ),
      SizedBox.square(
        dimension: size,
        child: RepaintBoundary(
          child: CustomPaint(
            painter: _CapPainter(
              photoOf(widget.item.imageUrl),
              widget.ring,
              _scroll,
              widget.turned ? -1 : 1,
            ),
          ),
        ),
      ),
    ];
    return Semantics(
      button: true,
      child: GestureDetector(
        key: ValueKey('look-item-${widget.item.id}'),
        behavior: HitTestBehavior.opaque,
        onTap: () => a.onItem?.call(widget.item.id),
        child: SizedBox(
          width: w,
          height: math.max(48, size * 1.12),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: widget.turned ? row.reversed.toList() : row,
          ),
        ),
      ),
    );
  }
}

/// A crown cork: a crimped rim of painted tin, the piece under lacquer.
class _CapPainter extends CustomPainter {
  _CapPainter(this.photo, this.ring, this.scroll, this.way)
    : super(repaint: scroll);

  final ScenePhoto? photo;
  final Color ring;
  final ScrollPosition? scroll;
  final int way;

  static const _teeth = 21;

  @override
  void paint(Canvas canvas, Size size) {
    final r = size.width / 2, s = scroll;
    final rolled = s != null && s.hasPixels ? s.pixels / (r * 4) * way : 0.0;
    final rim = Path();
    for (var i = 0; i <= _teeth * 8; i++) {
      final a = i / (_teeth * 8) * 2 * math.pi;
      final d = r * (.955 + .042 * math.cos(a * _teeth));
      final p = Offset(math.cos(a) * d, math.sin(a) * d);
      i == 0 ? rim.moveTo(p.dx, p.dy) : rim.lineTo(p.dx, p.dy);
    }
    rim.close();
    canvas
      ..save()
      ..translate(r, r)
      ..drawPath(
        rim.shift(Offset(r * .05, r * .09)),
        Paint()
          ..color = const Color(0x6B14110F)
          ..maskFilter = MaskFilter.blur(BlurStyle.normal, r * .05),
      )
      ..save()
      ..rotate(rolled * .5)
      ..drawPath(rim, Paint()..color = ring);
    // Every tooth has a lit side and a dark one.
    canvas
      ..save()
      ..clipPath(rim);
    for (var i = 0; i < _teeth; i++) {
      final a = (i + .5) / _teeth * 2 * math.pi;
      Offset at(double b, double d) =>
          Offset(math.cos(b), math.sin(b)) * (r * d);
      Paint line(Color c, double w) => Paint()
        ..color = c
        ..strokeWidth = r * w;
      canvas
        ..drawLine(at(a, .8), at(a, 1), line(const Color(0x5C000000), .055))
        ..drawLine(
          at(a + .11, .82),
          at(a + .11, 1),
          line(const Color(0x73FFFFFF), .04),
        );
    }
    canvas.restore();
    final face = r * .81;
    canvas
      ..drawCircle(
        Offset.zero,
        face * 1.03,
        Paint()..color = const Color(0x52000000),
      )
      ..drawCircle(Offset.zero, face, Paint()..color = ring);
    final p = photo;
    if (p != null) {
      final w = p.image.width.toDouble(), h = p.image.height.toDouble();
      final good = Paint()..filterQuality = FilterQuality.medium;
      if (p.cut) {
        final from = Rect.fromLTRB(
          p.ink.left * w,
          p.ink.top * h,
          p.ink.right * w,
          p.ink.bottom * h,
        );
        final k = math.min(face * 2.1 / from.width, face * 2.1 / from.height);
        final to = Rect.fromCenter(
          center: Offset(0, -face * .06),
          width: from.width * k,
          height: from.height * k,
        );
        canvas
          ..drawImageRect(
            p.image,
            from,
            to.shift(Offset(r * .03, r * .055)),
            Paint()
              ..filterQuality = FilterQuality.medium
              ..colorFilter = const ColorFilter.mode(
                Color(0x6114110F),
                BlendMode.srcIn,
              ),
          )
          ..drawImageRect(p.image, from, to, good);
      } else {
        canvas
          ..save()
          ..clipPath(
            Path()..addOval(Rect.fromCircle(center: Offset.zero, radius: face)),
          )
          ..drawImageRect(
            p.image,
            Rect.fromLTWH(0, 0, w, h),
            Rect.fromCircle(center: Offset.zero, radius: face),
            good,
          )
          ..restore();
      }
    }
    canvas
      ..restore()
      // The lacquer's light stays where the light is.
      ..drawCircle(
        Offset.zero,
        face,
        Paint()
          ..shader = ui.Gradient.radial(
            Offset.zero,
            face,
            const [Color(0x00000000), Color(0x00000000), Color(0x38000000)],
            const [0, .84, 1],
          ),
      )
      ..save()
      ..translate(-face * .32, -face * .58)
      ..scale(1, .62)
      ..drawCircle(
        Offset.zero,
        face * .62,
        Paint()
          ..shader = ui.Gradient.radial(Offset.zero, face * .62, const [
            Color(0x73FFFFFF),
            Color(0x00FFFFFF),
          ]),
      )
      ..restore()
      ..restore();
  }

  @override
  bool shouldRepaint(_CapPainter old) =>
      old.photo != photo || old.ring != ring || old.scroll != scroll;
}
