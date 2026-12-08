import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/auth/auth_controller.dart';
import '../../../core/config/build_config_data.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/l10n/currency.dart';
import '../../../core/l10n/language.dart';
import '../../../core/providers.dart';
import '../../../core/purchase/store_billing.dart';
import '../../../core/purchase/store_billing_widgets.dart';
import '../../../core/services/external_links.dart';
import '../../../core/routing/paths.dart';
import '../../../core/services/analytics_providers.dart';
import '../../../core/services/push_registration.dart';
import '../../../core/storage/local_settings.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/app_look.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../../lms/data/lms_providers.dart';
import 'account_scaffold.dart';
import 'settings_cards.dart';
import 'currency_picker.dart';
import 'sign_out.dart';
// 130.21 The language in the project's premium look.
import '../../../core/widgets/premium_chrome.dart';
import 'premium/premium_choice_sheet.dart';
import '../../../core/l10n/l10n.dart';

/// Appearance, video defaults, notifications and security (design:
/// Settings). Notification choices are sent with `PUT /me/push-token`.
class SettingsScreen extends ConsumerWidget {
  const SettingsScreen({super.key});

  Future<void> _pick<T>(
    BuildContext context, {
    required String title,
    required List<T> values,
    required T current,
    required String Function(T) label,
    required ValueChanged<T> onPicked,
    SystemScreen? screen,
  }) async {
    // 130.21 The language in the project's premium look.
    final chrome = screen == null
        ? null
        : SystemLookScope.lookOf(context, screen);
    final picked = await showModalBottomSheet<T>(
      context: context,
      backgroundColor: chrome == null ? null : Colors.transparent,
      elevation: chrome == null ? null : 0,
      builder: (context) => chrome != null
          ? PremiumChoiceSheet<T>(
              look: chrome,
              title: title,
              values: values,
              current: current,
              label: label,
            )
          // 181 (158.8) Its last choices scroll into reach on a short phone
          // or with a large font (the sheet is at most 9/16 of the screen),
          // its end above the phone's bar (158's end room).
          : SafeArea(
              bottom: false,
              child: SingleChildScrollView(
                key: const ValueKey('settings-choice-sheet'),
                padding: EdgeInsets.only(bottom: endRoom(context)),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Padding(
                      padding: const EdgeInsets.fromLTRB(20, 0, 20, 8),
                      child: Text(
                        title,
                        style: Theme.of(context).textTheme.titleMedium,
                      ),
                    ),
                    for (final v in values)
                      ListTile(
                        minTileHeight: 52,
                        title: Text(label(v)),
                        trailing: v == current
                            ? AppIcon(
                                AppIcons.check,
                                color: context.palette.text,
                              )
                            : null,
                        selected: v == current,
                        onTap: () => Navigator.of(context).pop(v),
                      ),
                  ],
                ),
              ),
            ),
    );
    if (picked != null) onPicked(picked);
  }

  // 167 Asked first (sign_out.dart).
  Future<void> _deleteAccount(BuildContext context, WidgetRef ref) =>
      confirmDeleteAccount(context, ref);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final settings = ref.watch(localSettingsProvider);
    final controller = ref.read(localSettingsProvider.notifier);
    final pushEnabled = ref.watch(pushEnabledProvider);
    final devices = ref.watch(devicesProvider).value;
    final env = ref.watch(appEnvironmentProvider);
    final look = ref.watch(appLookProvider);
    final analytics = ref.watch(analyticsProvider);
    final crashReportsOn =
        env.build.crashReportUrl != null &&
        ref.watch(appConfigProvider).app.crashReports;
    final n = settings.notifications;
    final l10n = context.l10n;

    Widget toggle(
      String title,
      bool value,
      ValueChanged<bool> onChanged, {
      IconData? icon,
      String? subtitle,
      Key? key,
    }) => MergeSemantics(
      key: key,
      child: SettingsTile(
        icon: icon,
        title: title,
        subtitle: subtitle,
        chevron: false,
        onTap: () => onChanged(!value),
        trailing: Switch(value: value, onChanged: onChanged),
      ),
    );

    final lms = env.build.appType == AppType.lms;
    final news =
        env.build.appType == AppType.news &&
        (ref.watch(appConfigProvider).news?.breakingNewsPush ?? false);
    final campaignUpdates =
        env.build.appType == AppType.donations &&
        (ref.watch(appConfigProvider).donations?.updatesPush ?? false);
    // 91.2 Shops tell customers about their orders.
    final orderUpdates = env.build.appType == AppType.store;
    final languages = ref.watch(availableLanguagesProvider);
    final language = ref.watch(appLanguageProvider);
    // 135.5 Apps selling from Yallapp show prices in the customer's currency
    // too; 149 unless the owner turned it off for the app, or allowed only
    // the shop's own.
    final shopCurrency = shopCurrencyOf(ref.watch(appConfigProvider));
    final sells =
        shopCurrency != null &&
        ref
            .watch(appConfigProvider)
            .customerCurrency
            .offersChoice(shop: shopCurrency);
    final currency = ref.watch(appCurrencyProvider);
    final currencyPicked = settings.currency != null;
    // 100 Courses and memberships bought through Google Play or the App Store.
    final storeBilling = ref.watch(storeClientProvider) != null;
    final restoring = ref.watch(
      storeBillingProvider.select((state) => state.restoring),
    );

    // 258 C Settings as picture cards (Bedo Pro's).
    final cards = ref.watch(appConfigProvider).screens?.settings;
    if (cards != null) {
      final code = Localizations.localeOf(context).languageCode;
      final names = {
        'new_lessons': l10n.notifyNewLessons,
        'announcements': l10n.notifyAnnouncements,
        'daily_reminder': l10n.notifyDailyReminder,
      };
      final owned = [
        for (final a in cards.alerts)
          if (names.containsKey(a.key)) a.key,
      ];
      final order = [...owned, ...names.keys.where((k) => !owned.contains(k))];
      final alerts = [
        if (pushEnabled && lms)
          for (final key in order)
            if (!(cards.alerts.where((a) => a.key == key).firstOrNull?.hidden ??
                false))
              () {
                final words = alertWords(
                  cards.alerts.where((a) => a.key == key).firstOrNull,
                  code,
                  names[key]!,
                );
                return (
                  key: key,
                  title: words.title,
                  line: words.line,
                  on: switch (key) {
                    'new_lessons' => n.newLessons,
                    'announcements' => n.announcements,
                    _ => n.dailyReminder,
                  },
                  onChanged: (bool v) =>
                      controller.setNotifications(switch (key) {
                        'new_lessons' => n.copyWith(newLessons: v),
                        'announcements' => n.copyWith(announcements: v),
                        _ => n.copyWith(dailyReminder: v),
                      }),
                );
              }(),
      ];
      final config = ref.watch(appConfigProvider);
      // The account menu has these where the owner lists them.
      bool inMenu(String key) =>
          config.screens?.accountMenu?.items.any(
            (i) => i.key == key && !i.hidden,
          ) ??
          false;
      return AccountScaffold(
        screen: SystemScreen.settings,
        title: l10n.settings,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (languages.length > 1) ...[
              SettingsCardsHeading(l10n.language),
              LanguageCards(onPick: (code) => changeLanguage(ref, code)),
              const SizedBox(height: 26),
            ],
            if (look.userCanChangeMode) ...[
              SettingsCardsHeading(l10n.appearance),
              const AppearanceCards(),
              const SizedBox(height: 26),
            ],
            if (alerts.isNotEmpty) ...[
              SettingsCardsHeading(l10n.notifications),
              AlertCards(alerts: alerts),
              const SizedBox(height: 26),
            ],
            if (pushEnabled && !lms) ...[
              SettingsGroup(
                title: l10n.notifications,
                children: [
                  toggle(
                    l10n.notifyAnnouncements,
                    n.announcements,
                    (v) => controller.setNotifications(
                      n.copyWith(announcements: v),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 26),
            ],
            if (storeBilling) ...[
              SettingsGroup(
                title: l10n.storePurchasesGroup,
                children: [
                  SettingsTile(
                    key: const ValueKey('settings-restore-purchases'),
                    icon: AppIcons.restorePurchases,
                    title: l10n.storeRestorePurchases,
                    chevron: false,
                    onTap: restoring
                        ? null
                        : () =>
                              ref.read(storeBillingProvider.notifier).restore(),
                  ),
                ],
              ),
              const SizedBox(height: 26),
            ],
            // The password and devices, unless the account menu has them;
            // Delete account here unless Edit profile (in the menu) has it.
            if (!(inMenu('password') || config.auth.passwordSignIn == null) ||
                !inMenu('devices') ||
                !inMenu('edit_profile')) ...[
              SettingsGroup(
                title: l10n.security,
                children: [
                  if (!inMenu('password') && config.auth.passwordSignIn != null)
                    SettingsTile(
                      icon: AppIcons.lock,
                      title: l10n.changePassword,
                      onTap: () => context.push(Paths.changePassword),
                    ),
                  if (!inMenu('devices'))
                    SettingsTile(
                      icon: AppIcons.devices,
                      title: l10n.registeredDevices,
                      onTap: () => context.push(Paths.devices),
                    ),
                  if (!inMenu('edit_profile'))
                    SettingsTile(
                      key: const ValueKey('account-delete'),
                      icon: AppIcons.delete,
                      title: l10n.deleteAccount,
                      destructive: true,
                      onTap: () => _deleteAccount(context, ref),
                    ),
                ],
              ),
              const SizedBox(height: 26),
            ],
            SettingsFoot(
              logoUrl:
                  config.appearance?.logoUrl ??
                  config.branding.logoUrl ??
                  env.build.logoUrl,
              line: '${env.build.appName} · ${l10n.version(env.appVersion)}',
            ),
          ],
        ),
      );
    }

    return AccountScaffold(
      // 130.21 Its premium look.
      screen: SystemScreen.settings,
      title: l10n.settings,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (look.userCanChangeMode || languages.length > 1 || sells) ...[
            SettingsGroup(
              title: l10n.display,
              children: [
                // 135.5 The currency prices also show in.
                if (sells)
                  SettingsTile(
                    key: const ValueKey('currency-tile'),
                    icon: AppIcons.currency,
                    title: l10n.currencyLabel,
                    value: currency == null
                        ? null
                        : currencyPicked
                        ? currency
                        : l10n.currencyFromRegion(currency),
                    onTap: () => showCurrencyPicker(context),
                  ),
                if (languages.length > 1)
                  SettingsTile(
                    key: const ValueKey('language-tile'),
                    icon: AppIcons.web,
                    title: l10n.language,
                    value: languageName(language),
                    onTap: () => _pick<String>(
                      context,
                      title: l10n.language,
                      values: languages,
                      current: language,
                      label: languageName,
                      onPicked: (code) => changeLanguage(ref, code),
                      screen: SystemScreen.language,
                    ),
                  ),
                if (look.userCanChangeMode)
                  Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Row(
                          children: [
                            AppIcon(AppIcons.appearance, color: p.text),
                            const SizedBox(width: 12),
                            Text(
                              l10n.appearance,
                              style: TextStyle(fontSize: 15, color: p.text),
                            ),
                          ],
                        ),
                        const SizedBox(height: 10),
                        SegmentedTabs(
                          radio: true,
                          height: 40,
                          labels: [
                            l10n.themeSystem,
                            l10n.themeLight,
                            l10n.themeDark,
                          ],
                          selected: switch (look.themeModeFor(settings)) {
                            ThemeMode.system => 0,
                            ThemeMode.light => 1,
                            ThemeMode.dark => 2,
                          },
                          onChanged: (i) => controller.setThemeMode(
                            [
                              ThemeMode.system,
                              ThemeMode.light,
                              ThemeMode.dark,
                            ][i],
                          ),
                        ),
                      ],
                    ),
                  ),
              ],
            ),
          ],
          if (lms) ...[
            if (look.userCanChangeMode || languages.length > 1 || sells)
              const SizedBox(height: 16),
            SettingsGroup(
              title: l10n.video,
              children: [
                SettingsTile(
                  icon: AppIcons.quality,
                  title: l10n.defaultQuality,
                  value: settings.videoQuality.label,
                  onTap: () => _pick<VideoQuality>(
                    context,
                    title: l10n.defaultQuality,
                    values: VideoQuality.values,
                    current: settings.videoQuality,
                    label: (q) => q.label,
                    onPicked: controller.setVideoQuality,
                  ),
                ),
                SettingsTile(
                  icon: AppIcons.speed,
                  title: l10n.playbackSpeed,
                  value: speedLabel(settings.playbackSpeed),
                  onTap: () => _pick<double>(
                    context,
                    title: l10n.playbackSpeed,
                    values: playbackSpeeds,
                    current: settings.playbackSpeed,
                    label: speedLabel,
                    onPicked: controller.setPlaybackSpeed,
                  ),
                ),
                toggle(
                  l10n.autoplayNext,
                  settings.autoplayNext,
                  controller.setAutoplayNext,
                  icon: AppIcons.autoplay,
                ),
              ],
            ),
          ],
          if (pushEnabled && !lms) ...[
            const SizedBox(height: 16),
            SettingsGroup(
              title: l10n.notifications,
              children: [
                // 23 News & blog apps that push new articles.
                if (news)
                  toggle(
                    l10n.notifyBreakingNews,
                    n.news,
                    (v) => controller.setNotifications(n.copyWith(news: v)),
                  ),
                // 29 Charity apps that send campaign updates (off until turned on).
                if (campaignUpdates)
                  toggle(
                    l10n.notifyCampaignUpdates,
                    n.donations,
                    (v) =>
                        controller.setNotifications(n.copyWith(donations: v)),
                  ),
                if (orderUpdates)
                  toggle(
                    l10n.notifyOrderUpdates,
                    n.orders,
                    (v) => controller.setNotifications(n.copyWith(orders: v)),
                  ),
                toggle(
                  l10n.newsAndOffers,
                  n.announcements,
                  (v) =>
                      controller.setNotifications(n.copyWith(announcements: v)),
                ),
              ],
            ),
          ],
          if (pushEnabled && lms) ...[
            const SizedBox(height: 16),
            SettingsGroup(
              title: l10n.notifications,
              children: [
                toggle(
                  l10n.notifyNewLessons,
                  n.newLessons,
                  (v) => controller.setNotifications(n.copyWith(newLessons: v)),
                ),
                toggle(
                  l10n.notifyAnnouncements,
                  n.announcements,
                  (v) =>
                      controller.setNotifications(n.copyWith(announcements: v)),
                ),
                toggle(
                  l10n.notifyDailyReminder,
                  n.dailyReminder,
                  (v) =>
                      controller.setNotifications(n.copyWith(dailyReminder: v)),
                ),
              ],
            ),
          ],
          // 44 Usage statistics for the app's owner: on by default; off stops
          // sending and deletes what wasn't sent. 46 Crash reports, when this
          // build sends them and the owner allows it.
          if (analytics.available || crashReportsOn) ...[
            const SizedBox(height: 16),
            SettingsGroup(
              title: l10n.privacyGroup,
              children: [
                if (analytics.available)
                  toggle(
                    l10n.shareUsageStatistics,
                    settings.shareUsage,
                    controller.setShareUsage,
                    icon: AppIcons.usageStats,
                    subtitle: l10n.shareUsageNote(env.build.appName),
                    key: const ValueKey('share-usage'),
                  ),
                if (crashReportsOn)
                  toggle(
                    l10n.sendCrashReports,
                    settings.crashReports,
                    ref.read(localSettingsProvider.notifier).setCrashReports,
                    icon: AppIcons.crashReports,
                  ),
              ],
            ),
            if (crashReportsOn)
              Padding(
                padding: const EdgeInsetsDirectional.fromSTEB(4, 6, 4, 0),
                child: Text(
                  l10n.sendCrashReportsHint,
                  style: TextStyle(fontSize: 12, color: p.textSecondary),
                ),
              ),
          ],
          if (storeBilling) ...[
            const SizedBox(height: 16),
            SettingsGroup(
              title: l10n.storePurchasesGroup,
              children: [
                SettingsTile(
                  key: const ValueKey('settings-restore-purchases'),
                  icon: AppIcons.restorePurchases,
                  title: l10n.storeRestorePurchases,
                  chevron: false,
                  onTap: restoring
                      ? null
                      : !ref.read(authControllerProvider).isSignedIn
                      ? () => context.push(
                          Uri(
                            path: Paths.signIn,
                            queryParameters: {'from': Paths.settings},
                          ).toString(),
                        )
                      : () => ref.read(storeBillingProvider.notifier).restore(),
                ),
                SettingsTile(
                  key: const ValueKey('settings-manage-subscription'),
                  icon: AppIcons.manageSubscription,
                  title: l10n.storeManageSubscription,
                  trailing: AppIcon(
                    AppIcons.openInNew,
                    size: 18,
                    color: p.textSecondary,
                  ),
                  chevron: false,
                  onTap: () => openExternal(manageSubscriptionsUrl(env)),
                ),
              ],
            ),
          ],
          const SizedBox(height: 16),
          SettingsGroup(
            title: l10n.security,
            children: [
              // 118 Studio apps that sign in with a password.
              if (ref.watch(appConfigProvider).auth.passwordSignIn != null)
                SettingsTile(
                  icon: AppIcons.lock,
                  title: l10n.changePassword,
                  onTap: () => context.push(Paths.changePassword),
                ),
              SettingsTile(
                icon: AppIcons.devices,
                title: l10n.registeredDevices,
                value: devices == null
                    ? null
                    // 38 Limit 0 is no limit: never "1 of 0".
                    : devices.limit > 0
                    ? l10n.devicesUsed(devices.items.length, devices.limit)
                    : l10n.devicesCount(devices.items.length),
                onTap: () => context.push(Paths.devices),
              ),
              SettingsTile(
                key: const ValueKey('account-delete'),
                icon: AppIcons.delete,
                title: l10n.deleteAccount,
                destructive: true,
                onTap: () => _deleteAccount(context, ref),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Text(
            l10n.version(env.appVersion),
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 12, color: p.textSecondary),
          ),
        ],
      ),
    );
  }
}
