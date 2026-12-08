import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart' hide TextDirection;
import 'package:material_symbols_icons/symbols.dart';

import '../../core/data/models.dart';
import '../../core/l10n/strings.dart';
import '../../core/motion.dart';
import '../../core/state.dart';
import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/backdrop.dart';
import '../../widgets/kit.dart';
import '../welcome/sign_in_screen.dart';

class NotificationsScreen extends ConsumerWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final s = context.s;
    final list = ref.watch(noticesProvider);
    return Scaffold(
      body: SafeArea(
        child: RefreshIndicator(
          color: Brand.red,
          onRefresh: () => ref.refresh(noticesProvider.future).catchError((_) => <Notice>[]),
          child: ListView(
            padding: const EdgeInsets.fromLTRB(Space.gutter, Space.s, Space.gutter, Space.section),
            children: [
              TitleBlock(
                title: s.notifications,
                leading: Padding(
                  padding: const EdgeInsets.only(bottom: Space.xxl),
                  child: Align(
                    alignment: AlignmentDirectional.centerStart,
                    child: RoundIcon(icon: Symbols.arrow_back_rounded, onTap: () => context.pop()),
                  ),
                ),
              ),
              const SizedBox(height: Space.xxl),
              ...list.when(
                loading: () => [
                  for (var i = 0; i < 3; i++)
                    const Padding(
                      padding: EdgeInsets.only(bottom: Space.m),
                      child: Skeleton(height: 86, radius: Corner.card),
                    ),
                ],
                error: (e, _) => [
                  StateView(
                    icon: Symbols.cloud_off_rounded,
                    title: problemTitle(e, s),
                    line: problemLine(e, s),
                    action: s.tryAgain,
                    onAction: () => ref.invalidate(noticesProvider),
                  ),
                ],
                data: (items) {
                  if (items.isEmpty) return [StateView(icon: Symbols.notifications_off_rounded, title: s.allCaughtUp, line: s.allCaughtUpLine)];
                  final fresh = items.where((n) => !n.read).toList();
                  final old = items.where((n) => n.read).toList();
                  var i = 0;
                  return [
                    if (fresh.isNotEmpty) ...[
                      Kicker(s.unread),
                      const SizedBox(height: Space.m),
                      for (final n in fresh)
                        Stagger(
                          index: i++,
                          child: _NoticeRow(n: n),
                        ),
                    ],
                    if (old.isNotEmpty) ...[
                      const SizedBox(height: Space.xl),
                      Kicker(s.earlier, color: p.muted),
                      const SizedBox(height: Space.m),
                      for (final n in old)
                        Stagger(
                          index: i++,
                          child: _NoticeRow(n: n),
                        ),
                    ],
                  ];
                },
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _NoticeRow extends StatelessWidget {
  const _NoticeRow({required this.n});
  final Notice n;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    final icon = switch (n.kind) {
      'live_class_soon' => Symbols.videocam_rounded,
      'new_lesson' => Symbols.play_lesson_rounded,
      'assignment_graded' => Symbols.grading_rounded,
      _ => Symbols.campaign_rounded,
    };
    final live = n.kind == 'live_class_soon';
    final when = DateFormat.MMMd(t.arabic ? 'ar' : 'en').add_jm().format(n.at);
    return Padding(
      padding: const EdgeInsets.only(bottom: Space.m),
      child: Container(
        padding: const EdgeInsets.all(Space.l),
        decoration: cardDecoration(p),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              width: 42,
              height: 42,
              decoration: BoxDecoration(color: live ? p.redTint : p.skyTint, borderRadius: BorderRadius.circular(13)),
              child: Center(child: Glyph(icon, size: 21, color: live ? p.accentText : p.skyText)),
            ),
            const SizedBox(width: Space.m),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(n.title, style: t.heading.copyWith(color: p.ink, fontSize: 16)),
                      ),
                      if (!n.read)
                        Container(
                          width: 8,
                          height: 8,
                          decoration: const BoxDecoration(color: Brand.red, shape: BoxShape.circle),
                        ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Text(n.body, style: t.small.copyWith(color: p.muted, fontSize: 13.5)),
                  const SizedBox(height: 8),
                  Text(when, style: t.small.copyWith(color: p.faint, fontSize: 12)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
