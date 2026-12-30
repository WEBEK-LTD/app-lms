import 'dart:math' as math;

import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../bayt/bayt_photo.dart';
import '../look_piece.dart';
import '../look_scene.dart';
import 'asli_pages.dart';
import 'asli_parts.dart';

/// 311 The home's first screen: wall, words and people are one surface. The
/// wall takes its colours from the photograph's upper edge, and the
/// photograph fades into it. Without a campaign the piece stands there, and
/// a round glass over it shows the cloth from close by.
class AsliHero extends StatefulWidget {
  const AsliHero(this.a, {super.key});

  final LookSceneArgs a;

  @override
  State<AsliHero> createState() => _AsliHeroState();
}

class _AsliHeroState extends State<AsliHero>
    with SingleTickerProviderStateMixin, LookPics<AsliHero> {
  late final _settle = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1500),
  );

  /// Where the glass is, as shares of the picture (null: where it began).
  Offset? _glass;

  /// The last picture that was there: it stays until the next has come.
  LookPic? _last;

  LookSceneArgs get a => widget.a;
  List<LookDye> get _dyes => a.piece?.dyes ?? const [];
  bool get _campaign => a.imageUrls.isNotEmpty;
  String? get _url => _campaign
      ? a.imageUrls.first
      : _dyes.isEmpty
      ? null
      : _dyes[a.dye.clamp(0, _dyes.length - 1)].imageUrl;

  void _ask() => want(_campaign ? [_url] : [for (final d in _dyes) d.imageUrl]);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _ask();
    if (MediaQuery.disableAnimationsOf(context)) _settle.value = 1;
  }

  @override
  void didUpdateWidget(AsliHero old) {
    super.didUpdateWidget(old);
    _ask();
  }

  @override
  void picCame() {
    super.picCame();
    if (pic(_url) != null && _settle.isDismissed) _settle.forward();
  }

  @override
  void dispose() {
    _settle.dispose();
    super.dispose();
  }

  // Walls without a photograph of their own.
  static const _wall = [
    Color(0xFFA89987),
    Color(0xFFAFA08F),
    Color(0xFFB1A392),
    Color(0xFFAC9C8A), //
    Color(0xFFA69683), Color(0xFFA2917F), Color(0xFF8F8272),
  ];

  @override
  Widget build(BuildContext context) {
    final inks = AsliInks.of(a);
    final now = pic(_url);
    if (now != null) _last = now;
    // One that went away with its product is not drawn again.
    final p =
        now ??
        (_last != null && _dyes.any((d) => identical(pic(d.imageUrl), _last))
            ? _last
            : null);
    final wall = [
      for (final c in p == null || p.cut ? _wall : p.top)
        Color.lerp(c, Colors.black, inks.night * 1.3)!,
    ];
    final lum =
        wall.fold(
          0.0,
          (s, c) => s + (.2126 * c.r + .7152 * c.g + .0722 * c.b) * 255,
        ) /
        7;
    final dark = lum < 118;
    final ink = dark ? Colors.white : const Color(0xFF0F172A);
    final onInk = dark ? const Color(0xFF0F172A) : Colors.white;
    final words = (a.title ?? '').trim();
    return LayoutBuilder(
      builder: (context, box) {
        final w = box.maxWidth, phone = w < 700;
        final fit = p != null && !p.cut && !phone
            ? w / p.ratio
            : w * (phone ? 1.25 : .72);
        final photo = math.min(fit, phone ? 620.0 : 640.0);
        final picture = _picture(p, inks, w, phone);
        final column = Column(
          mainAxisSize: a.height == null ? MainAxisSize.min : MainAxisSize.max,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            SizedBox(height: a.topInset + 36),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: asliGutter),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (words.isNotEmpty)
                    asliTitle(
                      words,
                      a,
                      size: (w * .113).clamp(40.0, phone ? 54.4 : 76.0),
                      color: ink,
                      lines: 3,
                      height: 1.22,
                    ),
                  if (words.isNotEmpty) const SizedBox(height: 26),
                  _buttons(ink, onInk, w),
                ],
              ),
            ),
            const SizedBox(height: 16),
            if (a.height == null)
              SizedBox(height: photo, child: picture)
            else
              Expanded(child: picture),
          ],
        );
        return SizedBox(
          height: a.height,
          child: DecoratedBox(
            decoration: BoxDecoration(gradient: LinearGradient(colors: wall)),
            child: column,
          ),
        );
      },
    );
  }

  /// One filled with ink, one drawn with a line.
  Widget _buttons(Color ink, Color onInk, double w) {
    final p = a.piece, own = (a.button ?? '').trim();
    final buys = a.onBuy != null;
    final say = own.isNotEmpty ? own : (buys ? a.buyLabel : '');
    final open = a.onOpen != null && p != null && (buys || say.isEmpty);
    Widget button(
      String label,
      VoidCallback? onTap, {
      required bool full,
      Key? key,
    }) => Material(
      color: full ? ink : Colors.transparent,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(2),
        side: full ? BorderSide.none : BorderSide(color: ink),
      ),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        key: key,
        onTap: onTap,
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 50),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Flexible(
                  child: Text(
                    label,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontFamily: a.textFace.family,
                      fontFamilyFallback: a.textFace.fallback,
                      fontSize: 15,
                      height: 1.5,
                      fontWeight: FontWeight.w600,
                      color: full ? onInk : ink,
                    ),
                  ),
                ),
                if (full) ...[
                  const SizedBox(width: 10),
                  Icon(
                    Symbols.arrow_forward_rounded,
                    size: 18,
                    weight: 300,
                    color: onInk,
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
    final all = [
      if (say.isNotEmpty)
        button(
          say,
          buys ? a.onBuy : a.onOpen,
          full: true,
          key: buys ? const ValueKey('look-buy') : null,
        ),
      if (open) button(p.name, a.onOpen, full: false),
    ];
    if (all.isEmpty) return const SizedBox.shrink();
    return ConstrainedBox(
      constraints: const BoxConstraints(maxWidth: 520),
      child: Row(
        children: [
          for (final (i, b) in all.indexed) ...[
            if (i > 0) const SizedBox(width: 12),
            Expanded(child: b),
          ],
        ],
      ),
    );
  }

  Widget _picture(LookPic? p, AsliInks inks, double w, bool phone) {
    final lens = !_campaign && p != null;
    return LayoutBuilder(
      builder: (context, box) {
        final size = box.biggest, glass = math.min(size.width * .42, 220.0);
        void move(Offset at) => setState(
          () => _glass = Offset(
            (at.dx / size.width).clamp(.12, .88),
            (at.dy / size.height).clamp(.16, .84),
          ),
        );
        final scene = RepaintBoundary(
          child: CustomPaint(
            size: size,
            painter: _Men(
              p,
              inks,
              _settle,
              lens
                  ? _glass ??
                        Offset(
                          .5 - math.min(size.width, 390) * .16 / size.width,
                          .64,
                        )
                  : null,
              glass / 2,
              a.page,
            ),
          ),
        );
        final dots = !_campaign && _dyes.length > 1;
        return Stack(
          children: [
            Positioned.fill(
              child: lens
                  ? GestureDetector(
                      key: const ValueKey('look-glass'),
                      behavior: HitTestBehavior.opaque,
                      dragStartBehavior: DragStartBehavior.down,
                      onTapUp: (d) => move(d.localPosition),
                      onHorizontalDragUpdate: (d) => move(d.localPosition),
                      child: scene,
                    )
                  : scene,
            ),
            if (dots)
              Positioned(
                left: 0,
                right: 0,
                bottom: 10,
                height: 44,
                child: Center(
                  child: FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Row(
                      children: [
                        for (final (i, d) in _dyes.indexed)
                          AsliDye(
                            dye: d,
                            on: i == a.dye,
                            inks: inks,
                            onTap: () => a.onDye?.call(i),
                          ),
                      ],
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

/// The photograph coming out of the wall, and the glass before it.
class _Men extends CustomPainter {
  _Men(this.pic, this.inks, this.settle, this.glass, this.radius, this.page)
    : super(repaint: settle);

  final LookPic? pic;
  final AsliInks inks;
  final AnimationController settle;
  final Offset? glass;
  final double radius;
  final Color page;

  void _photo(Canvas canvas, Rect r, LookPic p) {
    final paint = Paint()..filterQuality = FilterQuality.medium;
    if (inks.night > 0) {
      paint.colorFilter = ColorFilter.mode(
        Colors.black.withValues(alpha: inks.night * .6),
        BlendMode.srcATop,
      );
    }
    if (!p.cut) return asliCover(canvas, p, r, Alignment.bottomCenter, paint);
    if (glass == null) {
      // Free people stand on the lower edge, as wide as the page.
      return canvas.drawImageRect(
        p.image,
        p.all,
        p.place(r, at: Alignment.bottomCenter),
        paint,
      );
    }
    final room = Rect.fromLTRB(
      r.width * .10,
      r.height * .02,
      r.width * .90,
      r.height - 70,
    );
    canvas.drawImageRect(p.image, p.all, p.place(room), paint);
  }

  @override
  void paint(Canvas canvas, Size size) {
    final p = pic;
    if (p == null) return;
    final t = Curves.easeOutCubic.transform(settle.value),
        r = Offset.zero & size;
    canvas
      ..save()
      ..clipRect(r)
      ..saveLayer(
        r,
        Paint()
          ..color = Color.fromRGBO(
            0,
            0,
            0,
            Curves.easeOut.transform((settle.value * 2).clamp(0, 1)),
          ),
      );
    // It settles: a little nearer at first.
    final near = 1 + .035 * (1 - t);
    canvas
      ..save()
      ..translate(size.width / 2, size.height)
      ..scale(near)
      ..translate(-size.width / 2, -size.height);
    _photo(canvas, r, p);
    canvas.restore();
    if (!p.cut) {
      canvas.drawRect(
        Rect.fromLTWH(0, 0, size.width, size.height * .11 + 1),
        Paint()
          ..blendMode = BlendMode.dstIn
          ..shader = const LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [Color(0x00000000), Color(0xFF000000)],
          ).createShader(Rect.fromLTWH(0, 0, size.width, size.height * .11)),
      );
    }
    canvas
      ..restore()
      ..restore();
    if (glass case final at? when settle.value > .3) {
      final show = Curves.easeOutCubic.transform(
        ((settle.value - .3) / .7).clamp(0, 1),
      );
      final c = Offset(
        at.dx * size.width,
        at.dy * size.height + 30 * (1 - show),
      );
      final box = Rect.fromCircle(center: c, radius: radius);
      canvas
        ..save()
        ..clipPath(Path()..addOval(box))
        ..drawRect(box, Paint()..shader = inks.wall.createShader(box))
        ..translate(c.dx, c.dy)
        ..scale(2.3)
        ..translate(-c.dx, -c.dy);
      _photo(canvas, r, p);
      canvas
        ..restore()
        ..drawCircle(
          c,
          radius + 3,
          Paint()
            ..style = PaintingStyle.stroke
            ..strokeWidth = 6
            ..color = const Color(0xFFF7F5F0),
        );
    }
  }

  @override
  bool shouldRepaint(_Men old) =>
      old.pic != pic ||
      old.glass != glass ||
      old.inks != inks ||
      old.radius != radius;
}
