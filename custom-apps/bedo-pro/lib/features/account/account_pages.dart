import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart' hide TextDirection;
import 'package:material_symbols_icons/symbols.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/data/models.dart';
import '../../core/data/repository.dart';
import '../../core/l10n/strings.dart';
import '../../core/motion.dart';
import '../../core/state.dart';
import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/backdrop.dart';
import '../../widgets/kit.dart';
import '../../widgets/surfaces.dart';
import '../exams/exams_screen.dart';
import '../welcome/auth_frame.dart';
import '../welcome/sign_in_screen.dart';

/// A page opened from Account: back, its title on a tonal block, then its content.
class SubPage extends StatelessWidget {
  const SubPage({super.key, required this.title, this.line, required this.children, this.foot});
  final String title;
  final String? line;
  final List<Widget> children;
  final Widget? foot;

  @override
  Widget build(BuildContext context) {
    final top = MediaQuery.paddingOf(context).top;
    return Scaffold(
      body: ListView(
        padding: EdgeInsets.fromLTRB(Space.gutter, top + Space.s, Space.gutter, Space.section),
        children: [
          TitleBlock(
            title: title,
            line: line,
            leading: Padding(
              padding: const EdgeInsets.only(bottom: Space.xxl),
              child: Align(
                alignment: AlignmentDirectional.centerStart,
                child: RoundIcon(icon: Symbols.arrow_back_rounded, onTap: () => context.pop()),
              ),
            ),
          ),
          const SizedBox(height: Space.xxl),
          ...children,
        ],
      ),
      bottomNavigationBar: foot,
    );
  }
}

class EditProfileScreen extends ConsumerStatefulWidget {
  const EditProfileScreen({super.key});

  @override
  ConsumerState<EditProfileScreen> createState() => _EditProfileScreenState();
}

class _EditProfileScreenState extends ConsumerState<EditProfileScreen> {
  late final Student? _me = ref.read(sessionProvider).student;
  late final _name = TextEditingController(text: _me?.name ?? '');
  late final _email = TextEditingController(text: _me?.email ?? '');
  bool _busy = false;
  String? _problem;

  @override
  void dispose() {
    _name.dispose();
    _email.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    final s = context.s;
    setState(() {
      _busy = true;
      _problem = null;
    });
    try {
      final me = await ref.read(repositoryProvider).updateProfile(name: _name.text, email: _email.text);
      ref.read(sessionProvider.notifier).renamed(me);
      Haptics.success();
      if (mounted) {
        showToast(context, s.saved);
        context.pop();
      }
    } on ApiProblem catch (e) {
      setState(() => _problem = e.offline ? s.offline : s.somethingWrong);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final p = context.palette;
    final t = context.type;
    final me = ref.watch(sessionProvider).student;
    return SubPage(
      title: s.editProfile,
      children: [
        Row(
          children: [
            Monogram(initials: me?.initials ?? '·', size: 72),
            const SizedBox(width: Space.l),
            Expanded(
              child: Text(s.finishLine, style: t.small.copyWith(color: p.muted, fontSize: 14)),
            ),
          ],
        ),
        const SizedBox(height: Space.xxl),
        LedgerField(label: s.fullName, controller: _name, autofill: const [AutofillHints.name], action: TextInputAction.next),
        const SizedBox(height: Space.xl),
        LedgerField(
          label: s.emailOnly,
          controller: _email,
          keyboard: TextInputType.emailAddress,
          autofill: const [AutofillHints.email],
          action: TextInputAction.done,
          onSubmit: (_) => _save(),
        ),
        FormProblem(_problem),
        RedButton(label: s.save, icon: null, busy: _busy, onTap: _save),
      ],
    );
  }
}

class ChangePasswordScreen extends ConsumerStatefulWidget {
  const ChangePasswordScreen({super.key});

  @override
  ConsumerState<ChangePasswordScreen> createState() => _ChangePasswordScreenState();
}

class _ChangePasswordScreenState extends ConsumerState<ChangePasswordScreen> {
  final _current = TextEditingController();
  final _next = TextEditingController();
  bool _busy = false;
  String? _problem;

  @override
  void dispose() {
    _current.dispose();
    _next.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    final s = context.s;
    if (_next.text.length < 8) {
      setState(() => _problem = s.tooShort);
      return;
    }
    setState(() {
      _busy = true;
      _problem = null;
    });
    try {
      await ref.read(repositoryProvider).changePassword(_current.text, _next.text);
      Haptics.success();
      if (mounted) {
        showToast(context, s.passwordChanged);
        context.pop();
      }
    } on ApiProblem catch (e) {
      setState(() => _problem = e.badCredentials ? s.badCredentials : (e.offline ? s.offline : s.somethingWrong));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final p = context.palette;
    final t = context.type;
    return SubPage(
      title: s.changePassword,
      line: s.changePasswordLine,
      children: [
        LedgerField(label: s.currentPassword, controller: _current, obscure: true, autofill: const [AutofillHints.password], action: TextInputAction.next),
        const SizedBox(height: Space.xl),
        LedgerField(
          label: s.newPassword,
          controller: _next,
          obscure: true,
          autofill: const [AutofillHints.newPassword],
          action: TextInputAction.done,
          onSubmit: (_) => _save(),
        ),
        const SizedBox(height: Space.s),
        Text(s.passwordRule, style: t.small.copyWith(color: p.faint, fontSize: 12)),
        FormProblem(_problem),
        RedButton(label: s.savePassword, icon: null, busy: _busy, onTap: _save),
        const SizedBox(height: Space.l),
        Center(
          child: Pressable(
            onTap: () => context.push('/forgot'),
            child: Padding(
              padding: const EdgeInsets.all(Space.s),
              child: Text(s.forgot, style: t.label.copyWith(color: p.skyText)),
            ),
          ),
        ),
      ],
    );
  }
}

class DevicesScreen extends ConsumerWidget {
  const DevicesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final s = context.s;
    final p = context.palette;
    final t = context.type;
    final list = ref.watch(devicesProvider);
    return SubPage(
      title: s.devices,
      line: s.devicesLine,
      children: list.when(
        loading: () => [
          for (var i = 0; i < 2; i++)
            const Padding(
              padding: EdgeInsets.only(bottom: Space.m),
              child: Skeleton(height: 80, radius: Corner.card),
            ),
        ],
        error: (e, _) => [
          StateView(
            icon: Symbols.cloud_off_rounded,
            title: problemTitle(e, s),
            line: problemLine(e, s),
            action: s.tryAgain,
            onAction: () => ref.invalidate(devicesProvider),
          ),
        ],
        data: (items) => [
          Container(
            decoration: cardDecoration(p, radius: Corner.panel),
            child: Column(
              children: [
                for (var i = 0; i < items.length; i++) ...[
                  if (i > 0) Divider(height: 1, indent: 72, color: p.line),
                  Padding(
                    padding: const EdgeInsets.all(Space.l),
                    child: Row(
                      children: [
                        Container(
                          width: 42,
                          height: 42,
                          decoration: BoxDecoration(color: items[i].current ? p.navyBlock : p.skyTint, borderRadius: BorderRadius.circular(Corner.chip)),
                          child: Center(
                            child: Glyph(
                              items[i].name.toLowerCase().contains('tab') ? Symbols.tablet_android_rounded : Symbols.smartphone_rounded,
                              size: 22,
                              color: items[i].current ? Colors.white : p.skyText,
                            ),
                          ),
                        ),
                        const SizedBox(width: Space.m),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(items[i].name, style: t.heading.copyWith(color: p.ink, fontSize: 16)),
                              const SizedBox(height: 2),
                              Text(
                                items[i].current ? s.thisDevice : s.lastSeen(DateFormat.MMMd(t.arabic ? 'ar' : 'en').add_jm().format(items[i].lastSeen)),
                                style: t.small.copyWith(
                                  color: items[i].current ? p.skyText : p.muted,
                                  fontSize: 12.5,
                                  fontWeight: items[i].current ? FontWeight.w700 : null,
                                ),
                              ),
                            ],
                          ),
                        ),
                        if (!items[i].current)
                          Pressable(
                            onTap: () async {
                              await ref.read(repositoryProvider).removeDevice(items[i].id);
                              ref.invalidate(devicesProvider);
                              if (context.mounted) showToast(context, s.deviceRemoved, icon: Symbols.logout_rounded);
                            },
                            semantics: s.signOutDevice,
                            child: Container(
                              width: 40,
                              height: 40,
                              decoration: BoxDecoration(
                                borderRadius: BorderRadius.circular(Corner.chip),
                                border: Border.all(color: p.line),
                              ),
                              child: Center(child: Glyph(Symbols.logout_rounded, size: 19, color: p.accentText, mirror: true)),
                            ),
                          ),
                      ],
                    ),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class PrivacyScreen extends ConsumerWidget {
  const PrivacyScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final s = context.s;
    final p = context.palette;
    final t = context.type;
    final signedIn = ref.watch(sessionProvider.select((x) => x.signedIn));
    return SubPage(
      title: s.privacyTitle,
      line: s.privacyLine,
      children: [
        Container(
          padding: const EdgeInsets.all(Space.xl),
          decoration: cardDecoration(p, radius: Corner.panel),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Glyph(Symbols.shield_lock_rounded, size: 24, color: p.skyText),
              const SizedBox(width: Space.m),
              Expanded(
                child: Text(s.privacyKeep, style: t.body.copyWith(color: p.ink)),
              ),
            ],
          ),
        ),
        const SizedBox(height: Space.m),
        Container(
          decoration: cardDecoration(p, radius: Corner.panel),
          child: Column(
            children: [
              _LinkRow(icon: Symbols.policy_rounded, label: s.privacy, onTap: () => context.push('/page/${ExamPage.privacy.name}')),
              Divider(height: 1, indent: 62, color: p.line),
              _LinkRow(icon: Symbols.gavel_rounded, label: s.terms, onTap: () => context.push('/page/${ExamPage.terms.name}')),
              Divider(height: 1, indent: 62, color: p.line),
              _LinkRow(icon: Symbols.cookie_rounded, label: s.cookies, onTap: () => context.push('/page/${ExamPage.cookies.name}')),
            ],
          ),
        ),
        if (signedIn) ...[
          const SizedBox(height: Space.section),
          Kicker(s.deleteAccount, color: p.accentText),
          const SizedBox(height: Space.m),
          Text(s.deleteLine, style: t.body.copyWith(color: p.muted)),
          const SizedBox(height: Space.xl),
          Pressable(
            onTap: () => confirmDelete(context, ref),
            semantics: s.deleteAccount,
            child: Container(
              height: 54,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(Corner.button),
                border: Border.all(color: p.accentText, width: 1.4),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Glyph(Symbols.delete_forever_rounded, size: 20, color: p.accentText),
                  const SizedBox(width: Space.s),
                  Text(s.deleteAccount, style: t.label.copyWith(color: p.accentText)),
                ],
              ),
            ),
          ),
        ],
        // The web route the stores ask for: the site's own deletion page, open to anyone.
        const SizedBox(height: Space.l),
        Container(
          decoration: cardDecoration(p, radius: Corner.panel),
          child: _LinkRow(
            icon: Symbols.public_rounded,
            label: s.deleteWeb,
            line: s.deleteWebLine,
            onTap: () => context.push('/page/${ExamPage.deleteAccount.name}'),
          ),
        ),
      ],
    );
  }
}

Future<void> confirmDelete(BuildContext context, WidgetRef ref) async {
  final s = context.s;
  final yes = await askToConfirm(
    context,
    icon: Symbols.delete_forever_rounded,
    title: s.deleteAsk,
    body: s.deleteLine,
    confirm: s.deleteForever,
    destructive: true,
  );
  if (!yes || !context.mounted) return;
  await ref.read(sessionProvider.notifier).deleteAccount();
  if (context.mounted) context.go('/welcome');
}

class _LinkRow extends StatelessWidget {
  const _LinkRow({required this.icon, required this.label, required this.onTap, this.line});
  final IconData icon;
  final String label;
  final String? line;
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
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    label,
                    style: t.body.copyWith(color: p.ink, fontWeight: FontWeight.w600),
                  ),
                  if (line != null) Text(line!, style: t.small.copyWith(color: p.muted, fontSize: 12.5)),
                ],
              ),
            ),
            Glyph(Symbols.chevron_right_rounded, size: 22, color: p.faint, mirror: true),
          ],
        ),
      ),
    );
  }
}

class HelpScreen extends StatelessWidget {
  const HelpScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final p = context.palette;
    final t = context.type;
    final faq = [(s.faq1, s.faq1a), (s.faq2, s.faq2a), (s.faq3, s.faq3a)];
    return SubPage(
      title: s.helpTitle,
      line: s.helpLine,
      children: [
        for (final (i, q) in faq.indexed) _Faq(n: i + 1, q: q.$1, a: q.$2, open: i == 0),
        const SizedBox(height: Space.section - 8),
        Kicker(s.campuses, color: p.muted),
        const SizedBox(height: Space.m),
        for (final c in [(s.melbourne, s.melbourneLine), (s.parramatta, s.parramattaLine)])
          Container(
            margin: const EdgeInsets.only(bottom: Space.m),
            padding: const EdgeInsets.all(Space.l),
            decoration: cardDecoration(p),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Glyph(Symbols.location_on_rounded, size: 22, color: p.accentText, fill: true),
                const SizedBox(width: Space.m),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(c.$1, style: t.heading.copyWith(color: p.ink, fontSize: 16)),
                      const SizedBox(height: 4),
                      Text(c.$2, style: t.small.copyWith(color: p.muted, fontSize: 13.5)),
                    ],
                  ),
                ),
              ],
            ),
          ),
        const SizedBox(height: Space.xl),
        Container(
          decoration: cardDecoration(p, radius: Corner.panel),
          child: Column(
            children: [
              _LinkRow(icon: Symbols.mail_rounded, label: s.writeToUs, line: s.contactPage, onTap: () => context.push('/page/${ExamPage.contact.name}')),
              Divider(height: 1, indent: 62, color: p.line),
              _LinkRow(icon: Symbols.info_rounded, label: s.about, line: s.aboutLine, onTap: () => context.push('/page/${ExamPage.about.name}')),
              Divider(height: 1, indent: 62, color: p.line),
              _LinkRow(icon: Symbols.help_rounded, label: s.faqTitle, line: s.helpLine, onTap: () => context.push('/page/${ExamPage.faq.name}')),
            ],
          ),
        ),
      ],
    );
  }
}

class _Faq extends StatefulWidget {
  const _Faq({required this.n, required this.q, required this.a, this.open = false});
  final int n;
  final String q;
  final String a;
  final bool open;

  @override
  State<_Faq> createState() => _FaqState();
}

class _FaqState extends State<_Faq> {
  late bool _open = widget.open;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    return Container(
      decoration: BoxDecoration(
        border: Border(top: BorderSide(color: p.line)),
      ),
      child: Pressable(
        onTap: () => setState(() => _open = !_open),
        scale: 0.99,
        semantics: widget.q,
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: Space.l),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  SizedBox(
                    width: 36,
                    child: Text('0${widget.n}', style: t.numeral(15).copyWith(color: p.skyText)),
                  ),
                  Expanded(
                    child: Text(widget.q, style: t.heading.copyWith(color: p.ink)),
                  ),
                  AnimatedRotation(
                    turns: _open ? 0.125 : 0,
                    duration: Motion.medium,
                    curve: Motion.enter,
                    child: Glyph(Symbols.add_rounded, size: 22, color: p.ink),
                  ),
                ],
              ),
              AnimatedSize(
                duration: Motion.medium,
                curve: Motion.enter,
                child: _open
                    ? Padding(
                        padding: const EdgeInsetsDirectional.only(start: 36, top: Space.s),
                        child: Text(widget.a, style: t.body.copyWith(color: p.muted)),
                      )
                    : const SizedBox(width: double.infinity),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class CertificatesScreen extends ConsumerWidget {
  const CertificatesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final s = context.s;
    final p = context.palette;
    final t = context.type;
    final list = ref.watch(certificatesProvider);
    return SubPage(
      title: s.certificates,
      line: s.certificatesLine,
      children: list.when(
        loading: () => [const Skeleton(height: 190, radius: Corner.panel)],
        error: (e, _) => [
          StateView(
            icon: Symbols.cloud_off_rounded,
            title: problemTitle(e, s),
            line: problemLine(e, s),
            action: s.tryAgain,
            onAction: () => ref.invalidate(certificatesProvider),
          ),
        ],
        data: (items) => items.isEmpty
            ? [StateView(icon: Symbols.workspace_premium_rounded, title: s.noCertificates, line: s.noCertificatesLine)]
            : [
                for (final c in items)
                  Padding(
                    padding: const EdgeInsets.only(bottom: Space.m),
                    child: Container(
                      decoration: BoxDecoration(color: p.navyBlock, borderRadius: BorderRadius.circular(Corner.panel)),
                      clipBehavior: Clip.antiAlias,
                      child: Stack(
                        children: [
                          Positioned.fill(
                            child: CustomPaint(
                              painter: CrestLines(color: Colors.white.withValues(alpha: 0.07), rtl: context.isRtl, scale: 0.7),
                            ),
                          ),
                          Padding(
                            padding: const EdgeInsets.all(Space.xl),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    const Crest(size: 40),
                                    const SizedBox(width: Space.m),
                                    if (c.issued != null)
                                      Expanded(
                                        child: Text(
                                          s.issuedOn(DateFormat.yMMMd(t.arabic ? 'ar' : 'en').format(c.issued!)),
                                          textAlign: TextAlign.end,
                                          maxLines: 2,
                                          style: t.small.copyWith(color: Brand.mist, fontSize: 12),
                                        ),
                                      ),
                                  ],
                                ),
                                const SizedBox(height: Space.xl),
                                Kicker(s.certificate, color: Brand.skyOnNavy),
                                const SizedBox(height: Space.s),
                                Text(c.title, style: t.title.copyWith(color: Colors.white)),
                                const SizedBox(height: Space.xl),
                                Container(height: 1, color: Colors.white.withValues(alpha: 0.12)),
                                const SizedBox(height: Space.l),
                                Row(
                                  children: [
                                    Expanded(
                                      child: Text(s.academy, style: t.small.copyWith(color: Brand.mist)),
                                    ),
                                    Text(s.viewCertificate, style: t.label.copyWith(color: Colors.white)),
                                    const SizedBox(width: 4),
                                    const Glyph(Symbols.north_east_rounded, size: 18, color: Colors.white, mirror: true),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
              ],
      ),
    );
  }
}
