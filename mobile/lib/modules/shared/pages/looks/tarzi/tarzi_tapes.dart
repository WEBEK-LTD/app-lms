import 'dart:async';

import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:flutter/physics.dart';
import 'package:flutter/services.dart';

import '../look_face.dart';
import 'tarzi_art.dart';

/// 311 A measuring tape pulled sideways under a fixed line. It rests on a
/// whole mark; past its end it resists.
class Tape extends StatefulWidget {
  const Tape({
    super.key,
    required this.min,
    required this.max,
    required this.start,
    required this.icon,
    required this.blue,
    required this.cloth,
    required this.face,
    required this.onPull,
    required this.onRest,
    this.nudge = false,
  });

  final int min;
  final int max;
  final int start;
  final IconData icon;
  final bool blue;
  final Cloth cloth;
  final LookFace face;

  /// Every mark that passes while it is pulled, and the one it rests on.
  final ValueChanged<double> onPull;
  final ValueChanged<int> onRest;

  /// Becomes true once: it moves a little and comes back, "pull me".
  final bool nudge;

  @override
  State<Tape> createState() => _TapeState();
}

class _TapeState extends State<Tape> with SingleTickerProviderStateMixin {
  static const _px = 12.0;
  late final _at = AnimationController.unbounded(
    vsync: this,
    value: widget.start.toDouble(),
  )..addListener(_moved);
  late int _mark = widget.start;
  bool _held = false, _own = false;
  double _from = 0, _far = 0;

  @override
  void didUpdateWidget(Tape old) {
    super.didUpdateWidget(old);
    if (widget.nudge &&
        !old.nudge &&
        !_held &&
        !MediaQuery.disableAnimationsOf(context)) {
      _own = true;
      _spring(_at.value, 62);
    }
  }

  @override
  void dispose() {
    _at.dispose();
    super.dispose();
  }

  void _moved() {
    if (_own) return;
    widget.onPull(_at.value.clamp(widget.min, widget.max).toDouble());
    final m = _at.value.round().clamp(widget.min, widget.max);
    if (m != _mark) {
      setState(() => _mark = m);
      if (_held) unawaited(HapticFeedback.selectionClick());
    }
  }

  TickerFuture _spring(double to, double speed) => _at.animateWith(
    SpringSimulation(
      const SpringDescription(mass: 1, stiffness: 210, damping: 27),
      _at.value,
      to,
      speed,
    ),
  );

  void _rest(double to, double speed) {
    _held = false;
    _own = false;
    final mark = to.round().clamp(widget.min, widget.max);
    if (MediaQuery.disableAnimationsOf(context)) {
      _at.value = mark.toDouble();
      widget.onRest(mark);
      return;
    }
    unawaited(
      _spring(mark.toDouble(), speed).orCancel.then((_) {
        if (mounted && !_held) widget.onRest(mark);
      }, onError: (_) {}),
    );
  }

  @override
  Widget build(BuildContext context) {
    final rtl = Directionality.of(context) == TextDirection.rtl;
    final way = rtl ? 1 : -1;
    final scale = MediaQuery.textScalerOf(context).scale(10) / 10;
    final paper = widget.blue ? Cloth.tape : widget.cloth.white;
    final ink = widget.blue ? const Color(0xFFFFFFFF) : widget.cloth.ink;
    final cell = 90.0 + 14 * (scale - 1).clamp(0, 1);
    return Semantics(
      slider: true,
      value: '$_mark',
      increasedValue: '${_mark + 1}',
      decreasedValue: '${_mark - 1}',
      onIncrease: () => _rest(_mark + 1.0, 0),
      onDecrease: () => _rest(_mark - 1.0, 0),
      child: ExcludeSemantics(
        child: Container(
          height: 66,
          decoration: BoxDecoration(
            color: paper,
            boxShadow: const [
              BoxShadow(
                color: Color(0x331B1C20),
                blurRadius: 18,
                offset: Offset(6, 9),
              ),
            ],
          ),
          child: Row(
            children: [
              SizedBox(
                width: cell,
                child: Center(
                  child: FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(widget.icon, size: 21, color: ink),
                        const SizedBox(width: 5),
                        Text(
                          '$_mark',
                          maxLines: 1,
                          textScaler: TextScaler.linear(scale.clamp(1, 1.3)),
                          style: TextStyle(
                            fontFamily: widget.face.family,
                            fontFamilyFallback: widget.face.fallback,
                            fontSize: 22,
                            height: 1.2,
                            fontWeight: FontWeight.w700,
                            color: ink,
                            fontFeatures: const [FontFeature.tabularFigures()],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
              Container(width: 1, color: ink),
              Expanded(
                child: LayoutBuilder(
                  builder: (context, box) => GestureDetector(
                    behavior: HitTestBehavior.opaque,
                    dragStartBehavior: DragStartBehavior.down,
                    onHorizontalDragStart: (_) {
                      _at.stop();
                      _held = true;
                      _own = false;
                      _from = _at.value;
                      _far = 0;
                    },
                    onHorizontalDragUpdate: (e) {
                      _far += e.delta.dx;
                      var v = _from + way * _far / _px;
                      final lo = widget.min, hi = widget.max;
                      // Past the end it resists, like one that is all out.
                      if (v < lo) v = lo - (lo - v) / (1 + (lo - v) * .35);
                      if (v > hi) v = hi + (v - hi) / (1 + (v - hi) * .35);
                      _at.value = v;
                    },
                    onHorizontalDragEnd: (e) {
                      final v = way * e.velocity.pixelsPerSecond.dx / _px;
                      _rest(_at.value + (v * .16).clamp(-14, 14), v * .5);
                    },
                    onHorizontalDragCancel: () {
                      if (_held) _rest(_at.value, 0);
                    },
                    // A press brings that mark under the line.
                    onTapUp: (e) => _rest(
                      _at.value -
                          way * (e.localPosition.dx - box.maxWidth / 2) / _px,
                      0,
                    ),
                    child: ClipRect(
                      child: CustomPaint(
                        size: Size.infinite,
                        painter: _Marks(
                          _at,
                          min: widget.min,
                          max: widget.max,
                          ink: ink,
                          figure: widget.blue
                              ? ink
                              : (widget.cloth.dark
                                    ? widget.cloth.sale
                                    : const Color(0xFFC62D24)),
                          line: widget.blue ? ink : Cloth.red,
                          face: widget.face,
                          rtl: rtl,
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Marks extends CustomPainter {
  _Marks(
    this.at, {
    required this.min,
    required this.max,
    required this.ink,
    required this.figure,
    required this.line,
    required this.face,
    required this.rtl,
  }) : super(repaint: at);

  final Animation<double> at;
  final int min;
  final int max;
  final Color ink;
  final Color figure;
  final Color line;
  final LookFace face;
  final bool rtl;

  @override
  void paint(Canvas canvas, Size size) {
    const px = _TapeState._px;
    final mid = size.width / 2, h = size.height;
    double x(num v) => mid + (rtl ? -1 : 1) * (v - at.value) * px;
    final thin = Paint()
      ..strokeWidth = 1
      ..color = ink;
    final reach = (mid / px).ceil() + 3;
    final from = (at.value.floor() - reach).clamp(min, max);
    final to = (at.value.ceil() + reach).clamp(min, max);
    for (var v = from; v <= to; v++) {
      final long = v % 10 == 0 ? 20.0 : (v % 5 == 0 ? 14.0 : 9.0);
      final short = v % 10 == 0 ? 9.0 : 5.0;
      canvas
        ..drawLine(Offset(x(v), 0), Offset(x(v), long), thin)
        ..drawLine(Offset(x(v), h - short), Offset(x(v), h), thin);
      if (v % 10 != 0) continue;
      final p = TextPainter(
        text: TextSpan(
          text: '$v',
          style: TextStyle(
            fontFamily: face.family,
            fontFamilyFallback: face.fallback,
            fontSize: 20,
            height: 1,
            fontWeight: FontWeight.w700,
            letterSpacing: .6,
            color: figure,
            fontFeatures: const [FontFeature.tabularFigures()],
          ),
        ),
        textDirection: TextDirection.ltr,
      )..layout();
      p.paint(canvas, Offset(x(v) - p.width / 2, h * .55 - p.height / 2));
    }
    // The brass at both ends.
    for (final (v, side) in [(min, -1), (max, 1)]) {
      final a = x(v) + (rtl ? -side : side) * 14;
      final b = a + (rtl ? -side : side) * 34;
      canvas.drawRect(
        Rect.fromPoints(Offset(a, 0), Offset(b, h)),
        Paint()
          ..shader = const LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [Color(0xFFE9CC8B), Color(0xFFB98A3D), Color(0xFF94692A)],
            stops: [0, .6, 1],
          ).createShader(Rect.fromLTWH(0, 0, size.width, h)),
      );
    }
    canvas.drawRect(Rect.fromLTWH(mid - 1, 0, 2, h), Paint()..color = line);
  }

  @override
  bool shouldRepaint(_Marks old) =>
      old.ink != ink ||
      old.face != face ||
      old.rtl != rtl ||
      old.figure != figure;
}
