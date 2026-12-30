import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../look_piece.dart';
import '../look_scene.dart';
import 'bayt_dyes.dart';
import 'bayt_photo.dart';
import 'bayt_rooms.dart';
import 'bayt_scenes.dart';
import 'bayt_wall.dart';
import 'bayt_word.dart';

List<LookDye> _dyesOf(LookSceneArgs a) => a.piece?.dyes ?? const [];
int _chosen(LookSceneArgs a) =>
    _dyesOf(a).isEmpty ? 0 : a.dye.clamp(0, _dyesOf(a).length - 1);
BaytRoom _roomOf(LookSceneArgs a) => _dyesOf(a).isEmpty
    ? BaytRoom.first
    : BaytRoom.of(_dyesOf(a)[_chosen(a)].color);

/// The dyes in one long stroke, as wide as [width] lets them.
Widget _stroke(LookSceneArgs a, double width, {double high = 64}) {
  final dyes = _dyesOf(a);
  return BaytDyes(
    dyes: dyes,
    chosen: _chosen(a),
    onChoose: a.onDye,
    cell: Size(math.min(52, (width - 12) / dyes.length), high),
  );
}

/// 311 The shop's sign: the sun writes the page's word on the wall, and the
/// dyes are tried on the low wall under it.
class BaytSign extends StatefulWidget {
  const BaytSign(this.a, {super.key});

  final LookSceneArgs a;

  @override
  State<BaytSign> createState() => _BaytSignState();
}

class _BaytSignState extends State<BaytSign> with BaytTiled<BaytSign> {
  BaytWord? _word;
  (String, String, Rect, bool)? _wordFor;

  @override
  void dispose() {
    _word?.image.dispose();
    super.dispose();
  }

  void _write(String words, Rect room, bool right, double size) {
    final key = (words, widget.a.face, room, right);
    if (_wordFor == key) return;
    _wordFor = key;
    unawaited(() async {
      await null; // Not while the page is being built.
      final word = words.isEmpty
          ? null
          : await BaytWord.sign(
              words,
              widget.a.face,
              room,
              size: size,
              right: right,
            );
      if (!mounted || _wordFor != key) return word?.image.dispose();
      setState(() {
        _word?.image.dispose();
        _word = word;
      });
    }());
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.a, words = (a.title ?? '').trim(), room = _roomOf(a);
    // Longer names are painted: light needs large letters.
    final lit = words.length <= 12;
    final low = _dyesOf(a).length > 1 ? 88.0 : 0.0;
    final high =
        a.height ??
        a.topInset +
            (words.isEmpty
                ? 90
                : lit
                ? 156
                : 120) +
            low;
    final right = Directionality.of(context) == TextDirection.rtl;
    return LayoutBuilder(
      builder: (context, box) {
        final w = box.maxWidth, gutter = baytGutter(w), ledge = high - low;
        final size = (w * .78 / (math.max(3, words.length) * .52)).clamp(
          84.0,
          w < 600 ? 128.0 : 160.0,
        );
        final space = Rect.fromLTRB(
          gutter,
          a.topInset + 8,
          w - gutter,
          ledge - 22,
        );
        _write(lit ? words : '', space, right, size);
        return SizedBox(
          height: high,
          child: Stack(
            clipBehavior: Clip.hardEdge,
            children: [
              Positioned.fill(
                child: RepaintBoundary(
                  child: CustomPaint(
                    painter: BaytWallPainter(
                      BaytWall(
                        room: room,
                        sun: BaytSun(BaytSun.rest),
                        slab: -60,
                        word: lit ? _word : null,
                        window: words.isEmpty
                            ? Rect.fromLTRB(
                                w * .3,
                                a.topInset + 4,
                                w * .7,
                                ledge - 20,
                              )
                            : Rect.zero,
                        ledge: low > 0 ? ledge : 0,
                      ),
                      tiles,
                    ),
                  ),
                ),
              ),
              if (words.isNotEmpty)
                Positioned.fromRect(
                  rect: space,
                  child: lit
                      ? Semantics(
                          header: true,
                          label: words,
                          child: const SizedBox.expand(),
                        )
                      : Align(
                          alignment: AlignmentDirectional.bottomStart,
                          child: FittedBox(
                            fit: BoxFit.scaleDown,
                            alignment: AlignmentDirectional.bottomStart,
                            child: ConstrainedBox(
                              constraints: BoxConstraints(
                                maxWidth: space.width,
                              ),
                              child: BaytPaint(
                                words,
                                face: a.face,
                                size: 36,
                                weight: FontWeight.w800,
                                height: 1.24,
                                lines: 2,
                              ),
                            ),
                          ),
                        ),
                ),
              if (low > 0)
                Positioned(
                  left: gutter - 6,
                  right: gutter - 6,
                  top: ledge + 14,
                  height: 64,
                  child: Align(
                    alignment: AlignmentDirectional.topStart,
                    child: _stroke(a, w - gutter * 2 + 12, high: 60),
                  ),
                ),
            ],
          ),
        );
      },
    );
  }
}

/// 311 The bag's page: the bench beside the door, in the light of a window,
/// and the page's word painted under it.
class BaytBench extends StatefulWidget {
  const BaytBench(this.a, {super.key});

  final LookSceneArgs a;

  @override
  State<BaytBench> createState() => _BaytBenchState();
}

class _BaytBenchState extends State<BaytBench> with BaytTiled<BaytBench> {
  @override
  Widget build(BuildContext context) {
    final a = widget.a, words = (a.title ?? '').trim(), room = _roomOf(a);
    final high = a.height ?? a.topInset + (words.isEmpty ? 190 : 252);
    return LayoutBuilder(
      builder: (context, box) {
        final w = box.maxWidth, gutter = baytGutter(w);
        final back = high - (words.isEmpty ? 74 : 132), front = back + 40;
        // Its light comes down over the header and breaks on the bench.
        final wide = (w * .40).clamp(130.0, 260.0), middle = w * .36;
        return SizedBox(
          height: high,
          child: Stack(
            children: [
              Positioned.fill(
                child: RepaintBoundary(
                  child: CustomPaint(
                    painter: BaytWallPainter(
                      BaytWall(
                        room: room,
                        sun: BaytSun(BaytSun.rest),
                        slab: -260,
                        window: Rect.fromCenter(
                          center: Offset(middle, front / 2 - 20),
                          width: wide,
                          height: front + 60,
                        ),
                        panes: true,
                        bar: 5,
                        cross: front * .56 - (front / 2 - 20),
                        bench: Offset(back, front),
                        benchLean: -1.6,
                        corner: w - 9,
                        slit: 1.6,
                      ),
                      tiles,
                    ),
                  ),
                ),
              ),
              if (words.isNotEmpty)
                Positioned(
                  left: gutter,
                  right: gutter + 6,
                  bottom: 8,
                  height: 70,
                  child: Align(
                    alignment: AlignmentDirectional.centerStart,
                    child: FittedBox(
                      fit: BoxFit.scaleDown,
                      child: Semantics(
                        header: true,
                        child: BaytPaint(
                          words,
                          face: a.face,
                          size: 44,
                          weight: FontWeight.w800,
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

/// 311 The product's room: the piece before a wall in the light of a
/// window. Another dye: the shutters close, the wall is painted, they open.
/// The dyes lie on the low wall under it.
class BaytStage extends StatefulWidget {
  const BaytStage(this.a, {super.key});

  final LookSceneArgs a;

  @override
  State<BaytStage> createState() => _BaytStageState();
}

class _BaytStageState extends State<BaytStage>
    with
        SingleTickerProviderStateMixin,
        LookPics<BaytStage>,
        BaytTiled<BaytStage> {
  late final _shutters = AnimationController(vsync: this)..addListener(_draw);
  late int _seen = _chosen(widget.a);
  bool _calm = false;
  bool _opened = false;

  void _draw() => setState(() {});

  String? _photo(int i) =>
      _dyesOf(widget.a).isEmpty ? null : _dyesOf(widget.a)[i].imageUrl;

  void _ask() => want([for (final d in _dyesOf(widget.a)) d.imageUrl]);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _calm = MediaQuery.disableAnimationsOf(context);
    _ask();
    if (_calm) {
      _shutters.value = 0;
      _opened = true;
    } else if (!_opened) {
      _shutters.value = 1;
    }
    if (pic(_photo(_seen)) == null && _photo(_seen) != null) return;
    _open();
  }

  @override
  void picCame() {
    super.picCame();
    if (pic(_photo(_seen)) != null) _open();
  }

  void _open() {
    if (_opened || _calm) return;
    _opened = true;
    unawaited(
      _shutters.animateTo(
        0,
        duration: const Duration(milliseconds: 1300),
        curve: Curves.easeOutCubic,
      ),
    );
  }

  @override
  void didUpdateWidget(BaytStage old) {
    super.didUpdateWidget(old);
    _ask();
    final now = _chosen(widget.a);
    if (now == _seen) return;
    if (_calm) {
      _seen = now;
      return;
    }
    unawaited(() async {
      try {
        await _shutters
            .animateTo(
              1,
              duration: const Duration(milliseconds: 260),
              curve: Curves.easeInOut,
            )
            .orCancel;
        if (!mounted) return;
        setState(() => _seen = _chosen(widget.a));
        await _shutters
            .animateTo(
              0,
              duration: const Duration(milliseconds: 1000),
              curve: Curves.easeOutCubic,
            )
            .orCancel;
      } on TickerCanceled {
        // Another dye was picked meanwhile: it takes over.
      }
    }());
  }

  @override
  void dispose() {
    _shutters.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.a, dyes = _dyesOf(a);
    if (a.piece == null) return const SizedBox.shrink();
    final seen = dyes.isEmpty ? 0 : _seen.clamp(0, dyes.length - 1);
    final room = dyes.isEmpty ? BaytRoom.first : BaytRoom.of(dyes[seen].color);
    final low = dyes.length > 1 ? 122.0 : 14.0;
    return LayoutBuilder(
      builder: (context, box) {
        final w = box.maxWidth, gutter = baytGutter(w);
        final high =
            a.height ?? a.topInset - 14 + (w < 600 ? w * .987 : 560) + low;
        final top = a.topInset, ledge = high - low, tall = ledge - top + 14;
        final u = w < 600 ? w / 390 : tall / 385;
        final off = w < 600 ? 0.0 : (w - 390 * u) / 2;
        final p = pic(_photo(seen));
        final print = p != null && !p.cut;
        final at = p == null
            ? Rect.zero
            : p.place(
                Rect.fromLTRB(
                  off + 22 * u,
                  top + 14,
                  off + 348 * u,
                  ledge + (print ? -16 : 1),
                ),
                at: print ? Alignment.center : Alignment.bottomCenter,
              );
        // The window's upper left corner is the head of the page, at the left.
        final window = Rect.fromLTWH(
          off + 134 * u - 268 * u + .21 * tall * .99,
          top,
          537 * u,
          tall * .99 - 14,
        );
        return SizedBox(
          height: high,
          child: Stack(
            children: [
              Positioned.fill(
                child: Semantics(
                  image: true,
                  label: a.piece!.name,
                  child: RepaintBoundary(
                    child: CustomPaint(
                      painter: BaytWallPainter(
                        BaytWall(
                          room: room,
                          sun: BaytSun(BaytSun.rest),
                          slab: top - 170,
                          window: window.shift(Offset(134 * u, 0)),
                          panes: true,
                          cross: top + 160 * u - window.center.dy,
                          shut: _shutters.value,
                          ledge: ledge,
                          lip: 4,
                          pic: p,
                          at: at,
                          depth: 112 * u,
                          shown: 1 - _shutters.value,
                        ),
                        tiles,
                      ),
                    ),
                  ),
                ),
              ),
              if (dyes.length > 1) ...[
                PositionedDirectional(
                  start: gutter,
                  end: gutter,
                  top: ledge + 10,
                  height: 32,
                  child: Align(
                    alignment: AlignmentDirectional.centerStart,
                    child: FittedBox(
                      fit: BoxFit.scaleDown,
                      child: Text(
                        dyes[_chosen(a)].name,
                        maxLines: 1,
                        style: TextStyle(
                          fontFamily: a.textFace,
                          fontSize: 16,
                          height: 1.4,
                          fontWeight: FontWeight.w600,
                          color: BaytRoom.paint,
                        ),
                      ),
                    ),
                  ),
                ),
                PositionedDirectional(
                  start: gutter - 2,
                  end: gutter - 2,
                  top: ledge + 44,
                  height: 76,
                  child: Align(
                    alignment: AlignmentDirectional.topStart,
                    child: _stroke(a, w - gutter * 2 + 4, high: 58),
                  ),
                ),
              ],
            ],
          ),
        );
      },
    );
  }
}
