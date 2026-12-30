import 'dart:async';
import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/physics.dart';
import 'package:flutter/services.dart';

import '../dye_bath.dart';
import '../look_face.dart';
import '../look_piece.dart';
import '../look_scene.dart';
import '../tarzi/cut_photo.dart';
import 'pitch_art.dart';
import 'pitch_stage.dart';

/// 311 The scenes of the look Malaab (ملعب): a night game under
/// floodlights. The colours are the squad, the customer is the coach.
final Map<String, LookSceneBuilder> malaabScenes = {
  'hero': (a) => a.piece == null || a.piece!.dyes.isEmpty
      ? const SizedBox.shrink()
      : PitchStage(a),
  'shop': _Goal.new,
  'cart': _Kickoff.new,
  'product': (a) => a.piece == null || a.piece!.dyes.isEmpty
      ? const SizedBox.shrink()
      : _Circle(a),
  'products': _Cards.new,
  'categories': _Sheet.new,
};

/// A word as large as [width] and [size] allow, on one or two lines.
TextPainter _word(
  String text,
  LookFace face, {
  required double width,
  required double size,
  Color color = const Color(0xFFFFFFFF),
  double height = 1.12,
}) {
  final latin = !text.contains(RegExp('[\u0600-\u06FF]'));
  final all = latin ? text.toUpperCase() : text;
  TextPainter pen(String t, double s) => TextPainter(
    text: TextSpan(
      text: t,
      style: TextStyle(
        fontFamily: face.family,
        fontFamilyFallback: face.fallback,
        fontSize: s,
        height: height,
        fontWeight: FontWeight.w900,
        color: color,
      ),
    ),
    textAlign: TextAlign.center,
    textDirection: latin ? TextDirection.ltr : TextDirection.rtl,
  )..layout();
  var best = all, most = pen(all, 100).width;
  if (most / width > 100 / size * 1.25) {
    // Too long for one line: the break that leaves it largest.
    for (final m in RegExp(r'\s+').allMatches(all)) {
      final t = '${all.substring(0, m.start)}\n${all.substring(m.end)}';
      final w = pen(t, 100).width;
      if (w < most) {
        most = w;
        best = t;
      }
    }
  }
  return pen(best, math.min(size, width / math.max(1, most) * 100));
}

final _grit = math.Random(3);
final _chalk = Paint()
  ..style = PaintingStyle.stroke
  ..strokeWidth = 3
  ..color = const Color(0x6AFFFFFF);

/// The shop's top: the word painted on the grass in front of the goal.
class _Goal extends StatelessWidget {
  const _Goal(this.a);

  final LookSceneArgs a;

  @override
  Widget build(BuildContext context) {
    final title = (a.title ?? '').trim();
    final rtl = Directionality.of(context) == TextDirection.rtl;
    return TurfTop(
      height: a.height ?? a.topInset + 204,
      page: a.page,
      lamp: Offset(rtl ? .26 : .74, .82),
      lamp2: Offset(rtl ? .84 : .16, .42),
      token: (title, a.face, a.topInset, rtl),
      paint: (canvas, size) {
        final w = size.width, top = a.topInset + 48;
        final box = Rect.fromCenter(
          center: Offset(w / 2, top + 42),
          width: math.min(w * .70, 420),
          height: 84,
        );
        canvas
          ..drawLine(Offset(0, top), Offset(w, top), _chalk)
          ..drawRect(box, _chalk);
        // The goal and its net.
        final goal = Rect.fromLTRB(w / 2 - 56, top - 34, w / 2 + 56, top);
        final net = Paint()
          ..strokeWidth = .8
          ..color = const Color(0x50FFFFFF);
        canvas
          ..save()
          ..clipRect(goal);
        for (var x = -40.0; x < 160; x += 6) {
          canvas
            ..drawLine(
              goal.topLeft.translate(x, 0),
              goal.topLeft.translate(x + 34, 34),
              net,
            )
            ..drawLine(
              goal.topLeft.translate(x + 34, 0),
              goal.topLeft.translate(x, 34),
              net,
            );
        }
        canvas
          ..restore()
          ..drawRect(goal, _chalk..strokeWidth = 2);
        _chalk.strokeWidth = 3;
        if (title.isEmpty) return;
        final p = _word(title, a.face, width: w - 36, size: 112);
        final room = size.height - a.topInset - 56;
        final k = math.min(1.0, room / p.height);
        canvas
          ..save()
          ..translate(
            rtl ? w - 18 - p.width * k : 18,
            a.topInset + 6 + (room - p.height * k) / 2,
          )
          ..scale(k);
        p.paint(canvas, Offset.zero);
        canvas.restore();
      },
      child: title.isEmpty ? null : Semantics(header: true, label: title),
    );
  }
}

/// The bag's top: the centre circle, the ball on its spot and the word. The
/// ball is there to be rolled.
class _Kickoff extends StatefulWidget {
  const _Kickoff(this.a);

  final LookSceneArgs a;

  @override
  State<_Kickoff> createState() => _KickoffState();
}

class _KickoffState extends State<_Kickoff>
    with SingleTickerProviderStateMixin {
  late final _roll = AnimationController.unbounded(vsync: this);
  bool _started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_started) return;
    _started = true;
    if (MediaQuery.disableAnimationsOf(context)) return;
    _roll.value = -MediaQuery.sizeOf(context).width * .62;
    _back(420);
  }

  void _back(double speed) {
    if (MediaQuery.disableAnimationsOf(context)) {
      _roll.value = 0;
      return;
    }
    unawaited(
      _roll.animateWith(
        SpringSimulation(
          const SpringDescription(mass: 1, stiffness: 26, damping: 8.4),
          _roll.value,
          0,
          speed,
        ),
      ),
    );
  }

  @override
  void dispose() {
    _roll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.a;
    final title = (a.title ?? '').trim();
    final high = a.height ?? a.topInset + 236;
    return TurfTop(
      height: high,
      page: a.page,
      lamp: const Offset(.5, .62),
      lamp2: const Offset(.8, .3),
      token: (title, a.face, a.topInset),
      paint: (canvas, size) {
        final w = size.width;
        final r = math.min(w * .475, 260.0);
        final c = Offset(w / 2, a.topInset + 8 + r);
        canvas.drawCircle(
          c,
          r,
          Paint()
            ..style = PaintingStyle.stroke
            ..strokeWidth = 8
            ..color = const Color(0xE6FFFFFF),
        );
        if (title.isEmpty) return;
        final p = _word(
          title,
          a.face,
          width: math.min(w * .74, r * 1.5),
          size: 78,
        );
        final top = a.topInset + 84, room = size.height - top - 34;
        final k = math.min(1.0, room / p.height);
        canvas
          ..save()
          ..translate(w / 2 - p.width * k / 2, top + (room - p.height * k) / 2)
          ..scale(k);
        p.paint(canvas, Offset.zero);
        canvas.restore();
      },
      child: Stack(
        children: [
          if (title.isNotEmpty) Semantics(header: true, label: title),
          Positioned(
            left: 0,
            right: 0,
            top: a.topInset + 30,
            height: 52,
            child: GestureDetector(
              behavior: HitTestBehavior.opaque,
              onHorizontalDragUpdate: (e) => _roll.value += e.delta.dx,
              onHorizontalDragEnd: (e) => _back(e.velocity.pixelsPerSecond.dx),
              child: CustomPaint(size: Size.infinite, painter: _Ball(_roll)),
            ),
          ),
        ],
      ),
    );
  }
}

class _Ball extends CustomPainter {
  _Ball(this.roll) : super(repaint: roll);

  final Animation<double> roll;

  @override
  void paint(Canvas canvas, Size size) {
    const r = 19.0;
    final c = Offset(size.width / 2 + roll.value, size.height / 2);
    canvas
      ..drawCircle(
        c.translate(0, 9),
        r,
        Paint()
          ..color = const Color(0xA6000000)
          ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 6),
      )
      ..drawCircle(
        c,
        r,
        Paint()
          ..shader = ui.Gradient.radial(
            c.translate(-r * .28, -r * .4),
            r * 1.5,
            const [Color(0xFFFFFFFF), Color(0xFFE9E4D3), Color(0xFF8B8878)],
            const [0, .5, 1],
          ),
      );
    // Its seams turn with it.
    canvas
      ..save()
      ..clipPath(Path()..addOval(Rect.fromCircle(center: c, radius: r)));
    final seam = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1
      ..color = const Color(0x2E3A382E);
    final turn = roll.value / r;
    for (var k = 0; k < 3; k++) {
      final x = math.cos(turn + k * math.pi / 3) * r;
      canvas.drawOval(
        Rect.fromCenter(center: c, width: x.abs() * 2, height: r * 2),
        seam,
      );
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(_Ball old) => old.roll != roll;
}

/// The product's stage: the garment in the centre circle. Its colours wait
/// on the bench below; the one chosen runs on while the other leaves.
class _Circle extends StatefulWidget {
  const _Circle(this.a);

  final LookSceneArgs a;

  @override
  State<_Circle> createState() => _CircleState();
}

class _CircleState extends State<_Circle> {
  late final _photos = CutPhotos(() {
    if (mounted) setState(() {});
  });

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _want();
  }

  @override
  void didUpdateWidget(_Circle old) {
    super.didUpdateWidget(old);
    _want();
  }

  void _want() => _photos.want([
    for (final d in widget.a.piece!.dyes) d.imageUrl,
  ], createLocalImageConfiguration(context));

  @override
  void dispose() {
    _photos.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.a, dyes = a.piece!.dyes;
    final i = a.dye.clamp(0, dyes.length - 1).toInt(), d = dyes[i];
    final bench = dyes.length > 1 ? 66.0 : 0.0;
    final w = math.min(MediaQuery.sizeOf(context).width, 560.0);
    final r = w * .487;
    final high = a.height ?? a.topInset + r * 2 + 30 + bench;
    final photo = _photos.of(d.imageUrl, d.color);
    final still = MediaQuery.disableAnimationsOf(context);
    return TurfTop(
      height: high,
      page: a.page,
      fade: bench + 50,
      lamp: const Offset(.5, .5),
      lamp2: const Offset(.82, .3),
      token: (a.topInset, bench),
      paint: (canvas, size) {
        final rough = Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 6.5
          ..color = const Color(0xF0FFFFFF);
        final radius = math.min(r, (size.height - a.topInset - bench) / 2 - 6);
        final c = Offset(size.width / 2, a.topInset + 15 + radius);
        canvas
          ..drawPath(_shaky(c, radius), rough)
          ..drawLine(Offset(0, c.dy), Offset(size.width, c.dy), rough);
      },
      child: Stack(
        children: [
          Positioned.fill(
            top: a.topInset + 26,
            bottom: bench + 12,
            child: Semantics(
              image: true,
              label: d.name,
              child: AnimatedSwitcher(
                duration: Duration(milliseconds: still ? 0 : 520),
                switchInCurve: const Cubic(.12, .9, .2, 1),
                switchOutCurve: const Cubic(.5, 0, .9, .5),
                transitionBuilder: (child, t) => AnimatedBuilder(
                  animation: t,
                  child: child,
                  builder: (context, child) {
                    final on =
                        child!.key == ValueKey('${d.key}${photo != null}');
                    final way = (on ? 1 : -1) * (1 - t.value);
                    return Opacity(
                      opacity: t.value.clamp(0, 1),
                      child: Transform.translate(
                        offset: Offset(way * w * .8, 0),
                        child: Transform.rotate(
                          angle: way * -.12,
                          child: child,
                        ),
                      ),
                    );
                  },
                ),
                child: SizedBox.expand(
                  key: ValueKey('${d.key}${photo != null}'),
                  child: photo == null
                      ? null
                      : CustomPaint(painter: _Piece(photo)),
                ),
              ),
            ),
          ),
          if (bench > 0)
            Positioned(
              left: 0,
              right: 0,
              bottom: 4,
              height: 62,
              child: _Bench(a, photos: _photos, chosen: i),
            ),
        ],
      ),
    );
  }

  /// A circle the way the marking machine draws it.
  static Path _shaky(Offset c, double r) => Path()
    ..addPolygon([
      for (var i = 0; i < 300; i++)
        c +
            Offset.fromDirection(
              i * math.pi / 150,
              r + (_grit.nextDouble() - .5) * 1.3,
            ),
    ], true);
}

/// A garment as large as its place: a cut-out on the grass, an ordinary
/// photo as a print with a white edge.
class _Piece extends CustomPainter {
  const _Piece(this.photo);

  final CutPhoto photo;

  @override
  void paint(Canvas canvas, Size size) {
    final box = photo.cut ? photo.box : Rect.fromLTWH(0, 0, 1, photo.ratio);
    final share = photo.cut ? .82 : .66;
    final u = math.min(
      math.min(size.width, 560) * share / box.width,
      size.height / box.height,
    );
    final place = Rect.fromLTWH(
      size.width / 2 - box.center.dx * u,
      size.height / 2 - box.center.dy * u,
      u,
      u * photo.ratio,
    );
    if (!photo.cut) {
      canvas.drawRect(
        place.inflate(8),
        Paint()..color = const Color(0xFFEFE9DA),
      );
    }
    photo.paint(
      canvas,
      place,
      by: const Offset(3, 14),
      shadow: photo.cut ? .62 : 0,
      light: photo.cut ? .97 : 1,
    );
  }

  @override
  bool shouldRepaint(_Piece old) => old.photo != photo;
}

/// The colours as small screens in a row, a lamp under the one that plays.
class _Bench extends StatelessWidget {
  const _Bench(this.a, {required this.photos, required this.chosen});

  final LookSceneArgs a;
  final CutPhotos photos;
  final int chosen;

  @override
  Widget build(BuildContext context) {
    final dyes = a.piece!.dyes;
    return ListView.separated(
      scrollDirection: Axis.horizontal,
      padding: const EdgeInsets.symmetric(horizontal: 13),
      itemCount: dyes.length,
      separatorBuilder: (_, _) => const SizedBox(width: 4),
      itemBuilder: (context, i) {
        final d = dyes[i], on = i == chosen;
        final photo = photos.of(d.imageUrl, d.color);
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
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 220),
              width: 55,
              margin: EdgeInsets.only(top: on ? 0 : 3, bottom: on ? 3 : 0),
              padding: const EdgeInsets.fromLTRB(5, 5, 5, 3),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [Color(0xFF0A1213), Color(0xFF16211F)],
                ),
                border: Border.all(
                  color: on ? const Color(0x66F4F1E4) : const Color(0x2EF4F1E4),
                ),
              ),
              child: Column(
                children: [
                  Expanded(
                    child: Opacity(
                      opacity: d.inStock ? 1 : .4,
                      child: photo == null
                          ? const SizedBox.expand()
                          : CustomPaint(
                              size: Size.infinite,
                              painter: _Small(photo),
                            ),
                    ),
                  ),
                  const SizedBox(height: 4),
                  Container(
                    width: 14,
                    height: 3,
                    decoration: BoxDecoration(
                      color: on ? Pitch.lamp : const Color(0xFF5C4322),
                      boxShadow: [
                        if (on)
                          const BoxShadow(
                            color: Color(0xCCFF9632),
                            blurRadius: 10,
                          ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}

class _Small extends CustomPainter {
  const _Small(this.photo);

  final CutPhoto photo;

  @override
  void paint(Canvas canvas, Size size) {
    final box = photo.box;
    final u = math.min(size.width / box.width, size.height / box.height);
    photo.paint(
      canvas,
      Rect.fromLTWH(
        size.width / 2 - box.center.dx * u,
        size.height / 2 - box.center.dy * u,
        u,
        u * photo.ratio,
      ),
      shadow: 0,
    );
  }

  @override
  bool shouldRepaint(_Small old) => old.photo != photo;
}

/// The products as player cards, printed on thick paper, on a dark table.
class _Cards extends StatelessWidget {
  const _Cards(this.a);

  final LookSceneArgs a;

  static const _lean = [-3.6, 3.0, -1.8, 2.4, -3.0, 1.6];

  @override
  Widget build(BuildContext context) {
    if (a.items.isEmpty) return const SizedBox.shrink();
    final screen = MediaQuery.sizeOf(context).width;
    final w = (screen * .67).clamp(214.0, 300.0);
    final big = MediaQuery.textScalerOf(context).scale(10) / 10;
    final high = w * 1.48 + 40 * (big - 1).clamp(0, 2);
    return Container(
      height: a.height ?? high + 70,
      decoration: const BoxDecoration(
        gradient: RadialGradient(
          radius: .9,
          colors: [Color(0xFF18211F), Color(0xFF0A0F10)],
        ),
      ),
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.fromLTRB(18, 26, 18, 44),
        clipBehavior: Clip.none,
        itemCount: a.items.length,
        separatorBuilder: (_, _) => const SizedBox(width: 14),
        itemBuilder: (context, i) => _Card(
          a,
          a.items[i],
          width: w,
          dye: _dye(i),
          lean: _lean[i % _lean.length],
        ),
      ),
    );
  }

  /// The colours behind the pieces: the shop's own, one after the other; a
  /// pale one lends its place to brick or bottle green.
  (Color, Color) _dye(int i) {
    final dyes = a.piece?.dyes ?? const <LookDye>[];
    final c = dyes.isEmpty
        ? const Color(0xFF1C4032)
        : dyes[(i * 3 + 1) % dyes.length].color;
    final l = c.computeLuminance();
    if (l > .45 || l < .012) {
      return i % 3 == 2
          ? (const Color(0xFF3B6A58), const Color(0xFF1D3D31))
          : (const Color(0xFFC9502F), const Color(0xFF8D2A1B));
    }
    return (
      Color.lerp(c, const Color(0xFFF7ECD0), .34)!,
      Color.lerp(c, const Color(0xFF2A1A10), .12)!,
    );
  }
}

class _Card extends StatefulWidget {
  const _Card(
    this.a,
    this.item, {
    required this.width,
    required this.dye,
    required this.lean,
  });

  final LookSceneArgs a;
  final LookItem item;
  final double width;
  final (Color, Color) dye;
  final double lean;

  @override
  State<_Card> createState() => _CardState();
}

class _CardState extends State<_Card> {
  bool _down = false;

  void _press(bool down) => setState(() => _down = down);

  @override
  Widget build(BuildContext context) {
    final a = widget.a, item = widget.item, w = widget.width;
    final still = MediaQuery.disableAnimationsOf(context);
    return Semantics(
      button: true,
      child: GestureDetector(
        key: ValueKey('look-item-${item.id}'),
        onTapDown: (_) => _press(true),
        onTapCancel: () => _press(false),
        onTapUp: (_) => _press(false),
        onTap: () => a.onItem?.call(item.id),
        child: AnimatedContainer(
          duration: Duration(milliseconds: still ? 0 : 320),
          curve: Curves.easeOutBack,
          width: w,
          transformAlignment: Alignment.center,
          transform: Matrix4.translationValues(0, _down ? -8 : 0, 0)
            ..rotateZ(_down ? 0 : widget.lean * math.pi / 180),
          padding: EdgeInsets.fromLTRB(w * .052, w * .052, w * .052, w * .04),
          decoration: BoxDecoration(
            color: Pitch.card,
            borderRadius: BorderRadius.circular(7),
            border: const Border(
              bottom: BorderSide(color: Color(0xFFB3AB9B), width: 2),
            ),
            boxShadow: const [
              BoxShadow(
                color: Color(0x80000000),
                blurRadius: 30,
                offset: Offset(0, 20),
              ),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Expanded(
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(3),
                  child: CustomPaint(
                    painter: _Print(widget.dye),
                    foregroundPainter: const _Dotted(),
                    child: item.imageUrl == null
                        ? const SizedBox.expand()
                        : Padding(
                            padding: const EdgeInsets.only(top: 14),
                            child: LookPhoto(item.imageUrl!),
                          ),
                  ),
                ),
              ),
              SizedBox(height: w * .035),
              Text(
                item.name,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontFamily: a.face.family,
                  fontFamilyFallback: a.face.fallback,
                  fontSize: 23,
                  height: 1.3,
                  fontWeight: FontWeight.w900,
                  color: Pitch.cardInk,
                ),
              ),
              Container(
                height: 1.5,
                margin: EdgeInsets.symmetric(vertical: w * .022),
                color: Pitch.cardInk,
              ),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Flexible(
                    child: Text(
                      item.price ?? '',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: Pitch.led(
                        a.textFace,
                        size: 22,
                        weight: FontWeight.w600,
                        color: item.wasPrice == null
                            ? Pitch.cardInk
                            : const Color(0xFF9C2412),
                      ),
                    ),
                  ),
                  if (item.wasPrice case final was?)
                    Text(
                      was,
                      maxLines: 1,
                      style: Pitch.led(
                        a.textFace,
                        size: 15,
                        color: const Color(0xA615231D),
                        decoration: TextDecoration.lineThrough,
                      ),
                    ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Print extends CustomPainter {
  const _Print(this.dye);

  final (Color, Color) dye;

  @override
  void paint(Canvas canvas, Size size) => canvas.drawRect(
    Offset.zero & size,
    Paint()
      ..shader = ui.Gradient.linear(Offset.zero, Offset(0, size.height), [
        dye.$1,
        dye.$2,
      ]),
  );

  @override
  bool shouldRepaint(_Print old) => old.dye != dye;
}

/// The printer's dots, and light along the varnish.
class _Dotted extends CustomPainter {
  const _Dotted();

  @override
  void paint(Canvas canvas, Size size) {
    final points = <Offset>[
      for (var y = 0.0, r = 0; y < size.height; y += 3.2, r++)
        for (var x = r.isEven ? 0.0 : 1.6; x < size.width; x += 3.2)
          Offset(x, y),
    ];
    canvas
      ..drawPoints(
        ui.PointMode.points,
        points,
        Paint()
          ..strokeWidth = 1.5
          ..color = const Color(0x12140A05),
      )
      ..drawRect(
        Offset.zero & size,
        Paint()
          ..blendMode = BlendMode.softLight
          ..shader = ui.Gradient.linear(
            Offset(size.width * .1, 0),
            Offset(size.width * .8, size.height * .5),
            const [Color(0x00FFFFFF), Color(0x40FFFFFF), Color(0x00FFFFFF)],
            const [.3, .5, .7],
          ),
      );
  }

  @override
  bool shouldRepaint(_Dotted old) => false;
}

/// The categories as the team sheet: one sheet of paper, a name on every
/// line, and a blue pen round the one in front of you.
class _Sheet extends StatefulWidget {
  const _Sheet(this.a);

  final LookSceneArgs a;

  @override
  State<_Sheet> createState() => _SheetState();
}

class _SheetState extends State<_Sheet> {
  ScrollPosition? _page;
  int _on = 0;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _page?.removeListener(_follow);
    _page = Scrollable.maybeOf(context)?.position;
    _page?.addListener(_follow);
  }

  @override
  void dispose() {
    _page?.removeListener(_follow);
    super.dispose();
  }

  double get _low => widget.a.items.length > 7 ? 64 : 84;
  static const _high = 236.0;

  /// The line in the middle of the screen is the one the pen goes round.
  void _follow() {
    final box = context.findRenderObject();
    if (box is! RenderBox || !box.hasSize || !box.attached) return;
    final n = widget.a.items.length;
    final screen = MediaQuery.sizeOf(context).height;
    final top = box.localToGlobal(Offset.zero).dy;
    // Its first line is chosen as the sheet comes in, its last as it leaves.
    final t = ((screen * .62 - top) / (box.size.height + screen * .12)).clamp(
      0.0,
      .999,
    );
    final on = (t * n).floor();
    if (on != _on && on < n) setState(() => _on = on);
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.a;
    if (a.items.isEmpty) return const SizedBox.shrink();
    final rtl = Directionality.of(context) == TextDirection.rtl;
    final dyes = [
      for (final d in (a.piece?.dyes ?? const <LookDye>[]).take(6)) d.color,
    ];
    final on = _on.clamp(0, a.items.length - 1);
    return Container(
      decoration: const BoxDecoration(color: Color(0xFF080D0E)),
      padding: const EdgeInsets.symmetric(vertical: 24),
      clipBehavior: Clip.hardEdge,
      child: Transform.rotate(
        angle: (rtl ? -.7 : .7) * math.pi / 180,
        child: CustomPaint(
          painter: const _Paper(),
          child: Padding(
            padding: const EdgeInsets.fromLTRB(20, 26, 20, 30),
            child: Column(
              children: [
                const _Rule(3),
                for (final (i, item) in a.items.indexed) ...[
                  if (i > 0) const _Rule(1.5, soft: true),
                  _line(item, i == on, dyes),
                ],
                const _Rule(3),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _line(LookItem item, bool on, List<Color> dyes) {
    final still = MediaQuery.disableAnimationsOf(context);
    final time = Duration(milliseconds: still ? 0 : 520);
    const curve = Cubic(.12, .9, .2, 1);
    final wide = MediaQuery.sizeOf(context).width - 40;
    final long = item.name.length > 15;
    return Semantics(
      button: true,
      child: GestureDetector(
        key: ValueKey('look-item-${item.id}'),
        behavior: HitTestBehavior.opaque,
        onTap: () => widget.a.onItem?.call(item.id),
        child: AnimatedContainer(
          duration: time,
          curve: curve,
          height: on ? _high : _low,
          child: Stack(
            clipBehavior: Clip.none,
            children: [
              if (item.imageUrl != null)
                PositionedDirectional(
                  end: wide * .16,
                  top: 6,
                  bottom: 6,
                  width: math.min(240, wide * .56),
                  child: AnimatedOpacity(
                    duration: time,
                    opacity: on ? 1 : 0,
                    child: AnimatedSlide(
                      duration: time,
                      curve: curve,
                      offset: Offset(0, on ? 0 : .4),
                      child: OverflowBox(
                        minHeight: 0,
                        maxHeight: _high - 12,
                        child: Transform.rotate(
                          angle: -.07,
                          child: LookPhoto(item.imageUrl!),
                        ),
                      ),
                    ),
                  ),
                ),
              PositionedDirectional(
                end: 4,
                top: 12,
                bottom: 12,
                child: _Scarf(dyes, on: on),
              ),
              PositionedDirectional(
                start: 4,
                top: 0,
                bottom: 0,
                width: wide * .68,
                child: Align(
                  alignment: AlignmentDirectional.centerStart,
                  child: TweenAnimationBuilder<double>(
                    tween: Tween(end: on ? 45 : 29),
                    duration: time,
                    curve: curve,
                    builder: (context, points, _) =>
                        TweenAnimationBuilder<double>(
                          tween: Tween(begin: 0, end: on ? 1 : 0),
                          duration: Duration(
                            milliseconds: still || !on ? 0 : 800,
                          ),
                          builder: (context, t, child) => CustomPaint(
                            foregroundPainter: _Pen(t),
                            child: child,
                          ),
                          child: FittedBox(
                            fit: BoxFit.scaleDown,
                            // A long name takes two lines.
                            child: ConstrainedBox(
                              constraints: BoxConstraints(
                                maxWidth: long ? wide * .66 : double.infinity,
                              ),
                              child: Text(
                                item.name,
                                maxLines: long ? 2 : 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  fontFamily: widget.a.face.family,
                                  fontFamilyFallback: widget.a.face.fallback,
                                  fontSize: long ? points * .66 : points,
                                  height: 1.4,
                                  fontWeight: FontWeight.w900,
                                  color: const Color(0xFF14201B),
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
        ),
      ),
    );
  }
}

class _Rule extends StatelessWidget {
  const _Rule(this.height, {this.soft = false});

  final double height;
  final bool soft;

  @override
  Widget build(BuildContext context) =>
      Container(height: height, color: Color(soft ? 0x8014201B : 0xFF14201B));
}

/// The colours like the bars of a scarf.
class _Scarf extends StatelessWidget {
  const _Scarf(this.dyes, {required this.on});

  final List<Color> dyes;
  final bool on;

  @override
  Widget build(BuildContext context) => TweenAnimationBuilder<double>(
    tween: Tween(end: on ? 11 : 7),
    duration: Duration(
      milliseconds: MediaQuery.disableAnimationsOf(context) ? 0 : 520,
    ),
    builder: (context, w, _) => CustomPaint(
      size: Size(w * dyes.length + 14, double.infinity),
      painter: _Bars(dyes, w),
    ),
  );
}

class _Bars extends CustomPainter {
  const _Bars(this.dyes, this.width);

  final List<Color> dyes;
  final double width;

  @override
  void paint(Canvas canvas, Size size) {
    final lean = size.height * .07;
    for (final (i, c) in dyes.indexed) {
      final x = size.width - (i + 1) * width - lean;
      canvas.drawPath(
        Path()..addPolygon([
          Offset(x + lean, 0),
          Offset(x + lean + width + .4, 0),
          Offset(x + width + .4, size.height),
          Offset(x, size.height),
        ], true),
        Paint()..color = c,
      );
    }
  }

  @override
  bool shouldRepaint(_Bars old) => old.width != width || old.dyes != dyes;
}

/// A hand goes round the name once and a little more.
class _Pen extends CustomPainter {
  const _Pen(this.t);

  final double t;

  @override
  void paint(Canvas canvas, Size size) {
    if (t <= 0) return;
    final box = Rect.fromLTRB(
      -12,
      size.height * .02,
      size.width + 12,
      size.height * 1.02,
    );
    final path = Path();
    for (var i = 0; i <= 60; i++) {
      final a = -1.15 + i / 60 * 6.9;
      final c = math.cos(a), s = math.sin(a);
      // Nearly a box, the way a wide word is ringed.
      double p(double v) => v.sign * math.pow(v.abs(), .55);
      final k = 1 + .02 * math.sin(i * .5) + i * .0008;
      final at =
          box.center +
          Offset(p(c) * box.width / 2 * k, p(s) * box.height / 2 * k);
      i == 0 ? path.moveTo(at.dx, at.dy) : path.lineTo(at.dx, at.dy);
    }
    final m = path.computeMetrics().first;
    canvas.drawPath(
      m.extractPath(0, m.length * Curves.easeInOut.transform(t)),
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.6
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round
        ..color = const Color(0xFF2346C9),
    );
  }

  @override
  bool shouldRepaint(_Pen old) => old.t != t;
}

class _Paper extends CustomPainter {
  const _Paper();

  @override
  void paint(Canvas canvas, Size size) {
    final all = Rect.fromLTRB(-20, 0, size.width + 20, size.height);
    canvas.drawRect(
      all,
      Paint()
        ..shader = ui.Gradient.radial(
          Offset(size.width * .7, 0),
          size.longestSide * 1.1,
          const [Color(0xFFF6F2E8), Color(0xFFE6E0D2)],
        ),
    );
    for (final x in [size.width / 3, size.width * 2 / 3]) {
      // Folded twice.
      canvas
        ..drawRect(
          Rect.fromLTWH(x - 1, 0, 1, size.height),
          Paint()..color = const Color(0x12000000),
        )
        ..drawRect(
          Rect.fromLTWH(x, 0, 2, size.height),
          Paint()..color = const Color(0x59FFFFFF),
        );
    }
  }

  @override
  bool shouldRepaint(_Paper old) => false;
}
