import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../core/theme/app_icons.dart';
import 'road_look.dart';

/// Whether the phone asks for no motion.
bool roadStill(BuildContext context) => MediaQuery.disableAnimationsOf(context);

/// Whether the words are large enough to need a bar's whole width.
bool roadLarge(BuildContext context) =>
    MediaQuery.textScalerOf(context).scale(10) > 12.5;

/// Where a tab's page ends: clear of the bar and its round switch.
double roadEnd(BuildContext context) =>
    MediaQuery.paddingOf(context).bottom + 16;

/// 302 A wide bar that comes in from the side the language starts at and
/// ends round: the look's one shape. It drives in when it first shows, and
/// again when [replay] changes (a new job arriving).
class RoadLine extends StatelessWidget {
  const RoadLine({
    super.key,
    required this.color,
    required this.child,
    this.trailing,
    this.width = 0.86,
    this.minHeight = 76,
    this.onTap,
    this.replay,
    this.delay = 0,
    this.semanticLabel,
  });

  final Color color;
  final Widget child;
  final Widget? trailing;

  /// How much of the screen it crosses.
  final double width;
  final double minHeight;
  final VoidCallback? onTap;
  final Object? replay;

  /// Its place among the bars that drive in together: each starts a little
  /// after the one above it.
  final int delay;
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    final rtl = Directionality.of(context) == TextDirection.rtl;
    final shape = BorderRadiusDirectional.horizontal(
      end: Radius.circular(minHeight / 2),
    ).resolve(Directionality.of(context));
    Widget bar = Material(
      color: color,
      borderRadius: shape,
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: ConstrainedBox(
          constraints: BoxConstraints(minHeight: minHeight),
          child: Padding(
            padding: EdgeInsetsDirectional.fromSTEB(
              22,
              10,
              minHeight * 0.34,
              10,
            ),
            child: trailing == null
                ? Align(
                    alignment: AlignmentDirectional.centerStart,
                    heightFactor: 1,
                    child: child,
                  )
                : RoadPair(trailing: trailing!, child: child),
          ),
        ),
      ),
    );
    if (semanticLabel != null) {
      bar = Semantics(
        button: onTap != null,
        label: semanticLabel,
        excludeSemantics: true,
        onTap: onTap,
        child: bar,
      );
    }
    return Align(
      alignment: AlignmentDirectional.centerStart,
      child: FractionallySizedBox(
        widthFactor: roadLarge(context) ? 0.96 : width,
        child: roadStill(context)
            ? bar
            : TweenAnimationBuilder<double>(
                key: ValueKey(replay),
                tween: Tween(begin: 0, end: 1),
                duration: Duration(milliseconds: 420 + 90 * delay),
                curve: Interval(
                  90 * delay / (420 + 90 * delay),
                  1,
                  curve: Curves.easeOutCubic,
                ),
                builder: (context, t, child) => FractionalTranslation(
                  translation: Offset((rtl ? 1 : -1) * (1 - t), 0),
                  child: child,
                ),
                child: bar,
              ),
      ),
    );
  }
}

/// Words and their figure at the other end of the line; with very large
/// words, the figure under them.
class RoadPair extends StatelessWidget {
  const RoadPair({super.key, required this.child, required this.trailing});

  final Widget child;
  final Widget trailing;

  @override
  Widget build(BuildContext context) => roadLarge(context)
      ? Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: [
            child,
            const SizedBox(height: 4),
            Align(alignment: AlignmentDirectional.centerEnd, child: trailing),
          ],
        )
      : LayoutBuilder(
          builder: (context, box) => Row(
            children: [
              Expanded(child: child),
              const SizedBox(width: 12),
              ConstrainedBox(
                constraints: BoxConstraints(maxWidth: box.maxWidth * 0.62),
                child: trailing,
              ),
            ],
          ),
        );
}

/// A number set to be read at arm's length, counting up to its value the
/// first time and on to a new one.
class RoadNumber extends StatelessWidget {
  const RoadNumber(
    this.value, {
    super.key,
    required this.color,
    this.size = 36,
    this.unit,
    this.format,
  });

  final double value;
  final Color color;
  final double size;
  final String? unit;
  final String Function(double value)? format;

  @override
  Widget build(BuildContext context) {
    final write = format ?? (v) => v.round().toString();
    Widget text(double v) =>
        RoadFigure(write(v), color: color, size: size, unit: unit);
    if (roadStill(context)) return text(value);
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: value),
      duration: const Duration(milliseconds: 700),
      curve: Curves.easeOutCubic,
      builder: (context, v, _) => text(v),
    );
  }
}

/// A large figure with its small unit, on one line: smaller rather than cut.
class RoadFigure extends StatelessWidget {
  const RoadFigure(
    this.text, {
    super.key,
    required this.color,
    this.size = 36,
    this.unit,
  });

  final String text;
  final Color color;
  final double size;
  final String? unit;

  @override
  Widget build(BuildContext context) => FittedBox(
    fit: BoxFit.scaleDown,
    alignment: AlignmentDirectional.centerEnd,
    child: Text.rich(
      TextSpan(
        text: text,
        children: [
          if (unit != null)
            TextSpan(
              text: ' $unit',
              style: TextStyle(
                fontSize: math.max(14, size * 0.38),
                fontWeight: FontWeight.w700,
              ),
            ),
        ],
      ),
      maxLines: 1,
      style: TextStyle(
        fontSize: size,
        fontWeight: FontWeight.w800,
        height: 1.2,
        color: color,
      ),
    ),
  );
}

/// The look's button: a full pill, 60 high at least.
class RoadButton extends StatelessWidget {
  const RoadButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.icon,
    this.color = Road.ember,
    this.ink = Road.onEmber,
    this.loading = false,
  });

  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;
  final Color color;
  final Color ink;
  final bool loading;

  @override
  Widget build(BuildContext context) => FilledButton(
    onPressed: loading ? null : onPressed,
    style: FilledButton.styleFrom(
      backgroundColor: color,
      foregroundColor: ink,
      disabledBackgroundColor: color.withValues(alpha: 0.55),
      disabledForegroundColor: ink.withValues(alpha: 0.75),
      minimumSize: const Size.fromHeight(60),
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
      shape: const StadiumBorder(),
    ),
    child: loading
        ? SizedBox.square(
            dimension: 24,
            child: CircularProgressIndicator(
              strokeWidth: 3,
              color: ink,
              semanticsLabel: label,
            ),
          )
        : Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              if (icon != null) ...[
                AppIcon(icon!, size: 24, color: ink, filled: true),
                const SizedBox(width: 8),
              ],
              Flexible(
                child: Text(
                  label,
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w700,
                    height: 1.4,
                  ),
                ),
              ),
            ],
          ),
  );
}

/// Sliding to confirm a step, so a bump on the road never does: the knob
/// goes along the bar in the reading direction and lets go at its end. A
/// screen reader's double tap confirms too.
class RoadSlide extends StatefulWidget {
  const RoadSlide({
    super.key,
    required this.label,
    required this.onConfirm,
    this.loading = false,
  });

  final String label;
  final VoidCallback onConfirm;
  final bool loading;

  @override
  State<RoadSlide> createState() => _RoadSlideState();
}

class _RoadSlideState extends State<RoadSlide>
    with SingleTickerProviderStateMixin {
  static const _height = 76.0;
  static const _gap = 7.0;
  static const _knob = _height - _gap * 2;

  late final _at = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 260),
  );

  @override
  void didUpdateWidget(RoadSlide old) {
    super.didUpdateWidget(old);
    // The step is done, or it failed: ready for the next one.
    if ((old.loading && !widget.loading) || old.label != widget.label) {
      _back();
    }
  }

  @override
  void dispose() {
    _at.dispose();
    super.dispose();
  }

  void _back() =>
      roadStill(context) ? _at.value = 0 : _at.animateTo(0).ignore();

  void _end() {
    if (_at.value > 0.82) {
      _at.value = 1;
      HapticFeedback.mediumImpact();
      widget.onConfirm();
    } else {
      _back();
    }
  }

  @override
  Widget build(BuildContext context) {
    final rtl = Directionality.of(context) == TextDirection.rtl;
    return Semantics(
      button: true,
      enabled: !widget.loading,
      label: widget.label,
      onTap: widget.loading ? null : widget.onConfirm,
      excludeSemantics: true,
      child: LayoutBuilder(
        builder: (context, box) {
          final run = box.maxWidth - _knob - _gap * 2;
          return GestureDetector(
            behavior: HitTestBehavior.opaque,
            onHorizontalDragUpdate: widget.loading
                ? null
                : (d) => _at.value += (rtl ? -d.delta.dx : d.delta.dx) / run,
            onHorizontalDragEnd: widget.loading ? null : (_) => _end(),
            onHorizontalDragCancel: widget.loading ? null : _back,
            child: Container(
              constraints: const BoxConstraints(minHeight: _height),
              decoration: BoxDecoration(
                color: Road.ember,
                borderRadius: BorderRadius.circular(_height / 2),
              ),
              child: AnimatedBuilder(
                animation: _at,
                builder: (context, _) => Stack(
                  alignment: AlignmentDirectional.centerStart,
                  children: [
                    Padding(
                      padding: const EdgeInsetsDirectional.fromSTEB(
                        _knob + _gap + 12,
                        10,
                        22,
                        10,
                      ),
                      child: Center(
                        child: Opacity(
                          opacity: (1 - _at.value * 1.6).clamp(0, 1),
                          child: Text(
                            widget.label,
                            textAlign: TextAlign.center,
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w800,
                              height: 1.35,
                              color: Road.onEmber,
                            ),
                          ),
                        ),
                      ),
                    ),
                    PositionedDirectional(
                      start: _gap + run * _at.value,
                      child: Container(
                        width: _knob,
                        height: _knob,
                        decoration: const BoxDecoration(
                          color: Road.onEmber,
                          shape: BoxShape.circle,
                        ),
                        alignment: Alignment.center,
                        child: widget.loading
                            ? const SizedBox.square(
                                dimension: 26,
                                child: CircularProgressIndicator(
                                  strokeWidth: 3,
                                  color: Road.ember,
                                ),
                              )
                            : AppIcon(
                                _at.value > 0.82
                                    ? AppIcons.check
                                    : AppIcons.slide,
                                size: 36,
                                color: Road.night.ink,
                              ),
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
  }
}

/// One day or more of the chart.
typedef RoadBar = ({double value, String? label, String semantics});

/// Deliveries or cash by day, the last one in Ember: bars growing up from
/// the road.
class RoadBars extends StatelessWidget {
  const RoadBars({super.key, required this.bars, this.height = 90});

  final List<RoadBar> bars;
  final double height;

  @override
  Widget build(BuildContext context) {
    final road = Road.of(context);
    final top = bars.fold<double>(0, (m, b) => math.max(m, b.value));
    final tight = bars.length > 10;
    Widget chart(double t) => Row(
      crossAxisAlignment: CrossAxisAlignment.end,
      children: [
        for (final (i, bar) in bars.indexed) ...[
          if (i > 0) SizedBox(width: tight ? 3 : 7),
          Expanded(
            child: Semantics(
              label: bar.semantics,
              excludeSemantics: true,
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    // A day without anything is still a day: a thin line.
                    height: top == 0
                        ? 4
                        : math.max(4, height * t * bar.value / top),
                    decoration: BoxDecoration(
                      color: i == bars.length - 1 ? Road.ember : road.idle,
                      borderRadius: BorderRadius.circular(tight ? 3 : 8),
                    ),
                  ),
                  if (bar.label != null) ...[
                    const SizedBox(height: 4),
                    FittedBox(
                      child: Text(
                        bar.label!,
                        maxLines: 1,
                        style: TextStyle(
                          fontSize: 12.5,
                          height: 1.4,
                          fontWeight: FontWeight.w600,
                          color: road.soft,
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ),
        ],
      ],
    );
    if (roadStill(context)) return chart(1);
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: const Duration(milliseconds: 600),
      curve: Curves.easeOutCubic,
      builder: (context, t, _) => chart(t),
    );
  }
}

/// 302 The speed lines of the icon as a scene: they run while [moving] (on
/// duty, opening), and stand still off duty or when the phone asks for no
/// motion. Always on Midnight.
class RoadScene extends StatefulWidget {
  const RoadScene({
    super.key,
    required this.height,
    this.moving = false,
    this.mark = false,
    this.top,
    this.child,
  });

  /// The room the scene already has above its first line.
  static const clear = 16.0;

  final double height;
  final bool moving;

  /// The "y." drawn at the end of the lines.
  final bool mark;

  /// The lines fill the scene from here down; without it they are in its
  /// upper half, over the words.
  final double? top;
  final Widget? child;

  @override
  State<RoadScene> createState() => _RoadSceneState();
}

class _RoadSceneState extends State<RoadScene>
    with SingleTickerProviderStateMixin {
  late final _run = AnimationController(
    vsync: this,
    duration: const Duration(seconds: 6),
  );

  void _sync() {
    if (widget.moving && !roadStill(context)) {
      if (!_run.isAnimating) _run.repeat();
    } else {
      _run.stop();
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _sync();
  }

  @override
  void didUpdateWidget(RoadScene old) {
    super.didUpdateWidget(old);
    _sync();
  }

  @override
  void dispose() {
    _run.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    // The lines and the words start under the phone's status bar and its
    // camera; the Midnight goes up behind them.
    final bar = widget.top == null
        ? math.max(0.0, MediaQuery.paddingOf(context).top - RoadScene.clear)
        : 0.0;
    return ColoredBox(
      color: Road.night.ground,
      child: ConstrainedBox(
        constraints: BoxConstraints(minHeight: widget.height + bar),
        child: Stack(
          children: [
            Positioned.fill(
              top: bar,
              child: ExcludeSemantics(
                child: RepaintBoundary(
                  child: CustomPaint(
                    painter: _LinesPainter(
                      _run,
                      rtl: Directionality.of(context) == TextDirection.rtl,
                      lit: widget.moving,
                      mark: widget.mark,
                      top: widget.top,
                      height: widget.height,
                    ),
                  ),
                ),
              ),
            ),
            SizedBox(height: widget.height + bar, width: double.infinity),
            if (widget.child case final child?)
              Padding(
                padding: EdgeInsets.only(top: bar),
                child: child,
              ),
          ],
        ),
      ),
    );
  }
}

class _LinesPainter extends CustomPainter {
  _LinesPainter(
    this.run, {
    required this.rtl,
    required this.lit,
    required this.mark,
    required this.height,
    this.top,
  }) : super(repaint: run);

  final Animation<double> run;
  final bool rtl;
  final bool lit;
  final bool mark;
  final double? top;

  /// The scene's own height: it grows with very large words, the lines
  /// don't.
  final double height;

  // Where each line is (parts of the height), how thick and how far it
  // reaches (parts of the width), and how many times it goes in and out in
  // one run (whole numbers, so the run joins its start).
  static const _lines = [
    (y: 0.16, thick: 0.115, reach: 0.44, turns: 2),
    (y: 0.33, thick: 0.115, reach: 0.72, turns: 1),
    (y: 0.50, thick: 0.115, reach: 0.34, turns: 3),
  ];

  @override
  void paint(Canvas canvas, Size size) {
    final tall = height == 0 ? size.height : height;
    canvas.save();
    if (rtl) {
      canvas
        ..translate(size.width, 0)
        ..scale(-1, 1);
    }
    final night = Road.night;
    final colors = lit
        ? [Road.ember, night.bar, night.steel]
        : [night.raised, night.idle, night.raised];
    for (final (i, line) in _lines.indexed) {
      final swing =
          math.sin((run.value * line.turns + i * 0.21) * 2 * math.pi) * 0.06;
      final from = top;
      final room = tall - (from ?? 0);
      final h = from == null ? tall * line.thick : room * 0.22;
      final y = from == null ? tall * line.y : from + room * (0.17 + 0.29 * i);
      final end = size.width * (line.reach + (lit ? swing : 0));
      canvas.drawRRect(
        RRect.fromLTRBAndCorners(
          0,
          y - h / 2,
          end,
          y + h / 2,
          topRight: Radius.circular(h / 2),
          bottomRight: Radius.circular(h / 2),
        ),
        Paint()..color = colors[i],
      );
    }
    canvas.restore();
    if (mark) {
      // The "y." reads left to right in every language.
      final scale = tall * 0.4 / 675;
      final width = 660 * scale;
      canvas
        ..save()
        ..translate(
          rtl ? size.width * 0.07 : size.width * 0.93 - width,
          tall * 0.14 + 522 * scale,
        )
        ..scale(scale)
        ..drawPath(_y, Paint()..color = night.ink)
        ..drawPath(_dot, Paint()..color = Road.ember)
        ..restore();
    }
  }

  @override
  bool shouldRepaint(_LinesPainter old) =>
      old.rtl != rtl ||
      old.lit != lit ||
      old.mark != mark ||
      old.top != top ||
      old.height != height;

  // brand/icon/yallapp-courier-icon-square.svg.
  static final _y = Path()
    ..moveTo(224.0, 153.0)
    ..quadraticBezierTo(190.0, 153.0, 153.5, 146.5)
    ..quadraticBezierTo(117.0, 140.0, 83.0, 125.5)
    ..quadraticBezierTo(49.0, 111.0, 22.0, 89.0)
    ..lineTo(63.0, -30.0)
    ..quadraticBezierTo(95.0, 6.0, 137.5, 20.5)
    ..quadraticBezierTo(180.0, 35.0, 219.0, 35.0)
    ..quadraticBezierTo(276.0, 35.0, 311.0, 11.0)
    ..quadraticBezierTo(346.0, -13.0, 362.5, -56.0)
    ..quadraticBezierTo(379.0, -99.0, 379.0, -156.0)
    ..lineTo(384.0, -262.0)
    ..lineTo(375.0, -262.0)
    ..quadraticBezierTo(370.0, -187.0, 347.0, -140.5)
    ..quadraticBezierTo(324.0, -94.0, 287.5, -73.0)
    ..quadraticBezierTo(251.0, -52.0, 204.0, -52.0)
    ..quadraticBezierTo(146.0, -52.0, 108.5, -81.5)
    ..quadraticBezierTo(71.0, -111.0, 53.0, -168.0)
    ..quadraticBezierTo(35.0, -225.0, 35.0, -306.0)
    ..lineTo(35.0, -522.0)
    ..lineTo(161.0, -522.0)
    ..lineTo(161.0, -336.0)
    ..quadraticBezierTo(161.0, -247.0, 182.5, -205.0)
    ..quadraticBezierTo(204.0, -163.0, 252.0, -163.0)
    ..quadraticBezierTo(278.0, -163.0, 298.5, -176.0)
    ..quadraticBezierTo(319.0, -189.0, 333.5, -214.5)
    ..quadraticBezierTo(348.0, -240.0, 355.5, -279.0)
    ..quadraticBezierTo(363.0, -318.0, 363.0, -369.0)
    ..lineTo(363.0, -522.0)
    ..lineTo(489.0, -522.0)
    ..lineTo(489.0, -152.0)
    ..quadraticBezierTo(489.0, -109.0, 481.0, -65.0)
    ..quadraticBezierTo(473.0, -21.0, 454.5, 18.0)
    ..quadraticBezierTo(436.0, 57.0, 406.0, 87.5)
    ..quadraticBezierTo(376.0, 118.0, 331.0, 135.5)
    ..quadraticBezierTo(286.0, 153.0, 224.0, 153.0)
    ..close();
  static final _dot = Path()
    ..moveTo(576.0, 12.0)
    ..quadraticBezierTo(535.0, 12.0, 514.5, -6.0)
    ..quadraticBezierTo(494.0, -24.0, 494.0, -61.0)
    ..quadraticBezierTo(494.0, -98.0, 514.5, -116.0)
    ..quadraticBezierTo(535.0, -134.0, 576.0, -134.0)
    ..quadraticBezierTo(617.0, -134.0, 638.0, -116.0)
    ..quadraticBezierTo(659.0, -98.0, 659.0, -61.0)
    ..quadraticBezierTo(659.0, 12.0, 576.0, 12.0)
    ..close();
}
