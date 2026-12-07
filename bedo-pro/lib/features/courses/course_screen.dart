import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_widget_from_html_core/flutter_widget_from_html_core.dart';
import 'package:go_router/go_router.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../../core/data/models.dart';
import '../../core/l10n/strings.dart';
import '../../core/motion.dart';
import '../../core/state.dart';
import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/kit.dart';
import '../welcome/sign_in_screen.dart';

class CourseScreen extends ConsumerStatefulWidget {
  const CourseScreen({super.key, required this.id});
  final int id;

  @override
  ConsumerState<CourseScreen> createState() => _CourseScreenState();
}

class _CourseScreenState extends ConsumerState<CourseScreen> {
  final _scroll = ScrollController();
  bool _joining = false;

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final course = ref.watch(courseProvider(widget.id));
    return Scaffold(
      body: course.when(
        loading: () => const _CourseSkeleton(),
        error: (_, _) => SafeArea(
          child: Column(
            children: [
              Align(
                alignment: AlignmentDirectional.centerStart,
                child: Padding(
                  padding: const EdgeInsets.all(Space.l),
                  child: RoundIcon(icon: Symbols.arrow_back_rounded, onTap: () => context.pop()),
                ),
              ),
              Expanded(
                child: Center(
                  child: StateView(
                    icon: Symbols.cloud_off_rounded,
                    title: s.somethingWrong,
                    line: s.offline,
                    action: s.tryAgain,
                    onAction: () => ref.invalidate(courseProvider(widget.id)),
                  ),
                ),
              ),
            ],
          ),
        ),
        data: (c) => Stack(
          children: [
            _Body(course: c, scroll: _scroll),
            _TopBar(scroll: _scroll, title: c.title),
          ],
        ),
      ),
      bottomNavigationBar: course.value == null ? null : _Action(course: course.value!, busy: _joining, onJoin: () => _join(course.value!)),
      backgroundColor: p.ground,
    );
  }

  Future<void> _join(Course c) async {
    setState(() => _joining = true);
    try {
      await ref.read(repositoryProvider).joinFreeCourse(c.id);
      Haptics.success();
      ref.invalidate(courseProvider(c.id));
      ref.invalidate(curriculumProvider(c.id));
      ref.invalidate(myCoursesProvider);
    } finally {
      if (mounted) setState(() => _joining = false);
    }
  }
}

/// The photo stays put while the sheet slides up over it (it drifts at half the
/// page's speed); a bar with the course's name takes over once it's gone.
class _TopBar extends StatelessWidget {
  const _TopBar({required this.scroll, required this.title});
  final ScrollController scroll;
  final String title;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final top = MediaQuery.paddingOf(context).top;
    return AnimatedBuilder(
      animation: scroll,
      builder: (context, _) {
        final y = scroll.hasClients ? scroll.offset : 0.0;
        final f = ((y - 220) / 80).clamp(0.0, 1.0);
        return Container(
          height: top + 64,
          padding: EdgeInsets.only(top: top),
          decoration: BoxDecoration(
            color: p.ground.withValues(alpha: f),
            border: Border(
              bottom: BorderSide(color: p.line.withValues(alpha: f)),
            ),
          ),
          child: Row(
            children: [
              const SizedBox(width: Space.l),
              RoundIcon(
                icon: Symbols.arrow_back_rounded,
                onPhoto: f < 0.5,
                semantics: MaterialLocalizations.of(context).backButtonTooltip,
                onTap: () => context.pop(),
              ),
              const SizedBox(width: Space.m),
              Expanded(
                child: Opacity(
                  opacity: f,
                  child: Text(
                    title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: context.type.heading.copyWith(color: p.ink),
                  ),
                ),
              ),
              const SizedBox(width: Space.l),
            ],
          ),
        );
      },
    );
  }
}

class _Body extends ConsumerWidget {
  const _Body({required this.course, required this.scroll});
  final Course course;
  final ScrollController scroll;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    const photo = 360.0;
    final topics = ref.watch(curriculumProvider(course.id));
    return Stack(
      children: [
        AnimatedBuilder(
          animation: scroll,
          builder: (context, child) {
            final y = scroll.hasClients ? scroll.offset : 0.0;
            final grow = y < 0 ? 1 + (-y / photo) : 1.0;
            return Transform.translate(
              offset: Offset(0, y > 0 && !Motion.reduced(context) ? -y * 0.5 : 0),
              child: Transform.scale(scale: grow, alignment: Alignment.topCenter, child: child),
            );
          },
          child: SizedBox(
            height: photo + 40,
            width: double.infinity,
            child: PhotoBox(course.photo, alignment: const Alignment(0, -0.2), semantics: course.title),
          ),
        ),
        CustomScrollView(
          controller: scroll,
          physics: const BouncingScrollPhysics(parent: AlwaysScrollableScrollPhysics()),
          slivers: [
            const SliverToBoxAdapter(child: SizedBox(height: photo - 34)),
            SliverToBoxAdapter(
              child: Container(
                decoration: BoxDecoration(
                  color: p.ground,
                  borderRadius: const BorderRadius.vertical(top: Radius.circular(Corner.sheet)),
                ),
                padding: const EdgeInsets.fromLTRB(Space.gutter, Space.xxl, Space.gutter, 0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Center(
                      child: Container(
                        width: 36,
                        height: 4,
                        decoration: BoxDecoration(color: p.line, borderRadius: BorderRadius.circular(2)),
                      ),
                    ),
                    const SizedBox(height: Space.xl),
                    Kicker(course.tagline ?? course.level ?? s.academy),
                    const SizedBox(height: Space.s + 2),
                    Text(course.title, style: t.headline.copyWith(color: p.ink)),
                    const SizedBox(height: Space.xl),
                    _FactStrip(course: course),
                    if ((course.descriptionHtml ?? '').isNotEmpty) ...[
                      _Head(s.aboutCourse),
                      HtmlWidget(
                        course.descriptionHtml!,
                        textStyle: t.body.copyWith(color: p.muted),
                        customStylesBuilder: (e) => e.localName == 'p' ? {'margin': '0 0 12px 0'} : null,
                      ),
                    ],
                    if (course.learn.isNotEmpty) ...[_Head(s.youLearn), for (final l in course.learn) _Tick(text: l)],
                    if (course.audience.isNotEmpty) ...[_Head(s.whoFor), for (final l in course.audience) _Tick(text: l, icon: Symbols.person_rounded)],
                    _Head(s.curriculum),
                    topics.when(
                      loading: () => const Column(children: [Skeleton(height: 64, radius: 16), SizedBox(height: 10), Skeleton(height: 64, radius: 16)]),
                      error: (_, _) => Text(s.somethingWrong, style: t.small.copyWith(color: p.muted)),
                      data: (list) => Column(
                        children: [for (var i = 0; i < list.length; i++) _TopicBlock(index: i, topic: list[i])],
                      ),
                    ),
                    const SizedBox(height: Space.section),
                  ],
                ),
              ),
            ),
          ],
        ),
      ],
    );
  }
}

class _Head extends StatelessWidget {
  const _Head(this.text);
  final String text;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(top: Space.section - 8, bottom: Space.l),
    child: Text(text, style: context.type.title.copyWith(color: context.palette.ink, fontSize: 21)),
  );
}

class _Tick extends StatelessWidget {
  const _Tick({required this.text, this.icon = Symbols.check_rounded});
  final String text;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Padding(
      padding: const EdgeInsets.only(bottom: Space.m),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 26,
            height: 26,
            margin: const EdgeInsets.only(top: 1),
            decoration: BoxDecoration(color: p.skyTint, shape: BoxShape.circle),
            child: Center(child: Glyph(icon, size: 16, color: p.skyText, weight: 600)),
          ),
          const SizedBox(width: Space.m),
          Expanded(
            child: Text(text, style: context.type.body.copyWith(color: p.ink)),
          ),
        ],
      ),
    );
  }
}

/// Lessons, length, level: three cells divided by hairlines.
class _FactStrip extends StatelessWidget {
  const _FactStrip({required this.course});
  final Course course;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    Widget cell(String value, String label) => Expanded(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: Space.m),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              value,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: t.numeral(20).copyWith(color: p.ink),
            ),
            const SizedBox(height: 4),
            Text(
              label,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: t.small.copyWith(color: p.muted, fontSize: 12),
            ),
          ],
        ),
      ),
    );
    final divider = Container(width: 1, height: 36, color: p.line);
    return Container(
      padding: const EdgeInsets.symmetric(vertical: Space.l),
      decoration: BoxDecoration(
        border: Border.symmetric(horizontal: BorderSide(color: p.line)),
      ),
      child: Row(
        children: [
          cell('${course.lessonCount}', s.lessons(course.lessonCount).replaceAll(RegExp(r'^\d+\s*'), '')),
          divider,
          course.durationMinutes != null
              ? cell(s.minutes(course.durationMinutes!), s.length)
              : cell(course.hasCertificate ? '✓' : '${course.ratingCount}', course.hasCertificate ? s.certificate : s.ratings),
          divider,
          cell(course.rating?.toStringAsFixed(1) ?? '—', s.rating),
        ],
      ),
    );
  }
}

/// A topic: its number and name, then its items on a line, each a node —
/// filled when done, a lock when not open yet.
class _TopicBlock extends StatelessWidget {
  const _TopicBlock({required this.index, required this.topic});
  final int index;
  final Topic topic;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    return Padding(
      padding: const EdgeInsets.only(bottom: Space.xl),
      child: Container(
        decoration: cardDecoration(p),
        padding: const EdgeInsets.fromLTRB(Space.l, Space.l, Space.l, Space.s),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Text((index + 1).toString().padLeft(2, '0'), style: t.numeral(15).copyWith(color: p.accentText)),
                const SizedBox(width: Space.m),
                Expanded(
                  child: Text(topic.title, style: t.heading.copyWith(color: p.ink)),
                ),
                Text(context.s.lessons(topic.items.length), style: t.small.copyWith(color: p.faint, fontSize: 12)),
              ],
            ),
            const SizedBox(height: Space.m),
            for (var i = 0; i < topic.items.length; i++) _ItemRow(item: topic.items[i], first: i == 0, last: i == topic.items.length - 1),
          ],
        ),
      ),
    );
  }
}

class _ItemRow extends StatelessWidget {
  const _ItemRow({required this.item, required this.first, required this.last});
  final CurriculumItem item;
  final bool first;
  final bool last;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    final open = !item.locked;
    final kind = switch (item.kind) {
      ItemKind.quiz => s.kindQuiz,
      ItemKind.live => s.kindLive,
      ItemKind.assignment => s.kindTask,
      ItemKind.lesson => null,
    };
    final node = item.completed
        ? Container(
            width: 22,
            height: 22,
            decoration: const BoxDecoration(color: Brand.red, shape: BoxShape.circle),
            child: const Center(child: Glyph(Symbols.check_rounded, size: 14, color: Colors.white, weight: 700)),
          )
        : item.locked
        ? Container(
            width: 22,
            height: 22,
            decoration: BoxDecoration(color: p.raised, shape: BoxShape.circle),
            child: Center(child: Glyph(Symbols.lock_rounded, size: 13, color: p.faint, fill: true)),
          )
        : Container(
            width: 22,
            height: 22,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              border: Border.all(color: p.skyText, width: 2),
            ),
          );
    return Pressable(
      onTap: open && item.kind == ItemKind.lesson ? () => context.push('/lesson/${item.id}') : null,
      semantics: item.title,
      scale: 0.99,
      child: IntrinsicHeight(
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            SizedBox(
              width: 22,
              child: Column(
                children: [
                  Container(width: 2, height: 12, color: first ? Colors.transparent : p.line),
                  node,
                  Expanded(child: Container(width: 2, color: last ? Colors.transparent : p.line)),
                ],
              ),
            ),
            const SizedBox(width: Space.m),
            Expanded(
              child: Padding(
                padding: const EdgeInsets.only(top: 10, bottom: 14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      item.title,
                      style: t.body.copyWith(color: open ? p.ink : p.muted, fontWeight: FontWeight.w600, height: 1.35),
                    ),
                    const SizedBox(height: 3),
                    Wrap(
                      spacing: Space.s,
                      runSpacing: 2,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        if (kind != null) Text(t.caps(kind), style: t.kicker.copyWith(color: p.skyText)),
                        if (item.minutes != null) Text(s.minutes(item.minutes!), style: t.small.copyWith(color: p.faint, fontSize: 12)),
                        if (item.preview && item.locked == false && !item.completed) Text(t.caps(s.preview), style: t.kicker.copyWith(color: p.accentText)),
                      ],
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

/// The page's one action, at its foot: continue, join a free course, or sign
/// in. A paid course the student isn't in shows a note, never a price.
class _Action extends ConsumerWidget {
  const _Action({required this.course, required this.busy, required this.onJoin});
  final Course course;
  final bool busy;
  final VoidCallback onJoin;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    final signedIn = ref.watch(sessionProvider.select((x) => x.signedIn));
    final bottom = MediaQuery.paddingOf(context).bottom;
    Widget child;
    if (!signedIn) {
      child = RedButton(label: s.signIn, onTap: () => context.push('/sign-in'));
    } else if (course.enrolled) {
      child = RedButton(
        label: s.continueLearning,
        icon: Symbols.play_arrow_rounded,
        onTap: () async {
          final topics = await ref.read(curriculumProvider(course.id).future);
          final next = topics.expand((x) => x.items).where((i) => i.kind == ItemKind.lesson && !i.completed && !i.locked).firstOrNull;
          if (next != null && context.mounted) context.push('/lesson/${next.id}');
        },
      );
    } else if (course.isFree) {
      child = RedButton(label: s.joinFree, busy: busy, onTap: onJoin);
    } else {
      child = Row(
        children: [
          Container(
            width: 44,
            height: 44,
            decoration: BoxDecoration(color: p.skyTint, shape: BoxShape.circle),
            child: Center(child: Glyph(Symbols.lock_open_rounded, size: 20, color: p.skyText)),
          ),
          const SizedBox(width: Space.m),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(s.forStudents, style: t.label.copyWith(color: p.ink)),
                const SizedBox(height: 2),
                Text(
                  s.forStudentsLine,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: t.small.copyWith(color: p.muted, fontSize: 12),
                ),
              ],
            ),
          ),
        ],
      );
    }
    return Container(
      padding: EdgeInsets.fromLTRB(Space.gutter, Space.m, Space.gutter, bottom > 0 ? bottom : Space.l),
      decoration: BoxDecoration(
        color: p.surface,
        border: Border(top: BorderSide(color: p.line)),
      ),
      child: child,
    );
  }
}

class _CourseSkeleton extends StatelessWidget {
  const _CourseSkeleton();

  @override
  Widget build(BuildContext context) => const Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Skeleton(height: 330, radius: 0),
      Padding(
        padding: EdgeInsets.all(Space.gutter),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Skeleton(width: 120, height: 12),
            SizedBox(height: 14),
            Skeleton(width: 280, height: 30),
            SizedBox(height: 10),
            Skeleton(width: 200, height: 30),
            SizedBox(height: 28),
            Skeleton(height: 60, radius: 12),
          ],
        ),
      ),
    ],
  );
}
