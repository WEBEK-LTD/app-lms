import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/api/yallapp_api.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/data/paged_controller.dart';
import 'package:yallapp/core/l10n/l10n.dart';
import 'package:yallapp/core/routing/app_router.dart';
import 'package:yallapp/core/routing/paths.dart';
import 'package:yallapp/core/theme/app_theme.dart';
import 'package:yallapp/modules/lms/courses/sheet_catalog.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// The Studio review's leftovers: the contact sheet's switch shows the
/// open category, and the ledger's courses in progress count every page.
void main() {
  const parts = [
    Category(id: 1, name: 'Part 1', count: 4),
    Category(id: 2, name: 'Part 2', count: 3),
    Category(id: 3, name: 'Empty', count: 0),
    Category(id: 4, name: 'Part 3', count: 2),
    Category(id: 5, name: 'Part 4', count: 5),
  ];

  test('the switch: the first three with courses; the open one on it', () {
    List<int> ids(int? selected) =>
        sheetTags(parts, selected).map((c) => c.id).toList();
    expect(ids(null), [1, 2, 4]);
    expect(ids(2), [1, 2, 4]);
    // One past the first three takes the third's place.
    expect(ids(5), [1, 2, 5]);
    // One the app doesn't know: the switch as it was.
    expect(ids(99), [1, 2, 4]);
  });

  testWidgets('a category not on the switch lights none, never All', (
    tester,
  ) async {
    int? changed;
    Future<void> pump(int? selected) => tester.pumpWidget(
      MaterialApp(
        theme: buildAppTheme(
          primary: const Color(0xFF134A36),
          brightness: Brightness.light,
          template: AppTemplate.bold,
          fontFamily: 'Plus Jakarta Sans',
        ),
        locale: const Locale('en'),
        supportedLocales: const [Locale('en'), Locale('ar'), Locale('tr')],
        localizationsDelegates: AppLocalizations.localizationsDelegates,
        home: Scaffold(
          body: SheetSwitch(
            categories: parts.take(2).toList(),
            selected: selected,
            onChanged: (id) => changed = id,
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
                    matching: find.byWidgetPredicate(
                      (w) => w is Semantics && w.properties.button == true,
                    ),
                  )
                  .first,
            )
            .properties
            .selected ==
        true;

    await pump(2);
    expect(lit('All'), isFalse);
    expect(lit('Part 2'), isTrue);
    await pump(99);
    expect(lit('All'), isFalse);
    expect(lit('Part 1'), isFalse);
    expect(lit('Part 2'), isFalse);
    await pump(null);
    expect(lit('All'), isTrue);
    await tester.tap(find.text('Part 1'));
    expect(changed, 1);
  });

  test('a list counts every page: the total, else what is loaded', () {
    const one = PagedState<int>(items: [1, 2], total: 7, totalPages: 4);
    expect(one.count, 7);
    const none = PagedState<int>(items: [1, 2]);
    expect(none.count, 2);
  });

  testWidgets("the ledger's courses in progress: every page's", (tester) async {
    final api = _PagedMine();
    api.config['screens'] = {
      'account_menu': {'header': 'ledger', 'items': <Object>[]},
    };
    final app = TestApp(api: api, signedIn: true);
    await app.pump(tester);
    await TestApp.settle(tester, 10);
    app.container.read(appRouterProvider).go(Paths.account);
    await TestApp.settle(tester, 12);
    final tile = find.byKey(const ValueKey('account-ledger-in-progress'));
    expect(tile, findsOneWidget);
    expect(
      find.descendant(of: tile, matching: find.text('23')),
      findsOneWidget,
    );
  });
}

/// My courses on many pages: the first holds one course of 23.
class _PagedMine extends FakeApi {
  _PagedMine() : super(config: configJson());

  @override
  Future<Paged<MyCourse>> listMyCourses({
    MyCoursesStatus status = MyCoursesStatus.inProgress,
    int page = 1,
  }) async => Paged.fromJson({
    ...pageJson([myCourseJson()]),
    'total': 23,
    'total_pages': 23,
  }, MyCourse.fromJson);
}
