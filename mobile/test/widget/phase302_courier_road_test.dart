// 302 Yallapp Courier's own screens at work: going on and off duty, taking a
// job, sliding each step, the end of a delivery, the courier's days, and
// what an older server or a phone without motion gets.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart' hide Device;
import 'package:yallapp/core/routing/app_router.dart';
import 'package:yallapp/modules/courier_hub/data/courier_hub.dart';
import 'package:yallapp/modules/courier_hub/road/road_data.dart';
import 'package:yallapp/modules/courier_hub/road/road_map.dart';
import 'package:yallapp/modules/courier_hub/road/road_now_screen.dart';
import 'package:yallapp/modules/courier_hub/road/road_shell.dart';
import 'package:yallapp/modules/courier_hub/road/road_widgets.dart';
import 'package:yallapp/modules/delivery/data/delivery_providers.dart';

import '../store/courier_store_screenshots_test.dart' hide main;

const _phone = Device('phone', Size(780, 1688), 2, EdgeInsets.only(top: 44));

Future<CourierPhone> _open(
  WidgetTester tester, {
  String lang = 'en',
  bool jobs = true,
  bool onDuty = true,
  bool pays = true,
  void Function(CourierPhone app)? before,
}) async {
  final app = CourierPhone(lang, jobs: jobs, onDuty: onDuty, pays: pays);
  before?.call(app);
  await app.pump(tester, _phone, const ValueKey('frame'));
  await app.open(tester);
  return app;
}

String _at(CourierPhone app) =>
    (app.container.read(courierHubProvider) as HubOpen).container
        .read(appRouterProvider)
        .state
        .uri
        .path;

LocationSharer _sharer(CourierPhone app) =>
    (app.container.read(courierHubProvider) as HubOpen).container.read(
      locationSharerProvider,
    );

/// Drags the slide by [part] of its length, the way the language reads.
Future<void> _slide(
  WidgetTester tester,
  double part, {
  bool rtl = false,
}) async {
  final slide = find.byType(RoadSlide);
  final box = tester.getRect(slide);
  final start = Offset(rtl ? box.right - 38 : box.left + 38, box.center.dy);
  await tester.timedDragFrom(
    start,
    Offset((rtl ? -1 : 1) * box.width * part, 0),
    const Duration(milliseconds: 300),
  );
  await settle(tester);
}

Future<void> _end(WidgetTester tester) async {
  await tester.pumpWidget(const SizedBox());
  await tester.pump(const Duration(minutes: 5));
}

void main() {
  testWidgets('goes on and off duty from the middle of the bar', (
    tester,
  ) async {
    final app = await _open(tester);
    await tester.tap(find.byKey(const ValueKey('courier-duty')));
    await settle(tester);
    expect(app.server.courier['on_duty'], isFalse);
    expect(find.text('Off duty'), findsOneWidget);
    // Off duty no jobs are offered.
    expect(find.byKey(const ValueKey('road-new-jobs')), findsNothing);
    await _end(tester);
  });

  testWidgets('off duty with no job: says so, and one button goes on duty', (
    tester,
  ) async {
    final app = await _open(tester, jobs: false, onDuty: false);
    expect(find.text("You're off duty"), findsOneWidget);
    await tester.tap(find.byKey(const ValueKey('road-go-on-duty')));
    await settle(tester);
    expect(app.server.courier['on_duty'], isTrue);
    expect(find.text('The road is clear'), findsOneWidget);
    await _end(tester);
  });

  testWidgets('takes a waiting job from the list and opens it', (tester) async {
    final app = await _open(tester);
    await tester.tap(find.byKey(const ValueKey('road-new-jobs')));
    await settle(tester);
    expect(_at(app), RoadPaths.jobs);
    await tester.tap(find.byKey(const ValueKey('road-take-2')));
    await settle(tester);
    expect(app.server.count('acceptCourierJob'), 1);
    expect(find.byKey(const ValueKey('job-view')), findsOneWidget);
    await _end(tester);
  });

  for (final (lang, rtl) in [('en', false), ('ar', true)]) {
    testWidgets('$lang: a step needs the whole slide, not a touch', (
      tester,
    ) async {
      final app = await _open(tester, lang: lang);
      app.router.push('/courier-job/1');
      await settle(tester);
      await tester.tap(find.byType(RoadSlide));
      await settle(tester);
      await _slide(tester, 0.4, rtl: rtl);
      // Nor the other way.
      await _slide(tester, 0.9, rtl: !rtl);
      expect(app.server.jobMoves, isEmpty);
      await _slide(tester, 0.95, rtl: rtl);
      expect(app.server.jobMoves.single.step, JobStep.onTheWay);
      await _end(tester);
    });
  }

  testWidgets('a screen reader confirms the step without sliding', (
    tester,
  ) async {
    final handle = tester.ensureSemantics();
    final app = await _open(tester);
    app.router.push('/courier-job/1');
    await settle(tester);
    tester.semantics.tap(find.semantics.byLabel('Slide when you set off'));
    await settle(tester);
    expect(app.server.jobMoves.single.step, JobStep.onTheWay);
    handle.dispose();
    await _end(tester);
  });

  testWidgets('delivered at once is asked first, then shows the cash', (
    tester,
  ) async {
    final app = await _open(tester);
    await tester.tap(find.byKey(const ValueKey('road-heading')));
    await settle(tester);
    await tester.tap(find.byKey(const ValueKey('job-delivered')));
    await settle(tester);
    expect(app.server.jobMoves, isEmpty);
    await tester.tap(find.text('Delivered').last);
    await settle(tester);
    expect(app.server.jobMoves.single.step, JobStep.delivered);
    expect(find.textContaining('E£62'), findsWidgets);
    await tester.tap(find.byKey(const ValueKey('job-delivered-next')));
    await settle(tester);
    expect(_at(app), RoadPaths.now);
    expect(find.byKey(const ValueKey('job-view')), findsNothing);
    await _end(tester);
  });

  testWidgets("couldn't deliver needs a reason", (tester) async {
    final app = await _open(tester);
    app.router.push('/courier-job/1');
    await settle(tester);
    await tester.tap(find.byKey(const ValueKey('job-failed')));
    await settle(tester);
    await tester.enterText(
      find.byKey(const ValueKey('fail-reason')),
      'No answer',
    );
    await tester.tap(find.text('Send'));
    await settle(tester);
    expect(app.server.jobMoves.single, (
      id: 1,
      step: JobStep.failed,
      note: 'No answer',
    ));
    await _end(tester);
  });

  testWidgets('the position is still shared after closing the job', (
    tester,
  ) async {
    final app = await _open(tester);
    expect(_sharer(app).running, isTrue);
    app.router.push('/courier-job/1');
    await settle(tester);
    app.router.pop();
    await settle(tester);
    expect(find.byType(RoadNowScreen), findsOneWidget);
    expect(_sharer(app).running, isTrue);
    await _end(tester);
  });

  testWidgets("302.10 the courier's pay: on the job, today and in the days", (
    tester,
  ) async {
    final app = await _open(tester);
    expect(find.text('Earned today'), findsOneWidget);
    expect(find.textContaining('E£150', findRichText: true), findsOneWidget);
    app.router.go(RoadPaths.jobs);
    await settle(tester);
    expect(find.textContaining('E£25', findRichText: true), findsWidgets);
    expect(find.byKey(const ValueKey('road-cash-2')), findsOneWidget);
    app.router.go(RoadPaths.days);
    await settle(tester);
    // 37 deliveries at 25.
    expect(
      find.descendant(
        of: find.byKey(const ValueKey('road-earned')),
        matching: find.textContaining('E£925', findRichText: true),
      ),
      findsOneWidget,
    );
    expect(find.textContaining('The cash belongs to your company'), findsOne);
    app.router.push('/courier-job/1');
    await settle(tester);
    expect(find.byKey(const ValueKey('job-pay')), findsOneWidget);
    await _end(tester);
  });

  testWidgets('the days: today, 7 and 30, and what the cash is', (
    tester,
  ) async {
    final app = await _open(tester, pays: false);
    app.router.go(RoadPaths.days);
    await settle(tester);
    expect(find.textContaining('E£5,005'), findsOneWidget);
    await tester.tap(find.byKey(const ValueKey('road-period-1')));
    await settle(tester);
    expect(find.textContaining('E£840'), findsOneWidget);
    expect(find.textContaining("It isn't your pay"), findsOneWidget);
    await _end(tester);
  });

  testWidgets('an older server has no days: the finished jobs only', (
    tester,
  ) async {
    final app = await _open(
      tester,
      before: (app) => app.server.courierSummary = null,
    );
    expect(find.byKey(const ValueKey('road-day')), findsNothing);
    expect(find.text('3 delivered today'), findsOneWidget);
    app.router.go(RoadPaths.days);
    await settle(tester);
    expect(find.byKey(const ValueKey('road-period-7')), findsNothing);
    expect(find.text('Finished jobs'), findsOneWidget);
    await _end(tester);
  });

  testWidgets('no motion when the phone asks for none', (tester) async {
    tester.platformDispatcher.accessibilityFeaturesTestValue =
        const FakeAccessibilityFeatures(disableAnimations: true);
    addTearDown(tester.platformDispatcher.clearAccessibilityFeaturesTestValue);
    await _open(tester, jobs: false);
    // Nothing runs on: the page comes to rest.
    await tester.pumpAndSettle();
    expect(find.text('The road is clear'), findsOneWidget);
    await _end(tester);
  });

  testWidgets('a job that arrives shows by itself', (tester) async {
    final app = await _open(tester);
    final list = app.server.courierJobs['available']!;
    app.server.courierJobs['available'] = [
      ...list,
      {...list.first, 'id': 9, 'reference': 'S-1009'},
    ];
    await tester.pump(roadReloadEvery);
    await settle(tester);
    expect(
      find.descendant(
        of: find.byKey(const ValueKey('road-new-jobs')),
        matching: find.text('3', findRichText: true),
      ),
      findsOneWidget,
    );
    await _end(tester);
  });

  testWidgets("a scene's words keep clear of a tall camera cut-out", (
    tester,
  ) async {
    Future<double> top(double bar) async {
      await tester.pumpWidget(
        MediaQuery(
          data: MediaQueryData(padding: EdgeInsets.only(top: bar)),
          child: const Directionality(
            textDirection: TextDirection.rtl,
            child: Align(
              alignment: Alignment.topCenter,
              child: RoadScene(height: 200, child: Text('name')),
            ),
          ),
        ),
      );
      return tester.getTopLeft(find.text('name')).dy;
    }

    expect(await top(0), 0);
    expect(await top(59), 59 - RoadScene.clear);
  });

  test('the road ahead starts at the courier', () {
    const road = [
      (lat: 30.0, lng: 31.0),
      (lat: 30.1, lng: 31.0),
      (lat: 30.2, lng: 31.0),
      (lat: 30.3, lng: 31.0),
    ];
    expect(roadAhead(road, (lat: 30.11, lng: 31.0)), [
      (lat: 30.11, lng: 31.0),
      ...road.skip(1),
    ]);
    expect(roadAhead(road.take(2).toList(), (lat: 30.05, lng: 31.0)), [
      (lat: 30.05, lng: 31.0),
      road[1],
    ]);
  });

  test('the job on the way is the one to work on', () {
    CourierJob job(int id, ShipmentStatus status) => CourierJob(
      id: id,
      reference: 'S-$id',
      status: status,
      pickup: const Place(address: 'A'),
      dropoff: const Place(address: 'B'),
      senderName: '',
      recipientName: '',
      createdAt: DateTime(2026),
      distanceKm: 5,
    );
    final jobs = [
      job(1, ShipmentStatus.assigned),
      job(2, ShipmentStatus.onTheWay),
    ];
    expect(roadCurrent(jobs)!.id, 2);
    expect(roadCurrent([jobs.first])!.id, 1);
    expect(roadCurrent(const []), isNull);
    // How far the pickup is, nobody knows before the courier is on the way.
    expect(roadLeft(jobs.first, null), isNull);
    expect(roadLeft(jobs.last, null), 5);
  });
}
