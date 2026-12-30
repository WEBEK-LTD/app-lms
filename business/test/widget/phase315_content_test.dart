import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/content_models.dart';
import 'package:yallapp_business/core/api/fake_owner_api.dart';
import 'package:yallapp_business/core/api/models.dart';
import 'package:yallapp_business/core/services/media_picker.dart';
import 'package:yallapp_business/core/routing/paths.dart';
import 'package:yallapp_business/features/content/content_fields.dart';

import '../support/nav.dart';
import '../support/test_app.dart';

final _png = base64Decode(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
);

/// 315 Everything an app holds, whatever its type: its lists, an entry in
/// full, adding, changing and deleting it, and the buttons.
void main() {
  TestApp showroom({String language = 'en'}) => TestApp(
    api: FakeOwnerApi()..addContentApps(),
    appId: FakeOwnerApi.showroomId,
    language: language,
  );
  Finder key(String name) => find.byKey(ValueKey(name));
  Finder input(String field) => find.descendant(
    of: key('field-$field'),
    matching: find.byType(TextField),
  );

  Future<void> enter(WidgetTester tester, Finder field, String text) async {
    await tester.ensureVisible(field);
    await tester.enterText(field, text);
    await tester.pump();
  }

  testWidgets('a type with no other tool has Manage as its tab', (t) async {
    final app = showroom();
    await app.pump(t);
    await t.tap(find.text('Manage'));
    await settle(t);
    expect(find.text('In your app'), findsOneWidget);
    expect(find.text('From your customers'), findsOneWidget);
    expect(find.text('Cars'), findsOneWidget);
    expect(find.text('Test drives'), findsOneWidget);
    expect(find.text('Showroom settings'), findsOneWidget);
  });

  testWidgets('an entry is shown whole, with its link and its facts', (
    t,
  ) async {
    final app = showroom();
    await app.pump(t);
    await push(t, app, Paths.contentList('vehicles'));
    expect(find.textContaining('Toyota Land Cruiser'), findsOneWidget);
    await tapOn(t, key('row-1'));
    expect(find.text('https://yallapp.com.tr/l/vehicles/1'), findsOneWidget);
    expect(find.text('One owner, serviced on time.'), findsOneWidget);
    expect(find.text('Sunroof'), findsOneWidget);
    await tapOn(t, find.byTooltip('Call'));
    await tapOn(t, find.byTooltip('Open in Maps'));
    await tapOn(t, find.text('Open').first);
    expect(app.opened, [
      'tel:+201001234567',
      startsWith('geo:30.0444,31.2357'),
      'https://yallapp.com.tr/l/vehicles/1',
    ]);
  });

  testWidgets('a new one is added with photos and opens', (t) async {
    final app = showroom();
    await app.pump(t);
    app.picker.chosen = [_png, _png];
    await push(t, app, Paths.contentList('vehicles'));
    await tapOn(t, key('content-add'));
    expect(find.text('Add a car'), findsOneWidget);

    // Nothing filled in: the server says what is missing, by its field.
    await tapOn(t, key('content-save'));
    expect(find.text('Fill this in.'), findsNWidgets(3));

    // Rented, not sold: another price is asked for.
    expect(input('daily'), findsNothing);
    await tapOn(t, key('field-listing'));
    await tapOn(t, key('option-rent'));
    expect(input('price'), findsNothing);
    await enter(t, input('daily'), '١٢٠٠');
    await enter(t, input('make'), 'Honda');
    await enter(t, input('model'), 'Civic');
    await tapOn(t, key('check-camera'));
    await enter(
      t,
      input(''),
      'https://www.google.com/maps/place/X/@30.05,31.24,17z',
    );
    await tapOn(t, key('add-extras'));
    await enter(t, input('extras-0-name'), 'Baby seat');
    await tapOn(t, key('add-photos'));
    await tapOn(t, find.text('Choose from the gallery'));
    expect(app.picker.sources, [PickSource.gallery]);
    await tapOn(t, find.byTooltip('Remove the photo').hitTestable().first);
    await tapOn(t, key('content-save'));

    final sent = app.api.lastContent!;
    expect(sent.values, containsPair('daily', '1200'));
    expect(sent.values, containsPair('camera', 'on'));
    expect(sent.values, containsPair('lat', '30.05'));
    expect(sent.values, containsPair('lng', '31.24'));
    expect(sent.rows['extras'], [
      {'name': 'Baby seat'},
    ]);
    expect(sent.pictures['photos']!.added, hasLength(1));
    // Its page, from the list it was added in.
    expect(find.text('Honda Civic'), findsOneWidget);
    expect(key('content-edit'), findsOneWidget);
    await t.pageBack();
    await settle(t);
    expect(key('row-100'), findsOneWidget);
  });

  testWidgets('one is changed, and leaving asks before losing it', (t) async {
    final app = showroom();
    await app.pump(t);
    await push(t, app, Paths.contentItem('vehicles', '1'));
    await tapOn(t, key('content-edit'));
    await enter(t, input('model'), 'Prado');
    await t.pageBack();
    await settle(t);
    expect(find.text('Leave without saving?'), findsOneWidget);
    await tapOn(t, find.text('Cancel'));
    await tapOn(t, key('content-save'));
    expect(find.text('Toyota Prado'), findsWidgets);
    // What the form doesn't change stays.
    expect(app.api.lastContent!.values, containsPair('sunroof', 'on'));
  });

  testWidgets('one is deleted after asking', (t) async {
    final app = showroom();
    await app.pump(t);
    await push(t, app, Paths.contentList('vehicles'));
    await tapOn(t, key('row-2'));
    await tapOn(t, key('content-delete'));
    await tapOn(t, find.text('Delete'));
    expect(key('row-2'), findsNothing);
    expect(key('row-1'), findsOneWidget);
  });

  testWidgets('they are searched, filtered and put in order', (t) async {
    final app = showroom();
    await app.pump(t);
    await push(t, app, Paths.contentList('vehicles'));
    await tapOn(t, key('content-order'));
    await tapOn(t, key('down-1'));
    expect(app.api.calls, contains('moveContent'));
    expect(
      t.getTopLeft(key('row-2')).dy,
      lessThan(t.getTopLeft(key('row-1')).dy),
    );
    await tapOn(t, key('content-search'));
    await t.enterText(key('content-search-field'), 'rio');
    await t.pump(const Duration(milliseconds: 400));
    await settle(t);
    expect(key('row-1'), findsNothing);
    expect(key('row-2'), findsOneWidget);
    await tapOn(t, find.byTooltip('Close search'));
    await t.pump(const Duration(milliseconds: 400));
    await settle(t);
    await tapOn(t, find.text('Sold'));
    expect(find.text('Nothing found'), findsOneWidget);
  });

  testWidgets('a button asks for what it needs', (t) async {
    final app = showroom();
    await app.pump(t);
    await push(t, app, Paths.contentItem('test-drives', '31'));
    await tapOn(t, key('act-confirm'));
    await tapOn(t, key('content-act-send'));
    expect(find.text('Write your answer.'), findsOneWidget);
    await enter(t, input('reply'), 'See you at five');
    await tapOn(t, key('content-act-send'));
    expect(find.text('Your answer was sent.'), findsOneWidget);
    expect(find.text('Confirmed'), findsOneWidget);
    expect(find.text('See you at five'), findsOneWidget);
  });

  testWidgets('what belongs to an entry is under it', (t) async {
    final app = TestApp(
      api: FakeOwnerApi()..addContentApps(),
      appId: FakeOwnerApi.travelId,
    );
    await app.pump(t);
    await push(t, app, Paths.contentItem('hotels', '7'));
    await tapOn(t, key('child-rooms'));
    expect(find.textContaining('Sea view'), findsOneWidget);
    await tapOn(t, key('content-add'));
    await enter(t, input('name'), 'Suite');
    await tapOn(t, key('content-save'));
    expect(find.text('Suite'), findsWidgets);
    await t.pageBack();
    await settle(t);
    await t.pageBack();
    await settle(t);
    expect(find.text('2'), findsOneWidget);
  });

  testWidgets('a page of settings is saved and stays open', (t) async {
    final app = showroom();
    await app.pump(t);
    await push(t, app, Paths.contentSettings('showroom-settings'));
    await enter(t, input('name'), 'Nile Motors');
    await tapOn(t, key('content-save'));
    expect(find.text('Saved'), findsOneWidget);
    expect(find.text('Nile Motors'), findsOneWidget);
    await t.pageBack();
    await settle(t);
    expect(find.text('Leave without saving?'), findsNothing);
  });

  testWidgets('a list and its entry side by side on a tablet', (t) async {
    final app = showroom(language: 'ar');
    await app.pump(t, size: const Size(1180, 820), pixelRatio: 1);
    expect(find.byType(NavigationRail), findsOneWidget);
    await push(t, app, Paths.contentList('vehicles'));
    await tapOn(t, key('row-1'));
    expect(key('row-2'), findsOneWidget);
    expect(find.text('One owner, serviced on time.'), findsOneWidget);
    await tapOn(t, key('content-delete'));
    await tapOn(t, find.text('حذف'));
    expect(key('row-1'), findsNothing);
    expect(find.text('One owner, serviced on time.'), findsNothing);
  });

  testWidgets('a phone turned sideways has the tabs at the side', (t) async {
    final app = showroom();
    await app.pump(t, size: const Size(860, 400), pixelRatio: 1);
    expect(find.byType(NavigationRail), findsOneWidget);
    expect(find.byType(NavigationBar), findsNothing);
    await t.tap(find.text('Manage'));
    await settle(t);
    expect(find.text('Cars'), findsOneWidget);
  });

  testWidgets('homes open whole from their own tab, and one is added', (
    t,
  ) async {
    final api = FakeOwnerApi();
    api
      ..apps = const [
        AppSummary(
          id: FakeOwnerApi.homesId,
          name: 'Homes',
          type: 'real_estate',
          typeName: 'Real estate',
          backend: 'hosted',
          state: AccountState.active,
          features: AppFeatures(listings: true, content: true),
        ),
      ]
      ..contentKindsOf[FakeOwnerApi.homesId] = [
        FakeKind(
          id: 'listings',
          label: 'Listings',
          icon: 'home',
          addLabel: 'Add a home',
          title: const ['title'],
          fields: const [
            ContentField(name: 'title', kind: FieldKind.text, label: 'Title'),
          ],
          entries: [
            for (final l in await api.listings(FakeOwnerApi.homesId))
              FakeEntry('${l.id}')..values['title'] = 'Whole ${l.title}',
          ],
        ),
      ];
    final app = TestApp(api: api, appId: FakeOwnerApi.homesId);
    await app.pump(t);
    await go(t, app, Paths.catalog);
    final first = (await api.listings(FakeOwnerApi.homesId)).first;
    await tapOn(t, find.text(first.title));
    expect(find.text('Whole ${first.title}'), findsWidgets);
    await t.pageBack();
    await settle(t);
    await tapOn(t, key('catalog-add-listings'));
    expect(find.text('Add a home'), findsOneWidget);
  });

  test('a place is read from what is pasted', () {
    expect(placeIn('30.0444, 31.2357'), ('30.0444', '31.2357'));
    expect(placeIn('٣٠٫٠٤٤٤, ٣١٫٢٣٥٧'), ('30.0444', '31.2357'));
    expect(placeIn('https://maps.google.com/?q=30.1,31.2'), ('30.1', '31.2'));
    expect(
      placeIn('https://www.google.com/maps/@1,2,3z/data=!3d30.5!4d-31.5'),
      ('30.5', '-31.5'),
    );
    expect(placeIn('https://maps.app.goo.gl/abc'), null);
    expect(placeIn('99.1, 31.2'), null);
  });
}
