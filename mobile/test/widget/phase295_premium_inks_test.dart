import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/theme/palette.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// 295.10 Studio's premium elements in their own colour: white on a page
/// that is dark by day too, the words outside a card in it, and those on the
/// app's own white cards in the app's, where white would be lost; a colour
/// that reads on the card is kept on it. A step not reached yet and a
/// frosted badge follow it too.
void main() {
  const steps = [
    {'title': 'Placed', 'subtitle': '09:10'},
    {
      'title': 'On its way',
      'subtitle': '09:40',
      'text': 'Karim is close',
      'highlight': true,
      'value': 40,
    },
    {'title': 'At the door', 'subtitle': '10:00', 'icon': 'home'},
  ];

  List<Map<String, dynamic>> elements(String color) => [
    {
      'id': 'steps',
      'type': 'timeline',
      'color': color,
      'timeline': {'card': true},
      'entries': steps,
    },
    {
      'id': 'plain',
      'type': 'stats',
      'color': color,
      'entries': [
        {'value': 12, 'title': 'Orders today'},
      ],
    },
    {
      'id': 'cards',
      'type': 'stats',
      'color': color,
      'stats': {'style': 'cards'},
      'entries': [
        {'value': 7, 'title': 'On the road'},
      ],
    },
    {
      'id': 'tiles',
      'type': 'bento',
      'color': color,
      'entries': [
        {'title': 'Track it', 'text': 'Minute by minute', 'size': 'wide'},
      ],
    },
    {
      'id': 'plans',
      'type': 'pricing',
      'color': color,
      'entries': [
        {'title': 'Weekly boxes', 'text': 'Pause any week'},
      ],
    },
    {
      'id': 'badge',
      'type': 'badge_text',
      'text': 'Live now',
      'color': color,
      'badge': {'style': 'glass'},
    },
  ];

  Future<AppPalette> open(WidgetTester tester, String color) async {
    tester.view
      ..physicalSize = const Size(390, 1600) * 2
      ..devicePixelRatio = 2;
    addTearDown(tester.view.reset);
    final api = FakeApi(config: configJson())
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
            'background': '#121018',
            'body': {
              'id': 'root',
              'type': 'column',
              'gap': 16,
              'children': elements(color),
            },
          },
        },
      };
    final app = TestApp(
      appType: AppType.lms,
      api: api,
      guest: true,
      preferences: {'settings.theme_mode': 'light'},
    );
    await app.pump(tester);
    await TestApp.settle(tester, 40);
    expect(tester.takeException(), isNull);
    return tester
        .element(find.byKey(const ValueKey('studio-node-root')))
        .palette;
  }

  Color? inkOf(WidgetTester tester, String words) =>
      tester.widget<Text>(find.text(words)).style?.color;

  Color? filled(WidgetTester tester, Finder box) =>
      (tester.widget<Container>(box).decoration! as BoxDecoration).color;

  /// The last step, not reached yet: its round spot and the icon in it.
  Finder spot() => find.byKey(const ValueKey('premium-step-steps-2'));
  Color? spotIcon(WidgetTester tester) => tester
      .widget<Icon>(find.descendant(of: spot(), matching: find.byType(Icon)))
      .color;

  /// The frosted badge around its words.
  Finder glass() => find
      .ancestor(of: find.text('Live now'), matching: find.byType(Container))
      .first;

  testWidgets('white: on the dark page in it, on a white card in the app\'s', (
    tester,
  ) async {
    final p = await open(tester, '#FFFFFF');
    const white = Color(0xFFFFFFFF);
    // On the page.
    expect(inkOf(tester, 'Placed'), white);
    expect(inkOf(tester, 'At the door'), white);
    expect(inkOf(tester, '12'), white);
    expect(inkOf(tester, 'Orders today'), white.withValues(alpha: 0.7));
    // On the app's cards.
    expect(p.surface, white);
    for (final words in ['On its way', '7', 'Track it', 'Weekly boxes']) {
      expect(inkOf(tester, words), p.text, reason: words);
    }
    for (final words in ['Karim is close', 'On the road', 'Minute by minute']) {
      expect(inkOf(tester, words), p.textSecondary, reason: words);
    }
    // No white spot on the dark page for a step not reached yet, and dark
    // glass under white words.
    expect(filled(tester, spot()), white.withValues(alpha: 0.14));
    expect(spotIcon(tester), white.withValues(alpha: 0.7));
    expect(filled(tester, glass()), const Color(0x6B141220));
  });

  testWidgets('a colour that reads on the card stays on it', (tester) async {
    await open(tester, '#1B4332');
    const green = Color(0xFF1B4332);
    for (final words in ['Placed', 'On its way', '7', 'Track it']) {
      expect(inkOf(tester, words), green, reason: words);
    }
    expect(inkOf(tester, 'On the road'), green.withValues(alpha: 0.7));
    expect(filled(tester, spot()), const Color(0xFFFFFFFF));
    expect(spotIcon(tester), green.withValues(alpha: 0.7));
    expect(
      filled(tester, glass()),
      const Color(0xFFFFFFFF).withValues(alpha: 0.55),
    );
  });

  testWidgets('without a colour of its own, the app\'s words', (tester) async {
    final p = await open(tester, '');
    for (final words in ['Placed', 'On its way', '12', '7', 'Track it']) {
      expect(inkOf(tester, words), p.text, reason: words);
    }
  });
}
