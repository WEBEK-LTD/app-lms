import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../features/account/account_state_screen.dart';
import '../../features/account/apps_screen.dart';
import '../../features/appointments/appointments_screen.dart';
import '../../features/appointments/reschedule_screen.dart';
import '../../features/auth/lock_screen.dart';
import '../../features/auth/sign_in_screen.dart';
import '../../features/boutiques/boutique_form_screen.dart';
import '../../features/boutiques/boutique_screen.dart';
import '../../features/boutiques/boutiques_screen.dart';
import '../../features/builds/builds_screen.dart';
import '../../features/catalog/add_lesson_screen.dart';
import '../../features/catalog/catalog_screen.dart';
import '../../features/chat/chat_conversation_screen.dart';
import '../../features/chat/chat_reports_screen.dart';
import '../../features/chat/chat_screen.dart';
import '../../features/contract/contract_data.dart';
import '../../features/contract/contract_screen.dart';
import '../../features/contract/contract_sign_screen.dart';
import '../../features/content/content_common.dart';
import '../../features/content/content_form_screen.dart';
import '../../features/content/content_home_screen.dart';
import '../../features/content/content_item_screen.dart';
import '../../features/content/content_list_screen.dart';
import '../../features/donations/donations_screen.dart';
import '../../features/events/events_screen.dart';
import '../../features/events/scanner_screen.dart';
import '../../features/inbox/inbox_screen.dart';
import '../../features/inbox/inquiry_screen.dart';
import '../../features/inbox/question_screen.dart';
import '../../features/members/member_scanner_screen.dart';
import '../../features/members/members_screen.dart';
import '../../features/media/media_screen.dart';
import '../../features/team/team_screen.dart';
import '../../features/more/devices_screen.dart';
import '../../features/more/appearance_screen.dart';
import '../../features/more/ringtones_screen.dart';
import '../../features/today/day_summary_screen.dart';
import '../../features/more/language_screen.dart';
import '../../features/more/more_screen.dart';
import '../../features/more/plan_screen.dart';
import '../../features/more/push_settings_screen.dart';
import '../../features/notify/notify_screen.dart';
import '../../features/orders/kitchen_screen.dart';
import '../../features/orders/order_screen.dart';
import '../../features/orders/orders_screen.dart';
import '../../features/orders/requests_screen.dart';
import '../../features/orders/site_order_screen.dart';
import '../../features/preview/preview_screen.dart';
import '../../features/shell/home_shell.dart';
import '../../features/stats/stats_screen.dart';
import '../../features/today/today_screen.dart';
import '../../features/today/updates_screen.dart';
import '../../features/users/users_screen.dart';
import '../../features/food/food_order_screen.dart';
import '../../features/food/food_orders_screen.dart';
import '../../features/launch/opening_screen.dart';
import '../../features/market/complaint_screen.dart';
import '../../features/market/market_screen.dart';
import '../../features/prime/alerts_screen.dart';
import '../../features/prime/insights_screen.dart';
import '../../features/prime/look_screen.dart';
import '../../features/prime/prime_more.dart';
import '../../features/prime/prime_locked_screen.dart';
import '../../features/realty/client_screen.dart';
import '../../features/realty/clients_screen.dart';
import '../../features/realty/contract_screen.dart';
import '../../features/realty/office_screen.dart';
import '../../features/realty/project_screen.dart';
import '../../features/realty/units_screen.dart';
import '../../features/rides/ride_screen.dart';
import '../../features/rides/rides_screen.dart';
import '../../features/school/school_review_screen.dart';
import '../../features/school/school_screen.dart';
import '../../features/shipments/shipment_screen.dart';
import '../../features/shipments/shipments_screen.dart';
import '../../features/staff/compose_screen.dart';
import '../../features/staff/mail_screen.dart';
import '../../features/staff/mail_thread_screen.dart';
import '../../features/staff/mailbox_form_screen.dart';
import '../../features/staff/mailboxes_screen.dart';
import '../../features/staff/staff_clients.dart';
import '../../features/staff/staff_contracts_screen.dart';
import '../../features/staff/staff_home_screen.dart';
import '../../features/staff/staff_more_screen.dart';
import '../../features/staff/staff_shell.dart';
import '../../features/staff/staff_work.dart';
import '../../features/vip/vip_screen.dart';
import '../api/models.dart';
import '../session.dart';
import '../theme/icons.dart';
import '../widgets/adaptive.dart';
import '../widgets/l10n.dart';
import '../widgets/states.dart';
import 'paths.dart';

final rootNavigatorKey = GlobalKey<NavigatorState>();

/// 59 Where a push asked to go while the app was locked or signed out.
class PendingLocation extends Notifier<String?> {
  @override
  String? build() => null;

  void set(String? location) => state = location;
}

final pendingLocationProvider = NotifierProvider<PendingLocation, String?>(
  PendingLocation.new,
);

const _gates = {
  Paths.splash,
  Paths.signIn,
  Paths.lock,
  Paths.account,
  Paths.apps,
};

/// The redirect: the screen the session allows, or null to stay.
String? gateFor(Ref ref, String location) {
  final session = ref.read(sessionProvider);
  final path = Uri.parse(location).path;
  // 125 The opening plays to its end before anything else opens.
  if (path == Paths.splash &&
      ref.read(openingMotionProvider) &&
      !ref.read(openingDoneProvider)) {
    return null;
  }
  switch (session) {
    case SessionLoading():
      return path == Paths.splash ? null : Paths.splash;
    case SignedOut():
      return path == Paths.signIn ? null : Paths.signIn;
    case Locked():
      return path == Paths.lock ? null : Paths.lock;
    case Unreachable():
      return path == Paths.account ? null : Paths.account;
    case TeamSide():
      // 301 The team's own screens, and the settings both sides share.
      if (TeamPaths.isTeam(path) ||
          path == Paths.language ||
          path == Paths.appearance) {
        return null;
      }
      final pending = ref.read(pendingLocationProvider);
      if (pending != null && TeamPaths.isTeam(pending)) {
        ref.read(pendingLocationProvider.notifier).set(null);
        return pending;
      }
      return TeamPaths.home;
    case SignedIn(:final me):
      if (TeamPaths.isTeam(path)) return Paths.today;
      if (me.state.blocked || me.apps.isEmpty) {
        return path == Paths.account ? null : Paths.account;
      }
      // 315 The contract's week is over: it is signed before anything else.
      if (contractBlocks(ref)) {
        return const {
              Paths.contractFirst,
              Paths.contractSign,
              Paths.language,
              Paths.appearance,
            }.contains(path)
            ? null
            : Paths.contractFirst;
      }
      if (path == Paths.contractFirst) return Paths.today;
      final app = ref.read(currentAppProvider);
      if (app == null) return path == Paths.apps ? null : Paths.apps;
      if (path == Paths.apps) return null;
      if (_gates.contains(path)) {
        final pending = ref.read(pendingLocationProvider);
        if (pending != null) {
          ref.read(pendingLocationProvider.notifier).set(null);
          return pending;
        }
        return Paths.today;
      }
      return null;
  }
}

/// 315 The screen of an entry's address (an order, a conversation…), over the
/// tabs or beside its list; null when the address isn't one.
Widget? entryScreen(Uri uri) {
  int number(String id) => int.tryParse(id) ?? 0;
  final accept = uri.queryParameters['accept'] == '1';
  final key = ValueKey(uri.toString());
  return switch (uri.pathSegments) {
    // 272 A website order.
    ['orders', 'website', final id] => SiteOrderScreen(
      key: key,
      orderId: number(id),
    ),
    ['orders', final id] => OrderScreen(
      key: key,
      orderId: number(id),
      accept: accept,
    ),
    // 63 A student's question in a course.
    ['inbox', 'questions', final id] => QuestionScreen(
      key: key,
      questionId: number(id),
    ),
    ['inbox', final id] => InquiryScreen(key: key, inquiryId: number(id)),
    ['chat', final id] => ChatConversationScreen(key: key, conversationId: id),
    ['food-orders', final id] => FoodOrderScreen(
      key: key,
      orderId: id,
      accept: accept,
    ),
    ['shipments', final id] => ShipmentScreen(key: key, shipmentId: id),
    ['rides', final id] => RideScreen(key: key, rideId: id),
    ['market', 'orders', final id] => MarketOrderScreen(key: key, orderId: id),
    ['market', 'complaints', final id] => ComplaintScreen(
      key: key,
      complaintId: id,
    ),
    // 301 Yallapp's own team.
    ['yallapp', 'mail', 'thread', final id] => MailThreadScreen(
      key: key,
      threadId: id,
    ),
    ['yallapp', 'clients', final id] => StaffClientScreen(
      key: key,
      clientId: id,
    ),
    _ => null,
  };
}

/// A tab's list, with the entry chosen beside it on a wide screen.
Widget _panes(Widget list, IconData icon) => DetailPanes(
  list: list,
  detailOf: (location) => entryScreen(Uri.parse(location)),
  empty: Builder(
    builder: (context) =>
        EmptyState(icon: icon, title: context.l10n.chooseFromList),
  ),
);

final routerProvider = Provider<GoRouter>((ref) {
  final refresh = ValueNotifier(0);
  ref.listen(sessionProvider, (_, _) => refresh.value++);
  // Only when the contract starts or stops waiting: every read of it would
  // take away the page a push just opened.
  var waits = contractBlocks(ref);
  ref.listen(contractProvider, (_, _) {
    final now = contractBlocks(ref);
    if (now != waits) refresh.value++;
    waits = now;
  });
  ref.listen(openingDoneProvider, (_, _) => refresh.value++);
  ref.listen(currentAppProvider, (previous, next) {
    if (previous?.id != next?.id) refresh.value++;
  });
  ref.onDispose(refresh.dispose);

  // 315 On a tablet, no wider than is comfortable; [wide]: a screen that uses
  // all of it.
  GoRoute full(
    String path,
    Widget Function(GoRouterState s) build, {
    bool wide = false,
  }) => GoRoute(
    path: path,
    parentNavigatorKey: rootNavigatorKey,
    builder: (context, state) =>
        wide ? build(state) : WidePage(child: build(state)),
  );

  final router = GoRouter(
    navigatorKey: rootNavigatorKey,
    initialLocation: Paths.splash,
    refreshListenable: refresh,
    redirect: (context, state) => gateFor(ref, state.uri.toString()),
    routes: [
      GoRoute(path: Paths.splash, builder: (_, _) => const OpeningScreen()),
      GoRoute(path: Paths.signIn, builder: (_, _) => const SignInScreen()),
      GoRoute(path: Paths.lock, builder: (_, _) => const LockScreen()),
      GoRoute(
        path: Paths.account,
        builder: (_, _) => const AccountStateScreen(),
      ),
      GoRoute(path: Paths.apps, builder: (_, _) => const AppsScreen()),
      ShellRoute(
        builder: (context, state, child) =>
            HomeShell(location: state.uri.path, child: child),
        routes: [
          GoRoute(
            path: Paths.today,
            builder: (_, _) => const WidePage(child: TodayScreen()),
          ),
          GoRoute(
            path: Paths.orders,
            builder: (_, s) => _panes(
              OrdersScreen(initialStatus: s.uri.queryParameters['status']),
              AppIcons.orders,
            ),
            routes: [
              // 272 A website order, before an order's ID.
              GoRoute(
                path: 'website/:id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => WidePage(child: entryScreen(s.uri)!),
              ),
              GoRoute(
                path: ':id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => WidePage(child: entryScreen(s.uri)!),
              ),
            ],
          ),
          GoRoute(
            path: Paths.appointments,
            builder: (_, _) => const WidePage(child: AppointmentsScreen()),
            routes: [
              // 61 Change time.
              GoRoute(
                path: ':id/move',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => WidePage(
                  child: RescheduleScreen(
                    appointmentId: int.tryParse(s.pathParameters['id']!) ?? 0,
                    appointment: s.extra is Appointment
                        ? s.extra! as Appointment
                        : null,
                  ),
                ),
              ),
            ],
          ),
          GoRoute(
            path: Paths.events,
            builder: (_, _) => const WidePage(child: EventsScreen()),
          ),
          GoRoute(
            path: Paths.donations,
            builder: (_, _) => const WidePage(child: DonationsScreen()),
          ),
          GoRoute(
            path: Paths.catalog,
            builder: (_, _) => const WidePage(child: CatalogScreen()),
          ),
          GoRoute(
            path: Paths.inbox,
            builder: (_, s) => _panes(
              InboxScreen(initialTab: s.uri.queryParameters['tab']),
              AppIcons.inbox,
            ),
            routes: [
              // 63 A student's question in a course.
              GoRoute(
                path: 'questions/:id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => WidePage(child: entryScreen(s.uri)!),
              ),
              GoRoute(
                path: ':id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => WidePage(child: entryScreen(s.uri)!),
              ),
            ],
          ),
          // 77 The app's chat.
          GoRoute(
            path: Paths.chat,
            builder: (_, _) => _panes(const ChatScreen(), AppIcons.chat),
            routes: [
              GoRoute(
                path: 'reports',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, _) => const WidePage(child: ChatReportsScreen()),
              ),
              GoRoute(
                path: ':id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => WidePage(child: entryScreen(s.uri)!),
              ),
            ],
          ),
          // 125 Studio apps' tabs.
          GoRoute(
            path: Paths.foodOrders,
            builder: (_, s) => _panes(
              FoodOrdersScreen(initialFilter: s.uri.queryParameters['filter']),
              AppIcons.orders,
            ),
            routes: [
              GoRoute(
                path: ':id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => WidePage(child: entryScreen(s.uri)!),
              ),
            ],
          ),
          GoRoute(
            path: Paths.shipments,
            builder: (_, s) => _panes(
              ShipmentsScreen(initialFilter: s.uri.queryParameters['filter']),
              AppIcons.shipments,
            ),
            routes: [
              GoRoute(
                path: ':id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => WidePage(child: entryScreen(s.uri)!),
              ),
            ],
          ),
          GoRoute(
            path: Paths.rides,
            builder: (_, s) => _panes(
              RidesScreen(initialFilter: s.uri.queryParameters['filter']),
              AppIcons.rides,
            ),
            routes: [
              GoRoute(
                path: ':id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => WidePage(child: entryScreen(s.uri)!),
              ),
            ],
          ),
          GoRoute(
            path: Paths.realty,
            builder: (_, _) => const RealtyClientsScreen(),
            routes: [
              GoRoute(
                path: ':id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) =>
                    RealtyClientScreen(clientId: s.pathParameters['id']!),
              ),
            ],
          ),
          GoRoute(
            path: Paths.realtyOffice,
            builder: (_, s) =>
                RealtyOfficeScreen(initialTab: s.uri.queryParameters['tab']),
            routes: [
              GoRoute(
                path: 'contracts/:id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) =>
                    RealtyContractScreen(contractId: s.pathParameters['id']!),
              ),
              GoRoute(
                path: 'projects/:id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) =>
                    RealtyProjectScreen(projectId: s.pathParameters['id']!),
              ),
              GoRoute(
                path: 'units/:id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => RealtyUnitsScreen(
                  project: s.pathParameters['id']!,
                  name: s.uri.queryParameters['name'] ?? '',
                ),
              ),
            ],
          ),
          GoRoute(
            path: Paths.market,
            builder: (_, s) => _panes(
              MarketScreen(initialTab: s.uri.queryParameters['tab']),
              AppIcons.store,
            ),
            routes: [
              GoRoute(
                path: 'orders/:id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => WidePage(child: entryScreen(s.uri)!),
              ),
              GoRoute(
                path: 'complaints/:id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => WidePage(child: entryScreen(s.uri)!),
              ),
            ],
          ),
          GoRoute(
            path: Paths.school,
            builder: (_, _) => const WidePage(child: SchoolScreen()),
          ),
          GoRoute(
            path: Paths.notifyTab,
            builder: (_, _) => const WidePage(child: NotifyScreen()),
          ),
          GoRoute(
            path: Paths.stats,
            builder: (_, _) => const WidePage(child: StatsScreen()),
          ),
          // 315 Everything the app holds.
          GoRoute(
            path: Paths.manage,
            builder: (_, _) => const ContentHomeScreen(settings: false),
          ),
          GoRoute(
            path: Paths.more,
            builder: (_, _) => const WidePage(child: MoreScreen()),
          ),
        ],
      ),
      // 301 Yallapp's own team.
      ShellRoute(
        builder: (context, state, child) =>
            StaffShell(location: state.uri.path, child: child),
        routes: [
          GoRoute(
            path: TeamPaths.home,
            builder: (_, _) => const WidePage(child: StaffHomeScreen()),
          ),
          GoRoute(
            path: TeamPaths.mail,
            builder: (_, _) => _panes(const MailScreen(), AppIcons.email),
          ),
          GoRoute(
            path: TeamPaths.clients,
            builder: (_, s) => _panes(
              StaffClientsScreen(
                key: ValueKey(s.uri.queryParameters['group']),
                initialGroup: s.uri.queryParameters['group'],
              ),
              AppIcons.users,
            ),
          ),
          GoRoute(
            path: TeamPaths.work,
            builder: (_, _) => const WidePage(child: StaffWorkScreen()),
          ),
          GoRoute(
            path: TeamPaths.more,
            builder: (_, _) => const WidePage(child: StaffMoreScreen()),
          ),
        ],
      ),
      full('${TeamPaths.mail}/thread/:id', (s) => entryScreen(s.uri)!),
      full(
        TeamPaths.compose,
        (s) => ComposeScreen(
          start: s.extra is ComposeStart
              ? s.extra! as ComposeStart
              : const ComposeStart(),
        ),
      ),
      full(TeamPaths.drafts, (_) => const DraftsScreen()),
      full(TeamPaths.mailboxes, (_) => const MailboxesScreen()),
      full(
        '${TeamPaths.mailboxes}/new',
        (s) => MailboxFormScreen(
          personal: s.uri.queryParameters['personal'] == '1',
        ),
      ),
      full(
        '${TeamPaths.mailboxes}/:id',
        (s) => MailboxFormScreen(mailboxId: s.pathParameters['id']),
      ),
      full(TeamPaths.templates, (_) => const TemplatesScreen()),
      full(TeamPaths.notifications, (_) => const StaffNotificationsScreen()),
      full(TeamPaths.devices, (_) => const StaffDevicesScreen()),
      full('${TeamPaths.clients}/:id', (s) => entryScreen(s.uri)!),
      full(TeamPaths.payments, (_) => const StaffPaymentsScreen()),
      full(
        '/yallapp/builds',
        (s) =>
            StaffBuildsScreen(initialStatus: s.uri.queryParameters['status']),
      ),
      full(TeamPaths.publishing, (_) => const StaffPublishingScreen()),
      full(
        '${TeamPaths.publishing}/:id',
        (s) => StaffPublishingAppScreen(appId: s.pathParameters['id']!),
      ),
      full(TeamPaths.alerts, (_) => const StaffAlertsScreen()),
      full(TeamPaths.calls, (_) => const StaffCallsScreen()),
      full(TeamPaths.reviews, (_) => const StaffReviewsScreen()),
      full(Paths.updates, (_) => const UpdatesScreen()),
      full(Paths.kitchen, (_) => const KitchenScreen(), wide: true),
      // 210 Custom-order requests.
      full(
        Paths.requests,
        (s) => RequestsScreen(initialStatus: s.uri.queryParameters['status']),
      ),
      full(
        '${Paths.requests}/:id',
        (s) => RequestScreen(requestId: s.pathParameters['id']!),
      ),
      // 289 A store's boutiques ("new" before a boutique's ID).
      full(Paths.boutiques, (_) => const BoutiquesScreen()),
      full(Paths.newBoutique, (_) => const BoutiqueFormScreen()),
      full(
        '${Paths.boutiques}/:id',
        (s) => BoutiqueScreen(
          boutiqueId: int.tryParse(s.pathParameters['id']!) ?? 0,
        ),
      ),
      full(
        '${Paths.boutiques}/:id/edit',
        (s) => BoutiqueFormScreen(
          boutiqueId: int.tryParse(s.pathParameters['id']!) ?? 0,
        ),
      ),
      full(
        '/scan',
        (s) => ScannerScreen(
          eventId: int.tryParse(s.uri.queryParameters['event'] ?? ''),
        ),
      ),
      full(
        '/lesson',
        (s) => AddLessonScreen(
          courseId: int.tryParse(s.uri.queryParameters['course'] ?? '') ?? 0,
          topicId: int.tryParse(s.uri.queryParameters['topic'] ?? '') ?? 0,
        ),
      ),
      // 63 A gym's door and its members.
      full(Paths.memberScan, (_) => const MemberScannerScreen()),
      full(Paths.members, (_) => const MembersScreen()),
      full(Paths.media, (_) => const MediaScreen()),
      full(Paths.users, (_) => const UsersScreen()),
      full(Paths.notify, (_) => const NotifyScreen()),
      full(Paths.preview, (_) => const PreviewScreen()),
      full(Paths.builds, (_) => const BuildsScreen()),
      full(Paths.plan, (_) => const PlanScreen()),
      full(Paths.language, (_) => const LanguageScreen()),
      full(Paths.appearance, (_) => const AppearanceScreen()),
      full(Paths.notifications, (_) => const PushSettingsScreen()),
      full(Paths.ringtones, (_) => const RingtonesScreen()),
      // 214 The end-of-day summary.
      full(
        '/day-summary',
        (s) => DaySummaryScreen(date: s.uri.queryParameters['date']),
      ),
      full(Paths.devices, (_) => const DevicesScreen()),
      full(Paths.team, (_) => const TeamScreen()),
      // 125 Studio apps' screens, Prime and VIP.
      full(Paths.restaurants, (_) => const RestaurantsScreen()),
      full(Paths.couriers, (_) => const CouriersScreen()),
      full(Paths.drivers, (_) => const DriversScreen()),
      full(
        '/school-review',
        (s) => SchoolReviewScreen(
          kind: s.uri.queryParameters['kind'],
          itemId: s.uri.queryParameters['id'],
        ),
      ),
      full(Paths.prime, (_) => const PrimeLockedScreen()),
      full(Paths.insights, (_) => const InsightsScreen()),
      full(Paths.smartAlerts, (_) => const AlertsScreen()),
      full(Paths.look, (_) => const LookScreen()),
      full(Paths.primeCustomers, (_) => const PrimeCustomersScreen()),
      full(Paths.primeProducts, (_) => const PrimeProductsScreen()),
      full(Paths.primeReviews, (_) => const PrimeReviewsScreen()),
      full(Paths.quickActions, (_) => const QuickActionsScreen()),
      full(Paths.vip, (_) => const VipScreen()),
      // 315 The contract with Yallapp.
      full(Paths.contract, (_) => const ContractScreen()),
      full(Paths.contractSign, (_) => const ContractSignScreen()),
      full(Paths.contractFirst, (_) => const ContractScreen(blocking: true)),
      full(TeamPaths.contracts, (_) => const StaffContractsScreen()),
      // 315 Everything the app holds; 326 and the whole admin, for the team.
      GoRoute(
        path: TeamPaths.admin,
        parentNavigatorKey: rootNavigatorKey,
        builder: (context, _) =>
            WidePage(child: ContentHomeScreen(title: context.l10n.adminPages)),
      ),
      GoRoute(
        path: Paths.allSettings,
        parentNavigatorKey: rootNavigatorKey,
        builder: (context, _) => WidePage(
          child: ContentHomeScreen(
            title: context.l10n.allSettings,
            settings: true,
          ),
        ),
      ),
      GoRoute(
        path: '/yallapp/as/:app',
        parentNavigatorKey: rootNavigatorKey,
        builder: (_, s) => WidePage(
          child: ContentScope(
            app: s.pathParameters['app'],
            child: const ContentHomeScreen(),
          ),
        ),
      ),
      for (final root in const [
        '/content',
        '/yallapp/content',
        '/yallapp/as/:app/content',
      ]) ...[
        full(
          '$root/:kind',
          (s) => _scoped(
            s,
            ContentListScreen(
              key: ValueKey(s.uri.toString()),
              kind: s.pathParameters['kind']!,
              parent: s.uri.queryParameters['parent'],
              filter: s.uri.queryParameters['filter'],
              picks: _picks(s.uri),
            ),
          ),
          wide: true,
        ),
        full(
          '$root/:kind/form',
          (s) => _scoped(
            s,
            ContentFormScreen(
              kind: s.pathParameters['kind']!,
              item: s.uri.queryParameters['item'],
              parent: s.uri.queryParameters['parent'],
            ),
          ),
          wide: true,
        ),
        full(
          '$root/:kind/settings',
          (s) => _scoped(
            s,
            ContentFormScreen(
              key: ValueKey(s.uri.toString()),
              kind: s.pathParameters['kind']!,
              parent: s.uri.queryParameters['parent'],
              picks: _picks(s.uri),
              single: true,
            ),
          ),
        ),
        full(
          '$root/:kind/items/:id',
          (s) => _scoped(
            s,
            ContentItemScreen(
              key: ValueKey(s.uri.toString()),
              kind: s.pathParameters['kind']!,
              id: s.pathParameters['id']!,
              parent: s.uri.queryParameters['parent'],
              picks: _picks(s.uri),
            ),
          ),
          wide: true,
        ),
      ],
    ],
  );
  ref.onDispose(router.dispose);
  return router;
});

/// 326 What was chosen on the page before (a period), from its address.
Map<String, String> _picks(Uri uri) => {
  for (final e in uri.queryParameters.entries)
    if (e.key.startsWith('pick.')) e.key.substring(5): e.value,
};

/// 326 On a client's app when the address has one.
Widget _scoped(GoRouterState s, Widget child) =>
    ContentScope(app: s.pathParameters['app'], child: child);
