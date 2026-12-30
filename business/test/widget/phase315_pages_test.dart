import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/fake_owner_api.dart';
import 'package:yallapp_business/core/api/fake_staff_api.dart';
import 'package:yallapp_business/core/routing/paths.dart';
import 'package:yallapp_business/features/content/content_item_screen.dart';
import 'package:yallapp_business/features/web/site_page_view.dart';

import '../support/nav.dart';
import '../support/test_app.dart';

/// 315 The website's pages inside the app: every one the role reaches, and
/// what the page's own browser does.
void main() {
  Finder key(String name) => find.byKey(ValueKey(name));

  testWidgets('an owner finds a page of the dashboard and opens it', (t) async {
    final app = TestApp(
      api: FakeOwnerApi()..addContentApps(),
      appId: FakeOwnerApi.showroomId,
    );
    await app.pump(t);
    await go(t, app, Paths.more);
    await tapOn(t, find.text('All settings'));
    expect(find.text('Publishing'), findsOneWidget);
    await t.enterText(key('pages-search'), 'lang');
    await settle(t);
    expect(find.text('Publishing'), findsNothing);
    await tapOn(t, find.text('Languages'));
    expect(app.api.openedPages, ['/dashboard/languages']);
    expect(key('site:ticket-1'), findsOneWidget);

    // Back goes back in the page first.
    app.sitePageBack = true;
    await t.pageBack();
    await settle(t);
    expect(key('site:ticket-1'), findsOneWidget);
    app.sitePageBack = false;

    // A session that ended is opened again, once.
    app.siteEvents!.onEnded();
    await settle(t);
    expect(key('site:ticket-2'), findsOneWidget);
    app.siteEvents!.onEnded();
    await settle(t);
    expect(find.text('Try again'), findsOneWidget);
    await tapOn(t, find.text('Try again'));

    app.siteEvents!.onOutside('https://play.google.com/console');
    await settle(t);
    expect(app.opened, ['https://play.google.com/console']);
    await tapOn(t, key('site-page-close'));
    expect(key('pages-search'), findsOneWidget);
  });

  testWidgets("the team's admin, as the role allows", (t) async {
    final app = TestApp(
      team: true,
      signedIn: false,
      staff: FakeStaffApi(role: 'viewer'),
    );
    await app.pump(t);
    await go(t, app, TeamPaths.more);
    await tapOn(t, find.text('The whole admin'));
    expect(find.text('View only'), findsNWidgets(3));
    await tapOn(t, find.text('Payments'));
    expect(app.staff.openedPages, ['/admin/settings/payments']);
    expect(key('site:ticket-1'), findsOneWidget);
  });

  test('a link stays in the page, ends it, or leaves the app', () {
    final origin = Uri.parse('https://yallapp.com.tr/api/in-app/open');
    SiteLink at(String url) => siteLinkOf(origin, Uri.parse(url));
    expect(at('https://yallapp.com.tr/dashboard/languages'), SiteLink.stays);
    expect(at('https://yallapp.com.tr/admin'), SiteLink.stays);
    expect(at('https://yallapp.com.tr/ar/sign-in'), SiteLink.ended);
    expect(at('https://yallapp.com.tr/api/session/ended'), SiteLink.ended);
    expect(at('https://yallapp.com.tr/pricing'), SiteLink.outside);
    expect(at('https://yallapp.com.tr.evil.test/admin'), SiteLink.outside);
    expect(at('http://yallapp.com.tr/admin'), SiteLink.outside);
    expect(at('mailto:help@example.com'), SiteLink.outside);
    expect(at('about:blank'), SiteLink.stays);
  });

  test('a paper kept on the dashboard opens in the app, signed in', () {
    String? at(String url) =>
        dashboardPageOf('https://yallapp.com.tr/api/owner/v1', url);
    expect(
      at('https://yallapp.com.tr/dashboard/drivers/documents/7?side=back'),
      '/dashboard/drivers/documents/7?side=back',
    );
    expect(at('https://yallapp.com.tr/a/kaya/car/7'), isNull);
    expect(at('https://yallapp.com.tr.evil.test/dashboard'), isNull);
    expect(at('http://yallapp.com.tr/dashboard'), isNull);
    expect(at('not a link'), isNull);
  });
}
