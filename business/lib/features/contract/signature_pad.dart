import 'dart:convert';
import 'dart:ui' as ui;

import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';

import '../../core/theme/theme.dart';
import '../../core/widgets/l10n.dart';

/// 315 A signature drawn with a finger.
class SignatureDrawing extends ChangeNotifier {
  final strokes = <List<Offset>>[];

  bool get isEmpty => strokes.every((s) => s.length < 2);

  void start(Offset at) {
    strokes.add([at]);
    notifyListeners();
  }

  void to(Offset at) {
    strokes.last.add(at);
    notifyListeners();
  }

  void clear() {
    strokes.clear();
    notifyListeners();
  }

  /// As a PNG data URL, dark on white, as the contract keeps it.
  Future<String?> image(Size size) async {
    if (isEmpty) return null;
    final recorder = ui.PictureRecorder();
    final canvas = Canvas(recorder);
    const scale = 2.0;
    canvas.scale(scale);
    canvas.drawRect(Offset.zero & size, Paint()..color = Colors.white);
    drawStrokes(canvas, const Color(0xFF0E0D24));
    final picture = await recorder.endRecording().toImage(
      (size.width * scale).round(),
      (size.height * scale).round(),
    );
    final data = await picture.toByteData(format: ui.ImageByteFormat.png);
    picture.dispose();
    return data == null
        ? null
        : 'data:image/png;base64,${base64Encode(data.buffer.asUint8List())}';
  }

  void drawStrokes(Canvas canvas, Color color) {
    final pen = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.6
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    for (final s in strokes) {
      if (s.length < 2) continue;
      final path = Path()..moveTo(s.first.dx, s.first.dy);
      for (var i = 1; i < s.length - 1; i++) {
        final mid = Offset.lerp(s[i], s[i + 1], 0.5)!;
        path.quadraticBezierTo(s[i].dx, s[i].dy, mid.dx, mid.dy);
      }
      path.lineTo(s.last.dx, s.last.dy);
      canvas.drawPath(path, pen);
    }
  }
}

class SignaturePad extends StatelessWidget {
  const SignaturePad({
    super.key,
    required this.drawing,
    required this.onSize,
    this.error,
  });

  final SignatureDrawing drawing;
  final ValueChanged<Size> onSize;
  final String? error;

  static const height = 160.0;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        LayoutBuilder(
          builder: (context, box) {
            onSize(Size(box.maxWidth, height));
            Offset inside(Offset p) =>
                Offset(p.dx.clamp(0, box.maxWidth), p.dy.clamp(0, height));
            return Semantics(
              label: context.l10n.contractSignature,
              // Drags here draw, and never scroll the page.
              child: RawGestureDetector(
                gestures: {
                  _Draw: GestureRecognizerFactoryWithHandlers<_Draw>(
                    _Draw.new,
                    (g) => g
                      ..onDown = ((d) => drawing.start(inside(d.localPosition)))
                      ..onUpdate = (d) => drawing.to(inside(d.localPosition)),
                  ),
                },
                child: Container(
                  height: height,
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(
                      color: error == null ? c.line : c.danger,
                    ),
                  ),
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(16),
                    child: CustomPaint(
                      painter: _Strokes(drawing),
                      size: Size.infinite,
                    ),
                  ),
                ),
              ),
            );
          },
        ),
        Row(
          children: [
            Expanded(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 4),
                child: Text(
                  error ?? context.l10n.contractSignHere,
                  style: TextStyle(
                    fontSize: 13,
                    color: error == null ? c.ink2 : c.danger,
                  ),
                ),
              ),
            ),
            TextButton(
              onPressed: drawing.clear,
              child: Text(context.l10n.clearValue),
            ),
          ],
        ),
      ],
    );
  }
}

class _Draw extends PanGestureRecognizer {
  @override
  void addAllowedPointer(PointerDownEvent event) {
    super.addAllowedPointer(event);
    resolve(GestureDisposition.accepted);
  }
}

class _Strokes extends CustomPainter {
  _Strokes(this.drawing) : super(repaint: drawing);

  final SignatureDrawing drawing;

  @override
  void paint(Canvas canvas, Size size) =>
      drawing.drawStrokes(canvas, const Color(0xFF0E0D24));

  @override
  bool shouldRepaint(_Strokes old) => old.drawing != drawing;
}
