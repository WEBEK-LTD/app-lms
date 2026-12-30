import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';

import '../../../../../core/theme/app_theme.dart' show overlayStyleOn;
import '../dolab/look_bake.dart';
import '../dolab/look_photos.dart';
import '../look_face.dart';
import '../look_piece.dart';
import '../look_scene.dart';
import 'koshk_film.dart';
import 'koshk_hero.dart';
import 'koshk_ink.dart';

Widget _word(
  String text,
  FitText fit,
  LookFace face,
  Color color, {
  TextAlign? align,
}) => Semantics(
  header: true,
  child: Text(
    text,
    maxLines: 1,
    softWrap: false,
    overflow: TextOverflow.visible,
    textAlign: align,
    textScaler: TextScaler.noScaling,
    style: Riso.poster(face, fit.size, color),
  ),
);

/// 311 The shop's top: its word in black on red, and the colours as one
/// printed strip under it.
class KoshkShop extends StatelessWidget {
  const KoshkShop(this.a, {super.key});

  final LookSceneArgs a;

  @override
  Widget build(BuildContext context) {
    final title = (a.title ?? '').trim();
    final dyes = a.piece?.dyes ?? const <LookDye>[];
    final strip = dyes.length > 1 ? 68.0 : 0.0;
    return LayoutBuilder(
      builder: (context, box) {
        final w = box.maxWidth;
        final fit = title.isEmpty
            ? null
            : FitText.of(
                title,
                Riso.poster(a.face, 100, Riso.black),
                width: w - 36,
                maxSize: math.min(w * .36, 170),
                lines: 1,
              );
        final height =
            a.height ?? a.topInset + (fit == null ? 18 : fit.size + 34) + strip;
        return SizedBox(
          height: height,
          child: Stack(
            clipBehavior: Clip.hardEdge,
            children: [
              Baked.surface(
                shader: Riso.shader,
                id: 'red',
                size: Size(w, height),
                paint: (canvas, s, p) =>
                    layInk(canvas, p, Offset.zero & s, Riso.red),
              ),
              if (fit != null)
                PositionedDirectional(
                  start: 18,
                  end: 18,
                  top: a.topInset + 12,
                  child: _word(title, fit, a.face, Riso.black),
                ),
              if (strip > 0)
                Positioned(
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: strip,
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      for (final (i, d) in dyes.indexed)
                        Expanded(child: _patch(d, i, a, foot: i == a.dye)),
                    ],
                  ),
                ),
            ],
          ),
        );
      },
    );
  }

  static Widget _patch(
    LookDye d,
    int i,
    LookSceneArgs a, {
    required bool foot,
  }) => Semantics(
    button: true,
    selected: foot,
    label: d.name,
    child: GestureDetector(
      key: ValueKey('look-dye-${d.key}'),
      behavior: HitTestBehavior.opaque,
      onTap: () {
        unawaited(HapticFeedback.selectionClick());
        a.onDye?.call(i);
      },
      child: CustomPaint(painter: _PatchPainter(d.color, foot: foot)),
    ),
  );
}

class _PatchPainter extends CustomPainter {
  _PatchPainter(this.color, {required this.foot});

  final Color color;
  final bool foot;

  @override
  void paint(Canvas canvas, Size size) {
    final r = Offset.zero & size;
    canvas.drawRect(
      Rect.fromLTRB(-.5, 0, r.right + .5, r.bottom),
      Paint()..color = color,
    );
    if (foot) {
      canvas.drawRect(
        Rect.fromLTRB(-.5, r.bottom - 8, r.right + .5, r.bottom),
        Paint()..color = Riso.black,
      );
    }
  }

  @override
  bool shouldRepaint(_PatchPainter old) =>
      old.color != color || old.foot != foot;
}

/// 311 The bag's top: its word as wide as the page, and the thin striped bag
/// of every street shop, taken by the wind.
class KoshkCart extends StatefulWidget {
  const KoshkCart(this.a, {super.key});

  final LookSceneArgs a;

  @override
  State<KoshkCart> createState() => _KoshkCartState();
}

class _KoshkCartState extends State<KoshkCart>
    with SingleTickerProviderStateMixin {
  late final Ticker _ticker = createTicker(_tick);
  final _clock = ValueNotifier<int>(0);
  double _push = -99;

  void _tick(Duration d) => _clock.value = d.inMilliseconds * 12 ~/ 1000;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final on =
        !MediaQuery.disableAnimationsOf(context) &&
        TickerMode.valuesOf(context).enabled;
    if (on && !_ticker.isActive) unawaited(_ticker.start());
    if (!on && _ticker.isActive) _ticker.stop();
  }

  @override
  void dispose() {
    _ticker.dispose();
    _clock.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.a, title = (a.title ?? '').trim();
    return LayoutBuilder(
      builder: (context, box) {
        final w = box.maxWidth;
        final fit = title.isEmpty
            ? null
            : FitText.of(
                title,
                Riso.poster(a.face, 100, Riso.black),
                width: w - 36,
                maxSize: math.min(w * .345, 170),
                lines: 1,
              );
        final word = fit == null ? 14.0 : fit.size * .98 + 8;
        final height = a.height ?? a.topInset + word + 244;
        final tall = math.min(height - a.topInset - word - 22, 260.0);
        return SizedBox(
          height: height,
          child: Stack(
            clipBehavior: Clip.hardEdge,
            children: [
              Baked.surface(
                shader: Riso.shader,
                id: 'red',
                size: Size(w, height),
                paint: (canvas, s, p) =>
                    layInk(canvas, p, Offset.zero & s, Riso.red),
              ),
              if (fit != null)
                PositionedDirectional(
                  start: 18,
                  end: 18,
                  top: a.topInset + 4,
                  child: _word(title, fit, a.face, Riso.black),
                ),
              Positioned(
                left: w / 2 - tall * .5,
                top: a.topInset + word,
                width: tall,
                height: tall,
                child: GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  excludeFromSemantics: true,
                  onTap: () => _push = _clock.value.toDouble(),
                  child: RepaintBoundary(
                    child: CustomPaint(
                      painter: _SackPainter(_clock, () => _push),
                    ),
                  ),
                ),
              ),
              Positioned(
                left: 0,
                right: 0,
                bottom: 0,
                height: 9,
                child: CustomPaint(painter: TeethPainter(a.page)),
              ),
            ],
          ),
        );
      },
    );
  }
}

class _SackPainter extends CustomPainter {
  _SackPainter(this.clock, this.push) : super(repaint: clock);

  final ValueNotifier<int> clock;
  final double Function() push;

  static final _shape = _read(
    'M58 214C60 203 64 173 70 150C76 127 87 99 96 78C105 57 115 34 124 22C133 10 141 8 150 8C159 8 171 11 178 20'
    'C185 29 189 43 190 60C191 77 187 102 186 120C185 138 181 154 184 170C187 186 195 203 206 214C217 225 236 233 252 238'
    'C268 243 284 244 300 244C316 244 332 243 348 238C364 233 383 225 394 214C405 203 413 186 416 170C419 154 415 138 414 120'
    'C413 102 409 77 410 60C411 43 415 29 422 20C429 11 441 8 450 8C459 8 467 10 476 22C485 34 495 57 504 78'
    'C513 99 524 127 530 150C536 173 536 195 540 214C544 234 550 249 554 267C563 310 571 400 571 478C571 560 562 620 549 689'
    'C546 707 546 734 539 742C532 750 516 735 505 735C494 736 483 742 472 744C440 750 370 752 303 752C240 752 170 750 135 744'
    'C124 742 113 736 101 735C90 735 75 750 68 742C60 734 61 707 57 689C44 620 33 560 33 478C33 400 41 310 49 267C52 249 57 223 58 214Z',
  );
  static final _inside = Path()
    ..moveTo(206, 214)
    ..quadraticBezierTo(300, 190, 394, 214)
    ..quadraticBezierTo(348, 238, 300, 244)
    ..quadraticBezierTo(252, 238, 206, 214)
    ..close();
  static final _light = _read(
    'M104 246C120 305 117 386 94 456C101 392 104 318 104 246ZM178 268C188 302 196 341 190 388C188 351 184 311 178 268Z'
    'M476 262C489 328 499 419 490 498C488 426 483 341 476 262ZM428 262C420 289 418 326 424 358C423 329 425 294 428 262Z'
    'M236 560C256 586 271 616 280 652C270 624 255 593 236 560ZM364 520C350 562 348 620 358 670C357 624 359 570 364 520Z'
    'M92 590C103 616 108 646 108 682C105 654 99 623 92 590Z',
  );
  static final _folds = _read(
    'M170 196C148 246 137 296 136 346M150 210C125 245 106 279 92 314M196 214C205 256 207 298 202 340M430 200C453 253 466 305 470 358'
    'M452 214C476 245 495 275 508 306M404 214C394 251 391 289 394 326M120 470C120 510 135 549 164 588M486 452C490 502 478 552 450 602'
    'M300 640C337 660 357 680 360 700M188 668C211 683 224 697 228 712',
  );
  static final _stripes = [for (var i = 0; i < 9; i++) _stripe(i)];

  /// The page's own few drawing words: M, L, C and Z with plain numbers.
  static Path _read(String d) {
    final path = Path();
    for (final m in RegExp(r'([MLCZ])([^MLCZ]*)').allMatches(d)) {
      final n = [
        for (final x in RegExp(r'-?[\d.]+').allMatches(m[2]!))
          double.parse(x[0]!),
      ];
      switch (m[1]) {
        case 'M':
          path.moveTo(n[0], n[1]);
        case 'L':
          path.lineTo(n[0], n[1]);
        case 'C':
          path.cubicTo(n[0], n[1], n[2], n[3], n[4], n[5]);
        default:
          path.close();
      }
    }
    return path;
  }

  /// One upright stripe: it follows both sides of the bag.
  static Path _stripe(int i) {
    const rows = [
      (-4.0, 115.0, 485.0),
      (214.0, 58.0, 545.0),
      (488.0, 33.0, 571.0),
      (762.0, 72.0, 535.0),
    ];
    double at(int row, double t) =>
        rows[row].$2 + (rows[row].$3 - rows[row].$2) * t;
    final a = i / 8.55, b = a + .062;
    final path = Path()..moveTo(at(0, a), -4);
    void down(double t) {
      path
        ..quadraticBezierTo(
          at(1, t) + (at(0, t) - at(1, t)) * .3,
          130,
          at(1, t),
          214,
        )
        ..cubicTo(at(2, t), 330, at(2, t), 420, at(2, t), 488)
        ..cubicTo(
          at(2, t),
          580,
          at(3, t) + (at(2, t) - at(3, t)) * .5,
          680,
          at(3, t),
          762,
        );
    }

    down(a);
    path.lineTo(at(3, b), 762);
    path
      ..cubicTo(
        at(3, b) + (at(2, b) - at(3, b)) * .5,
        680,
        at(2, b),
        580,
        at(2, b),
        488,
      )
      ..cubicTo(at(2, b), 420, at(2, b), 330, at(1, b), 214)
      ..quadraticBezierTo(
        at(1, b) + (at(0, b) - at(1, b)) * .3,
        130,
        at(0, b),
        -4,
      )
      ..close();
    return path;
  }

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.height / 800, t = clock.value / 12;
    // Twelve pictures a second: it swings, leans and fills.
    final since = (clock.value - push()) / 12;
    final knock = since >= 0 && since < 1.6
        ? math.sin(since * 9) * math.exp(-since * 2.4) * .22
        : 0.0;
    final wind =
        math.sin(t * 1.5) * .10 + math.sin(t * 2.9 + 1) * .035 + .05 + knock;
    canvas
      ..save()
      ..translate(size.width / 2, 12)
      ..rotate(-wind)
      ..skew(math.sin(t * 2.1 + .6) * .05, 0)
      ..scale(s * (1 + .02 * math.sin(t * 2.6)), s)
      ..translate(-300, -10)
      ..save()
      ..translate(12, 15)
      ..drawPath(_shape, Paint()..color = const Color(0x4214110F))
      ..restore()
      ..drawPath(_shape, Paint()..color = Riso.paper)
      ..save()
      ..clipPath(_shape);
    final blue = Paint()..color = Riso.blue;
    for (final p in _stripes) {
      canvas.drawPath(p, blue);
    }
    canvas
      ..drawPath(_shape, Paint()..color = const Color(0x21FFFAF0))
      ..drawPath(_light, Paint()..color = const Color(0x9EFFFFFF))
      ..restore()
      ..drawPath(
        _inside,
        Paint()..color = Color.alphaBlend(const Color(0x8014110F), Riso.red),
      );
    Paint line(double w) => Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = w
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round
      ..color = Riso.black;
    canvas
      ..drawPath(_folds, line(3.4))
      ..drawPath(_shape, line(6))
      ..drawPath(_inside, line(4))
      ..restore();
  }

  @override
  bool shouldRepaint(_SackPainter old) => false;
}

/// 311 The product's stage: the packet it is sold in, printed in the inks of
/// its dye. Its price is the sticker that opens it; the colours are one
/// strip under it.
class KoshkPacket extends StatefulWidget {
  const KoshkPacket(this.a, {super.key});

  final LookSceneArgs a;

  @override
  State<KoshkPacket> createState() => _KoshkPacketState();
}

class _KoshkPacketState extends State<KoshkPacket>
    with ScenePhotos, FoldedCloth {
  final _packet = GlobalKey<WrappedState>();

  @override
  int get photoWidth => 1100;

  @override
  ScenePhoto printed(ScenePhoto photo) => photo.print(paper: Riso.paper);

  List<LookDye> get _dyes => widget.a.piece?.dyes ?? const [];

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    listenTo(_dyes.map((d) => d.imageUrl));
  }

  @override
  void didUpdateWidget(KoshkPacket old) {
    super.didUpdateWidget(old);
    listenTo(_dyes.map((d) => d.imageUrl));
    if (old.a.dye != widget.a.dye) _packet.currentState?.reprint();
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.a, p = a.piece;
    if (p == null) return const SizedBox.shrink();
    final dyes = _dyes, on = a.dye.clamp(0, math.max<int>(0, dyes.length - 1));
    final dye = dyes.isEmpty ? null : dyes[on];
    final plates = Plates.of(dye?.color ?? Riso.paper);
    final title = (a.title ?? '').trim();
    final many = dyes.length > 1;
    final scaler = MediaQuery.textScalerOf(context).clamp(maxScaleFactor: 1.3);
    final under = many ? 78 + scaler.scale(18) * 1.5 : 0.0;
    return LayoutBuilder(
      builder: (context, box) {
        final w = box.maxWidth;
        final fit = title.isEmpty
            ? null
            : FitText.of(
                title,
                Riso.poster(a.face, 100, Riso.black),
                width: w - 32,
                maxSize: math.min(w * .2, 110),
                lines: 1,
              );
        final word = fit == null ? 0.0 : fit.size + 6;
        final height =
            a.height ?? a.topInset + word + math.min(w * .84, 520) + 6 + under;
        final sheet = Size(w, height - a.topInset - word - under);
        final d = (sheet.height * .32).clamp(84.0, 132.0);
        final seal = Offset(w - 13 - d / 2, sheet.height - 16 - d / 2);
        final photo = shown(dye?.imageUrl, dye?.color ?? Riso.black);
        final ground = plates.ground == Riso.paper ? Riso.yolk : Riso.paper;
        final top = SizedBox(
          height: height,
          child: Stack(
            clipBehavior: Clip.hardEdge,
            children: [
              Baked.surface(
                shader: Riso.shader,
                id: (plates.ground, ground, under),
                size: Size(w, height),
                paint: (canvas, s, program) {
                  layInk(
                    canvas,
                    program,
                    Rect.fromLTWH(0, 0, w, height - under),
                    plates.ground,
                  );
                  if (under > 0) {
                    layInk(
                      canvas,
                      program,
                      Rect.fromLTWH(0, height - under, w, under),
                      ground,
                    );
                  }
                },
              ),
              if (fit != null)
                PositionedDirectional(
                  start: 16,
                  end: 16,
                  top: a.topInset + 2,
                  child: _word(title, fit, a.face, plates.words),
                ),
              if (many)
                Positioned(
                  left: 16,
                  right: 16,
                  bottom: 0,
                  height: under,
                  child: _strip(dyes, on, scaler),
                ),
              Positioned(
                left: 0,
                top: a.topInset + word,
                child: Wrapped(
                  key: _packet,
                  size: sheet,
                  seal: seal,
                  radius: d / 2,
                  seed: 3.4,
                  band: 13,
                  bleed: 30,
                  label: p.price,
                  stickerId: (
                    p.price,
                    p.wasPrice,
                    plates.sticker,
                    d,
                    a.face,
                    a.textFace,
                  ),
                  sticker: (canvas) => _price(canvas, p, d, plates.sticker),
                  builder: (context, clock, {required sealed}) => Stack(
                    children: [
                      Positioned(
                        left: 20,
                        right: 20 + w * .02,
                        top: 18,
                        bottom: 28,
                        child: Semantics(
                          image: true,
                          label: p.name,
                          child: GestureDetector(
                            onTap: a.onOpen,
                            child: Stamp(
                              clock: clock,
                              since: () =>
                                  math.max(clock.opened, clock.printed),
                              kind: clock.printed > clock.opened
                                  ? StampKind.drop
                                  : StampKind.free,
                              child: RepaintBoundary(
                                child: CustomPaint(
                                  size: Size.infinite,
                                  painter: PlatePainter(photo, plates.second),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                      if (!sealed)
                        Positioned(
                          left: seal.dx - d / 2,
                          top: seal.dy - d / 2,
                          child: Stamp(
                            clock: clock,
                            since: () => clock.opened,
                            kind: StampKind.slap,
                            delay: .2,
                            child: PriceSticker(
                              price: p.price,
                              was: p.wasPrice,
                              size: d,
                              face: a.face,
                              small: a.textFace,
                              color: plates.sticker,
                              turn: -8,
                            ),
                          ),
                        ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        );
        // The phone's clock lies on the poster's ink, by night too.
        return AnnotatedRegion<SystemUiOverlayStyle>(
          value: overlayStyleOn(plates.ground),
          child: top,
        );
      },
    );
  }

  /// The same sticker drawn for the film.
  void _price(Canvas canvas, LookPiece p, double d, Color color) {
    canvas
      ..rotate(-8 * math.pi / 180)
      ..drawCircle(Offset.zero, d / 2 - .6, Paint()..color = color);
    final (figure, unit) = PriceSticker.parts(p.price);
    final lines = [
      if (p.wasPrice != null)
        (
          PriceSticker.parts(p.wasPrice!).$1,
          Riso.poster(widget.a.face, d * .19, Riso.black).copyWith(
            decoration: TextDecoration.lineThrough,
            decorationColor: Riso.red,
            decorationThickness: 2,
          ),
        ),
      (figure, Riso.poster(widget.a.face, d * .36, Riso.black, height: .95)),
      if (unit.isNotEmpty)
        (
          unit,
          TextStyle(
            fontFamily: widget.a.textFace.family,
            fontFamilyFallback: widget.a.textFace.fallback,
            fontSize: math.max(11, d * .15),
            height: 1.1,
            fontWeight: FontWeight.w700,
            color: Riso.black,
          ),
        ),
    ];
    final painted = [
      for (final (text, style) in lines)
        TextPainter(
          text: TextSpan(text: text, style: style),
          textDirection: PriceSticker.way(text),
          maxLines: 1,
        )..layout(),
    ];
    final tall = painted.fold<double>(0, (s, t) => s + t.height);
    final wide = painted.fold<double>(1, (s, t) => math.max(s, t.width));
    final k = math.min(1.0, d * .8 / math.max(wide, tall));
    canvas.scale(k);
    var y = -tall / 2;
    for (final t in painted) {
      t.paint(canvas, Offset(-t.width / 2, y));
      y += t.height;
      t.dispose();
    }
  }

  Widget _strip(List<LookDye> dyes, int on, TextScaler scaler) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      const SizedBox(height: 10),
      Text(
        dyes[on].name,
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
        textScaler: scaler,
        style: Riso.poster(widget.a.face, 19, Riso.black, height: 1.35),
      ),
      const SizedBox(height: 6),
      SizedBox(
        height: 54,
        child: CustomPaint(
          painter: _StripPainter(
            dyes,
            on,
            rtl: Directionality.of(context) == TextDirection.rtl,
          ),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              for (final (i, d) in dyes.indexed)
                Expanded(
                  child: Semantics(
                    button: true,
                    selected: i == on,
                    label: d.name,
                    child: GestureDetector(
                      key: ValueKey('look-dye-${d.key}'),
                      behavior: HitTestBehavior.opaque,
                      onTap: () {
                        unawaited(HapticFeedback.selectionClick());
                        widget.a.onDye?.call(i);
                      },
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    ],
  );
}

/// The dyes in one black frame, the chosen one pulled out of it.
class _StripPainter extends CustomPainter {
  _StripPainter(this.dyes, this.on, {required this.rtl});

  final List<LookDye> dyes;
  final int on;
  final bool rtl;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width / dyes.length, black = Paint()..color = Riso.black;
    canvas.drawRect(Rect.fromLTRB(0, 7, size.width, 51), black);
    Rect at(int i) =>
        Rect.fromLTWH(rtl ? size.width - w * (i + 1) : w * i, 9, w, 40);
    for (final (i, d) in dyes.indexed) {
      final r = at(i);
      canvas.drawRect(
        Rect.fromLTRB(
          math.max(2, r.left - .3),
          r.top,
          math.min(size.width - 2, r.right + .3),
          r.bottom,
        ),
        Paint()..color = d.color,
      );
    }
    final r = at(on);
    canvas
      ..drawRect(Rect.fromLTRB(r.left - 1, 0, r.right + 1, 57), black)
      ..drawRect(
        Rect.fromLTRB(r.left + 1, 2, r.right - 1, 50),
        Paint()..color = dyes[on].color,
      );
  }

  @override
  bool shouldRepaint(_StripPainter old) =>
      old.dyes != dyes || old.on != on || old.rtl != rtl;
}
