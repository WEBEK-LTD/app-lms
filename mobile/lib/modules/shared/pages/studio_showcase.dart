import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/models/models.dart';
import '../../../core/format/bidi.dart';
import '../../../core/format/money.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../store/widgets/quick_add.dart';
import 'page_actions.dart';
import 'studio_flower_cut.dart';
import 'studio_motion.dart';
import 'studio_page.dart';

/// 313 A products list shown off (`items` with `showcase`; Studio's canvas:
/// components/studio/flower-elements.tsx): on a stage, one bouquet at a
/// time under a big word (the element's title) with petals drifting; or as
/// a flower to turn, every petal a product in the colour of its own photo.
/// Under both, the open product's card as the owner designed it.
class StudioShowcaseView extends StatelessWidget {
  const StudioShowcaseView({
    super.key,
    required this.node,
    required this.scope,
    required this.title,
    required this.style,
    this.color,
  });

  final StudioNode node;
  final StudioScope scope;

  /// The stage's word.
  final String? title;

  /// The word's font.
  final TextStyle style;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    if (node.items.isEmpty) return const SizedBox.shrink();
    final options = node.showcase!;
    final accent =
        parseHexColor(
          scope.dark ? (options.darkAccent ?? options.accent) : options.accent,
        ) ??
        context.palette.primary;
    return options.style == StudioShowcaseStyle.stage
        ? _Stage(
            node: node,
            scope: scope,
            word: title,
            style: style,
            accent: accent,
          )
        : _Bloom(node: node, scope: scope, accent: accent, ink: color);
  }
}

/// The open product's card: its line of facts and its button on it as the
/// owner chose, else Add to cart under it on the flower looks.
class _OpenCard extends ConsumerWidget {
  const _OpenCard({
    required this.node,
    required this.scope,
    required this.entry,
    this.colour,
  });

  final StudioNode node;
  final StudioScope scope;
  final PageItem entry;

  /// The bouquet's colour in words, on the flower.
  final String? colour;

  /// "100" of "Bouquet of 100 pink roses": how many stems the name says.
  static int? stemsIn(String name) {
    final found = RegExp(r'\d+').firstMatch(name)?.group(0);
    final n = found == null ? null : int.tryParse(found);
    return n == null || n < 3 || n > 999 ? null : n;
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final options = node.showcase!;
    final card = node.card;
    final button = options.button;
    final id = button == null && quickAddShown(ref)
        ? int.tryParse(entry.id)
        : null;
    final stems = colour == null ? stemsIn(entry.title) : null;
    final price = entry.price;
    final facts = !options.facts
        ? const <String>[]
        : colour != null
        ? [colour!]
        : [
            if (stems != null) context.l10n.flowerStems(stems),
            if (stems != null && price != null)
              context.l10n.flowerEach(
                isolate(
                  _like(
                    price.shown,
                    formatMoney(
                      ((centsOf(price.amount) / stems) / 100).round() * 100,
                      price.currency,
                    ),
                    (centsOf(price.amount) / stems / 100).round(),
                  ),
                ),
              ),
          ];
    final fill = parseHexColor(
      scope.dark
          ? (card?.darkBackground ?? card?.background)
          : card?.background,
    );
    final name = card == null
        ? Text(
            entry.title,
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
          )
        : StudioNodeView(
            node: card,
            scope: scope.withEntry(entry),
            parent: null,
          );
    final accent = parseHexColor(
      scope.dark ? (options.darkAccent ?? options.accent) : options.accent,
    );
    Widget whole = name;
    if (facts.isNotEmpty || button != null) {
      // The facts, the card and its button read as one card.
      whole = DecoratedBox(
        decoration: BoxDecoration(
          color: fill,
          borderRadius: BorderRadius.circular(card?.radius ?? 0),
          boxShadow: scope.dark
              ? null
              : const [
                  BoxShadow(
                    color: Color(0x14000000),
                    blurRadius: 26,
                    offset: Offset(0, 10),
                  ),
                ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (facts.isNotEmpty)
              Padding(
                padding: const EdgeInsetsDirectional.fromSTEB(20, 13, 20, 0),
                child: Wrap(
                  alignment: WrapAlignment.spaceBetween,
                  spacing: 12,
                  children: [
                    for (final f in facts)
                      Text(
                        f,
                        style: TextStyle(
                          fontSize: 12.5,
                          color:
                              (parseHexColor(
                                        scope.dark
                                            ? (node.darkColor ?? node.color)
                                            : node.color,
                                      ) ??
                                      p.text)
                                  .withValues(alpha: 0.74),
                        ),
                      ),
                  ],
                ),
              ),
            Stack(
              children: [
                name,
                if (button == StudioShowcaseButton.open)
                  PositionedDirectional(
                    end: 14,
                    top: 0,
                    bottom: 0,
                    child: Center(
                      child: IconButton.filled(
                        key: const ValueKey('showcase-open'),
                        tooltip: entry.title,
                        style: IconButton.styleFrom(
                          backgroundColor: accent,
                          foregroundColor: inkOn(accent ?? p.primary),
                          fixedSize: const Size.square(48),
                        ),
                        onPressed: () =>
                            runPageAction(context, ref, entry.action),
                        icon: AppIcon(
                          AppIcons.arrowForward,
                          size: 22,
                          color: inkOn(accent ?? p.primary),
                        ),
                      ),
                    ),
                  ),
                if (button == StudioShowcaseButton.cart)
                  if (int.tryParse(entry.id) case final id?)
                    PositionedDirectional(
                      end: 14,
                      bottom: 13,
                      child: QuickAddButton(productId: id, pill: true),
                    ),
              ],
            ),
          ],
        ),
      );
    }
    return AnimatedSwitcher(
      duration: MediaQuery.disableAnimationsOf(context)
          ? Duration.zero
          : const Duration(milliseconds: 220),
      child: Column(
        key: ValueKey('showcase-card-${entry.id}'),
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          whole,
          if (id != null) ...[
            const SizedBox(height: 10),
            QuickAddButton(productId: id),
          ],
        ],
      ),
    );
  }

  /// [whole] written as the shop writes its prices ("18 ج.م" beside
  /// "1,799 ج.م"); [plain] when its price isn't one number.
  static String _like(String shown, String plain, int whole) {
    final numbers = RegExp(r'\d[\d,.]*').allMatches(shown).toList();
    if (numbers.length != 1) return plain;
    return shown.replaceRange(numbers.first.start, numbers.first.end, '$whole');
  }
}

// ------------------------------------------------------------------- Stage

class _Stage extends ConsumerStatefulWidget {
  const _Stage({
    required this.node,
    required this.scope,
    required this.word,
    required this.style,
    required this.accent,
  });

  final StudioNode node;
  final StudioScope scope;
  final String? word;
  final TextStyle style;
  final Color accent;

  @override
  ConsumerState<_Stage> createState() => _StageState();
}

class _StageState extends ConsumerState<_Stage> {
  final _pages = PageController();
  int _open = 0;
  Timer? _turn;

  List<PageItem> get _items => widget.node.items.take(8).toList();

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _turn?.cancel();
    if (widget.node.autoplay &&
        _items.length > 1 &&
        !MediaQuery.disableAnimationsOf(context)) {
      _turn = Timer.periodic(Duration(milliseconds: widget.node.intervalMs), (
        _,
      ) {
        if (!mounted || !_pages.hasClients || !studioOnScreen(context)) {
          return;
        }
        _to((_open + 1) % _items.length);
      });
    }
  }

  void _to(int i) {
    if (MediaQuery.disableAnimationsOf(context)) {
      _pages.jumpToPage(i);
    } else {
      unawaited(
        _pages.animateToPage(
          i,
          duration: const Duration(milliseconds: 520),
          curve: Curves.easeOutCubic,
        ),
      );
    }
  }

  @override
  void dispose() {
    _turn?.cancel();
    _pages.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final items = _items;
    final open = _open.clamp(0, items.length - 1);
    final height = widget.node.showcase!.height;
    final word = widget.word?.trim() ?? '';
    final accent = widget.accent;
    final dark = widget.scope.dark;
    final soft = Color.alphaBlend(
      accent.withValues(alpha: dark ? 0.2 : 0.13),
      dark ? const Color(0xFF1A1216) : Colors.white,
    );
    return Column(
      key: const ValueKey('studio-stage'),
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SizedBox(
          height: height,
          child: Stack(
            children: [
              // The floor.
              PositionedDirectional(
                start: 28,
                end: 28,
                bottom: 6,
                height: 54,
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    color: soft,
                    borderRadius: const BorderRadius.all(
                      Radius.elliptical(400, 60),
                    ),
                  ),
                ),
              ),
              if (word.isNotEmpty)
                Positioned(
                  left: 14,
                  right: 14,
                  top: 0,
                  height: height * 0.42,
                  // Decoration of the bouquet's own size, not text to read:
                  // it fills the stage whatever the phone's text size.
                  child: FittedBox(
                    child: Text(
                      word,
                      textScaler: TextScaler.noScaling,
                      style: widget.style.copyWith(
                        fontSize: 140,
                        height: 1.2,
                        color: accent.withValues(alpha: dark ? 0.5 : 0.38),
                      ),
                    ),
                  ),
                ),
              if (widget.node.showcase!.petals)
                Positioned.fill(child: _Petals(color: accent)),
              Positioned.fill(
                top: height * 0.25,
                bottom: 18,
                child: PageView.builder(
                  controller: _pages,
                  itemCount: items.length,
                  onPageChanged: (i) => setState(() => _open = i),
                  itemBuilder: (context, i) => Semantics(
                    button: true,
                    child: GestureDetector(
                      behavior: HitTestBehavior.opaque,
                      onTap: () => runPageAction(context, ref, items[i].action),
                      child: Center(
                        child: AspectRatio(
                          aspectRatio: 0.94,
                          child: FlowerPicture(
                            url: items[i].imageUrl,
                            semanticLabel: items[i].title,
                            alignment: Alignment.bottomCenter,
                            whole: const BorderRadius.vertical(
                              top: Radius.circular(200),
                              bottom: Radius.circular(28),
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
        if (items.length > 1) ...[
          const SizedBox(height: 6),
          Center(
            child: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: [
                  for (final (i, item) in items.indexed)
                    Semantics(
                      button: true,
                      selected: i == open,
                      label: item.title,
                      excludeSemantics: true,
                      child: GestureDetector(
                        key: ValueKey('stage-thumb-$i'),
                        behavior: HitTestBehavior.opaque,
                        onTap: () => _to(i),
                        child: Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 5),
                          child: AnimatedContainer(
                            duration: const Duration(milliseconds: 200),
                            width: 50,
                            height: 50,
                            padding: const EdgeInsets.all(4),
                            decoration: BoxDecoration(
                              color: dark
                                  ? Colors.white.withValues(alpha: 0.1)
                                  : Colors.white,
                              shape: BoxShape.circle,
                              border: Border.all(
                                width: 2,
                                color: i == open
                                    ? accent
                                    : accent.withValues(alpha: 0.12),
                              ),
                            ),
                            child: ClipOval(
                              child: FlowerPicture(url: item.imageUrl),
                            ),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
        ],
        const SizedBox(height: 12),
        _OpenCard(node: widget.node, scope: widget.scope, entry: items[open]),
      ],
    );
  }
}

/// A few petals falling slowly over the stage; still where motion is
/// reduced or the stage is off the screen.
class _Petals extends StatefulWidget {
  const _Petals({required this.color});

  final Color color;

  @override
  State<_Petals> createState() => _PetalsState();
}

class _PetalsState extends State<_Petals> with SingleTickerProviderStateMixin {
  late final Ticker _ticker = createTicker(_tick);
  final _time = ValueNotifier<double>(0);
  Duration _last = Duration.zero;

  void _tick(Duration now) {
    final step = (now - _last).inMicroseconds / 1e6;
    _last = now;
    if (studioOnScreen(context)) _time.value += step.clamp(0, 0.1);
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      _ticker.stop();
    } else if (!_ticker.isActive) {
      _last = Duration.zero;
      unawaited(_ticker.start());
    }
  }

  @override
  void dispose() {
    _ticker.dispose();
    _time.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => IgnorePointer(
    child: ExcludeSemantics(
      child: RepaintBoundary(
        child: CustomPaint(painter: _PetalsPainter(_time, widget.color)),
      ),
    ),
  );
}

class _PetalsPainter extends CustomPainter {
  _PetalsPainter(this.time, this.color) : super(repaint: time);

  final ValueNotifier<double> time;
  final Color color;

  /// Where each starts, across and down (0 to 1), its size and its speed.
  static const _all = [
    (0.06, 0.34, 1.0, 0.020),
    (0.93, 0.22, 0.8, 0.026),
    (0.14, 0.72, 0.65, 0.017),
    (0.88, 0.62, 1.05, 0.022),
    (0.42, 0.06, 0.55, 0.030),
    (0.72, 0.90, 0.6, 0.019),
  ];

  @override
  void paint(Canvas canvas, Size size) {
    final petal = Path()
      ..moveTo(0, -16)
      ..cubicTo(13, -8, 15, 8, 0, 16)
      ..cubicTo(-15, 8, -13, -8, 0, -16);
    for (final (i, (x, y, s, v)) in _all.indexed) {
      final t = time.value;
      final down = (y + t * v) % 1.1 - 0.05;
      final sway = math.sin(t * 0.6 + i * 1.7) * 10;
      canvas
        ..save()
        ..translate(x * size.width + sway, down * size.height)
        ..rotate(i * 1.1 + math.sin(t * 0.5 + i) * 0.5)
        ..scale(s)
        ..drawPath(petal, Paint()..color = color.withValues(alpha: 0.42))
        ..restore();
    }
  }

  @override
  bool shouldRepaint(_PetalsPainter old) => old.color != color;
}

// ------------------------------------------------------------------- Bloom

/// The colours a flower is told by, in the order they go round.
enum FlowerFamily { red, orange, yellow, white, blue, purple, pink }

FlowerFamily flowerFamily(Color? colour) {
  if (colour == null) return FlowerFamily.white;
  final c = HSVColor.fromColor(colour);
  if (c.saturation < 0.2) return FlowerFamily.white;
  final h = c.hue;
  if (h >= 345 || h < 14) {
    return c.saturation < 0.55 ? FlowerFamily.pink : FlowerFamily.red;
  }
  if (h < 42) return FlowerFamily.orange;
  if (h < 75) return FlowerFamily.yellow;
  if (h < 170) return FlowerFamily.white;
  if (h < 255) return FlowerFamily.blue;
  if (h < 295) return FlowerFamily.purple;
  return FlowerFamily.pink;
}

class _Bloom extends ConsumerStatefulWidget {
  const _Bloom({
    required this.node,
    required this.scope,
    required this.accent,
    this.ink,
  });

  final StudioNode node;
  final StudioScope scope;
  final Color accent;
  final Color? ink;

  @override
  ConsumerState<_Bloom> createState() => _BloomState();
}

class _BloomState extends ConsumerState<_Bloom>
    with SingleTickerProviderStateMixin {
  late final AnimationController _settle = AnimationController.unbounded(
    vsync: this,
  )..addListener(() => setState(() => _turn = _settle.value));

  /// The products in the order their colours go round.
  List<PageItem> _items = const [];
  final _colours = <String, Color?>{};

  /// How far the flower is turned, in radians.
  double _turn = 0;
  double? _grip;

  @override
  void initState() {
    super.initState();
    _read();
  }

  @override
  void didUpdateWidget(_Bloom old) {
    super.didUpdateWidget(old);
    if (old.node.items != widget.node.items) _read();
  }

  void _read() {
    _items = widget.node.items.take(24).toList();
    for (final item in _items) {
      final url = item.imageUrl;
      if (url == null || _colours.containsKey(item.id)) continue;
      unawaited(
        FlowerCuts.of(url).then((cut) {
          if (!mounted) return;
          final open = _items.isEmpty ? null : _items[_index].id;
          setState(() {
            _colours[item.id] = cut?.colour;
            _order();
            // The one in the middle stays in the middle.
            final at = _items.indexWhere((i) => i.id == open);
            if (at >= 0 && _grip == null) _turn = -at * _step;
          });
        }),
      );
    }
  }

  void _order() {
    double place(PageItem i) {
      final c = _colours[i.id];
      final hue = c == null ? 0.0 : HSVColor.fromColor(c).hue;
      return flowerFamily(c).index * 1000 + (hue >= 345 ? hue - 360 : hue);
    }

    final was = {for (final (n, i) in _items.indexed) i.id: n};
    _items.sort((a, b) {
      final by = place(a).compareTo(place(b));
      return by != 0 ? by : was[a.id]!.compareTo(was[b.id]!);
    });
  }

  double get _step => 2 * math.pi / _items.length;

  int get _index {
    final n = _items.length;
    return ((-_turn / _step).round() % n + n) % n;
  }

  void _to(int i) {
    final n = _items.length;
    var by = (i - _index) % n;
    if (by > n / 2) by -= n;
    final target = ((-_turn / _step).round() + by) * -_step;
    if (MediaQuery.disableAnimationsOf(context)) {
      setState(() => _turn = target);
      return;
    }
    _settle.value = _turn;
    unawaited(
      _settle.animateTo(
        target,
        duration: Duration(milliseconds: 320 + 40 * by.abs()),
        curve: Curves.easeOutCubic,
      ),
    );
  }

  @override
  void dispose() {
    _settle.dispose();
    super.dispose();
  }

  String _name(BuildContext context, FlowerFamily f) => switch (f) {
    FlowerFamily.red => context.l10n.flowerRed,
    FlowerFamily.orange => context.l10n.flowerOrange,
    FlowerFamily.yellow => context.l10n.flowerYellow,
    FlowerFamily.white => context.l10n.flowerWhite,
    FlowerFamily.blue => context.l10n.flowerBlue,
    FlowerFamily.purple => context.l10n.flowerPurple,
    FlowerFamily.pink => context.l10n.flowerPink,
  };

  static const _swatch = {
    FlowerFamily.red: Color(0xFFC2213A),
    FlowerFamily.orange: Color(0xFFF0843C),
    FlowerFamily.yellow: Color(0xFFEBC850),
    FlowerFamily.white: Color(0xFFEFE9D8),
    FlowerFamily.blue: Color(0xFF5B86D6),
    FlowerFamily.purple: Color(0xFF9A6CC4),
    FlowerFamily.pink: Color(0xFFF090AE),
  };

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final open = _items[_index];
    final dark = widget.scope.dark;
    final ink = widget.ink ?? p.text;
    final families = <FlowerFamily, int>{};
    for (final (i, item) in _items.indexed) {
      families.putIfAbsent(flowerFamily(_colours[item.id]), () => i);
    }
    final now = flowerFamily(_colours[open.id]);
    return Column(
      key: const ValueKey('studio-bloom'),
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        LayoutBuilder(
          builder: (context, box) {
            final side = math.min(box.maxWidth, widget.node.showcase!.height);
            final middle = Offset(side / 2, side / 2);
            return Center(
              child: SizedBox.square(
                dimension: side,
                child: Semantics(
                  label: context.l10n.showcaseTurnHint,
                  value: open.title,
                  onIncrease: () => _to((_index + 1) % _items.length),
                  onDecrease: () =>
                      _to((_index - 1 + _items.length) % _items.length),
                  increasedValue: _items[(_index + 1) % _items.length].title,
                  decreasedValue:
                      _items[(_index - 1 + _items.length) % _items.length]
                          .title,
                  child: GestureDetector(
                    behavior: HitTestBehavior.opaque,
                    // Sideways only, so the page still scrolls under a thumb.
                    onHorizontalDragStart: (d) {
                      _settle.stop();
                      _grip = (d.localPosition - middle).direction;
                    },
                    onHorizontalDragUpdate: (d) {
                      final at = (d.localPosition - middle).direction;
                      var by = at - (_grip ?? at);
                      if (by > math.pi) by -= 2 * math.pi;
                      if (by < -math.pi) by += 2 * math.pi;
                      _grip = at;
                      setState(() => _turn += by);
                    },
                    onHorizontalDragEnd: (d) {
                      _grip = null;
                      _to(_index);
                    },
                    onHorizontalDragCancel: () => _grip = null,
                    onTapUp: (d) {
                      final from = d.localPosition - middle;
                      if (from.distance < side * 0.24) {
                        runPageAction(context, ref, open.action);
                        return;
                      }
                      final angle = from.direction + math.pi / 2 - _turn;
                      final n = _items.length;
                      _to(((angle / _step).round() % n + n) % n);
                    },
                    child: Stack(
                      alignment: Alignment.center,
                      children: [
                        Positioned.fill(
                          child: CustomPaint(
                            painter: _BloomPainter(
                              colours: [
                                for (final i in _items)
                                  _colours[i.id] ??
                                      (dark
                                          ? const Color(0xFF3A4A40)
                                          : const Color(0xFFDCE4DA)),
                              ],
                              turn: _turn,
                              pointer: widget.accent,
                              middle: dark
                                  ? const Color(0xFF16211B)
                                  : const Color(0xFFFCFDFA),
                            ),
                          ),
                        ),
                        SizedBox.square(
                          dimension: side * 0.42,
                          child: Padding(
                            padding: const EdgeInsets.all(6),
                            child: FlowerPicture(
                              key: ValueKey('bloom-${open.id}'),
                              url: open.imageUrl,
                              semanticLabel: open.title,
                              whole: BorderRadius.circular(side),
                              padding: const EdgeInsets.all(8),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            );
          },
        ),
        const SizedBox(height: 10),
        _OpenCard(
          node: widget.node,
          scope: widget.scope,
          entry: open,
          colour: widget.node.showcase!.facts ? _name(context, now) : null,
        ),
        if (families.length > 1) ...[
          const SizedBox(height: 14),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                for (final f in [
                  now,
                  ...FlowerFamily.values.where((f) => f != now),
                ])
                  if (families[f] case final first?)
                    Padding(
                      padding: const EdgeInsetsDirectional.only(end: 8),
                      child: Semantics(
                        button: true,
                        selected: f == now,
                        child: Material(
                          color: f == now
                              ? ink
                              : (dark
                                    ? Colors.white.withValues(alpha: 0.08)
                                    : Colors.white),
                          borderRadius: BorderRadius.circular(24),
                          child: InkWell(
                            key: ValueKey('bloom-${f.name}'),
                            borderRadius: BorderRadius.circular(24),
                            onTap: () => _to(first),
                            child: Padding(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 14,
                                vertical: 11,
                              ),
                              child: Row(
                                children: [
                                  Container(
                                    width: 13,
                                    height: 13,
                                    decoration: BoxDecoration(
                                      color: _swatch[f],
                                      shape: BoxShape.circle,
                                      border: Border.all(
                                        color: ink.withValues(alpha: 0.2),
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 7),
                                  Text(
                                    _name(context, f),
                                    style: TextStyle(
                                      fontSize: 13,
                                      fontWeight: FontWeight.w600,
                                      color: f == now ? inkOn(ink) : ink,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
              ],
            ),
          ),
        ],
      ],
    );
  }
}

/// The flower: a group of petals for each product in its colour, the open
/// one's the longest under the pointer, and the round middle.
class _BloomPainter extends CustomPainter {
  _BloomPainter({
    required this.colours,
    required this.turn,
    required this.pointer,
    required this.middle,
  });

  final List<Color> colours;
  final double turn;
  final Color pointer;
  final Color middle;

  @override
  void paint(Canvas canvas, Size size) {
    final r = size.width / 2;
    final inner = r * 0.44;
    final n = colours.length;
    final each = math.max(1, (88 / n).round());
    final step = 2 * math.pi / n;
    canvas
      ..save()
      ..translate(r, r);
    for (var i = 0; i < n; i++) {
      // How near this product is to the pointer, 0 to 1.
      var off = (turn + i * step) % (2 * math.pi);
      if (off > math.pi) off -= 2 * math.pi;
      final near = (1 - (off.abs() / step)).clamp(0.0, 1.0);
      for (var k = 0; k < each; k++) {
        final a = turn + i * step + (k - (each - 1) / 2) * step / each;
        final seed = ((i * 37 + k * 53) % 19) / 19;
        final length = r * (0.70 + seed * 0.26 + near * 0.02) - 10;
        final wide = math.min(9.0, inner * step / each * 1.15);
        final c = HSLColor.fromColor(colours[i]);
        final shade = c
            .withLightness(
              (c.lightness + (seed - 0.5) * 0.12).clamp(0.12, 0.93),
            )
            .toColor();
        canvas
          ..save()
          ..rotate(a)
          ..drawPath(
            Path()
              ..moveTo(0, -inner)
              ..cubicTo(wide, -length * 0.66, wide * 0.8, -length, 0, -length)
              ..cubicTo(-wide * 0.7, -length, -wide, -length * 0.72, 0, -inner),
            Paint()..color = shade,
          )
          ..restore();
      }
    }
    canvas
      ..drawCircle(Offset.zero, inner, Paint()..color = middle)
      ..drawPath(
        Path()
          ..moveTo(-9, -r)
          ..lineTo(9, -r)
          ..lineTo(0, -r + 12)
          ..close(),
        Paint()..color = pointer,
      )
      ..restore();
  }

  @override
  bool shouldRepaint(_BloomPainter old) => true;
}
