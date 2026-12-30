import 'dart:async';
import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';

import '../dye_bath.dart';

typedef BakePaint = void Function(
  Canvas canvas,
  Size size,
  ui.FragmentProgram? program,
);

/// Draws [paint] once into a picture of [size] points.
ui.Image bakeImage(
  Size size,
  double ratio,
  ui.FragmentProgram? program,
  BakePaint paint,
) {
  final recorder = ui.PictureRecorder();
  final canvas = Canvas(recorder)..scale(ratio);
  paint(canvas, size, program);
  final picture = recorder.endRecording();
  final image = picture.toImageSync(
    math.max(1, (size.width * ratio).ceil()),
    math.max(1, (size.height * ratio).ceil()),
  );
  picture.dispose();
  return image;
}

/// 311 A costly still surface (wood, plaster, printed ink) drawn once by the
/// look's shader and kept as a picture, so nothing of it is worked out again
/// while the scene moves. Until the shader is there [paint] gets none and
/// draws flat colours.
class Baked extends StatefulWidget {
  const Baked({
    super.key,
    required this.shader,
    required this.id,
    required this.size,
    required this.paint,
    required this.builder,
  });

  final String shader;

  /// What [paint] depends on, besides the size.
  final Object id;
  final Size size;
  final BakePaint paint;
  final Widget Function(BuildContext context, ui.Image image) builder;

  /// The simplest use: the surface itself, as large as [size].
  static Widget surface({
    required String shader,
    required Object id,
    required Size size,
    required BakePaint paint,
  }) => Baked(
    shader: shader,
    id: id,
    size: size,
    paint: paint,
    builder: (_, image) => RepaintBoundary(
      child: CustomPaint(size: size, painter: PicturePainter(image)),
    ),
  );

  @override
  State<Baked> createState() => _BakedState();
}

class _BakedState extends State<Baked> {
  ui.FragmentProgram? _program;
  ui.Image? _image;
  Object? _made;

  @override
  void initState() {
    super.initState();
    unawaited(_load());
  }

  Future<void> _load() async {
    try {
      final program = await LookShaders.of(widget.shader);
      if (mounted) setState(() => _program = program);
    } catch (_) {
      // It stays flat colours.
    }
  }

  @override
  void dispose() {
    _image?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final ratio = math.min(2.0, MediaQuery.devicePixelRatioOf(context));
    final id = (widget.id, widget.size, ratio, _program);
    if (id != _made) {
      _image?.dispose();
      _image = bakeImage(widget.size, ratio, _program, widget.paint);
      _made = id;
    }
    return widget.builder(context, _image!);
  }
}

/// A baked picture over the whole box, cut at the foot rather than squeezed
/// when [crop]ped.
class PicturePainter extends CustomPainter {
  PicturePainter(this.image, {this.crop = false}) : _own = image.clone();

  final ui.Image image;
  final bool crop;
  final ui.Image _own;

  @override
  void paint(Canvas canvas, Size size) {
    if (size.isEmpty) return;
    final w = _own.width.toDouble(), h = _own.height.toDouble();
    canvas.drawImageRect(
      _own,
      Rect.fromLTWH(
        0,
        0,
        w,
        crop ? math.min(h, w * size.height / size.width) : h,
      ),
      Offset.zero & size,
      Paint()..filterQuality = FilterQuality.medium,
    );
  }

  @override
  bool shouldRepaint(PicturePainter old) => !old._own.isCloneOf(_own);
}
