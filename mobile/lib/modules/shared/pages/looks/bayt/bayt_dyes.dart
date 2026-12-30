import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../look_piece.dart';
import 'bayt_rooms.dart';

/// 311 The dyes tried with a brush on a coat of pale lime. In one long
/// stroke the chosen one runs down; in two columns it is the larger dab.
class BaytDyes extends StatelessWidget {
  const BaytDyes({
    super.key,
    required this.dyes,
    required this.chosen,
    required this.onChoose,
    required this.cell,
    this.columns = 0,
  });

  final List<LookDye> dyes;
  final int chosen;
  final ValueChanged<int>? onChoose;

  /// The size of one dye's place.
  final Size cell;

  /// 0: all in one line.
  final int columns;

  static const _lime = Color(0xFFECC8AD);
  static const edge = EdgeInsets.symmetric(horizontal: 8, vertical: 6);

  @override
  Widget build(BuildContext context) {
    final per = columns == 0 ? dyes.length : columns;
    final rows = (dyes.length / per).ceil();
    final pad = columns == 0 ? const EdgeInsets.symmetric(horizontal: 6) : edge;
    return SizedBox(
      width: per * cell.width + pad.horizontal,
      height: rows * cell.height + pad.vertical,
      child: CustomPaint(
        painter: _Lime(columns == 0),
        child: Padding(
          padding: pad,
          child: Column(
            children: [
              for (var r = 0; r < rows; r++)
                Row(
                  children: [
                    for (
                      var i = r * per;
                      i < math.min(dyes.length, (r + 1) * per);
                      i++
                    )
                      _one(i),
                  ],
                ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _one(int i) {
    final d = dyes[i], on = i == chosen;
    return Semantics(
      button: true,
      selected: on,
      label: d.name,
      child: GestureDetector(
        key: ValueKey('look-dye-${d.key}'),
        behavior: HitTestBehavior.opaque,
        onTap: () {
          HapticFeedback.selectionClick();
          onChoose?.call(i);
        },
        child: SizedBox.fromSize(
          size: cell,
          child: TweenAnimationBuilder<double>(
            tween: Tween(end: on ? 1 : 0),
            duration: const Duration(milliseconds: 500),
            curve: const Cubic(.3, 0, .1, 1),
            builder: (_, t, _) => CustomPaint(
              painter: _Dab(
                d.color.withValues(alpha: d.inStock ? 1 : .45),
                i + 3,
                t,
                columns == 0,
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _Lime extends CustomPainter {
  const _Lime(this.long);

  final bool long;

  @override
  void paint(Canvas canvas, Size size) {
    final r = Offset.zero & size;
    canvas.drawPath(
      long
          ? BaytBrush.dab(
              r.deflate(1),
              seed: 7,
              across: true,
              rag: math.min(.12, 26 / size.width),
            )
          : BaytBrush.dab(r, seed: 5, rag: .07),
      Paint()..color = BaytDyes._lime,
    );
  }

  @override
  bool shouldRepaint(_Lime old) => old.long != long;
}

class _Dab extends CustomPainter {
  const _Dab(this.color, this.seed, this.t, this.long);

  final Color color;
  final int seed;
  final double t;
  final bool long;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width, h = size.height;
    final r = long
        ? Rect.fromLTRB(w * .13, h * .2, w * .87, h * .8 + h * .37 * t)
        : Rect.fromLTRB(
            w * (.21 - .13 * t),
            h * (.16 - .11 * t),
            w * (.79 + .13 * t),
            h * (.84 + .11 * t),
          );
    canvas.drawPath(
      BaytBrush.dab(r, seed: seed, rag: .16),
      Paint()..color = color,
    );
  }

  @override
  bool shouldRepaint(_Dab old) => old.t != t || old.color != color;
}
