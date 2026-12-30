import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../app.dart' show pushEventsProvider;
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/widgets/l10n.dart';
import '../shell/tabs_shell.dart';
import 'staff_data.dart';

/// 301 The team's tabs: home, email with its unread, clients, the work, more.
class StaffShell extends ConsumerWidget {
  const StaffShell({super.key, required this.location, required this.child});

  final String location;
  final Widget child;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    if (ref.watch(staffMeProvider) == null) return child;
    final l10n = context.l10n;
    final unread = ref.watch(mailboxesProvider).value?.unread ?? 0;
    // A push while the app is open: what it is about loads again.
    ref.listen(pushEventsProvider, (_, notice) {
      if (notice?.data['type'] != 'staff') return;
      if (notice!.data['kind'] == 'mail') {
        ref.read(mailChangesProvider.notifier).changed();
      } else {
        ref.invalidate(staffHomeProvider);
      }
    });
    final tabs = [
      NavTab(TeamPaths.home, AppIcons.today, l10n.tmHome),
      NavTab(TeamPaths.mail, AppIcons.email, l10n.tmMail),
      NavTab(TeamPaths.clients, AppIcons.users, l10n.tmClients),
      NavTab(TeamPaths.work, AppIcons.work, l10n.tmWork),
      NavTab(TeamPaths.more, AppIcons.more, l10n.more),
    ];
    final index = tabs.indexWhere((t) => location.startsWith(t.path));
    return TabsShell(
      tabs: tabs,
      index: index < 0 ? 0 : index,
      onSelected: context.go,
      badges: {if (unread > 0) TeamPaths.mail: context.number(unread)},
      child: child,
    );
  }
}
