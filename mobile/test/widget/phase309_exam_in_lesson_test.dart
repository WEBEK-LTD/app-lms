import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/routing/app_router.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// 309 An exam on another site inside a lesson was cut off after its second
/// answer: the site says its page's height once, before the question is
/// drawn, and the app then sized the frame to that and left every drag to the
/// lesson. The frame now fits the area between the lesson's bars, and the
/// exam scrolls inside it.
void main() {
  setUp(() {
    TestWidgetsFlutterBinding.ensureInitialized().platformDispatcher.views.first
      ..physicalSize = const Size(440 * 3, 956 * 3)
      ..devicePixelRatio = 3
      ..padding = const FakeViewPadding(top: 62 * 3, bottom: 34 * 3)
      ..viewPadding = const FakeViewPadding(top: 62 * 3, bottom: 34 * 3);
  });

  tearDown(() {
    TestWidgetsFlutterBinding.ensureInitialized().platformDispatcher.views.first
      ..resetPhysicalSize()
      ..resetDevicePixelRatio()
      ..resetPadding()
      ..resetViewPadding();
  });

  final bedo = jsonDecode(
    File('test/support/bedo_pro.json').readAsStringSync(),
  ) as Map<String, dynamic>;
  final ledger =
      (bedo['screens'] as Map<String, dynamic>)['courses']
          as Map<String, dynamic>;

  Future<TestApp> open(
    WidgetTester tester, {
    Map<String, dynamic>? look,
    String provider = 'other',
  }) async {
    final api = FakeApi(
      lesson: {
        ...textLessonJson(),
        'id': 102,
        'previous_id': null,
        'next_id': null,
        'html': '<div data-yallapp-embed="yallapp-embed-1"></div>',
        'embeds': [
          {
            'placeholder': 'yallapp-embed-1',
            'src': 'https://exam.example.org/the-genius-app/',
            'provider': provider,
            'width': '100%',
            'height': '900',
            'aspect_ratio': null,
            'allow_fullscreen': false,
          },
        ],
        'attachments': <Object>[],
      },
      config: {
        ...configJson(),
        if (look != null) 'screens': {'courses': look},
      },
    );
    api.course = {...api.course, 'enrolled': true};
    final app = TestApp(api: api, signedIn: true);
    await app.pump(tester);
    app.container.read(appRouterProvider).push('/lesson/102');
    await TestApp.settle(tester, 20);
    return app;
  }

  final frame = find.byKey(const ValueKey('embed-frame'));
  final card = find.byKey(const ValueKey('embed-yallapp-embed-1'));

  /// The lesson's scrolling part, between its bars.
  Finder lesson() =>
      find.ancestor(of: card, matching: find.byType(ListView)).first;

  /// The page says it is [height] high, as the exam does as it starts.
  Future<void> says(WidgetTester tester, TestApp app, double height) async {
    app.webViews.requests.last.onHeight!(height);
    await tester.pump();
    await tester.pump();
  }

  final looks = <String, Map<String, dynamic>?>{
    "Bedo Pro's lesson": ledger,
    "Studio's other lessons": {
      ...ledger,
      'lesson': {
        ...(ledger['lesson'] as Map<String, dynamic>),
        'layout': 'look',
      },
    },
    'the regular lesson': null,
  };
  for (final entry in looks.entries) {
    testWidgets('${entry.key}: an exam said shorter than it is still scrolls', (
      tester,
    ) async {
      final app = await open(tester, look: entry.value);
      expect(
        find.byKey(const ValueKey('ledger-lesson')),
        entry.key == "Bedo Pro's lesson" ? findsOneWidget : findsNothing,
      );
      await says(tester, app, 928);

      expect(
        app.webViews.requests.last.scrollable,
        isTrue,
        reason: 'what is under the height it said must stay in reach',
      );
      final view = tester.getSize(lesson()).height;
      expect(tester.getSize(frame).height, lessThan(view));
      expect(tester.getSize(frame).height, greaterThan(view * 0.75));
    });
  }

  testWidgets('the whole exam and its name fit between the bars', (
    tester,
  ) async {
    final app = await open(tester, look: ledger);
    await says(tester, app, 928);

    // The lesson scrolled to its end, by its title.
    await tester.drag(lesson(), const Offset(0, -1500));
    await TestApp.settle(tester);
    final view = tester.getRect(lesson());
    final box = tester.getRect(card);
    expect(tester.getRect(frame).top, greaterThanOrEqualTo(view.top));
    expect(box.bottom, lessThanOrEqualTo(view.bottom));
    final steps = find.byKey(const ValueKey('ledger-lesson-steps'));
    expect(box.bottom, lessThanOrEqualTo(tester.getRect(steps).top));
  });

  testWidgets('an exam shorter than the screen keeps the height it said', (
    tester,
  ) async {
    final app = await open(tester, look: ledger);
    await says(tester, app, 420);
    expect(tester.getSize(frame).height, 420);
    expect(app.webViews.requests.last.scrollable, isTrue);
  });

  testWidgets("a page of the academy's own site is still shown whole", (
    tester,
  ) async {
    final app = await open(tester, look: ledger, provider: 'same_site');
    await says(tester, app, 1830);
    expect(tester.getSize(frame).height, 1830);
    expect(app.webViews.requests.last.scrollable, isFalse);
  });
}
