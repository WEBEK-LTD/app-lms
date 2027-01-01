import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/fake_staff_api.dart';
import 'package:yallapp_business/core/routing/paths.dart';
import 'package:yallapp_business/core/routing/router.dart';

import '../support/nav.dart';
import '../support/test_app.dart';

/// 326 A client's app opened by the team as the client has it: its menu, a
/// list, an entry and its form, all of them still on that client's app.
void main() {
  Finder key(String name) => find.byKey(ValueKey(name));

  testWidgets('the client’s app is opened in the app and stays that app', (
    t,
  ) async {
    final app = TestApp(
      team: true,
      signedIn: false,
      staff: FakeStaffApi(role: 'owner'),
    );
    await app.pump(t, size: const Size(400, 860));
    String at() => app.container.read(routerProvider).state.uri.toString();
    final root = TeamPaths.asClient('app-9');

    await go(t, app, root);
    expect(app.staff.clientApps.toSet(), {'app-9'});
    await tapOn(t, key('kind-vehicles'));
    expect(at(), startsWith('$root/content/vehicles'));
    final row = find.byWidgetPredicate(
      (w) =>
          w.key is ValueKey<String> &&
          (w.key! as ValueKey<String>).value.startsWith('row-'),
    );
    expect(row, findsWidgets);
    await tapOn(t, row.first);
    expect(at(), startsWith('$root/content/vehicles/items/'));
    await tapOn(t, key('content-edit'));
    expect(at(), startsWith('$root/content/vehicles/form?item='));
    expect(app.staff.clientApps.toSet(), {'app-9'});
    expect(t.takeException(), isNull);
  });
}
