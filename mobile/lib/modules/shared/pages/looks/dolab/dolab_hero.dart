import 'dart:async';
import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../dye_bath.dart';
import '../look_face.dart';
import '../look_piece.dart';
import '../look_scene.dart';
import 'dolab_oak.dart';
import 'dolab_rail.dart';
import 'look_bake.dart';
import 'look_photos.dart';

/// What hangs on the rail: a dye of the piece on the stage, or another piece.
class _Hung {
  const _Hung({
    required this.name,
    this.note,
    this.price,
    this.was,
    this.url,
    this.color = const Color(0xFFB59775),
    this.dye,
    this.item,
    this.sizes = const [],
  });

  final String name;
  final String? note, price, was, url;
  final Color color;

  /// Its place in the piece's dyes, or its product's number.
  final int? dye;
  final int? item;
  final List<LookSize> sizes;
}

/// 311 The home's first screen: the doors open on a brass rail, and the
/// piece in all its dyes (or, with one dye, the shop's pieces) slides,
/// knocks and swings on it. The front one's tag says what it is and turns
/// over to its sizes.
class DolabHero extends StatefulWidget {
  const DolabHero(this.a, {super.key});

  final LookSceneArgs a;

  @override
  State<DolabHero> createState() => _DolabHeroState();
}

class _DolabHeroState extends State<DolabHero>
    with SingleTickerProviderStateMixin, ScenePhotos {
  late final Ticker _ticker = createTicker(_tick);
  final _clock = ValueNotifier<int>(0);
  List<_Hung> _hung = const [];
  late RailBody _rail;
  String _sort = '';
  ui.FragmentProgram? _oak;
  final _sheets = <Color, ScenePhoto>{};
  bool _calm = false;
  bool _turned = false;

  /// The doors open once while the app is open; 0 shut, 1 away.
  static bool _opened = false;
  double _door = _opened ? 1 : 0;
  double _wait = .3;
  bool _hurry = false;

  @override
  ScenePhoto printed(ScenePhoto photo) =>
      photo.print(paper: OakTone.of(dark: false).paper);

  @override
  void initState() {
    super.initState();
    _rail = RailBody(0, at: 0);
    unawaited(_load());
  }

  Future<void> _load() async {
    try {
      final program = await LookShaders.of(Oak.shader);
      if (!mounted) return;
      setState(() {
        _oak = program;
        for (final s in _sheets.values) {
          s.dispose();
        }
        _sheets.clear();
      });
    } catch (_) {}
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _calm = MediaQuery.disableAnimationsOf(context);
    if (_calm) {
      _door = 1;
      _rail.rest();
    }
    _hang();
    _run();
  }

  @override
  void didUpdateWidget(DolabHero old) {
    super.didUpdateWidget(old);
    _hang();
    if (widget.a.dye != old.a.dye) {
      final i = _hung.indexWhere((h) => h.dye == widget.a.dye);
      if (i >= 0 && i != _rail.at) _go(i, tell: false);
    }
  }

  /// The rail's pieces. The chosen dye starts in the middle of the row, so
  /// the wardrobe is full on both sides.
  void _hang() {
    final a = widget.a, p = a.piece;
    final dyes = p?.dyes ?? const <LookDye>[];
    final list = <_Hung>[
      if (p != null && dyes.length > 1)
        for (final (i, d) in dyes.indexed)
          _Hung(
            name: p.name,
            note: d.name,
            price: p.price,
            was: p.wasPrice,
            url: d.imageUrl,
            color: d.color,
            dye: i,
            sizes: p.sizes,
          )
      else ...[
        if (p != null)
          _Hung(
            name: p.name,
            note: dyes.firstOrNull?.name,
            price: p.price,
            was: p.wasPrice,
            url: dyes.firstOrNull?.imageUrl,
            color: dyes.firstOrNull?.color ?? const Color(0xFFB59775),
            dye: 0,
            sizes: p.sizes,
          ),
        for (final i in a.items.where((i) => i.id != p?.id).take(13))
          _Hung(
            name: i.name,
            price: i.price,
            was: i.wasPrice,
            url: i.imageUrl,
            item: i.id,
          ),
      ],
    ];
    final sort = [for (final h in list) '${h.dye}/${h.item}/${h.url}']
        .join('|');
    final n = list.length;
    final on = dyes.length > 1 ? a.dye.clamp(0, n - 1) : 0;
    if (sort != _sort) {
      _sort = sort;
      _shift = n == 0 ? 0 : (on - n ~/ 2) % n;
      _rail = RailBody(n, at: n ~/ 2);
      _turned = false;
    }
    _hung = [for (var k = 0; k < n; k++) list[(k + _shift) % n]];
    listenTo(_hung.map((h) => h.url));
    _lastWidth = -1;
  }

  int _shift = 0;
  double _lastWidth = -1;

  @override
  void dispose() {
    _ticker.dispose();
    _clock.dispose();
    for (final s in _sheets.values) {
      s.dispose();
    }
    super.dispose();
  }

  bool get _moving => _door < 1 || !_rail.quiet;

  void _run() {
    final on = !_calm && TickerMode.valuesOf(context).enabled && _moving;
    if (on && !_ticker.isActive) {
      _before = Duration.zero;
      unawaited(_ticker.start());
    } else if (!on && _ticker.isActive) {
      _ticker.stop();
    }
  }

  Duration _before = Duration.zero;
  void _tick(Duration now) {
    final dt = ((now - _before).inMicroseconds / 1e6).clamp(0.0, .05);
    _before = now;
    if (_door < 1) {
      _wait -= _hurry ? dt * 6 : dt;
      if (_wait <= 0) {
        final was = _door;
        _door = math.min(1, _door + dt / (_hurry ? .28 : 1.05));
        if (was < .25 && _door >= .25) _rail.breeze();
        if (_door >= 1) {
          _opened = true;
          setState(() {});
        }
      }
    }
    if (!_rail.quiet) _rail.advance(dt);
    _clock.value++;
    if (!_moving) {
      _rail.rest();
      _clock.value++;
      _ticker.stop();
    }
  }

  void _go(int i, {double speed = 0, bool tell = true}) {
    i = i.clamp(0, _hung.length - 1);
    final changed = i != _rail.at;
    setState(() {
      _rail.go(i, speed);
      if (changed) _turned = false;
      if (_calm) _rail.rest();
    });
    _clock.value++;
    _run();
    if (changed && tell) {
      unawaited(HapticFeedback.selectionClick());
      if (_hung[i].dye case final d?) widget.a.onDye?.call(d);
    }
  }

  void _press(int i) {
    if (i != _rail.at) return _go(i);
    final h = _hung[i];
    if (h.item case final id?) {
      widget.a.onItem?.call(id);
    } else {
      widget.a.onOpen?.call();
    }
  }

  ScenePhoto? _look(_Hung h) => coming(h.url)
      ? null
      : photoOf(h.url) ?? (_sheets[h.color] ??= Oak.sheet(_oak, h.color));

  /// The piece under a point: the front one first, then the nearest hook.
  int _under(double x, double y) {
    final front = _rail.items[_rail.c.round().clamp(0, _rail.n - 1)];
    final reach = _rail.gw * (y < _rail.gh * .42 ? .44 : .3);
    if ((x - front.x).abs() < reach) return front.i;
    var best = front.i, far = double.infinity;
    for (final it in _rail.items) {
      final d = (it.x + (it.i - _rail.c).sign * _rail.gw * .09 - x).abs();
      if (it != front && d < far) {
        far = d;
        best = it.i;
      }
    }
    return best;
  }

  double _f0 = 0, _drag = 0;

  @override
  Widget build(BuildContext context) {
    final a = widget.a, tone = OakTone.of(dark: a.dark);
    final screen = MediaQuery.sizeOf(context);
    final height = a.height ?? screen.height.clamp(600.0, 1180.0);
    final rtl = Directionality.of(context) == TextDirection.rtl;
    return SizedBox(
      height: height,
      child: LayoutBuilder(
        builder: (context, box) {
          final w = box.maxWidth, top = a.topInset;
          final title = (a.title ?? '').trim();
          final style = TextStyle(
            fontFamily: a.face.family,
            fontFamilyFallback: a.face.fallback,
            fontWeight: FontWeight.w900,
            height: 1.07,
            color: tone.ink,
          );
          final wide = w > 700;
          final fit = title.isEmpty
              ? null
              : FitText.of(
                  title,
                  style,
                  width: w - 34,
                  maxSize: math.min(height * (wide ? .11 : .118), 108),
                );
          final band = fit == null
              ? 0.0
              : fit.size * 1.12 * fit.lines.length + 20 + 24;
          final strip = wide ? math.min(120.0, w * .086) : 26.0;
          final caseH = height - band;
          final room = w - strip, left = rtl ? 0.0 : strip;
          final rail = top + (wide ? 46 : 40);
          final neck = wide ? 14.0 : 12.0;
          final gh = math.max(
            120.0,
            math.min(
              (caseH - 52 - rail - neck - 14) * 1.03,
              w * (wide ? .72 : 1.06),
            ),
          );
          final gw = gh * .9217, cx = left + room / 2;
          if (_lastWidth != w + gh) {
            _lastWidth = w + gh;
            final half = math.max(1, _rail.n / 2);
            _rail
              ..gh = gh
              ..gw = gw
              ..open = gw * (wide ? .43 : .37)
              ..sp = ((room / 2 - gw * .4 - gw * .2) / half).clamp(
                gw * .05,
                gw * .17,
              )
              ..rest();
            if (!_calm && _door < 1) {
              WidgetsBinding.instance.addPostFrameCallback(
                (_) => mounted ? _run() : null,
              );
            }
          }
          final pieceBox = Size(gw * .94, gh * .925);
          final front = _hung.isEmpty ? null : _hung[_rail.at];
          final sill = Rect.fromLTWH(left, caseH - 52, room, 52);

          return Listener(
            onPointerDown: (_) => _hurry = true,
            child: Stack(
              clipBehavior: Clip.hardEdge,
              children: [
                Baked.surface(
                  shader: Oak.shader,
                  id: (a.dark, rtl, caseH, rail, a.page, fit != null),
                  size: Size(w, height),
                  paint: (canvas, size, p) => _room(
                    canvas,
                    size,
                    p,
                    tone,
                    Rect.fromLTWH(left, 0, room, caseH),
                    rail: rail,
                    page: fit == null ? null : a.page,
                  ),
                ),
                Positioned(
                  left: left,
                  top: 0,
                  width: room,
                  height: caseH - 52,
                  child: _handled(
                    cx - left,
                    rail,
                    RepaintBoundary(
                      child: CustomPaint(
                        size: Size.infinite,
                        painter: _RailPainter(
                          clock: _clock,
                          rail: _rail,
                          look: (i) => _look(_hung[i]),
                          cx: cx - left,
                          y: rail,
                          neck: neck,
                          box: pieceBox,
                          mark: Object.hashAll([
                            _sort,
                            _oak,
                            for (final h in _hung)
                              (photoOf(h.url), coming(h.url)),
                          ]),
                        ),
                      ),
                    ),
                  ),
                ),
                // Every hanger is a place to press, by finger or by voice.
                for (final it in _rail.items)
                  _spot(it, left, room, cx, rail, gw, gh),
                if (front != null)
                  _tagOn(
                    front,
                    cx,
                    rail + neck + gh * .45,
                    gw,
                    gh,
                    left,
                    sill.top,
                  ),
                Positioned.fromRect(rect: sill, child: _sill(front, tone)),
                if (fit != null)
                  PositionedDirectional(
                    start: 17,
                    end: 17,
                    top: caseH + 20,
                    child: Semantics(
                      header: true,
                      label: title,
                      excludeSemantics: true,
                      child: Text(
                        fit.lines.join('\n'),
                        maxLines: fit.lines.length,
                        softWrap: false,
                        textScaler: TextScaler.noScaling,
                        style: style.copyWith(fontSize: fit.size),
                      ),
                    ),
                  ),
                Positioned(
                  left: 0,
                  top: 0,
                  width: w,
                  height: caseH + 20,
                  child: IgnorePointer(
                    child: Baked(
                      shader: Oak.shader,
                      id: (a.dark, 'door', screen.height),
                      size: Size(w / 2, caseH),
                      paint: (canvas, size, p) =>
                          _leaf(canvas, size, p, tone, screen.height),
                      builder: (_, image) => RepaintBoundary(
                        child: CustomPaint(
                          painter: _DoorPainter(
                            clock: _clock,
                            door: () => _door,
                            leaf: image,
                            caseH: caseH,
                            strip: strip,
                            rtl: rtl,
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
      ),
    );
  }

  /// The name of the piece [by] places from the front one.
  String _said(int by) {
    final h = _rail.at + by < 0 ? null : _hung.elementAtOrNull(_rail.at + by);
    return h == null ? '' : h.note ?? h.name;
  }

  Widget _handled(double cx, double rail, Widget child) => Semantics(
    container: true,
    slider: true,
    onIncrease: _said(1).isEmpty ? null : () => _go(_rail.at + 1),
    onDecrease: _said(-1).isEmpty ? null : () => _go(_rail.at - 1),
    value: _said(0),
    increasedValue: _said(1),
    decreasedValue: _said(-1),
    child: GestureDetector(
      key: const ValueKey('look-rail'),
      behavior: HitTestBehavior.opaque,
      excludeFromSemantics: true,
      onTapUp: _hung.isEmpty
          ? null
          : (d) => _press(
              _under(d.localPosition.dx - cx, d.localPosition.dy - rail),
            ),
      onHorizontalDragStart: _hung.isEmpty
          ? null
          : (d) {
              final x = d.localPosition.dx - cx, y = d.localPosition.dy - rail;
              _f0 = x;
              _drag = 0;
              if (_calm) return;
              _rail.grab(_rail.items[_under(x, y)], x, y);
              _run();
            },
      onHorizontalDragUpdate: (d) {
        _drag += d.delta.dx;
        _rail.hand?.fx = _f0 + _drag;
      },
      onHorizontalDragEnd: (d) {
        if (_hung.isEmpty) return;
        if (_calm) {
          if (_drag.abs() > 24) _go(_rail.at - _drag.sign.toInt());
          return;
        }
        final was = _rail.at;
        _rail.release(d.primaryVelocity ?? 0, _drag);
        final to = _rail.at, speed = _rail.vc;
        _rail.at = was;
        _go(to, speed: speed);
      },
      onHorizontalDragCancel: () {
        if (_rail.hand != null) {
          _rail.release(0, 0);
          _run();
        }
      },
      child: child,
    ),
  );

  Widget _spot(
    Hanger it,
    double left,
    double room,
    double cx,
    double rail,
    double gw,
    double gh,
  ) {
    final h = _hung[it.i], u = it.i - _rail.at;
    final x = cx + _rail.place(u.toDouble());
    final r = u == 0
        ? Rect.fromLTRB(x - gw * .3, rail + 40, x + gw * .3, rail + gh * .9)
        : Rect.fromLTWH(
            x + (u < 0 ? -_rail.sp * .5 : -_rail.sp * .5),
            rail - 6,
            _rail.sp,
            gh * .8,
          );
    if (r.right < left || r.left > left + room) return const SizedBox.shrink();
    return Positioned.fromRect(
      rect: r,
      child: Semantics(
        button: true,
        selected: u == 0,
        label: h.dye == null ? h.name : h.note ?? h.name,
        onTap: () => _press(it.i),
        child: GestureDetector(
          key: ValueKey(
            h.item != null
                ? 'look-item-${h.item}'
                : 'look-dye-${widget.a.piece!.dyes.elementAtOrNull(h.dye!)?.key}',
          ),
          behavior: HitTestBehavior.translucent,
          excludeFromSemantics: true,
          onTap: () => _press(it.i),
        ),
      ),
    );
  }

  Widget _tagOn(
    _Hung h,
    double cx,
    double y,
    double gw,
    double gh,
    double left,
    double foot,
  ) {
    final em = (gh / 25).clamp(12.5, 15.0),
        wide = em * 9.8 * (_turned ? 1.24 : 1);
    // It hangs from the sleeve's seam, higher where the sill comes too near.
    final low = foot - em * 1.15 * 10.4 - (h.sizes.isEmpty ? 6 : 50);
    final top = math.max(28.0, math.min(y, low));
    return AnimatedBuilder(
      animation: _clock,
      builder: (context, child) {
        final it = _rail.items[_rail.at];
        final off = (_rail.at - _rail.c).abs();
        final show = (1.7 - off * 3).clamp(0.0, 1.0) * (_door < .8 ? 0 : 1);
        return Positioned(
          left: math.max(left + 7, cx + it.x - gw * .33 - wide / 2),
          top: top,
          width: wide,
          child: IgnorePointer(
            ignoring: show < .5,
            child: Opacity(
              opacity: show.toDouble(),
              child: Transform.rotate(
                angle: -it.t + it.a - .06,
                alignment: Alignment.topCenter,
                child: child,
              ),
            ),
          ),
        );
      },
      child: _Tag(
        h,
        a: widget.a,
        em: em,
        turned: _turned,
        calm: _calm,
        onTurn: () => setState(() => _turned = !_turned),
        onSize: (s) {
          widget.a.onSize?.call(s);
          setState(() => _turned = false);
        },
        onOpen: () => _press(_rail.at),
      ),
    );
  }

  Widget _sill(_Hung? front, OakTone tone) {
    final a = widget.a;
    final own = front?.item == null;
    final buys = own && a.onBuy != null && a.piece != null;
    final label = own
        ? ((a.button ?? '').trim().isEmpty ? a.buyLabel : a.button!.trim())
        : front!.name;
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 8),
      child: Row(
        textDirection: TextDirection.ltr,
        children: [
          _step(Symbols.chevron_left_rounded, -1),
          Expanded(
            child: Center(
              child: front == null || (own && !buys) || label.isEmpty
                  ? const SizedBox.shrink()
                  : Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 10),
                      child: _Paper(
                        key: ValueKey(buys ? 'look-buy' : 'look-go'),
                        onTap: buys ? a.onBuy : () => _press(_rail.at),
                        padding: const EdgeInsets.symmetric(horizontal: 14),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          textDirection: Directionality.of(context),
                          children: [
                            Flexible(
                              child: FittedBox(
                                fit: BoxFit.scaleDown,
                                child: ConstrainedBox(
                                  constraints: const BoxConstraints(
                                    maxWidth: 260,
                                  ),
                                  child: Text(
                                    label,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    textScaler: MediaQuery.textScalerOf(context)
                                        .clamp(maxScaleFactor: 1.2),
                                    style: TextStyle(
                                      fontFamily: a.textFace.family,
                                      fontFamilyFallback: a.textFace.fallback,
                                      fontSize: 18,
                                      height: 1.2,
                                      fontWeight: FontWeight.w700,
                                      color: OakTone.pen,
                                    ),
                                  ),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
            ),
          ),
          _step(Symbols.chevron_right_rounded, 1),
        ],
      ),
    );
  }

  Widget _step(IconData icon, int by) {
    final to = _rail.at + by, on = to >= 0 && to < _hung.length;
    if (_hung.length < 2) return const SizedBox(width: 44);
    return Opacity(
      opacity: on ? 1 : .45,
      child: _Paper(
        key: ValueKey(by < 0 ? 'look-left' : 'look-right'),
        width: 44,
        label: _said(by),
        onTap: on ? () => _go(to) : null,
        // Left is left here, in both directions.
        child: Icon(
          icon,
          size: 26,
          color: OakTone.pen,
          textDirection: TextDirection.ltr,
        ),
      ),
    );
  }

  /// The case, its rail and its sill, and the wall under it.
  static void _room(
    Canvas canvas,
    Size size,
    ui.FragmentProgram? p,
    OakTone tone,
    Rect box, {
    required double rail,
    Color? page,
  }) {
    final all = Offset.zero & size;
    Oak.lay(
      canvas,
      p,
      all,
      Oak.plaster,
      tone.wall,
      lit: tone.lit,
      sun: tone.sun,
    );
    final back = Rect.fromLTRB(box.left, 0, box.right, box.bottom - 52);
    final sill = Rect.fromLTRB(box.left, back.bottom, box.right, box.bottom);
    canvas.drawRect(
      box.inflate(4).shift(const Offset(0, 12)),
      Paint()
        ..color = const Color(0x59281808)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 11),
    );
    Oak.gap(canvas, box.inflate(4));
    Oak.lay(canvas, p, back, Oak.standing, tone.wood, sun: tone.sun, seed: 1);
    Oak.lay(canvas, p, sill, Oak.lying, tone.sill, seed: 2);
    Oak.gap(canvas, Rect.fromLTRB(box.left, sill.top - 3, box.right, sill.top));
    Oak.shade(
      canvas,
      Rect.fromLTRB(box.left, sill.top - 24, box.right, sill.top - 3),
      Offset(0, sill.top - 24),
      Offset(0, sill.top - 3),
      const [Color(0x000D0703), Color(0x660D0703)],
    );
    Oak.rail(canvas, box.left, box.right, rail);
    if (page != null) {
      Oak.shade(
        canvas,
        Rect.fromLTRB(0, size.height - 56, size.width, size.height),
        Offset(0, size.height - 56),
        Offset(0, size.height),
        [page.withValues(alpha: 0), page],
      );
    }
  }

  static void _leaf(
    Canvas canvas,
    Size size,
    ui.FragmentProgram? p,
    OakTone tone,
    double view,
  ) => Oak.lay(
    canvas,
    p,
    Offset.zero & size,
    Oak.fluted,
    tone.oak,
    sun: tone.sun,
    seed: 3,
    view: Size(size.width * 2, view),
  );
}

/// All that hangs, the furthest first.
class _RailPainter extends CustomPainter {
  _RailPainter({
    required Listenable clock,
    required this.rail,
    required this.look,
    required this.cx,
    required this.y,
    required this.neck,
    required this.box,
    required this.mark,
  }) : super(repaint: clock);

  final RailBody rail;
  final ScenePhoto? Function(int i) look;
  final double cx, y, neck;
  final Size box;
  final int mark;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.clipRect(Rect.fromLTRB(0, 0, size.width, size.height + 40));
    final order = [...rail.items]
      ..sort((p, q) => (q.i - rail.c).abs().compareTo((p.i - rail.c).abs()));
    for (final it in order) {
      final off = (it.i - rail.c).abs(), x = cx + it.x;
      if (x < -box.width * .3 || x > size.width + box.width * .3) continue;
      final photo = look(it.i);
      if (photo == null) {
        Oak.hook(canvas, x, y - 9, y + 26);
        continue;
      }
      final aside = RailBody.aside(off);
      drawHung(
        canvas,
        photo,
        hook: Offset(x, y),
        box: box,
        neck: neck,
        scale: rail.scale(it),
        swing: it.a,
        hem: it.b * .8,
        turn: it.y,
        hemTurn: it.yh,
        light: 1 - (.2 + off * .03).clamp(0, .5) * aside,
        shadow: 1 - .55 * aside,
        fall: Offset(20 - 10 * aside, 22 - 10 * aside),
        wave: it.b * 26,
      );
    }
  }

  @override
  bool shouldRepaint(_RailPainter old) =>
      old.rail != rail ||
      old.box != box ||
      old.cx != cx ||
      old.y != y ||
      old.mark != mark;
}

/// The two leaves on one vanishing point; the one on the reading side stays
/// open at the edge.
class _DoorPainter extends CustomPainter {
  _DoorPainter({
    required Listenable clock,
    required this.door,
    required this.leaf,
    required this.caseH,
    required this.strip,
    required this.rtl,
  }) : super(repaint: clock);

  final double Function() door;
  final ui.Image leaf;
  final double caseH, strip;
  final bool rtl;

  @override
  void paint(Canvas canvas, Size size) {
    final t = Curves.easeInOutCubic.transform(door());
    if (t < 1) {
      canvas.drawRect(
        Rect.fromLTWH(0, 0, size.width, caseH),
        Paint()
          ..color = const Color(0xFF0E0701).withValues(alpha: .74 * (1 - t)),
      );
    }
    for (final right in [false, true]) {
      if (t >= 1 && right != rtl) continue;
      // At rest it stands just past square, seen on its inside edge.
      _leaf(canvas, size.width, right, t * 114 * math.pi / 180);
    }
  }

  void _leaf(Canvas canvas, double width, bool right, double angle) {
    final w = width / 2;
    if (angle > math.pi / 2 && right != rtl) return;
    // A leaf folded back is drawn as the strip of it that is seen.
    final past = angle > math.pi / 2 - .16;
    final open = past ? 1.0 : math.cos(angle);
    const eye = 1700.0;
    final deep = past
        ? .055
        : -math.sin(angle) * w / (eye + math.sin(angle) * w) * -1;
    final near = past ? strip : w * open;
    final grow = 1 + deep * (past ? 1 : .9);
    final hinge = right ? width : 0.0, tip = right ? width - near : near;
    final mid = caseH * .44;
    double yAt(double y, double g) => mid + (y - mid) * g;
    // The hinge stands at the wall, the free edge comes towards you.
    final gh = past ? 1.0 + .03 : 1.0, gt = past ? 1.0 : grow;
    final pos = [
      Offset(hinge, yAt(0, gh)),
      Offset(tip, yAt(0, gt)),
      Offset(tip, yAt(caseH, gt)),
      Offset(hinge, yAt(caseH, gh)),
    ];
    final iw = leaf.width.toDouble(), ih = leaf.height.toDouble();
    final u0 = right ? iw : 0.0,
        u1 = past ? (right ? iw * .6 : iw * .4) : (right ? 0.0 : iw);
    final shade = past ? .92 : 1 - .45 * math.sin(angle);
    final v = (255 * shade).round();
    const steps = 8;
    final p = <Offset>[], q = <Offset>[], c = <Color>[], index = <int>[];
    for (var i = 0; i <= steps; i++) {
      final k = i / steps;
      p
        ..add(Offset.lerp(pos[0], pos[1], k)!)
        ..add(Offset.lerp(pos[3], pos[2], k)!);
      final u = u0 + (u1 - u0) * k;
      q
        ..add(Offset(u, 0))
        ..add(Offset(u, ih));
      final dim = past ? (v * (1 - .25 * k)).round() : v;
      c
        ..add(Color.fromARGB(255, dim, dim, dim))
        ..add(Color.fromARGB(255, dim, dim, dim));
      if (i > 0) {
        final j = i * 2;
        index.addAll([j - 2, j - 1, j, j - 1, j + 1, j]);
      }
    }
    final mesh = ui.Vertices(
      VertexMode.triangles,
      p,
      textureCoordinates: q,
      colors: c,
      indices: index,
    );
    canvas.drawVertices(
      mesh,
      BlendMode.modulate,
      Paint()
        ..shader = ui.ImageShader(
          leaf,
          TileMode.clamp,
          TileMode.clamp,
          Matrix4.identity().storage,
          filterQuality: FilterQuality.medium,
        ),
    );
    mesh.dispose();
    if (past) {
      canvas.drawLine(
        pos[1],
        pos[2],
        Paint()
          ..color = OakTone.gap
          ..strokeWidth = 1.5,
      );
    } else {
      // The long brass pull.
      final x = hinge + (tip - hinge) * .92, wide = 10 * open;
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromCenter(
            center: Offset(x, yAt(caseH * .815, gt)),
            width: math.max(2, wide),
            height: caseH * .19,
          ),
          const Radius.circular(5),
        ),
        Paint()
          ..shader = ui.Gradient.linear(
            Offset(x - wide / 2, 0),
            Offset(x + wide / 2 + .1, 0),
            OakTone.rod,
            OakTone.rodStops,
          ),
      );
    }
  }

  @override
  bool shouldRepaint(_DoorPainter old) => true;
}

/// A strip of paper to press: one tone, one shadow.
class _Paper extends StatelessWidget {
  const _Paper({
    super.key,
    required this.child,
    this.onTap,
    this.width,
    this.label,
    this.padding = EdgeInsets.zero,
  });

  final Widget child;
  final VoidCallback? onTap;
  final double? width;
  final String? label;
  final EdgeInsets padding;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    enabled: onTap != null,
    label: label,
    child: DecoratedBox(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(2),
        boxShadow: const [
          BoxShadow(
            color: Color(0x521E1206),
            blurRadius: 6,
            offset: Offset(2, 3),
          ),
        ],
      ),
      child: Material(
        color: const Color(0xFFF8F3E8),
        borderRadius: BorderRadius.circular(2),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: Container(
            width: width,
            height: 44,
            padding: padding,
            alignment: width == null ? null : Alignment.center,
            child: width == null ? Center(widthFactor: 1, child: child) : child,
          ),
        ),
      ),
    ),
  );
}

/// The price tag on its thread: what the piece is, and on its back the sizes
/// as the round dividers of a shop's rail.
class _Tag extends StatelessWidget {
  const _Tag(
    this.h, {
    required this.a,
    required this.em,
    required this.turned,
    required this.calm,
    required this.onTurn,
    required this.onSize,
    required this.onOpen,
  });

  final _Hung h;
  final LookSceneArgs a;
  final double em;
  final bool turned, calm;
  final VoidCallback onTurn, onOpen;
  final ValueChanged<String> onSize;

  @override
  Widget build(BuildContext context) => MediaQuery.withClampedTextScaling(
    maxScaleFactor: 1.15,
    child: Stack(
      children: [
        Positioned(
          left: 0,
          right: 0,
          top: 0,
          height: em * 2.55,
          child: const Center(
            child: SizedBox(
              width: 1,
              height: double.infinity,
              child: ColoredBox(color: Color(0xFFD8C9A8)),
            ),
          ),
        ),
        Padding(
          padding: EdgeInsets.only(top: em * 1.75),
          child: TweenAnimationBuilder<double>(
            tween: Tween(end: turned ? 1 : 0),
            duration: calm ? Duration.zero : const Duration(milliseconds: 420),
            curve: Curves.easeOutBack,
            builder: (context, t, _) {
              final back = t > .5;
              return Transform(
                alignment: Alignment.center,
                transform: Matrix4.identity()
                  ..setEntry(3, 2, 1 / 900)
                  ..rotateY(math.pi * (back ? t - 1 : t)),
                child: _card(back ? _back() : _face()),
              );
            },
          ),
        ),
      ],
    ),
  );

  Widget _card(Widget child) => DecoratedBox(
    decoration: BoxDecoration(
      color: const Color(0xFFF8F3E8),
      borderRadius: BorderRadius.circular(2),
      boxShadow: const [
        BoxShadow(
          color: Color(0x57140A00),
          blurRadius: 14,
          offset: Offset(8, 12),
        ),
      ],
    ),
    child: Stack(
      children: [
        Positioned(
          left: 0,
          right: 0,
          top: em * .62,
          child: const Center(
            child: SizedBox(
              width: 8,
              height: 8,
              child: DecoratedBox(
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: Color(0xFF4A3A2B),
                ),
              ),
            ),
          ),
        ),
        Padding(
          padding: EdgeInsets.fromLTRB(em * .85, em * 1.9, em * .85, em * .1),
          child: child,
        ),
      ],
    ),
  );

  TextStyle _text(
    double size,
    FontWeight weight, [
    Color color = OakTone.pen,
  ]) => TextStyle(
    fontFamily: a.textFace.family,
    fontFamilyFallback: a.textFace.fallback,
    fontSize: em * size,
    height: 1.15,
    fontWeight: weight,
    color: color,
  );

  Widget _face() {
    final chosen = h.sizes.where((s) => s.key == a.size).firstOrNull;
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: onOpen,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: double.infinity,
            child: Text(
              h.name,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: _text(1.3, FontWeight.w800).copyWith(
                height: 1.08,
                decoration: TextDecoration.underline,
                decorationThickness: 1.2,
              ),
            ),
          ),
          if ((h.note ?? '').isNotEmpty)
            Text(
              h.note!,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: _text(1.05, FontWeight.w400, OakTone.pencil),
            ),
          if ((h.price ?? '').isNotEmpty)
            Padding(
              padding: EdgeInsets.symmetric(vertical: em * .35),
              child: Wrap(
                spacing: em * .4,
                crossAxisAlignment: WrapCrossAlignment.end,
                children: [
                  Text(
                    h.price!,
                    style: _text(
                      1.25,
                      FontWeight.w800,
                      h.was == null ? OakTone.pen : OakTone.sale,
                    ),
                  ),
                  if (h.was != null)
                    Text(
                      h.was!,
                      style: _text(
                        .88,
                        FontWeight.w400,
                        OakTone.pencil,
                      ).copyWith(decoration: TextDecoration.lineThrough),
                    ),
                ],
              ),
            ),
          if (h.sizes.isNotEmpty)
            Semantics(
              button: true,
              child: GestureDetector(
                key: const ValueKey('look-sizes'),
                behavior: HitTestBehavior.opaque,
                onTap: onTurn,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const SizedBox(
                      width: double.infinity,
                      height: 1.5,
                      child: CustomPaint(painter: _Stitch()),
                    ),
                    SizedBox(
                      height: 44,
                      child: Row(
                        children: [
                          Expanded(
                            child: Text(
                              chosen?.name ??
                                  h.sizes
                                      .where((s) => s.inStock)
                                      .map((s) => s.name)
                                      .join('  '),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: _text(
                                chosen == null ? 1 : 1.25,
                                FontWeight.w700,
                              ),
                            ),
                          ),
                          Icon(
                            Symbols.repeat_rounded,
                            size: em * 1.4,
                            color: OakTone.pen,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            )
          else
            SizedBox(height: em * .5),
        ],
      ),
    );
  }

  Widget _back() => Column(
    mainAxisSize: MainAxisSize.min,
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Wrap(
        spacing: 4,
        runSpacing: 4,
        children: [
          for (final s in h.sizes)
            Disc(
              size: s,
              chosen: s.key == a.size,
              face: a.textFace,
              onTap: () => onSize(s.key),
            ),
        ],
      ),
      GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: onTurn,
        child: SizedBox(
          height: 40,
          width: double.infinity,
          child: Align(
            alignment: AlignmentDirectional.centerEnd,
            child: Icon(
              Symbols.repeat_rounded,
              size: em * 1.4,
              color: OakTone.pen,
            ),
          ),
        ),
      ),
    ],
  );
}

/// A size: a disc of card.
class Disc extends StatelessWidget {
  const Disc({
    super.key,
    required this.size,
    required this.chosen,
    required this.face,
    required this.onTap,
  });

  final LookSize size;
  final bool chosen;
  final LookFace face;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    selected: chosen,
    enabled: size.inStock,
    child: GestureDetector(
      key: ValueKey('look-size-${size.key}'),
      behavior: HitTestBehavior.opaque,
      onTap: size.inStock ? onTap : null,
      child: Opacity(
        opacity: size.inStock ? 1 : .55,
        child: Container(
          height: 44,
          constraints: const BoxConstraints(minWidth: 44, maxWidth: 150),
          padding: const EdgeInsets.symmetric(horizontal: 6),
          decoration: ShapeDecoration(
            shape: const StadiumBorder(),
            color: chosen ? OakTone.pen : const Color(0xFFE6DBC5),
          ),
          child: Center(
            widthFactor: 1,
            child: FittedBox(
              fit: BoxFit.scaleDown,
              child: Text(
                size.name,
                maxLines: 1,
                style: TextStyle(
                  fontFamily: face.family,
                  fontFamilyFallback: face.fallback,
                  fontSize: 15,
                  fontWeight: FontWeight.w700,
                  color: chosen ? const Color(0xFFF8F3E8) : OakTone.pen,
                  decoration: size.inStock ? null : TextDecoration.lineThrough,
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

class _Stitch extends CustomPainter {
  const _Stitch();

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = OakTone.stitch
      ..strokeWidth = 1.5;
    for (var x = 0.0; x < size.width; x += 7) {
      canvas.drawLine(
        Offset(x, .75),
        Offset(math.min(size.width, x + 4), .75),
        paint,
      );
    }
  }

  @override
  bool shouldRepaint(_Stitch old) => false;
}
