import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/routing/app_router.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// 258 Bedo Pro's lesson (`lesson.layout` `ledger`) shows what the lesson
/// embeds: an exam on another site in a frame, alone or with words around it.
void main() {
  setUp(() {
    TestWidgetsFlutterBinding.ensureInitialized().platformDispatcher.views.first
      ..physicalSize = const Size(390 * 3, 844 * 3)
      ..devicePixelRatio = 3;
  });

  tearDown(() {
    TestWidgetsFlutterBinding.ensureInitialized().platformDispatcher.views.first
      ..resetPhysicalSize()
      ..resetDevicePixelRatio();
  });

  final bedo = jsonDecode(
    File('test/support/bedo_pro.json').readAsStringSync(),
  ) as Map<String, dynamic>;
  final courses = (bedo['screens'] as Map<String, dynamic>)['courses'];

  FakeApi api(Map<String, dynamic> lesson) {
    final config = configJson();
    final api = FakeApi(
      lesson: {...lesson, 'id': 102, 'previous_id': null, 'next_id': null},
      config: {
        ...config,
        'screens': {'courses': courses},
      },
    );
    api.course = {...api.course, 'enrolled': true};
    return api;
  }

  Future<void> open(WidgetTester tester, FakeApi api) async {
    final app = TestApp(api: api, signedIn: true);
    await app.pump(tester);
    app.container.read(appRouterProvider).push('/lesson/102');
    await TestApp.settle(tester, 20);
  }

  const exam = {
    'placeholder': 'yallapp-embed-1',
    'src': 'https://exam.example.org/the-genius-app/',
    'provider': 'other',
    'width': '100%',
    'height': '900',
    'aspect_ratio': null,
    'allow_fullscreen': false,
  };

  testWidgets('a lesson that is only an exam in a frame shows the exam', (
    tester,
  ) async {
    await open(
      tester,
      api({
        ...textLessonJson(),
        'html': '<div data-yallapp-embed="yallapp-embed-1"></div>',
        'embeds': [exam],
        'attachments': <Object>[],
      }),
    );
    expect(find.byKey(const ValueKey('ledger-lesson')), findsOneWidget);
    expect(find.byKey(const ValueKey('embed-yallapp-embed-1')), findsOneWidget);
  });

  testWidgets('a lesson whose words are empty still shows what it embeds', (
    tester,
  ) async {
    await open(
      tester,
      api({
        ...textLessonJson(),
        'html': '',
        'embeds': [exam],
        'attachments': <Object>[],
      }),
    );
    expect(find.byKey(const ValueKey('ledger-lesson')), findsOneWidget);
    expect(find.byKey(const ValueKey('embed-yallapp-embed-1')), findsOneWidget);
  });

  testWidgets('the words and the frames together', (tester) async {
    await open(tester, api(textLessonJson()));
    expect(find.byKey(const ValueKey('ledger-lesson')), findsOneWidget);
    expect(find.byKey(const ValueKey('embed-yallapp-embed-2')), findsOneWidget);
  });
}
