import 'dart:async';
import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';

import '../dye_bath.dart';
import '../look_pace.dart';
import '../look_piece.dart';
import '../look_scene.dart';
import '../tarzi/cut_photo.dart';
import 'pitch_art.dart';
import 'pitch_board.dart';
import 'pitch_view.dart';

/// 311 The look Malaab's first screen: four floodlights come on, the people
/// in the stand spell the title on cards, and in front of them stands the
/// team's photo. Lifted, the camera looks down on the pitch and the piece's
/// colours run out as shirts and stand in formation: touch one and it is the
/// captain, change the plan and they run to their new places, drag one onto
/// another's place and they change. Drawn only while something moves.
class PitchStage extends StatefulWidget {
  const PitchStage(this.a, {super.key});

  final LookSceneArgs a;

  @override
  State<PitchStage> createState() => _PitchStageState();
}

class _Shirt {
  double x = 0, z = 0, vx = 0, vz = 0, step = 0, speed = 0;
  bool seen = false;
  Spot? held;
}

class _PitchStageState extends State<PitchStage>
    with SingleTickerProviderStateMixin {
  late final Ticker _ticker = createTicker(_tick);
  final _frame = ValueNotifier<int>(0);
  final _still = LookStill();
  final _boardKey = GlobalKey();
  late final _photos = CutPhotos(_changed);
  late final _team = CutPhotos(_changed, width: 1500);
  ui.FragmentProgram? _program;
  ui.Image? _noise;

  double _time = 0, _start = -1, _before = 0;

  /// The camera: 0 at the touchline, 1 above the pitch.
  double _at = 0;
  bool _up = false;

  /// When the team's photo came: it fades in.
  double? _came;
  bool _calm = false, _live = true;
  double _board = 180;

  var _shirts = <_Shirt>[];

  /// Which colour stands on each place; the captain's is the first.
  var _places = <int>[];
  int _plan = 0;

  /// What the stand says: the title until a colour is chosen.
  bool _titled = true;
  ui.Image? _now, _next;
  double? _flip;
  (double, double) _from = (0, 0);
  bool _greeted = false;
  Size _size = Size.zero;
  Object _said = '', _seen = '';

  LookSceneArgs get a => widget.a;
  List<LookDye> get _dyes => a.piece?.dyes ?? const [];
  int get _count => math.min(8, _dyes.length);
  int get _dye => a.dye.clamp(0, math.max(0, _count - 1)).toInt();
  String? get _photo => a.imageUrls.isEmpty ? null : a.imageUrls.first;

  /// With no photo of a team, the scene opens on the line-up.
  bool get _alone => _photo == null || _team.failed(_photo);

  void _changed() {
    if (!mounted) return;
    setState(() {
      if (_alone && !_up) _lift(jump: true);
    });
    _run();
  }

  @override
  void initState() {
    super.initState();
    _squad();
    if (_alone) _lift(jump: true);
    unawaited(_load());
  }

  void _squad() {
    _shirts = [for (var i = 0; i < _count; i++) _Shirt()..step = i * .37];
    _places = [
      if (_count > 0) _dye,
      for (var i = 0; i < _count; i++)
        if (i != _dye) i,
    ];
  }

  Future<void> _load() async {
    try {
      final program = await LookShaders.of('look_malaab');
      final noise = await Pitch.noise();
      if (!mounted) return;
      setState(() {
        _program = program;
        _noise = noise;
        if (_start < 0) _start = _time;
      });
      _run();
    } catch (_) {
      // A phone that can't draw it keeps the still picture.
      if (mounted && _start < 0) _start = _time;
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _calm = MediaQuery.disableAnimationsOf(context);
    _live = TickerMode.valuesOf(context).enabled;
    _want();
    if (_calm) _settle();
    _run();
  }

  void _want() {
    final config = createLocalImageConfiguration(context);
    _photos.want([for (final d in _dyes) d.imageUrl], config);
    _team.want([_photo], config);
  }

  @override
  void didUpdateWidget(PitchStage old) {
    super.didUpdateWidget(old);
    _want();
    if (_count != _shirts.length) {
      _squad();
      for (final s in _shirts) {
        _home(s);
        s.seen = _up;
      }
      if (_calm) _settle();
    }
    if (old.a.face != a.face || old.a.title != a.title) _said = '';
    if (old.a.dye != a.dye && _count > 0) _captain(_dye);
    _run();
  }

  @override
  void dispose() {
    _ticker.dispose();
    _frame.dispose();
    _photos.dispose();
    _team.dispose();
    _now?.dispose();
    if (_next != _now) _next?.dispose();
    super.dispose();
  }

  /* ---- What moves ---- */

  Framing get _f => _size.width / math.max(1, _size.height) < .95
      ? Framing.tall
      : Framing.wide;
  bool get _upright => identical(_f, Framing.tall);

  List<Spot> _spots() => Plan.all[_plan].of(_count, upright: _upright).$1;

  void _home(_Shirt s) {
    final i = _shirts.indexOf(s);
    s
      ..x = (i.isOdd ? 1 : -1) * (.5 + .35 * i)
      ..z = _f.men - .4
      ..vx = 0
      ..vz = 0;
  }

  void _lift({bool jump = false}) {
    _up = true;
    if (jump) {
      _at = 1;
      for (final s in _shirts) {
        _home(s);
      }
    }
    if (_calm) _settle();
  }

  void _toggle({required bool up}) {
    if (up == _up) return;
    unawaited(HapticFeedback.lightImpact());
    setState(() {
      _up = up;
      _titled = !up;
      if (up) {
        for (final s in _shirts) {
          if (!s.seen) _home(s);
        }
      }
      if (_calm) _settle();
    });
    _run();
  }

  /// Everything where it ends, for a phone that keeps still.
  void _settle() {
    _at = _up ? 1 : 0;
    final spots = _spots();
    for (final (place, i) in _places.indexed) {
      final s = _shirts[i];
      final (x, z) = spots[place];
      s
        ..x = x
        ..z = z
        ..vx = 0
        ..vz = 0
        ..seen = _up;
    }
  }

  void _captain(int i) {
    setState(() {
      final from = _places.indexOf(i);
      if (from > 0) {
        _places[from] = _places[0];
        _places[0] = i;
      }
      if (_up) _titled = false;
      if (_calm) _settle();
    });
    _run();
  }

  void _pick(int i) {
    unawaited(HapticFeedback.selectionClick());
    if (i == _dye) {
      _captain(i);
    } else {
      a.onDye?.call(i);
    }
  }

  void _run() {
    if (_calm || !_live) {
      if (_ticker.isActive) _ticker.stop();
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
    if (_before > 0 && dt > 0) LookPace.tick((t - _before) * 1000);
    _before = t;
    _time += dt;
    // The game doesn't wait long for its drawing program: until it comes the
    // stadium is the still one.
    if (_start < 0 && _time > .8) _start = _time;
    final to = _up ? 1.0 : 0.0;
    if (_at != to) {
      _at = to > _at
          ? math.min(to, _at + dt / 1.5)
          : math.max(to, _at - dt / 1.2);
    }
    final lights = _start < 0 ? 0.0 : _time - _start;
    final run = (_at > .07) && (!_alone || lights > 1.2);
    var moving = false;
    for (var left = dt; left > 0; left -= .02) {
      moving = _step(math.min(.02, left), run) || moving;
    }
    if (_flip != null) {
      _flip = _flip! + dt;
      if (_flip! > 3.2) {
        if (_next != null && _next != _now) _now?.dispose();
        _now = _next;
        _flip = null;
      }
    }
    if (!_greeted && lights > 2 && _flip == null && _now != null) {
      // One wave goes round, then it is quiet.
      _greeted = true;
      _next = _now;
      _from = (0, 8);
      _flip = 0;
    }
    _frame.value++;
    final fades =
        _team.only(_photo) != null && (_came == null || _time - _came! < .6);
    final waits = _start < 0 || lights < 2.2 || !_greeted || fades;
    // The first frame after a rest has no time in it yet.
    if (dt > 0 && !moving && _flip == null && _at == to && !waits) {
      _ticker.stop();
      // Once more, now that it stands still, as finely as the phone can.
      _frame.value++;
    }
  }

  bool _step(double dt, bool out) {
    final spots = _spots();
    var moving = false;
    for (final (i, s) in _shirts.indexed) {
      if (!s.seen) {
        if (!out || !_up) continue;
        s.seen = true;
      }
      final Spot goal =
          s.held ??
          (_up
              ? spots[_places.indexOf(i)]
              : ((i.isOdd ? 1 : -1) * (.5 + .35 * i), _f.men - .4));
      final dx = goal.$1 - s.x, dz = goal.$2 - s.z;
      final d = math.max(1e-4, math.sqrt(dx * dx + dz * dz));
      final held = s.held != null;
      final pace = math.min(
        held ? 90.0 : 33 - i % 3 * 2.5,
        d * (held ? 14 : 4.2),
      );
      var ax = (dx / d * pace - s.vx) * 8.5, az = (dz / d * pace - s.vz) * 8.5;
      for (final (k, o) in _shirts.indexed) {
        // They make room for one another.
        if (k == i || held || !o.seen) continue;
        final ox = s.x - o.x, oz = (s.z - o.z) * 1.5;
        final r = math.sqrt(ox * ox + oz * oz);
        final room = (o.held != null ? 7 : 4.4) * _grown(s.z);
        if (r < room && (d > .8 || o.held != null)) {
          final f = (room - r) / room * 240;
          ax += (r > .01 ? ox / r : (i - k) * .1) * f;
          az += (r > .01 ? oz / r : 0) * f * .6;
          if (r > .01) {
            // Two who meet head on pass on the same hand.
            ax -= oz / r * f * .5;
            az += ox / r * f * .5;
          }
        }
      }
      s
        ..vx += ax * dt
        ..vz += az * dt;
      s
        ..x += s.vx * dt
        ..z += s.vz * dt
        ..speed = math.sqrt(s.vx * s.vx + s.vz * s.vz);
      s.step += s.speed * dt * .40;
      if (d > .02 || s.speed > .05 || held) {
        moving = true;
      } else {
        s
          ..x = goal.$1
          ..z = goal.$2
          ..vx = 0
          ..vz = 0
          ..speed = 0;
        if (!_up) s.seen = false;
      }
    }
    return moving;
  }

  double _grown(double z) {
    final t = ((_f.men - .4 - z) / 13).clamp(0.0, 1.0);
    return t * t * (3 - 2 * t);
  }

  /* ---- What the stand says ---- */

  void _speak(Eye team, Eye pitch, double inset) {
    final title = (a.title ?? '').trim();
    final titled = _titled && title.isNotEmpty;
    final d = _count == 0 ? null : _dyes[_places[0]];
    final text = titled ? title : (_up ? d?.name.trim() ?? '' : '');
    final token = (text, _up, a.face, titled, titled ? null : d?.color);
    final view = (_size, (pitch.shot.shift * 100).round(), inset);
    final same = token == _said;
    if (same && view == _seen) return;
    _seen = view;
    final first = _now == null;
    _said = token;
    final h = _size.height;
    final top = (inset + 6) / h;
    final light = d != null && d.color.computeLuminance() > .28;
    final ui.Image image;
    if (text.isEmpty) {
      final r = ui.PictureRecorder();
      Canvas(r);
      image = r.endRecording().toImageSync(_f.cols, _f.rows * 2);
    } else {
      image = crowd(
        text,
        framing: _f,
        eye: _up ? pitch : team,
        top: math.max(top, _up ? .10 : .125),
        bottom: math.max(top + (_up ? .12 : .16), _up ? .285 : .345),
        width: _up ? .88 : .9,
        face: a.face,
        ink: titled || !light
            ? const Color(0xFFFBF6E8)
            : const Color(0xFF10201A),
        paper: titled ? null : d?.color,
      );
    }
    if (same && !first && _flip != null) {
      // Only the view changed, while a wave runs: its cards are new ones.
      if (_next != _now) _next?.dispose();
      _next = image;
      return;
    }
    if (first || _calm || same) {
      _now?.dispose();
      if (_next != _now) _next?.dispose();
      _now = _next = image;
      _flip = null;
      return;
    }
    if (_flip != null && _next != _now) {
      _now?.dispose();
      _now = _next;
    }
    _next = image;
    // It starts where the shirt that was chosen stands.
    final s = _count == 0 ? null : _shirts[_places[0]];
    _from = titled || s == null || !s.seen ? (0, titled ? 12 : 0) : (s.x, 0);
    _flip = 0;
    if (!_ticker.isActive) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) _run();
      });
    }
  }

  void _measure() => WidgetsBinding.instance.addPostFrameCallback((_) {
    if (!mounted) return;
    final h = _boardKey.currentContext?.size?.height;
    if (h != null && (h - _board).abs() > 1) {
      setState(() => _board = h);
      _run();
    }
  });

  @override
  Widget build(BuildContext context) {
    final screen = MediaQuery.sizeOf(context).height;
    final tall = math.max(
      a.height ?? (screen - 8).clamp(620.0, 1180.0),
      // Room for the pitch over a board that large letters make tall.
      _board + a.topInset + 320,
    );
    _measure();
    return SizedBox(
      height: tall,
      child: LayoutBuilder(
        builder: (context, box) {
          final size = Size(box.maxWidth, tall);
          if (_size != size) {
            _size = size;
            if (_calm) _settle();
          }
          final f = _f, spots = _spots();
          // The captain stands just above the board, however short the screen.
          final plain = Eye(f.pitch, size);
          final feet = plain.see(0, 0, spots.isEmpty ? 14 : spots[0].$2).y;
          final room = 2 * (_board + 14) / tall - 1;
          final above = f.pitch.shifted((room - feet).clamp(-.12, .36));
          final pitch = Eye(above, size);
          final low = math.max(f.lamp.$2, (a.topInset + 10) / tall);
          _speak(Eye(f.team, size), pitch, a.topInset);
          final team = _team.only(_photo);
          return Stack(
            clipBehavior: Clip.hardEdge,
            children: [
              Positioned.fill(
                child: RepaintBoundary(
                  child: CustomPaint(
                    painter: _StagePainter(
                      this,
                      frame: _frame,
                      framing: f,
                      above: above,
                      lamps: f.lamps(size.width / tall, low),
                      photos: [
                        for (var i = 0; i < _count; i++)
                          _photos.of(_dyes[i].imageUrl, _dyes[i].color),
                      ],
                      team: team,
                      board: _board,
                      ratio: MediaQuery.devicePixelRatioOf(context),
                    ),
                  ),
                ),
              ),
              if (!_up)
                Positioned.fill(
                  top: tall * .36,
                  bottom: _board,
                  child: Semantics(
                    button: true,
                    label: a.piece?.name,
                    child: GestureDetector(
                      key: const ValueKey('look-team'),
                      behavior: HitTestBehavior.opaque,
                      onTap: () => _toggle(up: true),
                    ),
                  ),
                ),
              if (_up && !_alone)
                // The stand: back to the team.
                Positioned(
                  top: a.topInset,
                  left: 0,
                  right: 0,
                  height: math.max(44, tall * .30 - a.topInset),
                  child: GestureDetector(
                    key: const ValueKey('look-stand'),
                    behavior: HitTestBehavior.opaque,
                    onTap: () => _toggle(up: false),
                  ),
                ),
              if (_up) ..._hands(pitch, spots),
              if (_count > 3 || !_up)
                PositionedDirectional(
                  end: 14,
                  bottom: _board + 14,
                  child: _count == 0
                      ? const SizedBox.shrink()
                      : PlanTile(
                          plan: Plan.all[_plan],
                          count: _count,
                          color: _dyes[_places[0]].color,
                          face: a.textFace,
                          onTap: () {
                            if (!_up) return _toggle(up: true);
                            unawaited(HapticFeedback.selectionClick());
                            setState(() {
                              _plan = (_plan + 1) % Plan.all.length;
                              if (_calm) _settle();
                            });
                            _run();
                          },
                        ),
                ),
              Positioned(
                left: 0,
                right: 0,
                bottom: 0,
                child: KeyedSubtree(
                  key: _boardKey,
                  child: PitchBoard(
                    a,
                    dye: _count == 0 ? null : _dyes[_places[0]],
                    up: _up,
                    // Its button lifts the camera while the team is there.
                    onLift: _alone || _count == 0
                        ? null
                        : () => _toggle(up: true),
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }

  /// A place to touch over every shirt, the nearest on top.
  List<Widget> _hands(Eye eye, List<Spot> spots) {
    final order = [for (var i = 0; i < _places.length; i++) i]
      ..sort((x, y) => spots[x].$2.compareTo(spots[y].$2));
    return [
      for (final place in order)
        () {
          final i = _places[place], d = _dyes[i];
          final (x, z) = spots[place];
          final (at, k) = eye.on(x, 0, z);
          final w = math.max(44.0, k * _f.shirt * .84),
              h = math.max(44.0, w * 1.12);
          return Positioned(
            left: at.dx - w / 2,
            top: at.dy - h,
            width: w,
            height: h,
            child: Semantics(
              button: true,
              selected: place == 0,
              label: d.name,
              child: GestureDetector(
                key: ValueKey('look-dye-${d.key}'),
                behavior: HitTestBehavior.opaque,
                dragStartBehavior: DragStartBehavior.down,
                onTap: () => _pick(i),
                // Sideways first, so the page still scrolls under a finger.
                onHorizontalDragStart: _calm
                    ? null
                    : (e) => _hold(i, e.globalPosition, eye),
                onHorizontalDragUpdate: _calm
                    ? null
                    : (e) => _hold(i, e.globalPosition, eye),
                onHorizontalDragEnd: _calm ? null : (_) => _drop(i),
                onHorizontalDragCancel: _calm ? null : () => _drop(i),
              ),
            ),
          );
        }(),
    ];
  }

  void _hold(int i, Offset global, Eye eye) {
    final box = context.findRenderObject()! as RenderBox;
    final p = box.globalToLocal(global);
    final g = eye.ground(p + Offset(0, eye.half * .12));
    if (g == null) return;
    _shirts[i].held = (g.$1.clamp(-19.0, 19.0), g.$2.clamp(-22.0, 16.0));
    _run();
  }

  void _drop(int i) {
    final s = _shirts[i];
    if (s.held == null) return;
    s.held = null;
    final from = _places.indexOf(i);
    var near = from, best = double.infinity;
    for (final (k, (x, z)) in _spots().indexed) {
      final dx = x - s.x, dz = (z - s.z) * .8;
      final d = dx * dx + dz * dz;
      if (d < best) {
        best = d;
        near = k;
      }
    }
    setState(() {
      _places[from] = _places[near];
      _places[near] = i;
    });
    if (_places[0] != _dye) _pick(_places[0]);
    _run();
  }
}

class _StagePainter extends CustomPainter {
  _StagePainter(
    this.s, {
    required ValueNotifier<int> frame,
    required this.framing,
    required this.above,
    required this.lamps,
    required this.photos,
    required this.team,
    required this.board,
    required this.ratio,
  }) : super(repaint: frame);

  final _PitchStageState s;
  final Framing framing;
  final Shot above;
  final List<(double, double, double)> lamps;
  final List<CutPhoto?> photos;
  final CutPhoto? team;
  final double board;
  final double ratio;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.clipRect(Offset.zero & size);
    final e = s._at * s._at * (3 - 2 * s._at);
    final shot = Shot.mix(framing.team, above, e);
    final eye = Eye(shot, size);
    final t = s._calm ? 9.0 : (s._start < 0 ? 0.0 : s._time - s._start);
    final power = [
      flicker((t - .95) / .5),
      flicker((t - .70) / .5),
      flicker((t - .15) / .5),
      flicker((t - .42) / .5),
    ];
    final lit = power.reduce((x, y) => x + y) / 4;
    final program = s._program, noise = s._noise, now = s._now;
    if (program == null || noise == null || now == null) {
      _still(canvas, size, eye);
    } else {
      _stadium(canvas, size, eye, shot, power, lit, program, noise, now);
    }
    _shadows(canvas, eye, shot, power);
    _players(canvas, eye, .30 + .70 * lit);
    _photo(canvas, size, eye, .24 + .76 * lit);
    canvas.drawRect(
      Rect.fromLTRB(
        0,
        size.height - board - 70,
        size.width,
        size.height - board,
      ),
      Paint()
        ..shader = ui.Gradient.linear(
          Offset(0, size.height - board - 70),
          Offset(0, size.height - board),
          const [Color(0x00020607), Color(0x7A020607)],
        ),
    );
  }

  void _stadium(
    Canvas canvas,
    Size size,
    Eye eye,
    Shot shot,
    List<double> power,
    double lit,
    ui.FragmentProgram program,
    ui.Image noise,
    ui.Image now,
  ) {
    final shader = program.fragmentShader();
    var i = 0;
    final told = <double>[];
    void put(List<double> values) {
      told.addAll(values);
      for (final v in values) {
        shader.setFloat(i++, v);
      }
    }

    put([size.width, size.height]);
    final dots = s._ticker.isActive ? math.min(ratio, LookPace.share) : ratio;
    put([s._time, 1, lit, dots]);
    put([shot.eye.$1, shot.eye.$2, eye.zoom, 0]);
    put([eye.fy, eye.fz, shot.shift, Eye.slope]);
    put([
      framing.cols.toDouble(),
      framing.rows.toDouble(),
      framing.cw,
      framing.ch, //
    ]);
    final flip = s._flip;
    put([s._from.$1, s._from.$2, flip ?? 0, framing.wave]);
    put([shot.fall.$1, shot.fall.$2, size.height * 2, size.height * 3]);
    put([0, 0, 0]);
    for (final (k, (x, y, z)) in lamps.indexed) {
      put([x, y, z, power[k]]);
    }
    for (final (x, z, r) in shot.pools) {
      put([x, z, r]);
    }
    for (final (x, y, z) in lamps.take(2)) {
      final p = eye.see(x, y, z);
      put(p.z > 0 ? [p.x, p.y, framing.bank * p.k] : [0, 0, 0]);
    }
    shader
      ..setImageSampler(0, noise, filterQuality: FilterQuality.low)
      ..setImageSampler(1, now)
      ..setImageSampler(2, s._next ?? now);
    final paint = Paint()..shader = shader;
    if (!s._ticker.isActive) {
      return s._still.draw(
        canvas,
        size,
        ratio,
        LookKey(told, [noise, now, s._next]),
        (canvas) => canvas.drawRect(Offset.zero & size, paint),
      );
    }
    LookPace.draw(canvas, Offset.zero & size, paint, ratio: ratio, dots: dots);
    LookPace.spend(shader);
  }

  /// Points of the screen a width of the picture takes, for a shirt [metres]
  /// wide: a narrow or a tall garment stays as large as the others.
  static double _fit(CutPhoto p) => p.cut
      ? math.min(
          .9 / math.max(.2, p.box.width),
          .96 / math.max(.2, p.box.height),
        )
      : .66;

  double _metres(double z) => .62 + (framing.shirt - .62) * s._grown(z);

  void _shadows(Canvas canvas, Eye eye, Shot shot, List<double> power) {
    for (final (i, m) in s._shirts.indexed) {
      final photo = photos[i], g = s._grown(m.z);
      if (!m.seen || photo == null || g < .3) continue;
      final shade = photo.shade;
      const air = CutPhoto.air;
      final metres = _metres(m.z) * _fit(photo) * (1 + air * 2) / shade.width;
      final foot = (photo.box.bottom + air) / (1 + air * 2) * shade.width;
      for (var k = 0; k < 4; k++) {
        if (power[k] < .05) continue;
        final (x, y, z) = lamps[k];
        final pool = shot.pools[k];
        final dx = (m.x - pool.$1) / pool.$3, dz = (m.z - pool.$2) / pool.$3;
        final here = math.exp(-(dx * dx + dz * dz) * .75);
        final paint = Paint()
          ..filterQuality = FilterQuality.low
          ..color = Color.fromRGBO(
            0,
            4,
            2,
            ((k < 2 ? .30 : .20) + .30 * here) * g * power[k],
          );
        canvas
          ..save()
          ..transform(
            eye.shadow(
              l: (x * 1.55, y * 1.7, z),
              x: m.x,
              z: m.z,
              metres: metres,
              mid: shade.width / 2,
              foot: foot,
            ),
          )
          ..drawImage(shade, Offset.zero, paint)
          ..restore();
      }
    }
  }

  void _players(Canvas canvas, Eye eye, double lit) {
    final order = [for (var i = 0; i < s._shirts.length; i++) i]
      ..sort((x, y) => s._shirts[x].z.compareTo(s._shirts[y].z));
    for (final i in order) {
      final m = s._shirts[i], photo = photos[i];
      if (!m.seen || photo == null) continue;
      final g = s._grown(m.z);
      final deep = eye.see(m.x, 0, m.z).z;
      if (deep < .8) continue;
      final (at, k) = eye.on(m.x, (1 - g) * .92, m.z);
      final w = k * _metres(m.z) * _fit(photo);
      final hop =
          (math.sin(m.step * math.pi)).abs() *
          math.min(1, m.speed / 22) *
          w *
          .07;
      // Further away means less light.
      final light = (.74 + (m.z + 15) / 30 * .34).clamp(.7, 1.06) * lit;
      final out = s._dyes[i].inStock ? 1.0 : .5;
      final show = ((framing.men - .4 - m.z) / 2.2).clamp(0.0, 1.0) * out;
      canvas
        ..save()
        ..translate(at.dx, at.dy - hop)
        ..rotate((m.vx * .2).clamp(-8, 8) * math.pi / 180);
      if (m.speed > 6) {
        // Running sideways, less of the front is seen.
        final turn = (m.vx.abs() / 34).clamp(0.0, 1.0);
        canvas.scale(1 - .34 * turn, 1);
      }
      if (photo.cut) {
        photo.paint(
          canvas,
          Rect.fromLTWH(
            -photo.box.center.dx * w,
            -photo.box.bottom * w,
            w,
            w * photo.ratio,
          ),
          shadow: 0,
          light: light,
          opacity: show,
        );
      } else {
        final h = math.min(w * photo.ratio, w * 1.35);
        final place = Rect.fromLTWH(-w / 2, -h, w, h);
        canvas.drawRect(
          place.inflate(math.max(2, w * .03)),
          Paint()..color = const Color(0xFFEFE9DA).withValues(alpha: show),
        );
        final src = photo.src;
        canvas.drawImageRect(
          photo.image,
          Alignment.center.inscribe(
            Size(src.width, math.min(src.height, src.width * h / w)),
            src,
          ),
          place,
          Paint()
            ..filterQuality = FilterQuality.medium
            ..color = Color.fromRGBO(0, 0, 0, show),
        );
      }
      canvas.restore();
    }
  }

  /// The team, large, their heads under the title; they stay where they
  /// stand while the camera rises, and sink out of the picture.
  void _photo(Canvas canvas, Size size, Eye eye, double lit) {
    final photo = team;
    if (photo == null) return;
    final came = s._came ??= s._time;
    final show = s._calm ? 1.0 : ((s._time - came) / .5).clamp(0.0, 1.0);
    final box = photo.cut ? photo.box : Rect.fromLTWH(0, 0, 1, photo.ratio);
    final top = size.height * .375, foot = size.height - board;
    final u = math.max(
      (size.width + (photo.cut ? 10 : 0)) / box.width,
      (foot - top) / box.height,
    );
    var place = Rect.fromLTWH(
      size.width / 2 - box.center.dx * u,
      top - box.top * u,
      u,
      u * photo.ratio,
    );
    if (s._at > 0) {
      final first = Eye(framing.team, size).see(0, 1.7, framing.men);
      final m = eye.see(0, 1.7, framing.men);
      if (m.z < .4 || m.y < -2.2) return;
      final k = m.k / first.k;
      final mid = Offset(size.width / 2, top + box.height * u * .1);
      final to = mid.translate(0, (first.y - m.y) * size.height / 2);
      place = Rect.fromLTWH(
        to.dx + (place.left - mid.dx) * k,
        to.dy + (place.top - mid.dy) * k,
        place.width * k,
        place.height * k,
      );
    }
    if (photo.cut) {
      photo.paint(canvas, place, shadow: 0, light: lit, opacity: show);
      return;
    }
    // A photo with a background comes out of the dark.
    canvas.saveLayer(place, Paint());
    photo.paint(canvas, place, shadow: 0, light: lit, opacity: show);
    canvas
      ..drawRect(
        place,
        Paint()
          ..blendMode = BlendMode.dstIn
          ..shader = ui.Gradient.linear(
            place.topCenter,
            place.topCenter.translate(0, place.height * .22),
            const [Color(0x00000000), Color(0xFF000000)],
          ),
      )
      ..restore();
  }

  /// Without the drawing program: the same place, still.
  void _still(Canvas canvas, Size size, Eye eye) {
    final (far, _) = eye.on(0, 0, -38);
    canvas
      ..drawRect(
        Offset.zero & size,
        Paint()
          ..shader = ui.Gradient.linear(Offset.zero, Offset(0, far.dy), const [
            Color(0xFF060B0C),
            Color(0xFF131B1C),
          ]),
      )
      ..drawRect(
        Rect.fromLTRB(0, far.dy, size.width, size.height),
        Paint()
          ..shader = ui.Gradient.linear(
            Offset(0, far.dy),
            Offset(0, size.height),
            const [Color(0xFF1B3322), Color(0xFF0B150D)],
          ),
      );
    final now = s._now;
    if (now != null) {
      final (ty, tz) = eye.seat(framing.rows.toDouble(), framing.ch);
      final (by, bz) = eye.seat(0, framing.ch);
      final (a, _) = eye.on(0, ty, tz);
      final (b, k) = eye.on(0, by, bz);
      final w = k * framing.cw * framing.cols;
      canvas.drawImageRect(
        now,
        Rect.fromLTWH(0, 0, framing.cols + 0.0, framing.rows + 0.0),
        Rect.fromLTRB(
          size.width / 2 - w / 2,
          a.dy,
          size.width / 2 + w / 2,
          b.dy,
        ),
        Paint()..color = const Color(0xD0000000),
      );
    }
    final chalk = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2
      ..color = const Color(0x99D9DCCB);
    Offset at(double x, double z) => eye.on(x, 0, z).$1;
    if (shotAbove) {
      canvas
        ..drawLine(at(-22, 0), at(22, 0), chalk)
        ..drawPath(
          Path()..addPolygon([
            for (var i = 0; i < 48; i++)
              at(
                math.cos(i / 24 * math.pi) * 6,
                math.sin(i / 24 * math.pi) * 6,
              ),
          ], true),
          chalk,
        );
    }
    for (final (x, y, z) in lamps.take(2)) {
      final (p, _) = eye.on(x, y, z);
      canvas.drawCircle(
        p,
        60,
        Paint()
          ..shader = ui.Gradient.radial(
            p,
            60,
            const [Color(0xFFFFFFFF), Color(0x66FFF0D0), Color(0x00FFF0D0)],
            const [.16, .3, 1],
          ),
      );
    }
  }

  bool get shotAbove => s._at > .5;

  @override
  bool shouldRepaint(_StagePainter old) => true;
}
