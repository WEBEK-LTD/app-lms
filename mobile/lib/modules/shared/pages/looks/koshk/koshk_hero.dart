import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../dolab/look_bake.dart';
import '../dolab/look_photos.dart';
import '../look_face.dart';
import '../look_piece.dart';
import '../look_scene.dart';
import 'koshk_film.dart';
import 'koshk_ink.dart';

/// 311 The home's first screen is one big packet: the piece and two words
/// under cellophane. Pull the sticker and the shop is under it: the dye's
/// name in fat letters, the piece, its price, colours, sizes and the bag.
class KoshkHero extends StatefulWidget {
  const KoshkHero(this.a, {super.key});

  final LookSceneArgs a;

  @override
  State<KoshkHero> createState() => _KoshkHeroState();
}

class _KoshkHeroState extends State<KoshkHero> with ScenePhotos, FoldedCloth {
  final _packet = GlobalKey<WrappedState>();

  /// Sealed once while the app is open.
  static bool _opened = false;
  late final bool _sealed = !_opened;

  @override
  int get photoWidth => 1200;

  @override
  ScenePhoto printed(ScenePhoto photo) => photo.print(paper: Riso.paper);

  List<LookDye> get _dyes => widget.a.piece?.dyes ?? const [];
  int get _on => widget.a.dye.clamp(0, math.max<int>(0, _dyes.length - 1));

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    listenTo(_dyes.map((d) => d.imageUrl));
  }

  @override
  void didUpdateWidget(KoshkHero old) {
    super.didUpdateWidget(old);
    listenTo(_dyes.map((d) => d.imageUrl));
    if (old.a.dye != widget.a.dye) _packet.currentState?.reprint();
    if (old.a.size != widget.a.size) _packet.currentState?.stick();
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.a, p = a.piece;
    if (p == null) return const SizedBox.shrink();
    final screen = MediaQuery.sizeOf(context);
    final height = a.height ?? screen.height.clamp(600.0, 1180.0);
    return SizedBox(
      height: height,
      child: LayoutBuilder(
        builder: (context, box) {
          final size = Size(box.maxWidth, height), w = size.width;
          final wide = w >= 640;
          final dye = _dyes.isEmpty ? null : _dyes[_on];
          final plates = Plates.of(dye?.color ?? Riso.paper);
          final r = wide ? 86.0 : 58.0;
          final words = (a.title ?? '').trim();
          final sticker = (a.button ?? '').trim();
          return Stack(
            clipBehavior: Clip.hardEdge,
            children: [
              Wrapped(
                key: _packet,
                size: size,
                sealed: _sealed,
                seal: Offset(
                  w - (wide ? 40 : 18) - r,
                  height - (wide ? 54 : 26) - r,
                ),
                radius: r,
                label: sticker,
                stickerId: (sticker, r, a.face),
                sticker: (canvas) => _pull(canvas, sticker, r),
                printId: (words, plates.words, a.topInset, a.face),
                print: (canvas) => _print(canvas, words, size, plates),
                onOpen: () => _opened = true,
                builder: (context, clock, {required sealed}) =>
                    _shop(context, size, plates, dye, clock, sealed: sealed),
              ),
              Positioned(
                left: 0,
                right: 0,
                bottom: 0,
                height: 9,
                child: IgnorePointer(
                  child: CustomPaint(painter: TeethPainter(a.page)),
                ),
              ),
            ],
          );
        },
      ),
    );
  }

  /// The yolk sticker: an arrow, and what to do in at most two lines.
  void _pull(Canvas canvas, String text, double r) {
    canvas
      ..rotate(-8 * math.pi / 180)
      ..drawCircle(Offset.zero, r - .6, Paint()..color = Riso.yolk);
    final k = r / 58;
    final fit = text.isEmpty
        ? null
        : FitText.of(
            text,
            Riso.poster(widget.a.face, 100, Riso.black, height: .98),
            width: r * 1.42,
            maxSize: 27 * k,
          );
    final tall = fit == null ? 0.0 : fit.size * fit.lines.length;
    final arrow = fit == null ? 46.0 * k : 22.0 * k;
    final top = -(tall + arrow + 3) / 2;
    final s = arrow / 24;
    canvas
      ..save()
      ..translate(-arrow / 2, top)
      ..scale(s)
      ..drawPath(
        Path()
          ..moveTo(19, 19)
          ..lineTo(5.5, 5.5)
          ..moveTo(5.5, 15.5)
          ..lineTo(5.5, 5.5)
          ..lineTo(15.5, 5.5),
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 3.6
          ..strokeCap = StrokeCap.round
          ..strokeJoin = StrokeJoin.round
          ..color = Riso.black,
      )
      ..restore();
    if (fit == null) return;
    final t = TextPainter(
      text: TextSpan(
        text: fit.lines.join('\n'),
        style: Riso.poster(widget.a.face, fit.size, Riso.black, height: .98),
      ),
      textAlign: TextAlign.center,
      textDirection: Directionality.of(context),
    )..layout(minWidth: r * 2);
    t.paint(canvas, Offset(-r, top + arrow + 5));
    t.dispose();
  }

  /// The words on the film, two plates a hair beside each other: the first
  /// at the top, the last at the foot, both as wide as the sheet.
  void _print(Canvas canvas, String text, Size size, Plates plates) {
    if (text.isEmpty) return;
    final parts = FitText.of(
      text,
      Riso.poster(widget.a.face, 100, Riso.black),
      width: size.width * .95,
      maxSize: 1e6,
    ).lines;
    final rtl = Directionality.of(context) == TextDirection.rtl;
    for (final (i, line) in parts.indexed) {
      final last = i > 0;
      final style = Riso.poster(widget.a.face, 100, Riso.black);
      final fit = FitText.of(
        line,
        style,
        width: size.width * .95,
        maxSize: size.height * (last ? .375 : .25),
        lines: 1,
      );
      TextPainter paint(Color c) => TextPainter(
        text: TextSpan(
          text: line,
          style: Riso.poster(widget.a.face, fit.size, c),
        ),
        textDirection: Directionality.of(context),
        maxLines: 1,
      )..layout();
      final under = paint(Riso.paper), over = paint(plates.words);
      final side = size.width * .025;
      final x = (last == rtl) ? side : size.width - side - over.width;
      final at = Offset(
        x,
        last ? size.height - 20 - fit.size * .92 : widget.a.topInset + 10,
      );
      under.paint(canvas, at + const Offset(2, -2));
      over.paint(canvas, at);
      under.dispose();
      over.dispose();
    }
  }

  Widget _shop(
    BuildContext context,
    Size size,
    Plates plates,
    LookDye? dye,
    PressClock clock, {
    required bool sealed,
  }) {
    final a = widget.a, p = a.piece!, w = size.width, h = size.height;
    final wide = w >= 640;
    final name = (dye?.name ?? '').trim().isEmpty ? p.name : dye!.name;
    final style = Riso.poster(a.face, 100, plates.second);
    final fit = FitText.of(
      name,
      style,
      width: w - 40,
      maxSize: h * .17,
      lines: 1,
    );
    // From the foot up: the button, the sizes, the colours, the name.
    final buys = a.onBuy != null;
    final button = wide ? 76.0 : 62.0;
    var y = h - 28;
    final buyTop = y -= buys ? button : 0;
    final disc = wide ? 80.0 : 62.0, gap = wide ? 10.0 : (w < 360 ? 4.0 : 6.0);
    final n = p.sizes.length;
    final perRow = math.max(
      1,
      math.min(n, ((w - 32 + gap) / (44 + gap)).floor()),
    );
    final d = n == 0
        ? 0.0
        : math.min(disc, (w - 32 - gap * (perRow - 1)) / perRow);
    final rows = n == 0 ? 0 : (n / perRow).ceil();
    if (rows > 0) y -= 12 + rows * d + (rows - 1) * gap;
    final sizesTop = y;
    final many = _dyes.length > 1;
    if (many) y -= (wide ? 60 : 50);
    final dyesTop = y;
    y -= wide ? 50 : 42;
    final nameTop = y;
    final wordTop = a.topInset + 18;
    final figTop = wordTop + fit.size * .84 - 14;
    final fig = Rect.fromLTRB(
      w * .075,
      math.min(figTop, nameTop - 90),
      w * .925,
      nameTop - 12,
    );
    final ring = Offset(w / 2, fig.top + fig.height * .47);
    final radius = math.min(w * .9, h * .44) / 2;
    final photo = shown(dye?.imageUrl, dye?.color ?? Riso.black);
    final price = _priceSize(wide);

    double since() => clock.opened;
    double latest() => math.max(clock.opened, clock.printed);
    Widget print(Widget child, double delay) => Stamp(
      clock: clock,
      since: latest,
      kind: StampKind.print,
      delay: delay,
      child: child,
    );

    final piece = photo != null
        ? PlatePainter.place(photo, fig.size).shift(fig.topLeft)
        : fig.deflate(fig.width * .2);
    return Stack(
      children: [
        // The poster's ink, without the disc while it is sealed.
        Baked.surface(
          shader: Riso.shader,
          id: (plates.ground, sealed, ring, radius),
          size: size,
          paint: (canvas, s, program) => layInk(
            canvas,
            program,
            Offset.zero & s,
            plates.ground,
            disc: ring,
            radius: sealed ? 0 : radius,
            over: plates.second,
          ),
        ),
        if (!sealed)
          Positioned(
            left: 0,
            right: 0,
            top: wordTop,
            height: fit.size,
            child: print(
              ExcludeSemantics(
                child: CustomPaint(
                  painter: _DyeWord(
                    name,
                    Riso.poster(
                      a.face,
                      fit.size,
                      plates.ground == Riso.blue ? Riso.yolk : plates.second,
                    ),
                    Directionality.of(context),
                    over: plates.ground != Riso.blue,
                  ),
                ),
              ),
              .1,
            ),
          ),
        Positioned.fromRect(
          rect: fig,
          child: Semantics(
            button: a.onOpen != null,
            label: p.name,
            child: GestureDetector(
              behavior: HitTestBehavior.opaque,
              onTap: a.onOpen,
              child: Stamp(
                clock: clock,
                since: latest,
                kind: clock.printed > clock.opened
                    ? StampKind.drop
                    : StampKind.free,
                child: RepaintBoundary(
                  child: CustomPaint(
                    painter: PlatePainter(photo, plates.second),
                  ),
                ),
              ),
            ),
          ),
        ),
        if (!sealed) ...[
          if (_chosen(p) case final chosen?)
            Positioned(
              left: w / 2 - 38,
              top: fig.top + fig.height * .38,
              child: IgnorePointer(
                child: Stamp(
                  clock: clock,
                  since: () => clock.stuck,
                  kind: StampKind.slap,
                  child: Transform.rotate(
                    angle: -5 * math.pi / 180,
                    child: _Round(size: 76, face: a.face, text: chosen.name),
                  ),
                ),
              ),
            ),
          PositionedDirectional(
            end: math.max(10, (w - piece.width) / 2 - price * .34),
            top: fig.bottom - price * 1.02,
            child: Stamp(
              clock: clock,
              since: since,
              kind: StampKind.slap,
              delay: .52,
              child: GestureDetector(
                onTap: a.onOpen,
                child: PriceSticker(
                  price: p.price,
                  was: p.wasPrice,
                  size: price,
                  face: a.face,
                  small: a.textFace,
                  color: plates.sticker,
                ),
              ),
            ),
          ),
          Positioned(
            left: 20,
            right: 20,
            top: nameTop,
            height: wide ? 44 : 36,
            child: Stamp(
              clock: clock,
              since: since,
              kind: StampKind.print,
              delay: .4,
              child: GestureDetector(
                onTap: a.onOpen,
                child: FittedBox(
                  fit: BoxFit.scaleDown,
                  child: ConstrainedBox(
                    constraints: BoxConstraints(maxWidth: w * 1.3),
                    child: Text(
                      p.name,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      textScaler: MediaQuery.textScalerOf(context)
                          .clamp(maxScaleFactor: 1.2),
                      style:
                          Riso.poster(
                            a.face,
                            wide ? 34 : 25.6,
                            plates.on,
                            height: 1.2,
                          ).copyWith(
                            decoration: TextDecoration.underline,
                            decorationColor: plates.on,
                            decorationThickness: 1.2,
                          ),
                    ),
                  ),
                ),
              ),
            ),
          ),
          if (many)
            Positioned(
              left: 0,
              right: 0,
              top: dyesTop,
              height: 46,
              child: _colours(w, plates, clock, wide: wide),
            ),
          if (n > 0)
            Positioned(
              left: 16,
              right: 16,
              top: sizesTop,
              child: Wrap(
                alignment: WrapAlignment.center,
                spacing: gap,
                runSpacing: gap,
                children: [
                  for (final (i, s) in p.sizes.indexed)
                    Stamp(
                      clock: clock,
                      since: since,
                      kind: StampKind.slap,
                      delay: .62 + i * .06,
                      child: SizeSticker(
                        s,
                        size: math.max(1, d - .01),
                        turn: const [-4.0, 0.0, 5.0][i % 3],
                        chosen: s.key == a.size,
                        face: a.face,
                        on: plates.on,
                        onTap: () {
                          HapticFeedback.selectionClick();
                          a.onSize?.call(s.key);
                        },
                      ),
                    ),
                ],
              ),
            ),
          if (buys)
            Positioned(
              left: wide ? w * .15 : 16,
              right: wide ? w * .15 : 16,
              top: buyTop,
              height: button,
              child: Stamp(
                clock: clock,
                since: since,
                kind: StampKind.print,
                delay: .95,
                child: Material(
                  color: plates.press,
                  child: InkWell(
                    key: const ValueKey('look-buy'),
                    onTap: a.onBuy,
                    child: Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 16),
                      child: Center(
                        child: FittedBox(
                          fit: BoxFit.scaleDown,
                          child: Text(
                            a.buyLabel,
                            maxLines: 1,
                            style: Riso.poster(
                              a.face,
                              wide ? 33 : 27,
                              plates.pressed,
                              height: 1.15,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
        ],
      ],
    );
  }

  LookSize? _chosen(LookPiece p) =>
      p.sizes.where((s) => s.key == widget.a.size).firstOrNull;

  static double _priceSize(bool wide) => wide ? 140 : 100;

  Widget _colours(
    double w,
    Plates plates,
    PressClock clock, {
    required bool wide,
  }) {
    final pitch = math.min(wide ? 60.0 : 44.0, (w - 20) / _dyes.length);
    final dot = math.min(wide ? 46.0 : 34.0, pitch - 9);
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        for (final (i, d) in _dyes.indexed)
          Stamp(
            clock: clock,
            since: () => clock.opened,
            kind: StampKind.slap,
            delay: .46 + i * .042,
            child: Semantics(
              button: true,
              selected: i == _on,
              label: d.name,
              child: GestureDetector(
                key: ValueKey('look-dye-${d.key}'),
                behavior: HitTestBehavior.opaque,
                onTap: () {
                  HapticFeedback.selectionClick();
                  widget.a.onDye?.call(i);
                },
                child: SizedBox(
                  width: pitch,
                  height: 46,
                  child: Center(
                    child: CustomPaint(
                      size: Size.square(dot),
                      painter: _DyePainter(d, chosen: i == _on, on: plates.on),
                    ),
                  ),
                ),
              ),
            ),
          ),
      ],
    );
  }
}

/// The dye's name; [over]: its ink lies over the ground and over the disc,
/// and makes the poster's third colour there.
class _DyeWord extends CustomPainter {
  _DyeWord(this.text, this.style, this.direction, {required this.over});

  final String text;
  final TextStyle style;
  final TextDirection direction;
  final bool over;

  @override
  void paint(Canvas canvas, Size size) {
    final t = TextPainter(
      text: TextSpan(text: text, style: style),
      textDirection: direction,
      maxLines: 1,
    )..layout();
    // One plate for the whole word, so its joins don't print twice.
    canvas.saveLayer(
      Rect.fromLTRB(0, -size.height * .4, size.width, size.height * 1.5),
      Paint()..blendMode = over ? BlendMode.multiply : BlendMode.srcOver,
    );
    t.paint(canvas, Offset((size.width - t.width) / 2, 0));
    canvas.restore();
    t.dispose();
  }

  @override
  bool shouldRepaint(_DyeWord old) =>
      old.text != text || old.style != style || old.over != over;
}

class _DyePainter extends CustomPainter {
  _DyePainter(this.dye, {required this.chosen, required this.on});

  final LookDye dye;
  final bool chosen;
  final Color on;

  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero), r = size.width / 2;
    if (chosen) canvas.drawCircle(c, r + 5.5, Paint()..color = on);
    canvas
      ..drawCircle(c, r + 3, Paint()..color = Riso.paper)
      ..drawCircle(c, r, Paint()..color = dye.color);
    if (!dye.inStock) {
      final d = Offset(r, -r) * .7;
      canvas.drawLine(
        c - d,
        c + d,
        Paint()
          ..color = Riso.paper
          ..strokeWidth = 2.5,
      );
    }
  }

  @override
  bool shouldRepaint(_DyePainter old) =>
      old.dye != dye || old.chosen != chosen || old.on != on;
}

/// A round paper sticker with one word.
class _Round extends StatelessWidget {
  const _Round({required this.size, required this.face, required this.text});

  final double size;
  final LookFace face;
  final String text;

  @override
  Widget build(BuildContext context) => Container(
    width: size,
    height: size,
    padding: EdgeInsets.all(size * .14),
    decoration: const BoxDecoration(
      shape: BoxShape.circle,
      color: Riso.paper,
      boxShadow: Riso.lift,
    ),
    child: FittedBox(
      fit: BoxFit.scaleDown,
      child: Text(
        text,
        maxLines: 1,
        textScaler: TextScaler.noScaling,
        style: Riso.poster(face, size * .4, Riso.black),
      ),
    ),
  );
}

/// 311 A size as one of the round stickers down the front of a new shirt.
class SizeSticker extends StatelessWidget {
  const SizeSticker(
    this.s, {
    super.key,
    required this.size,
    required this.turn,
    required this.chosen,
    required this.face,
    required this.on,
    required this.onTap,
  });

  final LookSize s;
  final double size, turn;
  final bool chosen;
  final LookFace face;
  final Color on;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    selected: chosen,
    enabled: s.inStock,
    child: GestureDetector(
      key: ValueKey('look-size-${s.key}'),
      behavior: HitTestBehavior.opaque,
      onTap: s.inStock ? onTap : null,
      child: Transform.rotate(
        angle: (chosen || !s.inStock ? 0 : turn) * math.pi / 180,
        child: Opacity(
          opacity: s.inStock ? 1 : .5,
          child: Container(
            width: size,
            height: size,
            padding: EdgeInsets.fromLTRB(size * .12, size * .1, size * .12, 0),
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: !s.inStock ? null : (chosen ? Riso.black : Riso.paper),
              border: s.inStock ? null : Border.all(color: on, width: 1.5),
              boxShadow: s.inStock && !chosen ? Riso.lift : null,
            ),
            foregroundDecoration: s.inStock ? null : _Struck(on),
            alignment: Alignment.center,
            child: FittedBox(
              fit: BoxFit.scaleDown,
              child: Text(
                s.name,
                maxLines: 1,
                textScaler: TextScaler.noScaling,
                style: Riso.poster(
                  face,
                  size * .35,
                  !s.inStock ? on : (chosen ? Riso.paper : Riso.black),
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

/// A line through a size that is gone.
class _Struck extends Decoration {
  const _Struck(this.color);

  final Color color;

  @override
  BoxPainter createBoxPainter([VoidCallback? onChanged]) =>
      _StruckPainter(color);
}

class _StruckPainter extends BoxPainter {
  _StruckPainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Offset offset, ImageConfiguration configuration) {
    final r = configuration.size!.width / 2,
        c = offset + Offset(r, r),
        d = Offset(r, r) * .7071;
    canvas.drawLine(
      c - d,
      c + d,
      Paint()
        ..color = color
        ..strokeWidth = 2,
    );
  }
}

/// 311 The price on a round sticker, a little askew: the figure large, the
/// currency small under it.
class PriceSticker extends StatelessWidget {
  const PriceSticker({
    super.key,
    required this.price,
    required this.size,
    required this.face,
    required this.small,
    required this.color,
    this.was,
    this.turn = 8,
    this.shadow = true,
  });

  final String price;
  final String? was;
  final double size;
  final LookFace face, small;
  final Color color;
  final double turn;
  final bool shadow;

  /// "890 EGP" and "EGP 890" in a figure and what stands beside it.
  static (String, String) parts(String price) {
    final m = RegExp(r'[\d٠-٩][\d٠-٩.,٬٫  ]*').firstMatch(price);
    if (m == null) return (price, '');
    final figure = m[0]!.trim();
    return (figure, price.replaceFirst(m[0]!, ' ').trim());
  }

  /// The way a currency is written: "E£" from the left in an Arabic app too.
  static TextDirection way(String unit) =>
      RegExp('[\u0590-\u08FF]').hasMatch(unit)
      ? TextDirection.rtl
      : TextDirection.ltr;

  @override
  Widget build(BuildContext context) {
    final (figure, unit) = parts(price);
    return Transform.rotate(
      angle: turn * math.pi / 180,
      child: Container(
        width: size,
        height: size,
        padding: EdgeInsets.all(size * .1),
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: color,
          boxShadow: shadow ? Riso.lift : null,
        ),
        child: Center(
          child: FittedBox(
            fit: BoxFit.scaleDown,
            child: MediaQuery.withNoTextScaling(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  if (was != null)
                    Text(
                      parts(was!).$1,
                      maxLines: 1,
                      style: Riso.poster(face, size * .19, Riso.black).copyWith(
                        decoration: TextDecoration.lineThrough,
                        decorationColor: Riso.red,
                        decorationThickness: 2,
                      ),
                    ),
                  Text(
                    figure,
                    maxLines: 1,
                    style: Riso.poster(
                      face,
                      size * .36,
                      Riso.black,
                      height: .95,
                    ),
                  ),
                  if (unit.isNotEmpty)
                    Text(
                      unit,
                      maxLines: 1,
                      // "E£" reads the same way in an Arabic app.
                      textDirection: way(unit),
                      style: TextStyle(
                        fontFamily: small.family,
                        fontFamilyFallback: small.fallback,
                        fontSize: math.max(11, size * .15),
                        height: 1.1,
                        fontWeight: FontWeight.w700,
                        color: Riso.black,
                      ),
                    ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
