import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../look_scene.dart';
import 'tarzi_art.dart';

/// 311 The piece's sizes along a ruler, a mark under each.
class TarziSizes extends StatelessWidget {
  const TarziSizes(this.a, {super.key, required this.cloth});

  final LookSceneArgs a;
  final Cloth cloth;

  @override
  Widget build(BuildContext context) {
    final sizes = a.piece!.sizes;
    return LayoutBuilder(
      builder: (context, box) {
        final w = math.max(46.0, box.maxWidth / sizes.length);
        return SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          physics: w * sizes.length > box.maxWidth + 1
              ? null
              : const NeverScrollableScrollPhysics(),
          child: Row(
            children: [
              for (final s in sizes)
                Semantics(
                  button: true,
                  selected: s.key == a.size,
                  enabled: s.inStock,
                  child: GestureDetector(
                    key: ValueKey('look-size-${s.key}'),
                    behavior: HitTestBehavior.opaque,
                    onTap: s.inStock
                        ? () {
                            unawaited(HapticFeedback.selectionClick());
                            a.onSize?.call(s.key);
                          }
                        : null,
                    child: CustomPaint(
                      painter: _Mark(cloth, on: s.key == a.size),
                      child: SizedBox(
                        width: w,
                        height: 54,
                        child: Padding(
                          padding: const EdgeInsets.fromLTRB(4, 6, 4, 18),
                          child: FittedBox(
                            fit: BoxFit.scaleDown,
                            child: Text(
                              s.name,
                              maxLines: 1,
                              style: TextStyle(
                                fontFamily: a.textFace.family,
                                fontFamilyFallback: a.textFace.fallback,
                                fontSize: 17,
                                height: 1.3,
                                fontWeight: FontWeight.w700,
                                color: s.key == a.size
                                    ? cloth.blue
                                    : cloth.ink.withValues(
                                        alpha: s.inStock ? 1 : .42,
                                      ),
                                decoration: s.inStock
                                    ? null
                                    : TextDecoration.lineThrough,
                                decorationColor: cloth.ink,
                              ),
                            ),
                          ),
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

class _Mark extends CustomPainter {
  const _Mark(this.cloth, {required this.on});

  final Cloth cloth;
  final bool on;

  @override
  void paint(Canvas canvas, Size size) {
    final p = Paint()
      ..strokeWidth = 1
      ..color = cloth.ink;
    final y = size.height - 1;
    canvas.drawLine(Offset(0, y), Offset(size.width, y), p);
    for (var i = 0; i <= 4; i++) {
      final x = (size.width - 1) * i / 4 + .5;
      final h = i == 2 ? 12.0 : (i.isEven ? 7.0 : 4.0);
      canvas.drawLine(Offset(x, y - h), Offset(x, y), p);
    }
    if (on) {
      canvas.drawRect(
        Rect.fromLTRB(size.width / 2 - 1.5, y - 15, size.width / 2 + 1.5, y),
        Paint()..color = cloth.blue,
      );
    }
  }

  @override
  bool shouldRepaint(_Mark old) => old.on != on || old.cloth.dark != cloth.dark;
}

/// The colours as squares of cloth, a blue line under the one on the table.
class TarziDyes extends StatelessWidget {
  const TarziDyes(this.a, {super.key, required this.cloth});

  final LookSceneArgs a;
  final Cloth cloth;

  @override
  Widget build(BuildContext context) {
    final dyes = a.piece!.dyes;
    return LayoutBuilder(
      builder: (context, box) {
        final fit = box.maxWidth / dyes.length;
        final w = fit >= 40 ? math.min(46.0, fit) : 46.0;
        return Wrap(
          children: [
            for (final (i, d) in dyes.indexed)
              Semantics(
                button: true,
                selected: i == a.dye,
                label: d.name,
                child: GestureDetector(
                  key: ValueKey('look-dye-${d.key}'),
                  behavior: HitTestBehavior.opaque,
                  onTap: () {
                    unawaited(HapticFeedback.selectionClick());
                    a.onDye?.call(i);
                  },
                  child: SizedBox(
                    width: w,
                    height: 50,
                    child: Center(
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          AnimatedContainer(
                            duration: const Duration(milliseconds: 160),
                            width: i == a.dye ? w - 5 : w - 12,
                            height: i == a.dye ? 38 : 32,
                            foregroundDecoration: d.inStock
                                ? null
                                : const _Struck(),
                            decoration: BoxDecoration(
                              color: d.color,
                              border: Border.all(
                                color: cloth.ink.withValues(alpha: .25),
                              ),
                            ),
                          ),
                          const SizedBox(height: 3),
                          AnimatedContainer(
                            duration: const Duration(milliseconds: 280),
                            width: i == a.dye ? w - 12 : 0,
                            height: 3,
                            color: cloth.blue,
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
          ],
        );
      },
    );
  }
}

/// A colour that is sold out has a chalk line through it.
class _Struck extends Decoration {
  const _Struck();

  @override
  BoxPainter createBoxPainter([VoidCallback? onChanged]) => _StruckPainter();
}

class _StruckPainter extends BoxPainter {
  @override
  void paint(Canvas canvas, Offset offset, ImageConfiguration configuration) {
    final r = offset & configuration.size!;
    canvas.drawLine(
      r.bottomLeft,
      r.topRight,
      Paint()
        ..strokeWidth = 2
        ..color = const Color(0xFFFFFFFF),
    );
  }
}
