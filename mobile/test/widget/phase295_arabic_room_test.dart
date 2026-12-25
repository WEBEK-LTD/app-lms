import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/format/leading.dart';
import 'package:yallapp/core/widgets/premium_chrome.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// 295.16 Room for Arabic letters: a title's line made for Latin letters is
/// drawn taller for Arabic ones, whose tails stood on the line under them; a
/// large page header grows with it and keeps clear of its buttons, a
/// greeting follows its words, and gradient words keep their tails.
void main() {
  Future<void> open(
    WidgetTester tester,
    List<Map<String, dynamic>> elements, {
    String language = 'ar',
  }) async {
    tester.view
      ..physicalSize = const Size(390, 900) * 2
      ..devicePixelRatio = 2;
    addTearDown(tester.view.reset);
    final api = FakeApi(config: configJson(languages: languagesJson()))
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
          ...appPageJson(blocks: [], showTitle: false),
          'studio': {
            'body': {'id': 'root', 'type': 'column', 'children': elements},
          },
        },
      };
    final app = TestApp(
      appType: AppType.lms,
      api: api,
      guest: true,
      preferences: {'settings.language': language},
    );
    await app.pump(tester);
    await TestApp.settle(tester, 40);
    expect(tester.takeException(), isNull);
  }

  TextStyle drawn(WidgetTester tester, Finder words) =>
      tester.widget<Text>(words).style!;

  test('Latin as designed, Arabic with its room over and under', () {
    const title = TextStyle(fontSize: 40, height: 0.95);
    expect(title.roomFor('Bali'), same(title));
    final bali = title.roomFor('بالي');
    expect(bali.height, 1.5);
    expect(bali.leadingDistribution, TextLeadingDistribution.even);
    // In a card of a fixed height; and one tall enough stays.
    expect(title.roomFor('بالي', least: 1.35).height, 1.35);
    const text = TextStyle(height: 1.6);
    expect(text.roomFor('بالي'), same(text));
  });

  test('a large header grows with an Arabic title, not with a Latin one', () {
    double open(String title, ChromeHeaderStyle style) =>
        ChromeHeaderBar(style: style, title: title, top: 0).openHeight();
    expect(open('Account', ChromeHeaderStyle.large), 106);
    expect(open('حسابي', ChromeHeaderStyle.large), closeTo(116.85, 0.01));
    expect(open('Shops', ChromeHeaderStyle.search), 160);
    expect(open('المتاجر', ChromeHeaderStyle.search), closeTo(169.45, 0.01));
    // A photo has the room already.
    expect(
      open('حسابي', ChromeHeaderStyle.photo),
      open('Account', ChromeHeaderStyle.photo),
    );
  });

  for (final (language, height) in [('en', 1.05), ('ar', 1.5)]) {
    testWidgets('a greeting follows its words ($language)', (tester) async {
      await open(tester, [
        {
          'id': 'hello',
          'type': 'greeting',
          'font': {'size': 34, 'line_height': 1.05},
        },
      ], language: language);
      expect(
        drawn(
          tester,
          find.byKey(const ValueKey('studio-greeting-element')),
        ).height,
        height,
      );
    });
  }

  testWidgets('gradient words keep the tails of their letters', (tester) async {
    await open(tester, [
      for (final (id, text) in [('ar', 'مجموعة العيد'), ('en', 'New in')])
        {
          'id': id,
          'type': 'badge_text',
          'text': text,
          'font': {'size': 30},
          'badge': {'style': 'text'},
        },
    ]);
    // The gradient paints inside this box only.
    double under(String id, String words) =>
        tester
            .getRect(find.byKey(ValueKey('premium-gradient-text-$id')))
            .bottom -
        tester.getRect(find.text(words)).bottom;
    expect(drawn(tester, find.text('مجموعة العيد')).height, 1.5);
    expect(under('ar', 'مجموعة العيد'), closeTo(3.9, 0.1));
    expect(under('en', 'New in'), 0);
  });
}
