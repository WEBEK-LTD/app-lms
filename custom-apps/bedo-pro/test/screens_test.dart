import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_symbols_icons/symbols.dart';
import 'package:material_ui/material_ui.dart';

import 'package:bedo_pro/app.dart';
import 'package:bedo_pro/core/state.dart';
import 'package:bedo_pro/features/exams/exams_screen.dart';
import 'package:bedo_pro/features/exams/web_page_screen.dart';

/// Every main screen in demo mode, in English and Arabic, by day and by
/// night, on a small phone and a large one, at the largest text the app
/// allows: it must draw without an error or an overflow.
Future<void> openAt(
  WidgetTester tester,
  String at, {
  String lang = 'en',
  ThemeMode theme = ThemeMode.light,
  bool signedIn = true,
  Size size = const Size(390, 844),
  double text = 1,
}) async {
  tester.view.physicalSize = size * 2;
  tester.view.devicePixelRatio = 2;
  tester.platformDispatcher.textScaleFactorTestValue = text;
  addTearDown(tester.view.reset);
  addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
  await tester.pumpWidget(
    ProviderScope(
      retry: noRetry,
      overrides: [
        configProvider.overrideWithValue(
          AppConfig(demo: true, siteUrl: 'https://australiandentalacademy.com', demoSignedIn: signedIn, locale: Locale(lang), themeMode: theme, start: at),
        ),
      ],
      child: const BedoApp(),
    ),
  );
  // The demo answers after 450 ms; the screens' entrances take under a second.
  for (var i = 0; i < 6; i++) {
    await tester.pump(const Duration(milliseconds: 400));
  }
}

const screens = {
  'home': '/home',
  'courses': '/courses',
  'course': '/course/101',
  'course not enrolled': '/course/104',
  'lesson': '/lesson/1104',
  'learning': '/learning',
  'exams': '/exams',
  'exam page': '/page/mock',
  'account': '/account',
  'settings': '/settings',
  'notifications': '/notifications',
  'welcome': '/welcome',
  'sign-in': '/sign-in',
  'launch': '/launch?hold=1',
  'create account': '/create',
  'verify code': '/create?step=code',
  'finish account': '/create?step=finish',
  'forgot password': '/forgot',
  'new password': '/forgot?step=finish',
  'session expired': '/expired',
  'search': '/search',
  'search results': '/search?q=OSCE',
  'certificates': '/certificates',
  'edit profile': '/profile',
  'change password': '/password',
  'devices': '/devices',
  'privacy & delete': '/privacy',
  'help & contact': '/help',
  'terms page': '/page/terms',
};

void main() {
  for (final lang in ['en', 'ar']) {
    for (final theme in [ThemeMode.light, ThemeMode.dark]) {
      for (final entry in screens.entries) {
        testWidgets('${entry.key} · $lang · ${theme.name}', (tester) async {
          await openAt(
            tester,
            entry.value,
            lang: lang,
            theme: theme,
            signedIn: !['/welcome', '/sign-in', '/create', '/forgot', '/expired'].any(entry.value.startsWith),
          );
          expect(tester.takeException(), isNull);
          expect(find.byType(Scaffold), findsWidgets);
        });
      }
    }
  }

  group('small phone, largest text', () {
    for (final lang in ['en', 'ar']) {
      for (final entry in screens.entries) {
        testWidgets('${entry.key} · $lang · 320×640 · text ×1.35', (tester) async {
          await openAt(tester, entry.value, lang: lang, size: const Size(320, 640), text: 1.35);
          expect(tester.takeException(), isNull);
        });
      }
    }
  });

  testWidgets('signed out: home invites to sign in, learning asks for it', (tester) async {
    await openAt(tester, '/home', signedIn: false);
    expect(find.text('Sign in to see your courses'), findsOneWidget);
    await openAt(tester, '/learning', signedIn: false);
    expect(find.text('Sign in to see your courses'), findsOneWidget);
  });

  testWidgets('no price, cart or checkout anywhere in the catalog', (tester) async {
    for (final at in ['/courses', '/course/101', '/course/104', '/home']) {
      await openAt(tester, at);
      for (final word in [r'$', 'A\$', 'AUD', 'USD', 'Price', 'Cart', 'Checkout', 'Buy', 'Enrol now']) {
        expect(find.textContaining(word), findsNothing, reason: '$word on $at');
      }
    }
  });

  testWidgets('a paid course the student is not in shows a note, not a way to pay', (tester) async {
    await openAt(tester, '/course/104');
    expect(find.text('Open to enrolled students'), findsOneWidget);
  });

  testWidgets('signing in from the sign-in screen lands on home', (tester) async {
    await openAt(tester, '/sign-in', signedIn: false);
    await tester.enterText(find.byType(TextField).at(0), 'lina@example.com');
    await tester.enterText(find.byType(TextField).at(1), 'secret');
    await tester.tap(find.text('Continue'));
    for (var i = 0; i < 6; i++) {
      await tester.pump(const Duration(milliseconds: 400));
    }
    expect(find.textContaining('Lina'), findsWidgets);
  });

  testWidgets('empty sign-in asks for both fields', (tester) async {
    await openAt(tester, '/sign-in', signedIn: false);
    await tester.tap(find.text('Continue'));
    await tester.pump(const Duration(milliseconds: 400));
    expect(find.text('Enter your email and password.'), findsOneWidget);
  });

  testWidgets('switching the language turns the app to Arabic, right to left', (tester) async {
    await openAt(tester, '/settings');
    await tester.tap(find.text('العربية'));
    for (var i = 0; i < 3; i++) {
      await tester.pump(const Duration(milliseconds: 400));
    }
    // The settings have no title band: their Language label in Arabic.
    expect(find.text('اللغة'), findsOneWidget);
    expect(Directionality.of(tester.element(find.text('اللغة'))), TextDirection.rtl);
  });

  testWidgets('a lesson is marked done', (tester) async {
    await openAt(tester, '/lesson/1104');
    await tester.tap(find.text('Mark as done'));
    for (var i = 0; i < 3; i++) {
      await tester.pump(const Duration(milliseconds: 400));
    }
    expect(find.text('Done'), findsOneWidget);
  });

  testWidgets('create an account: email, code, name and password, then home', (tester) async {
    await openAt(tester, '/create', signedIn: false);
    await tester.enterText(find.byType(TextField).first, 'new@example.com');
    await tester.tap(find.text('Send code'));
    for (var i = 0; i < 4; i++) {
      await tester.pump(const Duration(milliseconds: 400));
    }
    expect(find.text('Check your email.'), findsOneWidget);
    await tester.enterText(find.byType(TextField).first, '123456');
    for (var i = 0; i < 4; i++) {
      await tester.pump(const Duration(milliseconds: 400));
    }
    expect(find.text('Almost there.'), findsOneWidget);
    await tester.enterText(find.byType(TextField).at(0), 'Sara Yilmaz');
    await tester.enterText(find.byType(TextField).at(1), 'a-long-password');
    await tester.tap(find.text('Create account'));
    for (var i = 0; i < 6; i++) {
      await tester.pump(const Duration(milliseconds: 400));
    }
    expect(find.textContaining('Sara'), findsWidgets);
  });

  testWidgets('a short new password is refused', (tester) async {
    await openAt(tester, '/forgot?step=finish', signedIn: false);
    await tester.enterText(find.byType(TextField).first, 'short');
    await tester.tap(find.text('Save password'));
    await tester.pump(const Duration(milliseconds: 400));
    expect(find.text('Use at least 8 characters.'), findsOneWidget);
  });

  testWidgets('signing out asks first, then shows a note', (tester) async {
    await openAt(tester, '/account');
    await tester.scrollUntilVisible(find.text('Sign out'), 300, scrollable: find.byType(Scrollable).first);
    // Clear of the tab bar at the foot.
    await tester.drag(find.byType(Scrollable).first, const Offset(0, -300));
    await tester.pump(const Duration(milliseconds: 400));
    await tester.tap(find.text('Sign out'));
    await tester.pump(const Duration(milliseconds: 500));
    expect(find.text('Sign out of Bedo Pro?'), findsOneWidget);
    await tester.tap(find.text('Sign out').last);
    for (var i = 0; i < 4; i++) {
      await tester.pump(const Duration(milliseconds: 400));
    }
    expect(find.text('You’re signed out'), findsOneWidget);
    await tester.pump(const Duration(seconds: 3));
  });

  testWidgets('deleting the account asks with a destructive confirmation', (tester) async {
    await openAt(tester, '/privacy');
    await tester.scrollUntilVisible(
      find.text('Delete forever').hitTestable().evaluate().isEmpty ? find.byIcon(Symbols.delete_forever_rounded) : find.byIcon(Symbols.delete_forever_rounded),
      300,
      scrollable: find.byType(Scrollable).first,
    );
    await tester.tap(find.byIcon(Symbols.delete_forever_rounded));
    await tester.pump(const Duration(milliseconds: 500));
    expect(find.text('Delete your account?'), findsOneWidget);
    expect(find.text('Delete forever'), findsOneWidget);
  });

  testWidgets('demo states: offline and empty are designed', (tester) async {
    tester.view.physicalSize = const Size(780, 1688);
    tester.view.devicePixelRatio = 2;
    addTearDown(tester.view.reset);
    for (final (mode, at, text) in [
      (DemoMode.offline, '/courses', 'No internet connection'),
      (DemoMode.empty, '/learning', 'No courses here yet'),
      (DemoMode.empty, '/notifications', 'You’re all caught up'),
    ]) {
      await tester.pumpWidget(
        ProviderScope(
          retry: noRetry,
          key: UniqueKey(),
          overrides: [configProvider.overrideWithValue(AppConfig(demo: true, siteUrl: 'https://australiandentalacademy.com', start: at, mode: mode))],
          child: const BedoApp(),
        ),
      );
      for (var i = 0; i < 6; i++) {
        await tester.pump(const Duration(milliseconds: 400));
      }
      expect(find.text(text), findsWidgets, reason: '$mode $at');
      expect(tester.takeException(), isNull);
    }
  });

  test('the academy pages open at the live site addresses, in Arabic under /ar/', () {
    expect(ExamPage.privacy.url(arabic: false), 'https://australiandentalacademy.com/privacy-policy/');
    expect(ExamPage.privacy.url(arabic: true), 'https://australiandentalacademy.com/ar/privacy-policy/');
    expect(ExamPage.cookies.url(arabic: false), 'https://australiandentalacademy.com/cookie-policy/');
    expect(ExamPage.deleteAccount.url(arabic: false), 'https://australiandentalacademy.com/account/delete/');
    expect(ExamPage.mock.url(arabic: false), 'https://australiandentalacademy.com/mock_exam/');
    expect(ExamPage.results.url(arabic: false), 'https://australiandentalacademy.com/dashboard/my-past-results/');
    expect(ExamPage.lectures.url(arabic: true), 'https://australiandentalacademy.com/ar/dashboard/free_lectures/');
    expect(ExamPage.verification.url(arabic: true), 'https://verificationacademy.com.tr/');
    expect(ExamPage.values.where((p) => p.path.contains('refund')), isEmpty);
  });

  test('the in-app pages stay on the academy\u2019s sites; other links leave for the browser', () {
    bool inside(String url) => WebPageScreen.staysInside(Uri.parse(url));
    for (final page in ExamPage.values) {
      expect(inside(page.url(arabic: false)), isTrue, reason: page.name);
      expect(inside(page.url(arabic: true)), isTrue, reason: page.name);
    }
    expect(inside('https://www.australiandentalacademy.com/ar/faq/'), isTrue);
    expect(inside('about:blank'), isTrue);
    expect(inside('http://australiandentalacademy.com/'), isFalse);
    expect(inside('https://australiandentalacademy.com.example.org/'), isFalse);
    expect(inside('https://notaustraliandentalacademy.com/'), isFalse);
    expect(inside('https://www.youtube.com/watch?v=1'), isFalse);
    expect(inside('https://checkout.example.com/pay'), isFalse);
  });
}
