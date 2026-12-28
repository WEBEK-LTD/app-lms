import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/routing/app_router.dart';
import 'package:yallapp/core/theme/app_theme.dart';
import 'package:yallapp/core/widgets/app_nav_bar.dart';
import 'package:yallapp/l10n/app_localizations.dart';

import '../screenshots/support/demo_api.dart';
import '../screenshots/support/shot.dart' show loadAppFonts, usePhone;
import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// 299.15 Words side by side are one size: a bar's names, a week's days. And
/// a row as wide as what it holds (`width: hug`) stands where it is put.
void main() {
  setUpAll(loadAppFonts);

  /// How large each of [words] is drawn: its text's size times the scale of
  /// the box around it.
  List<double> sizes(Iterable<Element> words) => [
    for (final word in words)
      () {
        final text = word.renderObject! as RenderBox;
        final drawn = MatrixUtils.transformRect(
          text.getTransformTo(null),
          Offset.zero & text.size,
        );
        return (word.widget as Text).style!.fontSize! *
            drawn.height /
            text.size.height;
      }(),
  ];

  for (final design in [
    TabBarDesign.classic,
    TabBarDesign.minimal,
    TabBarDesign.outline,
    TabBarDesign.square,
    TabBarDesign.glass,
    TabBarDesign.dot,
    TabBarDesign.line,
  ]) {
    // At the floor (0.8) the longest of five names on a small phone still
    // gives way a little.
    for (final (names, room) in [
      (['Home', 'Send', 'My shipments', 'Account'], 0.99),
      (['Home', 'Classes', 'Membership', 'Appointments', 'Account'], 0.85),
    ]) {
      for (final open in [0, names.length - 2]) {
        testWidgets(
          'the ${names.length} names of a ${design.name} bar, $open open',
          (tester) async {
            usePhone(tester);
            await tester.pumpWidget(
              MaterialApp(
                localizationsDelegates: AppLocalizations.localizationsDelegates,
                supportedLocales: AppLocalizations.supportedLocales,
                theme: buildAppTheme(
                  primary: const Color(0xFF1F4E79),
                  brightness: Brightness.light,
                  template: AppTemplate.classic,
                  fontFamily: 'Manrope',
                ),
                home: Scaffold(
                  bottomNavigationBar: AppNavBar(
                    template: AppTemplate.classic,
                    style: TabBarStyle.fromJson({'design': design.name}),
                    currentIndex: open,
                    onSelected: (_) {},
                    destinations: [
                      for (final name in names)
                        NavDestination(Icons.home_outlined, name),
                    ],
                  ),
                ),
              ),
            );
            await tester.pumpAndSettle();
            final all = sizes([
              for (final name in names) tester.element(find.text(name)),
            ])..sort();
            expect(all.first / all.last, greaterThanOrEqualTo(room));
          },
        );
      }
    }
  }

  for (final language in ['en', 'ar', 'tr']) {
    testWidgets("a week's days, in $language", (tester) async {
      usePhone(tester);
      final app = TestApp(
        api: DemoApi.fitness(),
        appType: AppType.booking,
        signedIn: true,
        preferences: {'settings.language': language},
      );
      await app.pump(tester);
      app.container.read(appRouterProvider).go('/classes');
      await TestApp.settle(tester, 20);
      final strip = find.byWidgetPredicate(
        (w) => w.runtimeType.toString() == '_DayTabs',
      );
      final all = sizes(
        find.descendant(of: strip, matching: find.byType(Text)).evaluate(),
      );
      expect(all.length, 14);
      for (var i = 2; i < all.length; i++) {
        expect(all[i], moreOrLessEquals(all[i % 2], epsilon: 0.2));
      }
      expect(all.first, greaterThanOrEqualTo(9.5));
      await tester.pumpWidget(const SizedBox());
      await TestApp.settle(tester, 2);
    });
  }

  testWidgets("a row as wide as what it holds, and one over a photo", (
    tester,
  ) async {
    usePhone(tester);
    final app = TestApp(
      appType: AppType.store,
      signedIn: true,
      api: FakeApi(config: configJson())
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
              'body': {
                'id': 'root',
                'type': 'column',
                'children': [
                  {
                    'id': 'fare',
                    'type': 'row',
                    'width': 'hug',
                    'self_align': 'center',
                    'gap': 4,
                    'children': [
                      {'id': 'from', 'type': 'text', 'text': 'from'},
                      {'id': 'price', 'type': 'text', 'text': 'E£ 35'},
                    ],
                  },
                  {
                    'id': 'cover',
                    'type': 'stack',
                    'height': 200,
                    'cross': 'start',
                    'children': [
                      {'id': 'photo', 'type': 'column', 'height': 200},
                      {
                        'id': 'bar',
                        'type': 'row',
                        'width': 'fill',
                        'cross': 'center',
                        'self_align': 'start',
                        'children': [
                          {
                            'id': 'to',
                            'type': 'column',
                            'width': 'fill',
                            'children': [
                              {
                                'id': 'where',
                                'type': 'text',
                                'text': 'Zamalek',
                              },
                            ],
                          },
                          {
                            'id': 'button',
                            'type': 'row',
                            'width': 44,
                            'height': 44,
                            'children': [
                              {'id': 'word', 'type': 'text', 'text': 'Go'},
                            ],
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            },
          },
        },
    );
    await app.pump(tester);
    await TestApp.settle(tester, 20);
    final row = tester
        .getRect(find.text('from'))
        .expandToInclude(tester.getRect(find.text('E£ 35')));
    expect(row.center.dx, moreOrLessEquals(180, epsilon: 1));
    // A row over a photo is as tall as its button, its words beside it.
    Rect at(String id) =>
        tester.getRect(find.byKey(ValueKey('studio-node-$id')));
    expect(at('bar').height, 44);
    expect(at('bar').top, at('cover').top);
    expect(at('where').center.dy, at('button').center.dy);
    await tester.pumpWidget(const SizedBox());
    await TestApp.settle(tester, 2);
  });
}
