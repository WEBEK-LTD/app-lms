import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';

import '../look_face.dart';
import '../look_pace.dart';
import '../look_piece.dart';
import '../look_scene.dart';
import 'bayt_dyes.dart';
import 'bayt_photo.dart';
import 'bayt_rooms.dart';
import 'bayt_wall.dart';
import 'bayt_word.dart';

/// 311 The home's first screen: the sun writes the shop's words on the wall
/// and the piece stands in the same light. A finger on the wall moves the
/// sun along its arc; let go, it comes back to where the words are read.
/// Another dye puts up another wall.
class BaytHero extends StatefulWidget {
  const BaytHero(this.a, {super.key});

  final LookSceneArgs a;

  @override
  State<BaytHero> createState() => _BaytHeroState();
}

/// One leg of the sun's way: to an hour, after a wait, in so much time.
typedef _Leg = ({double to, double wait, double ms});

class _BaytHeroState extends State<BaytHero>
    with
        SingleTickerProviderStateMixin,
        LookPics<BaytHero>,
        BaytTiled<BaytHero> {
  late final Ticker _ticker = createTicker(_tick);
  double _hour = BaytSun.rest;
  double _from = BaytSun.rest;
  double _age = 0;
  final _way = <_Leg>[];
  double _start = 0;
  bool _held = false;
  bool _calm = false;
  bool _greeted = false;

  /// The dye before a change; how far the change has come.
  int? _was;
  double _turn = 1;

  BaytWord? _word;
  (String, LookFace, Rect)? _wordFor;

  LookSceneArgs get a => widget.a;
  List<LookDye> get _dyes => a.piece?.dyes ?? const [];
  int _in(int i) => _dyes.isEmpty ? 0 : i.clamp(0, _dyes.length - 1);

  /// The owner's own people stand here, one for each dye, when there are as
  /// many of them; else the piece itself.
  String? _photo(int i) =>
      a.imageUrls.length == _dyes.length && _dyes.length > 1
      ? a.imageUrls[i]
      : _dyes.isEmpty
      ? a.imageUrls.firstOrNull
      : _dyes[i].imageUrl ??
            (_dyes.length == 1 ? a.imageUrls.firstOrNull : null);

  void _ask() =>
      want([for (var i = 0; i < math.max(1, _dyes.length); i++) _photo(i)]);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _calm =
        MediaQuery.disableAnimationsOf(context) ||
        !TickerMode.valuesOf(context).enabled;
    if (_calm) _rest();
    _ask();
  }

  @override
  void didUpdateWidget(BaytHero old) {
    super.didUpdateWidget(old);
    _ask();
    final before = old.a.dye, now = a.dye;
    if (before == now || _dyes.isEmpty) return;
    if (_calm) return;
    _was = _in(before);
    _turn = 0;
    _run();
  }

  void _rest() {
    _ticker.stop();
    _way.clear();
    _hour = BaytSun.rest;
    _was = null;
    _turn = 1;
  }

  void _run() {
    if (_calm || _ticker.isActive) return;
    _start = 0;
    unawaited(_ticker.start());
  }

  static double _slow(double t) => t * t * (3 - 2 * t);

  void _tick(Duration d) {
    final t = d.inMicroseconds / 1000, step = (t - _start).clamp(0.0, 50.0);
    if (_start > 0) LookPace.tick(t - _start);
    _start = t;
    setState(() {
      if (_turn < 1) {
        _turn = math.min(1, _turn + step / 1200);
        if (_turn >= 1) _was = null;
      }
      if (_way.isNotEmpty && !_held) {
        final leg = _way.first;
        if (_age == 0) _from = _hour;
        _age += step;
        final k = ((_age - leg.wait) / leg.ms).clamp(0.0, 1.0);
        _hour = _from + (leg.to - _from) * _slow(k);
        if (k >= 1) {
          _way.removeAt(0);
          _age = 0;
        }
      }
    });
    if (_turn >= 1 && (_way.isEmpty || _held)) {
      _ticker.stop();
    }
  }

  /// Its first seconds: the sun shows that it can move.
  void _greet() {
    if (_greeted || _calm || _held) return;
    _greeted = true;
    _way.addAll(const [
      (to: 14.85, wait: 300, ms: 1900),
      (to: 13.35, wait: 0, ms: 2300),
      (to: BaytSun.rest, wait: 0, ms: 1500),
    ]);
    _run();
  }

  void _take() {
    _greeted = true;
    _held = true;
    _way.clear();
    _age = 0;
  }

  void _move(double by) =>
      setState(() => _hour = (_hour + by).clamp(BaytSun.from, BaytSun.to));

  void _leave() {
    _held = false;
    if (_calm) return setState(() => _hour = BaytSun.rest);
    _way.add((to: BaytSun.rest, wait: 1100, ms: 1700));
    _run();
  }

  void _engrave(String words, Rect room, double chisel) {
    final key = (words, a.face, room);
    if (_wordFor == key) return;
    _wordFor = key;
    unawaited(() async {
      await null; // Not while the page is being built.
      final word = words.isEmpty
          ? null
          : await BaytWord.cut(words, a.face, room, chisel: chisel);
      if (!mounted || _wordFor != key) return word?.image.dispose();
      setState(() {
        _word?.image.dispose();
        _word = word;
      });
      if (word != null) _greet();
    }());
  }

  @override
  void dispose() {
    _ticker.dispose();
    _word?.image.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = a.piece;
    final screen = MediaQuery.sizeOf(context).height;
    return LayoutBuilder(
      builder: (context, box) {
        final w = box.maxWidth, phone = w < 600;
        // The shot is 390 by 765 and hangs at its lower edge; over it is
        // what the status bar covers.
        final over = math.max(0.0, a.topInset - 66);
        final high =
            a.height ??
            (phone
                ? (screen - 8).clamp(w * 1.83 + over, w * 2.06 + over)
                : (screen - 8).clamp(620.0, w * 1.25));
        final u = phone
            ? math.max(w / 390, (high - over) / 765)
            : (high - over) / 765;
        final top = high - 765 * u;
        double left(double x) => phone ? (w - 390 * u) / 2 + x * u : x * u;
        double right(double x) => phone ? left(x) : w - (390 - x) * u;
        double y(double v) => top + v * u;

        final sizes = p?.sizes ?? const <LookSize>[];
        final buys = a.onBuy != null && p != null;
        final ledge = p == null
            ? high - 46 * u
            : y(634 + (sizes.isEmpty ? 50 : 0));
        final head = math.max(y(84), a.topInset + 14);
        final words = (a.title ?? '').trim();
        final space = Rect.fromLTRB(
          left(52),
          head,
          right(364),
          math.max(head + 90, y(394)),
        );
        // The wide wall: the words keep their shape at its right.
        final room = phone || space.width < space.height * 1.6
            ? space
            : Rect.fromLTRB(
                space.right - space.height * 1.6,
                space.top,
                space.right,
                space.bottom,
              );
        _engrave(words, room, 17 * u);

        final now = _in(a.dye);
        final here = _dyes.isEmpty
            ? BaytRoom.first
            : BaytRoom.of(_dyes[now].color);
        final was = _was == null ? null : _in(_was!);
        final pic = pic_(now), before = was == null ? null : pic_(was);
        Rect stand(LookPic? pic) {
          if (pic == null) return Rect.zero;
          // Somebody (a tall picture) is hidden from the hips down.
          final tall =
              pic.cut && pic.ink.width * pic.ratio / pic.ink.height < .7;
          if (tall) {
            return pic.place(
              Rect.fromLTWH(left(40), y(346), 172 * u, 460 * u),
              at: Alignment.topCenter,
            );
          }
          return pic.place(
            Rect.fromLTRB(
              left(phone ? 18 : 40),
              y(360),
              left(phone ? 236 : 290),
              ledge - (pic.cut ? 4 : 30) * u,
            ),
            at: pic.cut ? Alignment.bottomCenter : Alignment.center,
          );
        }

        final sun = BaytSun(_hour);
        final goBox = Rect.fromLTWH(left(26), y(701), 156 * u, 50 * u);
        final onLit = here.onLit;
        final cell = Size(math.max(44, 42 * u), math.max(44, 37 * u));
        final rows = (_dyes.length / 2).ceil();
        final dab = _dyes.length > 1;
        final dabHigh = rows * cell.height + BaytDyes.edge.vertical;

        return SizedBox(
          height: high,
          child: GestureDetector(
            behavior: HitTestBehavior.opaque,
            onHorizontalDragStart: (_) => _take(),
            onHorizontalDragUpdate: (d) => _move(d.delta.dx / w * 3.4),
            onHorizontalDragEnd: (_) => _leave(),
            onHorizontalDragCancel: () {
              if (_held) _leave();
            },
            child: Stack(
              clipBehavior: Clip.hardEdge,
              children: [
                Positioned.fill(
                  child: BaytWallView(
                    BaytWall(
                      room: here,
                      sun: sun,
                      before: was == null
                          ? null
                          : BaytRoom.of(_dyes[was].color),
                      turn: _slow(_turn),
                      slab: y(-362),
                      word: words.isEmpty ? null : _word,
                      band: y(475),
                      // No words: the light of a window falls there.
                      window: words.isEmpty
                          ? room.deflate(room.width * .12)
                          : Rect.zero,
                      panes: words.isEmpty,
                      ledge: ledge,
                      lip: 10 * u,
                      go: buys
                          ? Rect.fromCenter(
                              center: goBox.center,
                              width: 135 * u,
                              height: 50 * u,
                            )
                          : Rect.zero,
                      corner: right(366),
                      pic: pic,
                      at: stand(pic),
                      picBefore: before,
                      atBefore: stand(before),
                      depth: 104 * u,
                      // A print hangs flat: it is seen all the same.
                      shown: pic != null && !pic.cut ? .9 : 0,
                    ),
                    tiles,
                    moves: _held || _ticker.isActive,
                  ),
                ),
                if (words.isNotEmpty)
                  Positioned.fromRect(
                    rect: room,
                    child: Semantics(
                      header: true,
                      label: words,
                      child: const SizedBox.expand(),
                    ),
                  ),
                if (words.isNotEmpty)
                  Positioned(
                    left: right(262),
                    top: y(400),
                    width: 86 * u,
                    height: 46 * u,
                    child: _Dial(
                      hour: _hour,
                      onStart: _take,
                      onMove: _move,
                      onEnd: _leave,
                    ),
                  ),
                if (dab)
                  Positioned(
                    left:
                        right(361) - cell.width * 2 - BaytDyes.edge.horizontal,
                    top: math.min(y(550) - dabHigh / 2, ledge - dabHigh - 4),
                    child: BaytDyes(
                      dyes: _dyes,
                      chosen: now,
                      onChoose: a.onDye,
                      cell: cell,
                      columns: 2,
                    ),
                  ),
                if (sizes.isNotEmpty)
                  Positioned(
                    left: left(18),
                    top: y(646),
                    width: right(372) - left(18),
                    height: 48 * u,
                    child: BaytSizes(a, sizes: sizes, room: here, scale: u),
                  ),
                if (p != null)
                  Positioned(
                    left: buys ? goBox.right + 6 : left(26),
                    top: y(696),
                    width: right(364) - (buys ? goBox.right + 6 : left(26)),
                    height: 58 * u,
                    child: _what(p, u),
                  ),
                if (buys)
                  Positioned.fromRect(
                    rect: goBox,
                    child: Semantics(
                      button: true,
                      child: GestureDetector(
                        key: const ValueKey('look-buy'),
                        behavior: HitTestBehavior.opaque,
                        onTap: a.onBuy,
                        child: Padding(
                          padding: EdgeInsets.symmetric(horizontal: 24 * u),
                          child: Center(
                            child: FittedBox(
                              fit: BoxFit.scaleDown,
                              child: BaytPaint(
                                (a.button ?? '').trim().isEmpty
                                    ? a.buyLabel
                                    : a.button!.trim(),
                                face: a.face,
                                size: 18 * u,
                                color: onLit,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ),
        );
      },
    );
  }

  LookPic? pic_(int i) => pic(_photo(i));

  /// Its name and price, painted at the foot.
  Widget _what(LookPiece p, double u) => Semantics(
    button: a.onOpen != null,
    child: GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: a.onOpen,
      child: FittedBox(
        fit: BoxFit.scaleDown,
        alignment: Alignment.centerRight,
        child: ConstrainedBox(
          constraints: BoxConstraints(maxWidth: 200 * u),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              BaytPaint(
                p.name,
                face: a.face,
                size: 18 * u,
                height: 1.35,
                underline: true,
              ),
              Text(
                p.price,
                maxLines: 1,
                style: TextStyle(
                  fontFamily: a.textFace.family,
                  fontFamilyFallback: a.textFace.fallback,
                  fontSize: 17 * u,
                  height: 1.4,
                  fontWeight: FontWeight.w600,
                  color: BaytRoom.paint,
                ),
              ),
            ],
          ),
        ),
      ),
    ),
  );
}

/// The sizes painted in one line; the chosen one lies in the sun.
class BaytSizes extends StatelessWidget {
  const BaytSizes(
    this.a, {
    super.key,
    required this.sizes,
    required this.room,
    required this.scale,
  });

  final LookSceneArgs a;
  final List<LookSize> sizes;
  final BaytRoom room;
  final double scale;

  @override
  Widget build(BuildContext context) => Row(
    children: [
      for (final s in sizes)
        Expanded(
          child: Semantics(
            button: true,
            selected: s.key == a.size,
            enabled: s.inStock,
            child: GestureDetector(
              key: ValueKey('look-size-${s.key}'),
              behavior: HitTestBehavior.opaque,
              onTap: s.inStock ? () => a.onSize?.call(s.key) : null,
              child: TweenAnimationBuilder<double>(
                tween: Tween(end: s.key == a.size ? 1 : 0),
                duration: const Duration(milliseconds: 400),
                curve: const Cubic(.3, 0, .1, 1),
                builder: (_, t, _) => CustomPaint(
                  painter: _Lit(room.lit, t),
                  child: Center(
                    child: FittedBox(
                      fit: BoxFit.scaleDown,
                      child: Text(
                        s.name,
                        maxLines: 1,
                        style: TextStyle(
                          fontFamily: a.face.family,
                          fontFamilyFallback: a.face.fallback,
                          fontSize: 17 * scale,
                          fontWeight: FontWeight.w600,
                          height: 1.2,
                          color: Color.lerp(
                            BaytRoom.paint,
                            room.onLit,
                            t,
                          )!.withValues(alpha: s.inStock ? 1 : .5),
                          decoration: s.inStock
                              ? null
                              : TextDecoration.lineThrough,
                          decorationColor: BaytRoom.paint,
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
  );
}

class _Lit extends CustomPainter {
  const _Lit(this.lit, this.t);

  final Color lit;
  final double t;

  @override
  void paint(Canvas canvas, Size size) {
    if (t <= .01) return;
    final h = size.height * .76 * t;
    BaytBrush.sun(
      canvas,
      Rect.fromCenter(
        center: size.center(Offset.zero),
        width: math.min(size.width - 8, 46),
        height: h,
      ),
      lit,
      BaytTiles.now,
      blur: 1,
    );
  }

  @override
  bool shouldRepaint(_Lit old) => old.t != t || old.lit != lit;
}

/// The one mark: the way of the sun, dotted, and the sun on it.
class _Dial extends StatelessWidget {
  const _Dial({
    required this.hour,
    required this.onStart,
    required this.onMove,
    required this.onEnd,
  });

  final double hour;
  final VoidCallback onStart;
  final ValueChanged<double> onMove;
  final VoidCallback onEnd;

  static String _clock(double h) =>
      '${h.floor()}:${(h % 1 * 60).floor().toString().padLeft(2, '0')}';

  void _step(double by) {
    onStart();
    onMove(by);
    onEnd();
  }

  @override
  Widget build(BuildContext context) => Semantics(
    slider: true,
    value: _clock(hour),
    increasedValue: _clock((hour + .5).clamp(BaytSun.from, BaytSun.to)),
    decreasedValue: _clock((hour - .5).clamp(BaytSun.from, BaytSun.to)),
    onIncrease: () => _step(.5),
    onDecrease: () => _step(-.5),
    child: LayoutBuilder(
      builder: (_, box) => GestureDetector(
        key: const ValueKey('look-sun'),
        behavior: HitTestBehavior.opaque,
        onHorizontalDragStart: (_) => onStart(),
        onHorizontalDragUpdate: (d) => onMove(-d.delta.dx / box.maxWidth * 5),
        onHorizontalDragEnd: (_) => onEnd(),
        child: CustomPaint(painter: _Arc(hour)),
      ),
    ),
  );
}

class _Arc extends CustomPainter {
  const _Arc(this.hour);

  final double hour;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width, h = w * 62 / 120;
    Offset at(double degrees) {
      final t = degrees * math.pi / 180;
      return Offset(
        w * (.5 + .517 * math.cos(t)),
        h * (.982 - .71 * math.sin(t)),
      );
    }

    final paint = Paint()..color = BaytRoom.paint;
    for (var d = 22.0; d <= 158; d += 6.2) {
      canvas.drawCircle(at(d), w * .0085, paint);
    }
    canvas.drawCircle(at(114 + (hour - BaytSun.rest) * 25), w * .085, paint);
  }

  @override
  bool shouldRepaint(_Arc old) => old.hour != hour;
}
