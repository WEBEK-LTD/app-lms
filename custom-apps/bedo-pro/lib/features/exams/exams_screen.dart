import 'package:material_ui/material_ui.dart';
import 'package:go_router/go_router.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../../core/data/models.dart';
import '../../generated/build_config.g.dart';
import '../../core/l10n/strings.dart';
import '../../core/motion.dart';
import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/backdrop.dart';
import '../../widgets/kit.dart';

/// The academy's pages the app opens inside itself (never as a visible link):
/// the exam pages, and the legal, contact and help pages. The addresses are
/// the live site's own (checked against australiandentalacademy.com); in
/// Arabic the app opens the site's Arabic page (`/ar/…`).
enum ExamPage {
  mock('/mock_exam/'),
  results('/dashboard/my-past-results/'),
  lectures('/dashboard/free_lectures/'),
  verification('https://verificationacademy.com.tr/'),
  privacy('/privacy-policy/'),
  terms('/terms-and-conditions/'),
  cookies('/cookie-policy/'),
  contact('/contact/'),
  about('/about/'),
  faq('/faq/'),
  // The site's public account deletion page: the web route the stores ask for.
  deleteAccount('/account/delete/'),
  // The page Home's announcement opens (its link from Studio; the site's home until one is set).
  announcement('/');

  const ExamPage(this.path);

  /// A path on the academy's site, or (verification) a whole address elsewhere.
  final String path;

  /// The client's site, from the build config.
  static const site = builtSiteUrl;

  /// The academy's own site: opened signed in, its header and footer hidden.
  bool get ownSite => !path.startsWith('https://');

  /// Addresses the academy changed in Studio (Look.linkKeys): a path on its
  /// site, or a full address on it (checked by the platform).
  static Map<String, String> overrides = const {};

  /// The page's address in the app's language.
  String url({required bool arabic}) {
    final changed = overrides[name];
    if (changed != null) return changed.startsWith('https://') ? changed : '$site${arabic ? '/ar' : ''}$changed';
    return ownSite ? '$site${arabic ? '/ar' : ''}$path' : path;
  }

  String title(S s) => switch (this) {
    mock => s.mockExam,
    results => s.pastResults,
    lectures => s.freeLectures,
    verification => s.verification,
    privacy => s.privacy,
    terms => s.terms,
    cookies => s.cookies,
    contact => s.writeToUs,
    about => s.about,
    faq => s.faqTitle,
    deleteAccount => s.deleteAccount,
    announcement => s.academy,
  };

  String line(S s) => switch (this) {
    mock => s.mockBody,
    results => s.pastResultsLine,
    lectures => s.freeLecturesLine,
    verification => s.verificationLine,
    privacy => s.privacyLine,
    terms => s.legal,
    cookies => s.legal,
    contact => s.helpLine,
    about => s.aboutLine,
    faq => s.helpLine,
    deleteAccount => s.deleteWebLine,
    announcement => s.academyLine,
  };
}

class ExamsScreen extends StatelessWidget {
  const ExamsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    final top = MediaQuery.paddingOf(context).top;
    return Scaffold(
      body: ListView(
        padding: EdgeInsets.fromLTRB(Space.gutter, top + Space.xl, Space.gutter, Space.section),
        children: [
          TitleBlock(title: s.examsTitle, line: s.examsLine),
          const SizedBox(height: Space.xxl),
          Stagger(index: 0, child: _MockPlate()),
          const SizedBox(height: Space.m),
          Stagger(
            index: 1,
            child: Container(
              decoration: cardDecoration(p, radius: Corner.panel),
              child: Column(
                children: [
                  ExamIndexRow(n: '02', icon: Symbols.history_rounded, title: s.pastResults, line: s.pastResultsLine, page: ExamPage.results),
                  Divider(height: 1, indent: 64, color: p.line),
                  ExamIndexRow(n: '03', icon: Symbols.verified_user_rounded, title: s.verification, line: s.verificationLine, page: ExamPage.verification),
                ],
              ),
            ),
          ),
          const SizedBox(height: Space.m),
          Stagger(index: 2, child: _LecturesCard()),
          const SizedBox(height: Space.xxl),
          Row(
            children: [
              Glyph(Symbols.lock_rounded, size: 18, color: p.faint, fill: true),
              const SizedBox(width: Space.s),
              Expanded(
                child: Text(s.webSignedIn, style: t.small.copyWith(color: p.muted)),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _MockPlate extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    return ClipRRect(
      borderRadius: BorderRadius.circular(Corner.panel),
      child: ColoredBox(
        color: p.navyBlock,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const SizedBox(height: 200, child: PhotoBox(Photo('asset:assets/photos/sim-lab.jpg'), alignment: Alignment(0, -0.1))),
            Padding(
              padding: const EdgeInsets.all(Space.xl + 2),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Text('01', style: t.numeral(14).copyWith(color: Brand.skyOnNavy)),
                      const SizedBox(width: Space.m),
                      Expanded(
                        child: Text(
                          t.caps('${s.mockExam} · ${s.timed}'),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: t.kicker.copyWith(color: Brand.skyOnNavy),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: Space.m),
                  Text(s.mockLine, style: t.title.copyWith(color: Colors.white, fontSize: 25)),
                  const SizedBox(height: Space.s),
                  Text(s.mockBody, style: t.small.copyWith(color: Brand.mist, fontSize: 14)),
                  const SizedBox(height: Space.xl),
                  RedButton(label: s.startMock, onTap: () => context.push('/page/${ExamPage.mock.name}')),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _LecturesCard extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    return Pressable(
      onTap: () => context.push('/page/${ExamPage.lectures.name}'),
      semantics: s.freeLectures,
      child: Container(
        decoration: cardDecoration(p, radius: Corner.panel),
        clipBehavior: Clip.antiAlias,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const SizedBox(height: 150, child: PhotoBox(Photo('asset:assets/photos/class.jpg'), alignment: Alignment(0, 0.2))),
            Padding(
              padding: const EdgeInsets.all(Space.xl),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('04', style: t.numeral(14).copyWith(color: p.skyText)),
                  const SizedBox(width: Space.m),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(s.freeLectures, style: t.heading.copyWith(color: p.ink, fontSize: 19)),
                        const SizedBox(height: 4),
                        Text(s.freeLecturesLine, style: t.small.copyWith(color: p.muted)),
                      ],
                    ),
                  ),
                  const SizedBox(width: Space.s),
                  Glyph(Symbols.arrow_outward_rounded, size: 22, color: p.ink, mirror: true),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// One of the exam pages as a line of an index: its number, icon, name, line.
class ExamIndexRow extends StatelessWidget {
  const ExamIndexRow({super.key, required this.n, required this.icon, required this.title, required this.line, required this.page});
  final String n;
  final IconData icon;
  final String title;
  final String line;
  final ExamPage page;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    return Pressable(
      onTap: () => context.push('/page/${page.name}'),
      semantics: title,
      scale: 0.985,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(Space.l, Space.l, Space.l, Space.l),
        child: Row(
          children: [
            Container(
              width: 36,
              height: 36,
              decoration: BoxDecoration(color: p.skyTint, borderRadius: BorderRadius.circular(12)),
              child: Center(child: Glyph(icon, size: 20, color: p.skyText)),
            ),
            const SizedBox(width: Space.m),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: t.heading.copyWith(color: p.ink, fontSize: 16)),
                  const SizedBox(height: 2),
                  Text(
                    line,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: t.small.copyWith(color: p.muted, fontSize: 12.5),
                  ),
                ],
              ),
            ),
            Text(n, style: t.numeral(13).copyWith(color: p.faint)),
            const SizedBox(width: Space.s),
            Glyph(Symbols.chevron_right_rounded, size: 22, color: p.faint, mirror: true),
          ],
        ),
      ),
    );
  }
}
