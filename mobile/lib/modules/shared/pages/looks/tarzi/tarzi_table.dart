import 'dart:async';
import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../look_face.dart';
import '../look_piece.dart';
import '../look_scene.dart';
import '../look_word.dart';
import 'cut_photo.dart';
import 'tarzi_art.dart';
import 'tarzi_sizes.dart';
import 'tarzi_tapes.dart';

double _part(double t, double a, double b) => ((t - a) / (b - a)).clamp(0, 1);
double _glide(double t) => t < .5 ? 2 * t * t : 1 - math.pow(-2 * t + 2, 2) / 2;
double _settle(double t) => t >= 1
    ? 1
    : 1 + 1.9 * math.pow(t - 1, 3) + .9 * math.pow(t - 1, 2).toDouble();

/// 311 The look Tarzi's first screen: a cutting table. The pieces of the
/// garment's own outline slide together, a red thread sews them, and a
/// steel ruler sweeps over the drawing and leaves the real garment with the
/// line of every size round it. Two tapes wait below, height and weight:
/// pulled, they let the headline out like a seam and pick a size. A loose
/// thread hangs at the hem; pull it and the garment comes apart again.
///
/// The weight tape finds the size by the weights the shop wrote for its
/// sizes ([LookSize.kg]); without them there are no tapes, only the sizes.
class TarziTable extends StatefulWidget {
  const TarziTable(this.a, {super.key});

  final LookSceneArgs a;

  @override
  State<TarziTable> createState() => _TarziTableState();
}

class _TarziTableState extends State<TarziTable>
    with SingleTickerProviderStateMixin {
  // When things happen in the opening, in milliseconds.
  static const _gather = (120.0, 1020.0);
  static const _sew = (900.0, 1480.0);
  static const _ruler = (1380.0, 2080.0);
  static const _spread = (2020.0, 2360.0);
  static const _end = 2360.0;

  late final Ticker _ticker = createTicker(_tick);
  final _frame = ValueNotifier<int>(0);
  late final _photos = CutPhotos(() {
    if (!mounted) return;
    setState(() {});
    _wake();
  });

  bool _calm = false, _live = true;
  double _before = 0;

  /// The opening is one function of time: it runs forwards, backwards, or
  /// stands at its end. [_want] is where it is going.
  double _now = 0, _want = _end;
  bool _again = false, _opened = false, _nudge = false;
  double _high = 175, _weight = 78;

  /// The size shown, as steps from the middle one, on a spring.
  double _step = 0, _speed = 0;
  double _landed = 9;
  double _fade = 1;
  CutPhoto? _shown, _gone;

  // The loose thread.
  final _rope = <Offset>[];
  final _was = <Offset>[];
  Offset? _held;
  Offset _grip = Offset.zero;
  double _far = 0, _base = 0;
  int _quiet = 0;

  Size _size = Size.zero;

  LookSceneArgs get a => widget.a;
  LookPiece get _piece => a.piece!;
  List<LookSize> get _sizes => _piece.sizes;
  LookDye get _dye =>
      _piece.dyes[a.dye.clamp(0, _piece.dyes.length - 1).toInt()];
  int get _middle => math.max(0, (_sizes.length - 1) ~/ 2);
  int get _chosen => _sizes.indexWhere((s) => s.key == a.size);
  double get _goal => _chosen < 0 ? 0 : (_chosen - _middle).toDouble();

  /// The steps of the nest: the piece's own sizes, eight lines at most.
  List<double> get _nest => _sizes.length < 2
      ? const [0]
      : [
          for (var i = 0; i < math.min(8, _sizes.length); i++)
            (i - _middle).toDouble(),
        ];

  @override
  void initState() {
    super.initState();
    _step = _goal;
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _calm = MediaQuery.disableAnimationsOf(context);
    _live = TickerMode.valuesOf(context).enabled;
    if (_calm) {
      _now = _want = _end;
      _step = _goal;
      _opened = true;
    }
    _load();
    _wake();
  }

  void _load() => _photos.want([
    for (final d in _piece.dyes) d.imageUrl,
  ], createLocalImageConfiguration(context));

  @override
  void didUpdateWidget(TarziTable old) {
    super.didUpdateWidget(old);
    _load();
    if (old.a.size != a.size) {
      if (old.a.size == null) _landed = 0;
      if (_calm) _step = _goal;
    }
    _wake();
  }

  @override
  void dispose() {
    _ticker.dispose();
    _frame.dispose();
    _photos.dispose();
    super.dispose();
  }

  void _wake() {
    _quiet = 0;
    if (_calm || !_live) {
      if (_ticker.isActive) _ticker.stop();
      _landed = 9;
      _fade = 1;
      _frame.value++;
      return;
    }
    if (!_ticker.isActive) {
      _before = 0;
      unawaited(_ticker.start());
    }
  }

  void _tick(Duration d) {
    final t = d.inMicroseconds / 1e6;
    final dt = (t - _before).clamp(0.0, .04);
    _before = t;
    var busy = false;
    // The table waits with its pieces apart until the photo is there.
    if (_shown != null && _now != _want) {
      busy = true;
      if (_want < _now) {
        final to = _now + (_want - _now) * (_held != null ? .3 : .09);
        _now = _again ? math.max(_want, to - 9) : to;
        if ((_now - _want).abs() < 2) _now = _want;
      } else {
        _now = math.min(_want, _now + dt * 1000);
      }
      if (_again && _now <= 0) {
        _again = false;
        _want = _end;
      }
      if (_now >= _end && !_opened) {
        _opened = true;
        if (a.size != null) _landed = 0;
        setState(() => _nudge = true);
      }
    }
    if ((_goal - _step).abs() > .002 || _speed.abs() > .01) {
      busy = true;
      for (var left = dt; left > 0; left -= .01) {
        final h = math.min(.01, left);
        _speed += ((_goal - _step) * 150 - _speed * 11) * h;
        _step += _speed * h;
      }
    } else {
      _step = _goal;
      _speed = 0;
    }
    if (_landed < .5) {
      busy = true;
      _landed += dt;
    }
    if (_fade < 1) {
      busy = true;
      _fade = math.min(1, _fade + dt / .28);
      if (_fade >= 1) _gone = null;
    }
    if (_swing(dt)) busy = true;
    _frame.value++;
    _quiet = busy || _held != null || _shown == null ? 0 : _quiet + 1;
    if (_quiet > 20) _ticker.stop();
  }

  /* ---- Measures of the table ---- */

  bool get _rtl => Directionality.of(context) == TextDirection.rtl;

  _Layout _lay(Size size, CutPhoto? photo) => _Layout(
    size: size,
    rtl: _rtl,
    title: (a.title ?? '').trim(),
    face: a.face,
    color: Cloth.of(a).blue,
    photo: photo,
    high: _high,
    weight: _weight,
    last: _nest.last,
  );

  /* ---- The thread ---- */

  double get _sewn => _part(_now, _sew.$1, _sew.$2);

  bool _swing(double dt) {
    final photo = _shown;
    if (photo == null || _size.isEmpty) return false;
    final l = _lay(_size, photo);
    final from = _sewn >= 1 ? l.hem(_step) : l.along(_sewn);
    final way = _rtl ? -1.0 : 1.0;
    final long =
        math.max(l.unit * .205, 52.0) +
        (1 - _sewn) * math.min(420, _size.width * .5);
    const n = 14;
    // How it lies when it is left alone.
    Offset rest(double u) =>
        Offset(way * .66 * u, .70 * u - .14 * math.sin(u * math.pi)) *
        (l.unit * .19);
    if (_rope.isEmpty) {
      for (var i = 0; i < n; i++) {
        final u = i / (n - 1);
        final p = from + rest(u);
        _rope.add(p);
        _was.add(p.translate(-way * .5 * u, .5 * u));
      }
    }
    var moved = 0.0;
    for (var i = 1; i < n; i++) {
      final p = _rope[i];
      var v = (p - _was[i]) * .86;
      if (_held == null && _sewn >= 1) {
        v = v * .9 + (from + rest(i / (n - 1)) - p) * .05;
      }
      _was[i] = p;
      _rope[i] = p + v;
    }
    final reach = _held == null ? 0.0 : (_held! - from).distance;
    final link = math.max(long, reach * 1.02) / (n - 1);
    for (var k = 0; k < 10; k++) {
      _rope[0] = from;
      if (_held case final h?) _rope[n - 1] = h;
      for (var i = 1; i < n; i++) {
        final d = _rope[i] - _rope[i - 1], r = math.max(.01, d.distance);
        // A thread on a table keeps its bends: it is only never longer.
        if (r <= link && _held == null) continue;
        final f = d * ((r - link) / r);
        if (i == 1) {
          _rope[i] -= f;
        } else {
          _rope[i - 1] += f * .5;
          _rope[i] -= f * .5;
        }
      }
    }
    for (var i = 1; i < n; i++) {
      moved = math.max(moved, (_rope[i] - _was[i]).distance);
    }
    return moved > .03;
  }

  void _hold(Offset at) {
    _held = at;
    _far = math.max(0, (at - _grip).distance - 6);
    final rate = _end / (math.min(_size.width, 900) * .46);
    _want = (_base - _far * rate).clamp(0, _end);
    _wake();
  }

  void _drop() {
    if (_held == null) return;
    _held = null;
    _want = _end;
    _wake();
  }

  /* ---- The tapes ---- */

  /// The size the shop says is for this weight: the first whose range holds
  /// it, else the one whose range is nearest. One that is sold out isn't
  /// swapped for another: a wrong size is worse than none.
  int? _pointed() {
    int? best;
    var far = double.infinity;
    for (final (i, s) in _sizes.indexed) {
      final kg = s.kg;
      if (kg == null) continue;
      final off = _weight < kg.$1
          ? kg.$1 - _weight
          : _weight > kg.$2
          ? _weight - kg.$2
          : 0.0;
      if (off < far) {
        far = off;
        best = i;
      }
    }
    return best != null && far <= 3 && _sizes[best].inStock ? best : null;
  }

  void _rested(int _) {
    final i = _pointed();
    if (i != null && _sizes[i].key != a.size) {
      unawaited(HapticFeedback.mediumImpact());
      a.onSize?.call(_sizes[i].key);
    }
  }

  @override
  Widget build(BuildContext context) {
    final cloth = Cloth.of(a);
    final screen = MediaQuery.sizeOf(context).height;
    final tapes =
        _sizes.length > 1 &&
        a.onSize != null &&
        _sizes.every((s) => s.kg != null);
    final table = a.height != null
        ? math.max(320.0, a.height! - a.topInset - (tapes ? 400 : 240))
        : (screen - 282).clamp(372.0, 860.0) + (tapes ? 0 : 60);
    final photo = _photos.of(_dye.imageUrl, _dye.color);
    if (photo != null && photo != _shown) {
      if (_shown != null && !_calm) {
        _gone = _shown;
        _fade = 0;
      }
      _shown = photo;
    }
    final top = a.topInset;
    return Stack(
      children: [
        Positioned.fill(child: TableTop(a, height: double.infinity)),
        Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            SizedBox(height: top),
            Padding(
              padding: const EdgeInsetsDirectional.only(start: Cloth.rule),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  SizedBox(
                    height: table,
                    child: LayoutBuilder(
                      builder: (context, box) {
                        final size = Size(box.maxWidth, table);
                        if (size != _size) {
                          _size = size;
                          _rope.clear();
                          _was.clear();
                          if (_calm) _swing(0);
                        }
                        if (_rope.isEmpty) _swing(0);
                        return Stack(
                          clipBehavior: Clip.hardEdge,
                          children: [
                            Positioned.fill(
                              child: Semantics(
                                header: true,
                                label: a.title,
                                child: RepaintBoundary(
                                  child: CustomPaint(
                                    painter: _TablePainter(this, cloth),
                                  ),
                                ),
                              ),
                            ),
                            if (photo != null && !_calm)
                              AnimatedBuilder(
                                animation: _frame,
                                builder: (context, child) {
                                  final p = _rope.isEmpty
                                      ? Offset.zero
                                      : _rope.last;
                                  return Positioned(
                                    left: p.dx - 28,
                                    top: p.dy - 28,
                                    width: 56,
                                    height: 56,
                                    child: child!,
                                  );
                                },
                                child: _knot(),
                              ),
                          ],
                        );
                      },
                    ),
                  ),
                  if (tapes) ...[
                    Tape(
                      key: const ValueKey('look-tape-height'),
                      min: 145,
                      max: 210,
                      start: 175,
                      icon: Symbols.height_rounded,
                      blue: false,
                      cloth: cloth,
                      face: a.textFace,
                      nudge: _nudge,
                      onPull: (v) {
                        _high = v;
                        _wake();
                      },
                      onRest: _rested,
                    ),
                    const SizedBox(height: 10),
                    Tape(
                      key: const ValueKey('look-tape-weight'),
                      min: 40,
                      max: 150,
                      start: 78,
                      icon: Symbols.monitor_weight_rounded,
                      blue: true,
                      cloth: cloth,
                      face: a.textFace,
                      nudge: _nudge,
                      onPull: (v) {
                        _weight = v;
                        _wake();
                      },
                      onRest: _rested,
                    ),
                  ],
                  _Answer(a, cloth),
                ],
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _knot() => GestureDetector(
    key: const ValueKey('look-thread'),
    behavior: HitTestBehavior.opaque,
    dragStartBehavior: DragStartBehavior.down,
    onTap: () {
      _again = true;
      _want = 0;
      _wake();
    },
    onHorizontalDragStart: (e) {
      final box = _frameBox();
      if (box == null) return;
      _grip = box.globalToLocal(e.globalPosition);
      _base = _now;
      _again = false;
      _hold(_grip);
    },
    onHorizontalDragUpdate: (e) {
      final box = _frameBox();
      if (box != null) _hold(box.globalToLocal(e.globalPosition));
    },
    onHorizontalDragEnd: (_) => _drop(),
    onHorizontalDragCancel: _drop,
  );

  /// The table's own box (under the header, beside the ruler).
  _Shifted? _frameBox() {
    final box = context.findRenderObject();
    return box is RenderBox
        ? _Shifted(box, Offset(_rtl ? 0 : Cloth.rule, a.topInset))
        : null;
  }
}

class _Shifted {
  const _Shifted(this.box, this.by);
  final RenderBox box;
  final Offset by;
  Offset globalToLocal(Offset p) => box.globalToLocal(p) - by;
}

/// Where everything is on a table of [size]. Lengths along the line of
/// reading are counted from the starting edge.
class _Layout {
  _Layout({
    required this.size,
    required this.rtl,
    required this.title,
    required this.face,
    required this.color,
    required this.photo,
    required double high,
    required double weight,
    required double last,
  }) {
    final w = size.width, h = size.height;
    final words = title.split(RegExp(r'\s+')).where((t) => t.isNotEmpty);
    first = words.length > 1 ? words.first : '';
    rest = words.length > 1 ? words.skip(1).join(' ') : title;
    latin = !title.contains(RegExp('[\u0600-\u06FF]'));
    letter = latin ? math.min(w * .29, h * .20) : math.min(w * .214, h * .19);
    final far = ((weight - 45) / 80).clamp(0.0, 1.0);
    stretch = 1 + .11 * ((high - 150) / 50).clamp(0.0, 1.0);
    end = ui.lerpDouble(w * .8, w - 16 - 8, far)!;
    base2 = h - (latin ? 16 : 12) - (rest.isEmpty ? 0 : letter * .02);
    base1 = latin ? 12 + letter * .80 : 8 + letter * 1.151;
    final up = first.isEmpty
        ? 14.0
        : (latin ? base1 + 14 : base1 - letter * .22);
    final down = rest.isEmpty ? 20.0 : letter * (latin ? .95 : 1.02) + 10;
    final p = photo;
    if (p == null) return;
    final box = edge(p);
    // A polo's picture takes .77 of the table; others as large as they fit.
    unit = math.min(
      w * (p.cut ? .77 : .64) * .9 / box.width,
      (h - up - down) / (box.height + .028 * last),
    );
    final reach = (box.width / 2 + .019 * last) * unit;
    final s = math.max(w * .43, math.min(w / 2, reach + 5));
    final cx = rtl ? w - s : s;
    final room = h - up - down - box.height * unit;
    place = Rect.fromLTWH(
      cx - box.center.dx * unit,
      up + room * .18 - box.top * unit,
      unit,
      unit * p.ratio,
    );
  }

  final Size size;
  final bool rtl;
  final String title;
  final LookFace face;
  final Color color;
  final CutPhoto? photo;
  late final String first, rest;
  late final bool latin;

  /// The size of the headline's letters, how tall the height tape makes
  /// them, where they end, and the two lines they stand on.
  late final double letter, stretch, end, base1, base2;
  double unit = 0;
  Rect place = Rect.zero;

  static Rect edge(CutPhoto p) =>
      p.cut ? p.box : Rect.fromLTWH(0, 0, 1, p.ratio);

  /// The garment's edge at [step], on the table. An ordinary photo is a
  /// sheet: its lines are the sheet's.
  Path line(double step) {
    final p = photo!;
    if (!p.cut) {
      return Path()..addRect(place.inflate(step * unit * .02 + unit * .05));
    }
    return p
        .outline(step)
        .transform(
          Float64List.fromList([
            unit, 0, 0, 0, //
            0, unit, 0, 0,
            0, 0, 1, 0,
            place.left, place.top, 0, 1,
          ]),
        );
  }

  /// The corner of the hem the loose thread hangs from.
  Offset hem(double step) {
    final p = photo!;
    if (!p.cut) {
      final r = place.inflate(unit * (.05 + step * .02));
      return rtl ? r.bottomLeft : r.bottomRight;
    }
    final (l, r) = p.sides(.985);
    final q = p.graded(Offset(rtl ? l : r, p.box.bottom - .01), step);
    return place.topLeft + q * unit;
  }

  /// The needle's place on the seam.
  Offset along(double share) {
    final m = line(0).computeMetrics().toList();
    if (m.isEmpty) return place.center;
    return m.first.getTangentForOffset(m.first.length * share)?.position ??
        place.center;
  }
}

class _TablePainter extends CustomPainter {
  _TablePainter(this.s, this.cloth) : super(repaint: s._frame);

  final _TarziTableState s;
  final Cloth cloth;

  static final _words = <String, (TextPainter, TextPainter)>{};

  /// Where a word is let out: its last join, but not the one into a final
  /// yaa when there is another before it.
  static int _joint(String word) {
    final i = LookWord.joint(word);
    if (i > 1 && 'ىي'.contains(word[i])) {
      final j = LookWord.joint(word.substring(0, i));
      if (j > 0) return j;
    }
    return i;
  }

  /// A word let out to [l]'s ruler, as ink and as a drawn line.
  (TextPainter, TextPainter) _word(_Layout l, String text, double size) {
    final key = '$text|${l.face}|${l.end.round()}|${size.round()}|${l.color}';
    if (_words[key] case final done?) return done;
    if (_words.length > 24) _words.clear();
    TextPainter pen(String t, double s, {bool line = false}) => TextPainter(
      text: TextSpan(
        text: t,
        style: TextStyle(
          fontFamily: l.face.family,
          fontFamilyFallback: l.face.fallback,
          fontWeight: FontWeight.w800,
          fontSize: s,
          height: 1.4,
          color: line ? null : l.color,
          foreground: line
              ? (Paint()
                  ..style = PaintingStyle.stroke
                  ..strokeWidth = 3.4
                  ..color = l.color)
              : null,
        ),
      ),
      textDirection: l.latin ? TextDirection.ltr : TextDirection.rtl,
      maxLines: 1,
    )..layout();
    final width = l.end - (l.latin ? 10 : 2);
    final plain = pen(text, 100).width;
    final at = _joint(text);
    // The letters take most of the line at most; the join takes the rest.
    final s = math.min(size, width / plain * 100 * (at < 0 ? 1 : .92));
    var out = text;
    if (at > 0) {
      String let(int n) => text.substring(0, at) + 'ـ' * n + text.substring(at);
      final one = (pen(let(10), 100).width - plain) / 10;
      if (one > .5) {
        out = let(((width / s * 100 - plain) / one).floor().clamp(0, 90));
      }
    }
    return _words[key] = (pen(out, s), pen(out, s, line: true));
  }

  void _headline(Canvas canvas, _Layout l, {required bool drawn}) {
    void put(String text, double base, double size) {
      if (text.isEmpty) return;
      final (word, line) = _word(l, text, size);
      final w = word.width;
      // Latin has no join to draw out: it is let out a little itself.
      final wide = l.latin ? math.min(1.18, (l.end - 10) / w) : 1.0;
      canvas
        ..save()
        ..translate(l.rtl ? l.size.width - w * wide : (l.latin ? 6 : 0), base)
        ..scale(wide, l.stretch);
      final at = Offset(
        0,
        -word.computeDistanceToActualBaseline(TextBaseline.alphabetic),
      );
      if (drawn) {
        // Only the line round the whole word, not the joins inside it.
        canvas.saveLayer(null, Paint());
        line.paint(canvas, at);
        canvas.saveLayer(null, Paint()..blendMode = BlendMode.dstOut);
        word.paint(canvas, at);
        canvas
          ..restore()
          ..restore();
      } else {
        word.paint(canvas, at);
      }
      canvas.restore();
    }

    put(l.first, l.base1, l.letter * (l.latin ? 1.1 : 1.30));
    put(l.rest, l.base2 - _hang(l), l.letter * (l.latin ? 1.3 : 1.30));
  }

  /// Room under the second line for letters that hang below it.
  double _hang(_Layout l) {
    if (l.latin) {
      return RegExp('[gjpqy,]').hasMatch(l.rest) ? l.letter * .22 : 0;
    }
    if (RegExp(r'[جحخعغمرزويىقسشصضلنئؤ]$').hasMatch(l.rest)) {
      return l.letter * .32;
    }
    return l.letter * (RegExp('[بجي]').hasMatch(l.rest) ? .26 : .04);
  }

  @override
  void paint(Canvas canvas, Size size) {
    canvas.clipRect(Offset.zero & size);
    final photo = s._shown;
    final l = s._lay(size, photo);
    final t = photo == null ? 0.0 : s._now;
    final open = _glide(
      _part(t, _TarziTableState._ruler.$1, _TarziTableState._ruler.$2),
    );
    final b = ui.lerpDouble(-16, l.end, open)!;
    // Everything behind the ruler is real, before it still a drawing.
    double x(double s) => l.rtl ? size.width - s : s;
    if (open < 1) {
      canvas
        ..save()
        ..clipRect(
          Rect.fromPoints(
            Offset(x(b + 8), 0),
            Offset(x(size.width + 40), size.height),
          ),
        );
      _headline(canvas, l, drawn: true);
      if (photo != null) _pieces(canvas, l, photo, t);
      canvas.restore();
    }
    if (open > 0 && photo != null) {
      canvas.save();
      if (open < 1) {
        canvas.clipRect(
          Rect.fromPoints(Offset(x(-40), 0), Offset(x(b + 8), size.height)),
        );
      }
      _headline(canvas, l, drawn: false);
      if (s._gone case final gone? when s._fade < 1) {
        final was = s._lay(size, gone);
        _garment(canvas, was, gone, 1);
      }
      _garment(canvas, l, photo, s._fade);
      _nest(canvas, l, t);
      canvas.restore();
    }
    steel(
      canvas,
      Rect.fromLTWH(l.rtl ? size.width - b - 16 : b, 0, 16, size.height),
      cloth,
      rtl: l.rtl,
    );
    if (photo != null) _thread(canvas);
    if (open >= 1) _stamp(canvas, l);
  }

  void _garment(Canvas canvas, _Layout l, CutPhoto photo, double opacity) {
    final step = s._step, grow = photo.grow(step);
    final p = l.place;
    if (!photo.cut) {
      canvas
        ..drawRect(
          p.inflate(l.unit * .05).shift(const Offset(6, 9)),
          Paint()
            ..color = Color.fromRGBO(27, 28, 32, .25 * opacity)
            ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 9),
        )
        ..drawRect(
          p.inflate(l.unit * .05),
          Paint()..color = cloth.white.withValues(alpha: opacity),
        );
      photo.paint(canvas, p, shadow: 0, opacity: opacity);
      return;
    }
    // It swells with its line, from the neck.
    final from = Offset(
      p.left + photo.box.center.dx * l.unit,
      p.top + photo.box.top * l.unit,
    );
    photo.paint(
      canvas,
      Rect.fromLTRB(
        from.dx + (p.left - from.dx) * grow.width,
        from.dy + (p.top - from.dy) * grow.height,
        from.dx + (p.right - from.dx) * grow.width,
        from.dy + (p.bottom - from.dy) * grow.height,
      ),
      by: const Offset(12, 18),
      opacity: opacity,
    );
  }

  void _nest(Canvas canvas, _Layout l, double t) {
    final out = _settle(
      _part(t, _TarziTableState._spread.$1, _TarziTableState._spread.$2),
    );
    final hair = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1
      ..color = cloth.ink.withValues(alpha: .5);
    for (final n in s._nest) {
      canvas.drawPath(l.line(n * out), hair);
    }
    if (s._chosen >= 0) {
      canvas.drawPath(
        l.line(s._step),
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2.4
          ..color = cloth.blue,
      );
    }
  }

  /// The pattern: the garment's outline cut where a tailor would, each
  /// piece apart from the others until they are laid together.
  void _pieces(Canvas canvas, _Layout l, CutPhoto photo, double t) {
    final g = _glide(
      _part(t, _TarziTableState._gather.$1, _TarziTableState._gather.$2),
    );
    final fill = Paint()..color = cloth.white;
    final line = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.4
      ..color = cloth.ink;
    final dash = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = .9
      ..color = cloth.ink;
    for (final (path, away, turn) in _cut(l, photo)) {
      final c = path.getBounds().center;
      final by = Offset(away.dx * l.size.width, away.dy * l.size.height);
      canvas
        ..save()
        ..translate(c.dx + by.dx * (1 - g), c.dy + by.dy * (1 - g))
        ..rotate(turn * math.pi / 180 * (1 - g))
        ..translate(-c.dx, -c.dy)
        ..drawPath(
          path.shift(const Offset(1, 2)),
          Paint()..color = const Color(0x291B1C20),
        )
        ..drawPath(path, fill)
        ..drawPath(path, line);
      final b = path.getBounds();
      // Its seam, inside the edge, and the grain of the cloth.
      canvas
        ..save()
        ..translate(c.dx, c.dy)
        ..scale(1 - 10 / math.max(24, b.width), 1 - 10 / math.max(24, b.height))
        ..translate(-c.dx, -c.dy)
        ..drawPath(stitched(path), dash)
        ..restore();
      if (b.height > 60) {
        final h = b.height * .22;
        canvas
          ..drawLine(c.translate(0, -h), c.translate(0, h), dash)
          ..drawLine(c.translate(0, -h), c.translate(-4, -h + 7), dash)
          ..drawLine(c.translate(0, -h), c.translate(4, -h + 7), dash)
          ..drawLine(c.translate(0, h), c.translate(-4, h - 7), dash)
          ..drawLine(c.translate(0, h), c.translate(4, h - 7), dash);
      }
      canvas.restore();
    }
    final sewn = s._sewn;
    if (sewn > 0) {
      final red = Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.2
        ..color = Cloth.red;
      for (final m in l.line(0).computeMetrics()) {
        canvas.drawPath(m.extractPath(0, m.length * sewn), red);
      }
    }
  }

  static (Object, List<(Path, Offset, double)>)? _made;

  List<(Path, Offset, double)> _cut(_Layout l, CutPhoto photo) {
    final key = (photo, l.place, l.rtl);
    if (_made case (final k, final done) when k == key) return done;
    final all = l.line(0);
    final out = <(Path, Offset, double)>[];
    if (!photo.cut) {
      out.add((all, const Offset(0, .04), 3));
    } else {
      final box = photo.box;
      final (bl, br) = photo.sides(.74);
      Rect at(double x0, double y0, double x1, double y1) => Rect.fromLTRB(
        l.place.left + x0 * l.unit,
        l.place.top + (box.top + y0 * box.height) * l.unit,
        l.place.left + x1 * l.unit,
        l.place.top + (box.top + y1 * box.height) * l.unit,
      );
      Path of(Rect r) =>
          Path.combine(PathOperation.intersect, all, Path()..addRect(r));
      void add(Path p, Offset away, double turn) {
        final b = p.getBounds();
        if (b.width > 6 && b.height > 6) out.add((p, away, turn));
      }

      final l0 = bl + .012, r0 = br - .012;
      // Where the sleeves end.
      var cuff = box.top;
      for (final p in photo.line) {
        if (p.dx < bl - .035 || p.dx > br + .035) cuff = math.max(cuff, p.dy);
      }
      final arm = ((cuff - box.top) / box.height + .004).clamp(.05, .9);
      add(of(at(l0, .13, r0, .91)), const Offset(.02, .03), 2);
      // Under the sleeves the body is as wide as it is.
      add(of(at(-.2, -.1, l0, arm)), const Offset(-.12, .20), -16);
      add(of(at(r0, -.1, 1.2, arm)), const Offset(.12, -.13), 12);
      add(of(at(l0, -.1, r0, .13)), const Offset(-.16, -.10), -7);
      add(of(at(-.2, .91, 1.2, 1.1)), const Offset(.10, .10), 4);
    }
    _made = (key, out);
    return out;
  }

  void _thread(Canvas canvas) {
    if (s._rope.length < 3 ||
        (s._now < _TarziTableState._sew.$1 && s._held == null)) {
      return;
    }
    final r = s._rope;
    final path = Path()..moveTo(r[0].dx, r[0].dy);
    for (var i = 1; i < r.length - 1; i++) {
      final m = (r[i] + r[i + 1]) / 2;
      path.quadraticBezierTo(r[i].dx, r[i].dy, m.dx, m.dy);
    }
    path.lineTo(r.last.dx, r.last.dy);
    Paint pen(Color c, double w) => Paint()
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round
      ..strokeWidth = w
      ..color = c;
    canvas
      ..drawPath(
        path.shift(const Offset(2, 4)),
        pen(const Color(0x421B1C20), 2.6),
      )
      ..drawPath(path, pen(Cloth.red, 2.6))
      ..drawPath(
        stitched(path, on: 3, off: 4),
        pen(const Color(0xFFFF9B8D), 1),
      );
  }

  /// The stamp with the chosen size: it lands once, with weight.
  void _stamp(Canvas canvas, _Layout l) {
    final i = s._chosen;
    if (i < 0) return;
    final name = s._sizes[i].name;
    final p = TextPainter(
      text: TextSpan(
        text: name,
        style: TextStyle(
          fontFamily: s.a.textFace.family,
          fontFamilyFallback: s.a.textFace.fallback,
          fontSize: name.length < 2 ? 44 : (name.length < 4 ? 34 : 22),
          height: 1.1,
          fontWeight: FontWeight.w800,
          color: Cloth.red,
        ),
      ),
      textDirection: TextDirection.ltr,
      maxLines: 1,
      ellipsis: '…',
    )..layout(maxWidth: 110);
    final w = math.max(56.0, p.width + 20), h = math.max(56.0, p.height + 12);
    final k = s._landed / .38;
    final scale = k >= 1
        ? 1.0
        : k < .55
        ? ui.lerpDouble(2.2, 1.22, k / .55)!
        : k < .68
        ? ui.lerpDouble(1.22, .95, (k - .55) / .13)!
        : ui.lerpDouble(.95, 1, (k - .68) / .32)!;
    final at = l.end - 8 - w / 2;
    final y = (l.place.top + l.unit * .60).clamp(h, l.size.height - h);
    canvas
      ..save()
      ..translate(l.rtl ? l.size.width - at : at, y)
      ..rotate(-8 * math.pi / 180)
      ..scale(scale);
    final r = Rect.fromCenter(center: Offset.zero, width: w, height: h);
    canvas.saveLayer(
      r.inflate(4),
      Paint()..color = Color.fromRGBO(0, 0, 0, k >= .55 ? 1 : k.clamp(0, 1)),
    );
    canvas.drawRect(
      r.deflate(1.6),
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3.2
        ..color = Cloth.red,
    );
    p.paint(canvas, Offset(-p.width / 2, -p.height / 2));
    bareSpots(canvas, r);
    canvas
      ..restore()
      ..restore();
  }

  @override
  bool shouldRepaint(_TablePainter old) => true;
}

/// What lies under the tapes: the sizes along a ruler, the piece and its
/// price, its colours, the button.
class _Answer extends StatelessWidget {
  const _Answer(this.a, this.cloth);

  final LookSceneArgs a;
  final Cloth cloth;

  @override
  Widget build(BuildContext context) {
    final p = a.piece!;
    final own = (a.button ?? '').trim();
    return Padding(
      padding: const EdgeInsets.fromLTRB(18, 18, 18, 26),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (p.sizes.isNotEmpty) ...[
            TarziSizes(a, cloth: cloth),
            const SizedBox(height: 12),
          ],
          Wrap(
            spacing: 14,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              Semantics(
                button: a.onOpen != null,
                child: GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  onTap: a.onOpen,
                  child: ConstrainedBox(
                    constraints: const BoxConstraints(minHeight: 44),
                    child: Align(
                      alignment: AlignmentDirectional.centerStart,
                      widthFactor: 1,
                      heightFactor: 1,
                      child: Text(
                        p.name,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontFamily: a.textFace.family,
                          fontFamilyFallback: a.textFace.fallback,
                          fontSize: 17,
                          fontWeight: FontWeight.w700,
                          color: cloth.ink,
                          decoration: TextDecoration.underline,
                          decorationColor: cloth.ink,
                        ),
                      ),
                    ),
                  ),
                ),
              ),

              Text(
                p.price,
                style: TextStyle(
                  fontFamily: a.textFace.family,
                  fontFamilyFallback: a.textFace.fallback,
                  fontSize: 16,
                  fontWeight: FontWeight.w700,
                  color: p.wasPrice == null ? cloth.ink : cloth.sale,
                ),
              ),
              if (p.wasPrice case final was?)
                Text(
                  was,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontFamily: a.textFace.family,
                    fontFamilyFallback: a.textFace.fallback,
                    fontSize: 13,
                    color: cloth.muted,
                    decoration: TextDecoration.lineThrough,
                    decorationColor: cloth.muted,
                  ),
                ),
            ],
          ),
          if (p.dyes.length > 1) ...[
            const SizedBox(height: 6),
            TarziDyes(a, cloth: cloth),
          ],
          if (a.onBuy != null) ...[
            const SizedBox(height: 14),
            SewnButton(
              key: const ValueKey('look-buy'),
              label: own.isEmpty ? a.buyLabel : own,
              face: a.textFace,
              onTap: a.onBuy!,
            ),
          ],
        ],
      ),
    );
  }
}
