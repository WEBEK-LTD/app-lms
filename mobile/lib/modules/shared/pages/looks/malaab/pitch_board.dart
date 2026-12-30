import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../look_face.dart';
import '../look_piece.dart';
import '../look_scene.dart';
import 'pitch_art.dart';
import 'pitch_view.dart';

/// 311 The board at the touchline: with the team, the piece and its price;
/// with the line-up, the captain's colour in lamps and his sizes.
class PitchBoard extends StatelessWidget {
  const PitchBoard(
    this.a, {
    super.key,
    required this.dye,
    required this.up,
    this.onLift,
  });

  final LookSceneArgs a;
  final LookDye? dye;
  final bool up;
  final VoidCallback? onLift;

  @override
  Widget build(BuildContext context) {
    final p = a.piece;
    final own = (a.button ?? '').trim();
    // The owner's words are on the button that brings the line-up; once it
    // is there, or when there is no team, the button buys.
    final lifts = !up && onLift != null && own.isNotEmpty;
    final label = onLift == null && own.isNotEmpty ? own : a.buyLabel;
    final name = (dye?.name ?? '').trim();
    return CustomPaint(
      painter: const LampDots(),
      child: Padding(
        padding: const EdgeInsets.fromLTRB(18, 16, 18, 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (p != null)
              Row(
                children: [
                  Expanded(
                    flex: 3,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        if (up && name.isNotEmpty)
                          Text(
                            name,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: Pitch.led(
                              a.textFace,
                              size: 35,
                              color: Pitch.lamp,
                              glow: true,
                              weight: FontWeight.w600,
                            ),
                          ),
                        _Link(
                          p.name,
                          face: a.textFace,
                          quiet: up && name.isNotEmpty,
                          onTap: a.onOpen,
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    flex: 2,
                    child: FittedBox(
                      fit: BoxFit.scaleDown,
                      alignment: AlignmentDirectional.centerEnd,
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          if (p.wasPrice case final was?) ...[
                            Text(
                              was,
                              style: Pitch.led(
                                a.textFace,
                                size: 17,
                                color: Pitch.muted,
                                decoration: TextDecoration.lineThrough,
                              ),
                            ),
                            const SizedBox(width: 9),
                          ],
                          Text(
                            p.price,
                            style: Pitch.led(
                              a.textFace,
                              size: up ? 28 : 24,
                              color: p.wasPrice == null
                                  ? Pitch.ink
                                  : Pitch.sale,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            if (up && p != null && p.sizes.isNotEmpty) ...[
              const SizedBox(height: 10),
              PitchSizes(
                sizes: p.sizes,
                chosen: a.size,
                onChoose: a.onSize,
                face: a.textFace,
              ),
            ],
            if (lifts) ...[
              const SizedBox(height: 12),
              SlantButton(
                key: const ValueKey('look-lineup'),
                label: own,
                face: a.textFace,
                onTap: onLift!,
              ),
            ] else if (a.onBuy != null) ...[
              const SizedBox(height: 14),
              SlantButton(
                key: const ValueKey('look-buy'),
                label: label,
                face: a.textFace,
                onTap: a.onBuy!,
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _Link extends StatelessWidget {
  const _Link(
    this.label, {
    required this.face,
    required this.quiet,
    this.onTap,
  });

  final String label;
  final LookFace face;
  final bool quiet;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) => Semantics(
    button: onTap != null,
    child: GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: onTap,
      child: ConstrainedBox(
        constraints: BoxConstraints(minHeight: quiet ? 28 : 40),
        child: Align(
          alignment: AlignmentDirectional.centerStart,
          heightFactor: 1,
          child: Text(
            label,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(
              fontFamily: face.family,
              fontFamilyFallback: face.fallback,
              fontSize: quiet ? 14.5 : 17,
              height: 1.4,
              fontWeight: quiet ? FontWeight.w400 : FontWeight.w600,
              color: quiet ? Pitch.muted : Pitch.ink,
              decoration: TextDecoration.underline,
              decorationColor: quiet
                  ? Pitch.muted.withValues(alpha: .6)
                  : Pitch.ink,
            ),
          ),
        ),
      ),
    ),
  );
}

/// The sizes as plates of a scoreboard, the chosen one pushed in and lit.
class PitchSizes extends StatelessWidget {
  const PitchSizes({
    super.key,
    required this.sizes,
    required this.chosen,
    required this.onChoose,
    required this.face,
  });

  final List<LookSize> sizes;
  final String? chosen;
  final ValueChanged<String>? onChoose;
  final LookFace face;

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, box) {
      // As many in a row as stay large enough to press.
      final fit = math.max(1, ((box.maxWidth + 4) / 48).floor());
      final n = sizes.length <= fit ? sizes.length : fit;
      final gap = box.maxWidth / n < 52 ? 4.0 : 6.0;
      final w = ((box.maxWidth - gap * (n - 1)) / n).floorToDouble();
      return Directionality(
        textDirection: TextDirection.ltr,
        child: Wrap(
          spacing: gap,
          runSpacing: 10,
          children: [for (final s in sizes) _plate(s, w)],
        ),
      );
    },
  );

  Widget _plate(LookSize s, double w) {
    final on = s.key == chosen;
    return Semantics(
      button: true,
      selected: on,
      enabled: s.inStock,
      child: GestureDetector(
        key: ValueKey('look-size-${s.key}'),
        behavior: HitTestBehavior.opaque,
        onTap: s.inStock ? () => onChoose?.call(s.key) : null,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 160),
          width: w,
          height: 54,
          margin: const EdgeInsets.only(bottom: 5),
          transform: Matrix4.translationValues(0, on ? 4 : 0, 0),
          alignment: Alignment.center,
          padding: const EdgeInsets.symmetric(horizontal: 5),
          decoration: BoxDecoration(
            color: on
                ? Pitch.cream
                : s.inStock
                ? const Color(0xFF1B2627)
                : const Color(0xFF0D1415),
            border: Border.all(
              color: s.inStock
                  ? const Color(0x29FFE2B8)
                  : const Color(0x0DFFFFFF),
            ),
            boxShadow: [
              if (on)
                const BoxShadow(color: Color(0x57FFD696), blurRadius: 26)
              else if (s.inStock)
                const BoxShadow(color: Color(0xFF020405), offset: Offset(0, 5)),
            ],
          ),
          child: FittedBox(
            child: Text(
              s.name,
              maxLines: 1,
              style: Pitch.led(
                face,
                size: 23,
                weight: FontWeight.w600,
                color: on
                    ? const Color(0xFF10160F)
                    : s.inStock
                    ? Pitch.ink
                    : const Color(0xFF66726C),
                decoration: s.inStock ? null : TextDecoration.lineThrough,
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// The plan on a small tile: its dots run with the shirts.
class PlanTile extends StatelessWidget {
  const PlanTile({
    super.key,
    required this.plan,
    required this.count,
    required this.color,
    required this.face,
    required this.onTap,
  });

  final Plan plan;
  final int count;
  final Color color;
  final LookFace face;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final (spots, name) = plan.of(count, upright: false);
    return Semantics(
      button: true,
      label: name,
      excludeSemantics: true,
      child: GestureDetector(
        key: const ValueKey('look-plan'),
        behavior: HitTestBehavior.opaque,
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.all(5),
          decoration: BoxDecoration(
            color: const Color(0xBD060D0E),
            border: Border.all(color: const Color(0x26F4F1E4)),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TweenAnimationBuilder<double>(
                key: ValueKey(name),
                tween: Tween(begin: 0, end: 1),
                duration: MediaQuery.disableAnimationsOf(context)
                    ? Duration.zero
                    : const Duration(milliseconds: 900),
                curve: Curves.easeInOutCubic,
                builder: (context, t, _) => CustomPaint(
                  size: const Size(48, 53),
                  painter: _Dots(spots, color, t),
                ),
              ),
              const SizedBox(height: 4),
              Text(
                name,
                textDirection: TextDirection.ltr,
                textScaler: TextScaler.noScaling,
                style: Pitch.led(face, size: 17, color: Pitch.lamp, glow: true),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Dots extends CustomPainter {
  const _Dots(this.spots, this.color, this.t);

  final List<Spot> spots;
  final Color color;
  final double t;

  @override
  void paint(Canvas canvas, Size size) {
    for (var x = 0.0, i = 0; x < size.width; x += size.width / 5, i++) {
      canvas.drawRect(
        Rect.fromLTWH(x, 0, size.width / 5, size.height),
        Paint()..color = Color(i.isEven ? 0xFF16281D : 0xFF11201A),
      );
    }
    final k = size.width / 44;
    for (final (i, (x, z)) in spots.indexed) {
      // From the middle of their row to their place.
      final p = Offset((22 + x * t) * k, (26 + z) * k);
      if (i == 0) {
        canvas
          ..drawCircle(p, 3.9 * k, Paint()..color = Pitch.ink)
          ..drawCircle(p, 2.7 * k, Paint()..color = color);
      } else {
        canvas.drawCircle(p, 2.7 * k, Paint()..color = Pitch.ink);
      }
    }
  }

  @override
  bool shouldRepaint(_Dots old) =>
      old.t != t || old.spots != spots || old.color != color;
}
