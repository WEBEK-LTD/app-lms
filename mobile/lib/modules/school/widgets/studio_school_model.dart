import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import '../../../core/theme/palette.dart';
import 'studio_school_model_places.dart';

/// 312 The school as a model on a wooden base, with the school bus on its
/// road (the `school` element's `model` part). Its pictures were rendered
/// ahead of time (design/school-3d) and are laid over each other here: the
/// model, the bus from ninety sides, and what stands in front of the bus
/// when it goes behind the school. Nothing is 3D on the phone.

const _folder = 'assets/school3d';

/// The model's picture, in its own pixels.
const schoolModelSize = Size(1170, 912);

/// How far round its road the bus is, from the last stop before the route
/// begins (0) to the school's gate (1), as a bus picture's number, which
/// grows clockwise from the model's right side.
double schoolBusFrame(double progress) {
  // The road's two ends, either side of the gate at the front left.
  const start = 34.5, whole = 81.0;
  return (start + progress.clamp(0.0, 1.0) * whole) % schoolBusPlaces.length;
}

/// [progress] at the nearest of the bus's pictures, so the bus stands sharp.
double schoolBusStop(double progress) {
  const start = 34.5, whole = 81.0;
  final frame = (start + progress.clamp(0.0, 1.0) * whole).round();
  return ((frame - start) / whole).clamp(0.5 / whole, 1 - 0.5 / whole);
}

String _bus(int frame) =>
    '$_folder/bus_${frame.toString().padLeft(2, '0')}.webp';

/// One of the model's pictures, drawn by the painter once it is read.
class _Picture {
  _Picture(this.name);

  final String name;
  ImageStream? _stream;
  ImageStreamListener? _listener;
  ImageInfo? _info;

  ui.Image? get image => _info?.image;

  void read(ImageConfiguration configuration, VoidCallback changed) {
    if (_stream != null) return;
    final stream = AssetImage(name).resolve(configuration);
    final listener = ImageStreamListener((info, _) {
      _info?.dispose();
      _info = info;
      changed();
    }, onError: (_, _) {});
    _stream = stream;
    _listener = listener;
    stream.addListener(listener);
  }

  void dispose() {
    if (_listener case final l?) _stream?.removeListener(l);
    _info?.dispose();
    _info = null;
  }
}

class SchoolModel extends StatefulWidget {
  const SchoolModel({
    super.key,
    required this.name,
    required this.progress,
    required this.label,
  });

  /// The school's name, on the brass plaque.
  final String name;

  /// Where the bus is: 0 the start of its route, 1 at the school.
  final double progress;

  /// What a screen reader says of it.
  final String label;

  @override
  State<SchoolModel> createState() => _SchoolModelState();
}

class _SchoolModelState extends State<SchoolModel>
    with SingleTickerProviderStateMixin {
  late final _drive = AnimationController(vsync: this)
    ..addListener(_keepPictures);
  late Animation<double> _progress = AlwaysStoppedAnimation(_goal);
  final _model = _Picture('$_folder/model.webp');
  final _front = _Picture('$_folder/front.webp');
  final _buses = <int, _Picture>{};
  final _read = ValueNotifier(0);
  bool _started = false;

  double get _goal => schoolBusStop(widget.progress);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final configuration = createLocalImageConfiguration(context);
    _model.read(configuration, _changed);
    _front.read(configuration, _changed);
    if (_started) return;
    _started = true;
    // The bus drives the last of its way in as the page opens.
    _go(from: math.max(0, _goal - 0.1), first: true);
  }

  @override
  void didUpdateWidget(SchoolModel old) {
    super.didUpdateWidget(old);
    if (old.progress != widget.progress) _go(from: _progress.value);
  }

  void _changed() {
    if (mounted) _read.value++;
  }

  void _go({required double from, bool first = false}) {
    if (MediaQuery.disableAnimationsOf(context) || from == _goal) {
      _drive.stop();
      _progress = AlwaysStoppedAnimation(_goal);
      _keepPictures();
      _changed();
      return;
    }
    _progress = Tween(
      begin: from,
      end: _goal,
    ).animate(CurvedAnimation(parent: _drive, curve: Curves.easeInOutCubic));
    final way = (_goal - from).abs();
    _drive
      ..duration = Duration(milliseconds: (1200 + way * 8000).round())
      ..forward(from: 0);
    // The way's pictures, before the bus needs them.
    final (a, b) = (from, _goal);
    for (var i = 0; i <= 12; i++) {
      _want(schoolBusFrame(a + (b - a) * i / 12));
    }
    _keepPictures();
  }

  void _want(double frame) {
    final n = schoolBusPlaces.length;
    for (final f in {frame.floor() % n, (frame.floor() + 1) % n}) {
      (_buses[f] ??= _Picture(
        _bus(f),
      )).read(createLocalImageConfiguration(context), _changed);
    }
  }

  /// Only the pictures by the bus stay in memory once it stands still.
  void _keepPictures() {
    final frame = schoolBusFrame(_progress.value);
    _want(frame);
    if (_drive.isAnimating) return;
    final n = schoolBusPlaces.length;
    final near = {frame.floor() % n, (frame.floor() + 1) % n};
    _buses.removeWhere((f, picture) {
      if (near.contains(f)) return false;
      picture.dispose();
      return true;
    });
  }

  @override
  void dispose() {
    _drive.dispose();
    _model.dispose();
    _front.dispose();
    for (final p in _buses.values) {
      p.dispose();
    }
    _read.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Semantics(
    key: const ValueKey('studio-school-model'),
    image: true,
    label: widget.label,
    child: ExcludeSemantics(
      child: AspectRatio(
        aspectRatio: schoolModelSize.aspectRatio,
        child: RepaintBoundary(
          child: LayoutBuilder(
            builder: (context, box) {
              final scale = box.maxWidth / schoolModelSize.width;
              return Stack(
                clipBehavior: Clip.none,
                children: [
                  Positioned.fill(
                    child: CustomPaint(
                      painter: _ModelPainter(
                        repaint: Listenable.merge([_drive, _read]),
                        frame: () => schoolBusFrame(_progress.value),
                        model: _model,
                        front: _front,
                        buses: _buses,
                      ),
                    ),
                  ),
                  // The name on the plaque: text, so it is the school's own.
                  Positioned.fromRect(
                    rect: Rect.fromLTWH(
                      schoolPlaque.left * scale,
                      schoolPlaque.top * scale,
                      schoolPlaque.width * scale,
                      schoolPlaque.height * scale,
                    ),
                    child: FittedBox(
                      fit: BoxFit.scaleDown,
                      child: Text(
                        widget.name,
                        maxLines: 1,
                        textScaler: TextScaler.noScaling,
                        style: TextStyle(
                          fontSize: 32 * scale,
                          height: 1.2,
                          fontWeight: FontWeight.w700,
                          color: const Color(0xFF55390F),
                        ),
                      ),
                    ),
                  ),
                ],
              );
            },
          ),
        ),
      ),
    ),
  );
}

class _ModelPainter extends CustomPainter {
  _ModelPainter({
    required Listenable repaint,
    required this.frame,
    required this.model,
    required this.front,
    required this.buses,
  }) : super(repaint: repaint);

  final double Function() frame;
  final _Picture model;
  final _Picture front;
  final Map<int, _Picture> buses;

  static final _paint = Paint()..filterQuality = FilterQuality.medium;

  @override
  void paint(Canvas canvas, Size size) {
    final base = model.image;
    if (base == null) return;
    canvas.scale(size.width / schoolModelSize.width);
    void draw(ui.Image image, Offset at, [Paint? paint]) =>
        canvas.drawImage(image, at, paint ?? _paint);
    draw(base, Offset.zero);

    final f = frame();
    final n = schoolBusPlaces.length;
    final a = f.floor() % n, b = (f.floor() + 1) % n;
    final t = f - f.floorToDouble();
    final pa = schoolBusPlaces[a], pb = schoolBusPlaces[b];
    final here = Offset.lerp(pa.centre, pb.centre, t)!;
    final first = buses[a]?.image, second = buses[b]?.image;
    if (first != null) draw(first, pa.at + (here - pa.centre));
    // The next side of the bus comes in over the last one.
    if (second != null && (t > 0.02 || first == null)) {
      draw(
        second,
        pb.at + (here - pb.centre),
        first == null
            ? null
            : (Paint()
                ..filterQuality = FilterQuality.medium
                ..color = Color.fromRGBO(255, 255, 255, t)),
      );
    }
    // The school and its trees in front of the bus on the road behind them.
    final over = front.image;
    if (over != null && (pa.behind || pb.behind)) draw(over, Offset.zero);
  }

  @override
  bool shouldRepaint(_ModelPainter old) => true;
}

/// 312 One of the family's things beside the model: a notebook, a card in
/// its stand, a hand bell. What is painted on them takes the app's main
/// colour ([tinted]'s second picture, white, multiplied by it).
class SchoolThing extends StatelessWidget {
  const SchoolThing({super.key, required this.thing, this.tinted = true});

  /// `homework`, `fees` or `news`: its pictures' name.
  final String thing;
  final bool tinted;

  @override
  Widget build(BuildContext context) => ExcludeSemantics(
    child: AspectRatio(
      aspectRatio: 390 / 312,
      child: Stack(
        fit: StackFit.expand,
        children: [
          Image.asset('$_folder/$thing.webp', fit: BoxFit.contain),
          if (tinted)
            Image.asset(
              '$_folder/${thing}_paint.webp',
              fit: BoxFit.contain,
              color: context.palette.primary,
              colorBlendMode: BlendMode.modulate,
            ),
        ],
      ),
    ),
  );
}
