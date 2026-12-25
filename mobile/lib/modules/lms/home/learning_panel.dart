import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart' hide TextDirection;
import 'package:material_symbols_icons/symbols.dart';

import '../../../core/api/models/models.dart';
import '../../../core/format/leading.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/routing/paths.dart';
import '../../../core/widgets/common.dart';
import '../navigation.dart';

/// 258 A kicker as the academy's app sets it: capitals in English, tracked;
/// in Arabic as written, a little larger.
TextStyle _kicker(BuildContext context, Color color) {
  final arabic = Localizations.localeOf(context).languageCode == 'ar';
  return arabic
      ? TextStyle(
          fontSize: 12.5,
          fontWeight: FontWeight.w700,
          height: 1.3,
          color: color,
        )
      : TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w800,
          height: 1.2,
          letterSpacing: 1.6,
          color: color,
        );
}

String _caps(BuildContext context, String text) =>
    Localizations.localeOf(context).languageCode == 'ar'
    ? text
    : text.toUpperCase();

/// 258 `panel`: the course they are taking as its photo over a plate in the
/// element's own colour (its background), a ring of how far they are half
/// over the photo's edge, then the kicker (the element's `title`, in its
/// `accent`), the course's name, the next lesson, a line of how far they
/// are with the lessons done, and a button in the app's second colour (the
/// element's `text`) that opens the lesson: the academy's plate in
/// custom-apps/bedo-pro. The words in the element's text colour (missing,
/// white).
class PanelContinueCard extends StatelessWidget {
  const PanelContinueCard({
    super.key,
    required this.course,
    this.color,
    this.plate,
    this.kicker,
    this.button,
    this.accent,
  });

  final MyCourse course;
  final Color? color;

  /// The element's own background, for the ring to sit on.
  final Color? plate;

  /// The element's words: the kicker and the button; null, the app's.
  final String? kicker;
  final String? button;

  /// The kicker's colour; null, the app's second colour.
  final Color? accent;

  static const _band = 150.0;
  static const _ring = 76.0;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final second = Theme.of(context).colorScheme.secondary;
    final ink = color ?? Colors.white;
    final soft = Color.alphaBlend(
      ink.withValues(alpha: 0.66),
      plate ?? const Color(0xFF0A2A47),
    );
    final track = ink.withValues(alpha: 0.14);
    final progress = course.progress;
    final total = progress.totalItems < 1 ? 1 : progress.totalItems;
    final done = progress.completedItems.clamp(0, total);
    final value = (progress.percent / 100).clamp(0.0, 1.0);
    final next = course.nextItem;
    final picture = course.course.imageUrl;
    final arabic = Localizations.localeOf(context).languageCode == 'ar';
    return Semantics(
      button: true,
      label: course.course.title,
      child: InkWell(
        key: const ValueKey('learning-continue-panel'),
        onTap: () => continueCourse(context, course),
        child: Stack(
          children: [
            Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                SizedBox(
                  height: _band,
                  child: picture == null
                      ? const SizedBox.shrink()
                      : AppNetworkImage(url: picture),
                ),
                Padding(
                  padding: const EdgeInsets.fromLTRB(
                    20,
                    _ring / 2 + 12,
                    20,
                    20,
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        _caps(context, kicker ?? l10n.continueLearning),
                        style: _kicker(context, accent ?? second),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        course.course.title,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 23,
                          height: 1.14,
                          fontWeight: FontWeight.w700,
                          letterSpacing: arabic ? 0 : -0.6,
                          color: ink,
                        ).roomFor(course.course.title),
                      ),
                      if (next != null) ...[
                        const SizedBox(height: 6),
                        Text(
                          l10n.learningNextShort(next.title),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            fontSize: 13,
                            height: 1.45,
                            fontWeight: FontWeight.w500,
                            color: soft,
                          ),
                        ),
                      ],
                      const SizedBox(height: 16),
                      Row(
                        children: [
                          Expanded(
                            child: ClipRRect(
                              borderRadius: BorderRadius.circular(3),
                              child: LinearProgressIndicator(
                                value: value,
                                minHeight: 3,
                                color: second,
                                backgroundColor: track,
                              ),
                            ),
                          ),
                          const SizedBox(width: 12),
                          Text(
                            l10n.learningDoneOf(done, total),
                            style: TextStyle(
                              fontSize: 12,
                              height: 1.45,
                              fontWeight: FontWeight.w500,
                              color: soft,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      Container(
                        key: const ValueKey('learning-panel-button'),
                        height: 56,
                        padding: const EdgeInsets.symmetric(horizontal: 24),
                        decoration: BoxDecoration(
                          color: second,
                          borderRadius: BorderRadius.circular(14),
                        ),
                        alignment: Alignment.center,
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Flexible(
                              child: Text(
                                button ?? l10n.learningResumeShort,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  fontSize: 15.5,
                                  height: 1.2,
                                  fontWeight: FontWeight.w700,
                                  letterSpacing: arabic ? 0 : -0.1,
                                  color: Colors.white,
                                ),
                              ),
                            ),
                            const SizedBox(width: 10),
                            const Icon(
                              Symbols.play_arrow_rounded,
                              size: 20,
                              weight: 500,
                              color: Colors.white,
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            PositionedDirectional(
              start: 20,
              top: _band - _ring / 2,
              child: Container(
                key: const ValueKey('learning-panel-ring'),
                width: _ring,
                height: _ring,
                padding: const EdgeInsets.all(6),
                decoration: BoxDecoration(color: plate, shape: BoxShape.circle),
                child: Stack(
                  alignment: Alignment.center,
                  children: [
                    SizedBox.expand(
                      child: CircularProgressIndicator(
                        value: value,
                        strokeWidth: 5,
                        strokeCap: StrokeCap.round,
                        color: second,
                        backgroundColor: track,
                      ),
                    ),
                    Text(
                      '${progress.percent}%',
                      style: TextStyle(
                        fontSize: 17,
                        height: 1,
                        fontWeight: FontWeight.w700,
                        letterSpacing: arabic ? 0 : -0.77,
                        fontFeatures: const [FontFeature.tabularFigures()],
                        color: ink,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// 258 `panel` for the next live class: its day as a stub on the start
/// (the element's `tint`; its day in its `accent`), a dotted line, then a
/// dot, the kicker (the element's `title`) and the time, the class and its
/// course, and a camera: the academy's ticket in custom-apps/bedo-pro. On
/// the element's own background.
class PanelLiveCard extends StatelessWidget {
  const PanelLiveCard({
    super.key,
    required this.live,
    required this.now,
    this.color,
    this.kicker,
    this.accent,
    this.tint,
    this.idle,
  });

  final LiveSession live;
  final DateTime now;
  final Color? color;
  final String? kicker;
  final Color? accent;
  final Color? tint;

  /// The dot before the class starts; null, the day's colour.
  final Color? idle;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final second = theme.colorScheme.secondary;
    final day = accent ?? second;
    final ink = color ?? theme.colorScheme.onSurface;
    final soft = ink.withValues(alpha: 0.66);
    final lang = Localizations.localeOf(context).languageCode;
    final arabic = lang == 'ar';
    final starts = live.startsAt.toLocal();
    final ends = live.endsAt.toLocal();
    final on = !now.isBefore(starts) && now.isBefore(ends);
    final time = DateFormat.jm(lang).format(starts);
    final radius = BorderRadiusDirectional.horizontal(
      start: const Radius.circular(16),
    ).resolve(Directionality.of(context));
    return Semantics(
      button: true,
      label: live.title,
      child: InkWell(
        key: const ValueKey('learning-live-panel'),
        onTap: () => context.push(Paths.liveSession(live.id)),
        child: IntrinsicHeight(
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Container(
                key: const ValueKey('learning-live-stub'),
                width: 78,
                decoration: BoxDecoration(
                  // 258 By night a darker stub, not a pale one.
                  color:
                      tint ??
                      (theme.brightness == Brightness.dark
                          ? Color.lerp(day, theme.colorScheme.surface, 0.8)
                          : Color.lerp(day, Colors.white, 0.9)),
                  borderRadius: radius,
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text(
                      DateFormat('d', lang).format(starts),
                      style: TextStyle(
                        fontSize: 30,
                        height: 1,
                        fontWeight: FontWeight.w700,
                        letterSpacing: arabic ? 0 : -1.35,
                        color: day,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      _caps(context, DateFormat('MMM', lang).format(starts)),
                      style: _kicker(context, day),
                    ),
                  ],
                ),
              ),
              SizedBox(
                width: 1,
                child: CustomPaint(
                  painter: _Dashes(ink.withValues(alpha: 0.14)),
                ),
              ),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Row(
                        children: [
                          Container(
                            width: 7,
                            height: 7,
                            decoration: BoxDecoration(
                              color: on ? second : (idle ?? day),
                              shape: BoxShape.circle,
                            ),
                          ),
                          const SizedBox(width: 6),
                          Flexible(
                            child: Text(
                              '${_caps(context, kicker ?? l10n.learningLiveTitle)} · $time',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: _kicker(context, soft),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      Text(
                        live.title,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 17,
                          height: 1.25,
                          fontWeight: FontWeight.w700,
                          letterSpacing: arabic ? 0 : -0.25,
                          color: ink,
                        ),
                      ),
                      if (live.courseTitle.isNotEmpty) ...[
                        const SizedBox(height: 2),
                        Text(
                          live.courseTitle,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            fontSize: 13,
                            height: 1.45,
                            fontWeight: FontWeight.w500,
                            color: soft,
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsetsDirectional.only(end: 16),
                child: Icon(Symbols.videocam_rounded, size: 24, color: second),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Dashes extends CustomPainter {
  _Dashes(this.color);
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..strokeWidth = 1;
    for (var y = 6.0; y < size.height - 6; y += 9) {
      canvas.drawLine(Offset(0.5, y), Offset(0.5, y + 4), paint);
    }
  }

  @override
  bool shouldRepaint(_Dashes old) => old.color != color;
}
