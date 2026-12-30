import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/models.dart';
import 'package:yallapp_business/core/routing/paths.dart';
import 'package:yallapp_business/core/theme/icons.dart';
import 'package:yallapp_business/features/realty/realty_fields.dart';
import 'package:yallapp_business/features/realty/realty_sheets.dart';
import 'package:yallapp_business/features/studio/studio_widgets.dart';

import '../support/nav.dart';
import '../support/realty.dart';
import '../support/test_app.dart';

/// 310.9 The office changed from the phone: a project with its photos,
/// prices, models and units, a property, a client, and a contract with the
/// money received.

Finder _field(String key) => find.byKey(ValueKey('field-$key'));

Future<void> _type(WidgetTester tester, String key, String value) async {
  await tester.ensureVisible(_field(key));
  await tester.enterText(_field(key), value);
  await settle(tester);
}

/// Presses [what], once it is on the screen and no message lies over it.
Future<void> _press(WidgetTester tester, Finder what) async {
  await tester.pump(const Duration(seconds: 6));
  await settle(tester);
  // A list builds what is on the screen: from its top, down to it.
  for (var i = 0; i < 20 && what.evaluate().isEmpty; i++) {
    await tester.drag(
      find.byType(ListView).last,
      Offset(0, i == 0 ? 4000 : -200),
    );
    await settle(tester);
  }
  await tester.ensureVisible(what);
  await settle(tester);
  await tapOn(tester, what);
}

Future<void> _save(WidgetTester tester) =>
    tapOn(tester, find.widgetWithText(BigButton, 'Save'));

Finder _dialog(String label) => find.descendant(
  of: find.byType(AlertDialog),
  matching: find.widgetWithText(FilledButton, label),
);

void main() {
  setUpAll(() async {
    if (shotsDir.isNotEmpty) await loadShotFonts();
  });

  testWidgets('a new project, with photos, and what is missing said', (
    tester,
  ) async {
    final app = await openRealty(tester, everyone: true);
    await go(tester, app, Paths.realtyOffice);
    await tapOn(tester, find.text('Add a project'));
    // Nothing written: the field says so.
    await _save(tester);
    expect(find.text('Needed.'), findsOneWidget);
    app.picker.chosen = [
      Uint8List.fromList([1]),
      Uint8List.fromList([1, 2]),
    ];
    await _press(tester, find.bySemanticsLabel('Add photos').first);
    expect(app.api.calls, contains('addRealtyPhoto:2'));
    // The second becomes the cover.
    await _press(tester, find.bySemanticsLabel('Photo 2'));
    await tapOn(tester, find.text('Make it the cover'));
    await _type(tester, 'name', 'Nile Towers');
    expect(find.text('Needed.'), findsNothing);
    await _type(tester, 'features', 'Pool\nGym');
    await _save(tester);
    expect(app.api.realtySaved.single, {
      'name': 'Nile Towers',
      'features': ['Pool', 'Gym'],
      'photos': ['new-2', 'new-1'],
    });
    // It opens, to go on with prices, models and units.
    expect(find.text('Nile Towers'), findsWidgets);
    expect(find.text('Make the units'), findsNothing);
    expect(find.text('Models'), findsOneWidget);
  });

  testWidgets('a project: shown or not, prices, models, and deleted', (
    tester,
  ) async {
    final app = await openRealty(tester, everyone: true);
    await go(tester, app, Paths.realtyOffice);
    await push(tester, app, Paths.realtyProject('5'));
    await tapOn(tester, find.byType(Switch));
    expect(app.api.calls, contains('showRealtyProject:5:false'));

    await _press(tester, find.text('Prices and payment'));
    expect(find.text('33,000'), findsOneWidget);
    await _type(tester, 'price.per_metre', '35,000');
    await _press(tester, find.widgetWithText(PickPill, 'All at once'));
    await _save(tester);
    expect(app.api.realtySaved.last, {
      'price': {'per_metre': '35,000', 'floor_percent': '1'},
      'plan': null,
    });

    await _press(tester, find.text('Models'));
    await _type(tester, '1:area', '170');
    await _press(tester, find.byTooltip('Remove').first);
    await _press(tester, find.text('Add a model'));
    await _save(tester);
    expect(app.api.realtySaved.last['models'], [
      {
        'id': 2,
        'name': 'Model B',
        'area': '170',
        'bedrooms': '3',
        'bathrooms': '2',
        'photos': <String>[],
      },
      {
        'id': null,
        'name': 'B',
        'area': '',
        'bedrooms': '',
        'bathrooms': '',
        'photos': <String>[],
      },
    ]);

    await _press(tester, find.text('Delete the project'));
    await tapOn(tester, _dialog('Delete'));
    expect(app.api.calls, contains('deleteRealtyProject:5'));
    expect(find.text('Add a project'), findsOneWidget);
  });

  testWidgets('units are made at once, but not over a client\'s', (
    tester,
  ) async {
    final app = await openRealty(tester, everyone: true);
    await push(tester, app, Paths.realtyProject('6'));
    await _press(tester, find.text('Units: 0'));
    expect(find.text('10 units will be made'), findsOneWidget);
    await _type(tester, '0:floors', '٦');
    await _press(tester, find.text('Another building'));
    await _press(tester, find.text('Another home'));
    // Six floors in each of two buildings, three homes on each.
    await tapOn(tester, find.text('36 units will be made'));
    expect(app.api.realtySaved.single, {
      'buildings': [
        {'name': 'Building A', 'floors': 6},
        {'name': 'Building B', 'floors': 6},
      ],
      'slots': [null, null, null],
      'first_floor': 1,
    });

    await push(tester, app, Paths.realtyProject('5'));
    await _press(tester, find.text('Make them again'));
    expect(find.textContaining('Some units are reserved'), findsOneWidget);
    expect(find.textContaining('will be made'), findsNothing);
  });

  testWidgets('a unit is changed, and a property added', (tester) async {
    final app = await openRealty(tester, everyone: true);
    await push(tester, app, Paths.realtyUnits('5', 'Nasma New Cairo'));
    await tapOn(tester, find.text('Unit A-702'));
    await _type(tester, 'price', '4,900,000');
    await _press(tester, find.widgetWithText(OnOff, 'Put on hold'));
    await _save(tester);
    expect(app.api.calls, contains('saveRealtyUnit:702'));
    expect(app.api.realtySaved.last, {'price': '4,900,000', 'held': true});
    // A client's unit isn't deleted or put on hold; the client is one press.
    await tapOn(tester, find.text('Unit B-304'));
    expect(find.text('Put on hold'), findsNothing);
    expect(find.widgetWithText(BigButton, 'Delete'), findsNothing);
    await _press(tester, find.text('Open the client'));
    expect(find.text('Mona Samir'), findsWidgets);

    await push(tester, app, Paths.realtyUnits('none', 'Separate properties'));
    await tapOn(tester, find.text('Add a property'));
    await _type(tester, 'title', 'Garden villa');
    await _type(tester, 'code', 'V-1');
    await _press(tester, find.widgetWithText(PickPill, 'For rent'));
    await _save(tester);
    expect(app.api.realtySaved.last, {
      'code': 'V-1',
      'title': 'Garden villa',
      'purpose': 'rent',
    });
  });

  testWidgets('leaving a form asks when something was written', (tester) async {
    final app = await openRealty(tester, everyone: true);
    await push(tester, app, Paths.realtyUnits('5', 'Nasma New Cairo'));
    await tapOn(tester, find.text('Unit A-702'));
    await tapOn(tester, find.byType(BackButton));
    expect(find.text('Unit A-702'), findsOneWidget);
    await tapOn(tester, find.text('Unit A-702'));
    await _type(tester, 'price', '1');
    await tapOn(tester, find.byType(BackButton));
    expect(find.text('Leave without saving?'), findsOneWidget);
    await tapOn(tester, _dialog('Leave'));
    expect(app.api.realtySaved, isEmpty);
    expect(find.text('Unit A-702'), findsOneWidget);
  });

  testWidgets('a client is changed, then deleted by the office', (
    tester,
  ) async {
    final app = await openRealty(tester, everyone: true);
    await go(tester, app, Paths.realty);
    await push(tester, app, Paths.realtyClient('1'));
    await tapOn(tester, find.byTooltip('Change their details'));
    await _type(tester, 'name', 'Sara Adel Ali');
    await _type(tester, 'budget_max', '6,000,000');
    await _save(tester);
    expect(app.api.realtySaved.single, {
      'name': 'Sara Adel Ali',
      'wish': {'budget_max': '6,000,000'},
    });
    expect(find.text('Sara Adel Ali'), findsWidgets);
    await tapOn(tester, find.byTooltip('Change their details'));
    await _press(tester, find.text('Delete the client'));
    await tapOn(tester, _dialog('Delete'));
    expect(app.api.calls, contains('deleteRealtyClient:1'));
    expect(find.text('Sara Adel Ali'), findsNothing);
  });

  testWidgets('a contract is written, changed, sent, signed and paid', (
    tester,
  ) async {
    final app = await openRealty(tester, everyone: true);
    await push(tester, app, Paths.realtyClient('2'));
    await _press(tester, find.text('Write a contract'));
    await _type(tester, 'down', '500,000');
    await _press(tester, find.widgetWithText(PickPill, '6 months'));
    await _save(tester);
    expect(app.api.realtySaved.single, {'down': '500,000', 'every': 6});
    // The contract opens as a draft.
    expect(find.text('C-0009'), findsOneWidget);
    await _press(tester, find.text('Change the contract'));
    await _type(tester, 'years', '5');
    await _save(tester);
    expect(app.api.realtySaved.last, {'years': '5'});
    await _press(tester, find.text("Send to the client's app"));
    expect(find.text("Send to the client's app"), findsNothing);
    await _press(tester, find.text('Signed on paper'));
    expect(find.widgetWithText(TextField, 'Omar Fathy'), findsOneWidget);
    await tapOn(tester, find.widgetWithText(FilledButton, 'Confirm').last);
    expect(app.api.calls, contains('stepRealtyContract:9:sign'));

    final received = find.widgetWithText(TextButton, 'Mark as received');
    await _press(tester, find.text('Payments'));
    await _press(tester, received.at(0));
    await tapOn(tester, _dialog('Mark as received'));
    expect(app.api.calls, contains('markRealtyPayment:9:1:true'));
    await _press(tester, find.text('Mark as paid to them'));
    expect(app.api.calls, contains('stepRealtyContract:9:commission_paid'));
    await _press(tester, find.text('Cancel the contract'));
    await tapOn(tester, _dialog('Cancel the contract'));
    expect(app.api.calls, contains('stepRealtyContract:9:cancel'));
  });

  testWidgets('an agent without the catalog only reads projects and money', (
    tester,
  ) async {
    final app = await openRealty(
      tester,
      access: const AppAccess(
        role: TeamRole.staff,
        areas: ['messages'],
        license: false,
        team: false,
        settings: false,
      ),
    );
    await go(tester, app, Paths.realtyOffice);
    expect(find.text('Nasma New Cairo'), findsOneWidget);
    expect(find.text('Add a project'), findsNothing);
    expect(find.text('Change the project'), findsNothing);
    await push(tester, app, Paths.realtyUnits('5', 'Nasma New Cairo'));
    expect(find.text('Add a unit'), findsNothing);
    await tapOn(tester, find.text('Unit A-702'));
    expect(app.api.calls, isNot(contains('realtyUnit:702')));
    await push(tester, app, Paths.realtyContract('7'));
    expect(find.text('Mark as received'), findsNothing);
    expect(find.text('Cancel the contract'), findsNothing);
  });

  testWidgets('the forms in Arabic', (tester) async {
    final app = await openRealty(tester, language: 'ar', everyone: true);
    await go(tester, app, Paths.realtyOffice);
    await shot(tester, 'e0-projects');
    await push(tester, app, Paths.realtyProject('5'));
    await shot(tester, 'e1-project');
    await _press(tester, find.text('التفاصيل والصور'));
    await shot(tester, 'e2-details');
    await tapOn(tester, find.byType(BackButton));
    await _press(tester, find.text('الأسعار وطريقة الدفع'));
    await shot(tester, 'e3-prices');
    await tapOn(tester, find.byType(BackButton));
    await _press(tester, find.text('النماذج'));
    await shot(tester, 'e4-models');
    await tapOn(tester, find.byType(BackButton));
    await push(tester, app, Paths.realtyProject('6'));
    await _press(tester, find.text('الوحدات: 0'));
    await shot(tester, 'e5-units');
    await tapOn(tester, find.byType(BackButton));
    await push(tester, app, Paths.realtyUnits('5', 'نسمة القاهرة الجديدة'));
    await tapOn(tester, find.text('وحدة A-702'));
    await shot(tester, 'e6-unit');
    await tapOn(tester, find.byType(BackButton));
    await push(tester, app, Paths.realtyClient('2'));
    await tapOn(tester, find.byTooltip('عدّل بياناته'));
    await shot(tester, 'e7-client');
    await tapOn(tester, find.byType(BackButton));
    await _press(tester, find.text('اكتب عقد'));
    await shot(tester, 'e8-terms');
    await tapOn(tester, find.text('حفظ'));
    await shot(tester, 'e9-draft');
    await push(tester, app, Paths.realtyContract('7'));
    await tester.drag(down(), const Offset(0, -500));
    await settle(tester);
    await shot(tester, 'e10-money');
  });

  for (final (language, scale) in [('en', 1.0), ('de', 1.0), ('ar', 1.5)]) {
    testWidgets('a small phone lays out ($language)', (tester) async {
      tester.platformDispatcher.textScaleFactorTestValue = scale;
      addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
      final app = await openRealty(
        tester,
        language: language,
        everyone: true,
        size: const Size(320, 568),
      );
      Future<void> through() async {
        for (var i = 0; i < 3; i++) {
          await tester.drag(down(), const Offset(0, -500));
          await settle(tester);
        }
        expect(tester.takeException(), isNull);
      }

      Future<void> leave() => tapOn(tester, find.byType(BackButton));
      await push(tester, app, Paths.realtyProject('5'));
      await through();
      for (final part in [
        AppIcons.draft,
        AppIcons.sales,
        AppIcons.catalog,
        AppIcons.listings,
      ]) {
        // The one without units, so every form opens.
        await push(tester, app, Paths.realtyProject('6'));
        await _press(
          tester,
          find.descendant(
            of: find.byWidgetPredicate((w) => w is Box && w.onTap != null),
            matching: find.byIcon(part),
          ),
        );
        await through();
        await leave();
        await leave();
      }
      await push(tester, app, Paths.realtyUnits('5', 'Nasma New Cairo'));
      await tapOn(tester, find.textContaining('A-702'));
      await through();
      await leave();
      await push(tester, app, Paths.realtyClient('2'));
      await tapOn(tester, find.byType(IconButton).first);
      await through();
    });
  }
}
