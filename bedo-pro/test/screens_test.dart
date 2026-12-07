import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:bedo_pro/app.dart';
import 'package:bedo_pro/core/state.dart';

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
};

void main() {
  for (final lang in ['en', 'ar']) {
    for (final theme in [ThemeMode.light, ThemeMode.dark]) {
      for (final entry in screens.entries) {
        testWidgets('${entry.key} · $lang · ${theme.name}', (tester) async {
          await openAt(tester, entry.value, lang: lang, theme: theme, signedIn: !entry.value.startsWith('/welcome') && !entry.value.startsWith('/sign-in'));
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
    expect(find.text('الإعدادات'), findsOneWidget);
    expect(Directionality.of(tester.element(find.text('الإعدادات'))), TextDirection.rtl);
  });

  testWidgets('a lesson is marked done', (tester) async {
    await openAt(tester, '/lesson/1104');
    await tester.tap(find.text('Mark as done'));
    for (var i = 0; i < 3; i++) {
      await tester.pump(const Duration(milliseconds: 400));
    }
    expect(find.text('Done'), findsOneWidget);
  });
}
