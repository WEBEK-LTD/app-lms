import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/auth/auth_controller.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// 259 Reviewer sign-in: while the team has it on for the platform, the
/// sign-in screen shows "Sign in as reviewer", and one tap signs the store
/// review account in, no number and no code. Only builds from the one the
/// team turned it on for show it (the test build is 1).
void main() {
  setUp(() {
    final binding = TestWidgetsFlutterBinding.ensureInitialized();
    binding.platformDispatcher.views.first
      ..physicalSize = const Size(1170, 2532)
      ..devicePixelRatio = 3;
  });

  tearDown(() {
    TestWidgetsFlutterBinding.instance.platformDispatcher.views.first
      ..resetPhysicalSize()
      ..resetDevicePixelRatio();
  });

  FakeApi apiFor({int? fromBuild}) {
    final config = configJson();
    config['auth'] = {
      ...(config['auth'] as Map<String, dynamic>),
      if (fromBuild != null)
        'review_sign_in': {
          'from_build': fromBuild,
          'until': '2027-01-01T00:00:00.000Z',
        },
    };
    return FakeApi(config: config);
  }

  final reviewer = find.byKey(const ValueKey('sign-in-reviewer'));

  testWidgets('on for this build: one tap signs the reviewer in', (
    tester,
  ) async {
    final app = TestApp(api: apiFor(fromBuild: 1));
    await app.pump(tester);
    expect(reviewer, findsOneWidget);
    expect(find.text('Sign in as reviewer'), findsOneWidget);
    await tester.ensureVisible(reviewer);
    await tester.tap(reviewer);
    await TestApp.settle(tester);
    expect(app.api.count('signInAsReviewer'), 1);
    expect(app.api.lastReviewerBuild, 1);
    expect(app.api.calls, isNot(contains('requestOtp')));
    expect(app.container.read(authControllerProvider).isSignedIn, isTrue);
  });

  testWidgets('on for a newer build only: no button in this one', (
    tester,
  ) async {
    final app = TestApp(api: apiFor(fromBuild: 2));
    await app.pump(tester);
    expect(reviewer, findsNothing);
  });

  testWidgets('off: no button', (tester) async {
    final app = TestApp(api: apiFor());
    await app.pump(tester);
    expect(reviewer, findsNothing);
    expect(find.text('Sign in as reviewer'), findsNothing);
  });
}
