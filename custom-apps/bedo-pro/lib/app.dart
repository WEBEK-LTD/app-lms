import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import 'core/look_controller.dart';
import 'core/motion.dart';
import 'core/state.dart';
import 'core/theme/tokens.dart';
import 'core/theme/type.dart';
import 'widgets/backdrop.dart';
import 'widgets/demo_overlay.dart';
import 'features/account/account_pages.dart';
import 'features/account/account_screen.dart';
import 'features/account/notifications_screen.dart';
import 'features/account/settings_screen.dart';
import 'features/courses/course_screen.dart';
import 'features/courses/courses_screen.dart';
import 'features/courses/lesson_screen.dart';
import 'features/courses/search_screen.dart';
import 'features/exams/exams_screen.dart';
import 'features/exams/web_page_screen.dart';
import 'features/home/home_screen.dart';
import 'features/launch/launch_screen.dart';
import 'features/learning/learning_screen.dart';
import 'features/shell/shell.dart';
import 'features/welcome/flows.dart';
import 'features/welcome/sign_in_screen.dart';
import 'features/welcome/welcome_screen.dart';

final rootNavigatorKey = GlobalKey<NavigatorState>();

/// Every page stands on its ground (the paper, or navy for the launch).
Widget _on(Widget child, [Ground ground = Ground.paper]) => Backdrop(ground: ground, child: child);

FlowStep _step(GoRouterState s) => FlowStep.values.firstWhere((x) => x.name == s.uri.queryParameters['step'], orElse: () => FlowStep.email);

final routerProvider = Provider<GoRouter>((ref) {
  final cfg = ref.read(configProvider);
  GoRoute rise(String path, Widget Function(GoRouterState s) page) => GoRoute(path: path, pageBuilder: (c, s) => risePage(s, _on(page(s))));
  GoRoute tab(String path, Widget Function(GoRouterState s) page) => GoRoute(path: path, pageBuilder: (c, s) => fadePage(s, _on(page(s))));
  return GoRouter(
    navigatorKey: rootNavigatorKey,
    initialLocation: cfg.start ?? '/launch',
    routes: [
      GoRoute(
        path: '/launch',
        pageBuilder: (c, s) => fadePage(s, _on(LaunchScreen(hold: s.uri.queryParameters['hold'] == '1'), Ground.navy)),
      ),
      tab('/welcome', (s) => const WelcomeScreen()),
      tab('/expired', (s) => const ExpiredScreen()),
      rise('/sign-in', (s) => const SignInScreen()),
      rise('/create', (s) => CodeFlowScreen(kind: FlowKind.create, start: _step(s))),
      rise('/forgot', (s) => CodeFlowScreen(kind: FlowKind.reset, start: _step(s))),
      StatefulShellRoute.indexedStack(
        builder: (context, state, shell) => Shell(shell: shell),
        branches: [
          StatefulShellBranch(routes: [tab('/home', (s) => const HomeScreen())]),
          StatefulShellBranch(routes: [tab('/courses', (s) => CoursesScreen(part: s.uri.queryParameters['part']))]),
          StatefulShellBranch(routes: [tab('/learning', (s) => const LearningScreen())]),
          StatefulShellBranch(routes: [tab('/exams', (s) => const ExamsScreen())]),
          StatefulShellBranch(routes: [tab('/account', (s) => const AccountScreen())]),
        ],
      ),
      rise('/search', (s) => SearchScreen(initial: s.uri.queryParameters['q'] ?? '')),
      rise('/course/:id', (s) => CourseScreen(id: int.tryParse(s.pathParameters['id'] ?? '') ?? 0)),
      rise('/lesson/:id', (s) => LessonScreen(id: int.tryParse(s.pathParameters['id'] ?? '') ?? 0)),
      rise('/page/:which', (s) => WebPageScreen(which: ExamPage.values.firstWhere((p) => p.name == s.pathParameters['which'], orElse: () => ExamPage.mock))),
      rise('/settings', (s) => const SettingsScreen()),
      rise('/notifications', (s) => const NotificationsScreen()),
      rise('/certificates', (s) => const CertificatesScreen()),
      rise('/profile', (s) => const EditProfileScreen()),
      rise('/password', (s) => const ChangePasswordScreen()),
      rise('/devices', (s) => const DevicesScreen()),
      rise('/privacy', (s) => const PrivacyScreen()),
      rise('/help', (s) => const HelpScreen()),
    ],
  );
});

class BedoApp extends ConsumerWidget {
  const BedoApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final settings = ref.watch(settingsProvider);
    // The look set in Studio: a change redraws every screen in it.
    final look = ref.watch(lookProvider);
    // A session that stopped working: say why, and ask to sign in again.
    ref.listen(sessionProvider.select((x) => x.expired), (_, expired) {
      if (expired) ref.read(routerProvider).go('/expired');
    });
    final arabic = settings.locale.languageCode == 'ar';
    return MaterialApp.router(
      title: 'Bedo Pro',
      debugShowCheckedModeBanner: false,
      routerConfig: ref.watch(routerProvider),
      locale: settings.locale,
      supportedLocales: const [Locale('en'), Locale('ar')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      themeMode: settings.themeMode,
      theme: buildTheme(Palette.light, arabic: arabic),
      // (Palette follows the look: LookController applies it before this rebuild.)
      darkTheme: buildTheme(Palette.dark, arabic: arabic),
      builder: (context, child) {
        // Large text grows, but not past what the layouts hold.
        final mq = MediaQuery.of(context);
        return MediaQuery(
          data: mq.copyWith(textScaler: mq.textScaler.clamp(maxScaleFactor: 1.35)),
          child: DemoOverlay(child: KeyedSubtree(key: ObjectKey(look), child: child!)),
        );
      },
    );
  }
}
