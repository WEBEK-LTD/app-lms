import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/models.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/widgets/l10n.dart';
import 'tabs_shell.dart';

export 'tabs_shell.dart' show NavTab;

/// 59 The app's main tool, the second tab: what its owner does most. 125 A
/// Studio app's engine first: food orders, the marketplace, rides, 310 an
/// office's clients, a school, then shipments.
NavTab? workTab(BuildContext context, AppSummary app) {
  final l10n = context.l10n;
  final f = app.features;
  if (f.foodOrders) {
    return NavTab(Paths.foodOrders, AppIcons.orders, l10n.orders);
  }
  if (f.market) return NavTab(Paths.market, AppIcons.store, l10n.marketTab);
  if (f.rides) return NavTab(Paths.rides, AppIcons.rides, l10n.ridesTitle);
  if (f.realty) {
    return NavTab(Paths.realty, AppIcons.users, l10n.realtyClients);
  }
  if (f.school) return NavTab(Paths.school, AppIcons.school, l10n.schoolTitle);
  if (f.shipments) {
    return NavTab(Paths.shipments, AppIcons.shipments, l10n.shipmentsTitle);
  }
  if (f.events) return NavTab(Paths.events, AppIcons.events, l10n.events);
  if (f.appointments) {
    return NavTab(Paths.appointments, AppIcons.appointments, l10n.appointments);
  }
  // 272 A WordPress shop: its website's orders.
  if (f.anyOrders) return NavTab(Paths.orders, AppIcons.orders, l10n.orders);
  if (f.donations) {
    return NavTab(Paths.donations, AppIcons.donations, l10n.donations);
  }
  if (f.catalog) {
    return NavTab(Paths.catalog, catalogIcon(app), catalogLabel(context, app));
  }
  return null;
}

/// What the catalog is called for this app (Menu, Products, Courses…).
String catalogLabel(BuildContext context, AppSummary app) {
  final l10n = context.l10n;
  final f = app.features;
  final kinds = [f.products, f.courses, f.articles, f.listings].where((x) => x);
  if (kinds.length > 1) return l10n.catalog;
  if (f.products) return app.isRestaurant ? l10n.menu : l10n.products;
  if (f.courses) return l10n.courses;
  if (f.articles) return l10n.articles;
  return l10n.listings;
}

IconData catalogIcon(AppSummary app) {
  final f = app.features;
  if (f.products) return app.isRestaurant ? AppIcons.menu : AppIcons.products;
  if (f.courses) return AppIcons.courses;
  if (f.articles) return AppIcons.articles;
  if (f.listings) return AppIcons.listings;
  return AppIcons.catalog;
}

List<NavTab> tabsFor(BuildContext context, AppSummary app) {
  final l10n = context.l10n;
  final f = app.features;
  final work = workTab(context, app);
  // 125 A food app or a marketplace has its shipments beside its orders; a
  // school sends notifications from a tab (its chat stays in More).
  final second = [
    if ((f.foodOrders || f.market) && f.shipments)
      NavTab(Paths.shipments, AppIcons.shipments, l10n.shipmentsTitle),
    // 310 An office's projects, contracts and reports beside its clients.
    if (f.realty)
      NavTab(Paths.realtyOffice, AppIcons.listings, l10n.realtyOffice),
    if (f.school && f.notifications)
      NavTab(Paths.notifyTab, AppIcons.notify, l10n.actionNotify),
  ];
  final tabs = [
    NavTab(Paths.today, AppIcons.today, l10n.today),
    ?work,
    // 315 Everything the app holds: a tab where there is room, else in More.
    if (f.content && work == null) manageTab(context),
    ...second,
    if (f.content && work != null) manageTab(context),
    // 77 The app's chat.
    if (f.chat && !f.school) NavTab(Paths.chat, AppIcons.chat, l10n.chat),
    // 63 Also course questions and reviews.
    if (f.inbox) NavTab(Paths.inbox, AppIcons.inbox, l10n.inbox),
    if (f.analytics) NavTab(Paths.stats, AppIcons.stats, l10n.stats),
  ];
  final more = NavTab(Paths.more, AppIcons.more, l10n.more);
  // 315 A side bar has room for all of them.
  if (sideTabs(context)) return [...tabs, more];
  // 77 Five at most with More: Stats goes to More first, then the Inbox.
  if (tabs.length > 4) tabs.removeWhere((t) => t.path == Paths.stats);
  if (tabs.length > 4) tabs.removeWhere((t) => t.path == Paths.inbox);
  if (tabs.length > 4) tabs.removeWhere((t) => t.path == Paths.manage);
  return [...tabs, more];
}

/// 315 Everything the app holds, with adding and changing it.
NavTab manageTab(BuildContext context) =>
    NavTab(Paths.manage, AppIcons.manage, context.l10n.manageTitle);

/// The bottom navigation: Today, the app's main tool, Chat, Inbox, Stats,
/// More, each shown only when the app has it (Stats in More when there
/// isn't room).
class HomeShell extends ConsumerWidget {
  const HomeShell({super.key, required this.location, required this.child});

  final String location;
  final Widget child;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final app = ref.watch(currentAppProvider);
    if (app == null) return child;
    final tabs = tabsFor(context, app);
    var index = tabs.indexWhere(
      (t) => location == t.path || location.startsWith('${t.path}/'),
    );
    // A tool opened from More keeps More lit.
    if (index < 0) index = tabs.length - 1;
    return TabsShell(
      tabs: tabs,
      index: index,
      onSelected: context.go,
      child: child,
    );
  }
}
