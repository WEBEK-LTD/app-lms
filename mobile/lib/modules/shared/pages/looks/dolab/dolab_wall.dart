import 'dart:async';
import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';

import '../dye_bath.dart';
import '../look_piece.dart';
import '../look_scene.dart';
import 'dolab_oak.dart';
import 'look_bake.dart';
import 'look_photos.dart';

/// One thing that hangs still until it is touched: its swing and its hem's.
class _Swing {
  double a = 0, w = 0, b = 0, wb = 0, y = 0, wy = 0;

  /// The finger's angle while it holds the cloth.
  double? held;

  bool get quiet =>
      held == null &&
      a.abs() < .002 &&
      w.abs() < .012 &&
      b.abs() < .003 &&
      wb.abs() < .02 &&
      y.abs() < .004 &&
      wy.abs() < .02;

  void rest() => a = w = b = wb = y = wy = 0;

  void advance(double dt) {
    for (var left = math.min(dt, .05); left > 1e-5; left -= 1 / 240) {
      final h = math.min(left, 1 / 240);
      final aa = held != null
          ? 420 * (held! - a) - 34 * w
          : -36 * math.sin(a) - 2.5 * w - (w * 40).clamp(-.6, .6);
      w += aa * h;
      a = (a + w * h).clamp(-.8, .8);
      wb += (-110 * b - 4.8 * wb - .62 * aa) * h;
      b = (b + wb * h).clamp(-.7, .7);
      wy += (77 * (a * .9 - y) - 10 * wy) * h;
      y += wy * h;
    }
  }
}

/// The ticker and the hand of a scene with one thing hanging in it.
mixin _Hanging<T extends StatefulWidget> on State<T>, TickerProvider {
  late final Ticker _ticker = createTicker(_tick);
  final clock = ValueNotifier<int>(0);
  final swing = _Swing();
  bool calm = false;
  ui.FragmentProgram? oak;
  Duration _before = Duration.zero;

  /// What else still moves.
  bool get moving => false;
  void advance(double dt) {}
  void settle() {}

  Future<void> loadOak() async {
    try {
      final program = await LookShaders.of(Oak.shader);
      if (mounted) setState(() => oak = program);
    } catch (_) {}
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    calm = MediaQuery.disableAnimationsOf(context);
    if (calm) {
      swing.rest();
      settle();
    }
    run();
  }

  void run() {
    final on =
        !calm &&
        TickerMode.valuesOf(context).enabled &&
        (moving || !swing.quiet);
    if (on && !_ticker.isActive) {
      _before = Duration.zero;
      unawaited(_ticker.start());
    } else if (!on && _ticker.isActive) {
      _ticker.stop();
    }
  }

  void _tick(Duration now) {
    final dt = ((now - _before).inMicroseconds / 1e6).clamp(0.0, .05);
    _before = now;
    swing.advance(dt);
    advance(dt);
    if (!moving && swing.quiet) {
      swing.rest();
      settle();
      _ticker.stop();
    }
    clock.value++;
  }

  void push(double speed) {
    if (calm) return;
    swing.w += speed;
    run();
  }

  double _from = 0, _arm = 200;

  /// A finger takes the cloth [arm] under the hook and swings it.
  Widget grip({required double hookY, required Widget child}) =>
      GestureDetector(
        behavior: HitTestBehavior.opaque,
        onHorizontalDragStart: (d) {
          if (calm) return;
          _from = d.localPosition.dx - swing.a * _arm;
          _arm = math.max(90, d.localPosition.dy - hookY);
          swing.held = swing.a;
          run();
        },
        onHorizontalDragUpdate: (d) {
          if (swing.held == null) return;
          swing.held = math.asin(
            ((d.localPosition.dx - _from) / _arm).clamp(-.6, .6),
          );
          run();
        },
        onHorizontalDragEnd: (d) {
          swing.held = null;
          run();
        },
        onHorizontalDragCancel: () {
          swing.held = null;
          if (mounted) run();
        },
        child: child,
      );

  @override
  void dispose() {
    _ticker.dispose();
    clock.dispose();
    super.dispose();
  }
}

/// The page's word on the wall.
class _Word extends StatelessWidget {
  const _Word(this.text, {required this.a, required this.max});

  final String text;
  final LookSceneArgs a;
  final double max;

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, box) {
      final style = TextStyle(
        fontFamily: a.face.family,
        fontFamilyFallback: a.face.fallback,
        fontWeight: FontWeight.w900,
        height: 1.15,
        color: OakTone.of(dark: a.dark).ink,
      );
      final fit = FitText.of(
        text,
        style,
        width: box.maxWidth,
        maxSize: max,
        lines: 1,
      );
      return Semantics(
        header: true,
        child: Text(
          text,
          maxLines: 1,
          softWrap: false,
          textScaler: TextScaler.noScaling,
          style: style.copyWith(fontSize: fit.size),
        ),
      );
    },
  );
}

void _fade(Canvas canvas, Size size, Color page, double tall) => Oak.shade(
  canvas,
  Rect.fromLTRB(0, size.height - tall, size.width, size.height),
  Offset(0, size.height - tall),
  Offset(0, size.height),
  [page.withValues(alpha: 0), page],
);

/// 311 The shop's top: its word on the wall, and under it the colours as
/// rolled tops in a drawer lined with felt.
class DolabShop extends StatefulWidget {
  const DolabShop(this.a, {super.key});

  final LookSceneArgs a;

  @override
  State<DolabShop> createState() => _DolabShopState();
}

class _DolabShopState extends State<DolabShop>
    with SingleTickerProviderStateMixin, _Hanging, _Rolls {
  @override
  LookSceneArgs get args => widget.a;

  @override
  void initState() {
    super.initState();
    unawaited(loadOak());
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.a, tone = OakTone.of(dark: a.dark);
    final title = (a.title ?? '').trim();
    final dyes = a.piece?.dyes ?? const <LookDye>[];
    final word = title.isEmpty ? 14.0 : 92.0;
    final drawer = dyes.length > 1 ? 112.0 : 14.0;
    final height = a.height ?? a.topInset + word + drawer;
    final view = MediaQuery.sizeOf(context).height;
    return SizedBox(
      height: height,
      child: LayoutBuilder(
        builder: (context, box) {
          final w = box.maxWidth, slot = height - drawer;
          return Stack(
            clipBehavior: Clip.hardEdge,
            children: [
              Baked.surface(
                shader: Oak.shader,
                id: (a.dark, slot),
                size: Size(w, height),
                paint: (canvas, size, p) {
                  Oak.lay(
                    canvas,
                    p,
                    Rect.fromLTWH(0, 0, w, slot),
                    Oak.plaster,
                    tone.wall,
                    lit: tone.lit,
                    sun: tone.sun,
                    view: Size(w, view),
                  );
                  Oak.gap(canvas, Rect.fromLTWH(0, slot, w, 4));
                  if (dyes.length > 1) {
                    final felt = Rect.fromLTWH(0, slot + 4, w, drawer - 32);
                    canvas.drawRect(felt, Paint()..color = OakTone.felt);
                    Oak.shade(
                      canvas,
                      felt,
                      felt.topLeft,
                      felt.bottomLeft,
                      const [
                        Color(0x99000000),
                        Color(0x00000000),
                        Color(0x40000000),
                      ],
                      const [0, .5, 1],
                    );
                  }
                  Oak.lay(
                    canvas,
                    p,
                    Rect.fromLTRB(
                      0,
                      dyes.length > 1 ? height - 28 : slot + 4,
                      w,
                      height - 3,
                    ),
                    Oak.lying,
                    tone.oak,
                    seed: 4,
                  );
                  if (dyes.length > 1) {
                    Oak.gap(canvas, Rect.fromLTWH(0, height - 30, w, 2));
                  }
                  Oak.gap(canvas, Rect.fromLTWH(0, height - 3, w, 3));
                },
              ),
              if (title.isNotEmpty)
                PositionedDirectional(
                  start: 20,
                  end: 20,
                  top: a.topInset + 8,
                  height: 80,
                  child: Align(
                    alignment: AlignmentDirectional.centerStart,
                    child: _Word(title, a: a, max: 66),
                  ),
                ),
              if (dyes.length > 1)
                Positioned(
                  left: 0,
                  top: slot + 4,
                  width: w,
                  height: drawer - 34,
                  child: rolls(w, low: 50, high: 68),
                ),
            ],
          );
        },
      ),
    );
  }
}

/// The rolled tops, each rising when it is chosen.
mixin _Rolls<T extends StatefulWidget> on _Hanging<T> {
  LookSceneArgs get args;
  final _up = <double>[], _speed = <double>[];

  int get _on =>
      args.dye.clamp(0, math.max(0, (args.piece?.dyes.length ?? 1) - 1));

  void _count() {
    final n = args.piece?.dyes.length ?? 0;
    if (_up.length == n) return;
    _up
      ..clear()
      ..addAll([for (var i = 0; i < n; i++) i == _on ? 1 : 0]);
    _speed
      ..clear()
      ..addAll(List.filled(n, 0));
  }

  @override
  bool get moving {
    for (final (i, u) in _up.indexed) {
      if ((u - (i == _on ? 1 : 0)).abs() > .004 || _speed[i].abs() > .02) {
        return true;
      }
    }
    return false;
  }

  @override
  void advance(double dt) {
    for (var i = 0; i < _up.length; i++) {
      for (var k = 0; k < 4; k++) {
        final h = dt / 4;
        _speed[i] += (320 * ((i == _on ? 1 : 0) - _up[i]) - 22 * _speed[i]) * h;
        _up[i] += _speed[i] * h;
      }
    }
  }

  @override
  void settle() {
    for (var i = 0; i < _up.length; i++) {
      _up[i] = i == _on ? 1 : 0;
      _speed[i] = 0;
    }
  }

  @override
  void didUpdateWidget(T old) {
    super.didUpdateWidget(old);
    _count();
    if (calm) settle();
    run();
  }

  Widget rolls(double width, {required double low, required double high}) {
    _count();
    final dyes = args.piece!.dyes,
        rtl = Directionality.of(context) == TextDirection.rtl;
    final pitch = math.min(46.0, (width - 22) / dyes.length);
    return Stack(
      children: [
        Positioned.fill(
          child: RepaintBoundary(
            child: CustomPaint(
              painter: RollsPainter(
                program: oak,
                dyes: dyes,
                up: (i) => _up[i],
                rtl: rtl,
                pitch: pitch,
                low: low * math.min(1, pitch / 40),
                high: high * math.min(1, pitch / 40),
                repaint: clock,
              ),
            ),
          ),
        ),
        for (final (i, d) in dyes.indexed)
          Positioned(
            left: RollsPainter.left(i, dyes.length, width, pitch, rtl: rtl),
            top: 0,
            bottom: 0,
            width: pitch,
            child: Semantics(
              button: true,
              selected: i == _on,
              label: d.name,
              child: GestureDetector(
                key: ValueKey('look-dye-${d.key}'),
                behavior: HitTestBehavior.opaque,
                onTap: () {
                  unawaited(HapticFeedback.selectionClick());
                  args.onDye?.call(i);
                },
              ),
            ),
          ),
      ],
    );
  }
}

/// 311 The bag's top: its word on the wall, the rail, and a bare hanger that
/// swings when it is touched.
class DolabCart extends StatefulWidget {
  const DolabCart(this.a, {super.key});

  final LookSceneArgs a;

  @override
  State<DolabCart> createState() => _DolabCartState();
}

class _DolabCartState extends State<DolabCart>
    with SingleTickerProviderStateMixin, _Hanging {
  @override
  Widget build(BuildContext context) {
    final a = widget.a, tone = OakTone.of(dark: a.dark);
    final title = (a.title ?? '').trim();
    final rail = a.topInset + (title.isEmpty ? 26 : 101);
    final height = a.height ?? rail + 136;
    final view = MediaQuery.sizeOf(context).height;
    return SizedBox(
      height: height,
      child: LayoutBuilder(
        builder: (context, box) {
          final w = box.maxWidth;
          return Stack(
            clipBehavior: Clip.hardEdge,
            children: [
              Baked.surface(
                shader: Oak.shader,
                id: (a.dark, a.page, rail),
                size: Size(w, height),
                paint: (canvas, size, p) {
                  Oak.lay(
                    canvas,
                    p,
                    Offset.zero & size,
                    Oak.plaster,
                    tone.wall,
                    lit: tone.lit,
                    sun: tone.sun,
                    view: Size(w, view),
                  );
                  Oak.rail(canvas, 0, w, rail);
                  _fade(canvas, size, a.page, 30);
                },
              ),
              if (title.isNotEmpty)
                PositionedDirectional(
                  start: 18,
                  end: 18,
                  top: a.topInset + 6,
                  height: 80,
                  child: Align(
                    alignment: AlignmentDirectional.centerStart,
                    child: _Word(title, a: a, max: 60),
                  ),
                ),
              Positioned(
                left: w / 2 - 130,
                top: rail - 8,
                width: 260,
                height: height - rail + 8,
                child: grip(
                  hookY: 8,
                  child: GestureDetector(
                    excludeFromSemantics: true,
                    onTap: () => push(1.6),
                    child: RepaintBoundary(
                      child: CustomPaint(painter: _HangerPainter(swing, clock)),
                    ),
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}

class _HangerPainter extends CustomPainter {
  _HangerPainter(this.swing, Listenable clock) : super(repaint: clock);

  final _Swing swing;

  @override
  void paint(Canvas canvas, Size size) {
    canvas
      ..save()
      ..translate(size.width / 2 + 7, 27)
      ..rotate(-swing.a * .8);
    final shade = Path()
      ..moveTo(-90, 62)
      ..quadraticBezierTo(-20, 30, 0, 28)
      ..quadraticBezierTo(20, 30, 90, 62)
      ..quadraticBezierTo(94, 72, 80, 72)
      ..quadraticBezierTo(0, 34, -80, 72)
      ..quadraticBezierTo(-94, 72, -90, 62)
      ..close();
    canvas
      ..drawPath(
        shade,
        Paint()
          ..color = const Color(0x573C2610)
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 7),
      )
      ..restore()
      ..save()
      ..translate(size.width / 2, 8)
      ..rotate(-swing.a);
    Oak.hanger(canvas, 188);
    canvas.restore();
  }

  @override
  bool shouldRepaint(_HangerPainter old) => false;
}

/// 311 The product's stage: the piece on its peg against the wall, to push
/// and swing, over the drawer with its colours.
class DolabPeg extends StatefulWidget {
  const DolabPeg(this.a, {super.key});

  final LookSceneArgs a;

  @override
  State<DolabPeg> createState() => _DolabPegState();
}

class _DolabPegState extends State<DolabPeg>
    with SingleTickerProviderStateMixin, ScenePhotos, _Hanging, _Rolls {
  final _sheets = <Color, ScenePhoto>{};
  ui.FragmentProgram? _with;

  @override
  LookSceneArgs get args => widget.a;

  @override
  int get photoWidth => 1200;

  @override
  ScenePhoto printed(ScenePhoto photo) =>
      photo.print(paper: const Color(0xFFFDFAF3));

  @override
  void initState() {
    super.initState();
    unawaited(loadOak());
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _listen();
  }

  @override
  void didUpdateWidget(DolabPeg old) {
    super.didUpdateWidget(old);
    _listen();
    if (old.a.dye != widget.a.dye) push(widget.a.dye > old.a.dye ? -.9 : .9);
  }

  void _listen() => listenTo([
    for (final d in widget.a.piece?.dyes ?? const <LookDye>[]) d.imageUrl,
  ]);

  @override
  void dispose() {
    for (final s in _sheets.values) {
      s.dispose();
    }
    super.dispose();
  }

  ScenePhoto? _look(LookDye? d) {
    if (coming(d?.imageUrl)) return null;
    if (_with != oak) {
      for (final s in _sheets.values) {
        s.dispose();
      }
      _sheets.clear();
      _with = oak;
    }
    final color = d?.color ?? const Color(0xFFB59775);
    return photoOf(d?.imageUrl) ?? (_sheets[color] ??= Oak.sheet(oak, color));
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.a, tone = OakTone.of(dark: a.dark);
    final dyes = a.piece?.dyes ?? const <LookDye>[];
    final many = dyes.length > 1;
    final dye = dyes.isEmpty ? null : dyes[_on];
    final height = a.height ?? a.topInset + 490;
    final view = MediaQuery.sizeOf(context).height;
    return SizedBox(
      height: height,
      child: LayoutBuilder(
        builder: (context, box) {
          final w = box.maxWidth, board = height - 44;
          final peg = a.topInset + 24;
          final foot = board - (many ? 86 : 30);
          final gh = math.min((foot - peg - 14) / .925, w * .94);
          return Stack(
            clipBehavior: Clip.hardEdge,
            children: [
              Baked.surface(
                shader: Oak.shader,
                id: (a.dark, many, peg),
                size: Size(w, height),
                paint: (canvas, size, p) {
                  Oak.lay(
                    canvas,
                    p,
                    Rect.fromLTWH(0, 0, w, board),
                    Oak.plaster,
                    tone.wall,
                    lit: tone.lit,
                    sun: tone.sun,
                    view: Size(w, view * .62),
                  );
                  if (many) {
                    final slot = Rect.fromLTWH(0, board - 17, w, 17);
                    Oak.shade(
                      canvas,
                      slot,
                      slot.topLeft,
                      slot.bottomLeft,
                      const [Color(0xFF8A6F50), Color(0xFF3D2D1D)],
                      const [0, .6],
                    );
                    canvas.drawRect(
                      Rect.fromLTWH(0, board - 18, w, 1),
                      Paint()..color = const Color(0xFFC7AB86),
                    );
                  }
                  Oak.lay(
                    canvas,
                    p,
                    Rect.fromLTWH(0, board, w, 41),
                    Oak.lying,
                    tone.oak,
                    seed: 5,
                  );
                  Oak.gap(canvas, Rect.fromLTWH(0, board - 2, w, 2));
                  Oak.gap(canvas, Rect.fromLTWH(0, height - 3, w, 3));
                  canvas
                    ..drawCircle(
                      Offset(w / 2 + 6, peg + 8),
                      7.5,
                      Paint()
                        ..color = const Color(0x663C2610)
                        ..maskFilter = const MaskFilter.blur(
                          BlurStyle.normal,
                          3,
                        ),
                    )
                    ..drawCircle(
                      Offset(w / 2, peg),
                      7.5,
                      Paint()..color = const Color(0xFF7D6446),
                    );
                },
              ),
              Positioned(
                left: 0,
                right: 0,
                top: a.topInset,
                bottom: height - foot,
                child: grip(
                  hookY: peg - a.topInset,
                  child: Semantics(
                    image: true,
                    label: a.piece?.name ?? '',
                    child: GestureDetector(
                      onTap: a.onOpen,
                      child: RepaintBoundary(
                        child: CustomPaint(
                          size: Size.infinite,
                          painter: _PegPainter(
                            swing: swing,
                            clock: clock,
                            photo: _look(dye),
                            peg: Offset(w / 2, peg - a.topInset),
                            box: Size(math.min(w * .8, gh * .85), gh * .925),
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
                  width: w,
                  top: board - 70,
                  height: 68,
                  child: rolls(w, low: 41, high: 60),
                ),
              if ((dye?.name ?? '').isNotEmpty)
                Positioned(
                  left: 40,
                  right: 40,
                  top: board,
                  height: 41,
                  child: Center(
                    child: Container(
                      constraints: const BoxConstraints(minWidth: 96),
                      padding: const EdgeInsets.fromLTRB(16, 1, 16, 3),
                      decoration: const BoxDecoration(
                        color: Color(0xFFF8F3E8),
                        boxShadow: [
                          BoxShadow(
                            color: Color(0x5C1E1206),
                            blurRadius: 3,
                            offset: Offset(1, 2),
                          ),
                        ],
                      ),
                      child: Text(
                        dye!.name,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        textAlign: TextAlign.center,
                        textScaler: MediaQuery.textScalerOf(context)
                            .clamp(maxScaleFactor: 1.2),
                        style: TextStyle(
                          fontFamily: a.textFace.family,
                          fontFamilyFallback: a.textFace.fallback,
                          fontSize: 19,
                          height: 1.2,
                          fontWeight: FontWeight.w700,
                          color: OakTone.pen,
                        ),
                      ),
                    ),
                  ),
                ),
            ],
          );
        },
      ),
    );
  }
}

class _PegPainter extends CustomPainter {
  _PegPainter({
    required this.swing,
    required Listenable clock,
    required this.photo,
    required this.peg,
    required this.box,
  }) : super(repaint: clock);

  final _Swing swing;
  final ScenePhoto? photo;
  final Offset peg;
  final Size box;

  @override
  void paint(Canvas canvas, Size size) {
    // The wire hook goes round the peg and swings with the piece.
    canvas
      ..save()
      ..translate(peg.dx, peg.dy)
      ..rotate(-swing.a);
    final wire = Path()
      ..moveTo(-7, 3)
      ..cubicTo(-8, -9, 9, -11, 8, 1)
      ..cubicTo(7, 10, 0, 9, 0, 20)
      ..lineTo(0, 46);
    Paint line(Color c, double w) => Paint()
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeWidth = w
      ..color = c;
    canvas
      ..drawPath(wire, line(const Color(0xFF7A5C31), 3.4))
      ..drawPath(
        wire.shift(const Offset(-.6, -.5)),
        line(const Color(0xFFDCC38F), 1.2),
      )
      ..restore();
    final cloth = photo;
    if (cloth == null) return;
    drawHung(
      canvas,
      cloth,
      hook: peg,
      box: box,
      neck: 16,
      swing: swing.a,
      hem: swing.b * .8,
      turn: swing.y,
      hemTurn: swing.y * 1.3,
      wave: swing.b * 26,
      shadow: .8,
      hookWide: 0,
    );
  }

  @override
  bool shouldRepaint(_PegPainter old) =>
      old.photo != photo || old.peg != peg || old.box != box;
}

/// 311 The shop's pieces on rails between boards, as many rails as they need.
class DolabRails extends StatelessWidget {
  const DolabRails(this.a, {super.key});

  final LookSceneArgs a;

  @override
  Widget build(BuildContext context) {
    final items = a.items;
    if (items.isEmpty) return const SizedBox.shrink();
    final tone = OakTone.of(dark: a.dark);
    return LayoutBuilder(
      builder: (context, box) {
        final w = box.maxWidth;
        final across = w < 560 ? 2 : (w / 210).floor().clamp(3, 6);
        final cell = (w - 28 - (across - 1) * 14) / across;
        final tall = math.min(cell * 1.02, 220.0);
        final scale = MediaQuery.textScalerOf(context).scale(1).clamp(1.0, 2.0);
        final row = 40 + 8 + tall + 14 + 78 * scale + 24 + 17;
        return Baked(
          shader: Oak.shader,
          id: (a.dark, across),
          size: Size(w, row),
          paint: (canvas, size, p) {
            final back = Rect.fromLTWH(0, 0, w, row - 17);
            Oak.lay(
              canvas,
              p,
              back,
              Oak.standing,
              tone.wood,
              sun: tone.sun,
              seed: 6,
            );
            Oak.rail(canvas, 0, w, 40);
            Oak.lay(
              canvas,
              p,
              Rect.fromLTWH(0, row - 17, w, 13),
              Oak.lying,
              tone.oak,
              seed: 7,
            );
            Oak.gap(canvas, Rect.fromLTWH(0, row - 4, w, 4));
          },
          builder: (context, image) => Column(
            children: [
              for (var r = 0; r * across < items.length; r++)
                SizedBox(
                  height: row,
                  child: CustomPaint(
                    painter: PicturePainter(image),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 14),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          for (var c = 0; c < across; c++) ...[
                            if (c > 0) const SizedBox(width: 14),
                            Expanded(
                              child: r * across + c < items.length
                                  ? _piece(items[r * across + c], tall)
                                  : const SizedBox.shrink(),
                            ),
                          ],
                        ],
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

  Widget _piece(LookItem item, double tall) => Semantics(
    button: true,
    child: GestureDetector(
      key: ValueKey('look-item-${item.id}'),
      behavior: HitTestBehavior.opaque,
      onTap: () => a.onItem?.call(item.id),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            height: 40 + 8 + tall,
            width: double.infinity,
            child: HungPhoto(url: item.imageUrl, rail: 40, tall: tall),
          ),
          const SizedBox(height: 14),
          Text(
            item.name,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(
              fontFamily: a.textFace.family,
              fontFamilyFallback: a.textFace.fallback,
              fontSize: 18,
              height: 1.25,
              fontWeight: FontWeight.w700,
              color: OakTone.cream,
              decoration: TextDecoration.underline,
              decorationColor: OakTone.cream,
              decorationThickness: 1.1,
            ),
          ),
          if ((item.price ?? '').isNotEmpty)
            FittedBox(
              fit: BoxFit.scaleDown,
              alignment: AlignmentDirectional.centerStart,
              child: Row(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Text(
                    item.price!,
                    style: TextStyle(
                      fontFamily: a.textFace.family,
                      fontFamilyFallback: a.textFace.fallback,
                      fontSize: 18,
                      height: 1.35,
                      fontWeight: FontWeight.w700,
                      color: item.wasPrice == null
                          ? OakTone.cream
                          : OakTone.saleOnWood,
                    ),
                  ),
                  if (item.wasPrice != null) ...[
                    const SizedBox(width: 8),
                    Text(
                      item.wasPrice!,
                      style: TextStyle(
                        fontFamily: a.textFace.family,
                        fontFamilyFallback: a.textFace.fallback,
                        fontSize: 15.5,
                        height: 1.45,
                        color: const Color(0xFFC9B99F),
                        decoration: TextDecoration.lineThrough,
                        decorationColor: const Color(0xFFC9B99F),
                      ),
                    ),
                  ],
                ],
              ),
            ),
        ],
      ),
    ),
  );
}

/// One photo on a hook of the rail behind it, or [copies] of it one behind
/// the other, seen from the rail's end.
class HungPhoto extends StatefulWidget {
  const HungPhoto({
    super.key,
    required this.url,
    required this.rail,
    required this.tall,
    this.copies = 1,
    this.color = const Color(0xFFB59775),
  });

  final String? url;
  final double rail;
  final double tall;
  final int copies;
  final Color color;

  @override
  State<HungPhoto> createState() => _HungPhotoState();
}

class _HungPhotoState extends State<HungPhoto> with ScenePhotos {
  ScenePhoto? _sheet;
  bool _made = false;

  @override
  int get photoWidth => 640;

  @override
  ScenePhoto printed(ScenePhoto photo) =>
      photo.print(paper: const Color(0xFFFDFAF3));

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    listenTo([widget.url]);
  }

  @override
  void didUpdateWidget(HungPhoto old) {
    super.didUpdateWidget(old);
    listenTo([widget.url]);
  }

  /// A piece without a photo hangs as a length of cloth.
  Future<void> _cloth() async {
    ui.FragmentProgram? program;
    try {
      program = await LookShaders.of(Oak.shader);
    } catch (_) {}
    if (mounted) setState(() => _sheet = Oak.sheet(program, widget.color));
  }

  @override
  void dispose() {
    _sheet?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final photo = photoOf(widget.url) ?? _sheet;
    if (photo == null && !coming(widget.url) && !_made) {
      _made = true;
      unawaited(_cloth());
    }
    if (photo == null) return const SizedBox.expand();
    return RepaintBoundary(
      child: CustomPaint(
        size: Size.infinite,
        painter: _HungPainter(photo, widget.rail, widget.tall, widget.copies),
      ),
    );
  }
}

class _HungPainter extends CustomPainter {
  _HungPainter(this.photo, this.rail, this.tall, this.copies);

  final ScenePhoto photo;
  final double rail, tall;
  final int copies;

  @override
  void paint(Canvas canvas, Size size) {
    const neck = 7.0;
    if (copies < 2) {
      drawHung(
        canvas,
        photo,
        hook: Offset(size.width / 2, rail),
        box: Size(size.width * .98, tall),
        neck: neck,
        fall: const Offset(9, 11),
        hookWide: 3,
      );
      return;
    }
    final g = hungSize(photo, Size(size.width * 1.02, tall));
    final step = math.min(
      (size.width - g.width * .62 - 24) / (copies - 1),
      g.width * .2,
    );
    final all = step * (copies - 1) + g.width * .55;
    final x = (size.width - all) / 2 + g.width * .27;
    for (var i = copies - 1; i >= 0; i--) {
      drawHung(
        canvas,
        photo,
        hook: Offset(x + step * i, rail),
        box: Size(size.width * 1.02, tall),
        neck: neck,
        turn: i == 0 ? -.45 : -58 * math.pi / 180,
        hemTurn: i == 0 ? -.45 : -58 * math.pi / 180,
        light: 1 - i * .09,
        fall: const Offset(9, 8),
        hookWide: 3,
      );
    }
  }

  @override
  bool shouldRepaint(_HungPainter old) =>
      old.photo != photo ||
      old.tall != tall ||
      old.copies != copies ||
      old.rail != rail;
}
