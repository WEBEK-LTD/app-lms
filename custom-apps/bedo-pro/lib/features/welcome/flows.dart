import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_symbols_icons/symbols.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/data/models.dart';
import '../../core/data/repository.dart';
import '../../core/l10n/strings.dart';
import '../../core/motion.dart';
import '../../core/state.dart';
import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/kit.dart';
import 'auth_frame.dart';
import 'sign_in_screen.dart';

/// Creating an account or setting a forgotten password: the email, the
/// 6-digit code sent to it, then the name and password (or the new password).
enum FlowKind { create, reset }

enum FlowStep { email, code, finish }

class CodeFlowScreen extends ConsumerStatefulWidget {
  const CodeFlowScreen({super.key, required this.kind, this.start = FlowStep.email});
  final FlowKind kind;

  /// Demo screenshots open a later step directly.
  final FlowStep start;

  @override
  ConsumerState<CodeFlowScreen> createState() => _CodeFlowScreenState();
}

class _CodeFlowScreenState extends ConsumerState<CodeFlowScreen> {
  late FlowStep _step = widget.start;
  final _email = TextEditingController();
  final _name = TextEditingController();
  final _password = TextEditingController();
  CodeRequest? _request;
  String? _token;
  String? _problem;
  bool _busy = false;
  bool _hidden = true;

  @override
  void initState() {
    super.initState();
    if (widget.start != FlowStep.email) {
      _email.text = 'lina@example.com';
      _request = const CodeRequest(id: 'demo', email: 'lina@example.com');
      _token = widget.kind == FlowKind.reset ? 'demo-reset' : 'demo-signup';
    }
  }

  @override
  void dispose() {
    _email.dispose();
    _name.dispose();
    _password.dispose();
    super.dispose();
  }

  String _message(Object e, S s) => switch (e) {
    ApiProblem(offline: true) => s.offline,
    ApiProblem(code: 'invalid_code' || 'code_invalid' || 'code_expired') => s.codeWrong,
    ApiProblem(code: 'weak_password') => s.tooShort,
    _ => s.somethingWrong,
  };

  Future<void> _run(Future<void> Function() job) async {
    setState(() {
      _busy = true;
      _problem = null;
    });
    try {
      await job();
    } catch (e) {
      Haptics.confirm();
      if (mounted) setState(() => _problem = _message(e, context.s));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _send() => _run(() async {
    if (!_email.text.contains('@')) throw const ApiProblem('invalid_email');
    _request = await ref.read(repositoryProvider).requestCode(_email.text);
    setState(() => _step = FlowStep.code);
  });

  Future<void> _verify(String code) => _run(() async {
    final v = await ref.read(repositoryProvider).verifyCode(_request!, code, reset: widget.kind == FlowKind.reset);
    if (v.student != null) {
      ref.read(sessionProvider.notifier).signedIn(v.student!);
      Haptics.success();
      if (mounted) context.go('/home');
      return;
    }
    _token = v.resetToken ?? v.signupToken;
    setState(() => _step = FlowStep.finish);
  });

  Future<void> _finish() => _run(() async {
    final s = context.s;
    if (_password.text.length < 8) {
      setState(() => _problem = s.tooShort);
      return;
    }
    final repo = ref.read(repositoryProvider);
    final student = widget.kind == FlowKind.reset
        ? await repo.resetPassword(_token!, _password.text)
        : await repo.register(_token!, name: _name.text.trim().isEmpty ? _email.text.split('@').first : _name.text, password: _password.text);
    ref.read(sessionProvider.notifier).signedIn(student);
    Haptics.success();
    if (mounted) context.go('/home');
  });

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final p = context.palette;
    final t = context.type;
    final create = widget.kind == FlowKind.create;
    final n = FlowStep.values.indexOf(_step) + 1;
    final step = '${n.toString()} / 3';
    void back() => _step == FlowStep.email ? (context.canPop() ? context.pop() : context.go('/welcome')) : setState(() => _step = FlowStep.values[n - 2]);
    return AnimatedSwitcher(
      duration: Motion.of(context, Motion.medium),
      switchInCurve: Motion.enter,
      transitionBuilder: (c, a) => FadeTransition(
        opacity: a,
        child: SlideTransition(
          position: Tween(begin: const Offset(0.04, 0), end: Offset.zero).animate(a),
          child: c,
        ),
      ),
      child: switch (_step) {
        FlowStep.email => AuthFrame(
          key: const ValueKey('email'),
          step: step,
          onBack: back,
          title: create ? s.createTitle : s.forgotTitle,
          line: create ? s.createLine : s.forgotLine,
          children: [
            LedgerField(
              label: s.emailOnly,
              controller: _email,
              keyboard: TextInputType.emailAddress,
              autofill: const [AutofillHints.email],
              action: TextInputAction.done,
              onSubmit: (_) => _send(),
            ),
            FormProblem(_problem),
            RedButton(label: s.sendCode, busy: _busy, onTap: _send),
            if (create) ...[const SizedBox(height: Space.xl), Text(s.termsNote, style: t.small.copyWith(color: p.muted))],
          ],
        ),
        FlowStep.code => AuthFrame(
          key: const ValueKey('code'),
          step: step,
          onBack: back,
          title: s.codeTitle,
          line: s.codeLine(_request?.email ?? _email.text),
          children: [
            CodeBoxes(length: _request?.length ?? 6, onDone: _verify, error: _problem != null),
            FormProblem(_problem),
            _Resend(seconds: _request?.resendAfter ?? 60, onResend: _send),
            const SizedBox(height: Space.xl),
            Row(
              children: [
                Glyph(Symbols.schedule_rounded, size: 18, color: p.faint),
                const SizedBox(width: Space.s),
                Expanded(
                  child: Text(s.codeHint, style: t.small.copyWith(color: p.muted)),
                ),
              ],
            ),
          ],
        ),
        FlowStep.finish => AuthFrame(
          key: const ValueKey('finish'),
          step: step,
          onBack: back,
          title: create ? s.finishTitle : s.forgotTitle,
          line: create ? s.finishLine : s.passwordRule,
          children: [
            if (create) ...[
              LedgerField(label: s.fullName, controller: _name, autofill: const [AutofillHints.name], action: TextInputAction.next),
              const SizedBox(height: Space.xl),
            ],
            LedgerField(
              label: s.newPassword,
              controller: _password,
              obscure: _hidden,
              autofill: const [AutofillHints.newPassword],
              action: TextInputAction.done,
              onSubmit: (_) => _finish(),
              trailing: Pressable(
                onTap: () => setState(() => _hidden = !_hidden),
                child: Padding(
                  padding: const EdgeInsets.all(6),
                  child: Text(_hidden ? s.show : s.hide, style: t.label.copyWith(color: p.skyText, fontSize: 13)),
                ),
              ),
            ),
            const SizedBox(height: Space.s),
            Text(s.passwordRule, style: t.small.copyWith(color: p.faint, fontSize: 12)),
            FormProblem(_problem),
            RedButton(label: create ? s.createAccount : s.savePassword, busy: _busy, onTap: _finish),
          ],
        ),
      },
    );
  }
}

/// Six boxes for the code, one digit each, the next one waiting with a
/// navy edge; typing fills them, the last digit sends it.
class CodeBoxes extends StatefulWidget {
  const CodeBoxes({super.key, required this.length, required this.onDone, this.error = false});
  final int length;
  final ValueChanged<String> onDone;
  final bool error;

  @override
  State<CodeBoxes> createState() => _CodeBoxesState();
}

class _CodeBoxesState extends State<CodeBoxes> {
  final _c = TextEditingController();
  final _focus = FocusNode();

  @override
  void dispose() {
    _c.dispose();
    _focus.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    final v = _c.text;
    return Stack(
      children: [
        Opacity(
          opacity: 0,
          child: TextField(
            controller: _c,
            focusNode: _focus,
            autofocus: false,
            keyboardType: TextInputType.number,
            autofillHints: const [AutofillHints.oneTimeCode],
            inputFormatters: [FilteringTextInputFormatter.digitsOnly, LengthLimitingTextInputFormatter(widget.length)],
            onChanged: (x) {
              setState(() {});
              Haptics.tap();
              if (x.length == widget.length) widget.onDone(x);
            },
          ),
        ),
        GestureDetector(
          onTap: () => _focus.requestFocus(),
          child: Directionality(
            textDirection: TextDirection.ltr,
            child: Row(
              children: [
                for (var i = 0; i < widget.length; i++) ...[
                  if (i > 0) SizedBox(width: i == widget.length ~/ 2 ? Space.l : Space.s),
                  Expanded(
                    child: AnimatedContainer(
                      duration: Motion.quick,
                      height: 60,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: p.surface,
                        borderRadius: BorderRadius.circular(Corner.chip),
                        border: Border.all(
                          color: widget.error ? p.accentText : (i == v.length ? (p.isDark ? Brand.skyOnNavy : Brand.navy) : p.line),
                          width: i == v.length || widget.error ? 1.6 : 1,
                        ),
                      ),
                      child: Text(i < v.length ? v[i] : '', style: t.numeral(24).copyWith(color: p.ink)),
                    ),
                  ),
                ],
              ],
            ),
          ),
        ),
      ],
    );
  }
}

/// "Send a new code in 0:42", then a link to send one.
class _Resend extends StatefulWidget {
  const _Resend({required this.seconds, required this.onResend});
  final int seconds;
  final VoidCallback onResend;

  @override
  State<_Resend> createState() => _ResendState();
}

class _ResendState extends State<_Resend> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(
    vsync: this,
    duration: Duration(seconds: widget.seconds),
  )..forward();

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    return AnimatedBuilder(
      animation: _c,
      builder: (context, _) {
        final left = (widget.seconds * (1 - _c.value)).ceil();
        if (left > 0) return Text(s.resendIn(left), style: t.small.copyWith(color: p.muted));
        return Pressable(
          onTap: () {
            _c.forward(from: 0);
            widget.onResend();
          },
          child: Text(s.resend, style: t.label.copyWith(color: p.skyText)),
        );
      },
    );
  }
}

/// The kept session stopped working: say so calmly, and sign in again.
class ExpiredScreen extends ConsumerWidget {
  const ExpiredScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final s = context.s;
    final p = context.palette;
    final t = context.type;
    return Scaffold(
      body: SafeArea(
        child: LayoutBuilder(
          builder: (context, box) => SingleChildScrollView(
            padding: const EdgeInsets.all(Space.gutter),
            child: ConstrainedBox(
              constraints: BoxConstraints(minHeight: box.maxHeight - Space.gutter * 2),
              child: IntrinsicHeight(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Spacer(),
                    Stack(
                      alignment: Alignment.center,
                      children: [
                        for (final d in [148.0, 112.0])
                          Container(
                            width: d,
                            height: d,
                            decoration: BoxDecoration(
                              shape: BoxShape.circle,
                              border: Border.all(color: p.line),
                            ),
                          ),
                        Container(
                          width: 76,
                          height: 76,
                          decoration: BoxDecoration(color: p.navyBlock, shape: BoxShape.circle),
                          child: const Center(child: Glyph(Symbols.lock_clock_rounded, size: 32, color: Colors.white)),
                        ),
                      ],
                    ),
                    const SizedBox(height: Space.xxl),
                    Text(s.expiredTitle, style: t.display.copyWith(color: p.ink, fontSize: 36)),
                    const SizedBox(height: Space.m),
                    Text(s.expiredLine, style: t.body.copyWith(color: p.muted)),
                    const Spacer(),
                    const SizedBox(height: Space.xxl),
                    RedButton(label: s.signIn, onTap: () => context.go('/sign-in')),
                    const SizedBox(height: Space.m),
                    LineButton(label: s.guestGo, onTap: () => context.go('/home')),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
