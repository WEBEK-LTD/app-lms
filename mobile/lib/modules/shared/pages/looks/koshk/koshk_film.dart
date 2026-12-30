import 'dart:async';
import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/gestures.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../dolab/look_bake.dart';
import '../dye_bath.dart';
import '../look_pace.dart';
import 'koshk_ink.dart';

enum _Phase { rest, back, stretch, auto, pull, loose, fly, open }

/// 311 A sheet of cellophane pulled off by its sticker: it gives a little,
/// snaps, then sticks and slips under the hand. Let go early it stays torn
/// where it is; let go late, or flicked, it flies off.
class _Peel {
  _Peel(this.size, this.mid, this.r) {
    k = filmScale(size);
    to = math.atan2(size.height / 2 - mid.dy, size.width / 2 - mid.dx);
    a = to;
    give = 20 + 8 * k;
    round = (24 * k).clamp(18.0, 42.0);
  }

  final Size size;
  final Offset mid;
  final double r;
  late final double k, to, give, round;

  _Phase phase = _Phase.rest;
  double x = 0, y = 0, d = 0, fold = 0, curl = 1, torn = 0, pull = 0;
  double shock = 0, flutter = 0, fade = 1, v = 0, clock = 0, lift = 0;
  late double a;
  bool slip = false, told = false, dirty = true;
  Offset move = Offset.zero, light = Offset.zero, aim = Offset.zero;
  Offset press = Offset.zero;
  double pressed = 0;
  bool pressing = false;

  double far(double a) =>
      [
            Offset.zero,
            Offset(size.width, 0),
            Offset(0, size.height),
            Offset(size.width, size.height),
          ]
          .map(
            (c) =>
                (c.dx - mid.dx) * math.cos(a) + (c.dy - mid.dy) * math.sin(a),
          )
          .reduce(math.max);

  static double _angle(double a, double b) =>
      math.atan2(math.sin(a - b), math.cos(a - b));
  static double _to(double dt, double k) => 1 - math.exp(-dt * k);

  void hold() => phase = phase == _Phase.rest || phase == _Phase.back
      ? _Phase.stretch
      : _Phase.pull;

  /// The hand lets go, with a speed along the pull.
  void let(double speed) {
    if (phase == _Phase.stretch) {
      phase = _Phase.back;
    } else if (phase == _Phase.pull) {
      if (fold > far(a) * .24 || speed > 620) {
        fly(math.max(speed, 0));
      } else {
        phase = _Phase.loose;
        v = 0;
      }
    }
  }

  void fly([double speed = 0]) {
    phase = _Phase.fly;
    v = math.max(speed, far(a) * .7);
  }

  /// Opens by itself.
  void open() {
    if (phase == _Phase.open || phase == _Phase.fly || phase == _Phase.auto) {
      return;
    }
    if (phase == _Phase.pull || phase == _Phase.loose) return fly();
    phase = _Phase.auto;
    clock = 0;
  }

  /// One picture on; [onOpen] is told once, when what is inside can be seen.
  void frame(double dt, VoidCallback onOpen) {
    final len = math.sqrt(x * x + y * y);
    if (len > 3 && (phase == _Phase.stretch || phase == _Phase.pull)) {
      final want = to + _angle(math.atan2(y, x), to).clamp(-1.36, 1.36);
      a += _angle(want, a) * (phase == _Phase.pull ? _to(dt, 26) : 1);
    }
    final along = math.max(0.0, x * math.cos(a) + y * math.sin(a));
    move = Offset.zero;
    switch (phase) {
      case _Phase.open:
        return;
      case _Phase.rest:
        // The corner is a little up, and lifts now and then.
        clock += dt;
        final t = (clock - .9) % 4.6;
        final up = clock > .9 && t < 1.2
            ? math.pow(math.sin(t / 1.2 * math.pi), 2)
            : 0;
        final want = .44 + up * .42;
        // (Only felt under the finger: at rest the sheet looks the same, and
        // isn't drawn again for it.)
        lift += (want - lift) * _to(dt, 14);
        fold = -1.16 * r + r * .95 * lift;
        curl = r * .115;
        a = to;
      case _Phase.back || _Phase.stretch:
        if (phase == _Phase.back) {
          final s = math.exp(-dt * 16);
          x *= s;
          y *= s;
          if (len < .6) {
            x = y = 0;
            pull = 0;
            phase = _Phase.rest;
            clock = 0;
          }
        }
        move = Offset(x * .42, y * .42);
        pull += (math.min(1, len / give) * .95 - pull) * .5;
        dirty = true;
        if (phase == _Phase.stretch && along > give) {
          phase = _Phase.pull;
          shock = 1;
          slip = true;
          fold = math.max(fold, 0);
          unawaited(HapticFeedback.lightImpact());
        }
      case _Phase.auto:
        clock += dt;
        final s = math.min(1.0, clock / .13);
        x = math.cos(to) * give * s;
        y = math.sin(to) * give * s;
        move = Offset(x * .42, y * .42);
        pull = math.min(.95, clock / .13);
        dirty = true;
        if (clock > .15) {
          phase = _Phase.fly;
          d = give;
          v = far(a) * .45;
          shock = 1;
        }
      case _Phase.pull:
        final speed = (along - d).abs() / math.max(dt, .004), before = d;
        d = along;
        var tube = (2 * fold - along) / math.pi;
        final yields =
            round *
            (.5 + .22 * math.sin(fold / (13 * k)) * math.sin(fold / (31 * k)));
        if (fold < torn - 2) {
          fold = math.min(
            torn,
            fold + ((along + math.pi * round) / 2 - fold) * _to(dt, 24),
          );
          slip = false;
        } else if (tube < yields) {
          slip = true;
        } else if (speed < 60 && tube < round * .8) {
          // Held still, it creeps.
          fold += (round * .8 - tube) * math.pi * .5 * _to(dt, 4);
          dirty = true;
        }
        if (slip) {
          fold = math.min(
            fold + math.max(900 * k, speed * .9) * dt,
            (along + math.pi * round) / 2,
          );
          tube = (2 * fold - along) / math.pi;
          if (shock < .25) shock = .75;
          if (tube > round * .95) slip = false;
        }
        fold = fold.clamp(
          (along + math.pi * round * .26) / 2,
          (along + math.pi * round * 1.45) / 2,
        );
        curl = (2 * fold - along) / math.pi;
        pull +=
            (.16 + shock * .55 + math.max(0, 1 - curl / round) * .5 - pull) *
            _to(dt, 20);
        if ((before - along).abs() > .05 || slip || shock > .02) dirty = true;
        if (fold > far(a) * .8) fly(speed);
      case _Phase.loose:
        // Left half open, it relaxes and lies there.
        final want = 2 * torn * .985 - math.pi * round * 1.5;
        v += ((want - d) * 130 - v * 13) * dt;
        d += v * dt;
        fold += (torn * .985 - fold) * _to(dt, 9);
        curl = math.max(3, (2 * fold - d) / math.pi);
        pull *= math.exp(-dt * 6);
        x = math.cos(a) * d;
        y = math.sin(a) * d;
        if (v.abs() > .4) dirty = true;
      case _Phase.fly:
        final all = far(a);
        v += all * 6.4 * dt;
        d += v * dt;
        curl += (round * 2.1 - curl) * _to(dt, 7);
        fold = (d + math.pi * curl) / 2;
        flutter = math.min(1, flutter + dt * 3.4);
        pull *= math.exp(-dt * 5);
        dirty = true;
        if (fold > all * .4 && !told) {
          told = true;
          onOpen();
        }
        if (fold > all) fade = math.max(0, fade - dt * 1.2);
        if (d >
            all +
                math.sqrt(
                  size.width * size.width + size.height * size.height,
                )) {
          phase = _Phase.open;
        }
    }
    torn = math.max(torn, phase == _Phase.rest ? 0 : fold);
    shock *= math.exp(-dt * 7);
    if ((aim - light).distance > .002) {
      light = Offset.lerp(light, aim, _to(dt, 7))!;
      dirty = true;
    }
    final want = pressing ? .8 : 0.0;
    if ((want - pressed).abs() > .004) {
      pressed += (want - pressed) * _to(dt, pressing ? 18 : 6);
      dirty = true;
    }
  }
}

/// 311 The press's clock: twelve pictures a second for everything printed
/// or stamped, and when each thing was put down.
class PressClock extends ChangeNotifier {
  double now = 100;
  double opened = -100, printed = -100, stuck = -100;
  int _shown = -1;

  bool get busy => now - math.max(opened, math.max(printed, stuck)) < 1.9;

  void advance(double dt) {
    now += dt;
    final n = (now * 12).floor();
    if (n == _shown) return;
    _shown = n;
    notifyListeners();
  }

  /// Everything lies where it belongs.
  void settle() {
    opened = printed = stuck = -100;
    notifyListeners();
  }
}

enum StampKind { slap, print, drop, free }

/// 311 Put down by hand: a few still pictures, never a glide.
class Stamp extends StatelessWidget {
  const Stamp({
    super.key,
    required this.clock,
    required this.since,
    required this.kind,
    required this.child,
    this.delay = 0,
  });

  final PressClock clock;
  final double Function() since;
  final StampKind kind;
  final double delay;
  final Widget child;

  static const _none = (1.0, 1.0, 0.0, Offset.zero);

  /// Opacity, size, turn in degrees and place, [t] seconds in.
  (double, double, double, Offset) _at(double t) {
    if (t < 0) {
      return kind == StampKind.free || kind == StampKind.drop
          ? _none
          : (0, 1, 0, Offset.zero);
    }
    final (length, frames) = switch (kind) {
      StampKind.slap => (
        .42,
        const [
          (.0, (0.0, 1.7, 12.0, Offset.zero)),
          (.25, (1.0, 1.5, 9.0, Offset.zero)),
          (.5, (1.0, .92, 0.0, Offset.zero)),
          (.75, (1.0, 1.04, 0.0, Offset.zero)),
        ],
      ),
      StampKind.print => (
        .3,
        const [
          (.0, (0.0, 1.0, 0.0, Offset.zero)),
          (.34, (.5, 1.0, 0.0, Offset(9, -6))),
          (.67, (1.0, 1.0, 0.0, Offset(-3, 2))),
        ],
      ),
      StampKind.drop => (
        .34,
        const [
          (.0, (1.0, 1.0, 2.4, Offset(0, -22))),
          (.3, (1.0, 1.0, -1.0, Offset(0, 5))),
          (.6, (1.0, 1.0, 0.0, Offset(0, -3))),
        ],
      ),
      StampKind.free => (
        .34,
        const [
          (.0, (1.0, 1.045, -1.2, Offset.zero)),
          (.3, (1.0, .985, .5, Offset.zero)),
          (.6, (1.0, 1.012, 0.0, Offset.zero)),
        ],
      ),
    };
    final u = t / length;
    if (u >= 1) return _none;
    var out = frames.first.$2;
    for (final (from, frame) in frames) {
      if (u >= from) out = frame;
    }
    return out;
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: clock,
    builder: (context, child) {
      final (opacity, scale, turn, by) = _at(clock.now - since() - delay);
      return Opacity(
        opacity: opacity,
        child: Transform.translate(
          offset: by,
          child: Transform.rotate(
            angle: turn * math.pi / 180,
            child: Transform.scale(scale: scale, child: child),
          ),
        ),
      );
    },
    child: child,
  );
}

/// 311 Something wrapped in cellophane: [builder] draws what is inside, the
/// film over it is drawn live and pulled off by its round sticker. With
/// animations off, or once open, there is no film.
class Wrapped extends StatefulWidget {
  const Wrapped({
    super.key,
    required this.size,
    required this.seal,
    required this.radius,
    required this.sticker,
    required this.stickerId,
    required this.builder,
    this.label = '',
    this.print,
    this.printId,
    this.sealed = true,
    this.seed = 5.5,
    this.band = 18,
    this.bleed = 0,
    this.onOpen,
  });

  final Size size;

  /// The sticker's middle and radius; [sticker] draws it round the origin.
  final Offset seal;
  final double radius;
  final void Function(Canvas canvas) sticker;
  final Object stickerId;
  final String label;

  /// What is printed on the film itself.
  final void Function(Canvas canvas)? print;
  final Object? printId;
  final bool sealed;
  final double seed;
  final double band;

  /// How far past the packet the loose film is still drawn.
  final double bleed;
  final VoidCallback? onOpen;
  final Widget Function(
    BuildContext context,
    PressClock clock, {
    required bool sealed,
  })
  builder;

  @override
  State<Wrapped> createState() => WrappedState();
}

class WrappedState extends State<Wrapped> with SingleTickerProviderStateMixin {
  late final Ticker _ticker = createTicker(_tick);
  final clock = PressClock();
  final _film = ValueNotifier<int>(0);
  final _still = LookStill();

  /// Pictures in a row in which nothing of the film moved.
  int _quiet = 0;
  ui.FragmentProgram? _program;
  ui.Image? _folds, _round, _words;
  Object? _made, _cut;
  _Peel? _peel;
  late bool _sealed = widget.sealed;
  bool _calm = false;
  double _time = 0;
  ScrollPosition? _scroll;

  bool get sealed => _sealed;

  @override
  void initState() {
    super.initState();
    unawaited(_load());
  }

  Future<void> _load() async {
    try {
      final program = await LookShaders.of(Riso.shader);
      if (!mounted) return;
      setState(() => _program = program);
      _run();
    } catch (_) {
      // A phone that can't draw the film has the shop open.
      if (mounted) setState(() => _sealed = false);
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _calm = MediaQuery.disableAnimationsOf(context);
    if (_calm) {
      _sealed = false;
      clock.settle();
    }
    final scroll = Scrollable.maybeOf(context)?.position;
    if (scroll != _scroll) {
      _scroll?.removeListener(_scrolled);
      _scroll = scroll?..addListener(_scrolled);
    }
    _run();
  }

  /// Whoever reads on finds it open; meanwhile the light runs over it.
  void _scrolled() {
    final p = _peel, at = _scroll;
    if (p == null || !_sealed || at == null || !at.hasPixels) return;
    p.aim = Offset(
      p.aim.dx,
      (at.pixels / math.max(1, at.viewportDimension)).clamp(-1.0, 1.0) * .3,
    );
    _run();
    if (widget.bleed == 0 && at.pixels > at.viewportDimension * .22) open();
  }

  @override
  void dispose() {
    _scroll?.removeListener(_scrolled);
    _ticker.dispose();
    clock.dispose();
    _film.dispose();
    _still.dispose();
    _folds?.dispose();
    _round?.dispose();
    _words?.dispose();
    super.dispose();
  }

  void _run() {
    final on =
        !_calm &&
        TickerMode.valuesOf(context).enabled &&
        ((_sealed || _peel?.phase == _Phase.fly) && _program != null ||
            clock.busy);
    if (on && !_ticker.isActive) {
      _before = Duration.zero;
      _quiet = 0;
      unawaited(_ticker.start());
    } else if (!on && _ticker.isActive) {
      _ticker.stop();
    }
  }

  /// Another colour: another poster. A size chosen: its sticker.
  void reprint() {
    clock.printed = clock.now;
    _run();
  }

  void stick() {
    clock.stuck = clock.now;
    _run();
  }

  Duration _before = Duration.zero;
  void _tick(Duration now) {
    final dt = ((now - _before).inMicroseconds / 1e6).clamp(0.0, .05);
    if (_before > Duration.zero && _quiet == 0) {
      LookPace.tick((now - _before).inMicroseconds / 1000);
    }
    _before = now;
    _time += dt;
    clock.advance(dt);
    final p = _peel;
    if (p != null && p.phase != _Phase.open) {
      p.frame(dt, () {
        clock.opened = clock.now;
        unawaited(HapticFeedback.mediumImpact());
        setState(() => _sealed = false);
        widget.onOpen?.call();
      });
      if (p.dirty) {
        p.dirty = false;
        _quiet = 0;
        _film.value++;
      } else {
        _quiet++;
      }
      if (p.phase == _Phase.open) setState(() {});
      if (_quiet > 12 &&
          !clock.busy &&
          p.phase != _Phase.auto &&
          p.phase != _Phase.fly) {
        // Nothing moves: nothing is drawn until a hand or the page does.
        _ticker.stop();
        _film.value++;
      }
    } else if (!clock.busy) {
      clock.settle();
      _ticker.stop();
    }
  }

  void open() {
    if (!_sealed) return;
    final p = _peel;
    if (_calm || p == null || _program == null) {
      setState(() => _sealed = false);
      widget.onOpen?.call();
      return;
    }
    p.open();
    _run();
  }

  // ---- The hand ----

  int? _finger;
  Offset _grip = Offset.zero;
  bool _moved = false;
  VelocityTracker? _speed;

  void _down(PointerDownEvent e) {
    final p = _peel;
    if (_finger != null) return;
    _finger = e.pointer;
    _moved = false;
    if (p == null) return;
    _grip = e.position - Offset(p.x, p.y);
    _speed = VelocityTracker.withKind(e.kind)
      ..addPosition(e.timeStamp, e.position);
    if (p.phase == _Phase.rest ||
        p.phase == _Phase.back ||
        p.phase == _Phase.loose) {
      p.hold();
    }
    _run();
  }

  void _moveTo(PointerMoveEvent e) {
    final p = _peel;
    if (e.pointer != _finger || p == null) return;
    final by = e.position - _grip;
    _speed?.addPosition(e.timeStamp, e.position);
    if (p.phase == _Phase.stretch || p.phase == _Phase.pull) {
      p
        ..x = by.dx
        ..y = by.dy
        ..dirty = true;
      _run();
    }
    if (by.distance > 7) _moved = true;
  }

  void _up(PointerEvent e) {
    final p = _peel;
    if (e.pointer != _finger) return;
    _finger = null;
    // Pressed before the film is there: it simply opens.
    if (p == null) return e is PointerUpEvent ? open() : null;
    if (!_moved && e is PointerUpEvent) {
      if (p.phase == _Phase.pull) p.phase = _Phase.loose;
      return open();
    }
    final v = _speed?.getVelocity().pixelsPerSecond ?? Offset.zero;
    p.let(v.dx * math.cos(p.a) + v.dy * math.sin(p.a));
    if (p.phase == _Phase.loose) setState(() {});
    _run();
  }

  void _make() {
    final program = _program;
    final ratio = math.min(2.0, MediaQuery.devicePixelRatioOf(context));
    final id = (
      program,
      widget.size,
      widget.seal,
      widget.radius,
      widget.stickerId,
      widget.printId,
      ratio,
    );
    if (program == null || !_sealed || id == _made) return;
    _made = id;
    // Another word or price keeps the sheet; another size folds a new one.
    final cut = (widget.size, widget.seal, widget.radius);
    if (cut != _cut) {
      _cut = cut;
      _peel = _Peel(widget.size, widget.seal, widget.radius);
      _folds?.dispose();
      _folds = foldSheet(
        program,
        widget.size,
        seed: widget.seed,
        mid: widget.seal,
        r: widget.radius,
      );
    }
    _peel!.dirty = true;
    _round?.dispose();
    _round = bakeImage(Size.square(widget.radius * 2), ratio * 1.2, null, (
      canvas,
      size,
      _,
    ) {
      canvas.translate(widget.radius, widget.radius);
      widget.sticker(canvas);
    });
    _words?.dispose();
    _words = widget.print == null
        ? null
        : bakeImage(
            widget.size,
            math.min(ratio, 1.8),
            null,
            (canvas, _, _) => widget.print!(canvas),
          );
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _run();
    });
  }

  @override
  Widget build(BuildContext context) {
    _make();
    final p = _peel, program = _program;
    final film =
        p != null &&
        program != null &&
        _folds != null &&
        p.phase != _Phase.open &&
        !_calm;
    final loose = p != null && p.phase == _Phase.loose
        ? Offset(p.x, p.y)
        : Offset.zero;
    final r = math.max(widget.radius, 24.0);
    return SizedBox.fromSize(
      size: widget.size,
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          Positioned.fill(
            child: ExcludeSemantics(
              excluding: _sealed && widget.print != null,
              child: IgnorePointer(
                ignoring: _sealed && widget.print != null,
                child: widget.builder(context, clock, sealed: _sealed),
              ),
            ),
          ),
          if (film)
            Positioned(
              left: -widget.bleed,
              right: -widget.bleed,
              top: -widget.bleed,
              bottom: -widget.bleed,
              child: Listener(
                // A finger on the film pushes it in; the page still scrolls.
                behavior: HitTestBehavior.translucent,
                onPointerDown: (e) => _dent(p, e.localPosition, true),
                onPointerMove: (e) => _dent(p, e.localPosition, true),
                onPointerUp: (e) => _dent(p, e.localPosition, false),
                onPointerCancel: (e) => _dent(p, e.localPosition, false),
                child: RepaintBoundary(
                  child: CustomPaint(
                    painter: _FilmPainter(
                      this,
                      p,
                      program,
                      _film,
                      MediaQuery.devicePixelRatioOf(context),
                    ),
                  ),
                ),
              ),
            ),
          if (_sealed)
            Positioned(
              left: widget.seal.dx - r + loose.dx,
              top: widget.seal.dy - r + loose.dy,
              width: r * 2,
              height: r * 2,
              child: Semantics(
                button: true,
                label: widget.label,
                onTap: open,
                child: RawGestureDetector(
                  // The hand holds the sticker, so the page keeps still.
                  gestures: {
                    EagerGestureRecognizer:
                        GestureRecognizerFactoryWithHandlers<
                          EagerGestureRecognizer
                        >(EagerGestureRecognizer.new, (_) {}),
                  },
                  child: Listener(
                    key: const ValueKey('look-seal'),
                    behavior: HitTestBehavior.opaque,
                    onPointerDown: _down,
                    onPointerMove: _moveTo,
                    onPointerUp: _up,
                    onPointerCancel: _up,
                    child: film
                        ? const SizedBox.expand()
                        : CustomPaint(
                            painter: _SealPainter(
                              widget.sticker,
                              widget.stickerId,
                            ),
                          ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }

  void _dent(_Peel p, Offset at, bool on) {
    at -= Offset(widget.bleed, widget.bleed);
    p
      ..press = p.pressing ? Offset.lerp(p.press, at, .5)! : at
      ..pressing = on && (at - widget.seal).distance > widget.radius;
    p.aim = Offset(
      (at.dx / widget.size.width - .5).clamp(-.5, .5) * -.34,
      (at.dy / widget.size.height - .5).clamp(-.5, .5) * -.26,
    );
    _run();
  }
}

class _SealPainter extends CustomPainter {
  _SealPainter(this.draw, this.id);

  final void Function(Canvas canvas) draw;
  final Object id;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.translate(size.width / 2, size.height / 2);
    draw(canvas);
  }

  @override
  bool shouldRepaint(_SealPainter old) => old.id != id;
}

class _FilmPainter extends CustomPainter {
  _FilmPainter(this.of, this.p, this.program, Listenable film, this.ratio)
    : super(repaint: film);

  final WrappedState of;
  final _Peel p;
  final ui.FragmentProgram program;
  final double ratio;
  ui.FragmentShader? _last;

  @override
  void paint(Canvas canvas, Size size) {
    final b = Offset(of.widget.bleed, of.widget.bleed), folds = of._folds;
    if (folds == null || p.fade <= 0) return;
    _last?.dispose();
    final paint = Paint()
      ..shader = _last = koshkShader(
        program,
        mode: 1,
        size: size,
        sheet: b & of.widget.size,
        mid: p.mid + b,
        r: p.r,
        seed: of.widget.seed,
        scale: p.k,
        dir: Offset(math.cos(p.a), math.sin(p.a)),
        light: p.light,
        move: p.move,
        press: p.press + b,
        pressed: p.pressed,
        fold: p.fold,
        torn: p.torn,
        curl: p.curl,
        pull: p.pull,
        band: of.widget.band,
        flutter: p.flutter,
        time: of._time % 100,
        fade: p.fade,
        folds: folds,
        sticker: of._round,
        print: of._words,
      );
    if (of._ticker.isActive && of._quiet <= 12) {
      return LookPace.draw(canvas, Offset.zero & size, paint, ratio: ratio);
    }
    of._still.draw(
      canvas,
      size,
      ratio,
      LookKey(
        [
          p.light.dx,
          p.light.dy,
          p.move.dx,
          p.move.dy,
          p.press.dx,
          p.press.dy, //
          p.pressed, p.fold > .5 ? p.fold : 0, p.torn, p.curl, p.pull, p.a,
          p.flutter, p.fade,
        ],
        [folds, of._round, of._words],
      ),
      (canvas) => canvas.drawRect(Offset.zero & size, paint),
    );
  }

  @override
  bool shouldRepaint(_FilmPainter old) => true;
}
