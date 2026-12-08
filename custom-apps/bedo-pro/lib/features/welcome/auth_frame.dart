import 'package:go_router/go_router.dart';
import 'package:material_symbols_icons/symbols.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/backdrop.dart';
import '../../widgets/kit.dart';
import 'sign_in_screen.dart';

/// The frame of every screen before the app: a navy block at the top with
/// the crest's contour lines, the step's title in white, then the form on
/// the page's paper.
class AuthFrame extends StatelessWidget {
  const AuthFrame({super.key, required this.title, required this.line, required this.children, this.step, this.onBack});
  final String title;
  final String line;
  final List<Widget> children;

  /// "Step 2 of 3" over the title.
  final String? step;
  final VoidCallback? onBack;

  @override
  Widget build(BuildContext context) {
    final t = context.type;
    final top = MediaQuery.paddingOf(context).top;
    return Scaffold(
      body: ListView(
        padding: EdgeInsets.fromLTRB(Space.gutter, top + Space.s, Space.gutter, Space.section),
        children: [
          TitleBlock(
            navy: true,
            title: title,
            line: line,
            bottom: Space.xxl + 4,
            leading: Padding(
              padding: const EdgeInsets.only(bottom: 36),
              child: Row(
                children: [
                  RoundIcon(
                    icon: Symbols.arrow_back_rounded,
                    onPhoto: true,
                    semantics: MaterialLocalizations.of(context).backButtonTooltip,
                    onTap: onBack ?? () => context.canPop() ? context.pop() : context.go('/welcome'),
                  ),
                  const Spacer(),
                  if (step != null) ...[Text(t.caps(step!), style: t.kicker.copyWith(color: Brand.skyOnNavy)), const SizedBox(width: Space.m)],
                  const Hero(tag: 'crest', child: Crest(size: 34)),
                ],
              ),
            ),
          ),
          const SizedBox(height: Space.xxl),
          ...children,
        ],
      ),
    );
  }
}

/// A problem under a form, on a soft red card.
class FormProblem extends StatelessWidget {
  const FormProblem(this.text, {super.key});
  final String? text;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return AnimatedSize(
      duration: const Duration(milliseconds: 280),
      curve: Curves.easeOutCubic,
      child: text == null
          ? const SizedBox(height: Space.xl, width: double.infinity)
          : Padding(
              padding: const EdgeInsets.only(top: Space.xl, bottom: Space.l),
              child: Container(
                padding: const EdgeInsets.all(Space.l),
                decoration: BoxDecoration(color: p.redTint, borderRadius: BorderRadius.circular(Corner.chip)),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Glyph(Symbols.error_rounded, size: 20, color: p.accentText, fill: true),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(text!, style: context.type.small.copyWith(color: p.ink)),
                    ),
                  ],
                ),
              ),
            ),
    );
  }
}
