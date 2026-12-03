import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/routing/app_links.dart';
import 'package:yallapp/core/services/push_service.dart';
import 'package:yallapp/core/web/url_policy.dart';
import 'package:yallapp/modules/shared/pages/page_actions.dart';

// 242 The app opens no website but the app's own site, Yallapp's, and the
// ones the owner set; payments and live classes are the two exceptions.

const _ctx = UrlContext(
  siteUrl: 'https://academy.test',
  yallappHosts: {'yallapp.com.tr'},
);

bool _allowed(String url, [UrlContext ctx = _ctx]) =>
    isAllowedUrl(Uri.parse(url), ctx);

void main() {
  group('isAllowedUrl', () {
    test("the app's site, with or without www, and Yallapp's files", () {
      expect(_allowed('https://academy.test/courses/intro/'), isTrue);
      expect(_allowed('https://www.academy.test/blog/'), isTrue);
      expect(_allowed('http://academy.test/'), isTrue);
      expect(
        _allowed('https://yallapp.com.tr/api/v1/assets/1/file.pdf'),
        isTrue,
      );
    });

    test('any other website is refused', () {
      expect(_allowed('https://example.com/'), isFalse);
      expect(_allowed('https://academy.test.evil.com/'), isFalse);
      expect(_allowed('https://evilacademy.test/'), isFalse);
      expect(_allowed('https://user@academy.test/'), isFalse);
      expect(_allowed('ftp://academy.test/file'), isFalse);
      expect(_allowed('javascript:alert(1)'), isFalse);
      expect(_allowed('https://zoom.us/j/123'), isFalse);
      expect(_allowed('https://www.exchangerate-api.com'), isFalse);
    });

    test('phone, email and text links open no website', () {
      expect(_allowed('tel:+905321234567'), isTrue);
      expect(_allowed('mailto:help@academy.test'), isTrue);
      expect(_allowed('sms:+905321234567'), isTrue);
    });

    test('an address the owner set in the dashboard', () {
      final owner = _ctx.copyWith(ownerSet: true);
      expect(_allowed('https://instagram.com/academy', owner), isTrue);
      expect(_allowed('whatsapp://send?phone=1', owner), isTrue);
      expect(_allowed('https://user@x.test/', owner), isFalse);
    });

    test('anything during a checkout', () {
      final pay = _ctx.copyWith(checkout: true);
      expect(_allowed('https://checkout.stripe.com/c/pay/x', pay), isTrue);
      expect(_allowed('https://3ds.bank.example/acs', pay), isTrue);
    });

    test("a live class's meeting, only for a live class", () {
      final live = _ctx.copyWith(liveClass: true);
      expect(_allowed('https://us02web.zoom.us/j/123', live), isTrue);
      expect(_allowed('https://meet.google.com/abc-defg-hij', live), isTrue);
      expect(_allowed('https://teams.microsoft.com/l/meetup', live), isTrue);
      expect(_allowed('https://example.com/meeting', live), isFalse);
      expect(_allowed('https://meet.google.com/abc-defg-hij'), isFalse);
    });

    test("a build's Yallapp hosts", () {
      final ctx = UrlContext.of(
        const BuildConfigData(
          appType: AppType.lms,
          appName: 'A',
          shortName: 'A',
          siteUrl: 'https://academy.test',
          apiBaseUrl: 'https://api.yallapp.example/api/app/1',
          androidPackage: 'com.a.app',
          iosBundleId: 'com.a.app',
          versionName: '1.0.0',
          versionCode: 1,
          primaryColor: 0xFF000000,
          splashColor: 0xFF000000,
          template: AppTemplate.classic,
          font: 'Inter',
        ),
      );
      expect(
        isAllowedUrl(Uri.parse('https://api.yallapp.example/media/1'), ctx),
        isTrue,
      );
      expect(
        isAllowedUrl(Uri.parse('https://yallapp.com.tr/a/1/course/2'), ctx),
        isTrue,
      );
      expect(isAllowedUrl(Uri.parse('https://other.example/'), ctx), isFalse);
    });
  });

  group('web pages in the app', () {
    WebNavigation nav(
      String url, {
      bool mainFrame = true,
      bool linksOutside = false,
      Set<String> pageHosts = const {'shop.partner.test'},
    }) => webNavigation(
      Uri.parse(url),
      mainFrame: mainFrame,
      ctx: _ctx,
      pageHosts: pageHosts,
      linksOutside: linksOutside,
    );

    test("stay on the page's own address and the app's site", () {
      expect(nav('https://shop.partner.test/next'), WebNavigation.stay);
      expect(nav('https://academy.test/courses/'), WebNavigation.stay);
      expect(nav('about:blank'), WebNavigation.stay);
    });

    test('another website is blocked; its frames are the page\'s own', () {
      expect(nav('https://example.com/'), WebNavigation.blocked);
      expect(
        nav('https://www.youtube.com/embed/x', mainFrame: false),
        WebNavigation.stay,
      );
    });

    test('links outside, when the owner chose so, only to allowed sites', () {
      expect(
        nav('https://academy.test/x', linksOutside: true),
        WebNavigation.outside,
      );
      expect(
        nav('https://example.com/x', linksOutside: true),
        WebNavigation.blocked,
      );
      expect(nav('tel:+90532'), WebNavigation.outside);
      expect(nav('intent://x'), WebNavigation.blocked);
    });
  });

  group('entry points', () {
    test("a notification's link is the owner's, https only", () {
      expect(
        pushOutsideLink({'link': 'https://campaign.example/sale'}, _ctx),
        'https://campaign.example/sale',
      );
      expect(pushOutsideLink({'link': 'http://campaign.example/'}, _ctx), null);
    });

    test("a site's posts open natively in every app type", () {
      for (final type in [AppType.lms, AppType.store, AppType.booking]) {
        expect(
          itemLocation(
            const ItemRef(source: ItemSource.articles, id: '42'),
            type,
          ),
          '/article/42',
        );
        expect(
          itemLocation(const ItemRef(source: ItemSource.posts, id: '7'), type),
          '/article/7',
        );
        expect(resolvedRoute('article', '42', type), '/article/42');
        expect(
          categoryLocation(ItemSource.articles, type, 3),
          '/articles?category=3',
        );
      }
      expect(
        itemLocation(
          const ItemRef(source: ItemSource.articles, id: '../x'),
          AppType.lms,
        ),
        isNull,
      );
    });
  });
}
