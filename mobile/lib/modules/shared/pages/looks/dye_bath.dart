import 'dart:async';
import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';

import 'look_face.dart';
import 'look_pace.dart';
import 'look_piece.dart';
import 'look_tones.dart';
import 'look_word.dart';

/// 311 The scenes' drawing programs, loaded once.
class LookShaders {
  static final _programs = <String, ui.FragmentProgram>{};
  static Future<ui.FragmentProgram> of(String name) async => _programs[name] ??=
      await ui.FragmentProgram.fromAsset('shaders/$name.frag');

  /// The program when it is loaded already: a page after the first draws
  /// its scene whole from its first frame.
  static ui.FragmentProgram? ready(String name) => _programs[name];

  /// Where a scene's photos come from (the tests give theirs from a file).
  @visibleForTesting
  static ImageProvider Function(String url) photo = NetworkImage.new;

  static ui.Image? _ripples;

  /// The tile of small waves every pool of dye is drawn with.
  static Future<ui.Image> ripples() async {
    if (_ripples case final done?) return done;
    final shader = (await of('look_ripples')).fragmentShader()
      ..setFloat(0, 256)
      ..setFloat(1, 256);
    final recorder = ui.PictureRecorder();
    Canvas(
      recorder,
    ).drawRect(const Rect.fromLTWH(0, 0, 256, 256), Paint()..shader = shader);
    return _ripples = recorder.endRecording().toImageSync(256, 256);
  }
}

/// 311 The dye bath: the name of a dye stands in a pool of it, a garment
/// behind it, and beads of the other dyes float in front. A bead touched
/// jumps and falls; its dye spreads over the pool and climbs the wall, the
/// cloth and the word.
class DyeBath extends StatefulWidget {
  const DyeBath({
    super.key,
    required this.dyes,
    required this.selected,
    required this.onSelect,
    required this.height,
    required this.page,
    required this.face,
    this.word,
    this.line = 0.585,
    this.eye = 0.33,
    this.tail = 84,
    this.top = 0,
    this.garment = true,
    this.beads = true,
    this.letters = true,
    this.gutter = 16,
    this.child,
  });

  final List<LookDye> dyes;
  final int selected;
  final ValueChanged<int> onSelect;
  final double height;

  /// The page's colour, which the torn edge at the foot takes.
  final Color page;

  /// The face of the word (the look's display face).
  final LookFace face;

  /// The word that stands in the pool; missing, the dye's own name.
  final String? word;

  /// The waterline and the eye, as a share of the height without [tail].
  final double line;
  final double eye;
  final double tail;

  /// Kept free at the top (the header).
  final double top;
  final bool garment;
  final bool beads;

  /// Whether the word stands in the pool (not in the product page's tank).
  final bool letters;
  final double gutter;

  /// What lies over the scene.
  final Widget? child;

  @override
  State<DyeBath> createState() => _DyeBathState();
}

class _DyeBathState extends State<DyeBath> with SingleTickerProviderStateMixin {
  late final Ticker _ticker = createTicker(_tick);
  final _clock = ValueNotifier<double>(0);
  ui.FragmentProgram? _dye, _bead;
  ui.Image? _ripples;
  final _photos = <String, ui.Image>{};
  final _streams = <String, (ImageStream, ImageStreamListener)>{};
  final _words = <String, (LookWord, ui.Image)>{};
  double _wordsFor = 0;

  /// The dye shown, the one coming, and when its bead was let go.
  late int _now = widget.selected;
  int? _next;
  double _from = 0;
  double _ring2 = -99;
  Offset _splash = Offset.zero;
  bool _calm = false;

  static const _fall = 0.62; // seconds a bead is in the air
  static const _climb = 1.9;

  @override
  void initState() {
    super.initState();
    _dye = LookShaders.ready('look_dye');
    _bead = LookShaders.ready('look_bead');
    _ripples = LookShaders._ripples;
    if (_dye == null || _bead == null || _ripples == null) unawaited(_load());
  }

  Future<void> _load() async {
    try {
      final loaded = await Future.wait([
        LookShaders.of('look_dye'),
        LookShaders.of('look_bead'),
      ]);
      final ripples = await LookShaders.ripples();
      if (!mounted) return;
      setState(() {
        _dye = loaded[0];
        _bead = loaded[1];
        _ripples = ripples;
      });
    } catch (_) {
      // A phone that can't draw it keeps the still scene.
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _calm = MediaQuery.disableAnimationsOf(context);
    _listen();
    _run();
  }

  void _run() {
    final on = !_calm && TickerMode.valuesOf(context).enabled;
    if (on && !_ticker.isActive) unawaited(_ticker.start());
    if (!on && _ticker.isActive) _ticker.stop();
  }

  double _before = 0;
  void _tick(Duration d) {
    final t = d.inMicroseconds / 1e6;
    final step = (t - _before).clamp(0.0, 0.05);
    if (_before > 0) LookPace.tick((t - _before) * 1000);
    _before = t;
    _clock.value += step;
    if (_next != null && _clock.value - _from > _fall + _climb) {
      setState(() {
        _now = _next!;
        _next = null;
      });
    }
  }

  void _listen() {
    final config = createLocalImageConfiguration(context);
    for (final d in widget.dyes) {
      final url = d.imageUrl;
      if (url == null || _streams.containsKey(url)) continue;
      final stream = LookShaders.photo(url).resolve(config);
      final listener = ImageStreamListener((info, _) {
        if (!mounted) return info.dispose();
        setState(() {
          _photos.remove(url)?.dispose();
          _photos[url] = info.image.clone();
        });
        info.dispose();
      }, onError: (_, _) {});
      stream.addListener(listener);
      _streams[url] = (stream, listener);
    }
  }

  @override
  void didUpdateWidget(DyeBath old) {
    super.didUpdateWidget(old);
    _listen();
    if (old.face != widget.face || old.word != widget.word) _forgetWords();
    if (widget.selected != old.selected) _pick(widget.selected);
  }

  void _pick(int i) {
    if (i == (_next ?? _now)) return;
    if (_calm) {
      setState(() {
        _now = i;
        _next = null;
      });
      return;
    }
    setState(() {
      if (_next case final going?) _now = going;
      _next = i;
      _from = _clock.value;
      _ring2 = _clock.value;
    });
  }

  void _forgetWords() {
    for (final (_, image) in _words.values) {
      image.dispose();
    }
    _words.clear();
  }

  @override
  void dispose() {
    _ticker.dispose();
    _clock.dispose();
    for (final (stream, listener) in _streams.values) {
      stream.removeListener(listener);
    }
    for (final image in _photos.values) {
      image.dispose();
    }
    _forgetWords();
    super.dispose();
  }

  (LookWord, ui.Image) _wordOf(String text, double width, double maxSize) {
    if (_wordsFor != width) {
      _forgetWords();
      _wordsFor = width;
    }
    return _words[text] ??= () {
      final word = LookWord.fit(
        text,
        TextStyle(
          fontFamily: widget.face.family,
          fontFamilyFallback: widget.face.fallback,
          fontWeight: FontWeight.w700,
          color: Colors.white,
        ),
        width: width,
        maxSize: maxSize,
      );
      return (word, word.picture(MediaQuery.devicePixelRatioOf(context)));
    }();
  }

  @override
  Widget build(BuildContext context) {
    final dyes = widget.dyes;
    final now = dyes[_now.clamp(0, dyes.length - 1)];
    final next = _next == null ? null : dyes[_next!.clamp(0, dyes.length - 1)];
    final rtl = Directionality.of(context) == TextDirection.rtl;
    return SizedBox(
      height: widget.height,
      child: LayoutBuilder(
        builder: (context, box) {
          final w = box.maxWidth;
          final h = widget.height - widget.tail;
          final line = h * widget.line;
          final room = line - widget.top;
          final wordWidth = w - widget.gutter * 2;
          final maxSize = math.max(24.0, math.min(w * .6, room * 1.0));
          final a = _wordOf(widget.word ?? now.name, wordWidth, maxSize);
          final b = next == null || widget.word != null
              ? a
              : _wordOf(next.name, wordWidth, maxSize);
          Rect cut(ui.Image? photo) {
            if (!widget.garment || photo == null) return Rect.zero;
            final ratio = photo.width / photo.height;
            final s = math.min(w * 1.12 / ratio, (room + 20) / .89);
            return Rect.fromLTWH(
              (w - s * ratio) / 2,
              line - s * .93,
              s * ratio,
              s,
            );
          }

          final photo = _photos[now.imageUrl];
          final photoNext = next == null ? photo : _photos[next.imageUrl];
          final n = dyes.length;
          final pitch = math.min(44.0, (w - 24) / math.max(1, n));
          final beadY = line + h * .11;
          double beadX(int i) {
            final x = w / 2 + (i - (n - 1) / 2) * pitch;
            return rtl ? w - x : x;
          }

          return Stack(
            clipBehavior: Clip.hardEdge,
            children: [
              Positioned.fill(
                child: RepaintBoundary(
                  child: CustomPaint(
                    painter: _BathPainter(
                      clock: _clock,
                      ratio: MediaQuery.devicePixelRatioOf(context),
                      calm: _calm,
                      dye: _dye,
                      bead: _bead,
                      ripples: _ripples,
                      now: now,
                      next: next,
                      from: _from + _fall,
                      ring2: _ring2,
                      splash: _splash,
                      line: line,
                      eye: h * widget.eye,
                      tail: widget.tail,
                      photo: photo,
                      photoNext: photoNext,
                      cut: cut(photo),
                      cutNext: cut(photoNext),
                      word: a,
                      wordNext: b,
                      wordLeft: (w - a.$1.painter.width) / 2,
                      wordNextLeft: (w - b.$1.painter.width) / 2,
                      letters: widget.letters,
                      page: widget.page,
                      side: rtl ? -1 : 1,
                      beads: widget.beads
                          ? [
                              for (var i = 0; i < n; i++)
                                _Bead(
                                  Offset(beadX(i), beadY),
                                  dyes[i].color,
                                  chosen: i == (_next ?? _now),
                                  falling: i == _next,
                                ),
                            ]
                          : const [],
                      thrown: _from,
                      fall: _fall,
                      climb: _climb,
                    ),
                  ),
                ),
              ),
              if (widget.beads)
                for (var i = 0; i < n; i++)
                  Positioned(
                    left: beadX(i) - pitch / 2,
                    top: beadY - 24,
                    width: pitch,
                    height: 48,
                    child: Semantics(
                      button: true,
                      selected: i == (_next ?? _now),
                      label: dyes[i].name,
                      child: GestureDetector(
                        key: ValueKey('dye-bead-${dyes[i].key}'),
                        behavior: HitTestBehavior.opaque,
                        onTap: () {
                          unawaited(HapticFeedback.selectionClick());
                          _splash = Offset(beadX(i), beadY);
                          widget.onSelect(i);
                        },
                      ),
                    ),
                  ),
              if (widget.child case final child?)
                Positioned.fill(bottom: widget.tail, child: child),
            ],
          );
        },
      ),
    );
  }
}

class _Bead {
  const _Bead(
    this.at,
    this.color, {
    required this.chosen,
    required this.falling,
  });

  final Offset at;
  final Color color;
  final bool chosen;
  final bool falling;
}

class _BathPainter extends CustomPainter {
  _BathPainter({
    required this.clock,
    required this.ratio,
    required this.calm,
    required this.dye,
    required this.bead,
    required this.ripples,
    required this.now,
    required this.next,
    required this.from,
    required this.ring2,
    required this.splash,
    required this.line,
    required this.eye,
    required this.tail,
    required this.photo,
    required this.photoNext,
    required this.cut,
    required this.cutNext,
    required this.word,
    required this.wordNext,
    required this.wordLeft,
    required this.wordNextLeft,
    required this.letters,
    required this.page,
    required this.side,
    required this.beads,
    required this.thrown,
    required this.fall,
    required this.climb,
  }) : super(repaint: clock);

  final ValueNotifier<double> clock;
  final double ratio;
  final bool calm;
  final ui.FragmentProgram? dye;
  final ui.FragmentProgram? bead;
  final ui.Image? ripples;
  final LookDye now;
  final LookDye? next;
  final double from;
  final double ring2;
  final Offset splash;
  final double line;
  final double eye;
  final double tail;
  final ui.Image? photo;
  final ui.Image? photoNext;
  final Rect cut;
  final Rect cutNext;
  final (LookWord, ui.Image) word;
  final (LookWord, ui.Image) wordNext;
  final double wordLeft;
  final double wordNextLeft;
  final bool letters;
  final Color page;
  final double side;
  final List<_Bead> beads;
  final double thrown;
  final double fall;
  final double climb;

  static double _sq(double v) => v * v;

  static final Paint _none = Paint();

  /// Where the word stands: its baseline a little under the waterline.
  double _wordTop(LookWord w) => line - w.baseline + 2 - w.lift;

  @override
  void paint(Canvas canvas, Size size) {
    final a = LookTones.of(now.color);
    final b = next == null ? a : LookTones.of(next!.color);
    final t = clock.value;
    final dye = this.dye, ripples = this.ripples;
    if (dye == null || ripples == null) return _still(canvas, size, a);
    final age = t - from;
    final k = next == null
        ? 0.0
        : Curves.easeInOutCubic.transform((age / climb).clamp(0, 1));
    final h = size.height, f = h * 1.15;
    // A place of the pool from where it is on the screen.
    Offset pool(Offset p) {
      final d = (line - eye) / math.max(1, p.dy - eye);
      return Offset((p.dx - size.width / 2) * d, f * d);
    }

    final at = splash == Offset.zero
        ? Offset(size.width / 2, line * 1.2)
        : splash;
    final where = pool(at);
    final w = word.$1.painter;
    final shader = dye.fragmentShader();
    var i = 0;
    void put(List<double> values) {
      for (final v in values) {
        shader.setFloat(i++, v);
      }
    }

    void tone(Color c) => put([_sq(c.r), _sq(c.g), _sq(c.b)]);
    put([size.width, h, t]);
    put([line, eye, 1.5, tail]);
    put([cut.left, cut.top, cut.width, cut.height]);
    put([cutNext.left, cutNext.top, cutNext.width, cutNext.height]);
    put([wordLeft, _wordTop(word.$1), letters ? w.width : 0, w.height]);
    final wet = next != null && age > 0 ? .10 * (1 - k) : .012;
    put([k, at.dx, wet, next != null && age > 0 ? 1.2 * (1 - k) : 0]);
    put([
      where.dx,
      where.dy,
      math.max(0, age),
      next != null && age > 0 ? 1 : 0,
    ]);
    final age2 = t - ring2;
    put([
      where.dx,
      where.dy,
      math.max(0, age2),
      age2 < 3 && age2 > 0 ? .35 : 0,
    ]);
    for (final c in [a.lit, a.wall, a.edge, a.word, a.shallow, a.deep]) {
      tone(c);
    }
    for (final c in [b.lit, b.wall, b.edge, b.word, b.shallow, b.deep]) {
      tone(c);
    }
    put([page.r, page.g, page.b, side]);
    final blank = ripples;
    shader
      ..setImageSampler(0, ripples, filterQuality: FilterQuality.low)
      ..setImageSampler(1, photo ?? blank, filterQuality: FilterQuality.low)
      ..setImageSampler(2, photoNext ?? blank, filterQuality: FilterQuality.low)
      ..setImageSampler(3, word.$2, filterQuality: FilterQuality.low)
      ..setImageSampler(4, wordNext.$2, filterQuality: FilterQuality.low);
    _none.shader = shader;
    if (calm) {
      canvas.drawRect(Offset.zero & size, _none);
    } else {
      // What stands in the air keeps its edges; the water, always stirred, is
      // worked out with fewer dots.
      final cut = line + 9;
      LookPace.draw(
        canvas,
        Rect.fromLTRB(0, 0, size.width, cut),
        _none,
        ratio: ratio,
        dots: LookPace.share * 1.35,
      );
      LookPace.draw(
        canvas,
        Rect.fromLTRB(0, cut, size.width, size.height),
        _none,
        ratio: ratio,
        dots: LookPace.share * .8,
      );
    }
    if (!calm) LookPace.spend(shader);
    _beads(canvas, t, b);
  }

  void _beads(Canvas canvas, double t, LookTones tones) {
    final program = bead;
    if (program == null) return;
    for (final (n, b) in beads.indexed) {
      final x = LookTones.of(b.color);
      var y = b.at.dy + math.sin(t * 1.1 + n * 1.7) * 1.3;
      var over = .34, stretch = 1.0, show = 1.0;
      final r = 15.5;
      final since = t - thrown;
      if (b.falling && since < fall) {
        // It jumps, hangs, and falls back into the pool.
        final u = since / fall;
        y -= 4 * u * (1 - u) * 92;
        over = 9;
        stretch = 1 + .16 * (2 * u - 1).abs();
      } else if (b.falling && since < fall + .9) {
        // Under for a moment, then up again.
        final u = (since - fall) / .9;
        over = ui.lerpDouble(-1, .34, Curves.easeOutBack.transform(u))!;
        show = (u * 3).clamp(0, 1);
      }
      final shader = program.fragmentShader();
      var i = 0;
      for (final v in [
        b.at.dx, y - over.clamp(-1, 1) * r * .5, r, over, //
        stretch,
        .30,
        b.chosen && !(b.falling && since < fall) ? 1.0 : 0.0,
        show,
        _sq(b.color.r), _sq(b.color.g), _sq(b.color.b),
        _sq(x.lit.r) + .04, _sq(x.lit.g) + .04, _sq(x.lit.b) + .04,
        _sq(tones.word.r), _sq(tones.word.g), _sq(tones.word.b),
        t, side,
      ]) {
        shader.setFloat(i++, v);
      }
      canvas.drawRect(
        Rect.fromCenter(
          center: Offset(b.at.dx, y + r * .4),
          width: r * 4.6,
          height: r * 5,
        ),
        Paint()..shader = shader,
      );
      if (!calm) LookPace.spend(shader);
    }
  }

  /// Without the drawing programs: the same scene, still.
  void _still(Canvas canvas, Size size, LookTones a) {
    final sea = Rect.fromLTRB(0, line, size.width, size.height - tail * .5);
    canvas
      ..drawRect(Offset.zero & size, Paint()..color = page)
      ..drawRect(
        Rect.fromLTRB(0, 0, size.width, line),
        Paint()..color = a.wall,
      );
    if (photo case final image? when !cut.isEmpty) {
      canvas.drawImageRect(
        image,
        Rect.fromLTWH(0, 0, image.width.toDouble(), image.height.toDouble()),
        cut,
        Paint()..filterQuality = FilterQuality.medium,
      );
    }
    final (w, image) = word;
    if (letters) {
      canvas.drawImageRect(
        image,
        Rect.fromLTWH(0, 0, image.width.toDouble(), image.height.toDouble()),
        Rect.fromLTWH(wordLeft, _wordTop(w), w.painter.width, w.painter.height),
        Paint()..colorFilter = ColorFilter.mode(a.word, BlendMode.srcIn),
      );
    }
    canvas.drawRect(sea, Paint()..color = a.shallow);
    for (final b in beads) {
      canvas.drawCircle(b.at, 15.5, Paint()..color = b.color);
      if (b.chosen) {
        canvas.drawCircle(
          b.at,
          21,
          Paint()
            ..style = PaintingStyle.stroke
            ..strokeWidth = 2
            ..color = a.word,
        );
      }
    }
  }

  @override
  bool shouldRepaint(_BathPainter old) => true;
}

/// 311 One of the shop's photos inside a scene, whole, over nothing: a
/// cut-out stands on the scene itself.
class LookPhoto extends StatelessWidget {
  const LookPhoto(
    this.url, {
    super.key,
    this.fit = BoxFit.contain,
    this.alignment = Alignment.center,
  });

  final String url;
  final BoxFit fit;
  final Alignment alignment;

  @override
  Widget build(BuildContext context) => Image(
    image: LookShaders.photo(url),
    fit: fit,
    alignment: alignment,
    excludeFromSemantics: true,
    gaplessPlayback: true,
    errorBuilder: (_, _, _) => const SizedBox.shrink(),
  );
}

/// 311 The colour of a piece in its photo: the mean of its middle, where
/// the photo isn't see-through. [builder] gets null until it is known.
class LookPhotoColor extends StatefulWidget {
  const LookPhotoColor({super.key, required this.url, required this.builder});

  final String? url;
  final Widget Function(BuildContext context, Color? color) builder;

  @override
  State<LookPhotoColor> createState() => _LookPhotoColorState();
}

class _LookPhotoColorState extends State<LookPhotoColor> {
  static final _known = <String, Color>{};
  ImageStream? _stream;
  late final _listener = ImageStreamListener(_read, onError: (_, _) {});

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _listen();
  }

  @override
  void didUpdateWidget(LookPhotoColor old) {
    super.didUpdateWidget(old);
    if (old.url != widget.url) _listen();
  }

  void _listen() {
    _stream?.removeListener(_listener);
    _stream = null;
    final url = widget.url;
    if (url == null || _known.containsKey(url)) return;
    _stream = LookShaders.photo(
      url,
    ).resolve(createLocalImageConfiguration(context))..addListener(_listener);
  }

  Future<void> _read(ImageInfo info, bool _) async {
    final url = widget.url;
    // A few points are enough: the photo drawn very small.
    const n = 16;
    final recorder = ui.PictureRecorder();
    final image = info.image;
    Canvas(recorder).drawImageRect(
      image,
      Rect.fromLTWH(0, 0, image.width.toDouble(), image.height.toDouble()),
      const Rect.fromLTWH(0, 0, n * 1.0, n * 1.0),
      Paint()..filterQuality = FilterQuality.medium,
    );
    info.dispose();
    final small = recorder.endRecording().toImageSync(n, n);
    final bytes = await small.toByteData();
    small.dispose();
    if (bytes == null || url == null) return;
    var r = 0.0, g = 0.0, b = 0.0, sum = 0.0;
    for (var y = 5; y < 12; y++) {
      for (var x = 5; x < 11; x++) {
        final i = (y * n + x) * 4, a = bytes.getUint8(i + 3);
        if (a < 200) continue;
        r += bytes.getUint8(i);
        g += bytes.getUint8(i + 1);
        b += bytes.getUint8(i + 2);
        sum++;
      }
    }
    if (sum == 0) return;
    _known[url] = Color.fromARGB(255, r ~/ sum, g ~/ sum, b ~/ sum);
    if (mounted) setState(() {});
  }

  @override
  void dispose() {
    _stream?.removeListener(_listener);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) =>
      widget.builder(context, _known[widget.url]);
}
