import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart' hide TextDirection;
import 'package:material_symbols_icons/symbols.dart';

import '../../core/data/models.dart';
import '../../core/l10n/strings.dart';
import '../../core/look_controller.dart';
import '../../core/motion.dart';
import '../../core/state.dart';
import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/kit.dart';
import '../exams/exams_screen.dart';
import '../welcome/sign_in_screen.dart';
import 'parts.dart';

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final session = ref.watch(sessionProvider);
    final look = ref.watch(lookProvider);
    final p = context.palette;
    final s = context.s;
    final top = MediaQuery.paddingOf(context).top;
    return Scaffold(
      body: RefreshIndicator(
        color: Brand.red,
        backgroundColor: p.surface,
        onRefresh: () async {
          ref.invalidate(myCoursesProvider);
          ref.invalidate(nextLiveProvider);
          ref.invalidate(coursesProvider);
          await ref.read(myCoursesProvider(false).future).catchError((_) => <MyCourse>[]);
        },
        child: CustomScrollView(
          slivers: [
            SliverPersistentHeader(
              pinned: true,
              delegate: _Masthead(top: top, student: session.student, unread: session.signedIn),
            ),
            if (session.signedIn) ...[
              const SliverToBoxAdapter(child: Stagger(index: 0, child: ResumePlate())),
              const SliverToBoxAdapter(child: Stagger(index: 1, child: LiveTicket())),
            ] else
              SliverToBoxAdapter(
                child: Stagger(index: 0, child: _SignInCard(onTap: () => context.push('/sign-in'))),
              ),
            const SliverToBoxAdapter(child: _OfflineNote()),
            // The academy's announcement from Studio, when it has one on.
            if (look.bannerText(s.ar ? 'ar' : 'en') case final text?) SliverToBoxAdapter(child: _Announcement(text: text, link: look.bannerLink)),
            // Home's sections in the order set in Studio (as designed unless changed), without the hidden ones.
            for (final id in look.homeSections)
              if (!look.hiddenSections.contains(id)) ..._section(context, id),
            const SliverToBoxAdapter(child: SizedBox(height: Space.section)),
          ],
        ),
      ),
    );
  }
}

/// One of Home's sections (Look.defaultHomeSections): its heading and its body.
List<Widget> _section(BuildContext context, String id) {
  final s = context.s;
  return switch (id) {
    'program' => [
      SliverToBoxAdapter(child: SectionHead(kicker: s.theProgram, title: s.oneProgram)),
      const SliverToBoxAdapter(child: Stagger(index: 2, child: PathwayPair())),
    ],
    'exams' => [
      SliverToBoxAdapter(
        child: SectionHead(kicker: s.examTools, title: s.examToolsLine, action: s.seeAll, onAction: () => context.go('/exams')),
      ),
      const SliverToBoxAdapter(child: ExamDesk()),
    ],
    'courses' => [
      SliverToBoxAdapter(
        child: SectionHead(kicker: s.startWith, title: s.startWithLine, action: s.seeAll, onAction: () => context.go('/courses')),
      ),
      const SliverToBoxAdapter(child: Postcards()),
    ],
    'why' => [
      SliverToBoxAdapter(child: SectionHead(kicker: s.whyKicker, title: s.whyLine)),
      const SliverToBoxAdapter(child: WhyLedger()),
    ],
    'champions' => [
      SliverToBoxAdapter(child: SectionHead(kicker: s.champions, title: s.championsLine)),
      const SliverToBoxAdapter(child: Champions()),
    ],
    'vision' => [const SliverToBoxAdapter(child: VisionPlate())],
    _ => const [],
  };
}

/// The academy's announcement on Home (set in Studio): a flat sky band with
/// its words, and its page when it links one.
class _Announcement extends StatelessWidget {
  const _Announcement({required this.text, this.link});
  final String text;
  final String? link;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    final body = Container(
      padding: const EdgeInsets.fromLTRB(Space.l, Space.m, Space.l, Space.m),
      decoration: BoxDecoration(color: p.skyTint, borderRadius: BorderRadius.circular(Corner.card)),
      child: Row(
        children: [
          Glyph(Symbols.campaign_rounded, size: 20, color: p.skyText),
          const SizedBox(width: Space.m),
          Expanded(child: Text(text, style: t.small.copyWith(color: p.ink, fontSize: 14))),
          if (link != null) ...[
            const SizedBox(width: Space.s),
            Glyph(Symbols.chevron_right_rounded, size: 20, color: p.skyText, mirror: true),
          ],
        ],
      ),
    );
    return Padding(
      padding: const EdgeInsets.fromLTRB(Space.gutter, Space.m, Space.gutter, 0),
      child: link == null
          ? body
          : Pressable(
              semantics: text,
              onTap: () => context.push('/page/${ExamPage.announcement.name}'),
              child: body,
            ),
    );
  }
}

/// The top of Home: today's date over the greeting, set large; scrolling
/// folds it into a slim bar with the crest and the app's name.
class _Masthead extends SliverPersistentHeaderDelegate {
  _Masthead({required this.top, required this.student, required this.unread});
  final double top;
  final Student? student;
  final bool unread;

  @override
  double get maxExtent => top + 150;
  @override
  double get minExtent => top + 64;

  @override
  bool shouldRebuild(_Masthead o) => o.top != top || o.student?.id != student?.id || o.unread != unread;

  @override
  Widget build(BuildContext context, double shrink, bool overlaps) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    final f = (shrink / (maxExtent - minExtent)).clamp(0.0, 1.0);
    final hour = DateTime.now().hour;
    final name = student?.firstName;
    final hello = name == null ? s.welcome : (hour < 12 ? s.goodMorning(name) : (hour < 18 ? s.goodAfternoon(name) : s.goodEvening(name)));
    final date = DateFormat('EEEE d MMMM', t.arabic ? 'ar' : 'en').format(DateTime.now());
    return Container(
      color: p.ground.withValues(alpha: f),
      child: Stack(
        children: [
          // Folded: the crest and the name, in a slim bar with a hairline.
          Positioned(
            left: 0,
            right: 0,
            top: top,
            height: 64,
            child: Opacity(
              opacity: Curves.easeIn.transform(f),
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: Space.gutter),
                child: Row(
                  children: [
                    const Crest(size: 30),
                    const SizedBox(width: 10),
                    Text(s.appName, style: t.heading.copyWith(color: p.ink)),
                  ],
                ),
              ),
            ),
          ),
          // Open: the date and the greeting.
          PositionedDirectional(
            start: Space.gutter,
            end: 120,
            bottom: 18 + 8 * f,
            child: Opacity(
              opacity: 1 - Curves.easeOut.transform((f * 1.6).clamp(0, 1)),
              child: Transform.translate(
                offset: Offset(0, -12 * f),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Kicker(date, color: p.muted),
                    const SizedBox(height: 8),
                    Text(
                      hello,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: t.headline.copyWith(color: p.ink),
                    ),
                  ],
                ),
              ),
            ),
          ),
          PositionedDirectional(
            end: Space.gutter,
            top: top + 10,
            child: Row(
              children: [
                RoundIcon(icon: Symbols.search_rounded, semantics: s.searchTitle, onTap: () => context.push('/search')),
                const SizedBox(width: Space.s),
                RoundIcon(icon: Symbols.notifications_rounded, dot: unread, semantics: s.notifications, onTap: () => context.push('/notifications')),
              ],
            ),
          ),
          Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            child: Opacity(
              opacity: f,
              child: Container(height: 1, color: p.line),
            ),
          ),
        ],
      ),
    );
  }
}

class _SignInCard extends StatelessWidget {
  const _SignInCard({required this.onTap});
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final t = context.type;
    final p = context.palette;
    return Padding(
      padding: const EdgeInsets.fromLTRB(Space.gutter, Space.s, Space.gutter, 0),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(Corner.panel),
        child: Container(
          color: p.navyBlock,
          child: Stack(
            children: [
              const PositionedDirectional(end: -36, bottom: -40, child: Opacity(opacity: 0.07, child: Crest(size: 190))),
              Padding(
                padding: const EdgeInsets.all(Space.xl + 2),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Kicker(s.academy, color: Brand.skyOnNavy),
                    const SizedBox(height: Space.m),
                    Text(s.signInToSee, style: t.title.copyWith(color: Colors.white)),
                    const SizedBox(height: Space.s),
                    Text(s.signInToSeeLine, style: t.small.copyWith(color: Brand.mist, fontSize: 14)),
                    const SizedBox(height: Space.xl),
                    RedButton(label: s.signIn, onTap: onTap, expand: false),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Links into the exam centre from Home: the mock exam as a photograph on
/// a navy foot, then the other three pages as an index.
class ExamDesk extends StatelessWidget {
  const ExamDesk({super.key});

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: Space.gutter),
      child: Column(
        children: [
          Pressable(
            onTap: () => context.push('/page/${ExamPage.mock.name}'),
            semantics: s.mockExam,
            child: ClipRRect(
              borderRadius: BorderRadius.circular(Corner.panel),
              child: ColoredBox(
                color: p.navyBlock,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    SizedBox(
                      height: 156,
                      child: Stack(
                        fit: StackFit.expand,
                        children: [
                          const PhotoBox(Photo('asset:assets/photos/sim-lab.jpg'), alignment: Alignment(0, -0.2)),
                          PositionedDirectional(
                            top: Space.l,
                            start: Space.l,
                            child: Container(
                              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                              decoration: BoxDecoration(color: Brand.red, borderRadius: BorderRadius.circular(10)),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  const Glyph(Symbols.timer_rounded, size: 15, color: Colors.white, weight: 600),
                                  const SizedBox(width: 5),
                                  Text(t.caps(s.timed), style: t.kicker.copyWith(color: Colors.white)),
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    Padding(
                      padding: const EdgeInsets.fromLTRB(Space.xl, Space.l, Space.l, Space.l + 2),
                      child: Row(
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(s.mockExam, style: t.title.copyWith(color: Colors.white, fontSize: 22)),
                                const SizedBox(height: 4),
                                Text(s.mockLine, style: t.small.copyWith(color: Brand.mist)),
                              ],
                            ),
                          ),
                          const SizedBox(width: Space.m),
                          Container(
                            width: 46,
                            height: 46,
                            decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle),
                            child: Center(child: Glyph(Symbols.north_east_rounded, size: 22, color: Brand.navy, mirror: true, weight: 600)),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
          const SizedBox(height: Space.m),
          Container(
            decoration: cardDecoration(p),
            child: Column(
              children: [
                ExamIndexRow(n: '02', icon: Symbols.history_rounded, title: s.pastResults, line: s.pastResultsLine, page: ExamPage.results),
                Divider(height: 1, indent: 64, color: p.line),
                ExamIndexRow(n: '03', icon: Symbols.verified_user_rounded, title: s.verification, line: s.verificationLine, page: ExamPage.verification),
                Divider(height: 1, indent: 64, color: p.line),
                ExamIndexRow(n: '04', icon: Symbols.co_present_rounded, title: s.freeLectures, line: s.freeLecturesLine, page: ExamPage.lectures),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// When the academy can't be reached: one calm line at the top of Home, and a way to try again.
class _OfflineNote extends ConsumerWidget {
  const _OfflineNote();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final failed = ref.watch(coursesProvider((null, ''))).hasError;
    if (!failed) return const SizedBox.shrink();
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    return Padding(
      padding: const EdgeInsets.fromLTRB(Space.gutter, Space.m, Space.gutter, 0),
      child: Container(
        padding: const EdgeInsets.all(Space.l),
        decoration: cardDecoration(p),
        child: Row(
          children: [
            Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(color: p.raised, borderRadius: BorderRadius.circular(Corner.chip)),
              child: Center(child: Glyph(Symbols.wifi_off_rounded, size: 20, color: p.ink)),
            ),
            const SizedBox(width: Space.m),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(s.offlineTitle, style: t.heading.copyWith(color: p.ink, fontSize: 15.5)),
                  Text(s.offline, style: t.small.copyWith(color: p.muted, fontSize: 12.5)),
                ],
              ),
            ),
            Pressable(
              onTap: () => ref.invalidate(coursesProvider),
              child: Padding(
                padding: const EdgeInsets.all(Space.s),
                child: Text(s.tryAgain, style: t.label.copyWith(color: p.skyText, fontSize: 13)),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
