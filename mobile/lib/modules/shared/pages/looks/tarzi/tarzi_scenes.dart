import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../look_face.dart';
import '../look_piece.dart';
import '../look_scene.dart';
import 'cut_photo.dart';
import 'tarzi_art.dart';
import 'tarzi_table.dart';

/// 311 The scenes of the look Tarzi (ترزي): the shop is a tailor's cutting
/// table, with his square along its edges.
final Map<String, LookSceneBuilder> tarziScenes = {
  'hero': (a) => a.piece == null || a.piece!.dyes.isEmpty
      ? const SizedBox.shrink()
      : TarziTable(a),
  'shop': _Shop.new,
  'cart': _Folded.new,
  'product': (a) => a.piece == null || a.piece!.dyes.isEmpty
      ? const SizedBox.shrink()
      : _Measured(a),
  'products': _Sheets.new,
  'categories': _Envelopes.new,
};

/// Draws the page's word in ink from the starting edge, its top at [top];
/// returns where it ends.
double _ink(
  Canvas canvas,
  Size size,
  LookSceneArgs a,
  Cloth cloth, {
  required bool rtl,
  required double room,
}) {
  final title = (a.title ?? '').trim();
  if (title.isEmpty) return a.topInset;
  final w = size.width - Cloth.rule - 34;
  final p = tarziWord(
    title,
    a.face,
    width: math.min(w, 620),
    size: 104,
    color: cloth.ink,
  );
  final k = math.min(1.0, room / p.height);
  final x = Cloth.rule + 16;
  canvas
    ..save()
    ..translate(rtl ? size.width - x - p.width * k : x, a.topInset + 4)
    ..scale(k);
  p.paint(canvas, Offset.zero);
  canvas.restore();
  return a.topInset + 4 + p.height * k;
}

/// The shop's top: its word in ink on the paper, over a ruled line.
class _Shop extends StatelessWidget {
  const _Shop(this.a);

  final LookSceneArgs a;

  @override
  Widget build(BuildContext context) {
    final rtl = Directionality.of(context) == TextDirection.rtl;
    final title = (a.title ?? '').trim();
    final high = a.height ?? a.topInset + 186;
    final still = MediaQuery.disableAnimationsOf(context);
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: still ? 1 : 0, end: 1),
      duration: Duration(milliseconds: still ? 0 : 900),
      curve: const Cubic(.6, 0, .2, 1),
      builder: (context, t, _) => TableTop(
        a,
        height: high,
        paint: (canvas, size, cloth) {
          _ink(canvas, size, a, cloth, rtl: rtl, room: high - a.topInset - 44);
          // A tape is laid under it, blue, up to where the page ends.
          final y = size.height - 27, w = size.width - Cloth.rule;
          final long = w * t;
          final r = rtl
              ? Rect.fromLTWH(w - long, y, long, 27)
              : Rect.fromLTWH(Cloth.rule, y, long, 27);
          canvas
            ..save()
            ..clipRect(r)
            ..drawRect(r, Paint()..color = cloth.white);
          final hair = Paint()
            ..strokeWidth = 1
            ..color = cloth.ink;
          for (var i = 0; i * 8 < w; i++) {
            final x = rtl ? w - i * 8 - .5 : Cloth.rule + i * 8 + .5;
            final h = i % 10 == 0 ? 17.0 : (i % 5 == 0 ? 11.0 : 6.0);
            canvas.drawLine(Offset(x, y), Offset(x, y + h), hair);
          }
          canvas.restore();
          canvas
            ..drawLine(Offset(0, y), Offset(size.width, y), hair)
            ..drawLine(
              Offset(0, size.height - .5),
              Offset(size.width, size.height - .5),
              hair,
            );
          if (t < 1) {
            final x = rtl ? r.left : r.right;
            canvas.drawRect(
              Rect.fromLTWH(x - 1, y, 2, 27),
              Paint()..color = Cloth.red,
            );
          }
        },
        child: title.isEmpty ? null : Semantics(header: true, label: title),
      ),
    );
  }
}

/// The bag's top: its word, and the place where a folded shirt is laid,
/// marked in running stitch.
class _Folded extends StatelessWidget {
  const _Folded(this.a);

  final LookSceneArgs a;

  @override
  Widget build(BuildContext context) {
    final rtl = Directionality.of(context) == TextDirection.rtl;
    final title = (a.title ?? '').trim();
    final high = a.height ?? a.topInset + 244;
    final still = MediaQuery.disableAnimationsOf(context);
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: still ? 1 : 0, end: 1),
      duration: Duration(milliseconds: still ? 0 : 1100),
      curve: const Cubic(.6, 0, .2, 1),
      builder: (context, t, _) => TableTop(
        a,
        height: high,
        paint: (canvas, size, cloth) {
          _ink(canvas, size, a, cloth, rtl: rtl, room: high - a.topInset - 116);
          final w = math.min(size.width - Cloth.rule - 54, 420.0);
          final left =
              (size.width - Cloth.rule - w) / 2 + (rtl ? 0 : Cloth.rule);
          final top = size.height - 104;
          final shirt = Path()
            ..moveTo(left, top + 60)
            ..quadraticBezierTo(left, top + 76, left + 14, top + 76)
            ..lineTo(left + w - 14, top + 76)
            ..quadraticBezierTo(left + w, top + 76, left + w, top + 60)
            ..lineTo(left + w - 8, top + 12)
            ..quadraticBezierTo(left + w - 10, top, left + w - 24, top)
            ..lineTo(left + 24, top)
            ..quadraticBezierTo(left + 10, top, left + 8, top + 12)
            ..close();
          final folds = Path()
            ..moveTo(left + w * .33, top)
            ..quadraticBezierTo(left + w * .5, top + 14, left + w * .67, top)
            ..moveTo(left, top + 55)
            ..quadraticBezierTo(left + w * .5, top + 49, left + w, top + 55);
          final pen = Paint()
            ..style = PaintingStyle.stroke
            ..strokeWidth = 1.5
            ..color = cloth.ink;
          canvas
            ..drawPath(stitched(shirt, on: 7, off: 5, share: t), pen)
            ..drawPath(stitched(folds, on: 7, off: 5, share: t), pen)
            ..drawLine(
              Offset(0, size.height - .5),
              Offset(size.width, size.height - .5),
              pen..strokeWidth = 1,
            );
        },
        child: title.isEmpty ? null : Semantics(header: true, label: title),
      ),
    );
  }
}

/// Loads a scene's photos and draws again when one is read.
mixin _Photos<T extends StatefulWidget> on State<T> {
  int get photoWidth => 900;
  Iterable<String?> get urls;
  late final photos = CutPhotos(() {
    if (mounted) setState(() {});
  }, width: photoWidth);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    photos.want(urls, createLocalImageConfiguration(context));
  }

  @override
  void didUpdateWidget(T old) {
    super.didUpdateWidget(old);
    photos.want(urls, createLocalImageConfiguration(context));
  }

  @override
  void dispose() {
    photos.dispose();
    super.dispose();
  }
}

/// The product's stage: the garment on the paper with the lines a cutter
/// measures along, blue. They carry no figures (the shop gives none), only
/// the size that is chosen. Its colours are samples of cloth below it.
class _Measured extends StatefulWidget {
  const _Measured(this.a);

  final LookSceneArgs a;

  @override
  State<_Measured> createState() => _MeasuredState();
}

class _MeasuredState extends State<_Measured>
    with _Photos, SingleTickerProviderStateMixin {
  late final _draw = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 760),
  );
  CutPhoto? _shown;

  @override
  Iterable<String?> get urls => [
    for (final d in widget.a.piece!.dyes) d.imageUrl,
  ];

  @override
  void dispose() {
    _draw.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.a, p = a.piece!, cloth = Cloth.of(a);
    final d = p.dyes[a.dye.clamp(0, p.dyes.length - 1).toInt()];
    final photo = photos.of(d.imageUrl, d.color);
    if (photo != null && photo != _shown) {
      _shown = photo;
      if (MediaQuery.disableAnimationsOf(context)) {
        _draw.value = 1;
      } else {
        unawaited(_draw.forward(from: 0));
      }
    }
    final samples = p.dyes.length > 1;
    final width = math.min(MediaQuery.sizeOf(context).width, 620.0);
    final high = a.height ?? a.topInset + width * .955 + (samples ? 96 : 0);
    final size = p.sizes.where((s) => s.key == a.size).firstOrNull;
    final rtl = Directionality.of(context) == TextDirection.rtl;
    return Stack(
      children: [
        TableTop(a, height: high),
        Positioned.fill(
          top: a.topInset,
          bottom: samples ? 96 : 0,
          child: Padding(
            padding: const EdgeInsetsDirectional.only(start: Cloth.rule),
            child: Semantics(
              image: true,
              label: d.name,
              child: RepaintBoundary(
                child: CustomPaint(
                  painter: _Guides(
                    _draw,
                    photo: _shown,
                    cloth: cloth,
                    size: size?.name,
                    face: a.textFace,
                    rtl: rtl,
                  ),
                ),
              ),
            ),
          ),
        ),
        if (samples)
          PositionedDirectional(
            start: Cloth.rule,
            end: 0,
            bottom: 0,
            height: 96,
            child: DecoratedBox(
              decoration: BoxDecoration(
                color: cloth.white,
                border: Border.symmetric(
                  horizontal: BorderSide(color: cloth.ink),
                ),
              ),
              child: Padding(
                padding: const EdgeInsets.fromLTRB(14, 8, 14, 10),
                child: _Samples(a, cloth: cloth),
              ),
            ),
          ),
      ],
    );
  }
}

class _Guides extends CustomPainter {
  _Guides(
    this.draw, {
    required this.photo,
    required this.cloth,
    required this.size,
    required this.face,
    required this.rtl,
  }) : super(repaint: draw);

  final Animation<double> draw;
  final CutPhoto? photo;
  final Cloth cloth;
  final String? size;
  final LookFace face;
  final bool rtl;

  @override
  void paint(Canvas canvas, Size area) {
    final photo = this.photo;
    if (photo == null) return;
    final box = photo.cut ? photo.box : Rect.fromLTWH(0, 0, 1, photo.ratio);
    final wide = math.min(area.width, 606.0);
    final u = math.min(wide * .72 / box.width, (area.height - 76) / box.height);
    final top = (area.height - box.height * u) / 2 + 2;
    // A little away from the starting edge, where the length is marked.
    final cx = area.width / 2 + (rtl ? -1 : 1) * 8.0;
    final place = Rect.fromLTWH(
      cx - box.center.dx * u,
      top - box.top * u,
      u,
      u * photo.ratio,
    );
    if (!photo.cut) {
      canvas.drawRect(place.inflate(8), Paint()..color = cloth.white);
    }
    final t = draw.value;
    final blue = Paint()
      ..strokeWidth = 1
      ..color = cloth.blue.withValues(alpha: .8);
    final foot = top + box.height * u, chest = top + box.height * u * .575;
    void guide(double y, double from) {
      final long = area.width * ((t - from) / .5).clamp(0.0, 1.0);
      for (var x = 0.0; x < long; x += 32) {
        double at(double v) => rtl ? area.width - v : v;
        canvas
          ..drawLine(
            Offset(at(x), y),
            Offset(at(math.min(long, x + 18)), y),
            blue,
          )
          ..drawLine(Offset(at(x + 24), y), Offset(at(x + 26), y), blue);
      }
    }

    guide(top, 0);
    guide(chest, .15);
    guide(foot, .3);
    photo.paint(canvas, place, by: const Offset(9, 14), shadow: .3);
    final pen = Paint()
      ..strokeWidth = 1.6
      ..color = cloth.blue;
    final g = Curves.easeOut.transform(((t - .4) / .6).clamp(0.0, 1.0));
    if (g <= 0) return;
    // Across the body, and down the whole of it.
    final (l, r) = photo.cut ? photo.sides(.575) : (0.0, 1.0);
    final x0 = place.left + l * u, x1 = place.left + r * u;
    final mid = (x0 + x1) / 2, half = (x1 - x0) / 2 * g;
    // On dark cloth the line is lighter, to be seen.
    final on = Paint()
      ..strokeWidth = 1.6
      ..color = cloth.dark ? cloth.blue : const Color(0xFF3F66EA);
    canvas
      ..drawLine(Offset(mid - half, chest), Offset(mid + half, chest), on)
      ..drawLine(
        Offset(mid - half, chest - 6),
        Offset(mid - half, chest + 6),
        on,
      )
      ..drawLine(
        Offset(mid + half, chest - 6),
        Offset(mid + half, chest + 6),
        on,
      );
    final side = rtl ? area.width - 11 : 11.0;
    final m = (top + foot) / 2, h = (foot - top) / 2 * g;
    canvas
      ..drawLine(Offset(side, m - h), Offset(side, m + h), pen)
      ..drawLine(Offset(side - 6, m - h), Offset(side + 6, m - h), pen)
      ..drawLine(Offset(side - 6, m + h), Offset(side + 6, m + h), pen);
    final name = size;
    if (name == null || g < 1) return;
    final p = TextPainter(
      text: TextSpan(
        text: name,
        style: TextStyle(
          fontFamily: face.family,
          fontFamilyFallback: face.fallback,
          fontSize: 15,
          height: 1.3,
          fontWeight: FontWeight.w700,
          color: cloth.blue,
        ),
      ),
      textDirection: TextDirection.ltr,
      maxLines: 1,
      ellipsis: '…',
    )..layout(maxWidth: math.max(20, (x1 - x0) * .7));
    final tag = Rect.fromCenter(
      center: Offset(mid, chest),
      width: p.width + 22,
      height: p.height + 3,
    );
    canvas
      ..drawRect(tag, Paint()..color = cloth.white)
      ..drawRect(tag, pen..style = PaintingStyle.stroke);
    p.paint(canvas, tag.center - Offset(p.width / 2, p.height / 2));
  }

  @override
  bool shouldRepaint(_Guides old) =>
      old.photo != photo ||
      old.size != size ||
      old.face != face ||
      old.rtl != rtl ||
      old.cloth.dark != cloth.dark;
}

/// Samples of the cloth side by side, pinked at the foot; the one chosen
/// stands higher, with a running stitch.
class _Samples extends StatelessWidget {
  const _Samples(this.a, {required this.cloth});

  final LookSceneArgs a;
  final Cloth cloth;

  @override
  Widget build(BuildContext context) {
    final dyes = a.piece!.dyes;
    return LayoutBuilder(
      builder: (context, box) {
        final w = math.max(38.0, math.min(92.0, box.maxWidth / dyes.length));
        return ListView.builder(
          scrollDirection: Axis.horizontal,
          itemCount: dyes.length,
          itemExtent: w,
          itemBuilder: (context, i) {
            final d = dyes[i], on = i == a.dye;
            return Semantics(
              button: true,
              selected: on,
              label: d.name,
              child: GestureDetector(
                key: ValueKey('look-dye-${d.key}'),
                behavior: HitTestBehavior.opaque,
                onTap: () {
                  unawaited(HapticFeedback.selectionClick());
                  a.onDye?.call(i);
                },
                child: TweenAnimationBuilder<double>(
                  tween: Tween(end: on ? 1 : 0),
                  duration: const Duration(milliseconds: 260),
                  curve: const Cubic(.2, .8, .2, 1),
                  builder: (context, t, _) =>
                      CustomPaint(size: Size.infinite, painter: _Sample(d, t)),
                ),
              ),
            );
          },
        );
      },
    );
  }
}

class _Sample extends CustomPainter {
  const _Sample(this.dye, this.up);

  final LookDye dye;
  final double up;

  @override
  void paint(Canvas canvas, Size size) {
    final r = Rect.fromLTRB(
      0,
      14 * (1 - up),
      size.width,
      size.height - 8 * (1 - up),
    );
    final path = Path()
      ..moveTo(r.left, r.top)
      ..lineTo(r.right, r.top)
      ..lineTo(r.right, r.bottom - 5);
    final teeth = math.max(3, (size.width / 8).round());
    final step = r.width / teeth;
    for (var i = 0; i < teeth; i++) {
      final x = r.right - i * step;
      path
        ..lineTo(x - step / 2, r.bottom)
        ..lineTo(x - step, r.bottom - 5);
    }
    path.close();
    canvas
      ..save()
      ..clipPath(path)
      ..drawRect(r, Paint()..color = dye.color);
    final light = Paint()
      ..strokeWidth = 1
      ..color = const Color(0x1AFFFFFF);
    final dark = Paint()
      ..strokeWidth = 1
      ..color = const Color(0x29000000);
    for (var x = .5; x < size.width; x += 6) {
      canvas
        ..drawLine(Offset(x, 0), Offset(x, size.height), light)
        ..drawLine(Offset(x + 5, 0), Offset(x + 5, size.height), dark);
    }
    canvas.drawRect(
      r,
      Paint()
        ..shader = const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0x1AFFFFFF), Color(0x00FFFFFF), Color(0x24000000)],
          stops: [0, .3, 1],
        ).createShader(r),
    );
    final pale = dye.color.computeLuminance() > .4;
    final chalk = Paint()
      ..strokeWidth = 2
      ..color = (pale ? Cloth.black : const Color(0xFFFFFFFF)).withValues(
        alpha: .7 * up,
      );
    for (var x = 6.0; x < size.width - 8; x += 8) {
      canvas.drawLine(Offset(x, r.top + 9), Offset(x + 5, r.top + 9), chalk);
    }
    if (!dye.inStock) {
      canvas.drawLine(
        r.bottomLeft,
        r.topRight,
        Paint()
          ..strokeWidth = 2
          ..color = const Color(0xFFFFFFFF),
      );
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(_Sample old) => old.up != up || old.dye != dye;
}

/// The products on ruled white sheets: two in a row, the first across the
/// whole table when they are odd, a blue line across each garment.
class _Sheets extends StatefulWidget {
  const _Sheets(this.a);

  final LookSceneArgs a;

  @override
  State<_Sheets> createState() => _SheetsState();
}

class _SheetsState extends State<_Sheets> with _Photos {
  @override
  int get photoWidth => 560;

  @override
  Iterable<String?> get urls => [for (final i in widget.a.items) i.imageUrl];

  @override
  Widget build(BuildContext context) {
    final a = widget.a, items = a.items, cloth = Cloth.of(a);
    if (items.isEmpty) return const SizedBox.shrink();
    return Edged(
      a,
      child: LayoutBuilder(
        builder: (context, box) {
          final n = box.maxWidth > 640 ? 3 : 2;
          final wide = items.length == 1 || (n == 2 && items.length.isOdd);
          final rest = wide ? 1 : 0;
          Widget sheet(int i, double w, double high) => SizedBox(
            width: w,
            child: _Sheet(
              a,
              items[i],
              cloth: cloth,
              high: high,
              photo: photos.of(items[i].imageUrl, cloth.white),
            ),
          );
          final w = box.maxWidth / n;
          return DecoratedBox(
            decoration: BoxDecoration(
              color: cloth.white,
              border: Border(top: BorderSide(color: cloth.ink)),
            ),
            child: Column(
              children: [
                if (wide)
                  sheet(0, box.maxWidth, math.min(box.maxWidth * .92, 460)),
                for (var i = rest; i < items.length; i += n)
                  IntrinsicHeight(
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        for (var k = i; k < math.min(items.length, i + n); k++)
                          sheet(k, w, w * 1.12),
                      ],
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

class _Sheet extends StatelessWidget {
  const _Sheet(
    this.a,
    this.item, {
    required this.cloth,
    required this.high,
    required this.photo,
  });

  final LookSceneArgs a;
  final LookItem item;
  final Cloth cloth;
  final double high;
  final CutPhoto? photo;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    child: GestureDetector(
      key: ValueKey('look-item-${item.id}'),
      behavior: HitTestBehavior.opaque,
      onTap: () => a.onItem?.call(item.id),
      child: DecoratedBox(
        decoration: BoxDecoration(
          border: BorderDirectional(
            bottom: BorderSide(color: cloth.ink),
            end: BorderSide(color: cloth.ink),
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            SizedBox(
              height: high,
              child: photo == null
                  ? null
                  : CustomPaint(painter: _Laid(photo!, cloth)),
            ),
            Container(height: 1, color: cloth.line),
            Padding(
              padding: const EdgeInsets.fromLTRB(14, 11, 14, 14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    item.name,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontFamily: a.textFace.family,
                      fontFamilyFallback: a.textFace.fallback,
                      fontSize: 15.5,
                      height: 1.4,
                      fontWeight: FontWeight.w700,
                      color: cloth.ink,
                      decoration: TextDecoration.underline,
                      decorationColor: cloth.ink,
                    ),
                  ),
                  if (item.price case final price?)
                    Padding(
                      padding: const EdgeInsets.only(top: 3),
                      child: Text(
                        price,
                        style: TextStyle(
                          fontFamily: a.textFace.family,
                          fontFamilyFallback: a.textFace.fallback,
                          fontSize: 14.5,
                          height: 1.5,
                          fontWeight: FontWeight.w700,
                          color: item.wasPrice == null ? cloth.ink : cloth.sale,
                        ),
                      ),
                    ),
                  if (item.wasPrice case final was?)
                    Text(
                      was,
                      style: TextStyle(
                        fontFamily: a.textFace.family,
                        fontFamilyFallback: a.textFace.fallback,
                        fontSize: 13,
                        height: 1.5,
                        color: cloth.muted,
                        decoration: TextDecoration.lineThrough,
                        decorationColor: cloth.muted,
                      ),
                    ),
                ],
              ),
            ),
          ],
        ),
      ),
    ),
  );
}

class _Laid extends CustomPainter {
  const _Laid(this.photo, this.cloth);

  final CutPhoto photo;
  final Cloth cloth;

  @override
  void paint(Canvas canvas, Size size) {
    if (!photo.cut) {
      // An ordinary photo fills its sheet.
      final src = photo.src;
      final k = math.max(size.width / src.width, size.height / src.height);
      canvas.drawImageRect(
        photo.image,
        Alignment.topCenter.inscribe(size / k, src),
        Offset.zero & size,
        Paint()..filterQuality = FilterQuality.medium,
      );
      return;
    }
    final box = photo.box;
    final u = math.min(
      size.width * .80 / box.width,
      (size.height - 40) / box.height,
    );
    final place = Rect.fromLTWH(
      size.width / 2 - box.center.dx * u,
      size.height / 2 - box.center.dy * u,
      u,
      u * photo.ratio,
    );
    photo.paint(canvas, place, by: Offset(u * .03, u * .045), shadow: .24);
    final (l, r) = photo.sides(.55);
    final y = place.top + (box.top + box.height * .55) * u;
    final x0 = place.left + l * u, x1 = place.left + r * u;
    final p = Paint()
      ..strokeWidth = 1.2
      ..color = Cloth.tape;
    canvas
      ..drawLine(Offset(x0, y), Offset(x1, y), p)
      ..drawLine(Offset(x0, y - 5), Offset(x0, y + 5), p)
      ..drawLine(Offset(x1, y - 5), Offset(x1, y + 5), p);
  }

  @override
  bool shouldRepaint(_Laid old) =>
      old.photo != photo || old.cloth.dark != cloth.dark;
}

/// The categories as a cabinet of pattern envelopes, one behind the other,
/// each with its own garment standing half out of a slit.
class _Envelopes extends StatefulWidget {
  const _Envelopes(this.a);

  final LookSceneArgs a;

  @override
  State<_Envelopes> createState() => _EnvelopesState();
}

class _EnvelopesState extends State<_Envelopes> with _Photos {
  int? _down;

  @override
  int get photoWidth => 480;

  @override
  Iterable<String?> get urls => [for (final i in widget.a.items) i.imageUrl];

  @override
  Widget build(BuildContext context) {
    final a = widget.a, items = a.items, cloth = Cloth.of(a);
    if (items.isEmpty) return const SizedBox.shrink();
    const white = Color(0xFFFFFFFF);
    final kinds = [
      (cloth.white, cloth.ink),
      (Cloth.tape, white),
      (Cloth.red, white),
      (cloth.dark ? const Color(0xFF111214) : Cloth.black, white),
      (Cloth.sand, Cloth.black),
    ];
    return Edged(
      a,
      child: LayoutBuilder(
        builder: (context, box) {
          final h = box.maxWidth > 640 ? 172.0 : 128.0;
          return SizedBox(
            height: h * items.length + h * .1,
            child: Stack(
              clipBehavior: Clip.hardEdge,
              children: [
                for (final (i, item) in items.indexed)
                  Positioned(
                    left: 0,
                    right: 0,
                    top: h * i,
                    height: h * 1.1,
                    child: _envelope(
                      item,
                      kinds[i % kinds.length],
                      Size(box.maxWidth, h),
                      _down == i,
                    ),
                  ),
              ],
            ),
          );
        },
      ),
    );
  }

  void _press(int? id) => setState(
    () => _down = id == null
        ? null
        : widget.a.items.indexWhere((i) => i.id == id),
  );

  Text _name(String name, Color color, double size) => Text(
    name,
    maxLines: size < 30 ? 2 : 1,
    overflow: TextOverflow.ellipsis,
    style: TextStyle(
      fontFamily: widget.a.face.family,
      fontFamilyFallback: widget.a.face.fallback,
      fontSize: size,
      height: 1.4,
      fontWeight: FontWeight.w700,
      color: color,
    ),
  );

  Widget _envelope(LookItem item, (Color, Color) kind, Size size, bool up) {
    final a = widget.a;
    final rtl = Directionality.of(context) == TextDirection.rtl;
    final still = MediaQuery.disableAnimationsOf(context);
    return Semantics(
      button: true,
      child: GestureDetector(
        key: ValueKey('look-item-${item.id}'),
        behavior: HitTestBehavior.opaque,
        onTapDown: (_) => _press(item.id),
        onTapCancel: () => _press(null),
        onTapUp: (_) => _press(null),
        onTap: () => a.onItem?.call(item.id),
        child: TweenAnimationBuilder<double>(
          tween: Tween(end: up ? 1 : 0),
          duration: Duration(milliseconds: still ? 0 : 420),
          curve: const Cubic(.2, .8, .2, 1),
          builder: (context, t, child) => Transform.translate(
            offset: Offset(0, -8 * t),
            child: CustomPaint(
              painter: _Envelope(
                photos.of(item.imageUrl, const Color(0xFFFFFFFF)),
                of: kind.$1,
                on: kind.$2,
                high: size.height,
                up: t,
                rtl: rtl,
              ),
              child: child,
            ),
          ),
          child: Align(
            alignment: AlignmentDirectional.topStart,
            child: SizedBox(
              height: size.height,
              width: size.width * .56,
              child: Padding(
                padding: const EdgeInsetsDirectional.fromSTEB(14, 0, 0, 10),
                child: Align(
                  alignment: AlignmentDirectional.centerStart,
                  // A long name takes two lines rather than small letters.
                  child: item.name.length > 13
                      ? _name(item.name, kind.$2, 23)
                      : FittedBox(
                          fit: BoxFit.scaleDown,
                          child: _name(item.name, kind.$2, 39),
                        ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _Envelope extends CustomPainter {
  const _Envelope(
    this.photo, {
    required this.of,
    required this.on,
    required this.high,
    required this.up,
    required this.rtl,
  });

  final CutPhoto? photo;
  final Color of;
  final Color on;
  final double high;
  final double up;
  final bool rtl;

  @override
  void paint(Canvas canvas, Size size) {
    final all = Offset.zero & Size(size.width, size.height + 10);
    canvas
      ..drawRect(
        all.shift(const Offset(0, -5)),
        Paint()
          ..color = const Color(0x291B1C20)
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 7),
      )
      ..drawRect(all, Paint()..color = of);
    canvas.drawPath(
      stitched(
        Path()
          ..moveTo(12, all.bottom)
          ..lineTo(12, 9)
          ..lineTo(size.width - 12, 9)
          ..lineTo(size.width - 12, all.bottom),
        on: 4,
        off: 3,
      ),
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1
        ..color = on.withValues(alpha: .38),
    );
    final g = (size.width * .375).clamp(120.0, 250.0);
    final at = high * .84, w = g + 64;
    final mid = rtl ? w / 2 - 20 : size.width - w / 2 + 20;
    // The slit, a little open; behind it the garment, before it the lip.
    canvas.drawPath(
      Path()
        ..moveTo(mid - w / 2 + 6, at + 1)
        ..quadraticBezierTo(mid, at - 13, mid + w / 2 - 6, at + 1)
        ..close(),
      Paint()..color = const Color(0xC70C0D12),
    );
    final photo = this.photo;
    if (photo != null) {
      final box = photo.cut ? photo.box : Rect.fromLTWH(0, 0, 1, photo.ratio);
      final u = math.min(
        g * (photo.cut ? .96 : .74) / box.width,
        g * 1.16 / box.height,
      );
      // It stands out of the slit by what there is room for.
      final out = math.min(at - 16, box.height * u * .58) + g * .10 * up;
      canvas
        ..save()
        ..clipRect(Rect.fromLTRB(mid - w, -30, mid + w, at));
      photo.paint(
        canvas,
        Rect.fromLTWH(
          mid - box.center.dx * u,
          at - out - box.top * u,
          u,
          u * photo.ratio,
        ),
        by: const Offset(5, 6),
        shadow: .34,
      );
      canvas
        ..drawRect(
          Rect.fromLTRB(mid - g * .37, at - 9, mid + g * .37, at),
          Paint()
            ..shader = const LinearGradient(
              begin: Alignment.bottomCenter,
              end: Alignment.topCenter,
              colors: [Color(0x661B1C20), Color(0x001B1C20)],
            ).createShader(Rect.fromLTWH(0, at - 9, 1, 9)),
        )
        ..restore();
    }
    // The lip's lit edge and the half-moon for the thumb.
    canvas.drawLine(
      Offset(mid - w / 2 + 6, at + .6),
      Offset(mid + w / 2 - 6, at + .6),
      Paint()
        ..strokeWidth = 1.2
        ..color = of.computeLuminance() > .8
            ? const Color(0x801B1C20)
            : const Color(0x80FFFFFF),
    );
    final thumb = Rect.fromCircle(center: Offset(mid, at), radius: g * .066);
    canvas
      ..save()
      ..clipRect(
        Rect.fromLTRB(thumb.left - 1, at, thumb.right + 1, thumb.bottom + 1),
      )
      ..drawOval(thumb, Paint()..color = const Color(0xFFF4F2EC))
      ..drawOval(
        thumb,
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 1
          ..color = const Color(0x551B1C20),
      )
      ..restore();
  }

  @override
  bool shouldRepaint(_Envelope old) =>
      old.photo != photo ||
      old.up != up ||
      old.of != of ||
      old.on != on ||
      old.rtl != rtl;
}
