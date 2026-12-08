import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

import 'package:bedo_pro/generated/build_config.g.dart';
import '../tool/src/build_config.dart';

Map<String, dynamic> config([Map<String, dynamic> change = const {}]) =>
    {...jsonDecode(File('config/example.json').readAsStringSync()) as Map<String, dynamic>, ...change};

void main() {
  test('the example config is valid and is what is checked in', () {
    final c = config();
    check(c);
    expect(File('identity.xcconfig').readAsStringSync(), renderIdentity(c));
    expect(File('lib/generated/build_config.g.dart').readAsStringSync(), renderDartConfig(c));
    expect(builtSiteUrl, 'https://australiandentalacademy.com');
    expect(builtApiUrl, 'https://australiandentalacademy.com/wp-json/yallapp/v1');
  });

  test('a client app gets its own ids, name and site', () {
    final c = config({
      'short_name': 'Smile Prep',
      'site_url': 'https://smile.example.org/',
      'android_package': 'org.example.smile',
      'ios_bundle_id': 'org.example.smile-ios',
      'links': {'app_id': 'a1b2', 'yallapp_base_url': 'https://yallapp.com.tr/'},
    });
    check(c);
    final identity = renderIdentity(c);
    expect(identity, contains('APP_ID = org.example.smile-ios\n'));
    expect(identity, contains('ANDROID_APP_ID = org.example.smile\n'));
    expect(identity, contains('APP_NAME = Smile Prep\n'));
    final dart = renderDartConfig(c);
    expect(dart, contains("builtSiteUrl = 'https://smile.example.org';"));
    expect(dart, contains("builtApiUrl = 'https://smile.example.org/wp-json/yallapp/v1';"));
    expect(dart, contains("builtAppId = 'a1b2';"));
    expect(dart, contains("builtPlatformUrl = 'https://yallapp.com.tr';"));
  });

  test('the API: api_base_url, else a rest_base on the same site, else wp-json', () {
    expect(apiUrlOf(config({'api_base_url': 'https://api.example.com/v1/'})), 'https://api.example.com/v1');
    expect(
      apiUrlOf(config({'rest_base': 'https://australiandentalacademy.com/?rest_route=/yallapp/v1'})),
      'https://australiandentalacademy.com/?rest_route=/yallapp/v1',
    );
    // A rest_base on another host is ignored.
    expect(apiUrlOf(config({'rest_base': 'https://evil.example.com/?rest_route=/yallapp/v1'})), 'https://australiandentalacademy.com/wp-json/yallapp/v1');
  });

  test('names that would break the generated files are made safe', () {
    final c = config({'short_name': "Bedo // Pro's \$x"});
    expect(renderIdentity(c), contains(r'APP_NAME = Bedo /$()/ Pro' "'s " r'$$x'));
    expect(renderDartConfig(config({'site_url': "https://a.example/it's"})), contains(r"'https://a.example/it\'s'"));
  });

  test('a config the app can\'t use is refused with the reason', () {
    expect(() => check(config({'ios_bundle_id': ''})), throwsFormatException);
    expect(() => check(config({'android_package': 'nodots'})), throwsFormatException);
    expect(() => check(config({'version_name': '1.0'})), throwsFormatException);
    expect(() => check(config({'version_code': 0})), throwsFormatException);
    expect(() => check(config({'site_url': 'http://insecure.example'})), throwsFormatException);
    expect(() => check(config()..remove('short_name')), throwsFormatException);
  });

  test('the pubspec version follows the config', () {
    const pubspec = 'name: bedo_pro\nversion: 1.0.0+1\n\nenvironment:\n';
    expect(updatePubspecVersion(pubspec, config({'version_name': '1.2.3', 'version_code': 45})), contains('version: 1.2.3+45\n'));
    expect(() => updatePubspecVersion('name: x\n', config()), throwsFormatException);
  });
}
