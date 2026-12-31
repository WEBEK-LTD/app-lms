import 'dart:async';
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/misc.dart' show Override;
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/api_exception.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/services/external_links.dart';
import 'package:yallapp/core/widgets/buttons.dart';
import 'package:yallapp/modules/courier_hub/data/courier_hub.dart';
import 'package:yallapp/modules/courier_hub/data/courier_hub_api.dart';
import 'package:yallapp/modules/shared/pages/resume_reload.dart';

import '../support/fake_api.dart';
import '../support/test_app.dart';

/// 320 An app whose owner's free trial is over: on an Android phone that has
/// it from its file, it says so and opens the page the owner chooses a plan
/// on; every other install shows the paused screen as before.
void main() {
  const planUrl = 'https://platform.example/dashboard/open/app-1?to=license';
  const rose = OwnerContact(name: 'Rose Shop', whatsapp: '+905321112233');
  const over = ApiException(
    code: ApiException.licenseInactive,
    message: 'Rose Shop is paused right now.',
    statusCode: 503,
    contact: rose,
    trial: TrialEnded(planUrl: planUrl),
  );

  /// A small phone, or a usual one.
  void phone(WidgetTester tester, {Size size = const Size(390, 844)}) {
    tester.view
      ..physicalSize = size * 2
      ..devicePixelRatio = 2;
    addTearDown(tester.view.reset);
  }

  ({TestApp app, FakeApi api, List<String> opened}) start({
    String language = 'en',
    DevicePlatform platform = DevicePlatform.android,
    String? installStore = 'other',
    bool signedIn = false,
    List<Override> overrides = const [],
  }) {
    final opened = <String>[];
    final api = FakeApi();
    api.failures['getConfig'] = over;
    final app = TestApp(
      api: api,
      platform: platform,
      installStore: installStore,
      signedIn: signedIn,
      preferences: {
        'settings.language': language,
        'l10n.languages': jsonEncode({
          'default': 'en',
          'available': ['en', language],
        }),
      },
      overrides: [
        openExternalProvider.overrideWithValue((url) async {
          opened.add(url);
          return true;
        }),
        ...overrides,
      ],
    );
    return (app: app, api: api, opened: opened);
  }

  testWidgets('says the free trial is over; the plan opens in the browser', (
    tester,
  ) async {
    phone(tester);
    final t = start(signedIn: true);
    await t.app.pump(tester);

    expect(find.text('The free trial has ended'), findsOneWidget);
    expect(
      find.text(
        'Rose Shop works again as soon as its owner chooses a plan and pays '
        'for it.',
      ),
      findsOneWidget,
    );
    expect(find.text('Rose Shop is paused'), findsNothing);
    expect(find.text('Contact Rose Shop'), findsNothing);
    // 68 Someone signed in can still delete their account.
    expect(find.text('Delete account'), findsOneWidget);

    // The main button, as wide as the screen's content.
    final choose = find.widgetWithText(PrimaryButton, 'Choose a plan');
    expect(tester.getSize(choose).width, 390 - 64);
    expect(
      tester.getTopLeft(find.text('Try again')).dy,
      greaterThan(tester.getBottomLeft(choose).dy),
    );
    await tester.tap(choose);
    await tester.pump();
    expect(t.opened, [planUrl]);

    // The plan is paid: Try again opens the app.
    await tester.tap(find.text('Try again'));
    await TestApp.settle(tester);
    expect(find.text('The free trial has ended'), findsNothing);
    expect(find.text('Rose Shop is paused'), findsNothing);
  });

  testWidgets('back from the browser, it asks again by itself', (tester) async {
    phone(tester);
    final resumes = StreamController<void>.broadcast();
    addTearDown(resumes.close);
    var now = DateTime.utc(2027, 1, 6, 10);
    final t = start(
      overrides: [
        appResumedProvider.overrideWithValue(resumes.stream),
        resumeClockProvider.overrideWithValue(() => now),
      ],
    );
    await t.app.pump(tester);
    final asked = t.api.count('getConfig');

    // Back within the wait of any resume, and nothing paid yet.
    await tester.tap(find.text('Choose a plan'));
    now = now.add(const Duration(seconds: 5));
    t.api.failures['getConfig'] = over;
    resumes.add(null);
    await TestApp.settle(tester);
    expect(t.api.count('getConfig'), asked + 1);
    expect(find.text('The free trial has ended'), findsOneWidget);

    // Without the button, resumes keep their wait.
    now = now.add(const Duration(seconds: 5));
    resumes.add(null);
    await TestApp.settle(tester);
    expect(t.api.count('getConfig'), asked + 1);

    // Paid: the app opens when they're back.
    await tester.tap(find.text('Choose a plan'));
    now = now.add(const Duration(seconds: 5));
    resumes.add(null);
    await TestApp.settle(tester);
    expect(t.api.count('getConfig'), asked + 2);
    expect(find.text('The free trial has ended'), findsNothing);
    expect(find.text('Try again'), findsNothing);
  });

  const words = {
    'en': (
      'The free trial has ended',
      'Rose Shop works again as soon as its owner chooses a plan and pays '
          'for it.',
      'Choose a plan',
      'Try again',
    ),
    'ar': (
      'انتهت الفترة التجريبية المجانية',
      'يعود Rose Shop إلى العمل بمجرد أن يختار مالكه باقة ويدفع ثمنها.',
      'اختر باقة',
      'حاول مرة أخرى',
    ),
    'tr': (
      'Ücretsiz deneme süresi sona erdi',
      'Rose Shop, sahibi bir paket seçip ödemesini yapar yapmaz yeniden '
          'çalışır.',
      'Paket seç',
      'Tekrar dene',
    ),
  };
  for (final MapEntry(key: language, value: (title, message, choose, again))
      in words.entries) {
    testWidgets('$language: fits a small phone with large text', (
      tester,
    ) async {
      phone(tester, size: const Size(320, 568));
      tester.platformDispatcher.textScaleFactorTestValue = 2;
      addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
      final t = start(language: language, signedIn: true);
      await t.app.pump(tester);

      expect(tester.takeException(), isNull);
      for (final text in [title, message, choose, again]) {
        expect(find.text(text), findsOneWidget, reason: text);
      }
      expect(
        Directionality.of(tester.element(find.text(title))),
        language == 'ar' ? TextDirection.rtl : TextDirection.ltr,
      );
      // Everything is reached by scrolling, and nothing runs off the sides.
      final button = find.widgetWithText(PrimaryButton, choose);
      await tester.ensureVisible(button);
      await tester.pump();
      expect(tester.getSize(button).width, 320 - 64);
      await tester.tap(button);
      expect(t.opened, [planUrl]);
      await tester.ensureVisible(find.text(again));
      await tester.pump();
      final box = tester.getRect(find.text(again));
      expect(box.left >= 0 && box.right <= 320 && box.bottom <= 568, isTrue);
      expect(tester.takeException(), isNull);
    });
  }

  Future<void> commonScreen(WidgetTester tester, TestApp app) async {
    phone(tester);
    await app.pump(tester);
    expect(find.text('Rose Shop is paused'), findsOneWidget);
    expect(find.text('Contact Rose Shop'), findsOneWidget);
    expect(find.text('Try again'), findsOneWidget);
    expect(find.textContaining('trial'), findsNothing);
    expect(find.textContaining('plan'), findsNothing);
  }

  testWidgets('an iPhone shows the common paused screen', (tester) async {
    await commonScreen(
      tester,
      start(platform: DevicePlatform.ios, installStore: null).app,
    );
  });

  testWidgets('so does an app that came from a store', (tester) async {
    await commonScreen(tester, start(installStore: 'google_play').app);
  });

  testWidgets('and a company in Yallapp Courier', (tester) async {
    await commonScreen(
      tester,
      start(
        overrides: [
          courierHubLinkProvider.overrideWithValue(
            CourierHubLink(
              company: const CourierCompany(
                appId: 'app-1',
                name: 'Rose Shop',
                apiBaseUrl: 'https://platform.example/api/app/app-1',
              ),
              companies: const [],
              switchCompany: () {},
              signOut: () async {},
              deleteAccount: () async {},
            ),
          ),
        ],
      ).app,
    );
  });

  testWidgets('and any other plan that ended', (tester) async {
    final t = start();
    t.api.failures['getConfig'] = const ApiException(
      code: ApiException.licenseInactive,
      message: 'Rose Shop is paused right now.',
      statusCode: 503,
      contact: rose,
    );
    await commonScreen(tester, t.app);
  });
}
