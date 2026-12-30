import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../look_piece.dart';
import '../look_scene.dart';
import 'dolab_oak.dart';
import 'dolab_wall.dart';
import 'look_bake.dart';
import 'look_photos.dart';

/// 311 The categories as one cabinet: every one a compartment with its
/// pieces on a rail and its name on the lip; the title in a niche of its own.
class DolabCabinet extends StatelessWidget {
  const DolabCabinet(this.a, {super.key});

  final LookSceneArgs a;

  static const _gap = 4.0;

  @override
  Widget build(BuildContext context) {
    final items = a.items;
    if (items.isEmpty) return const SizedBox.shrink();
    final tone = OakTone.of(dark: a.dark);
    final title = (a.title ?? '').trim();
    return LayoutBuilder(
      builder: (context, box) {
        final w = box.maxWidth;
        final rows = <Widget>[];
        if (w < 560) {
          for (var i = 0; i < items.length;) {
            final left = items.length - i;
            if (left >= 3) {
              // One tall compartment beside two low ones.
              rows.add(
                SizedBox(
                  height: 404,
                  child: Row(
                    children: [
                      Expanded(child: _cell(context, items[i], i, 404)),
                      const SizedBox(width: _gap),
                      Expanded(
                        child: Column(
                          children: [
                            _cell(context, items[i + 1], i + 1, 200),
                            const SizedBox(height: _gap),
                            _cell(context, items[i + 2], i + 2, 200),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              );
              i += 3;
            } else {
              rows.add(_row(context, items.sublist(i), i, 206));
              i += left;
            }
          }
        } else {
          final across = math.min(items.length, w > 900 ? 5 : 4);
          for (var i = 0; i < items.length; i += across) {
            rows.add(
              _row(
                context,
                items.sublist(i, math.min(items.length, i + across)),
                i,
                300,
              ),
            );
          }
        }
        return ColoredBox(
          color: OakTone.gap,
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: _gap),
            child: Column(
              children: [
                if (title.isNotEmpty) ...[
                  _niche(title, w, tone),
                  const SizedBox(height: _gap),
                ],
                for (final (i, r) in rows.indexed) ...[
                  if (i > 0) const SizedBox(height: _gap),
                  r,
                ],
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _row(
    BuildContext context,
    List<LookItem> items,
    int from,
    double tall,
  ) => Row(
    children: [
      for (final (i, item) in items.indexed) ...[
        if (i > 0) const SizedBox(width: _gap),
        Expanded(child: _cell(context, item, from + i, tall)),
      ],
    ],
  );

  /// The title's own compartment, open to the light.
  Widget _niche(String title, double w, OakTone tone) {
    final style = TextStyle(
      fontFamily: a.face.family,
      fontFamilyFallback: a.face.fallback,
      fontWeight: FontWeight.w900,
      height: 1.12,
      color: tone.ink,
    );
    final fit = FitText.of(title, style, width: w - 44, maxSize: 76);
    final height = fit.size * 1.12 * fit.lines.length + 34;
    return SizedBox(
      height: height,
      child: Stack(
        children: [
          Baked.surface(
            shader: Oak.shader,
            id: (a.dark, 'niche'),
            size: Size(w, height),
            paint: (canvas, size, p) {
              Oak.lay(
                canvas,
                p,
                Offset.zero & size,
                Oak.lying,
                tone.oak,
                seed: 8,
              );
              Oak.lay(
                canvas,
                p,
                (Offset.zero & size).deflate(8),
                Oak.plaster,
                a.dark ? tone.wall : tone.lit,
                seed: 2,
              );
            },
          ),
          PositionedDirectional(
            start: 20,
            end: 20,
            top: 14,
            child: Semantics(
              header: true,
              label: title,
              excludeSemantics: true,
              child: Text(
                fit.lines.join('\n'),
                softWrap: false,
                textScaler: TextScaler.noScaling,
                style: style.copyWith(fontSize: fit.size),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _cell(BuildContext context, LookItem item, int i, double tall) {
    final tone = OakTone.of(dark: a.dark);
    final scale = MediaQuery.textScalerOf(context).clamp(maxScaleFactor: 1.3);
    final lip = 22 * scale.scale(1) * 1.2 + 11;
    return SizedBox(
      height: tall,
      child: LayoutBuilder(
        builder: (context, box) {
          final w = box.maxWidth, inside = tall - lip;
          return _Lit(
            key: ValueKey('look-item-${item.id}'),
            label: item.name,
            onTap: () => a.onItem?.call(item.id),
            builder: (lit) => Stack(
              children: [
                Baked.surface(
                  shader: Oak.shader,
                  id: (a.dark, i % 5, lip),
                  size: Size(w, tall),
                  paint: (canvas, size, p) {
                    Oak.lay(
                      canvas,
                      p,
                      Rect.fromLTWH(0, 0, w, inside),
                      Oak.lying,
                      tone.oak,
                      seed: 1.0 + i % 5,
                    );
                    final back = Rect.fromLTRB(6, 6, w - 6, inside);
                    Oak.lay(
                      canvas,
                      p,
                      back,
                      Oak.plaster,
                      tone.back,
                      seed: i % 5,
                    );
                    Oak.shade(
                      canvas,
                      back,
                      back.topLeft,
                      back.topRight,
                      const [
                        Color(0x75180E07),
                        Color(0x1A180E07),
                        Color(0x00180E07),
                      ],
                      const [0, .22, .48],
                    );
                    Oak.shade(
                      canvas,
                      back,
                      back.topLeft,
                      back.bottomLeft,
                      const [Color(0x70180E07), Color(0x00180E07)],
                      const [0, .3],
                    );
                    Oak.rail(canvas, 6, w - 6, 34, thick: 9);
                    final edge = Rect.fromLTWH(0, inside, w, lip);
                    Oak.shade(
                      canvas,
                      Rect.fromLTWH(6, inside - 14, w - 12, 12),
                      Offset(0, inside - 14),
                      Offset(0, inside - 2),
                      const [Color(0x00180E06), Color(0x66180E06)],
                    );
                    Oak.lay(
                      canvas,
                      p,
                      edge,
                      Oak.lying,
                      tone.oak,
                      seed: 2.0 + i % 5,
                    );
                    canvas.drawRect(
                      Rect.fromLTWH(0, inside - 2, w, 2),
                      Paint()..color = const Color(0x80180E06),
                    );
                  },
                ),
                // The lamp under the top edge, while a finger is on it.
                Positioned(
                  left: 6,
                  right: 6,
                  top: 6,
                  height: inside - 6,
                  child: AnimatedOpacity(
                    opacity: lit || a.dark ? (lit ? 1 : .5) : 0,
                    duration: const Duration(milliseconds: 260),
                    child: const DecoratedBox(
                      decoration: BoxDecoration(
                        gradient: RadialGradient(
                          center: Alignment.topCenter,
                          radius: .9,
                          colors: [
                            Color(0xB3FFE9C2),
                            Color(0x40FFDEAA),
                            Color(0x00FFDEAA),
                          ],
                          stops: [0, .52, 1],
                        ),
                      ),
                    ),
                  ),
                ),
                Positioned(
                  left: 8,
                  right: 8,
                  top: 0,
                  height: inside,
                  child: ClipRect(
                    child: HungPhoto(
                      url: item.imageUrl,
                      rail: 34,
                      tall: math.min(inside - 34 - 16, (w - 16) * 1.34),
                      copies: 5,
                    ),
                  ),
                ),
                PositionedDirectional(
                  start: 14,
                  end: 14,
                  top: inside,
                  height: lip,
                  child: Align(
                    alignment: AlignmentDirectional.centerStart,
                    child: Text(
                      item.name,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      textScaler: scale,
                      style: TextStyle(
                        fontFamily: a.textFace.family,
                        fontFamilyFallback: a.textFace.fallback,
                        fontSize: 22,
                        height: 1.15,
                        fontWeight: FontWeight.w800,
                        color: a.dark ? OakTone.cream : OakTone.pen,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}

/// A place to press that knows a finger is on it.
class _Lit extends StatefulWidget {
  const _Lit({
    super.key,
    required this.label,
    required this.onTap,
    required this.builder,
  });

  final String label;
  final VoidCallback onTap;
  final Widget Function(bool lit) builder;

  @override
  State<_Lit> createState() => _LitState();
}

class _LitState extends State<_Lit> {
  bool _lit = false;

  void _set(bool v) {
    if (v != _lit) setState(() => _lit = v);
  }

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    label: widget.label,
    excludeSemantics: true,
    onTap: widget.onTap,
    child: GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTapDown: (_) => _set(true),
      onTapCancel: () => _set(false),
      onTapUp: (_) => _set(false),
      onTap: widget.onTap,
      child: widget.builder(_lit),
    ),
  );
}
