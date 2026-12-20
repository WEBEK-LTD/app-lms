import 'dart:math' as math;

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/routing/paths.dart';
import '../../../core/theme/palette.dart';
import '../data/wheel.dart';

/// 289.15 The colours of the shop's spin wheel: flat, from the app's
/// palette (no gradients, no glow). Prize slices take the brand's colour
/// and the surface in turn; a "no prize" slice is muted.
@immutable
class WheelColors {
  const WheelColors({
    required this.prize,
    required this.onPrize,
    required this.plain,
    required this.onPlain,
    required this.none,
    required this.onNone,
    required this.rim,
    required this.line,
  });

  factory WheelColors.of(AppPalette p) => WheelColors(
    prize: p.primary,
    onPrize: p.onPrimary,
    plain: p.surface,
    onPlain: p.text,
    none: p.surfaceMuted,
    onNone: p.textSecondary,
    rim: p.text,
    line: p.border,
  );

  final Color prize;
  final Color onPrize;
  final Color plain;
  final Color onPlain;
  final Color none;
  final Color onNone;
  final Color rim;
  final Color line;

  @override
  bool operator ==(Object other) =>
      other is WheelColors &&
      other.prize == prize &&
      other.onPrize == onPrize &&
      other.plain == plain &&
      other.onPlain == onPlain &&
      other.none == none &&
      other.onNone == onNone &&
      other.rim == rim &&
      other.line == line;

  @override
  int get hashCode =>
      Object.hash(prize, onPrize, plain, onPlain, none, onNone, rim, line);
}

/// One slice as the wheel draws it.
typedef WheelFace = ({String label, bool prize});

/// The room above the wheel for its pointer.
const double wheelPointerRoom = 10;

/// 289.15 The wheel: [faces] as equal slices clockwise from the top, turned
/// by [turn] (radians, clockwise), the pointer fixed at the top. The slice
/// under the pointer at a turn of `-(i + 0.5) * 2π / n` is slice `i`.
/// Labels read from the middle outwards, in [textDirection].
class WheelPainter extends CustomPainter {
  WheelPainter({
    required this.faces,
    required this.colors,
    required this.textDirection,
    this.turn,
    this.labels = true,
    this.labelStyle = const TextStyle(
      fontSize: 13,
      fontWeight: FontWeight.w700,
    ),
  }) : super(repaint: turn);

  final List<WheelFace> faces;
  final WheelColors colors;
  final TextDirection textDirection;

  /// The wheel's turn; null: still, its first slice at the top.
  final ValueListenable<double>? turn;
  final bool labels;
  final TextStyle labelStyle;

  /// Each face's colours: a prize slice in turn the brand's and the surface.
  (Color, Color) _face(int i) {
    final face = faces[i];
    if (!face.prize) return (colors.none, colors.onNone);
    final prizeIndex = faces.take(i).where((f) => f.prize).length;
    return prizeIndex.isEven
        ? (colors.prize, colors.onPrize)
        : (colors.plain, colors.onPlain);
  }

  @override
  void paint(Canvas canvas, Size size) {
    final n = faces.length;
    if (n == 0) return;
    final center = size.center(Offset.zero).translate(0, wheelPointerRoom / 2);
    final radius = size.shortestSide / 2 - wheelPointerRoom / 2;
    if (radius <= 0) return;
    final rim = math.max(3.0, radius * 0.045);
    final inner = radius - rim;
    final step = 2 * math.pi / n;

    canvas.drawCircle(center, radius, Paint()..color = colors.rim);
    canvas.save();
    canvas.translate(center.dx, center.dy);
    canvas.rotate(turn?.value ?? 0);
    final disc = Rect.fromCircle(center: Offset.zero, radius: inner);
    final line = Paint()
      ..color = colors.line
      ..strokeWidth = math.max(1, radius * 0.006);
    for (var i = 0; i < n; i++) {
      final start = -math.pi / 2 + i * step;
      final (fill, ink) = _face(i);
      canvas.drawArc(disc, start, step, true, Paint()..color = fill);
      canvas.drawLine(
        Offset.zero,
        Offset(math.cos(start), math.sin(start)) * inner,
        line,
      );
      if (!labels) continue;
      final painter = TextPainter(
        text: TextSpan(
          text: faces[i].label,
          style: labelStyle.copyWith(
            color: ink,
            fontSize:
                (labelStyle.fontSize ?? 13) * (radius / 150).clamp(0.7, 1.2),
          ),
        ),
        textDirection: textDirection,
        maxLines: 1,
        ellipsis: '…',
      )..layout(maxWidth: inner * 0.62);
      canvas.save();
      // Along the slice's middle, ending short of the rim.
      canvas.rotate(start + step / 2);
      painter.paint(
        canvas,
        Offset(inner - inner * 0.1 - painter.width, -painter.height / 2),
      );
      canvas.restore();
      painter.dispose();
    }
    canvas.restore();

    // The hub.
    final hub = radius * 0.15;
    canvas.drawCircle(center, hub, Paint()..color = colors.plain);
    canvas.drawCircle(
      center,
      hub,
      Paint()
        ..color = colors.rim
        ..style = PaintingStyle.stroke
        ..strokeWidth = rim,
    );

    // The pointer at the top, over the rim.
    final half = math.max(6.0, radius * 0.08);
    final top = center.dy - radius - wheelPointerRoom / 2;
    final pointer = Path()
      ..moveTo(center.dx - half, top)
      ..lineTo(center.dx + half, top)
      ..lineTo(center.dx, top + half * 2.2)
      ..close();
    canvas.drawPath(pointer, Paint()..color = colors.rim);
    canvas.drawPath(
      pointer,
      Paint()
        ..color = colors.plain
        ..style = PaintingStyle.stroke
        ..strokeWidth = math.max(1.5, radius * 0.012),
    );
  }

  @override
  bool shouldRepaint(WheelPainter old) =>
      old.turn != turn ||
      old.colors != colors ||
      old.textDirection != textDirection ||
      old.labels != labels ||
      old.labelStyle != labelStyle ||
      !listEquals(old.faces, faces);
}

/// The wheel's faces from its slices.
List<WheelFace> wheelFaces(StoreWheel wheel) => [
  for (final s in wheel.slices) (label: s.label, prize: s.prize.isPrize),
];

/// 289.15 The `spin_wheel` Studio element: a banner with a small wheel, its
/// title and a line about it, and Spin, opening the wheel's screen.
/// Nothing while the shop's wheel isn't open (off, outside its days, a shop
/// without one, an older server); an app before it skips the element.
class StudioWheelBanner extends ConsumerWidget {
  const StudioWheelBanner({super.key, this.title, this.color});

  /// The element's own title; null: the app's "Spin the wheel".
  final String? title;
  final Color? color;

  /// Whether it shows: a store whose wheel is open.
  static bool shows(WidgetRef ref) =>
      ref.watch(appConfigProvider).store != null &&
      ref.watch(storeWheelOpenProvider);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final wheel = ref.watch(storeWheelProvider).value;
    if (wheel == null || !wheel.open) return const SizedBox.shrink();
    final p = context.palette;
    final l10n = context.l10n;
    final ink = color ?? p.text;
    final given = (title ?? '').trim();
    final heading = given.isEmpty ? l10n.wheelTitle : given;
    return Material(
      key: const ValueKey('studio-spin-wheel'),
      color: p.surface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(color: p.border),
      ),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () => context.push(Paths.wheel),
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Row(
            children: [
              ExcludeSemantics(
                child: SizedBox.square(
                  dimension: 60,
                  child: CustomPaint(
                    painter: WheelPainter(
                      faces: wheelFaces(wheel),
                      colors: WheelColors.of(p),
                      textDirection: Directionality.of(context),
                      labels: false,
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Semantics(
                      header: true,
                      child: Text(
                        heading,
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w800,
                          color: ink,
                        ),
                      ),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      l10n.wheelBannerText,
                      style: TextStyle(fontSize: 13, color: p.textSecondary),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              DecoratedBox(
                decoration: BoxDecoration(
                  color: p.text,
                  borderRadius: BorderRadius.circular(999),
                ),
                child: Padding(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 9,
                  ),
                  child: Text(
                    l10n.wheelBannerButton,
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                      color: p.surface,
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
