import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../core/api/content_models.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/l10n.dart';

/// 326 The server's numbers as a picture: over time (a line or columns, a
/// touch says each value), by name (bars), or the parts of a whole. Read
/// aloud as its words.
class ContentChartView extends StatelessWidget {
  const ContentChartView({super.key, required this.chart});

  final ContentChart chart;

  @override
  Widget build(BuildContext context) => switch (chart.kind) {
    ChartKind.line || ChartKind.columns => _OverTime(chart: chart),
    ChartKind.bars => _Bars(chart: chart),
    ChartKind.share => _Share(chart: chart),
  };
}

/// A series' colour: the ink first, then what stays apart from it in light
/// and dark.
Color seriesColor(BuildContext context, int i) {
  final c = context.yb;
  return [c.ink, c.accent, c.info, c.success, c.gold, c.ink2][i % 6];
}

String _said(BuildContext context, ContentSeries s, int i) {
  final text = s.texts;
  if (text != null && i < text.length) return text[i];
  final v = i < s.values.length ? s.values[i] : 0.0;
  return context.number(v == v.roundToDouble() ? v.round() : v);
}

class _Legend extends StatelessWidget {
  const _Legend({required this.chart, this.at});

  final ContentChart chart;

  /// The moment touched: its value beside each name.
  final int? at;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    return Wrap(
      spacing: 14,
      runSpacing: 4,
      crossAxisAlignment: WrapCrossAlignment.center,
      children: [
        if (at != null)
          Text(
            chart.labels[at!],
            style: TextStyle(fontSize: 13, color: c.ink2),
          ),
        for (final (i, s) in chart.series.indexed)
          Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              if (chart.series.length > 1) ...[
                Container(
                  width: 10,
                  height: 10,
                  decoration: BoxDecoration(
                    color: seriesColor(context, i),
                    borderRadius: BorderRadius.circular(3),
                  ),
                ),
                const SizedBox(width: 6),
                Text(s.name, style: TextStyle(fontSize: 13, color: c.ink2)),
                const SizedBox(width: 6),
              ],
              if (at != null)
                Text(
                  isolate(_said(context, s, at!)),
                  style: const TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w700,
                  ),
                ),
            ],
          ),
      ],
    );
  }
}

class _OverTime extends StatefulWidget {
  const _OverTime({required this.chart});

  final ContentChart chart;

  @override
  State<_OverTime> createState() => _OverTimeState();
}

class _OverTimeState extends State<_OverTime>
    with SingleTickerProviderStateMixin {
  late final _grow = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 450),
  );
  int? _at;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.maybeDisableAnimationsOf(context) ?? false) {
      _grow.value = 1;
    } else if (_grow.value == 0) {
      _grow.forward();
    }
  }

  @override
  void didUpdateWidget(_OverTime old) {
    super.didUpdateWidget(old);
    if (old.chart != widget.chart) _at = null;
  }

  @override
  void dispose() {
    _grow.dispose();
    super.dispose();
  }

  void _touch(double dx, double width) {
    final rtl = Directionality.of(context) == TextDirection.rtl;
    final n = widget.chart.labels.length;
    final x = (rtl ? width - dx : dx) / width;
    final at = (x * n).floor().clamp(0, n - 1);
    if (at != _at) setState(() => _at = at);
  }

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final chart = widget.chart;
    final n = chart.labels.length;
    final at = _at ?? n - 1;
    final small = TextStyle(fontSize: 12, color: c.ink2);
    return Semantics(
      label: [
        for (final s in chart.series)
          '${s.name}: ${_said(context, s, n - 1)} (${chart.labels[n - 1]})',
      ].join(', '),
      child: ExcludeSemantics(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 10),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              _Legend(chart: chart, at: at),
              const SizedBox(height: 12),
              LayoutBuilder(
                builder: (context, box) => GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  onTapDown: (d) => _touch(d.localPosition.dx, box.maxWidth),
                  onHorizontalDragUpdate: (d) =>
                      _touch(d.localPosition.dx, box.maxWidth),
                  child: RepaintBoundary(
                    child: CustomPaint(
                      size: Size(box.maxWidth, 150),
                      painter: _OverTimePainter(
                        chart: chart,
                        colors: [
                          for (var i = 0; i < chart.series.length; i++)
                            seriesColor(context, i),
                        ],
                        line: c.line,
                        surface: c.surface,
                        rtl: Directionality.of(context) == TextDirection.rtl,
                        at: at,
                        grow: CurvedAnimation(
                          parent: _grow,
                          curve: Curves.easeOutCubic,
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 6),
              if (n > 1)
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(chart.labels.first, style: small),
                    if (n > 4) Text(chart.labels[n ~/ 2], style: small),
                    Text(chart.labels.last, style: small),
                  ],
                ),
            ],
          ),
        ),
      ),
    );
  }
}

class _OverTimePainter extends CustomPainter {
  _OverTimePainter({
    required this.chart,
    required this.colors,
    required this.line,
    required this.surface,
    required this.rtl,
    required this.at,
    required this.grow,
  }) : super(repaint: grow);

  final ContentChart chart;
  final List<Color> colors;
  final Color line;
  final Color surface;
  final bool rtl;
  final int at;
  final Animation<double> grow;

  @override
  void paint(Canvas canvas, Size size) {
    final n = chart.labels.length;
    final all = chart.series.expand((s) => s.values);
    final most = all.fold(0.0, math.max);
    final least = all.fold(0.0, math.min);
    final span = most - least == 0 ? 1.0 : most - least;
    double y(double v) =>
        size.height - (v - least) / span * (size.height - 8) * grow.value;
    final step = size.width / n;
    double x(double slot) => rtl ? size.width - slot : slot;

    final rule = Paint()
      ..color = line
      ..strokeWidth = 1;
    for (final part in const [0.0, 0.5, 1.0]) {
      final dy = (8 + (size.height - 8) * part).clamp(0.5, size.height - 0.5);
      canvas.drawLine(Offset(0, dy), Offset(size.width, dy), rule);
    }

    if (chart.kind == ChartKind.columns) {
      final k = chart.series.length;
      final gap = n > 40 ? 1.0 : 2.0;
      final width = math.max(1.0, math.min(28.0, (step - gap * 2) / k - gap));
      final group = width * k + gap * (k - 1);
      for (final (i, s) in chart.series.indexed) {
        for (var j = 0; j < n && j < s.values.length; j++) {
          final from =
              j * step + (step - group) / 2 + i * (width + gap) + width / 2;
          final top = y(s.values[j]);
          final zero = y(0);
          final paint = Paint()
            ..color = j == at || n == 1
                ? colors[i]
                : colors[i].withValues(alpha: 0.55);
          canvas.drawRRect(
            RRect.fromRectAndRadius(
              Rect.fromCenter(
                center: Offset(x(from), (top + zero) / 2),
                width: width,
                height: math.max(1, (zero - top).abs()),
              ),
              Radius.circular(math.min(4, width / 2)),
            ),
            paint,
          );
        }
      }
      return;
    }

    final atX = x(at * step + step / 2);
    canvas.drawLine(
      Offset(atX, 0),
      Offset(atX, size.height),
      Paint()
        ..color = line
        ..strokeWidth = 1.5,
    );
    for (final (i, s) in chart.series.indexed) {
      final points = [
        for (var j = 0; j < n && j < s.values.length; j++)
          Offset(x(j * step + step / 2), y(s.values[j])),
      ];
      if (points.isEmpty) continue;
      final path = Path()..moveTo(points.first.dx, points.first.dy);
      for (final p in points.skip(1)) {
        path.lineTo(p.dx, p.dy);
      }
      canvas.drawPath(
        path,
        Paint()
          ..color = colors[i]
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2
          ..strokeJoin = StrokeJoin.round
          ..strokeCap = StrokeCap.round,
      );
      if (at < points.length) {
        canvas.drawCircle(points[at], 6, Paint()..color = surface);
        canvas.drawCircle(points[at], 4, Paint()..color = colors[i]);
      }
    }
  }

  @override
  bool shouldRepaint(_OverTimePainter old) =>
      old.chart != chart ||
      old.at != at ||
      old.rtl != rtl ||
      old.line != line ||
      old.surface != surface;
}

/// Each name with its bar; several series stand under one another.
class _Bars extends StatelessWidget {
  const _Bars({required this.chart});

  final ContentChart chart;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final most = chart.series.expand((s) => s.values).fold(0.0, math.max);
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (chart.series.length > 1)
            Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: _Legend(chart: chart),
            ),
          for (final (j, label) in chart.labels.indexed)
            MergeSemantics(
              child: Padding(
                padding: const EdgeInsets.symmetric(vertical: 6),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    for (final (i, s) in chart.series.indexed) ...[
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              i == 0 ? label : '',
                              style: const TextStyle(fontSize: 14, height: 1.4),
                            ),
                          ),
                          const SizedBox(width: 12),
                          Text(
                            isolate(_said(context, s, j)),
                            style: const TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      ExcludeSemantics(
                        child: LinearProgressIndicator(
                          value: most == 0 || j >= s.values.length
                              ? 0
                              : (s.values[j] / most).clamp(0, 1),
                          minHeight: 6,
                          color: seriesColor(context, i),
                          backgroundColor: c.muted,
                          borderRadius: BorderRadius.circular(6),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// The parts of a whole: one bar, and each part under it.
class _Share extends StatelessWidget {
  const _Share({required this.chart});

  final ContentChart chart;

  @override
  Widget build(BuildContext context) {
    final s = chart.series.firstOrNull;
    if (s == null) return const SizedBox.shrink();
    final total = s.values.fold(0.0, (a, b) => a + b);
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          ExcludeSemantics(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(8),
              child: SizedBox(
                height: 16,
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    for (final (i, v) in s.values.indexed)
                      if (v > 0)
                        Expanded(
                          flex: math.max(1, (v / total * 1000).round()),
                          child: Padding(
                            padding: const EdgeInsetsDirectional.only(end: 2),
                            child: ColoredBox(color: seriesColor(context, i)),
                          ),
                        ),
                  ],
                ),
              ),
            ),
          ),
          const SizedBox(height: 8),
          for (final (i, label) in chart.labels.indexed)
            MergeSemantics(
              child: Padding(
                padding: const EdgeInsets.symmetric(vertical: 5),
                child: Row(
                  children: [
                    Container(
                      width: 10,
                      height: 10,
                      decoration: BoxDecoration(
                        color: seriesColor(context, i),
                        borderRadius: BorderRadius.circular(3),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(label, style: const TextStyle(fontSize: 14)),
                    ),
                    Text(
                      '${isolate(_said(context, s, i))} · '
                      '${context.percent(total == 0 || i >= s.values.length ? 0 : s.values[i] / total)}',
                      style: const TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }
}
