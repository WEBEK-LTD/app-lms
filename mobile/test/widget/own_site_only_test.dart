import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/routing/app_router.dart';
import 'package:yallapp/core/routing/paths.dart';
import 'package:yallapp/core/services/external_links.dart';
import 'package:yallapp/core/web/url_policy.dart';
import 'package:yallapp/core/web/web_page_screen.dart';
import 'package:yallapp/modules/news/screens/article_screen.dart';
import 'package:yallapp/modules/shared/pages/page_actions.dart';

import '../support/fake_api.dart';
import '../support/test_app.dart';

// 242 The app opens no website but its own site, Yallapp's and the owner's:
// a site's posts natively in every app type, links in their text resolved
// on the site or blocked, and /open only for the site's own pages.

void usePhone(WidgetTester tester) {
  final view = tester.view
    ..physicalSize = const Size(390, 844) * 2
    ..devicePixelRatio = 2;
  addTearDown(view.reset);
}

void main() {
  late List<String> opened;

  TestApp app0(FakeApi api) => TestApp(
    api: api,
    overrides: [
      openExternalProvider.overrideWithValue((url) async {
        opened.add(url);
        return true;
      }),
    ],
  );

  setUp(() => opened = []);

  testWidgets("an academy opens its site's post natively", (tester) async {
    usePhone(tester);
    final app = app0(FakeApi());
    await app.pump(tester);
    app.container.read(appRouterProvider).push(Paths.article('1042'));
    await TestApp.settle(tester);
    expect(tester.takeException(), isNull);
    expect(find.byType(ArticleScreen), findsOneWidget);
    expect(find.text('Why now', findRichText: true), findsOneWidget);
    expect(find.text('Read on the website'), findsNothing);
    expect(
      app.webViews.requests.where((r) => r.debugLabel == 'article'),
      isEmpty,
    );
  });

  testWidgets(
    "a link in an article to another website is blocked; the site's resolves",
    (tester) async {
      usePhone(tester);
      final api = FakeApi();
      final app = app0(api);
      await app.pump(tester);
      app.container.read(appRouterProvider).push(Paths.article('1042'));
      await TestApp.settle(tester);
      final context = tester.element(find.byType(ArticleScreen));

      await openContentLink(context, 'https://elsewhere.example/page');
      await tester.pump();
      expect(opened, isEmpty);
      expect(
        find.text("This link opens outside the app, so it's blocked."),
        findsOneWidget,
      );
      await TestApp.settle(tester);

      await openContentLink(context, 'tel:+905321234567');
      expect(opened, ['tel:+905321234567']);

      await openContentLink(
        context,
        'https://www.your-academy.com/courses/intro/',
      );
      await TestApp.settle(tester);
      expect(api.resolvedUrls, ['https://www.your-academy.com/courses/intro/']);
      expect(tester.takeException(), isNull);
    },
  );

  testWidgets('/open refuses another website', (tester) async {
    usePhone(tester);
    final api = FakeApi();
    final app = app0(api);
    await app.pump(tester);
    app.container
        .read(appRouterProvider)
        .go(Paths.openSitePage('https://elsewhere.example/a'));
    await TestApp.settle(tester);
    expect(api.resolvedUrls, isEmpty);
    expect(find.byType(WebPageScreen), findsNothing);
    expect(
      find.text("This link opens outside the app, so it's blocked."),
      findsOneWidget,
    );
    expect(tester.takeException(), isNull);
  });

  testWidgets("/open asks the site about its own page", (tester) async {
    usePhone(tester);
    final api = FakeApi();
    final app = app0(api);
    await app.pump(tester);
    app.container
        .read(appRouterProvider)
        .go(Paths.openSitePage('https://your-academy.com/about/'));
    await TestApp.settle(tester);
    expect(api.resolvedUrls, ['https://your-academy.com/about/']);
    expect(tester.takeException(), isNull);
  });

  testWidgets(
    "a content file elsewhere is blocked, a live class's meeting opens",
    (tester) async {
      usePhone(tester);
      final app = app0(FakeApi());
      await app.pump(tester);
      final context = tester.element(find.byType(Scaffold).first);
      expect(
        await openAllowedUrl(context, 'https://files.example/x.pdf'),
        false,
      );
      expect(
        await openAllowedUrl(context, 'https://your-academy.com/x.pdf'),
        true,
      );
      expect(
        await openAllowedUrl(
          context,
          'https://us02web.zoom.us/j/1',
          liveClass: true,
        ),
        true,
      );
      expect(
        await openAllowedUrl(context, 'https://us02web.zoom.us/j/1'),
        false,
      );
      expect(opened, [
        'https://your-academy.com/x.pdf',
        'https://us02web.zoom.us/j/1',
      ]);
      await TestApp.settle(tester);
    },
  );

  test('an owner-set button link still goes through the one check', () {
    expect(
      isAllowedUrl(
        Uri.parse('https://instagram.com/x'),
        const UrlContext(siteUrl: 'https://a.test').copyWith(ownerSet: true),
      ),
      isTrue,
    );
    expect(articleListTypes, isNotEmpty);
  });
}
