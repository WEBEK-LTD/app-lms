import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../more/more_screen.dart' show AppLockTile;
import 'staff_data.dart';
import 'staff_words.dart';

/// 301 The team's More: the other side when they have an app too, the
/// mailboxes, ready answers, notifications and the phone's settings.
class StaffMoreScreen extends ConsumerWidget {
  const StaffMoreScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final session = ref.watch(sessionProvider);
    if (session is! TeamSide) return const SizedBox.shrink();
    final me = session.me;
    final version = ref.watch(appVersionProvider).value;
    Widget tile(
      IconData icon,
      String title,
      VoidCallback onTap, {
      String? subtitle,
      bool external = false,
    }) => ListTile(
      leading: Icon(icon),
      title: Text(title),
      subtitle: subtitle == null ? null : Text(subtitle),
      trailing: DirectionalIcon(
        external ? AppIcons.web : AppIcons.forward,
        size: 20,
      ),
      onTap: onTap,
    );
    Widget group(List<Widget> tiles) => Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Panel(
        padding: const EdgeInsets.symmetric(vertical: 4),
        child: Column(children: tiles),
      ),
    );
    final boxes = ref.watch(mailboxesProvider).value?.items ?? const [];
    return Scaffold(
      appBar: AppBar(title: Text(l10n.more)),
      body: ListView(
        padding: const EdgeInsets.only(top: 4, bottom: 32),
        children: [
          group([
            ListTile(
              leading: const Icon(AppIcons.person),
              title: Text(me.name),
              subtitle: Text('${me.email}\n${staffRole(context, me.role)}'),
            ),
            if (session.canSwitch)
              tile(
                AppIcons.swap,
                l10n.tmMyApp,
                () =>
                    ref.read(sessionProvider.notifier).switchSide(team: false),
                subtitle: l10n.tmMyAppText,
              ),
          ]),
          // 315 Every page of the admin, inside the app, as the role allows.
          const SizedBox(height: 12),
          group([
            tile(
              AppIcons.chatSettings,
              l10n.adminPages,
              () => context.push(TeamPaths.pages),
              subtitle: l10n.adminPagesText,
            ),
          ]),
          SectionTitle(l10n.tmMail),
          group([
            tile(
              AppIcons.mailboxes,
              l10n.tmMailboxes,
              () => context.push(TeamPaths.mailboxes),
              subtitle: boxes.isEmpty
                  ? null
                  : boxes.map((b) => isolate(b.name)).join(' · '),
            ),
            tile(
              AppIcons.readyAnswers,
              l10n.tmReadyAnswers,
              () => context.push(TeamPaths.templates),
            ),
            tile(
              AppIcons.draft,
              l10n.tmDrafts,
              () => context.push(TeamPaths.drafts),
            ),
          ]),
          SectionTitle(l10n.settings),
          group([
            tile(
              AppIcons.notificationsSettings,
              l10n.tmNotifications,
              () => context.push(TeamPaths.notifications),
            ),
            tile(
              AppIcons.language,
              l10n.language,
              () => context.push(Paths.language),
              subtitle: languageNames[ref.watch(languageCodeProvider)],
            ),
            tile(
              AppIcons.appearance,
              l10n.appearance,
              () => context.push(Paths.appearance),
            ),
            const AppLockTile(),
            tile(
              AppIcons.devices,
              l10n.signedInDevices,
              () => context.push(TeamPaths.devices),
            ),
            tile(
              AppIcons.web,
              l10n.tmOpenAdmin,
              () => openLink(context, ref, me.website),
              external: true,
            ),
          ]),
          const SizedBox(height: 24),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: OutlinedButton.icon(
              style: OutlinedButton.styleFrom(
                foregroundColor: context.yb.danger,
                side: BorderSide(color: context.yb.danger),
              ),
              onPressed: () async {
                final ok = await confirm(
                  context,
                  title: l10n.signOutTitle,
                  text: l10n.signOutText,
                  action: l10n.signOut,
                );
                if (ok) await ref.read(sessionProvider.notifier).signOut();
              },
              icon: const DirectionalIcon(AppIcons.signOut),
              label: Text(l10n.signOut),
            ),
          ),
          const SizedBox(height: 16),
          Text(
            l10n.appVersion(version ?? '…'),
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.bodySmall,
          ),
        ],
      ),
    );
  }
}

class StaffDevicesScreen extends ConsumerWidget {
  const StaffDevicesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    return Scaffold(
      appBar: AppBar(title: Text(l10n.signedInDevices)),
      body: RefreshIndicator(
        onRefresh: pullToRefresh(
          context,
          () => ref.refresh(staffDevicesProvider.future),
        ),
        child: AsyncBody(
          value: ref.watch(staffDevicesProvider),
          onRetry: () => ref.invalidate(staffDevicesProvider),
          builder: (list) => ListView(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
            children: [
              for (final d in list)
                Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: Panel(
                    padding: const EdgeInsets.symmetric(vertical: 4),
                    child: ListTile(
                      leading: const Icon(AppIcons.preview),
                      title: Text(d.name),
                      subtitle: Text(
                        [
                          if (d.current) l10n.thisPhone,
                          d.platform == 'ios' ? 'iOS' : 'Android',
                          l10n.lastSeen(context.ago(d.lastSeenAt)),
                        ].join(' · '),
                      ),
                      trailing: d.current
                          ? null
                          : TextButton(
                              onPressed: () async {
                                final ok = await confirm(
                                  context,
                                  title: l10n.signOutDeviceTitle(d.name),
                                  action: l10n.signOut,
                                  destructive: true,
                                );
                                if (!ok) return;
                                try {
                                  await ref
                                      .read(staffApiProvider)
                                      .signOutDevice(d.id);
                                } on Object catch (e) {
                                  if (context.mounted) showError(context, e);
                                }
                                ref.invalidate(staffDevicesProvider);
                              },
                              child: Text(l10n.signOut),
                            ),
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

/// 301 What this phone is told of: the kinds, each mailbox, quiet hours.
class StaffNotificationsScreen extends ConsumerWidget {
  const StaffNotificationsScreen({super.key});

  static const _kinds = [
    'mail',
    'new_client',
    'payment',
    'build_failed',
    'publishing',
    'alert',
    'call',
  ];

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final text = Theme.of(context).textTheme;
    final available = ref.watch(pushServiceProvider).available;
    final boxes = ref.watch(mailboxesProvider).value?.items ?? const [];
    String kind(String k) => switch (k) {
      'mail' => l10n.tmKind_mail,
      'new_client' => l10n.tmKind_new_client,
      'payment' => l10n.tmKind_payment,
      'build_failed' => l10n.tmKind_build_failed,
      'publishing' => l10n.tmKind_publishing,
      'alert' => l10n.tmKind_alert,
      _ => l10n.tmKind_call,
    };
    Future<void> save(Future<Object?> Function() change) async {
      try {
        await change();
      } on Object catch (e) {
        if (context.mounted) showError(context, e);
      }
      ref.invalidate(staffPushProvider);
    }

    return Scaffold(
      appBar: AppBar(title: Text(l10n.tmNotifications)),
      body: AsyncBody(
        value: ref.watch(staffPushProvider),
        onRetry: () => ref.invalidate(staffPushProvider),
        builder: (s) {
          final api = ref.read(staffApiProvider);
          final quiet = s.quietFrom != null && s.quietTo != null;
          Future<void> hour({required bool from}) async {
            final now = (from ? s.quietFrom! : s.quietTo!).split(':');
            final picked = await showTimePicker(
              context: context,
              initialTime: TimeOfDay(
                hour: int.parse(now[0]),
                minute: int.parse(now[1]),
              ),
            );
            if (picked == null) return;
            final value =
                '${'${picked.hour}'.padLeft(2, '0')}:${'${picked.minute}'.padLeft(2, '0')}';
            await save(
              () => api.setPushSettings(
                quiet: () => (
                  from: from ? value : s.quietFrom!,
                  to: from ? s.quietTo! : value,
                ),
              ),
            );
          }

          return ListView(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
            children: [
              if (!available)
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Text(l10n.pushOff, style: text.bodySmall),
                ),
              SectionTitle(l10n.tmNotifyKinds, start: 4),
              Panel(
                padding: const EdgeInsets.symmetric(vertical: 4),
                child: Column(
                  children: [
                    for (final k in _kinds)
                      SwitchListTile(
                        title: Text(kind(k)),
                        value: s.kinds[k] ?? true,
                        onChanged: (on) =>
                            save(() => api.setPushSettings(kinds: {k: on})),
                      ),
                  ],
                ),
              ),
              if (boxes.isNotEmpty && (s.kinds['mail'] ?? true)) ...[
                SectionTitle(l10n.tmNotifyBoxes, start: 4),
                Panel(
                  padding: const EdgeInsets.symmetric(vertical: 4),
                  child: Column(
                    children: [
                      for (final b in boxes)
                        SwitchListTile(
                          secondary: MailboxDot(b.colour, size: 14),
                          title: Text(isolate(b.name)),
                          subtitle: Text(isolate(b.address)),
                          value: !s.muted.contains(b.id),
                          onChanged: (on) => save(
                            () => api.setPushSettings(
                              muted: on
                                  ? ({...s.muted}..remove(b.id))
                                  : {...s.muted, b.id},
                            ),
                          ),
                        ),
                    ],
                  ),
                ),
              ],
              SectionTitle(l10n.tmQuiet, start: 4),
              Panel(
                padding: const EdgeInsets.symmetric(vertical: 4),
                child: Column(
                  children: [
                    SwitchListTile(
                      title: Text(l10n.tmQuiet),
                      subtitle: Text(
                        quiet
                            ? l10n.tmQuietText(s.quietFrom!, s.quietTo!)
                            : l10n.tmQuietOff,
                      ),
                      value: quiet,
                      onChanged: (on) => save(() async {
                        final zone = await ref
                            .read(ringNativeProvider)
                            .timeZone();
                        return api.setPushSettings(
                          quiet: () => on ? (from: '22:00', to: '08:00') : null,
                          timeZone: zone,
                        );
                      }),
                    ),
                    if (quiet) ...[
                      ListTile(
                        title: Text(l10n.tmQuietFrom),
                        trailing: Text(s.quietFrom!, style: text.titleSmall),
                        onTap: () => hour(from: true),
                      ),
                      ListTile(
                        title: Text(l10n.tmQuietTo),
                        trailing: Text(s.quietTo!, style: text.titleSmall),
                        onTap: () => hour(from: false),
                      ),
                    ],
                  ],
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}
