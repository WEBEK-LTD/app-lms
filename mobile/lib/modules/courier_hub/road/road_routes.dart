import 'package:go_router/go_router.dart';

import '../../../core/routing/app_module.dart';
import '../../../core/routing/paths.dart';
import '../../delivery/delivery_routes.dart';
import '../../shared/shared_routes.dart';
import 'road_account_screen.dart';
import 'road_days_screen.dart';
import 'road_job_screen.dart';
import 'road_jobs_screen.dart';
import 'road_now_screen.dart';
import 'road_shell.dart';

/// 302 A company inside Yallapp Courier: its own tabs and a job's page. A
/// client's courier app keeps [deliveryModule]'s.
final yallappCourierModule = AppModule(
  tabPaths: {for (final tab in roadTabs) tab.path!},
  screens: () => [
    TabScreen(
      RoadPaths.now,
      (_) => const RoadCouriersOnly(child: RoadNowScreen()),
    ),
    TabScreen(
      RoadPaths.jobs,
      (_) => const RoadCouriersOnly(child: RoadJobsScreen()),
    ),
    TabScreen(
      RoadPaths.days,
      (_) => const RoadCouriersOnly(child: RoadDaysScreen()),
    ),
    TabScreen(
      Paths.account,
      (_) => const RoadAccountScreen(),
      routes: accountSubRoutes(),
    ),
  ],
  defaultTabs: (_) => roadTabs,
  screenLocation: deliveryModule.screenLocation,
  routes: () => [
    GoRoute(
      path: '/courier-job/:id',
      pageBuilder: (context, state) {
        final id = int.tryParse(state.pathParameters['id'] ?? '');
        return appPage(
          state,
          id == null || id < 1
              ? const NotFoundScreen()
              : RoadJobScreen(jobId: id),
        );
      },
    ),
  ],
);
