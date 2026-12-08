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
import '../../widgets/backdrop.dart';
import '../../widgets/kit.dart';
import '../../widgets/surfaces.dart';
import '../exams/exams_screen.dart';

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
    final inProgress = ref.watch(myCoursesProvider(false)).value ?? const <MyCourse>[];
    final certs = ref.watch(certificatesProvider).value ?? const <Certificate>[];
    return Scaffold(
      body: ListView(
        padding: EdgeInsets.fromLTRB(Space.gutter, top + Space.xl, Space.gutter, Space.section),
        children: [
          TitleBlock(title: s.accountTitle, bottom: Space.xl),
          const SizedBox(height: Space.xl),
          Stagger(index: 0, child: _Identity(student: student)),
          if (student != null) ...[
            const SizedBox(height: Space.m),
            Stagger(
              index: 1,
              child: Row(
                children: [
                  Expanded(
                    child: _Figure(value: '${inProgress.length}', label: s.inProgress, onTap: () => context.go('/learning')),
                  ),
                  const SizedBox(width: Space.m),
                  Expanded(
                    child: _Figure(value: '${certs.length}', label: s.certificates, onTap: () => context.push('/certificates')),
                  ),
                ],
              ),
            ),
          ],
          _Group(
            title: s.learningGroup,
            rows: [
              _Row(icon: Symbols.play_circle_rounded, label: s.learningTitle, onTap: () => context.go('/learning')),
              _Row(icon: Symbols.workspace_premium_rounded, label: s.certificates, onTap: () => context.push('/certificates')),
              _Row(icon: Symbols.quiz_rounded, label: s.examsTitle, onTap: () => context.go('/exams')),
              _Row(icon: Symbols.notifications_rounded, label: s.notifications, onTap: () => context.push('/notifications')),
            ],
          ),
          if (student != null)
            _Group(
              title: s.accountTitle,
              rows: [
                _Row(icon: Symbols.badge_rounded, label: s.editProfile, onTap: () => context.push('/profile')),
                _Row(icon: Symbols.key_rounded, label: s.changePassword, onTap: () => context.push('/password')),
                _Row(icon: Symbols.devices_rounded, label: s.devices, onTap: () => context.push('/devices')),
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
          _Group(
            title: s.academyGroup,
            rows: [
              _Row(icon: Symbols.help_rounded, label: s.helpTitle, onTap: () => context.push('/help')),
              _Row(icon: Symbols.shield_lock_rounded, label: s.privacyTitle, onTap: () => context.push('/privacy')),
              _Row(icon: Symbols.gavel_rounded, label: s.terms, onTap: () => context.push('/page/${ExamPage.terms.name}')),
            ],
          ),
          if (student != null) ...[
            const SizedBox(height: Space.xxl),
            Pressable(
              onTap: () => confirmSignOut(context, ref),
              semantics: s.signOut,
              child: Container(
                height: 54,
                decoration: BoxDecoration(
                  color: p.surface,
                  borderRadius: BorderRadius.circular(Corner.button),
                  border: Border.all(color: p.line),
                ),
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
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Crest(size: 20),
              const SizedBox(width: Space.s),
              Flexible(
                child: Text(
                  '${s.appName} · ${s.academy}',
                  textAlign: TextAlign.center,
                  style: t.small.copyWith(color: p.faint, fontSize: 12),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

Future<void> confirmSignOut(BuildContext context, WidgetRef ref) async {
  final s = context.s;
  final yes = await askToConfirm(context, icon: Symbols.logout_rounded, title: s.signOutAsk, body: s.signOutAskLine, confirm: s.signOut);
  if (!yes || !context.mounted) return;
  await ref.read(sessionProvider.notifier).signOut();
  if (context.mounted) showToast(context, s.signedOutToast, icon: Symbols.logout_rounded);
}

class _Identity extends StatelessWidget {
  const _Identity({required this.student});
  final Student? student;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    final st = student;
    return ClipRRect(
      borderRadius: BorderRadius.circular(Corner.panel),
      child: ColoredBox(
        color: p.navyBlock,
        child: Stack(
          children: [
            Positioned.fill(
              child: CustomPaint(
                painter: CrestLines(color: Colors.white.withValues(alpha: 0.07), rtl: context.isRtl, scale: 0.7),
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(Space.xl + 2),
              child: st == null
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
                        Row(
                          children: [
                            Expanded(
                              child: Column(
                                children: [
                                  RedButton(label: s.signIn, icon: null, onTap: () => context.push('/sign-in')),
                                  const SizedBox(height: Space.s),
                                  LineButton(label: s.createAccount, onNavy: true, onTap: () => context.push('/create')),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ],
                    )
                  : Row(
                      children: [
                        Monogram(initials: st.initials, size: 64, onNavy: true),
                        const SizedBox(width: Space.l),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Kicker(s.academy, color: Brand.skyOnNavy),
                              const SizedBox(height: 6),
                              Text(
                                st.name,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: t.title.copyWith(color: Colors.white),
                              ),
                              if (st.email != null) ...[
                                const SizedBox(height: 2),
                                Text(
                                  st.email!,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: t.small.copyWith(color: Brand.mist),
                                ),
                              ],
                            ],
                          ),
                        ),
                        Pressable(
                          onTap: () => context.push('/profile'),
                          semantics: s.editProfile,
                          child: Container(
                            width: 40,
                            height: 40,
                            decoration: BoxDecoration(
                              shape: BoxShape.circle,
                              border: Border.all(color: Colors.white.withValues(alpha: 0.3)),
                            ),
                            child: const Center(child: Glyph(Symbols.edit_rounded, size: 18, color: Colors.white)),
                          ),
                        ),
                      ],
                    ),
            ),
          ],
        ),
      ),
    );
  }
}

/// A figure from the student's own learning, set large on paper.
class _Figure extends StatelessWidget {
  const _Figure({required this.value, required this.label, required this.onTap});
  final String value;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    return Pressable(
      onTap: onTap,
      semantics: '$value $label',
      child: Container(
        padding: const EdgeInsets.all(Space.l),
        decoration: cardDecoration(p),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            Text(value, style: t.numeral(34).copyWith(color: p.ink)),
            const SizedBox(width: Space.s),
            Expanded(
              child: Padding(
                padding: const EdgeInsets.only(bottom: 4),
                child: Text(
                  label,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: t.small.copyWith(color: p.muted, fontSize: 12.5, height: 1.2),
                ),
              ),
            ),
          ],
        ),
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
              decoration: BoxDecoration(color: p.skyTint, borderRadius: BorderRadius.circular(Corner.chip)),
              child: Center(child: Glyph(icon, size: 19, color: p.skyText)),
            ),
            const SizedBox(width: Space.m),
            Expanded(
              child: Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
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
