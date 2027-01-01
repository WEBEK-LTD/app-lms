import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/content_models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/services/biometrics.dart';
import '../../core/services/settings.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../../core/api/models.dart';
import '../../l10n/app_localizations.dart';
import '../account/apps_screen.dart';
import '../team/team_screen.dart';
import '../shell/home_shell.dart';
import 'ringtones_screen.dart';
import '../content/content_common.dart';

/// 59 More: the app's other tools, the account, settings, help and legal.
/// Nothing here buys anything: the plan and storage are read-only, managed
/// on yallapp.com.tr.
class MoreScreen extends ConsumerWidget {
  const MoreScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final me = ref.watch(meProvider);
    final app = ref.watch(currentAppProvider);
    // Signing out: the screen goes as the router moves on.
    if (me == null || app == null) return const SizedBox.shrink();
    final config = ref.watch(configProvider);
    final version = ref.watch(appVersionProvider).value;
    final f = app.features;
    final inTabs = tabsFor(context, app).map((t) => t.path).toSet();
    final lang = context.lang;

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

    final tools = [
      // 315 Every page of the dashboard, inside the app.
      if (f.content)
        tile(
          AppIcons.chatSettings,
          l10n.allSettings,
          () => context.push(Paths.allSettings),
          subtitle: l10n.allSettingsText,
        ),
      // 315 Everything the app holds, when it isn't a tab.
      if (f.content && !inTabs.contains(Paths.manage))
        tile(
          AppIcons.manage,
          l10n.manageTitle,
          () => context.go(Paths.manage),
          subtitle: l10n.manageText,
        ),
      // 125 Studio apps' tools that aren't tabs.
      if (f.foodOrders && !inTabs.contains(Paths.foodOrders))
        tile(
          AppIcons.orders,
          l10n.foodOrdersTitle,
          () => context.go(Paths.foodOrders),
        ),
      if (f.restaurants)
        tile(
          AppIcons.store,
          l10n.restaurantsTitle,
          () => context.push(Paths.restaurants),
        ),
      if (f.market && !inTabs.contains(Paths.market))
        tile(
          AppIcons.store,
          l10n.marketplaceTitle,
          () => context.go(Paths.market),
        ),
      if (f.shipments && !inTabs.contains(Paths.shipments))
        tile(
          AppIcons.shipments,
          l10n.shipmentsTitle,
          () => context.go(Paths.shipments),
        ),
      if (f.shipments)
        tile(
          AppIcons.couriers,
          l10n.couriersTitle,
          () => context.push(Paths.couriers),
        ),
      if (f.rides && !inTabs.contains(Paths.rides))
        tile(AppIcons.rides, l10n.ridesTitle, () => context.go(Paths.rides)),
      if (f.realty && !inTabs.contains(Paths.realtyOffice))
        tile(
          AppIcons.listings,
          l10n.realtyOffice,
          () => context.go(Paths.realtyOffice),
        ),
      if (f.realty && !inTabs.contains(Paths.realty))
        tile(
          AppIcons.users,
          l10n.realtyClients,
          () => context.go(Paths.realty),
        ),
      if (f.rides)
        tile(
          AppIcons.drivers,
          l10n.driversTitle,
          () => context.push(Paths.drivers),
        ),
      if (f.school && !inTabs.contains(Paths.school))
        tile(AppIcons.school, l10n.schoolTitle, () => context.go(Paths.school)),
      if (f.school)
        tile(
          AppIcons.excuse,
          l10n.excuseTitle,
          () => context.push(Paths.schoolReview('excuses')),
        ),
      if (f.chat && !inTabs.contains(Paths.chat))
        tile(AppIcons.chat, l10n.chat, () => context.go(Paths.chat)),
      if (f.kitchen)
        tile(
          AppIcons.kitchen,
          l10n.kitchenMode,
          () => context.push(Paths.kitchen),
        ),
      if (f.anyOrders && !inTabs.contains(Paths.orders))
        tile(AppIcons.orders, l10n.orders, () => context.go(Paths.orders)),
      if (f.appointments && !inTabs.contains(Paths.appointments))
        tile(
          AppIcons.appointments,
          l10n.appointments,
          () => context.go(Paths.appointments),
        ),
      if (f.events && !inTabs.contains(Paths.events))
        tile(AppIcons.events, l10n.events, () => context.go(Paths.events)),
      if (f.checkIn)
        tile(AppIcons.scan, l10n.scanTickets, () => context.push(Paths.scan())),
      // 63 A gym's door and its members.
      if (f.memberCheckIn) ...[
        tile(
          AppIcons.scan,
          l10n.scanMembers,
          () => context.push(Paths.memberScan),
        ),
        tile(AppIcons.members, l10n.members, () => context.push(Paths.members)),
      ],
      if (f.donations && !inTabs.contains(Paths.donations))
        tile(
          AppIcons.donations,
          l10n.donations,
          () => context.go(Paths.donations),
        ),
      if (f.catalog && !inTabs.contains(Paths.catalog))
        tile(
          catalogIcon(app),
          catalogLabel(context, app),
          () => context.go(Paths.catalog),
        ),
      if (f.media)
        tile(AppIcons.media, l10n.media, () => context.push(Paths.media)),
      if (f.appUsers)
        tile(AppIcons.users, l10n.appUsers, () => context.push(Paths.users)),
      if (f.notifications && !inTabs.contains(Paths.notifyTab))
        tile(
          AppIcons.notify,
          l10n.sendNotification,
          () => context.push(Paths.notify),
        ),
      if (f.preview)
        tile(
          AppIcons.preview,
          l10n.previewApp,
          () => context.push(Paths.preview),
        ),
      if (f.builds)
        tile(
          AppIcons.builds,
          l10n.buildsTitle,
          () => context.push(Paths.builds),
        ),
      if (f.analytics && !inTabs.contains(Paths.stats))
        tile(AppIcons.stats, l10n.stats, () => context.go(Paths.stats)),
    ];

    return Scaffold(
      appBar: AppBar(title: Text(l10n.more)),
      body: ListView(
        padding: const EdgeInsets.only(bottom: 32),
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 0),
            child: Panel(
              onTap: me.apps.length > 1
                  ? () => showAppSwitcher(context, ref)
                  : null,
              child: Row(
                children: [
                  AppAvatar(app: app),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(app.name, style: theme.textTheme.titleSmall),
                        Text(
                          '${app.typeName} · ${appStateLabel(context, app.state)}',
                          style: theme.textTheme.bodySmall,
                        ),
                      ],
                    ),
                  ),
                  if (me.apps.length > 1) ...[
                    const Icon(AppIcons.swap),
                    const SizedBox(width: 4),
                    Text(l10n.switchApp),
                  ],
                ],
              ),
            ),
          ),
          // 301 Someone on Yallapp's team changes to the team's side.
          if (ref.watch(hasTeamSideProvider).value ?? false) ...[
            const SizedBox(height: 12),
            group([
              tile(
                AppIcons.work,
                l10n.tmTeam,
                () => ref.read(sessionProvider.notifier).switchSide(team: true),
                subtitle: l10n.tmTeamText,
              ),
            ]),
          ],
          if (tools.isNotEmpty) ...[
            SectionTitle(l10n.yourAppTools),
            group(tools),
          ],
          SectionTitle(l10n.account),
          group([
            ListTile(
              leading: const Icon(AppIcons.person),
              title: Text(me.user.name),
              subtitle: Text(
                // 60 Someone on the team sees their role on the business.
                me.role == TeamRole.owner || me.business == null
                    ? me.user.email
                    : '${me.user.email}\n${l10n.roleOn(roleName(context, me.role), me.business!.name)}',
              ),
            ),
            // 60 Someone on several businesses works on another one.
            if (me.businesses.length > 1)
              tile(
                AppIcons.business,
                l10n.switchBusiness,
                () => showBusinessSwitcher(context, ref),
                subtitle: me.business?.name,
              ),
            if (app.access.team)
              tile(AppIcons.team, l10n.team, () => context.push(Paths.team)),
            // 60 The plan, storage and payments are the owner's: the team asks them.
            if (app.access.license)
              tile(
                AppIcons.plan,
                l10n.planAndStorage,
                () => context.push(Paths.plan),
              )
            else
              ListTile(
                leading: const Icon(AppIcons.lock),
                title: Text(l10n.planAndStorage),
                subtitle: Text('${l10n.askOwner}. ${l10n.planOwnerOnly}'),
              ),
            // 315 The contract with Yallapp, the owner's to read and sign.
            if (me.role == TeamRole.owner)
              tile(
                AppIcons.contract,
                l10n.contractTitle,
                () => context.push(Paths.contract),
              ),
            tile(
              AppIcons.bell,
              l10n.updatesTitle,
              () => context.push(Paths.updates),
            ),
          ]),
          // 125 Prime: a Studio app's own; the others see what it is.
          if (f.prime) ...[
            SectionTitle(l10n.primeTitle),
            group([
              // 310 A real estate office's are its reports (the Office tab).
              if (!f.realty)
                tile(
                  AppIcons.insights,
                  l10n.insightsTitle,
                  () => context.push(Paths.insights),
                ),
              tile(
                AppIcons.smartAlerts,
                l10n.smartAlerts,
                () => context.push(Paths.smartAlerts),
              ),
              tile(
                AppIcons.look,
                l10n.lookTitle,
                () => context.push(Paths.look),
              ),
              // 132 Prime's second set, where the app has each.
              if (!f.realty)
                tile(
                  AppIcons.users,
                  l10n.customersInsights,
                  () => context.push(Paths.primeCustomers),
                  subtitle: l10n.primeMoreCustomersHelp,
                ),
              if (f.products)
                tile(
                  AppIcons.products,
                  l10n.productsInsights,
                  () => context.push(Paths.primeProducts),
                  subtitle: l10n.primeMoreProductsHelp,
                ),
              if (f.foodOrders || f.market || f.rides || f.reviews)
                tile(
                  AppIcons.star,
                  l10n.reviewsRatings,
                  () => context.push(Paths.primeReviews),
                  subtitle: l10n.primeMoreReviewsHelp,
                ),
              if (f.products || f.restaurants)
                tile(
                  AppIcons.priority,
                  l10n.quickActions,
                  () => context.push(Paths.quickActions),
                  subtitle: l10n.primeMoreActionsHelp,
                ),
              if (me.accountManager != null)
                tile(
                  AppIcons.vip,
                  l10n.vipTitle,
                  () => context.push(Paths.vip),
                ),
            ]),
          ] else if (app.access.areas.contains('analytics') ||
              app.access.role != TeamRole.staff) ...[
            SectionTitle(l10n.primeTitle),
            group([
              tile(
                AppIcons.prime,
                l10n.primeTitle,
                () => context.push(Paths.prime),
                subtitle: l10n.primeComes,
              ),
              if (me.accountManager != null)
                tile(
                  AppIcons.vip,
                  l10n.vipTitle,
                  () => context.push(Paths.vip),
                ),
            ]),
          ],
          SectionTitle(l10n.settings),
          group([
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
              subtitle: switch (ref.watch(themeModeProvider)) {
                ThemeMode.light => l10n.themeLight,
                ThemeMode.dark => l10n.themeDark,
                ThemeMode.system => l10n.themeSystem,
              },
            ),
            tile(
              AppIcons.notificationsSettings,
              l10n.notificationSettings,
              () => context.push(Paths.notifications),
            ),
            // 207 A sound for each kind; new orders ring until opened.
            tile(
              AppIcons.ringtone,
              l10n.ringtones,
              () => context.push(Paths.ringtones),
              subtitle: ringSubtitle(l10n, ref.watch(ringSettingsProvider)),
            ),
            const AppLockTile(),
            tile(
              AppIcons.devices,
              l10n.signedInDevices,
              () => context.push(Paths.devices),
            ),
          ]),
          SectionTitle(l10n.help),
          group([
            // 72, 294 Yallapp's numbers, each with where it's for.
            if (me.links.allWhatsapp) ...[
              for (final (url, place) in _numbers(me.links, l10n))
                if (url != null)
                  tile(
                    AppIcons.whatsapp,
                    l10n.helpWhatsapp,
                    () => openLink(context, ref, url),
                    subtitle: place,
                    external: true,
                  ),
            ] else if (me.links.supportWhatsapp != null)
              tile(
                AppIcons.whatsapp,
                l10n.helpWhatsapp,
                () => openLink(context, ref, me.links.supportWhatsapp),
                external: true,
              ),
            if (me.links.supportEmail != null)
              tile(
                AppIcons.email,
                l10n.helpEmail,
                () => openLink(context, ref, 'mailto:${me.links.supportEmail}'),
                subtitle: me.links.supportEmail,
                external: true,
              ),
            // 326 The help centre and the legal pages, in the app.
            tile(
              AppIcons.help,
              l10n.helpCenter,
              () => openContent(context, ref, const ContentTo('help')),
            ),
          ]),
          SectionTitle(l10n.legal),
          group([
            tile(
              AppIcons.legal,
              l10n.terms,
              () => openContent(
                context,
                ref,
                const ContentTo('terms', as: ContentAs.item),
              ),
            ),
            tile(
              AppIcons.privacy,
              l10n.privacy,
              () => openContent(
                context,
                ref,
                const ContentTo('privacy', as: ContentAs.item),
              ),
            ),
            // 66 What deleting the account means and how to ask, on the website.
            tile(
              AppIcons.deleteAccount,
              l10n.deleteAccount,
              () => openLink(
                context,
                ref,
                config.websitePage('/delete-account', lang),
              ),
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
            style: theme.textTheme.bodySmall,
          ),
        ],
      ),
    );
  }
}

/// 72, 294 Yallapp's WhatsApp numbers with where each is for, 294.10 the one
/// for the account's country first.
List<(String?, String)> _numbers(MeLinks links, AppLocalizations l10n) {
  final all = [
    (links.supportWhatsappInternational, l10n.whatsappInternational),
    (links.supportWhatsappTurkiye, l10n.whatsappInTurkiye),
    (links.supportWhatsappEgypt, l10n.whatsappInEgypt),
  ];
  return [
    ...all.where((number) => number.$1 == links.supportWhatsapp),
    ...all.where((number) => number.$1 != links.supportWhatsapp),
  ];
}

class AppLockTile extends ConsumerStatefulWidget {
  const AppLockTile({super.key});

  @override
  ConsumerState<AppLockTile> createState() => _AppLockTileState();
}

/// 132 The app lock: turned on or off only after the phone said it's them;
/// when it asks again after the app was away (immediately, 1, 5 or 15
/// minutes); why it can't be used on this phone.
class _AppLockTileState extends ConsumerState<AppLockTile> {
  LockSupport? _support;
  bool _busy = false;

  @override
  void initState() {
    super.initState();
    ref.read(biometricsProvider).support().then((v) {
      if (mounted) setState(() => _support = v);
    });
  }

  Future<void> _toggle(bool on) async {
    final l10n = context.l10n;
    setState(() => _busy = true);
    final result = await ref
        .read(sessionProvider.notifier)
        .setLock(on, on ? l10n.lockTurnOnReason : l10n.lockTurnOffReason);
    if (!mounted) return;
    setState(() => _busy = false);
    final message = switch (result) {
      UnlockResult.success => on ? l10n.lockTurnedOn : l10n.lockTurnedOff,
      UnlockResult.cancelled => null,
      UnlockResult.lockedOut => l10n.lockLockedOut,
      UnlockResult.lockedOutUntilPin => l10n.lockUsePin,
      UnlockResult.notEnrolled => l10n.lockNotEnrolled,
      UnlockResult.noCredentials => l10n.lockNoScreenLock,
      UnlockResult.unavailable => l10n.lockUnavailable,
      UnlockResult.failed => l10n.lockNotChanged,
    };
    if (message != null) showMessage(context, message);
  }

  Future<void> _chooseAfter() async {
    final settings = ref.read(settingsProvider);
    final chosen = await showModalBottomSheet<int>(
      context: context,
      showDragHandle: true,
      builder: (sheet) => SafeArea(
        child: RadioGroup<int>(
          groupValue: settings.lockAfterMinutes,
          onChanged: (v) => Navigator.of(sheet).pop(v),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
                child: Text(
                  sheet.l10n.lockAfterTitle,
                  style: Theme.of(sheet).textTheme.titleLarge,
                ),
              ),
              for (final minutes in LocalSettings.lockAfterChoices)
                RadioListTile<int>(
                  value: minutes,
                  title: Text(lockAfterLabel(sheet, minutes)),
                ),
              const SizedBox(height: 8),
            ],
          ),
        ),
      ),
    );
    if (chosen == null) return;
    await settings.setLockAfterMinutes(chosen);
    if (mounted) setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final settings = ref.watch(settingsProvider);
    final on = settings.biometricLock ?? false;
    final usable = _support?.usable ?? false;
    final why = switch (_support) {
      LockSupport.noCredentials => l10n.lockNoScreenLock,
      LockSupport.unavailable => l10n.biometricUnavailable,
      _ => null,
    };
    return Column(
      children: [
        SwitchListTile(
          secondary: const Icon(AppIcons.fingerprint),
          title: Text(l10n.biometricLock),
          subtitle: Text(why ?? l10n.lockHelp),
          // On stays shown on a phone that lost its screen lock: turning it
          // off still needs the phone (or signing out).
          value: on,
          onChanged: _busy || (!usable && !on) ? null : _toggle,
        ),
        if (on)
          ListTile(
            leading: const Icon(AppIcons.timer),
            title: Text(l10n.lockAfterTitle),
            subtitle: Text(lockAfterLabel(context, settings.lockAfterMinutes)),
            trailing: const DirectionalIcon(AppIcons.forward),
            onTap: _chooseAfter,
          ),
      ],
    );
  }
}

/// 132 "Immediately", "After 1 minute", "After 5 minutes".
String lockAfterLabel(BuildContext context, int minutes) {
  final l10n = context.l10n;
  return minutes == 0 ? l10n.lockImmediately : l10n.lockAfterMinutes(minutes);
}

/// 60 The businesses the person works on; choosing one reloads the app on it.
Future<void> showBusinessSwitcher(BuildContext context, WidgetRef ref) async {
  final me = ref.read(meProvider);
  if (me == null) return;
  final chosen = await showModalBottomSheet<String>(
    context: context,
    showDragHandle: true,
    builder: (sheet) => SafeArea(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
            child: Text(
              sheet.l10n.businessesTitle,
              style: Theme.of(sheet).textTheme.titleLarge,
            ),
          ),
          for (final b in me.businesses)
            ListTile(
              leading: const Icon(AppIcons.business),
              title: Text(b.name),
              subtitle: Text(roleName(sheet, b.role)),
              trailing: b.id == me.business?.id
                  ? const Icon(AppIcons.check)
                  : null,
              onTap: () => Navigator.of(sheet).pop(b.id),
            ),
        ],
      ),
    ),
  );
  if (chosen == null || chosen == me.business?.id) return;
  try {
    await ref.read(sessionProvider.notifier).setBusiness(chosen);
  } on Object catch (e) {
    if (context.mounted) showError(context, e);
  }
}
