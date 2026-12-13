import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/web/web_view.dart';

void main() {
  group('264 a lesson embed on iOS stays in the app', () {
    const embed = WebViewRequest(
      html: '<iframe src="https://player.example.com/1"></iframe>',
      baseUrl: 'https://academy.example.com/',
      openLinksOutside: true,
    );

    test('loading the markup at its base address stays inside', () {
      // iOS reports loadHtmlString as a main-frame navigation to the base address.
      expect(
        webNavigationChoice(
          embed,
          Uri.parse('https://academy.example.com/'),
          mainFrame: true,
          initialHost: 'academy.example.com',
        ),
        WebNavigationChoice.inside,
      );
      expect(
        webNavigationChoice(
          embed,
          Uri.parse('https://academy.example.com'),
          mainFrame: true,
          initialHost: 'academy.example.com',
        ),
        WebNavigationChoice.inside,
      );
    });

    test('the frame inside loads; a link the student taps still opens in the browser', () {
      expect(
        webNavigationChoice(
          embed,
          Uri.parse('https://player.example.com/1'),
          mainFrame: false,
        ),
        WebNavigationChoice.inside,
      );
      expect(
        webNavigationChoice(
          embed,
          Uri.parse('https://academy.example.com/courses/x/'),
          mainFrame: true,
          initialHost: 'academy.example.com',
        ),
        WebNavigationChoice.outside,
      );
      expect(
        webNavigationChoice(
          embed,
          Uri.parse('https://other.example.org/'),
          mainFrame: true,
        ),
        WebNavigationChoice.outside,
      );
      expect(
        webNavigationChoice(embed, Uri.parse('about:blank'), mainFrame: true),
        WebNavigationChoice.inside,
      );
    });

    test('a page loaded by its address keeps its host inside, as before', () {
      final page = WebViewRequest(
        url: Uri.parse('https://academy.example.com/lesson/1/'),
        openLinksOutside: true,
      );
      expect(
        webNavigationChoice(
          page,
          Uri.parse('https://academy.example.com/lesson/2/'),
          mainFrame: true,
          initialHost: 'academy.example.com',
        ),
        WebNavigationChoice.inside,
      );
      expect(
        webNavigationChoice(
          page,
          Uri.parse('https://other.example.org/'),
          mainFrame: true,
          initialHost: 'academy.example.com',
        ),
        WebNavigationChoice.outside,
      );
      const inside = WebViewRequest(
        html: '<p>x</p>',
        baseUrl: 'https://academy.example.com/',
      );
      expect(
        webNavigationChoice(
          inside,
          Uri.parse('https://other.example.org/'),
          mainFrame: true,
        ),
        WebNavigationChoice.inside,
      );
      final policy = WebViewRequest(
        html: '<p>x</p>',
        allowNavigation: (uri, main) => uri.host == 'ok.example.com',
      );
      expect(
        webNavigationChoice(
          policy,
          Uri.parse('https://no.example.com/'),
          mainFrame: true,
        ),
        WebNavigationChoice.refused,
      );
    });
  });
}
