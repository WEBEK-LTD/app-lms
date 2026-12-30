import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/modules/school/widgets/studio_school_model.dart';
import 'package:yallapp/modules/school/widgets/studio_school_model_places.dart';
import 'package:yallapp/modules/shared/pages/content_blocks.dart'
    show pageClockProvider;

import '../support/fixtures.dart';
import '../support/test_app.dart';
import 'phase105_4_test.dart' show schoolApi, usePhone;

/// 312 The school as a model with the child's bus on its road, what the
/// child is doing now, and the homework, the fees and the news as things of
/// their own (Nakhla School's look D).
void main() {
  const parts = ['date', 'model', 'now', 'homework', 'fees', 'news'];

  Map<String, dynamic> home() => {
    ...appPageJson(blocks: []),
    'studio': {
      'body': {
        'id': 'root',
        'type': 'column',
        'children': [
          for (final s in parts)
            {
              'id': s,
              'type': 'school',
              'school': {'section': s},
            },
        ],
      },
    },
  };

  Map<String, dynamic> stop(int id, {bool passed = false}) => {
    'id': id,
    'name': 'Stop $id',
    'lat': 30.0,
    'lng': 31.2,
    'time': '07:1$id',
    'passed': passed,
  };

  Map<String, dynamic> bus({
    String trip = 'morning',
    String? mark,
    int? minutes,
  }) => {
    'trip': trip,
    'route': {'id': 1, 'name': 'Route 1', 'plate': 'ABC 123'},
    'stop': stop(3),
    'stops': [stop(1, passed: true), stop(2, passed: true), stop(3), stop(4)],
    'run': {
      'id': 70,
      'status': 'running',
      'started_at': '2026-11-02T05:00:00Z',
      'ended_at': null,
      'bus': null,
      'eta_minutes': minutes,
      'distance_m': null,
      'student': {'status': mark, 'boarded_at': null, 'off_at': null},
    },
  };

  Future<TestApp> open(
    WidgetTester tester, {
    Map<String, dynamic>? trip,
    bool signedIn = true,
    bool dark = false,
    double text = 1,
  }) async {
    usePhone(tester);
    tester.platformDispatcher
      ..platformBrightnessTestValue = dark ? Brightness.dark : Brightness.light
      ..textScaleFactorTestValue = text;
    addTearDown(tester.platformDispatcher.clearAllTestValues);
    final api = schoolApi()
      ..navigation = navigationJson(
        tabs: [
          navTabJson('home', 'Home', 'home', {
            'type': 'page',
            'page_slug': 'home',
          }),
          navTabJson('account', 'Me', 'person', {
            'type': 'screen',
            'screen': 'account',
          }),
        ],
      )
      ..pages = {'home': home()};
    if (trip != null) {
      api.childDay = {
        ...api.childDay,
        'bus': [trip],
      };
    }
    final app = TestApp(
      api: api,
      appType: AppType.school,
      signedIn: signedIn,
      guest: !signedIn,
      overrides: [
        pageClockProvider.overrideWithValue(() => DateTime(2026, 11, 2, 8, 10)),
      ],
    );
    await app.pump(tester);
    await TestApp.settle(tester, 20);
    return app;
  }

  double progress(WidgetTester tester) =>
      tester.widget<SchoolModel>(find.byType(SchoolModel)).progress;

  test('knows its parts, and leaves out one it does not know', () {
    final body = StudioNode.tryParse(home()['studio']['body'])!;
    expect(body.children.map((n) => n.school!.name), parts);
  });

  test('has every picture, small enough to come with the app', () {
    var bytes = 0;
    for (final name in [
      'model',
      'front',
      'homework',
      'homework_paint',
      'fees',
      'fees_paint',
      'news',
      for (var i = 0; i < schoolBusPlaces.length; i++)
        'bus_${i.toString().padLeft(2, '0')}',
    ]) {
      final file = File('assets/school3d/$name.webp');
      expect(file.existsSync(), isTrue, reason: name);
      bytes += file.lengthSync();
    }
    expect(schoolBusPlaces, hasLength(90));
    expect(bytes, lessThan(1700 * 1024));
  });

  test('the bus goes round the road once, to the gate', () {
    expect(schoolBusFrame(0), 34.5);
    expect(schoolBusFrame(1), closeTo(25.5, 0.001));
    expect(schoolBusFrame(2), schoolBusFrame(1));
    // It stands where one of its pictures is, never between two.
    for (final p in [0.0, 0.3, 0.62, 0.94, 1.0]) {
      final frame = schoolBusFrame(schoolBusStop(p));
      expect(frame, closeTo(frame.roundToDouble(), 1e-6));
    }
  });

  testWidgets('the bus on its way: where it is, and the minutes', (
    tester,
  ) async {
    await open(tester, trip: bus(minutes: 4));
    // Two of the three stops to the child's own.
    expect(progress(tester), closeTo(2.5 / 3, 0.001));
    expect(find.text('School bus · On its way'), findsOneWidget);
    expect(find.text('4'), findsOneWidget);
    expect(find.text('Follow the bus'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('on the bus in the morning it goes on to the school', (
    tester,
  ) async {
    await open(tester, trip: bus(mark: 'boarded'));
    expect(progress(tester), closeTo(2.5 / 5, 0.001));
    expect(find.text('Omar is on the bus'), findsOneWidget);
    expect(find.text('Route 1 · Stop 3 stop'), findsOneWidget);
  });

  testWidgets('no trip on: the bus parked, the lesson now, the real counts', (
    tester,
  ) async {
    await open(tester);
    expect(progress(tester), 1);
    expect(find.text('Now · Mathematics with Sara Adel'), findsOneWidget);
    expect(find.text('Omar checked in at 07:52'), findsOneWidget);
    expect(find.textContaining('homework due'), findsOneWidget);
    expect(find.textContaining('4,500.00'), findsOneWidget);
    // Another child.
    await tester.tap(find.byKey(const ValueKey('studio-school-switch-12')));
    await TestApp.settle(tester, 10);
    expect(find.text('Grade 3 B'), findsOneWidget);
  });

  testWidgets('signed out: the model and the things, nothing of a child', (
    tester,
  ) async {
    await open(tester, signedIn: false);
    expect(progress(tester), 1);
    expect(find.byKey(const ValueKey('studio-school-now')), findsNothing);
    expect(find.text('Homework'), findsOneWidget);
    expect(find.textContaining('homework due'), findsNothing);
  });

  testWidgets('fits large text in the dark', (tester) async {
    await open(tester, trip: bus(minutes: 12), dark: true, text: 1.6);
    expect(tester.takeException(), isNull);
  });
}
