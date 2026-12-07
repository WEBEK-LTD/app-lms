import 'package:material_symbols_icons/symbols.dart';
import 'package:material_ui/material_ui.dart';

import '../core/l10n/strings.dart';
import '../core/motion.dart';
import '../core/theme/tokens.dart';
import '../core/theme/type.dart';
import 'kit.dart';

/// A question that needs an answer (sign out, delete the account): a paper
/// card with a hairline, the question, what it means, and two buttons.
Future<bool> askToConfirm(
  BuildContext context, {
  required IconData icon,
  required String title,
  required String body,
  required String confirm,
  bool destructive = false,
}) async {
  final answer = await showGeneralDialog<bool>(
    context: context,
    barrierDismissible: true,
    barrierLabel: MaterialLocalizations.of(context).modalBarrierDismissLabel,
    barrierColor: const Color(0xFF061B30).withValues(alpha: 0.55),
    transitionDuration: Motion.of(context, Motion.medium),
    pageBuilder: (context, _, _) => ConfirmCard(icon: icon, title: title, body: body, confirm: confirm, destructive: destructive),
    transitionBuilder: (context, a, _, child) {
      final c = CurvedAnimation(parent: a, curve: Motion.enter);
      return FadeTransition(
        opacity: c,
        child: ScaleTransition(scale: Tween(begin: 0.96, end: 1.0).animate(c), child: child),
      );
    },
  );
  return answer ?? false;
}

class ConfirmCard extends StatelessWidget {
  const ConfirmCard({super.key, required this.icon, required this.title, required this.body, required this.confirm, this.destructive = false});
  final IconData icon;
  final String title;
  final String body;
  final String confirm;
  final bool destructive;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    final s = context.s;
    return Center(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: Space.xl),
        child: Material(
          type: MaterialType.transparency,
          child: Container(
            constraints: const BoxConstraints(maxWidth: 420),
            padding: const EdgeInsets.fromLTRB(Space.xl, Space.xl, Space.xl, Space.l),
            decoration: BoxDecoration(
              color: p.surface,
              borderRadius: BorderRadius.circular(Corner.panel),
              border: Border.all(color: p.line),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  width: 44,
                  height: 44,
                  decoration: BoxDecoration(color: destructive ? p.redTint : p.skyTint, borderRadius: BorderRadius.circular(Corner.chip)),
                  child: Center(child: Glyph(icon, size: 22, color: destructive ? p.accentText : p.skyText)),
                ),
                const SizedBox(height: Space.l),
                Text(title, style: t.title.copyWith(color: p.ink, fontSize: 21)),
                const SizedBox(height: Space.s),
                Text(body, style: t.small.copyWith(color: p.muted, fontSize: 14)),
                const SizedBox(height: Space.xl),
                Column(
                  children: [
                    RedButton(label: confirm, icon: null, onTap: () => Navigator.of(context).pop(true)),
                    const SizedBox(height: Space.s),
                    LineButton(label: s.cancel, onTap: () => Navigator.of(context).pop(false)),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// A sheet from the foot of the screen: square shoulders softened, a
/// hairline handle, the page's own paper.
Future<T?> openSheet<T>(BuildContext context, WidgetBuilder builder) => showModalBottomSheet<T>(
  context: context,
  useSafeArea: true,
  isScrollControlled: true,
  barrierColor: const Color(0xFF061B30).withValues(alpha: 0.5),
  backgroundColor: context.palette.surface,
  shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(Corner.sheet))),
  builder: (context) => SheetBody(child: builder(context)),
);

class SheetBody extends StatelessWidget {
  const SheetBody({super.key, required this.child});
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Padding(
      padding: EdgeInsets.fromLTRB(Space.gutter, Space.m, Space.gutter, MediaQuery.paddingOf(context).bottom + Space.xl),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Center(
            child: Container(
              width: 36,
              height: 4,
              decoration: BoxDecoration(color: p.line, borderRadius: BorderRadius.circular(2)),
            ),
          ),
          const SizedBox(height: Space.xl),
          child,
        ],
      ),
    );
  }
}

/// Asked before the phone's own notification prompt: what the student gets
/// (live sessions, new lessons), drawn as a bell in fine rings.
class NotificationsAsk extends StatelessWidget {
  const NotificationsAsk({super.key, required this.onAllow});
  final VoidCallback onAllow;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    final s = context.s;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        Center(
          child: Stack(
            alignment: Alignment.center,
            children: [
              for (final d in [132.0, 100.0])
                Container(
                  width: d,
                  height: d,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    border: Border.all(color: p.line),
                  ),
                ),
              Container(
                width: 68,
                height: 68,
                decoration: BoxDecoration(color: p.navyBlock, shape: BoxShape.circle),
                child: const Center(child: Glyph(Symbols.notifications_rounded, size: 30, color: Colors.white, fill: true)),
              ),
            ],
          ),
        ),
        const SizedBox(height: Space.xl),
        Text(s.permTitle, style: t.title.copyWith(color: p.ink)),
        const SizedBox(height: Space.s),
        Text(s.permLine, style: t.body.copyWith(color: p.muted)),
        const SizedBox(height: Space.l),
        for (final (icon, line) in [(Symbols.videocam_rounded, s.liveAlertsLine), (Symbols.play_lesson_rounded, s.permLessons)])
          Padding(
            padding: const EdgeInsets.only(bottom: Space.s),
            child: Row(
              children: [
                Glyph(icon, size: 20, color: p.skyText),
                const SizedBox(width: Space.m),
                Expanded(
                  child: Text(line, style: t.small.copyWith(color: p.ink, fontSize: 14)),
                ),
              ],
            ),
          ),
        const SizedBox(height: Space.xl),
        RedButton(label: s.permAllow, icon: null, onTap: onAllow),
        const SizedBox(height: Space.s),
        Center(
          child: Pressable(
            onTap: () => Navigator.of(context).pop(),
            child: Padding(
              padding: const EdgeInsets.all(Space.m),
              child: Text(s.notNow, style: t.label.copyWith(color: p.muted)),
            ),
          ),
        ),
      ],
    );
  }
}

/// A short note at the top of the screen (saved, marked done, signed out):
/// a navy bar with its icon, which comes down, stays a moment and goes.
void showToast(BuildContext context, String text, {IconData icon = Symbols.check_circle_rounded}) {
  final overlay = Overlay.maybeOf(context, rootOverlay: true) ?? Navigator.maybeOf(context, rootNavigator: true)?.overlay;
  if (overlay == null) return;
  late OverlayEntry entry;
  entry = OverlayEntry(
    builder: (_) => _Toast(text: text, icon: icon, onGone: () => entry.remove()),
  );
  overlay.insert(entry);
}

class _Toast extends StatefulWidget {
  const _Toast({required this.text, required this.icon, required this.onGone});
  final String text;
  final IconData icon;
  final VoidCallback onGone;

  @override
  State<_Toast> createState() => _ToastState();
}

class _ToastState extends State<_Toast> with SingleTickerProviderStateMixin {
  // In, a pause, out: one controller, so nothing waits on a timer.
  late final AnimationController _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 2800))..forward().whenComplete(_gone);

  void _gone() {
    if (mounted) widget.onGone();
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final t = context.type;
    final top = MediaQuery.paddingOf(context).top;
    return Positioned(
      top: top + Space.s,
      left: Space.gutter,
      right: Space.gutter,
      child: AnimatedBuilder(
        animation: _c,
        builder: (context, child) {
          final v = _c.value;
          final shown = v < 0.12 ? Motion.enter.transform(v / 0.12) : (v > 0.88 ? 1 - Curves.easeIn.transform((v - 0.88) / 0.12) : 1.0);
          return Opacity(
            opacity: shown,
            child: Transform.translate(offset: Offset(0, -16 * (1 - shown)), child: child),
          );
        },
        child: Material(
          type: MaterialType.transparency,
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: Space.l, vertical: 14),
            decoration: BoxDecoration(
              color: Brand.navy,
              borderRadius: BorderRadius.circular(Corner.button),
              border: Border.all(color: Colors.white.withValues(alpha: 0.1)),
            ),
            child: Row(
              children: [
                Glyph(widget.icon, size: 20, color: Brand.skyOnNavy, fill: true),
                const SizedBox(width: Space.m),
                Expanded(
                  child: Text(widget.text, style: t.label.copyWith(color: Colors.white)),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
