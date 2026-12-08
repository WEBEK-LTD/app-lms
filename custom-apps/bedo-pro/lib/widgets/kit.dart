import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../core/data/models.dart';
import '../core/data/repository.dart';
import '../core/l10n/strings.dart';
import '../core/motion.dart';
import '../core/theme/tokens.dart';
import '../core/theme/type.dart';

/// A Material Symbols Rounded icon at the app's weight.
class Glyph extends StatelessWidget {
  const Glyph(this.icon, {super.key, this.size = 22, this.color, this.fill = false, this.weight = 450, this.mirror = false});
  final IconData icon;
  final double size;
  final Color? color;
  final bool fill;
  final double weight;

  /// Arrows point the other way in Arabic.
  final bool mirror;

  @override
  Widget build(BuildContext context) {
    final i = Icon(icon, size: size, color: color ?? context.palette.ink, fill: fill ? 1 : 0, weight: weight, opticalSize: size.clamp(20, 48));
    return mirror && context.isRtl ? Transform.flip(flipX: true, child: i) : i;
  }
}

/// Anything tappable: it gives under the finger, and the phone answers with a tick.
class Pressable extends StatefulWidget {
  const Pressable({super.key, required this.child, required this.onTap, this.semantics, this.scale = 0.97});
  final Widget child;
  final VoidCallback? onTap;
  final String? semantics;
  final double scale;

  @override
  State<Pressable> createState() => _PressableState();
}

class _PressableState extends State<Pressable> {
  bool _down = false;

  void _set(bool v) {
    if (widget.onTap != null && _down != v) setState(() => _down = v);
  }

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: widget.onTap != null,
      label: widget.semantics,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTapDown: (_) => _set(true),
        onTapUp: (_) => _set(false),
        onTapCancel: () => _set(false),
        onTap: widget.onTap == null
            ? null
            : () {
                Haptics.tap();
                widget.onTap!();
              },
        child: AnimatedScale(
          scale: _down ? widget.scale : 1,
          duration: Motion.quick,
          curve: Motion.enter,
          child: AnimatedOpacity(opacity: _down ? 0.9 : 1, duration: Motion.quick, child: widget.child),
        ),
      ),
    );
  }
}

/// A block that breathes while its content is on its way. Flat colour, no sweep.
class Skeleton extends StatefulWidget {
  const Skeleton({super.key, this.width, this.height = 16, this.radius = 10});
  final double? width;
  final double height;
  final double radius;

  @override
  State<Skeleton> createState() => _SkeletonState();
}

class _SkeletonState extends State<Skeleton> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 1100))..repeat(reverse: true);

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final still = Motion.reduced(context);
    return AnimatedBuilder(
      animation: _c,
      builder: (context, _) => Container(
        width: widget.width,
        height: widget.height,
        decoration: BoxDecoration(
          color: p.skeleton.withValues(alpha: still ? 1 : 0.55 + 0.45 * Curves.easeInOut.transform(_c.value)),
          borderRadius: BorderRadius.circular(widget.radius),
        ),
      ),
    );
  }
}

/// A photo of the academy or a course: fades in over a quiet block; when it
/// can't load, the crest on navy stands in.
class PhotoBox extends StatelessWidget {
  const PhotoBox(this.photo, {super.key, this.fit = BoxFit.cover, this.alignment = Alignment.center, this.semantics});
  final Photo? photo;
  final BoxFit fit;
  final Alignment alignment;
  final String? semantics;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final fallback = ColoredBox(
      color: p.navyBlock,
      child: Center(
        child: FractionallySizedBox(widthFactor: 0.28, child: Opacity(opacity: 0.35, child: Image.asset('assets/photos/crest.png'))),
      ),
    );
    final ph = photo;
    if (ph == null) return fallback;
    Widget frame(BuildContext context, Widget child, int? frame, bool sync) =>
        sync ? child : AnimatedOpacity(opacity: frame == null ? 0 : 1, duration: Motion.medium, curve: Motion.enter, child: child);
    final image = ph.isAsset
        ? Image.asset(ph.path, fit: fit, alignment: alignment, frameBuilder: frame, errorBuilder: (_, _, _) => fallback, semanticLabel: semantics)
        : Image.network(ph.path, fit: fit, alignment: alignment, frameBuilder: frame, errorBuilder: (_, _, _) => fallback, semanticLabel: semantics);
    return Stack(
      fit: StackFit.expand,
      children: [
        ColoredBox(color: p.skeleton),
        image,
      ],
    );
  }
}

/// A flat veil of the brand's night navy over a photo, so white words read on
/// it. One even tone: no gradient.
class Veil extends StatelessWidget {
  const Veil({super.key, this.strength = 0.42});
  final double strength;

  @override
  Widget build(BuildContext context) => ColoredBox(color: const Color(0xFF061B30).withValues(alpha: strength));
}

/// Small capitals over a section.
class Kicker extends StatelessWidget {
  const Kicker(this.text, {super.key, this.color});
  final String text;
  final Color? color;

  @override
  Widget build(BuildContext context) => Text(context.type.caps(text), style: context.type.kicker.copyWith(color: color ?? context.palette.accentText));
}

/// A section's head: its kicker, its line, and maybe a link at the end.
class SectionHead extends StatelessWidget {
  const SectionHead({
    super.key,
    required this.kicker,
    required this.title,
    this.action,
    this.onAction,
    this.padding = const EdgeInsets.fromLTRB(Space.gutter, Space.section, Space.gutter, Space.l),
  });
  final String kicker;
  final String title;
  final String? action;
  final VoidCallback? onAction;
  final EdgeInsets padding;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Padding(
      padding: padding,
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Kicker(kicker),
                const SizedBox(height: Space.s),
                Text(title, style: context.type.title.copyWith(color: p.ink)),
              ],
            ),
          ),
          if (action != null)
            Pressable(
              onTap: onAction,
              child: Padding(
                padding: const EdgeInsets.only(bottom: 3, left: Space.m),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(action!, style: context.type.label.copyWith(color: p.ink)),
                    const SizedBox(width: 4),
                    Glyph(Symbols.arrow_forward_rounded, size: 18, color: p.ink, mirror: true),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// The one red button of a screen.
class RedButton extends StatelessWidget {
  const RedButton({super.key, required this.label, required this.onTap, this.icon = Symbols.arrow_forward_rounded, this.busy = false, this.expand = true});
  final String label;
  final VoidCallback? onTap;
  final IconData? icon;
  final bool busy;
  final bool expand;

  @override
  Widget build(BuildContext context) {
    final content = AnimatedSwitcher(
      duration: Motion.quick,
      child: busy
          ? const SizedBox(
              key: ValueKey('busy'),
              width: 22,
              height: 22,
              child: CircularProgressIndicator(strokeWidth: 2.4, color: Colors.white),
            )
          : Row(
              key: const ValueKey('label'),
              mainAxisSize: MainAxisSize.min,
              children: [
                Flexible(
                  child: Text(
                    label,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: context.type.label.copyWith(color: Colors.white, fontSize: 15.5),
                  ),
                ),
                if (icon != null) ...[
                  const SizedBox(width: 10),
                  Glyph(icon!, size: 20, color: Colors.white, mirror: icon != Symbols.play_arrow_rounded, weight: 500),
                ],
              ],
            ),
    );
    return Pressable(
      onTap: busy ? null : onTap,
      semantics: label,
      child: Container(
        height: 56,
        width: expand ? double.infinity : null,
        padding: const EdgeInsets.symmetric(horizontal: 24),
        alignment: Alignment.center,
        decoration: BoxDecoration(color: onTap == null ? Brand.red.withValues(alpha: 0.45) : Brand.red, borderRadius: BorderRadius.circular(Corner.button)),
        child: content,
      ),
    );
  }
}

/// A quiet button: an outline (on navy, a white one).
class LineButton extends StatelessWidget {
  const LineButton({super.key, required this.label, required this.onTap, this.onNavy = false, this.expand = true});
  final String label;
  final VoidCallback? onTap;
  final bool onNavy;
  final bool expand;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final c = onNavy ? Colors.white : p.ink;
    return Pressable(
      onTap: onTap,
      semantics: label,
      child: Container(
        height: 56,
        width: expand ? double.infinity : null,
        padding: const EdgeInsets.symmetric(horizontal: 22),
        alignment: Alignment.center,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(Corner.button),
          border: Border.all(color: onNavy ? Colors.white.withValues(alpha: 0.35) : p.line, width: 1.4),
        ),
        child: Text(
          label,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: context.type.label.copyWith(color: c, fontSize: 15.5),
        ),
      ),
    );
  }
}

/// How far through a course: a thin ring with a round end.
class ProgressRing extends StatelessWidget {
  const ProgressRing({super.key, required this.value, this.size = 56, this.stroke = 5, this.color, this.track, this.child});
  final double value;
  final double size;
  final double stroke;
  final Color? color;
  final Color? track;
  final Widget? child;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: value.clamp(0, 1)),
      duration: Motion.of(context, const Duration(milliseconds: 900)),
      curve: Motion.enter,
      builder: (context, v, _) => SizedBox(
        width: size,
        height: size,
        child: CustomPaint(
          painter: _RingPainter(v, stroke, color ?? Brand.red, track ?? p.line),
          child: Center(child: child),
        ),
      ),
    );
  }
}

class _RingPainter extends CustomPainter {
  _RingPainter(this.v, this.stroke, this.color, this.track);
  final double v;
  final double stroke;
  final Color color;
  final Color track;

  @override
  void paint(Canvas canvas, Size size) {
    final r = Rect.fromLTWH(stroke / 2, stroke / 2, size.width - stroke, size.height - stroke);
    final base = Paint()
      ..color = track
      ..style = PaintingStyle.stroke
      ..strokeWidth = stroke;
    canvas.drawArc(r, 0, math.pi * 2, false, base);
    if (v <= 0) return;
    canvas.drawArc(
      r,
      -math.pi / 2,
      math.pi * 2 * v,
      false,
      base
        ..color = color
        ..strokeCap = StrokeCap.round,
    );
  }

  @override
  bool shouldRepaint(_RingPainter o) => o.v != v || o.color != color || o.track != track;
}

/// A thin bar of how far.
class ProgressLine extends StatelessWidget {
  const ProgressLine({super.key, required this.value, this.color, this.track, this.height = 4});
  final double value;
  final Color? color;
  final Color? track;
  final double height;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return ClipRRect(
      borderRadius: BorderRadius.circular(height),
      child: SizedBox(
        height: height,
        child: Stack(
          children: [
            Positioned.fill(child: ColoredBox(color: track ?? p.line)),
            TweenAnimationBuilder<double>(
              tween: Tween(begin: 0, end: value.clamp(0, 1)),
              duration: Motion.of(context, const Duration(milliseconds: 900)),
              curve: Motion.enter,
              builder: (context, v, _) => FractionallySizedBox(
                widthFactor: v,
                alignment: AlignmentDirectional.centerStart,
                child: DecoratedBox(
                  decoration: BoxDecoration(color: color ?? Brand.red, borderRadius: BorderRadius.circular(height)),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// An empty list or a problem, designed: a ringed icon, what happened, what to do.
class StateView extends StatelessWidget {
  const StateView({super.key, required this.icon, required this.title, required this.line, this.action, this.onAction, this.tone});
  final IconData icon;
  final String title;
  final String line;
  final String? action;
  final VoidCallback? onAction;
  final Color? tone;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final c = tone ?? p.skyText;
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 36, vertical: 40),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Stack(
            alignment: Alignment.center,
            children: [
              Container(
                width: 108,
                height: 108,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  border: Border.all(color: p.line, width: 1.2),
                ),
              ),
              Container(
                width: 76,
                height: 76,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: p.surface,
                  border: Border.all(color: p.line),
                ),
              ),
              Glyph(icon, size: 32, color: c, weight: 400),
            ],
          ),
          const SizedBox(height: Space.xl),
          Text(
            title,
            textAlign: TextAlign.center,
            style: context.type.heading.copyWith(color: p.ink, fontSize: 19),
          ),
          const SizedBox(height: Space.s),
          Text(
            line,
            textAlign: TextAlign.center,
            style: context.type.small.copyWith(color: p.muted, fontSize: 14),
          ),
          if (action != null) ...[const SizedBox(height: Space.xl), LineButton(label: action!, onTap: onAction, expand: false)],
        ],
      ),
    );
  }
}

/// The academy's crest.
class Crest extends StatelessWidget {
  const Crest({super.key, this.size = 40});
  final double size;

  @override
  Widget build(BuildContext context) {
    final asset = Image.asset('assets/photos/crest.png', width: size, height: size, fit: BoxFit.contain, semanticLabel: 'Australian Dental Academy');
    // The logo set in Studio, when there is one (the crest while it loads or if it can't).
    final logo = Brand.logoUrl;
    if (logo == null) return asset;
    return Image.network(logo, width: size, height: size, fit: BoxFit.contain, semanticLabel: 'Australian Dental Academy', errorBuilder: (_, _, _) => asset);
  }
}

/// A person's initials in a ring (no stock face stands in for anyone).
class Monogram extends StatelessWidget {
  const Monogram({super.key, required this.initials, this.size = 44, this.onNavy = false});
  final String initials;
  final double size;
  final bool onNavy;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Container(
      width: size,
      height: size,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        color: onNavy ? Colors.white.withValues(alpha: 0.08) : p.skyTint,
        border: Border.all(color: onNavy ? Colors.white.withValues(alpha: 0.3) : p.line),
      ),
      child: Text(initials, style: context.type.numeral(size * 0.36).copyWith(color: onNavy ? Colors.white : p.skyText, letterSpacing: 0.5)),
    );
  }
}

/// A card's surface: flat, one hairline, a soft shadow below.
BoxDecoration cardDecoration(Palette p, {double radius = Corner.card, Color? color}) => BoxDecoration(
  color: color ?? p.surface,
  borderRadius: BorderRadius.circular(radius),
  border: Border.all(color: p.line),
  boxShadow: p.isDark ? null : [BoxShadow(color: p.shadow, blurRadius: 24, offset: const Offset(0, 10), spreadRadius: -12)],
);

/// What a failed request means to the student: offline, or a problem on the academy's side.
String problemTitle(Object e, S s) => e is ApiProblem && e.offline ? s.offlineTitle : s.somethingWrong;
String problemLine(Object e, S s) => e is ApiProblem && e.offline ? s.offline : s.tryAgainLater;
