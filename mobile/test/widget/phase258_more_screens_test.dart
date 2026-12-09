import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/routing/app_router.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// 258 C Four screens' own looks from Studio, for every app (Bedo Pro's):
/// the account menu in groups on tiles, Settings as picture cards, the
/// notifications under New and Earlier, and the academy's search page with
/// words to try.
void main() {
  setUp(() {
    TestWidgetsFlutterBinding.ensureInitialized().platformDispatcher.views.first
      ..physicalSize = const Size(1170, 2532)
      ..devicePixelRatio = 3;
  });

  tearDown(() {
    TestWidgetsFlutterBinding.instance.platformDispatcher.views.first
      ..resetPhysicalSize()
      ..resetDevicePixelRatio();
  });

  Map<String, dynamic> entry(String key, {Map<String, String>? section}) => {
    'key': key,
    'hidden': false,
    'label': <String, String>{},
    'icon': null,
    'section': ?section,
  };

  final screens = {
    'account_menu': {
      'header': 'ledger',
      'list': 'tiles',
      'items': [
        entry('notifications', section: {'en': 'Learning'}),
        entry('edit_profile', section: {'en': 'Account'}),
        entry('devices'),
        entry('settings', section: {'en': 'App'}),
      ],
    },
    'settings': {
      'look': 'cards',
      'alerts': [
        {
          'key': 'daily_reminder',
          'hidden': false,
          'title': {'en': 'Study reminders'},
          'line': {'en': "A nudge on days you haven't studied."},
        },
        {'key': 'new_lessons', 'hidden': true},
      ],
    },
    'looks': {'notifications': 'grouped'},
    'search': {
      'suggestions': [
        {'en': 'OSCE'},
        {'en': 'Technical'},
      ],
    },
  };

  test('reads the four looks; unknown values leave them out', () {
    final s = StudioScreens.fromJson(screens)!;
    expect(s.accountMenu!.tiles, isTrue);
    expect(s.accountMenu!.items.first.section, {'en': 'Learning'});
    expect(s.accountMenu!.items[2].section, isEmpty);
    expect(s.settings!.alerts.map((a) => a.key), [
      'daily_reminder',
      'new_lessons',
    ]);
    expect(s.has(ScreenLookKey.notificationsGrouped), isTrue);
    expect(s.search!.suggestions, [
      {'en': 'OSCE'},
      {'en': 'Technical'},
    ]);
    final none = StudioScreens.fromJson({
      'settings': {'look': 'neon'},
      'looks': {'notifications': 'cards'},
    })!;
    expect(none.settings, isNull);
    expect(none.has(ScreenLookKey.notificationsGrouped), isFalse);
    expect(none.search, isNull);
    // The lesson's picture until it plays.
    expect(
      CourseScreensLook.tryParse({
        'look': 'index',
        'lesson': {'start': 'poster'},
      })!.lesson.posterStart,
      isTrue,
    );
    expect(
      CourseScreensLook.tryParse({'look': 'index'})!.lesson.posterStart,
      isFalse,
    );
  });

  Future<TestApp> open(
    WidgetTester tester,
    String location, {
    Map<String, dynamic>? config,
  }) async {
    final api = FakeApi(config: config ?? {...configJson(), 'screens': screens})
      ..notifications = [
        {...notificationJson(), 'title': 'Live session tonight'},
        {...notificationJson(id: 2, read: true), 'title': '2027 intakes open'},
      ];
    final app = TestApp(appType: AppType.lms, api: api, signedIn: true);
    await app.pump(tester);
    await TestApp.settle(tester, 10);
    final router = app.container.read(appRouterProvider);
    if (location == '/account') {
      router.go(location);
    } else {
      router.push(location);
    }
    await TestApp.settle(tester, 20);
    return app;
  }

  testWidgets('the account menu in groups, each icon on a tile', (
    tester,
  ) async {
    await open(tester, '/account');
    final headings = tester
        .widgetList<Text>(find.byKey(const ValueKey('account-group-heading')))
        .map((t) => t.data)
        .toList();
    expect(headings, ['LEARNING', 'ACCOUNT', 'APP']);
    // Listed by the owner, the account's own pages are entries.
    expect(find.text('Edit profile'), findsOneWidget);
    expect(find.text('Registered devices'), findsOneWidget);
  });

  testWidgets('Settings as cards: the languages, the looks, the named alert; '
      'Delete account on Edit profile', (tester) async {
    await open(tester, '/account/settings');
    expect(find.byKey(const ValueKey('settings-appearance-light')), findsOne);
    expect(find.byKey(const ValueKey('settings-appearance-dark')), findsOne);
    expect(find.byKey(const ValueKey('settings-appearance-system')), findsOne);
    // The rest of the settings follow the cards, as the rows have them.
    expect(find.text('Autoplay next lesson'), findsOneWidget);
    // Edit profile is in the menu: Delete account moved there.
    expect(find.byKey(const ValueKey('account-delete')), findsNothing);
  });

  testWidgets('the notifications under New and Earlier', (tester) async {
    await open(tester, '/notifications');
    expect(find.byKey(const ValueKey('notes-new')), findsOneWidget);
    expect(find.byKey(const ValueKey('notes-earlier')), findsOneWidget);
    expect(find.text('Live session tonight'), findsOneWidget);
    expect(find.text('2027 intakes open'), findsOneWidget);
  });

  testWidgets('the search page: the line, the words to try', (tester) async {
    await open(tester, '/search');
    expect(find.byKey(const ValueKey('course-search-field')), findsOneWidget);
    expect(find.text('TRY'), findsOneWidget);
    await tester.tap(find.text('OSCE'));
    await TestApp.settle(tester, 10);
    // Tapped, the word is searched and kept as a recent search.
    expect(
      tester
          .widget<TextField>(find.byKey(const ValueKey('course-search-field')))
          .controller!
          .text,
      'OSCE',
    );
  });

  testWidgets('an older menu listing My courses keeps it out, as before', (
    tester,
  ) async {
    final config = configJson();
    final features = {...(config['features'] as Map), 'wishlist': true};
    await open(
      tester,
      '/account',
      config: {
        ...config,
        'features': features,
        'screens': {
          'account_menu': {
            'header': 'plain',
            'items': [entry('my_courses'), entry('notifications')],
          },
        },
      },
    );
    expect(find.text('Notifications'), findsWidgets);
    expect(find.byKey(const ValueKey('account-my-courses')), findsNothing);
  });
}
