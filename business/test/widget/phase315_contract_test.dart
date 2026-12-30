import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/api_exception.dart';
import 'package:yallapp_business/core/api/fake_owner_api.dart';
import 'package:yallapp_business/core/api/models.dart';
import 'package:yallapp_business/core/routing/paths.dart';

import '../support/nav.dart';
import '../support/test_app.dart';

/// 315 The contract with Yallapp: a week with the app as usual, then the app
/// opens only to it; signing it; and who signed, for the team.
void main() {
  Finder key(String name) => find.byKey(ValueKey(name));

  Future<void> sign(WidgetTester t, TestApp app) async {
    await tapOn(t, key('contract-sign'));
    await tapOn(t, key('contract-send-code'));
    await t.enterText(key('contract-code'), '111111');
    await tapOn(t, key('contract-verify'));
    expect(find.text("That code isn't right."), findsOneWidget);
    // Typed on an Arabic keyboard.
    await t.enterText(key('contract-code'), '٢٤٦٨١٠');
    await tapOn(t, key('contract-verify'));
    await tapOn(t, key('contract-send'));
    expect(find.text('Write your role.'), findsOneWidget);
    expect(find.text('Draw your signature.'), findsOneWidget);
    await t.enterText(key('contract-role'), 'Owner');
    await t.timedDragFrom(
      t.getTopLeft(key('contract-pad')) + const Offset(60, 50),
      const Offset(120, 40),
      const Duration(milliseconds: 300),
    );
    await tapOn(t, key('contract-agree'));
    await t.ensureVisible(key('contract-send'));
    await t.runAsync(() async {
      await t.tap(key('contract-send'));
      await Future<void>.delayed(const Duration(milliseconds: 600));
    });
    await settle(t);
  }

  testWidgets('within the week it can wait, and Today reminds', (t) async {
    final app = TestApp(api: FakeOwnerApi()..addContract(daysLeft: 5));
    await app.pump(t);
    // It opens by itself once.
    expect(find.text('Yallapp makes and runs the app.'), findsOneWidget);
    expect(find.text('5 days left'), findsOneWidget);
    await tapOn(t, key('contract-later'));
    expect(key('contract-card'), findsOneWidget);
    await go(t, app, Paths.orders);
    expect(find.text('Orders'), findsWidgets);
    await go(t, app, Paths.today);
    expect(key('contract-card'), findsOneWidget);
    await tapOn(t, key('contract-card'));
    await sign(t, app);
    final sent = app.api.signedContract!;
    expect(sent.title, 'Owner');
    expect(sent.name, 'Layla Haddad');
    expect(sent.proof, 'proof-1');
    expect(sent.contentHash, 'hash-1');
    expect(sent.image, startsWith('data:image/png;base64,iVBOR'));
    expect(key('contract-card'), findsNothing);
    await push(t, app, Paths.contract);
    await tapOn(t, find.text('Open the signed copy'));
    expect(app.opened.single, contains('/api/in-app/contract'));
  });

  testWidgets('after the week the app opens only to it, until signed', (
    t,
  ) async {
    final app = TestApp(api: FakeOwnerApi()..addContract(daysLeft: -1));
    await app.pump(t);
    expect(key('contract-later'), findsNothing);
    await go(t, app, Paths.orders);
    expect(find.text('The week is over'), findsOneWidget);
    // A push can't open anything else either.
    await push(t, app, Paths.order(1042));
    expect(find.text('The week is over'), findsOneWidget);
    expect(find.text('Sign out'), findsOneWidget);
    await sign(t, app);
    expect(find.text('The week is over'), findsNothing);
    await go(t, app, Paths.orders);
    expect(find.text('Orders'), findsWidgets);
  });

  testWidgets('without a connection the last day known still counts', (
    t,
  ) async {
    final api = FakeOwnerApi();
    api.failOn['contract'] = const ApiException(code: ApiException.network);
    final app = TestApp(
      api: api,
      preferences: {
        'yb.contract_due': DateTime.now()
            .subtract(const Duration(days: 1))
            .toUtc()
            .toIso8601String(),
      },
    );
    await app.pump(t);
    expect(find.text('Try again'), findsOneWidget);
    await tapOn(t, find.text('Try again'));
    // Signed on the website meanwhile.
    expect(find.text('Try again'), findsNothing);
    await go(t, app, Paths.orders);
    expect(find.text('Orders'), findsWidgets);
  });

  testWidgets('the people of the team are not asked', (t) async {
    final api = FakeOwnerApi()
      ..addContract(daysLeft: -1)
      ..businesses = const [
        Business(
          id: 'b-1',
          name: 'Shawarma House',
          role: TeamRole.manager,
          state: AccountState.active,
        ),
      ]
      ..joinAs(TeamRole.manager);
    final app = TestApp(api: api);
    await app.pump(t);
    await go(t, app, Paths.orders);
    expect(find.text('The week is over'), findsNothing);
  });

  testWidgets("Yallapp's team sees who agreed and who didn't", (t) async {
    final app = TestApp(team: true, signedIn: false);
    await app.pump(t);
    await go(t, app, TeamPaths.work);
    await tapOn(t, find.text('Contracts'));
    expect(find.text('Agreed (1)'), findsOneWidget);
    expect(find.textContaining('Layla Haddad'), findsOneWidget);
    await tapOn(t, find.text('Late (1)'));
    expect(find.textContaining('Layla Haddad'), findsOneWidget);
    expect(find.textContaining('Hana Omar'), findsNothing);
  });

  testWidgets('it reads in its own language, sideways too', (t) async {
    final app = TestApp(
      api: FakeOwnerApi()..addContract(language: 'ar'),
      language: 'tr',
    );
    await app.pump(t, size: const Size(844, 390), pixelRatio: 1);
    expect(find.text('Onayla ve imzala'), findsOneWidget);
    await tapOn(t, key('contract-sign'));
    await tapOn(t, key('contract-send-code'));
    expect(key('contract-code'), findsOneWidget);
  });
}
