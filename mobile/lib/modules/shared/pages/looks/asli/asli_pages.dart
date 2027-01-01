import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../bayt/bayt_photo.dart';
import '../look_piece.dart';
import '../look_scene.dart';
import 'asli_lists.dart';
import 'asli_parts.dart';

/// 311 The shop's top: its name, the round pictures to choose by, and the
/// line of ink the pieces begin under. Without categories the piece's
/// colours are the rounds.
class AsliHead extends StatelessWidget {
  const AsliHead(this.a, {super.key});

  final LookSceneArgs a;

  @override
  Widget build(BuildContext context) {
    final inks = AsliInks.of(a), words = (a.title ?? '').trim();
    final dyes = a.piece?.dyes ?? const <LookDye>[];
    return Container(
      height: a.height,
      decoration: BoxDecoration(
        color: a.page,
        border: Border(bottom: BorderSide(color: inks.ink)),
      ),
      padding: EdgeInsets.only(top: a.topInset + 28, bottom: 18),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (words.isNotEmpty)
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: asliGutter),
              child: asliTitle(words, a, size: 36.8, color: inks.ink, lines: 2),
            ),
          if (a.items.isNotEmpty || dyes.length > 1) const SizedBox(height: 18),
          if (a.items.isNotEmpty)
            AsliRounds(a, size: 76)
          else if (dyes.length > 1)
            SizedBox(
              height: 60,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: asliGutter),
                itemCount: dyes.length,
                separatorBuilder: (_, _) => const SizedBox(width: 6),
                itemBuilder: (_, i) => AsliDye(
                  dye: dyes[i],
                  on: i == a.dye,
                  inks: inks,
                  onTap: () => a.onDye?.call(i),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// A colour to pick: a round of its dye, a ring of ink when it is chosen.
class AsliDye extends StatelessWidget {
  const AsliDye({
    super.key,
    required this.dye,
    required this.on,
    required this.inks,
    required this.onTap,
    this.size = 28,
  });

  final LookDye dye;
  final bool on;
  final AsliInks inks;
  final VoidCallback onTap;
  final double size;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    selected: on,
    label: dye.name,
    child: GestureDetector(
      key: ValueKey('look-dye-${dye.key}'),
      behavior: HitTestBehavior.opaque,
      onTap: () {
        unawaited(HapticFeedback.selectionClick());
        onTap();
      },
      child: SizedBox.square(
        dimension: 44,
        child: Center(
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 200),
            width: size + 9,
            height: size + 9,
            padding: const EdgeInsets.all(3),
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              border: Border.all(
                color: inks.ink.withValues(alpha: on ? 1 : 0),
                width: 1.5,
              ),
            ),
            child: DecoratedBox(
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: dye.color.withValues(alpha: dye.inStock ? 1 : .45),
                border: Border.all(color: inks.ink.withValues(alpha: .16)),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

/// 311 The bag's page: its name, and the studio with nobody in it.
class AsliStudio extends StatelessWidget {
  const AsliStudio(this.a, {super.key});

  final LookSceneArgs a;

  @override
  Widget build(BuildContext context) {
    final inks = AsliInks.of(a), words = (a.title ?? '').trim();
    final band = SizedBox(
      height: 148,
      width: double.infinity,
      child: RepaintBoundary(child: CustomPaint(painter: _Studio(inks))),
    );
    return Container(
      height: a.height,
      color: a.page,
      padding: EdgeInsets.only(top: a.topInset + 16),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (words.isNotEmpty)
            Padding(
              padding: const EdgeInsets.fromLTRB(asliGutter, 0, asliGutter, 16),
              child: asliTitle(
                words,
                a,
                size: 36.8,
                color: inks.ink,
                height: 1.3,
              ),
            ),
          if (a.height == null) band else Expanded(child: band),
        ],
      ),
    );
  }
}

/// The empty studio: one light from the upper left, the wall's own unevenness.
class _Studio extends CustomPainter {
  const _Studio(this.inks);

  final AsliInks inks;

  @override
  void paint(Canvas canvas, Size size) {
    final r = Offset.zero & size, w = size.width, h = size.height;
    canvas
      ..clipRect(r)
      ..drawRect(r, Paint()..shader = inks.wall.createShader(r));
    final light = Colors.white.withValues(alpha: .16 * (1 - inks.night));
    final shade = const Color(0xFF3A2C1E).withValues(alpha: .14);
    for (final (x, y, wide, high, c) in [
      (.22, .30, .9, 1.5, light),
      (.66, .16, .5, .8, light),
      (.92, .7, .7, 1.5, shade),
      (.45, 1.06, 1.3, .55, light),
      (.06, .86, .5, .7, shade),
    ]) {
      canvas
        ..save()
        ..translate(w * x, h * y)
        ..scale(w * wide, h * high)
        ..drawCircle(
          Offset.zero,
          .5,
          Paint()
            ..shader = RadialGradient(colors: [c, c.withValues(alpha: 0)])
                .createShader(Rect.fromCircle(center: Offset.zero, radius: .5)),
        )
        ..restore();
    }
  }

  @override
  bool shouldRepaint(_Studio old) => old.inks != inks;
}

/// 311 The product's stage: its photos fill the page from edge to edge, one
/// for each colour, and pass sideways; the colours are round pictures of it.
class AsliStage extends StatefulWidget {
  const AsliStage(this.a, {super.key});

  final LookSceneArgs a;

  @override
  State<AsliStage> createState() => _AsliStageState();
}

class _AsliStageState extends State<AsliStage> with LookPics<AsliStage> {
  late final _pages = PageController(initialPage: _in(widget.a.dye));
  late int _shown = _in(widget.a.dye);

  /// On its way to a colour picked under the picture.
  int? _going;

  List<LookDye> get _dyes => widget.a.piece?.dyes ?? const [];
  int _in(int i) => _dyes.isEmpty ? 0 : i.clamp(0, _dyes.length - 1);

  void _ask() => want([for (final d in _dyes) d.imageUrl]);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _ask();
  }

  @override
  void didUpdateWidget(AsliStage old) {
    super.didUpdateWidget(old);
    _ask();
    final now = _in(widget.a.dye);
    if (now == _shown || !_pages.hasClients) return;
    _shown = now;
    _going = now;
    if (MediaQuery.disableAnimationsOf(context) ||
        (_pages.page! - now).abs() > 1.5) {
      _pages.jumpToPage(now);
      _going = null;
      return;
    }
    unawaited(
      _pages
          .animateToPage(
            now,
            duration: const Duration(milliseconds: 450),
            curve: const Cubic(.22, 1, .36, 1),
          )
          .then((_) => _going = null),
    );
  }

  @override
  void dispose() {
    _pages.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.a, p = a.piece, inks = AsliInks.of(a), n = _dyes.length;
    if (p == null) return const SizedBox.shrink();
    return LayoutBuilder(
      builder: (context, box) {
        final w = box.maxWidth;
        final high = math.min(w * 1.25, w < 700 ? 620.0 : 640.0);
        return ColoredBox(
          color: a.page,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              SizedBox(height: a.topInset - 4 > 0 ? a.topInset - 4 : 0),
              SizedBox(
                height: a.height == null
                    ? high
                    : math.max(180, a.height! - a.topInset - (n > 1 ? 150 : 0)),
                child: Stack(
                  children: [
                    Positioned.fill(
                      child: Semantics(
                        image: true,
                        label: p.name,
                        child: PageView.builder(
                          controller: _pages,
                          itemCount: math.max(1, n),
                          onPageChanged: (i) {
                            if (_going != null || i == _shown) return;
                            _shown = i;
                            a.onDye?.call(i);
                          },
                          itemBuilder: (_, i) => AsliPhoto(
                            n == 0 ? null : _dyes[i].imageUrl,
                            inks,
                            pic: n == 0 ? null : pic(_dyes[i].imageUrl),
                            instead: n == 0 ? null : _dyes[i].color,
                          ),
                        ),
                      ),
                    ),
                    if (n > 1)
                      Positioned(
                        left: 0,
                        right: 0,
                        bottom: 0,
                        height: 2,
                        child: CustomPaint(
                          painter: _Seen(
                            _pages,
                            _shown,
                            n,
                            inks,
                            Directionality.of(context),
                          ),
                        ),
                      ),
                  ],
                ),
              ),
              if (n > 1) ...[
                Padding(
                  padding: const EdgeInsets.fromLTRB(
                    asliGutter,
                    20,
                    asliGutter,
                    14,
                  ),
                  child: Text(
                    _dyes[_in(a.dye)].name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontFamily: a.textFace.family,
                      fontFamilyFallback: a.textFace.fallback,
                      fontSize: 15,
                      height: 1.5,
                      fontWeight: FontWeight.w500,
                      color: inks.ink,
                    ),
                  ),
                ),
                _picks(a, inks, w),
                const SizedBox(height: 14),
              ],
            ],
          ),
        );
      },
    );
  }

  /// Four round pictures in a row on a phone, all of them in one if wider.
  Widget _picks(LookSceneArgs a, AsliInks inks, double w) {
    final n = _dyes.length, per = w < 600 ? 4 : 8;
    final room = w - asliGutter * 2;
    final size = math.min(72.0, (room - 14 * (per - 1)) / per);
    final gap = n < per ? 18.0 : (room - size * per) / (per - 1);
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: asliGutter),
      child: Wrap(
        spacing: gap - .01,
        runSpacing: 14,
        children: [
          for (final (i, d) in _dyes.indexed)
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
                child: AsliRound(
                  url: d.imageUrl,
                  inks: inks,
                  size: size,
                  page: a.page,
                  gap: 2,
                  wide: 1.5,
                  ring: i == _in(a.dye) ? inks.ink : null,
                  instead: d.color,
                  out: !d.inStock,
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// The edge of the picture: how many there are, and which one is seen.
class _Seen extends CustomPainter {
  _Seen(this.pages, this.first, this.n, this.inks, this.way)
    : super(repaint: pages);

  final PageController pages;
  final int first;
  final int n;
  final AsliInks inks;
  final TextDirection way;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawRect(
      Offset.zero & size,
      Paint()..color = Colors.white.withValues(alpha: .45),
    );
    final at = pages.hasClients && pages.position.hasContentDimensions
        ? pages.page!
        : first.toDouble();
    final w = size.width / n, x = at.clamp(0, n - 1) * w;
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
  bool shouldRepaint(_Seen old) =>
      old.n != n || old.inks != inks || old.way != way || old.first != first;
}
