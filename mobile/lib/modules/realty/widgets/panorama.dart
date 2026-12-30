import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';

/// 310 A 360° photo (equirectangular: twice as wide as it is high) seen from
/// its middle: dragged to look around, pinched to look closer, turning by
/// itself until it is touched.
class Panorama extends StatefulWidget {
  const Panorama({
    super.key,
    required this.image,
    this.turning = true,
    this.touch = true,
    this.semanticLabel,
  });

  final ImageProvider image;

  /// Turns slowly until the person takes over (never with less motion).
  final bool turning;

  /// Off for a picture that is only a way in.
  final bool touch;
  final String? semanticLabel;

  @override
  State<Panorama> createState() => _PanoramaState();
}

class _PanoramaState extends State<Panorama>
    with SingleTickerProviderStateMixin {
  ui.Image? _picture;
  ImageStream? _stream;
  late final _listener = ImageStreamListener(
    (info, _) {
      if (mounted) setState(() => _picture = info.image);
    },
    onError: (_, _) {
      if (mounted) setState(() => _failed = true);
    },
  );
  bool _failed = false;

  final _view = ValueNotifier(const PanoramaView());
  late final Ticker _ticker = createTicker(_tick);
  Duration _last = Duration.zero;
  bool _touched = false;

  /// What is left of a throw, in radians a second.
  Offset _speed = Offset.zero;
  double _fovAtStart = 0;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _listen();
    if (!_ticker.isActive) _ticker.start();
  }

  @override
  void didUpdateWidget(Panorama old) {
    super.didUpdateWidget(old);
    if (old.image != widget.image) {
      _failed = false;
      _listen();
    }
  }

  void _listen() {
    final stream = widget.image.resolve(createLocalImageConfiguration(context));
    if (stream.key == _stream?.key) return;
    _stream?.removeListener(_listener);
    _stream = stream..addListener(_listener);
  }

  @override
  void dispose() {
    _stream?.removeListener(_listener);
    _ticker.dispose();
    _view.dispose();
    super.dispose();
  }

  void _tick(Duration now) {
    final seconds = (now - _last).inMicroseconds / 1e6;
    _last = now;
    if (seconds <= 0 || seconds > 0.2) return;
    if (widget.turning &&
        !_touched &&
        !MediaQuery.disableAnimationsOf(context)) {
      _view.value = _view.value.turned(0.06 * seconds, 0);
    } else if (_speed.distance > 0.01) {
      _view.value = _view.value.turned(
        _speed.dx * seconds,
        _speed.dy * seconds,
      );
      _speed *= math.pow(0.04, seconds).toDouble();
    }
  }

  @override
  Widget build(BuildContext context) {
    final picture = _picture;
    if (picture == null) {
      return ColoredBox(
        color: Theme.of(context).colorScheme.surfaceContainerHighest,
        child: _failed
            ? const SizedBox.expand()
            : const Center(child: CircularProgressIndicator()),
      );
    }
    final painted = Semantics(
      image: true,
      label: widget.semanticLabel,
      child: CustomPaint(
        painter: _PanoramaPainter(picture, _view),
        size: Size.infinite,
      ),
    );
    if (!widget.touch) return RepaintBoundary(child: painted);
    return LayoutBuilder(
      builder: (context, box) {
        // As far as the finger went, on the picture.
        double perPixel() => _view.value.fov / math.max(1, box.maxHeight);
        return GestureDetector(
          onScaleStart: (_) {
            _touched = true;
            _speed = Offset.zero;
            _fovAtStart = _view.value.fov;
          },
          onScaleUpdate: (d) {
            final k = perPixel();
            _view.value = _view.value
                .turned(-d.focalPointDelta.dx * k, d.focalPointDelta.dy * k)
                .zoomed(_fovAtStart / d.scale);
          },
          onScaleEnd: (d) {
            final k = perPixel();
            final v = d.velocity.pixelsPerSecond;
            _speed = Offset((-v.dx * k).clamp(-4, 4), (v.dy * k).clamp(-2, 2));
          },
          child: RepaintBoundary(child: painted),
        );
      },
    );
  }
}

/// Where the person looks: around ([yaw]), up and down ([pitch]), and how
/// much they see from top to bottom ([fov]), in radians.
@immutable
class PanoramaView {
  const PanoramaView({this.yaw = 0, this.pitch = 0, this.fov = 1.55});

  final double yaw;
  final double pitch;
  final double fov;

  PanoramaView turned(double dx, double dy) => PanoramaView(
    yaw: (yaw + dx) % (2 * math.pi),
    pitch: (pitch + dy).clamp(-1.2, 1.2),
    fov: fov,
  );

  PanoramaView zoomed(double next) =>
      PanoramaView(yaw: yaw, pitch: pitch, fov: next.clamp(0.7, 1.7));

  /// Which part of the photo is behind a point of the screen, from -1 to 1
  /// across ([x], times the screen's [aspect]) and down ([y]): how far
  /// around (0 to 1, from the photo's left edge) and how far down (0 to 1).
  Offset at(double x, double y, double aspect) {
    final t = math.tan(fov / 2);
    final (dx, dy) = (x * t * aspect, -y * t);
    // The ray, tipped up or down, then turned.
    final (sp, cp) = (math.sin(pitch), math.cos(pitch));
    final up = dy * cp + sp;
    final ahead = cp - dy * sp;
    final around = math.atan2(dx, ahead) + yaw;
    final high = math.atan2(up, math.sqrt(dx * dx + ahead * ahead));
    return Offset(around / (2 * math.pi) + 0.5, 0.5 - high / math.pi);
  }
}

class _PanoramaPainter extends CustomPainter {
  _PanoramaPainter(this.picture, this.view) : super(repaint: view);

  final ui.Image picture;
  final ValueNotifier<PanoramaView> view;

  /// The screen in this many cells each way: small enough that a straight
  /// line inside one looks straight.
  static const _cells = 28;

  @override
  void paint(Canvas canvas, Size size) {
    if (size.isEmpty) return;
    final v = view.value;
    final aspect = size.width / size.height;
    final points = <Offset>[];
    final texture = <Offset>[];
    double? before;
    for (var j = 0; j <= _cells; j++) {
      // Each row starts from the one above, so the photo's seam never falls
      // inside a cell: past its edge the photo repeats.
      double? last = before;
      for (var i = 0; i <= _cells; i++) {
        final (fx, fy) = (i / _cells, j / _cells);
        final o = v.at(fx * 2 - 1, fy * 2 - 1, aspect);
        var u = o.dx;
        if (last != null) u += (last - u).roundToDouble();
        last = u;
        if (i == 0) before = u;
        points.add(Offset(fx * size.width, fy * size.height));
        texture.add(Offset(u * picture.width, o.dy * picture.height));
      }
    }
    const row = _cells + 1;
    final indices = <int>[
      for (var j = 0; j < _cells; j++)
        for (var i = 0; i < _cells; i++) ...[
          j * row + i,
          j * row + i + 1,
          (j + 1) * row + i,
          j * row + i + 1,
          (j + 1) * row + i + 1,
          (j + 1) * row + i,
        ],
    ];
    canvas.drawVertices(
      ui.Vertices(
        VertexMode.triangles,
        points,
        textureCoordinates: texture,
        indices: indices,
      ),
      BlendMode.srcOver,
      Paint()
        ..filterQuality = FilterQuality.medium
        ..shader = ui.ImageShader(
          picture,
          TileMode.repeated,
          TileMode.clamp,
          Matrix4.identity().storage,
          filterQuality: FilterQuality.medium,
        ),
    );
  }

  @override
  bool shouldRepaint(_PanoramaPainter old) => old.picture != picture;
}
