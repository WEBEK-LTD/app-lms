import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:intl/intl.dart';
import 'package:yallapp/core/l10n/l10n.dart';
import 'package:yallapp/core/format/dates.dart';

/// 307 A date is written in the order of its language.
void main() {
  setUpAll(initializeDateFormatting);

  String at(String pattern, String locale) => DateFormat(
    datePattern(pattern, locale),
    locale,
  ).format(DateTime(2026, 10, 12, 19, 42));

  test('the month comes before the day in Chinese, Japanese and Korean', () {
    expect(at('d MMM', 'zh'), '10月12日');
    expect(at('d MMM y', 'ja'), '2026年10月12日');
    expect(at('EEE d MMM', 'ja'), '10月12日 (月)');
    expect(at('EEE d MMM', 'zh'), '10月12日 周一');
    expect(at('EEEE, d MMMM', 'ko'), '10월 12일 월요일');
    expect(at('d MMM, HH:mm', 'ko'), '10월 12일 19:42');
    expect(at('MMMM y', 'zh'), '2026年10月');
  });

  test('German, Spanish, Russian and Ukrainian dates', () {
    expect(at('d MMMM', 'de'), '12. Oktober');
    expect(at('d MMMM y', 'es'), '12 de octubre de 2026');
    expect(at('d MMM', 'es'), '12 oct');
    expect(at('MMMM y', 'ru'), 'октябрь 2026');
    expect(at('d MMMM', 'uk'), '12 жовтня');
  });

  test('the other languages as before', () {
    expect(at('EEE d MMM', 'en'), 'Mon 12 Oct');
    expect(at('d MMMM y', 'tr'), '12 Ekim 2026');
    expect(at('d MMMM', 'fr'), '12 octobre');
  });

  // 307 The iPhone and the App Store know an app's languages from this list.
  test('the iPhone app names every language', () {
    final plist = File('ios/Runner/Info.plist').readAsStringSync();
    final named = RegExp(
      r'<key>CFBundleLocalizations</key>\s*<array>(.*?)</array>',
      dotAll: true,
    ).firstMatch(plist)![1]!;
    expect(
      RegExp(r'<string>(\w+)</string>').allMatches(named).map((m) => m[1]!),
      unorderedEquals(supportedLanguages),
    );
  });
}
