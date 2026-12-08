import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart' hide TextDirection;
import 'package:material_symbols_icons/symbols.dart';

import '../../../core/api/models/models.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/routing/paths.dart';
import '../../../core/widgets/common.dart';
import '../navigation.dart';

/// 258 `panel`: the course they are taking as its photo over a plate in the
/// element's own colour (its background), a ring of how far they are half
/// over the photo's edge, then a kicker, the course's name, the next lesson,
/// a progress line and a button in the app's second colour that opens the
/// lesson (the academy's plate in custom-apps/bedo-pro). The words in the
/// element's text colour (missing, white).
class PanelContinueCard extends StatelessWidget {
  const PanelContinueCard({
    super.key,
    required this.course,
    this.color,
    this.plate,
  });

  final MyCourse course;
  final Color? color;

  /// The element's own background, for the ring to sit on.
  final Color? plate;

  static const _band = 150.0;
  static const _ring = 76.0;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final accent = Theme.of(context).colorScheme.secondary;
    final onAccent = Theme.of(context).colorScheme.onSecondary;
    final ink = color ?? Colors.white;
    final soft = ink.withValues(alpha: 0.72);
    final progress = course.progress;
    final total = progress.totalItems < 1 ? 1 : progress.totalItems;
    final value = (progress.percent / 100).clamp(0.0, 1.0);
    final next = course.nextItem;
    final picture = course.course.imageUrl;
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
                        l10n.continueLearning.toUpperCase(),
                        style: TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w800,
                          letterSpacing: 1.4,
                          color: soft,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        course.course.title,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 21,
                          height: 1.15,
                          fontWeight: FontWeight.w800,
                          color: ink,
                        ),
                      ),
                      if (next != null) ...[
                        const SizedBox(height: 6),
                        Text(
                          next.title,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(fontSize: 13, color: soft),
                        ),
                      ],
                      const SizedBox(height: 16),
                      Row(
                        children: [
                          Expanded(
                            child: ClipRRect(
                              borderRadius: BorderRadius.circular(2),
                              child: LinearProgressIndicator(
                                value: value,
                                minHeight: 3,
                                color: accent,
                                backgroundColor: ink.withValues(alpha: 0.14),
                              ),
                            ),
                          ),
                          const SizedBox(width: 12),
                          Text(
                            l10n.learningLessonShort(
                              progress.completedItems.clamp(0, total),
                              total,
                            ),
                            style: TextStyle(fontSize: 12, color: soft),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      Container(
                        key: const ValueKey('learning-panel-button'),
                        height: 52,
                        decoration: BoxDecoration(
                          color: accent,
                          borderRadius: BorderRadius.circular(14),
                        ),
                        alignment: Alignment.center,
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(
                              l10n.learningResumeLesson,
                              style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w800,
                                color: onAccent,
                              ),
                            ),
                            const SizedBox(width: 8),
                            Icon(
                              Symbols.play_arrow_rounded,
                              size: 20,
                              color: onAccent,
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
                        color: accent,
                        backgroundColor: ink.withValues(alpha: 0.14),
                      ),
                    ),
                    Text(
                      '${progress.percent}%',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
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

/// 258 `panel` for the next live class: its day as a stub tinted in the
/// app's second colour on the start, a dotted line, then when, what and
/// which course, and a camera (the academy's ticket in
/// custom-apps/bedo-pro). On the element's own background.
class PanelLiveCard extends StatelessWidget {
  const PanelLiveCard({super.key, required this.live, this.color});

  final LiveSession live;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final accent = theme.colorScheme.secondary;
    final ink = color ?? theme.colorScheme.onSurface;
    final soft = ink.withValues(alpha: 0.62);
    final lang = Localizations.localeOf(context).languageCode;
    final starts = live.startsAt.toLocal();
    final day = DateFormat('d', lang).format(starts);
    final month = DateFormat('MMM', lang).format(starts).toUpperCase();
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
                  color: accent.withValues(alpha: 0.1),
                  borderRadius: radius,
                ),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text(
                      day,
                      style: TextStyle(
                        fontSize: 30,
                        height: 1,
                        fontWeight: FontWeight.w800,
                        color: accent,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      month,
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w800,
                        letterSpacing: 1.2,
                        color: accent,
                      ),
                    ),
                  ],
                ),
              ),
              SizedBox(
                width: 1,
                child: CustomPaint(
                  painter: _Dashes(ink.withValues(alpha: 0.16)),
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
                              color: accent,
                              shape: BoxShape.circle,
                            ),
                          ),
                          const SizedBox(width: 6),
                          Flexible(
                            child: Text(
                              '${l10n.learningLiveTitle.toUpperCase()} · $time',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w800,
                                letterSpacing: 1.2,
                                color: soft,
                              ),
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
                          height: 1.2,
                          fontWeight: FontWeight.w800,
                          color: ink,
                        ),
                      ),
                      if (live.courseTitle.isNotEmpty) ...[
                        const SizedBox(height: 2),
                        Text(
                          live.courseTitle,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(fontSize: 13, color: soft),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsetsDirectional.only(end: 16),
                child: Icon(Symbols.videocam_rounded, size: 24, color: accent),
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
