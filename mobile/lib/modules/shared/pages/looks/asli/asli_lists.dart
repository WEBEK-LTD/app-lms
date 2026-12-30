import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../look_piece.dart';
import '../look_scene.dart';
import 'asli_parts.dart';

/// 311 The categories as round pictures in one line; the first wears a ring
/// of the shop's dyes. On a phone they pass sideways.
class AsliRounds extends StatelessWidget {
  const AsliRounds(this.a, {super.key, this.size = 108});

  final LookSceneArgs a;
  final double size;

  @override
  Widget build(BuildContext context) {
    if (a.items.isEmpty) return const SizedBox.shrink();
    final inks = AsliInks.of(a);
    final small = size < 100;
    final names =
        MediaQuery.textScalerOf(context).scale(small ? 13.5 : 15) * 1.5;
    final gap = small ? 14.0 : 18.0;
    final dyes = small
        ? const <Color>[]
        : [for (final d in a.piece?.dyes ?? const <LookDye>[]) d.color];
    return LayoutBuilder(
      builder: (context, box) {
        final n = a.items.length,
            all = n * size + (n - 1) * gap + asliGutter * 2;
        final side = math.max(
          asliGutter,
          asliGutter + (small ? 0 : (box.maxWidth - all) / 2),
        );
        return SizedBox(
          height: a.height != null && !small
              ? a.height
              : 9 + size + 13 + names.ceilToDouble() + 12,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            padding: EdgeInsets.fromLTRB(side, 9, side, 0),
            itemCount: n,
            separatorBuilder: (_, _) => SizedBox(width: gap),
            itemBuilder: (context, i) {
              final item = a.items[i];
              return Semantics(
                button: true,
                child: GestureDetector(
                  key: ValueKey('look-item-${item.id}'),
                  behavior: HitTestBehavior.opaque,
                  onTap: () => a.onItem?.call(item.id),
                  child: SizedBox(
                    width: size,
                    child: Column(
                      children: [
                        AsliRound(
                          url: item.imageUrl,
                          inks: inks,
                          size: size,
                          page: a.page,
                          ring: small ? null : inks.line,
                          dyes: i == 0 ? dyes : const [],
                        ),
                        SizedBox(height: small ? 11 : 13),
                        Text(
                          item.name,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            fontFamily: a.textFace.family,
                            fontFamilyFallback: a.textFace.fallback,
                            fontSize: small ? 13.5 : 15,
                            height: 1.5,
                            color: inks.ink,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              );
            },
          ),
        );
      },
    );
  }
}

/// 311 The products side by side from edge to edge: the pictures touch, the
/// wall runs on behind them. A line under them says how far one is.
class AsliRow extends StatefulWidget {
  const AsliRow(this.a, {super.key});

  final LookSceneArgs a;

  @override
  State<AsliRow> createState() => _AsliRowState();
}

class _AsliRowState extends State<AsliRow> {
  final _scroll = ScrollController();

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.a;
    if (a.items.isEmpty) return const SizedBox.shrink();
    final inks = AsliInks.of(a);
    final scale = MediaQuery.textScalerOf(context);
    final body = 14 + (scale.scale(16) * 1.6).ceilToDouble() * 2 + 6;
    return LayoutBuilder(
      builder: (context, box) {
        final w = box.maxWidth, n = a.items.length;
        final each = math.max(w * (w < 700 ? .74 : .40), w / n);
        final fits = each * n <= w + 1;
        final high = math.min(
          a.height != null ? a.height! - body - 24 : double.infinity,
          math.min(each * 1.25, 560.0),
        );
        final words = (a.title ?? '').trim();
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (words.isNotEmpty)
              Padding(
                padding: const EdgeInsets.fromLTRB(
                  asliGutter,
                  34,
                  asliGutter,
                  22,
                ),
                child: asliTitle(
                  words,
                  a,
                  size: 29.6,
                  color: inks.ink,
                  lines: 2,
                  height: 1.25,
                ),
              ),
            SizedBox(
              height: high + body,
              child: ListView.builder(
                controller: _scroll,
                scrollDirection: Axis.horizontal,
                padding: EdgeInsets.zero,
                itemExtent: each,
                itemCount: n,
                itemBuilder: (context, i) => _card(a, a.items[i], inks, high),
              ),
            ),
            if (!fits)
              Padding(
                padding: const EdgeInsets.fromLTRB(
                  asliGutter,
                  22,
                  asliGutter,
                  0,
                ),
                child: SizedBox(
                  height: 1,
                  child: CustomPaint(
                    painter: _At(
                      _scroll,
                      w / (each * n),
                      inks,
                      Directionality.of(context),
                    ),
                  ),
                ),
              ),
          ],
        );
      },
    );
  }

  Widget _card(LookSceneArgs a, LookItem item, AsliInks inks, double high) {
    final off = item.wasPrice != null;
    TextStyle text(
      Color color, [
      double size = 16,
      FontWeight weight = FontWeight.w400,
    ]) => TextStyle(
      fontFamily: a.textFace.family,
      fontFamilyFallback: a.textFace.fallback,
      fontSize: size,
      height: 1.6,
      fontWeight: weight,
      color: color,
    );
    return Semantics(
      button: true,
      child: GestureDetector(
        key: ValueKey('look-item-${item.id}'),
        behavior: HitTestBehavior.opaque,
        onTap: () => a.onItem?.call(item.id),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            SizedBox(
              height: high,
              width: double.infinity,
              child: AsliPhoto(
                item.imageUrl,
                inks,
                air: const EdgeInsets.fromLTRB(.09, .13, .09, .11),
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 14, 16, 0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    item.name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: text(inks.ink),
                  ),
                  const SizedBox(height: 2),
                  if (item.price != null)
                    Row(
                      children: [
                        Flexible(
                          child: Text(
                            item.price!,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: text(
                              off ? inks.sale : inks.ink,
                              16,
                              FontWeight.w600,
                            ),
                          ),
                        ),
                        if (off) ...[
                          const SizedBox(width: 10),
                          Flexible(
                            child: Text(
                              item.wasPrice!,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: text(inks.muted, 14).copyWith(
                                decoration: TextDecoration.lineThrough,
                                decorationColor: inks.muted,
                              ),
                            ),
                          ),
                        ],
                      ],
                    ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Where one is in the row: a line, and the piece of it that is seen.
class _At extends CustomPainter {
  _At(this.scroll, this.seen, this.inks, this.way) : super(repaint: scroll);

  final ScrollController scroll;
  final double seen;
  final AsliInks inks;
  final TextDirection way;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawRect(Offset.zero & size, Paint()..color = inks.line);
    var at = 0.0;
    if (scroll.hasClients &&
        scroll.position.hasContentDimensions &&
        scroll.position.maxScrollExtent > 0) {
      at = (scroll.offset / scroll.position.maxScrollExtent).clamp(0, 1);
    }
    final w = size.width * seen, x = at * (size.width - w);
    canvas.drawRect(
      Rect.fromLTWH(
        way == TextDirection.rtl ? size.width - w - x : x,
        0,
        w,
        size.height,
      ),
      Paint()..color = inks.ink,
    );
  }

  @override
  bool shouldRepaint(_At old) =>
      old.seen != seen || old.inks != inks || old.way != way;
}
