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
import '../../features/staff/staff_home_screen.dart';
import '../../features/staff/staff_more_screen.dart';
import '../../features/staff/staff_shell.dart';
import '../../features/staff/staff_work.dart';
import '../../features/web/site_page_screen.dart';
import '../../features/web/site_pages_screen.dart';
import '../../features/vip/vip_screen.dart';
import '../api/models.dart';
import '../session.dart';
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

final routerProvider = Provider<GoRouter>((ref) {
  final refresh = ValueNotifier(0);
  ref.listen(sessionProvider, (_, _) => refresh.value++);
  ref.listen(openingDoneProvider, (_, _) => refresh.value++);
  ref.listen(currentAppProvider, (previous, next) {
    if (previous?.id != next?.id) refresh.value++;
  });
  ref.onDispose(refresh.dispose);

  GoRoute full(String path, Widget Function(GoRouterState s) build) => GoRoute(
    path: path,
    parentNavigatorKey: rootNavigatorKey,
    builder: (context, state) => build(state),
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
          GoRoute(path: Paths.today, builder: (_, _) => const TodayScreen()),
          GoRoute(
            path: Paths.orders,
            builder: (_, s) =>
                OrdersScreen(initialStatus: s.uri.queryParameters['status']),
            routes: [
              // 272 A website order, before an order's ID.
              GoRoute(
                path: 'website/:id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => SiteOrderScreen(
                  orderId: int.tryParse(s.pathParameters['id']!) ?? 0,
                ),
              ),
              GoRoute(
                path: ':id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => OrderScreen(
                  orderId: int.tryParse(s.pathParameters['id']!) ?? 0,
                  accept: s.uri.queryParameters['accept'] == '1',
                ),
              ),
            ],
          ),
          GoRoute(
            path: Paths.appointments,
            builder: (_, _) => const AppointmentsScreen(),
            routes: [
              // 61 Change time.
              GoRoute(
                path: ':id/move',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => RescheduleScreen(
                  appointmentId: int.tryParse(s.pathParameters['id']!) ?? 0,
                  appointment: s.extra is Appointment
                      ? s.extra! as Appointment
                      : null,
                ),
              ),
            ],
          ),
          GoRoute(path: Paths.events, builder: (_, _) => const EventsScreen()),
          GoRoute(
            path: Paths.donations,
            builder: (_, _) => const DonationsScreen(),
          ),
          GoRoute(
            path: Paths.catalog,
            builder: (_, _) => const CatalogScreen(),
          ),
          GoRoute(
            path: Paths.inbox,
            builder: (_, s) =>
                InboxScreen(initialTab: s.uri.queryParameters['tab']),
            routes: [
              // 63 A student's question in a course.
              GoRoute(
                path: 'questions/:id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => QuestionScreen(
                  questionId: int.tryParse(s.pathParameters['id']!) ?? 0,
                ),
              ),
              GoRoute(
                path: ':id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => InquiryScreen(
                  inquiryId: int.tryParse(s.pathParameters['id']!) ?? 0,
                ),
              ),
            ],
          ),
          // 77 The app's chat.
          GoRoute(
            path: Paths.chat,
            builder: (_, _) => const ChatScreen(),
            routes: [
              GoRoute(
                path: 'reports',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, _) => const ChatReportsScreen(),
              ),
              GoRoute(
                path: ':id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => ChatConversationScreen(
                  key: ValueKey(s.pathParameters['id']),
                  conversationId: s.pathParameters['id']!,
                ),
              ),
            ],
          ),
          // 125 Studio apps' tabs.
          GoRoute(
            path: Paths.foodOrders,
            builder: (_, s) => FoodOrdersScreen(
              initialFilter: s.uri.queryParameters['filter'],
            ),
            routes: [
              GoRoute(
                path: ':id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => FoodOrderScreen(
                  orderId: s.pathParameters['id']!,
                  accept: s.uri.queryParameters['accept'] == '1',
                ),
              ),
            ],
          ),
          GoRoute(
            path: Paths.shipments,
            builder: (_, s) =>
                ShipmentsScreen(initialFilter: s.uri.queryParameters['filter']),
            routes: [
              GoRoute(
                path: ':id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) =>
                    ShipmentScreen(shipmentId: s.pathParameters['id']!),
              ),
            ],
          ),
          GoRoute(
            path: Paths.rides,
            builder: (_, s) =>
                RidesScreen(initialFilter: s.uri.queryParameters['filter']),
            routes: [
              GoRoute(
                path: ':id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) => RideScreen(rideId: s.pathParameters['id']!),
              ),
            ],
          ),
          GoRoute(
            path: Paths.market,
            builder: (_, s) =>
                MarketScreen(initialTab: s.uri.queryParameters['tab']),
            routes: [
              GoRoute(
                path: 'orders/:id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) =>
                    MarketOrderScreen(orderId: s.pathParameters['id']!),
              ),
              GoRoute(
                path: 'complaints/:id',
                parentNavigatorKey: rootNavigatorKey,
                builder: (_, s) =>
                    ComplaintScreen(complaintId: s.pathParameters['id']!),
              ),
            ],
          ),
          GoRoute(path: Paths.school, builder: (_, _) => const SchoolScreen()),
          GoRoute(
            path: Paths.notifyTab,
            builder: (_, _) => const NotifyScreen(),
          ),
          GoRoute(path: Paths.stats, builder: (_, _) => const StatsScreen()),
          // 315 Everything the app holds.
          GoRoute(
            path: Paths.manage,
            builder: (_, _) => const ContentHomeScreen(),
          ),
          GoRoute(path: Paths.more, builder: (_, _) => const MoreScreen()),
        ],
      ),
      // 301 Yallapp's own team.
      ShellRoute(
        builder: (context, state, child) =>
            StaffShell(location: state.uri.path, child: child),
        routes: [
          GoRoute(
            path: TeamPaths.home,
            builder: (_, _) => const StaffHomeScreen(),
          ),
          GoRoute(path: TeamPaths.mail, builder: (_, _) => const MailScreen()),
          GoRoute(
            path: TeamPaths.clients,
            builder: (_, s) => StaffClientsScreen(
              key: ValueKey(s.uri.queryParameters['group']),
              initialGroup: s.uri.queryParameters['group'],
            ),
          ),
          GoRoute(
            path: TeamPaths.work,
            builder: (_, _) => const StaffWorkScreen(),
          ),
          GoRoute(
            path: TeamPaths.more,
            builder: (_, _) => const StaffMoreScreen(),
          ),
        ],
      ),
      full(
        '${TeamPaths.mail}/thread/:id',
        (s) => MailThreadScreen(
          key: ValueKey(s.pathParameters['id']),
          threadId: s.pathParameters['id']!,
        ),
      ),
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
      full(
        '${TeamPaths.clients}/:id',
        (s) => StaffClientScreen(clientId: s.pathParameters['id']!),
      ),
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
      full(Paths.kitchen, (_) => const KitchenScreen()),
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
      // 315 The website's own pages, inside the app.
      full(Paths.allSettings, (_) => const SitePagesScreen()),
      full(
        '/site-page',
        (s) => SitePageScreen(
          path: s.uri.queryParameters['path'] ?? '',
          title: s.uri.queryParameters['title'],
        ),
      ),
      full(TeamPaths.pages, (_) => const SitePagesScreen(team: true)),
      full(
        '/yallapp/page',
        (s) => SitePageScreen(
          path: s.uri.queryParameters['path'] ?? '',
          title: s.uri.queryParameters['title'],
          team: true,
        ),
      ),
      // 315 Everything the app holds.
      full(
        '/content/:kind',
        (s) => ContentListScreen(
          key: ValueKey(s.uri.toString()),
          kind: s.pathParameters['kind']!,
          parent: s.uri.queryParameters['parent'],
        ),
      ),
      full(
        '/content/:kind/form',
        (s) => ContentFormScreen(
          kind: s.pathParameters['kind']!,
          item: s.uri.queryParameters['item'],
          parent: s.uri.queryParameters['parent'],
        ),
      ),
      full(
        '/content/:kind/settings',
        (s) => ContentFormScreen(kind: s.pathParameters['kind']!, single: true),
      ),
      full(
        '/content/:kind/items/:id',
        (s) => ContentItemScreen(
          key: ValueKey(s.uri.toString()),
          kind: s.pathParameters['kind']!,
          id: s.pathParameters['id']!,
          parent: s.uri.queryParameters['parent'],
        ),
      ),
    ],
  );
  ref.onDispose(router.dispose);
  return router;
});
