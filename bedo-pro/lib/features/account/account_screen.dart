import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../../core/l10n/strings.dart';
import '../../core/motion.dart';
import '../../core/state.dart';
import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/kit.dart';

class AccountScreen extends ConsumerWidget {
  const AccountScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    final session = ref.watch(sessionProvider);
    final settings = ref.watch(settingsProvider);
    final student = session.student;
    final top = MediaQuery.paddingOf(context).top;
    return Scaffold(
      body: ListView(
        padding: EdgeInsets.fromLTRB(Space.gutter, top + Space.xl, Space.gutter, Space.section),
        children: [
          Text(s.accountTitle, style: t.display.copyWith(color: p.ink)),
          const SizedBox(height: Space.xl),
          Stagger(
            index: 0,
            child: ClipRRect(
              borderRadius: BorderRadius.circular(Corner.panel),
              child: Container(
                color: p.navyBlock,
                child: Stack(
                  children: [
                    const PositionedDirectional(end: -30, top: -26, child: Opacity(opacity: 0.07, child: Crest(size: 170))),
                    Padding(
                      padding: const EdgeInsets.all(Space.xl + 2),
                      child: student == null
                          ? Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Container(
                                  width: 60,
                                  height: 60,
                                  decoration: BoxDecoration(
                                    shape: BoxShape.circle,
                                    color: Colors.white.withValues(alpha: 0.08),
                                    border: Border.all(color: Colors.white.withValues(alpha: 0.3)),
                                  ),
                                  child: const Center(child: Glyph(Symbols.person_rounded, size: 28, color: Colors.white)),
                                ),
                                const SizedBox(height: Space.l),
                                Text(s.guest, style: t.title.copyWith(color: Colors.white)),
                                const SizedBox(height: 6),
                                Text(s.guestLine, style: t.small.copyWith(color: Brand.mist, fontSize: 14)),
                                const SizedBox(height: Space.xl),
                                RedButton(label: s.signIn, onTap: () => context.push('/sign-in'), expand: false),
                              ],
                            )
                          : Row(
                              children: [
                                Monogram(initials: student.initials, size: 64, onNavy: true),
                                const SizedBox(width: Space.l),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Kicker(s.academy, color: Brand.skyOnNavy),
                                      const SizedBox(height: 6),
                                      Text(
                                        student.name,
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: t.title.copyWith(color: Colors.white),
                                      ),
                                      if (student.email != null) ...[
                                        const SizedBox(height: 2),
                                        Text(
                                          student.email!,
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                          style: t.small.copyWith(color: Brand.mist),
                                        ),
                                      ],
                                    ],
                                  ),
                                ),
                              ],
                            ),
                    ),
                  ],
                ),
              ),
            ),
          ),
          _Group(
            title: s.learningGroup,
            rows: [
              _Row(icon: Symbols.play_circle_rounded, label: s.learningTitle, onTap: () => context.go('/learning')),
              _Row(icon: Symbols.quiz_rounded, label: s.examsTitle, onTap: () => context.go('/exams')),
              _Row(icon: Symbols.workspace_premium_rounded, label: s.certificates, onTap: () => context.go('/learning')),
              _Row(icon: Symbols.notifications_rounded, label: s.notifications, onTap: () => context.push('/notifications')),
            ],
          ),
          _Group(
            title: s.appGroup,
            rows: [
              _Row(
                icon: Symbols.translate_rounded,
                label: s.language,
                value: settings.locale.languageCode == 'ar' ? s.arabic : s.english,
                onTap: () => context.push('/settings'),
              ),
              _Row(
                icon: Symbols.contrast_rounded,
                label: s.appearance,
                value: switch (settings.themeMode) {
                  ThemeMode.light => s.light,
                  ThemeMode.dark => s.dark,
                  ThemeMode.system => s.system,
                },
                onTap: () => context.push('/settings'),
              ),
              _Row(icon: Symbols.tune_rounded, label: s.settings, onTap: () => context.push('/settings')),
            ],
          ),
          if (student != null) ...[
            const SizedBox(height: Space.xxl),
            Pressable(
              onTap: () => ref.read(sessionProvider.notifier).signOut(),
              semantics: s.signOut,
              child: Container(
                height: 56,
                decoration: BoxDecoration(color: p.redTint, borderRadius: BorderRadius.circular(28)),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Glyph(Symbols.logout_rounded, size: 20, color: p.accentText, mirror: true),
                    const SizedBox(width: Space.s),
                    Text(s.signOut, style: t.label.copyWith(color: p.accentText)),
                  ],
                ),
              ),
            ),
          ],
          const SizedBox(height: Space.xxl),
          Center(
            child: Text(
              '${s.appName} · ${s.academy}',
              textAlign: TextAlign.center,
              style: t.small.copyWith(color: p.faint, fontSize: 12),
            ),
          ),
        ],
      ),
    );
  }
}

class _Group extends StatelessWidget {
  const _Group({required this.title, required this.rows});
  final String title;
  final List<Widget> rows;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Padding(
      padding: const EdgeInsets.only(top: Space.xxl),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsetsDirectional.only(start: Space.xs, bottom: Space.m),
            child: Kicker(title, color: p.muted),
          ),
          Container(
            decoration: cardDecoration(p, radius: Corner.panel),
            child: Column(
              children: [
                for (var i = 0; i < rows.length; i++) ...[if (i > 0) Divider(height: 1, indent: 62, color: p.line), rows[i]],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _Row extends StatelessWidget {
  const _Row({required this.icon, required this.label, required this.onTap, this.value});
  final IconData icon;
  final String label;
  final String? value;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    return Pressable(
      onTap: onTap,
      semantics: label,
      scale: 0.985,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: Space.l, vertical: 15),
        child: Row(
          children: [
            Container(
              width: 34,
              height: 34,
              decoration: BoxDecoration(color: p.skyTint, borderRadius: BorderRadius.circular(11)),
              child: Center(child: Glyph(icon, size: 19, color: p.skyText)),
            ),
            const SizedBox(width: Space.m),
            Expanded(
              child: Text(
                label,
                style: t.body.copyWith(color: p.ink, fontWeight: FontWeight.w600),
              ),
            ),
            if (value != null) ...[Text(value!, style: t.small.copyWith(color: p.muted)), const SizedBox(width: 4)],
            Glyph(Symbols.chevron_right_rounded, size: 22, color: p.faint, mirror: true),
          ],
        ),
      ),
    );
  }
}
