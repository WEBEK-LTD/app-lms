import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

import 'package:bedo_pro/core/l10n/strings.dart';
import 'package:bedo_pro/core/look.dart';
import 'package:bedo_pro/core/look_controller.dart';
import 'package:bedo_pro/features/exams/exams_screen.dart';

/// editor.json, the fields Yallapp Studio shows: every default is the app as
/// designed, so a client who changes nothing gets the app exactly as it is.
void main() {
  final editor = jsonDecode(File('editor.json').readAsStringSync()) as Map<String, dynamic>;
  final fields = {
    for (final g in editor['groups'] as List)
      for (final f in (g as Map)['fields'] as List) (f as Map)['id'] as String: f as Map<String, dynamic>,
  };

  test('every field is one the app reads', () {
    expect(fields.keys.toSet(), {'navy', 'red', 'sky', 'logo', ...Look.textKeys, 'bannerOn', 'banner', 'bannerLink', 'homeSections', 'tabs', 'links'});
  });

  test('the defaults are what the app shows today', () {
    LookController.use(Look.defaults);
    final look = Look.defaults.toJson();
    for (final key in ['navy', 'red', 'sky']) {
      expect(fields[key]!['default'], look[key], reason: key);
    }
    expect(fields['logo']!['default'], isNull);
    for (final key in Look.textKeys) {
      for (final lang in ['en', 'ar']) {
        final words = S.language(lang);
        final today = switch (key) {
          'visionA' => words.visionA,
          'visionB' => words.visionB,
          'heroA' => words.heroA,
          'heroB' => words.heroB,
          _ => words.heroLine,
        };
        expect(fields[key]!['default'][lang], today, reason: '$key $lang');
        expect((fields[key]!['maxLength'] as int) >= today.length, isTrue, reason: '$key $lang fits its own limit');
      }
    }
    expect(fields['bannerOn']!['default'], false);
    expect(fields['homeSections']!['default'], look['homeSections']);
    expect([for (final i in fields['homeSections']!['items'] as List) i['id']], Look.defaultHomeSections);
    expect(fields['tabs']!['default'], look['tabs']);
    final links = {for (final i in fields['links']!['items'] as List) i['id'] as String: i['default'] as String};
    expect(links.keys.toSet(), Look.linkKeys.toSet());
    for (final e in links.entries) {
      expect(ExamPage.values.byName(e.key).path, e.value, reason: e.key);
    }
  });

  test('the defaults, read as the platform would send them, are no change at all', () {
    final values = {for (final f in fields.values) f['id'] as String: f['default']};
    values['links'] = {for (final i in fields['links']!['items'] as List) i['id']: i['default']};
    final look = Look.fromJson(jsonDecode(jsonEncode(values)) as Map<String, dynamic>);
    Map<String, dynamic> shape(Look l) => l.toJson()..removeWhere((k, _) => k == 'links' || k == 'banner' || Look.textKeys.contains(k));
    expect(shape(look), shape(Look.defaults));
    // The texts sent as they are read exactly as designed.
    final designed = [for (final lang in ['en', 'ar']) S.language(lang)].map((w) => [w.visionA, w.visionB, w.heroA, w.heroB, w.heroLine]).toList();
    LookController.use(look);
    addTearDown(() => LookController.use(Look.defaults));
    expect([for (final lang in ['en', 'ar']) S.language(lang)].map((w) => [w.visionA, w.visionB, w.heroA, w.heroB, w.heroLine]).toList(), designed);
    expect(look.bannerText('en'), isNull);
    for (final page in ExamPage.values) {
      expect(page.url(arabic: false), isNot(contains('//mock')), reason: page.name);
    }
    expect(ExamPage.mock.url(arabic: true), 'https://australiandentalacademy.com/ar/mock_exam/');
  });
}
