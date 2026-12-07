import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import 'core/motion.dart';
import 'core/state.dart';
import 'core/theme/tokens.dart';
import 'core/theme/type.dart';
import 'features/account/account_screen.dart';
import 'features/account/notifications_screen.dart';
import 'features/account/settings_screen.dart';
import 'features/courses/course_screen.dart';
import 'features/courses/courses_screen.dart';
import 'features/courses/lesson_screen.dart';
import 'features/exams/exams_screen.dart';
import 'features/exams/web_page_screen.dart';
import 'features/home/home_screen.dart';
import 'features/launch/launch_screen.dart';
import 'features/learning/learning_screen.dart';
import 'features/shell/shell.dart';
import 'features/welcome/sign_in_screen.dart';
import 'features/welcome/welcome_screen.dart';

final routerProvider = Provider<GoRouter>((ref) {
  final cfg = ref.read(configProvider);
  return GoRouter(
    initialLocation: cfg.start ?? '/launch',
    routes: [
      GoRoute(
        path: '/launch',
        pageBuilder: (c, s) => fadePage(s, LaunchScreen(hold: s.uri.queryParameters['hold'] == '1')),
      ),
      GoRoute(path: '/welcome', pageBuilder: (c, s) => fadePage(s, const WelcomeScreen())),
      GoRoute(path: '/sign-in', pageBuilder: (c, s) => risePage(s, const SignInScreen())),
      StatefulShellRoute.indexedStack(
        builder: (context, state, shell) => Shell(shell: shell),
        branches: [
          StatefulShellBranch(
            routes: [GoRoute(path: '/home', pageBuilder: (c, s) => fadePage(s, const HomeScreen()))],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/courses',
                pageBuilder: (c, s) => fadePage(s, CoursesScreen(part: s.uri.queryParameters['part'])),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [GoRoute(path: '/learning', pageBuilder: (c, s) => fadePage(s, const LearningScreen()))],
          ),
          StatefulShellBranch(
            routes: [GoRoute(path: '/exams', pageBuilder: (c, s) => fadePage(s, const ExamsScreen()))],
          ),
          StatefulShellBranch(
            routes: [GoRoute(path: '/account', pageBuilder: (c, s) => fadePage(s, const AccountScreen()))],
          ),
        ],
      ),
      GoRoute(
        path: '/course/:id',
        pageBuilder: (c, s) => risePage(s, CourseScreen(id: int.tryParse(s.pathParameters['id'] ?? '') ?? 0)),
      ),
      GoRoute(
        path: '/lesson/:id',
        pageBuilder: (c, s) => risePage(s, LessonScreen(id: int.tryParse(s.pathParameters['id'] ?? '') ?? 0)),
      ),
      GoRoute(
        path: '/page/:which',
        pageBuilder: (c, s) =>
            risePage(s, WebPageScreen(which: ExamPage.values.firstWhere((p) => p.name == s.pathParameters['which'], orElse: () => ExamPage.mock))),
      ),
      GoRoute(path: '/settings', pageBuilder: (c, s) => risePage(s, const SettingsScreen())),
      GoRoute(path: '/notifications', pageBuilder: (c, s) => risePage(s, const NotificationsScreen())),
    ],
  );
});

class BedoApp extends ConsumerWidget {
  const BedoApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final settings = ref.watch(settingsProvider);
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
      darkTheme: buildTheme(Palette.dark, arabic: arabic),
      builder: (context, child) {
        // Large text grows, but not past what the layouts hold.
        final mq = MediaQuery.of(context);
        return MediaQuery(
          data: mq.copyWith(textScaler: mq.textScaler.clamp(maxScaleFactor: 1.35)),
          child: child!,
        );
      },
    );
  }
}
