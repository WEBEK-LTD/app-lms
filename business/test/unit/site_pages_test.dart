import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/routing/paths.dart';
import 'package:yallapp_business/core/services/site_pages.dart';

/// 326 The dashboard's addresses in Yallapp's messages open the app's screens.
void main() {
  const site = 'https://yallapp.com.tr';
  String? at(String url) => screenOfPage(url, site);

  test('a page of the dashboard is a screen here', () {
    expect(at('$site/dashboard/orders'), Paths.orders);
    expect(at('/dashboard/open?app=a1&to=builds'), '/content/app-builds');
    expect(appOfPage('/dashboard/open?app=a1&to=builds', site), 'a1');
    expect(
      at('/dashboard/setup?step=branding'),
      '/content/app-identity/settings',
    );
    expect(at('/dashboard/license#renew'), Paths.plan);
    expect(at('/dashboard/publishing/links'), '/content/app-links/settings');
    expect(at('$site/ar/docs/shopify'), '/content/help/items/shopify');
  });

  test('anything else stays a link', () {
    expect(at('$site/pricing'), isNull);
    expect(at('https://example.com/dashboard/orders'), isNull);
    expect(at('http://yallapp.com.tr/dashboard/orders'), isNull);
    expect(at('mailto:someone@example.com'), isNull);
    expect(at('/dashboard/something-new'), isNull);
    expect(screenOfPage(null, site), isNull);
  });
}
