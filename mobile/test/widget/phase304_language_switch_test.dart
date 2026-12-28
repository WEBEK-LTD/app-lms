import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/config/build_config_data.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// 304 The flower shop's language button: in the home's header (the petal
/// header's button, or the disc the platform puts in the look's top row,
/// `flow: language`) and on the sign-in screen (`Config.screens.
/// language_switch`). It opens the app's languages, and the one tapped is
/// the app's at once. No button without the setting or with one language.
void main() {
  const row = {
    'id': 'top',
    'type': 'row',
    'children': [
      {
        'id': 'lang',
        'type': 'icon',
        'icon': 'language',
        'action': {'type': 'screen', 'screen': 'settings', 'flow': 'language'},
      },
    ],
  };

  FakeApi api({
    List<String> available = const ['en', 'ar', 'fr'],
    bool languageSwitch = true,
    Map<String, dynamic>? header,
  }) =>
      FakeApi(
          config: {
            ...configJson(languages: {'default': 'en', 'available': available}),
            'screens': {
              'system': {'look': 'petal'},
              if (languageSwitch) 'language_switch': true,
            },
          },
        )
        ..navigation = navigationJson(
          tabs: [
            navTabJson('home', 'Home', 'home', {
              'type': 'page',
              'page_slug': 'home',
            }),
            navTabJson('account', 'Account', 'person', {
              'type': 'screen',
              'screen': 'account',
            }),
          ],
        )
        ..pages = {
          'home': {
            ...appPageJson(blocks: []),
            'studio': {
              'header': ?header,
              'body': {
                'id': 'root',
                'type': 'column',
                'children': [row],
              },
            },
          },
        };

  Future<TestApp> open(
    WidgetTester tester,
    FakeApi api, {
    bool signedIn = true,
    String language = 'en',
  }) async {
    final app = TestApp(
      appType: AppType.lms,
      api: api,
      signedIn: signedIn,
      preferences: {'settings.language': language},
    );
    await app.pump(tester);
    await TestApp.settle(tester, 20);
    return app;
  }

  Future<void> choose(WidgetTester tester, String name) async {
    await TestApp.settle(tester, 20);
    expect(find.text('Français'), findsOneWidget);
    expect(find.text('العربية'), findsOneWidget);
    await tester.tap(find.text(name));
    await TestApp.settle(tester, 20);
  }

  TextDirection direction(WidgetTester tester) =>
      Directionality.of(tester.element(find.byType(Scaffold).first));

  const petal = {
    'type': 'logo_center',
    'style': 'petal',
    'title': 'Leqaa',
    'buttons': ['search', 'language'],
  };

  testWidgets('in the petal header, at its start, it changes the language', (
    tester,
  ) async {
    await open(tester, api(header: petal));
    final button = find.byKey(const ValueKey('studio-header-language'));
    expect(button, findsOneWidget);
    expect(tester.getCenter(button).dx, lessThan(200));
    await tester.tap(button);
    await choose(tester, 'العربية');
    expect(direction(tester), TextDirection.rtl);
    // Right to left it is at the other side.
    expect(tester.getCenter(button).dx, greaterThan(200));
    await tester.tap(button);
    await choose(tester, 'Français');
    expect(direction(tester), TextDirection.ltr);
    expect(
      Localizations.localeOf(tester.element(find.byType(Scaffold).first)),
      const Locale('fr'),
    );
  });

  testWidgets('the look\'s own disc opens the languages, not Settings', (
    tester,
  ) async {
    await open(tester, api());
    await tester.tap(find.byType(Icon).first);
    await choose(tester, 'Français');
    expect(find.byKey(const ValueKey('language-tile')), findsNothing);
  });

  testWidgets('on the sign-in screen, only where the app has it', (
    tester,
  ) async {
    await open(tester, api(), signedIn: false);
    final button = find.byKey(const ValueKey('sign-in-language'));
    expect(button, findsOneWidget);
    await tester.tap(button);
    await choose(tester, 'Français');
    // The app's own French, with no pack downloaded.
    expect(find.text('Envoyer le code'), findsOneWidget);
  });

  testWidgets('none without the setting', (tester) async {
    await open(tester, api(languageSwitch: false), signedIn: false);
    expect(find.byKey(const ValueKey('sign-in-language')), findsNothing);
  });

  testWidgets('none with one language', (tester) async {
    await open(tester, api(available: const ['en'], header: petal));
    expect(find.byKey(const ValueKey('studio-header-language')), findsNothing);
  });

  test('its action and its button are read, and unknown ones ignored', () {
    final action = PageAction.tryParse({
      'type': 'screen',
      'screen': 'settings',
      'flow': 'language',
    });
    expect(action?.flow, ActionFlow.language);
    expect(
      PageAction.tryParse({
        'type': 'screen',
        'screen': 'settings',
        'flow': 'other',
      })?.flow,
      isNull,
    );
  });
}
