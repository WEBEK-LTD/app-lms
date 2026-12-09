import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../../../core/api/models/models.dart';
import '../../../core/api/yallapp_api.dart';
import '../../../core/data/paged_controller.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/routing/paths.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../courses/sheet_catalog.dart';
import '../data/lms_providers.dart';
import '../navigation.dart';

/// 258 B My courses as the contact sheet's (`Config.screens.looks.my_courses`
/// `sheet`, Bedo Pro's My learning): In progress and Completed on a track,
/// then each course on a card: its photo, its line as a kicker, its name,
/// the next lesson (or Completed), a ring of how far they are, and a line
/// of how many lessons are done.
class SheetMyCourses extends ConsumerStatefulWidget {
  const SheetMyCourses({super.key, this.completed = false});

  final bool completed;

  @override
  ConsumerState<SheetMyCourses> createState() => _SheetMyCoursesState();
}

class _SheetMyCoursesState extends ConsumerState<SheetMyCourses> {
  late bool _completed = widget.completed;

  @override
  void didUpdateWidget(SheetMyCourses old) {
    super.didUpdateWidget(old);
    // Opened again on the other list (a link to it): that one shows.
    if (old.completed != widget.completed) _completed = widget.completed;
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    // 258 B The course looks' own words for the two.
    final look = ref.watch(appConfigProvider).screens?.courses;
    final language = Localizations.localeOf(context).languageCode;
    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 28, 20, 20),
              child: SheetTwoWay(
                left: look?.word('in_progress', language) ?? l10n.inProgress,
                right: look?.word('completed', language) ?? l10n.completed,
                value: _completed,
                onChanged: (v) => setState(() => _completed = v),
              ),
            ),
            Expanded(
              child: _SheetList(
                key: ValueKey('sheet-mine-$_completed'),
                status: _completed
                    ? MyCoursesStatus.completed
                    : MyCoursesStatus.inProgress,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Two choices on a track, the chosen one a card-coloured pill.
class SheetTwoWay extends StatelessWidget {
  const SheetTwoWay({
    super.key,
    required this.left,
    required this.right,
    required this.value,
    required this.onChanged,
  });

  final String left;
  final String right;
  final bool value;
  final ValueChanged<bool> onChanged;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Container(
      key: const ValueKey('sheet-two-way'),
      height: 48,
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: p.segment,
        borderRadius: BorderRadius.circular(14),
      ),
      child: Row(
        children: [
          for (final (i, label) in [left, right].indexed)
            Expanded(
              child: Semantics(
                selected: (i == 1) == value,
                button: true,
                child: GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  onTap: () => onChanged(i == 1),
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 220),
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: (i == 1) == value ? p.surface : Colors.transparent,
                      borderRadius: BorderRadius.circular(10),
                      boxShadow: (i == 1) == value && !p.isDark
                          ? [
                              BoxShadow(
                                color: p.primary.withValues(alpha: 0.08),
                                blurRadius: 10,
                                offset: const Offset(0, 3),
                              ),
                            ]
                          : null,
                    ),
                    child: Text(
                      label,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 14,
                        height: 1.2,
                        fontWeight: FontWeight.w700,
                        color: (i == 1) == value ? p.text : p.textSecondary,
                      ),
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _SheetList extends ConsumerWidget {
  const _SheetList({super.key, required this.status});

  final MyCoursesStatus status;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final PagedState<MyCourse> state = ref.watch(myCoursesProvider(status));
    final notifier = ref.read(myCoursesProvider(status).notifier);
    if (state.isInitialLoading) return const SkeletonList(count: 3);
    if (state.error != null && state.items.isEmpty) {
      return ErrorView(error: state.error!, onRetry: notifier.retry);
    }
    final l10n = context.l10n;
    if (state.items.isEmpty) {
      final inProgress = status == MyCoursesStatus.inProgress;
      return ListView(
        children: [
          const SizedBox(height: 24),
          MessageView(
            icon: inProgress
                ? Symbols.auto_stories_rounded
                : Symbols.workspace_premium_rounded,
            title: inProgress
                ? l10n.noCoursesInProgress
                : l10n.noCompletedCourses,
            message: inProgress
                ? l10n.noCoursesInProgressMessage
                : l10n.noCompletedCoursesMessage,
            actionLabel: inProgress ? l10n.browseCourses : null,
            onAction: inProgress ? () => context.go(Paths.courses) : null,
          ),
        ],
      );
    }
    final site = ref.watch(appConfigProvider).site.name;
    return RefreshIndicator(
      onRefresh: notifier.refresh,
      child: NotificationListener<ScrollNotification>(
        onNotification: (n) {
          if (n.metrics.extentAfter < 400) notifier.loadMore();
          return false;
        },
        child: ListView.separated(
          padding: EdgeInsets.fromLTRB(20, 0, 20, endRoom(context, 44)),
          itemCount: state.items.length,
          separatorBuilder: (_, _) => const SizedBox(height: 12),
          itemBuilder: (context, i) => SheetMineCard(
            mine: state.items[i],
            kicker: state.items[i].course.subtitle ?? site,
            completed: status == MyCoursesStatus.completed,
          ),
        ),
      ),
    );
  }
}

/// One of the student's courses on a card.
class SheetMineCard extends StatelessWidget {
  const SheetMineCard({
    super.key,
    required this.mine,
    required this.kicker,
    required this.completed,
  });

  final MyCourse mine;
  final String kicker;
  final bool completed;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final arabic = Localizations.localeOf(context).languageCode == 'ar';
    final progress = mine.progress;
    final total = progress.totalItems < 1 ? 1 : progress.totalItems;
    final done = progress.completedItems.clamp(0, total);
    final value = (progress.percent / 100).clamp(0.0, 1.0);
    final finished = completed || progress.courseCompleted;
    final ring = finished ? p.link : p.accent;
    final track = p.primary.withValues(alpha: 0.1);
    final small = TextStyle(
      fontSize: 13,
      height: 1.45,
      fontWeight: FontWeight.w500,
      color: p.textSecondary,
    );
    return Semantics(
      button: true,
      label: mine.course.title,
      child: GestureDetector(
        key: ValueKey('sheet-mine-${mine.course.id}'),
        behavior: HitTestBehavior.opaque,
        onTap: () => finished
            ? openCourse(context, mine.course.id)
            : continueCourse(context, mine),
        child: Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: p.surface,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: p.border),
            boxShadow: p.isDark
                ? null
                : [
                    BoxShadow(
                      color: p.primary.withValues(alpha: 0.1),
                      blurRadius: 24,
                      offset: const Offset(0, 10),
                      spreadRadius: -12,
                    ),
                  ],
          ),
          child: Column(
            children: [
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(18),
                    child: SizedBox(
                      width: 82,
                      height: 96,
                      child: mine.course.imageUrl == null
                          ? ColoredBox(color: p.surfaceMuted)
                          : AppNetworkImage(url: mine.course.imageUrl!),
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          sheetCaps(context, kicker),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: sheetKicker(context, p.textSecondary),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          mine.course.title,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            fontSize: 17,
                            height: 1.25,
                            fontWeight: FontWeight.w700,
                            letterSpacing: arabic ? 0 : -0.25,
                            color: p.text,
                          ),
                        ),
                        const SizedBox(height: 6),
                        if (finished)
                          Row(
                            children: [
                              Icon(
                                Symbols.workspace_premium_rounded,
                                size: 18,
                                color: p.link,
                                fill: 1,
                              ),
                              const SizedBox(width: 6),
                              Text(
                                l10n.completed,
                                style: small.copyWith(
                                  color: p.link,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ],
                          )
                        else if (mine.nextItem != null)
                          Text(
                            l10n.learningNextShort(mine.nextItem!.title),
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                            style: small,
                          ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  SizedBox(
                    key: ValueKey('sheet-ring-${mine.course.id}'),
                    width: 52,
                    height: 52,
                    child: Stack(
                      alignment: Alignment.center,
                      children: [
                        SizedBox.expand(
                          child: CircularProgressIndicator(
                            value: value,
                            strokeWidth: 4,
                            strokeCap: StrokeCap.round,
                            color: ring,
                            backgroundColor: track,
                          ),
                        ),
                        Text(
                          '${progress.percent}',
                          style: TextStyle(
                            fontSize: 15,
                            height: 1,
                            fontWeight: FontWeight.w700,
                            letterSpacing: arabic ? 0 : -0.7,
                            fontFeatures: const [FontFeature.tabularFigures()],
                            color: p.text,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              if (!finished) ...[
                const SizedBox(height: 16),
                Row(
                  children: [
                    Expanded(
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(3),
                        child: LinearProgressIndicator(
                          value: value,
                          minHeight: 3,
                          color: p.accent,
                          backgroundColor: track,
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Text(
                      l10n.learningDoneOf(done, total),
                      style: small.copyWith(fontSize: 12),
                    ),
                  ],
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
