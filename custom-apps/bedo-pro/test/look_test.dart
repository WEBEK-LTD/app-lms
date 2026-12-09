import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_symbols_icons/symbols.dart';
import 'package:material_ui/material_ui.dart';

import 'package:bedo_pro/app.dart';
import 'package:bedo_pro/core/look.dart';
import 'package:bedo_pro/core/look_controller.dart';
import 'package:bedo_pro/core/state.dart';
import 'package:bedo_pro/core/theme/tokens.dart';
import 'package:bedo_pro/features/exams/exams_screen.dart';

class _Fixed extends LookController {
  _Fixed(this.look);
  final Look look;

  @override
  Look build() {
    LookController.use(look);
    return look;
  }
}

Future<void> pumpWith(WidgetTester tester, Look look, String at, {String lang = 'en'}) async {
  tester.view.physicalSize = const Size(390, 844) * 2;
  tester.view.devicePixelRatio = 2;
  addTearDown(tester.view.reset);
  addTearDown(() => LookController.use(Look.defaults));
  await tester.pumpWidget(
    ProviderScope(
      retry: noRetry,
      overrides: [
        configProvider.overrideWithValue(AppConfig(demo: true, siteUrl: 'https://australiandentalacademy.com', locale: Locale(lang), themeMode: ThemeMode.light, start: at)),
        lookProvider.overrideWith(() => _Fixed(look)),
      ],
      child: const BedoApp(),
    ),
  );
  for (var i = 0; i < 6; i++) {
    await tester.pump(const Duration(milliseconds: 400));
  }
}

void main() {
  test('the defaults are the app as designed', () {
    LookController.use(Look.defaults);
    expect(Brand.navy, const Color(0xFF0A2A47));
    expect(Brand.navyDeep, const Color(0xFF0F3C63));
    expect(Brand.red, const Color(0xFFD4202B));
    expect(Brand.redPressed, const Color(0xFFB81A24));
    expect(Brand.sky, const Color(0xFF4B89BC));
    expect(Brand.skyOnNavy, const Color(0xFF8DB9E0));
    expect(Brand.logoUrl, isNull);
    expect(Palette.light.accentText, const Color(0xFFC41C26));
    expect(Palette.light.skyText, const Color(0xFF2F6EA3));
    expect(Palette.dark.navyBlock, const Color(0xFF0F3C63));
    expect(Look.defaults.homeSections, ['program', 'exams', 'courses', 'why', 'champions', 'vision']);
    expect(ExamPage.mock.url(arabic: false), 'https://australiandentalacademy.com/mock_exam/');
  });

  test('an empty or unusable config from the platform is the defaults', () {
    expect(Look.fromJson(const {}).isDefault, isTrue);
    final junk = Look.fromJson(const {
      'navy': 'red',
      'red': '#12',
      'logo': 'http://insecure.example/logo.png',
      'homeSections': ['nope', 7],
      'tabs': {'home': false, 'account': false},
      'links': {'verification': '/x/', 'mock': 3},
      'heroA': {'fr': 'Bonjour'},
    });
    expect(junk.isDefault, isTrue);
  });

  test('values round-trip, and a section the list leaves out keeps showing at the end', () {
    final look = Look.fromJson(const {
      'navy': '#112233',
      'homeSections': [
        {'id': 'why', 'visible': true},
        {'id': 'exams', 'visible': false},
      ],
      'tabs': {'learning': false},
    });
    expect(look.navy, const Color(0xFF112233));
    expect(look.homeSections, ['why', 'exams', 'program', 'courses', 'champions', 'vision']);
    expect(look.hiddenSections, {'exams'});
    expect(look.hiddenTabs, {'learning'});
    expect(Look.fromJson(look.toJson()).toJson(), look.toJson());
  });

  test('changed colours and links reach the app', () {
    LookController.use(Look.fromJson(const {
      'red': '#0A7A3B',
      'links': {'mock': '/practice-exam/', 'privacy': 'https://australiandentalacademy.com/policies/privacy/'},
    }));
    addTearDown(() => LookController.use(Look.defaults));
    expect(Brand.red, const Color(0xFF0A7A3B));
    expect(Palette.light.accent, const Color(0xFF0A7A3B));
    expect(Brand.navy, Look.defaultNavy);
    expect(ExamPage.mock.url(arabic: true), 'https://australiandentalacademy.com/ar/practice-exam/');
    expect(ExamPage.privacy.url(arabic: false), 'https://australiandentalacademy.com/policies/privacy/');
    expect(ExamPage.results.url(arabic: false), 'https://australiandentalacademy.com/dashboard/my-past-results/');
  });

  testWidgets('Home shows the announcement and the sections in their set order; hidden tabs go', (tester) async {
    await pumpWith(
      tester,
      Look.fromJson(const {
        'bannerOn': true,
        'banner': {'en': 'Part 2 intake opens Monday', 'ar': 'يبدأ التسجيل يوم الاثنين'},
        'bannerLink': '/part-2/',
        'homeSections': [
          {'id': 'why', 'visible': true},
          {'id': 'program', 'visible': false},
        ],
        'tabs': {'learning': false, 'exams': false},
      }),
      '/home',
    );
    expect(find.text('Part 2 intake opens Monday'), findsOneWidget);
    expect(find.text('Learning'), findsNothing);
    expect(find.text('Exams'), findsNothing);
    expect(find.text('Courses'), findsWidgets);
    expect(tester.takeException(), isNull);
  });

  testWidgets('the welcome texts changed in Studio show, in each language', (tester) async {
    await pumpWith(tester, Look.fromJson(const {'heroLine': {'en': 'Study for the ADC with us.', 'ar': 'ادرس معنا.'}}), '/welcome', lang: 'ar');
    expect(find.text('ادرس معنا.'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('without changes, Home is as designed: no announcement, every section, five tabs', (tester) async {
    await pumpWith(tester, Look.defaults, '/home');
    expect(find.byIcon(Symbols.campaign_rounded), findsNothing);
    for (final label in ['Home', 'Courses', 'Learning', 'Exams', 'Account']) {
      expect(find.text(label), findsWidgets, reason: label);
    }
  });
}
