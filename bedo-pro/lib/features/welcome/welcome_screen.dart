import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_symbols_icons/symbols.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/data/models.dart';
import '../../core/l10n/strings.dart';
import '../../core/motion.dart';
import '../../core/state.dart';
import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/kit.dart';

/// Before the app: the academy's story, read down one page in three
/// numbered chapters, with the three ways in held at the foot.
class WelcomeScreen extends ConsumerWidget {
  const WelcomeScreen({super.key});

  void _welcomed(WidgetRef ref) => ref.read(prefsProvider)?.setBool('bedo.welcomed', true);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    final top = MediaQuery.paddingOf(context).top;
    final bottom = MediaQuery.paddingOf(context).bottom;
    return Scaffold(
      body: Column(
        children: [
          Expanded(
            child: LayoutBuilder(
              builder: (context, box) {
                final plate = (box.maxHeight * 0.46).clamp(260.0, 440.0);
                return ListView(
                  padding: EdgeInsets.fromLTRB(Space.gutter, top + Space.m, Space.gutter, Space.section),
                  children: [
                    Row(
                      children: [
                        const Hero(tag: 'crest', child: Crest(size: 38)),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Text(
                            s.academy,
                            maxLines: 2,
                            style: t.small.copyWith(color: p.ink, fontWeight: FontWeight.w700, height: 1.2),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: Space.l),
                    Stagger(
                      index: 0,
                      child: SizedBox(
                        height: plate + 22,
                        child: Stack(
                          clipBehavior: Clip.none,
                          children: [
                            Positioned.fill(
                              bottom: 22,
                              child: ClipRRect(
                                borderRadius: BorderRadius.circular(Corner.panel),
                                child: const _SlowPhoto(photo: Photo('asset:assets/photos/candidate.jpg')),
                              ),
                            ),
                            PositionedDirectional(
                              start: Space.l,
                              bottom: 0,
                              child: Container(
                                padding: const EdgeInsets.fromLTRB(10, 10, 16, 10),
                                decoration: BoxDecoration(color: p.navyBlock, borderRadius: BorderRadius.circular(Corner.button)),
                                child: Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
                                      decoration: BoxDecoration(color: Brand.red, borderRadius: BorderRadius.circular(8)),
                                      child: Text('2027', style: t.numeral(12.5).copyWith(color: Colors.white)),
                                    ),
                                    const SizedBox(width: 10),
                                    ConstrainedBox(
                                      constraints: BoxConstraints(maxWidth: box.maxWidth - 150),
                                      child: Text(
                                        s.enrolling,
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: t.small.copyWith(color: Colors.white, fontWeight: FontWeight.w600),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: Space.xxl),
                    Stagger(
                      index: 1,
                      child: Text.rich(
                        TextSpan(
                          children: [
                            TextSpan(text: '${s.heroA} '),
                            TextSpan(
                              text: s.heroB,
                              style: TextStyle(color: p.skyText),
                            ),
                          ],
                        ),
                        style: t.display.copyWith(color: p.ink, fontSize: box.maxWidth < 360 ? 34 : 40),
                      ),
                    ),
                    const SizedBox(height: Space.l),
                    Stagger(
                      index: 2,
                      child: Text(s.heroLine, style: t.body.copyWith(color: p.muted)),
                    ),
                    _Chapter(
                      n: '01',
                      kicker: s.chapter1,
                      title: s.oneProgram,
                      children: [
                        _Rule(lead: 'P1', title: s.part1Title, line: s.part1Line),
                        _Rule(lead: 'P2', title: s.part2Title, line: s.part2Line, accent: true),
                      ],
                    ),
                    _Chapter(
                      n: '02',
                      kicker: s.chapter2,
                      title: s.whyLine,
                      children: [
                        Text(s.storyLearn, style: t.body.copyWith(color: p.muted)),
                        const SizedBox(height: Space.l),
                        _Rule(icon: Symbols.co_present_rounded, title: s.liveKicker, line: s.liveLine),
                        _Rule(icon: Symbols.front_hand_rounded, title: s.why1, line: s.why1Line),
                        _Rule(icon: Symbols.location_on_rounded, title: s.why4, line: s.why4Line),
                      ],
                    ),
                    _Chapter(
                      n: '03',
                      kicker: s.chapter3,
                      title: '${s.appName}.',
                      children: [
                        _Rule(icon: Symbols.play_circle_rounded, title: s.storyWhy1),
                        _Rule(icon: Symbols.quiz_rounded, title: s.storyWhy2),
                        _Rule(icon: Symbols.videocam_rounded, title: s.storyWhy3),
                      ],
                    ),
                  ],
                );
              },
            ),
          ),
          Container(
            padding: EdgeInsets.fromLTRB(Space.gutter, Space.l, Space.gutter, (bottom > 0 ? bottom : Space.l) + 2),
            decoration: BoxDecoration(
              color: p.surface,
              border: Border(top: BorderSide(color: p.line)),
            ),
            child: Column(
              children: [
                RedButton(
                  label: s.signIn,
                  onTap: () {
                    _welcomed(ref);
                    context.push('/sign-in');
                  },
                ),
                const SizedBox(height: Space.s),
                Row(
                  children: [
                    Expanded(
                      child: LineButton(
                        label: s.createAccount,
                        onTap: () {
                          _welcomed(ref);
                          context.push('/create');
                        },
                      ),
                    ),
                    const SizedBox(width: Space.s),
                    Expanded(
                      child: Pressable(
                        onTap: () {
                          _welcomed(ref);
                          context.go('/home');
                        },
                        semantics: s.guestGo,
                        child: SizedBox(
                          height: 54,
                          child: Center(
                            child: Text(
                              s.guestGo,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: t.label.copyWith(color: p.muted),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _Chapter extends StatelessWidget {
  const _Chapter({required this.n, required this.kicker, required this.title, required this.children});
  final String n;
  final String kicker;
  final String title;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    return Padding(
      padding: const EdgeInsets.only(top: Space.section + 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Text(n, style: t.numeral(13).copyWith(color: p.accentText)),
              const SizedBox(width: Space.s),
              Container(width: 22, height: 1, color: p.accentText),
              const SizedBox(width: Space.s),
              Expanded(child: Kicker(kicker, color: p.muted)),
            ],
          ),
          const SizedBox(height: Space.m),
          Text(title, style: t.headline.copyWith(color: p.ink)),
          const SizedBox(height: Space.xl),
          ...children,
        ],
      ),
    );
  }
}

/// One line of a chapter: a lead (an icon, or P1/P2), what, and a line under it, closed by a hairline.
class _Rule extends StatelessWidget {
  const _Rule({required this.title, this.line, this.icon, this.lead, this.accent = false});
  final String title;
  final String? line;
  final IconData? icon;
  final String? lead;
  final bool accent;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    return Container(
      padding: const EdgeInsets.symmetric(vertical: Space.l),
      decoration: BoxDecoration(
        border: Border(top: BorderSide(color: p.line)),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 48,
            child: lead != null
                ? Text(lead!, style: t.numeral(20).copyWith(color: accent ? p.accentText : p.skyText))
                : Glyph(icon!, size: 22, color: p.skyText),
          ),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: t.heading.copyWith(color: p.ink)),
                if (line != null) ...[const SizedBox(height: 4), Text(line!, style: t.small.copyWith(color: p.muted, fontSize: 14))],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// A photo that drifts in very slowly while it's on screen (still when motion is off).
class _SlowPhoto extends StatefulWidget {
  const _SlowPhoto({required this.photo});
  final Photo photo;

  @override
  State<_SlowPhoto> createState() => _SlowPhotoState();
}

class _SlowPhotoState extends State<_SlowPhoto> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: const Duration(seconds: 14))..forward();

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (Motion.reduced(context)) return PhotoBox(widget.photo, alignment: const Alignment(0, -0.3));
    return AnimatedBuilder(
      animation: _c,
      builder: (context, child) => Transform.scale(scale: 1.0 + 0.07 * Curves.easeOut.transform(_c.value), child: child),
      child: PhotoBox(widget.photo, alignment: const Alignment(0, -0.3)),
    );
  }
}
