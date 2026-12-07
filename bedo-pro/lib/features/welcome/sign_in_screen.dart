import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../../core/data/repository.dart';
import '../../core/l10n/strings.dart';
import '../../core/motion.dart';
import '../../core/state.dart';
import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/kit.dart';

/// Sign-in with the academy account (the site's own email and password).
class SignInScreen extends ConsumerStatefulWidget {
  const SignInScreen({super.key});

  @override
  ConsumerState<SignInScreen> createState() => _SignInScreenState();
}

class _SignInScreenState extends ConsumerState<SignInScreen> {
  final _email = TextEditingController();
  final _password = TextEditingController();
  final _passwordFocus = FocusNode();
  bool _hidden = true;
  bool _busy = false;
  String? _problem;

  @override
  void dispose() {
    _email.dispose();
    _password.dispose();
    _passwordFocus.dispose();
    super.dispose();
  }

  Future<void> _go() async {
    final s = context.s;
    if (_email.text.trim().isEmpty || _password.text.isEmpty) {
      setState(() => _problem = s.fillBoth);
      return;
    }
    setState(() {
      _busy = true;
      _problem = null;
    });
    try {
      await ref.read(sessionProvider.notifier).signIn(_email.text, _password.text);
      Haptics.success();
      if (mounted) context.go('/home');
    } on ApiProblem catch (e) {
      Haptics.confirm();
      setState(() => _problem = e.badCredentials ? s.badCredentials : (e.offline ? s.offline : s.somethingWrong));
    } catch (_) {
      setState(() => _problem = s.somethingWrong);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    return Scaffold(
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(Space.gutter, Space.s, Space.gutter, Space.xxl),
          children: [
            Row(
              children: [
                RoundIcon(
                  icon: Symbols.arrow_back_rounded,
                  semantics: MaterialLocalizations.of(context).backButtonTooltip,
                  onTap: () => context.canPop() ? context.pop() : context.go('/welcome'),
                ),
                const Spacer(),
                const Hero(tag: 'crest', child: Crest(size: 34)),
              ],
            ),
            const SizedBox(height: 40),
            Text(s.signInTitle, style: t.display.copyWith(color: p.ink)),
            const SizedBox(height: Space.m),
            Text(s.signInLine, style: t.body.copyWith(color: p.muted)),
            const SizedBox(height: 36),
            LedgerField(
              label: s.emailLabel,
              controller: _email,
              keyboard: TextInputType.emailAddress,
              autofill: const [AutofillHints.email, AutofillHints.username],
              action: TextInputAction.next,
              onSubmit: (_) => _passwordFocus.requestFocus(),
            ),
            const SizedBox(height: Space.xl),
            LedgerField(
              label: s.passwordLabel,
              controller: _password,
              focus: _passwordFocus,
              obscure: _hidden,
              autofill: const [AutofillHints.password],
              action: TextInputAction.done,
              onSubmit: (_) => _go(),
              trailing: Pressable(
                onTap: () => setState(() => _hidden = !_hidden),
                child: Padding(
                  padding: const EdgeInsets.all(6),
                  child: Text(_hidden ? s.show : s.hide, style: t.label.copyWith(color: p.skyText, fontSize: 13)),
                ),
              ),
            ),
            AnimatedSize(
              duration: Motion.medium,
              curve: Motion.enter,
              child: _problem == null
                  ? const SizedBox(height: Space.xxl)
                  : Padding(
                      padding: const EdgeInsets.only(top: Space.xl, bottom: Space.s),
                      child: Container(
                        padding: const EdgeInsets.all(Space.l),
                        decoration: BoxDecoration(color: p.redTint, borderRadius: BorderRadius.circular(Corner.chip)),
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Glyph(Symbols.error_rounded, size: 20, color: p.accentText, fill: true),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Text(_problem!, style: t.small.copyWith(color: p.ink)),
                            ),
                          ],
                        ),
                      ),
                    ),
            ),
            const SizedBox(height: Space.l),
            RedButton(label: s.continueBtn, busy: _busy, onTap: _go),
            const SizedBox(height: Space.xxl),
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Glyph(Symbols.info_rounded, size: 18, color: p.faint),
                const SizedBox(width: Space.s),
                Expanded(
                  child: Text(s.newHere, style: t.small.copyWith(color: p.muted)),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

/// A field drawn as a line on a ledger: its label above, a hairline under
/// that turns navy (by night sky) and thicker while you type in it.
class LedgerField extends StatefulWidget {
  const LedgerField({
    super.key,
    required this.label,
    required this.controller,
    this.focus,
    this.obscure = false,
    this.keyboard,
    this.autofill,
    this.action,
    this.onSubmit,
    this.trailing,
  });
  final String label;
  final TextEditingController controller;
  final FocusNode? focus;
  final bool obscure;
  final TextInputType? keyboard;
  final Iterable<String>? autofill;
  final TextInputAction? action;
  final ValueChanged<String>? onSubmit;
  final Widget? trailing;

  @override
  State<LedgerField> createState() => _LedgerFieldState();
}

class _LedgerFieldState extends State<LedgerField> {
  late final FocusNode _focus = widget.focus ?? FocusNode();

  @override
  void initState() {
    super.initState();
    _focus.addListener(_changed);
  }

  void _changed() => setState(() {});

  @override
  void dispose() {
    _focus.removeListener(_changed);
    if (widget.focus == null) _focus.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    final on = _focus.hasFocus;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          widget.label,
          style: t.small.copyWith(color: on ? p.ink : p.muted, fontWeight: FontWeight.w700),
        ),
        Row(
          children: [
            Expanded(
              child: TextField(
                controller: widget.controller,
                focusNode: _focus,
                obscureText: widget.obscure,
                keyboardType: widget.keyboard,
                autofillHints: widget.autofill,
                textInputAction: widget.action,
                onSubmitted: widget.onSubmit,
                autocorrect: false,
                style: t.heading.copyWith(color: p.ink, fontSize: 19, fontWeight: FontWeight.w600),
                decoration: const InputDecoration(border: InputBorder.none, isDense: true, contentPadding: EdgeInsets.symmetric(vertical: 12)),
              ),
            ),
            ?widget.trailing,
          ],
        ),
        AnimatedContainer(duration: Motion.quick, height: on ? 2 : 1, color: on ? (p.isDark ? Brand.skyOnNavy : Brand.navy) : p.line),
      ],
    );
  }
}

/// A round button with an icon (back, close, bell).
class RoundIcon extends StatelessWidget {
  const RoundIcon({super.key, required this.icon, required this.onTap, this.semantics, this.onPhoto = false, this.dot = false});
  final IconData icon;
  final VoidCallback onTap;
  final String? semantics;
  final bool onPhoto;
  final bool dot;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Pressable(
      onTap: onTap,
      semantics: semantics,
      child: Container(
        width: 44,
        height: 44,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: onPhoto ? const Color(0xFF061B30).withValues(alpha: 0.45) : p.surface,
          border: Border.all(color: onPhoto ? Colors.white.withValues(alpha: 0.25) : p.line),
        ),
        child: Stack(
          alignment: Alignment.center,
          children: [
            Glyph(icon, size: 22, color: onPhoto ? Colors.white : p.ink, mirror: icon == Symbols.arrow_back_rounded),
            if (dot)
              Positioned(
                top: 11,
                right: 12,
                child: Container(
                  width: 8,
                  height: 8,
                  decoration: BoxDecoration(
                    color: Brand.red,
                    shape: BoxShape.circle,
                    border: Border.all(color: p.surface, width: 1.5),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
