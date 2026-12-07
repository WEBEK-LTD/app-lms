import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../../core/data/models.dart';
import '../../core/l10n/strings.dart';
import '../../core/motion.dart';
import '../../core/state.dart';
import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/kit.dart';

class LearningScreen extends ConsumerStatefulWidget {
  const LearningScreen({super.key});

  @override
  ConsumerState<LearningScreen> createState() => _LearningScreenState();
}

class _LearningScreenState extends ConsumerState<LearningScreen> {
  bool _completed = false;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    final signedIn = ref.watch(sessionProvider.select((x) => x.signedIn));
    final list = ref.watch(myCoursesProvider(_completed));
    final top = MediaQuery.paddingOf(context).top;
    return Scaffold(
      body: RefreshIndicator(
        color: Brand.red,
        onRefresh: () => ref.refresh(myCoursesProvider(_completed).future).catchError((_) => <MyCourse>[]),
        child: ListView(
          padding: EdgeInsets.fromLTRB(Space.gutter, top + Space.xl, Space.gutter, Space.section),
          children: [
            Text(s.learningTitle, style: t.display.copyWith(color: p.ink)),
            const SizedBox(height: Space.s),
            Text(s.keepGoing, style: t.body.copyWith(color: p.muted)),
            const SizedBox(height: Space.xl),
            if (!signedIn)
              StateView(
                icon: Symbols.lock_person_rounded,
                title: s.signInToSee,
                line: s.signInToSeeLine,
                action: s.signIn,
                onAction: () => context.push('/sign-in'),
              )
            else ...[
              TwoWay(left: s.inProgress, right: s.completed, value: _completed, onChanged: (v) => setState(() => _completed = v)),
              const SizedBox(height: Space.xl),
              ...list.when(
                loading: () => [
                  for (var i = 0; i < 2; i++)
                    const Padding(
                      padding: EdgeInsets.only(bottom: Space.m),
                      child: Skeleton(height: 150, radius: Corner.panel),
                    ),
                ],
                error: (_, _) => [
                  StateView(
                    icon: Symbols.cloud_off_rounded,
                    title: s.somethingWrong,
                    line: s.offline,
                    action: s.tryAgain,
                    onAction: () => ref.invalidate(myCoursesProvider(_completed)),
                  ),
                ],
                data: (items) => items.isEmpty
                    ? [
                        _completed
                            ? StateView(icon: Symbols.workspace_premium_rounded, title: s.nothingDone, line: s.nothingDoneLine)
                            : StateView(
                                icon: Symbols.auto_stories_rounded,
                                title: s.nothingYet,
                                line: s.nothingYetLine,
                                action: s.seeAll,
                                onAction: () => context.go('/courses'),
                              ),
                      ]
                    : [
                        for (var i = 0; i < items.length; i++)
                          Stagger(
                            index: i,
                            child: _MineCard(mine: items[i]),
                          ),
                      ],
              ),
            ],
          ],
        ),
      ),
    );
  }
}

/// Two choices on a track, the chosen one a pill that slides.
class TwoWay extends StatelessWidget {
  const TwoWay({super.key, required this.left, required this.right, required this.value, required this.onChanged});
  final String left;
  final String right;
  final bool value;
  final ValueChanged<bool> onChanged;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    return Container(
      height: 48,
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(color: p.raised, borderRadius: BorderRadius.circular(24)),
      child: LayoutBuilder(
        builder: (context, box) {
          final w = box.maxWidth / 2;
          return Stack(
            children: [
              AnimatedPositionedDirectional(
                duration: Motion.of(context, Motion.medium),
                curve: Motion.enter,
                start: value ? w : 0,
                top: 0,
                bottom: 0,
                width: w,
                child: Container(
                  decoration: BoxDecoration(
                    color: p.surface,
                    borderRadius: BorderRadius.circular(20),
                    boxShadow: [BoxShadow(color: p.shadow, blurRadius: 10, offset: const Offset(0, 3))],
                  ),
                ),
              ),
              Row(
                children: [
                  for (final (i, label) in [left, right].indexed)
                    Expanded(
                      child: Semantics(
                        selected: (i == 1) == value,
                        button: true,
                        child: GestureDetector(
                          behavior: HitTestBehavior.opaque,
                          onTap: () {
                            Haptics.tap();
                            onChanged(i == 1);
                          },
                          child: Center(
                            child: Text(label, style: t.label.copyWith(color: (i == 1) == value ? p.ink : p.muted)),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ],
          );
        },
      ),
    );
  }
}

class _MineCard extends StatelessWidget {
  const _MineCard({required this.mine});
  final MyCourse mine;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    return Padding(
      padding: const EdgeInsets.only(bottom: Space.m),
      child: Pressable(
        onTap: () => context.push(mine.next != null && !mine.completed ? '/lesson/${mine.next!.id}' : '/course/${mine.course.id}'),
        semantics: mine.course.title,
        child: Container(
          decoration: cardDecoration(p, radius: Corner.panel),
          padding: const EdgeInsets.all(Space.l),
          child: Column(
            children: [
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(18),
                    child: SizedBox(width: 82, height: 96, child: PhotoBox(mine.course.photo)),
                  ),
                  const SizedBox(width: Space.l),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          t.caps(mine.course.tagline ?? s.academy),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: t.kicker.copyWith(color: p.muted),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          mine.course.title,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: t.heading.copyWith(color: p.ink),
                        ),
                        const SizedBox(height: 6),
                        if (mine.completed)
                          Row(
                            children: [
                              Glyph(Symbols.workspace_premium_rounded, size: 18, color: p.skyText, fill: true),
                              const SizedBox(width: 6),
                              Text(
                                s.completed,
                                style: t.small.copyWith(color: p.skyText, fontWeight: FontWeight.w700),
                              ),
                            ],
                          )
                        else if (mine.next != null)
                          Text(
                            s.nextUp(mine.next!.title),
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                            style: t.small.copyWith(color: p.muted),
                          ),
                      ],
                    ),
                  ),
                  const SizedBox(width: Space.s),
                  ProgressRing(
                    value: mine.percent / 100,
                    size: 52,
                    stroke: 4,
                    color: mine.completed ? p.skyText : Brand.red,
                    child: Text('${mine.percent}', style: t.numeral(15).copyWith(color: p.ink)),
                  ),
                ],
              ),
              if (!mine.completed) ...[
                const SizedBox(height: Space.l),
                Row(
                  children: [
                    Expanded(child: ProgressLine(value: mine.percent / 100, height: 3)),
                    const SizedBox(width: Space.m),
                    Text(s.lessonsOf(mine.done, mine.total), style: t.small.copyWith(color: p.muted, fontSize: 12)),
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
