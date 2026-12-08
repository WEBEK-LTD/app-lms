import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart' hide TextDirection;
import 'package:material_symbols_icons/symbols.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../core/data/models.dart';
import '../../core/l10n/strings.dart';
import '../../core/state.dart';
import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/kit.dart';

/// The course in progress: its photograph as a band, and under it a navy
/// plate where a ring of how far you are sits half over the photo's edge.
class ResumePlate extends ConsumerWidget {
  const ResumePlate({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final mine = ref.watch(myCoursesProvider(false));
    return Padding(
      padding: const EdgeInsets.fromLTRB(Space.gutter, Space.s, Space.gutter, 0),
      child: mine.when(
        loading: () => const _PlateSkeleton(),
        error: (_, _) => const SizedBox.shrink(),
        data: (list) => list.isEmpty ? const SizedBox.shrink() : _Plate(mine: list.first),
      ),
    );
  }
}

class _Plate extends StatelessWidget {
  const _Plate({required this.mine});
  final MyCourse mine;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final t = context.type;
    final p = context.palette;
    const band = 150.0;
    const ring = 76.0;
    void open() => context.push(mine.next != null ? '/lesson/${mine.next!.id}' : '/course/${mine.course.id}');
    return Pressable(
      onTap: open,
      semantics: '${s.resume}: ${mine.course.title}',
      scale: 0.985,
      child: ClipRRect(
        borderRadius: BorderRadius.circular(Corner.panel),
        child: ColoredBox(
          color: p.navyBlock,
          child: Stack(
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  SizedBox(
                    height: band,
                    child: PhotoBox(mine.course.photo, alignment: const Alignment(0, -0.2)),
                  ),
                  Padding(
                    padding: const EdgeInsets.fromLTRB(Space.xl, ring / 2 + Space.m, Space.xl, Space.xl),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Kicker(s.keepGoing, color: Brand.skyOnNavy),
                        const SizedBox(height: Space.s),
                        Text(
                          mine.course.title,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: t.title.copyWith(color: Colors.white),
                        ),
                        if (mine.next != null) ...[
                          const SizedBox(height: 6),
                          Text(
                            s.nextUp(mine.next!.title),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: t.small.copyWith(color: Brand.mist),
                          ),
                        ],
                        const SizedBox(height: Space.l),
                        Row(
                          children: [
                            Expanded(
                              child: ProgressLine(value: mine.percent / 100, track: Colors.white.withValues(alpha: 0.14), height: 3),
                            ),
                            const SizedBox(width: Space.m),
                            Text(s.lessonsOf(mine.done, mine.total), style: t.small.copyWith(color: Brand.mist, fontSize: 12)),
                          ],
                        ),
                        const SizedBox(height: Space.l),
                        RedButton(label: s.resume, icon: Symbols.play_arrow_rounded, onTap: open),
                      ],
                    ),
                  ),
                ],
              ),
              PositionedDirectional(
                start: Space.xl,
                top: band - ring / 2,
                child: Container(
                  width: ring,
                  height: ring,
                  padding: const EdgeInsets.all(6),
                  decoration: BoxDecoration(color: p.navyBlock, shape: BoxShape.circle),
                  child: ProgressRing(
                    value: mine.percent / 100,
                    size: ring - 12,
                    stroke: 5,
                    track: Colors.white.withValues(alpha: 0.14),
                    child: Text('${mine.percent}%', style: t.numeral(17).copyWith(color: Colors.white)),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _PlateSkeleton extends StatelessWidget {
  const _PlateSkeleton();

  @override
  Widget build(BuildContext context) => Container(
    decoration: cardDecoration(context.palette, radius: Corner.panel),
    clipBehavior: Clip.antiAlias,
    child: const Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Skeleton(height: 150, radius: 0),
        Padding(
          padding: EdgeInsets.all(Space.xl),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Skeleton(width: 120, height: 12),
              SizedBox(height: 12),
              Skeleton(width: 240, height: 22),
              SizedBox(height: 18),
              Skeleton(height: 52, radius: 26),
            ],
          ),
        ),
      ],
    ),
  );
}

/// The next live class as a ticket: its day as a stub on the start, a
/// perforation, then what it is.
class LiveTicket extends ConsumerWidget {
  const LiveTicket({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final live = ref.watch(nextLiveProvider).value;
    if (live == null) return const SizedBox.shrink();
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    final lang = t.arabic ? 'ar' : 'en';
    final day = DateFormat('d', lang).format(live.startsAt);
    final month = DateFormat('MMM', lang).format(live.startsAt);
    final time = DateFormat.jm(lang).format(live.startsAt);
    return Padding(
      padding: const EdgeInsets.fromLTRB(Space.gutter, Space.m, Space.gutter, 0),
      child: Pressable(
        onTap: () {
          final url = live.joinUrl;
          if (url != null) launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication);
        },
        semantics: '${s.liveKicker}: ${live.title}',
        child: Container(
          decoration: cardDecoration(p),
          child: IntrinsicHeight(
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Container(
                  width: 78,
                  decoration: BoxDecoration(
                    color: p.redTint,
                    borderRadius: BorderRadiusDirectional.horizontal(start: const Radius.circular(Corner.card)).resolve(Directionality.of(context)),
                  ),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(day, style: t.numeral(30).copyWith(color: p.accentText)),
                      const SizedBox(height: 2),
                      Text(t.caps(month), style: t.kicker.copyWith(color: p.accentText)),
                    ],
                  ),
                ),
                const _Perforation(),
                Expanded(
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(Space.l, Space.l, Space.l, Space.l),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Row(
                          children: [
                            Container(
                              width: 7,
                              height: 7,
                              decoration: BoxDecoration(color: live.live ? Brand.red : p.skyText, shape: BoxShape.circle),
                            ),
                            const SizedBox(width: 6),
                            Flexible(
                              child: Text(
                                '${t.caps(s.liveKicker)} · $time',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: t.kicker.copyWith(color: p.muted),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 6),
                        Text(
                          live.title,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: t.heading.copyWith(color: p.ink),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          live.courseTitle,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: t.small.copyWith(color: p.muted),
                        ),
                      ],
                    ),
                  ),
                ),
                Padding(
                  padding: const EdgeInsetsDirectional.only(end: Space.l),
                  child: Center(child: Glyph(Symbols.videocam_rounded, size: 24, color: live.joinUrl != null ? Brand.red : p.faint)),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _Perforation extends StatelessWidget {
  const _Perforation();

  @override
  Widget build(BuildContext context) => SizedBox(width: 1, child: CustomPaint(painter: _Dashes(context.palette.line)));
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

/// ADC Part 1 and Part 2 side by side, each with its part number set huge:
/// Part 1 on paper, Part 2 on navy.
class PathwayPair extends StatelessWidget {
  const PathwayPair({super.key});

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: Space.gutter),
      child: IntrinsicHeight(
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Expanded(
              child: _PartTile(n: '1', kind: s.part1Kind, title: s.part1Title, line: s.part1Line, navy: false, onTap: () => context.go('/courses?part=1')),
            ),
            const SizedBox(width: Space.m),
            Expanded(
              child: _PartTile(n: '2', kind: s.part2Kind, title: s.part2Title, line: s.part2Line, navy: true, onTap: () => context.go('/courses?part=2')),
            ),
          ],
        ),
      ),
    );
  }
}

class _PartTile extends StatelessWidget {
  const _PartTile({required this.n, required this.kind, required this.title, required this.line, required this.navy, required this.onTap});
  final String n;
  final String kind;
  final String title;
  final String line;
  final bool navy;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    final ink = navy ? Colors.white : p.ink;
    final soft = navy ? Brand.mist : p.muted;
    return Pressable(
      onTap: onTap,
      semantics: title,
      child: Container(
        constraints: const BoxConstraints(minHeight: 232),
        padding: const EdgeInsets.all(Space.l + 2),
        decoration: navy ? BoxDecoration(color: p.navyBlock, borderRadius: BorderRadius.circular(Corner.panel)) : cardDecoration(p, radius: Corner.panel),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(n, style: t.numeral(76).copyWith(color: navy ? Brand.skyOnNavy : Brand.red, height: 0.86)),
                const Spacer(),
                Glyph(Symbols.arrow_outward_rounded, size: 22, color: ink, mirror: true),
              ],
            ),
            const Spacer(),
            const SizedBox(height: Space.l),
            Text(t.caps(kind), style: t.kicker.copyWith(color: navy ? Brand.skyOnNavy : p.accentText)),
            const SizedBox(height: 6),
            Text(title, style: t.heading.copyWith(color: ink, fontSize: 17.5)),
            const SizedBox(height: 6),
            Text(line, style: t.small.copyWith(color: soft, fontSize: 12.5)),
          ],
        ),
      ),
    );
  }
}

/// Courses as postcards on a line: the photo, then its name and format
/// under it on the page (words never sit on a photo here).
class Postcards extends ConsumerWidget {
  const Postcards({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final list = ref.watch(coursesProvider((null, '')));
    return SizedBox(
      height: 318,
      child: list.when(
        loading: () => ListView.separated(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.symmetric(horizontal: Space.gutter),
          itemCount: 3,
          separatorBuilder: (_, _) => const SizedBox(width: Space.l),
          itemBuilder: (_, _) => const SizedBox(
            width: 214,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Skeleton(height: 230, radius: Corner.card),
                SizedBox(height: 14),
                Skeleton(width: 170, height: 16),
                SizedBox(height: 8),
                Skeleton(width: 110, height: 12),
              ],
            ),
          ),
        ),
        error: (_, _) => Center(
          child: Text(context.s.somethingWrong, style: context.type.small.copyWith(color: context.palette.muted)),
        ),
        data: (courses) => ListView.separated(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.symmetric(horizontal: Space.gutter),
          itemCount: courses.length,
          separatorBuilder: (_, _) => const SizedBox(width: Space.l),
          itemBuilder: (context, i) => Postcard(course: courses[i], width: 214, photoHeight: 230),
        ),
      ),
    );
  }
}

class Postcard extends StatelessWidget {
  const Postcard({super.key, required this.course, required this.width, required this.photoHeight});
  final Course course;
  final double width;
  final double photoHeight;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    final part = switch (course.pathway) {
      Pathway.part1 => s.part1,
      Pathway.part2 => s.part2,
      Pathway.other => null,
    };
    return Pressable(
      onTap: () => context.push('/course/${course.id}'),
      semantics: course.title,
      child: SizedBox(
        width: width,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            SizedBox(
              height: photoHeight,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(Corner.card),
                    child: PhotoBox(course.photo, semantics: course.title),
                  ),
                  if (part != null)
                    PositionedDirectional(
                      top: 12,
                      start: 12,
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                        decoration: BoxDecoration(color: course.pathway == Pathway.part2 ? Brand.navy : Colors.white, borderRadius: BorderRadius.circular(10)),
                        child: Text(t.caps(part), style: t.kicker.copyWith(color: course.pathway == Pathway.part2 ? Colors.white : Brand.navy)),
                      ),
                    ),
                  if (course.enrolled)
                    PositionedDirectional(
                      top: 12,
                      end: 12,
                      child: Container(
                        width: 30,
                        height: 30,
                        decoration: const BoxDecoration(color: Brand.red, shape: BoxShape.circle),
                        child: Center(
                          child: Semantics(
                            label: s.enrolled,
                            child: const Glyph(Symbols.check_rounded, size: 18, color: Colors.white, weight: 700),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
            const SizedBox(height: 14),
            Text(
              course.title,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: t.heading.copyWith(color: p.ink),
            ),
            const SizedBox(height: 4),
            Text(
              course.tagline ?? (course.teacher ?? ''),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: t.small.copyWith(color: p.muted),
            ),
          ],
        ),
      ),
    );
  }
}

/// Why the academy, as an index: numbers in sky, the reason, its line.
class WhyLedger extends StatelessWidget {
  const WhyLedger({super.key});

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    final rows = [(s.why1, s.why1Line), (s.why2, s.why2Line), (s.why3, s.why3Line), (s.why4, s.why4Line)];
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: Space.gutter),
      child: Column(
        children: [
          for (var i = 0; i < rows.length; i++) ...[
            Container(height: 1, color: p.line),
            Padding(
              padding: const EdgeInsets.symmetric(vertical: Space.xl),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  SizedBox(
                    width: 56,
                    child: Text('0${i + 1}', style: t.numeral(26).copyWith(color: p.skyText)),
                  ),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(rows[i].$1, style: t.heading.copyWith(color: p.ink)),
                        const SizedBox(height: 6),
                        Text(rows[i].$2, style: t.small.copyWith(color: p.muted, fontSize: 14)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
          Container(height: 1, color: p.line),
        ],
      ),
    );
  }
}

/// The academy's champions: its figures (from its Facebook page) and two of
/// their own words.
class Champions extends StatelessWidget {
  const Champions({super.key});

  static const _quotes = [
    (
      'Thanks to you I finally passed the ADC practical exam, after attempting it before with other mentors. Dr Bedo’s team is the best — special thanks to the Parramatta academy.',
      'Matias Martin',
      'Parramatta · Passed ADC Part 2',
    ),
    (
      'The Part 2 technical course was super useful and gave me confidence for the exam. All the tutors are very helpful and supportive. Highly recommend!',
      'Haya Noor',
      'Facebook review',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: Space.gutter),
      child: Column(
        children: [
          Container(
            padding: const EdgeInsets.all(Space.xl + 2),
            decoration: BoxDecoration(color: p.navyBlock, borderRadius: BorderRadius.circular(Corner.panel)),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('100%', style: t.numeral(64).copyWith(color: Colors.white)),
                      const SizedBox(height: 6),
                      Text(s.recommend, style: t.heading.copyWith(color: Brand.skyOnNavy)),
                    ],
                  ),
                ),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    Text('349', style: t.numeral(30).copyWith(color: Colors.white)),
                    const SizedBox(height: 4),
                    SizedBox(
                      width: 110,
                      child: Text(
                        s.reviewsOnFacebook,
                        textAlign: TextAlign.end,
                        style: t.small.copyWith(color: Brand.mist, fontSize: 12),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          for (final q in _quotes) ...[
            const SizedBox(height: Space.m),
            Container(
              padding: const EdgeInsets.fromLTRB(Space.xl, Space.l, Space.xl, Space.xl),
              decoration: cardDecoration(p, radius: Corner.panel),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('“', style: t.numeral(54).copyWith(color: Brand.red, height: 1)),
                  Directionality(
                    textDirection: TextDirection.ltr,
                    child: Text(
                      q.$1,
                      style: t.body.copyWith(color: p.ink, fontFamily: BedoType.latinFamily, letterSpacing: 0),
                    ),
                  ),
                  const SizedBox(height: Space.l),
                  Directionality(
                    textDirection: TextDirection.ltr,
                    child: Row(
                      children: [
                        Monogram(initials: q.$2.split(' ').map((w) => w[0]).take(2).join(), size: 38),
                        const SizedBox(width: Space.m),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                q.$2,
                                style: t.label.copyWith(color: p.ink, fontFamily: BedoType.latinFamily),
                              ),
                              Text(
                                q.$3,
                                style: t.small.copyWith(color: p.muted, fontSize: 12, fontFamily: BedoType.latinFamily),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }
}

/// The academy's sign-off line, on navy, with the crest.
class VisionPlate extends StatelessWidget {
  const VisionPlate({super.key});

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final t = context.type;
    final p = context.palette;
    return Padding(
      padding: const EdgeInsets.fromLTRB(Space.gutter, Space.section, Space.gutter, 0),
      child: Container(
        padding: const EdgeInsets.fromLTRB(Space.xl + 2, Space.xxl, Space.xl + 2, Space.xxl),
        decoration: BoxDecoration(color: p.navyBlock, borderRadius: BorderRadius.circular(Corner.panel)),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Crest(size: 56),
            const SizedBox(height: Space.xl),
            Text(s.visionA, style: t.display.copyWith(color: Colors.white, fontSize: 36)),
            Text(s.visionB, style: t.display.copyWith(color: Brand.skyOnNavy, fontSize: 36)),
            const SizedBox(height: Space.l),
            Text(s.academyLine, style: t.small.copyWith(color: Brand.mist, fontSize: 14)),
          ],
        ),
      ),
    );
  }
}
