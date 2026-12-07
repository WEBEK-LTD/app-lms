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
import '../home/parts.dart';

/// The catalog: Part 1 and Part 2 on a switch, a search line, then the
/// courses as a lead card and two offset columns of postcards.
class CoursesScreen extends ConsumerStatefulWidget {
  const CoursesScreen({super.key, this.part});
  final String? part;

  @override
  ConsumerState<CoursesScreen> createState() => _CoursesScreenState();
}

class _CoursesScreenState extends ConsumerState<CoursesScreen> {
  late Pathway? _pathway = switch (widget.part) {
    '1' => Pathway.part1,
    '2' => Pathway.part2,
    _ => null,
  };
  final _search = TextEditingController();
  String _q = '';

  @override
  void didUpdateWidget(CoursesScreen old) {
    super.didUpdateWidget(old);
    if (old.part != widget.part) {
      _pathway = switch (widget.part) {
        '1' => Pathway.part1,
        '2' => Pathway.part2,
        _ => null,
      };
    }
  }

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    final list = ref.watch(coursesProvider((_pathway, _q)));
    final top = MediaQuery.paddingOf(context).top;
    return Scaffold(
      body: RefreshIndicator(
        color: Brand.red,
        onRefresh: () => ref.refresh(coursesProvider((_pathway, _q)).future).catchError((_) => <Course>[]),
        child: CustomScrollView(
          slivers: [
            SliverToBoxAdapter(
              child: Padding(
                padding: EdgeInsets.fromLTRB(Space.gutter, top + Space.xl, Space.gutter, 0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(s.coursesTitle, style: t.display.copyWith(color: p.ink)),
                    const SizedBox(height: Space.s),
                    Text(s.coursesLine, style: t.body.copyWith(color: p.muted)),
                    const SizedBox(height: Space.xl),
                    _SearchLine(controller: _search, hint: s.search, onChanged: (v) => setState(() => _q = v)),
                    const SizedBox(height: Space.l),
                    PartSwitch(value: _pathway, labels: (s.all, s.part1, s.part2), onChanged: (v) => setState(() => _pathway = v)),
                    const SizedBox(height: Space.xl),
                  ],
                ),
              ),
            ),
            ...list.when(
              loading: () => [const SliverToBoxAdapter(child: _GridSkeleton())],
              error: (_, _) => [
                SliverToBoxAdapter(
                  child: StateView(
                    icon: Symbols.cloud_off_rounded,
                    title: s.somethingWrong,
                    line: s.offline,
                    action: s.tryAgain,
                    onAction: () => ref.invalidate(coursesProvider((_pathway, _q))),
                  ),
                ),
              ],
              data: (courses) => courses.isEmpty
                  ? [
                      SliverToBoxAdapter(
                        child: StateView(
                          icon: Symbols.search_off_rounded,
                          title: s.noResults,
                          line: s.noResultsLine,
                          action: _q.isEmpty ? null : s.clear,
                          onAction: () {
                            _search.clear();
                            setState(() => _q = '');
                          },
                        ),
                      ),
                    ]
                  : [
                      SliverToBoxAdapter(
                        child: Stagger(index: 0, child: _Lead(course: courses.first)),
                      ),
                      SliverPadding(
                        padding: const EdgeInsets.fromLTRB(Space.gutter, Space.xxl, Space.gutter, Space.section),
                        sliver: SliverToBoxAdapter(child: _OffsetColumns(courses: courses.skip(1).toList())),
                      ),
                    ],
            ),
          ],
        ),
      ),
    );
  }
}

class _SearchLine extends StatelessWidget {
  const _SearchLine({required this.controller, required this.hint, required this.onChanged});
  final TextEditingController controller;
  final String hint;
  final ValueChanged<String> onChanged;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    return Container(
      height: 54,
      padding: const EdgeInsets.symmetric(horizontal: Space.l),
      decoration: BoxDecoration(
        color: p.surface,
        borderRadius: BorderRadius.circular(27),
        border: Border.all(color: p.line),
      ),
      child: Row(
        children: [
          Glyph(Symbols.search_rounded, size: 22, color: p.muted),
          const SizedBox(width: Space.m),
          Expanded(
            child: TextField(
              controller: controller,
              onChanged: onChanged,
              textInputAction: TextInputAction.search,
              style: t.body.copyWith(color: p.ink),
              decoration: InputDecoration(
                hintText: hint,
                hintStyle: t.body.copyWith(color: p.faint),
                border: InputBorder.none,
                isDense: true,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// All · Part 1 · Part 2, on a track; the chosen one is a navy pill that
/// slides under the words.
class PartSwitch extends StatelessWidget {
  const PartSwitch({super.key, required this.value, required this.labels, required this.onChanged});
  final Pathway? value;
  final (String, String, String) labels;
  final ValueChanged<Pathway?> onChanged;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    const options = [null, Pathway.part1, Pathway.part2];
    final names = [labels.$1, labels.$2, labels.$3];
    final i = options.indexOf(value);
    return Container(
      height: 48,
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(color: p.raised, borderRadius: BorderRadius.circular(24)),
      child: LayoutBuilder(
        builder: (context, box) {
          final w = box.maxWidth / 3;
          return Stack(
            children: [
              AnimatedPositionedDirectional(
                duration: Motion.of(context, Motion.medium),
                curve: Motion.enter,
                start: w * i,
                top: 0,
                bottom: 0,
                width: w,
                child: Container(
                  decoration: BoxDecoration(color: p.isDark ? Brand.skyOnNavy : Brand.navy, borderRadius: BorderRadius.circular(20)),
                ),
              ),
              Row(
                children: [
                  for (var k = 0; k < 3; k++)
                    Expanded(
                      child: Semantics(
                        selected: k == i,
                        button: true,
                        child: GestureDetector(
                          behavior: HitTestBehavior.opaque,
                          onTap: () {
                            Haptics.tap();
                            onChanged(options[k]);
                          },
                          child: Center(
                            child: AnimatedDefaultTextStyle(
                              duration: Motion.quick,
                              style: t.label.copyWith(color: k == i ? (p.isDark ? Brand.navy : Colors.white) : p.muted),
                              child: Text(names[k], maxLines: 1, overflow: TextOverflow.ellipsis),
                            ),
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

/// The first course, wide: its photo across the page, its name large under it.
class _Lead extends StatelessWidget {
  const _Lead({required this.course});
  final Course course;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    return Pressable(
      onTap: () => context.push('/course/${course.id}'),
      semantics: course.title,
      scale: 0.985,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: Space.gutter),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            AspectRatio(
              aspectRatio: 16 / 11,
              child: ClipRRect(
                borderRadius: BorderRadius.circular(Corner.panel),
                child: PhotoBox(course.photo, semantics: course.title),
              ),
            ),
            const SizedBox(height: Space.l),
            Text.rich(
              TextSpan(
                children: [
                  if (course.badge != null) ...[
                    TextSpan(
                      text: t.caps(course.badge == 'new' ? s.newBadge : s.popularBadge),
                      style: TextStyle(color: p.accentText),
                    ),
                    TextSpan(
                      text: '  ·  ',
                      style: TextStyle(color: p.faint),
                    ),
                  ],
                  TextSpan(text: t.caps(course.tagline ?? '')),
                ],
              ),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: t.kicker.copyWith(color: p.muted),
            ),
            const SizedBox(height: Space.s),
            Text(course.title, style: t.headline.copyWith(color: p.ink, fontSize: 26)),
            const SizedBox(height: Space.s),
            _Facts(course: course),
          ],
        ),
      ),
    );
  }
}

class _Facts extends StatelessWidget {
  const _Facts({required this.course});
  final Course course;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    final style = t.small.copyWith(color: p.muted);
    return Wrap(
      spacing: Space.l,
      runSpacing: 6,
      children: [
        Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Glyph(Symbols.play_lesson_rounded, size: 17, color: p.faint),
            const SizedBox(width: 5),
            Text(s.lessons(course.lessonCount), style: style),
          ],
        ),
        if (course.rating != null)
          Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Glyph(Symbols.star_rounded, size: 17, color: Brand.red, fill: true),
              const SizedBox(width: 4),
              Text(
                course.rating!.toStringAsFixed(1),
                style: style.copyWith(color: p.ink, fontWeight: FontWeight.w700),
              ),
              Text(' (${course.ratingCount})', style: style),
            ],
          ),
        if (course.enrolled)
          Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Glyph(Symbols.check_circle_rounded, size: 17, color: p.skyText, fill: true),
              const SizedBox(width: 5),
              Text(
                s.enrolled,
                style: style.copyWith(color: p.skyText, fontWeight: FontWeight.w700),
              ),
            ],
          ),
      ],
    );
  }
}

/// Two columns, the second set lower than the first, so the photos fall
/// like a contact sheet instead of a grid.
class _OffsetColumns extends StatelessWidget {
  const _OffsetColumns({required this.courses});
  final List<Course> courses;

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, box) {
        final w = (box.maxWidth - Space.l) / 2;
        final a = <Widget>[];
        final b = <Widget>[const SizedBox(height: 48)];
        for (var i = 0; i < courses.length; i++) {
          final card = Padding(
            padding: const EdgeInsets.only(bottom: Space.xxl),
            child: Stagger(
              index: i + 1,
              child: Postcard(course: courses[i], width: w, photoHeight: i % 3 == 0 ? w * 1.3 : w * 1.1),
            ),
          );
          (i.isEven ? a : b).add(card);
        }
        return Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(child: Column(children: a)),
            const SizedBox(width: Space.l),
            Expanded(child: Column(children: b)),
          ],
        );
      },
    );
  }
}

class _GridSkeleton extends StatelessWidget {
  const _GridSkeleton();

  @override
  Widget build(BuildContext context) => const Padding(
    padding: EdgeInsets.symmetric(horizontal: Space.gutter),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        AspectRatio(
          aspectRatio: 16 / 11,
          child: Skeleton(radius: Corner.panel),
        ),
        SizedBox(height: Space.l),
        Skeleton(width: 140, height: 12),
        SizedBox(height: 10),
        Skeleton(width: 260, height: 26),
        SizedBox(height: Space.xxl),
        Row(
          children: [
            Expanded(child: Skeleton(height: 200, radius: Corner.card)),
            SizedBox(width: Space.l),
            Expanded(child: Skeleton(height: 240, radius: Corner.card)),
          ],
        ),
      ],
    ),
  );
}
