import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/api/yallapp_api.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/routing/app_router.dart';
import 'package:yallapp/core/routing/paths.dart';
import 'package:yallapp/core/theme/palette.dart';
import 'package:yallapp/l10n/app_localizations.dart';
import 'package:yallapp/modules/lms/courses/sheet_catalog.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// 258 B The contact sheet catalog (`Config.screens.looks.catalog`
/// `sheet`, Bedo Pro's Courses): the search line, the academy's first
/// categories on a switch, the first course wide with its kicker and facts,
/// the others as postcards with their category's tag and the enrolled
/// tick; and a look's own day colours (`Appearance.light_background`,
/// `light_surface`, `light_link`).
class _SheetApi extends FakeApi {
  _SheetApi();

  static const part1 = {'id': 1, 'name': 'Part 1', 'count': 1};
  static const part2 = {'id': 2, 'name': 'Part 2', 'count': 2};

  @override
  Future<List<Category>> listCategories() async => [
    Category.fromJson(part1),
    Category.fromJson(part2),
  ];

  @override
  Future<Paged<CourseSummary>> listCourses(CourseQuery query) async {
    final all = [
      {
        ...courseSummaryJson(id: 101, title: 'Three-week technical course'),
        'enrolled': true,
        'badge': 'bestseller',
        'categories': [part2],
        'subtitle': 'Onsite · Melbourne & Parramatta',
      },
      {
        ...courseSummaryJson(id: 102, title: 'Skilled OSCE course'),
        'categories': [part2],
        'subtitle': 'Onsite · 1.5 days',
      },
      {
        ...courseSummaryJson(id: 106, title: 'Endodontics I'),
        'enrolled': true,
        'categories': [part1],
      },
    ];
    return Paged.fromJson(
      pageJson([
        for (final c in all)
          if (query.category == null ||
              (c['categories'] as List).any(
                (k) => (k as Map)['id'] == query.category,
              ))
            c,
      ]),
      CourseSummary.fromJson,
    );
  }
}

void main() {
  test('a course summary reads its categories and line; older ones none', () {
    final course = CourseSummary.fromJson({
      ...courseSummaryJson(),
      'categories': [
        {'id': 2, 'name': 'Part 2', 'count': 5},
      ],
      'subtitle': 'Onsite · 1.5 days',
    });
    expect(course.categories.single.name, 'Part 2');
    expect(course.subtitle, 'Onsite · 1.5 days');
    final old = CourseSummary.fromJson(courseSummaryJson());
    expect(old.categories, isEmpty);
    expect(old.subtitle, isNull);
    expect(
      StudioScreens.fromJson({
        'looks': {'catalog': 'sheet'},
      })!.has(ScreenLookKey.catalogSheet),
      isTrue,
    );
    expect(
      StudioScreens.fromJson({
        'looks': {'catalog': 'explore'},
      })!.has(ScreenLookKey.catalogSheet),
      isFalse,
    );
  });

  test('258 C the ledger account top and the band system look', () {
    final screens = StudioScreens.fromJson({
      'account_menu': {'header': 'ledger', 'items': <Object>[]},
      'system': {'look': 'band'},
    })!;
    expect(screens.accountMenu?.header, AccountMenuHeader.ledger);
    expect(screens.system?.look, SystemLook.band);
  });

  test("a list's entry: its part, whether enrolled, its line; binds", () {
    final item = PageItem.fromJson({
      'source': 'courses',
      'id': '101',
      'title': 'Three-week technical course',
      'tag': 'Part 2',
      'enrolled': true,
      'line': 'Onsite · Melbourne & Parramatta',
    });
    expect(item.tag, 'Part 2');
    expect(item.enrolled, isTrue);
    expect(item.line, 'Onsite · Melbourne & Parramatta');
    final old = PageItem.fromJson({
      'source': 'courses',
      'id': '1',
      'title': 'Old',
    });
    expect([old.tag, old.enrolled, old.line], [null, false, null]);
    for (final bind in ['tag', 'enrolled', 'line']) {
      expect(
        StudioNode.tryParse({'id': 'n', 'type': 'text', 'bind': bind})!.bind,
        StudioBind.values.byName(bind),
      );
    }
  });

  testWidgets('the contact sheet: switch, lead, postcards with tags and '
      'ticks; a part on the switch narrows it', (tester) async {
    final api = _SheetApi();
    api.config['screens'] = {
      'looks': {'catalog': 'sheet'},
    };
    final app = TestApp(api: api, signedIn: true);
    await app.pump(tester);
    await TestApp.settle(tester, 10);
    app.container.read(appRouterProvider).go(Paths.courses);
    await TestApp.settle(tester, 12);

    expect(find.byKey(const ValueKey('sheet-search')), findsOneWidget);
    expect(find.byKey(const ValueKey('sheet-switch')), findsOneWidget);
    expect(find.text('Part 1'), findsWidgets);
    // The first course wide: most chosen, its line, its name.
    expect(find.byKey(const ValueKey('sheet-lead')), findsOneWidget);
    expect(
      find.textContaining('ONSITE · MELBOURNE', findRichText: true),
      findsOneWidget,
    );
    expect(
      find.textContaining('MOST CHOSEN', findRichText: true),
      findsOneWidget,
    );
    // The others as postcards: their part's tag, the enrolled tick.
    await tester.drag(find.byType(Scrollable).first, const Offset(0, -500));
    await TestApp.settle(tester, 6);
    expect(find.byKey(const ValueKey('sheet-postcard-102')), findsOneWidget);
    expect(find.byKey(const ValueKey('sheet-tag-102')), findsOneWidget);
    expect(find.byKey(const ValueKey('sheet-enrolled-106')), findsOneWidget);
    expect(find.byKey(const ValueKey('sheet-enrolled-102')), findsNothing);

    // Part 1 only.
    await tester.drag(find.byType(Scrollable).first, const Offset(0, 800));
    await TestApp.settle(tester, 6);
    await tester.tap(find.text('Part 1').first);
    await TestApp.settle(tester, 10);
    expect(find.text('Endodontics I'), findsOneWidget);
    expect(find.text('Skilled OSCE course'), findsNothing);
  });

  test("a look's own day: the paper page, lines from the main colour, its "
      'links', () {
    const navy = Color(0xFF0A2A47);
    final day = AppPalette.build(
      primary: navy,
      brightness: Brightness.light,
      template: AppTemplate.minimal,
      secondary: const Color(0xFFD4202B),
      lightBackground: const Color(0xFFF4F7FA),
      lightSurface: Colors.white,
      lightLink: const Color(0xFF2F6EA3),
    );
    expect(day.background, const Color(0xFFF4F7FA));
    expect(day.surface, Colors.white);
    expect(day.link, const Color(0xFF2F6EA3));
    // The lines: the main colour, faintly, over white (no warm beige).
    expect(day.border.b, greaterThan(day.border.r));
    expect(day.text, navy);
    // Without them, as before.
    final plain = AppPalette.build(
      primary: navy,
      brightness: Brightness.light,
      template: AppTemplate.minimal,
    );
    expect(plain.background, isNot(const Color(0xFFF4F7FA)));
    // By night they change nothing.
    final night = AppPalette.build(
      primary: navy,
      brightness: Brightness.dark,
      template: AppTemplate.minimal,
      lightBackground: const Color(0xFFF4F7FA),
    );
    expect(night.background, isNot(const Color(0xFFF4F7FA)));
  });

  testWidgets('258 the switch lights only the category chosen, never All for '
      'one chosen elsewhere', (tester) async {
    final palette = AppPalette.build(
      primary: const Color(0xFF0A2A47),
      brightness: Brightness.light,
      template: AppTemplate.minimal,
    );
    Future<void> pump(int? selected) => tester.pumpWidget(
      MaterialApp(
        theme: ThemeData(extensions: [palette]),
        localizationsDelegates: AppLocalizations.localizationsDelegates,
        supportedLocales: AppLocalizations.supportedLocales,
        home: Scaffold(
          body: SheetSwitch(
            categories: const [
              Category(id: 1, name: 'Part 1', count: 2),
              Category(id: 2, name: 'Part 2', count: 3),
            ],
            selected: selected,
            onChanged: (_) {},
          ),
        ),
      ),
    );
    bool lit(String name) =>
        tester
            .widget<Semantics>(
              find
                  .ancestor(
                    of: find.text(name),
                    matching: find.byType(Semantics),
                  )
                  .first,
            )
            .properties
            .selected ==
        true;
    await pump(null);
    expect(lit('All'), isTrue);
    await pump(2);
    expect(lit('Part 2'), isTrue);
    expect(lit('All'), isFalse);
    await pump(9);
    expect(lit('All'), isFalse);
    expect(lit('Part 1'), isFalse);
    expect(lit('Part 2'), isFalse);
  });
}
