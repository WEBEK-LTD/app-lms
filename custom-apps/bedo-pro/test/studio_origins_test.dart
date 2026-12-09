import 'package:flutter_test/flutter_test.dart';

import 'package:bedo_pro/core/studio_origins.dart';

void main() {
  test('the preview hears only the Studio it was built for', () {
    final allowed = studioOrigins('https://app.yallapp.com', '');
    expect(allowed, {'https://app.yallapp.com'});
    expect(isStudioOrigin('https://app.yallapp.com', allowed), isTrue);
    expect(isStudioOrigin('https://evil.example', allowed), isFalse);
    expect(isStudioOrigin('https://app.yallapp.com.evil.example', allowed), isFalse);
    expect(isStudioOrigin('http://app.yallapp.com', allowed), isFalse);
    expect(isStudioOrigin('null', allowed), isFalse);
    expect(isStudioOrigin('', allowed), isFalse);
  });

  test('origins given at build time are added; anything not an origin is dropped', () {
    final allowed = studioOrigins(
      'https://app.yallapp.com',
      ' https://studio.example ,http://evil.example,https://a.example/path,https://u:p@b.example,http://localhost:3000,null',
    );
    expect(allowed, {'https://app.yallapp.com', 'https://studio.example', 'http://localhost:3000'});
  });

  test('a page with no origin of its own hears nobody', () {
    expect(studioOrigins('null', ''), isEmpty);
  });
}
