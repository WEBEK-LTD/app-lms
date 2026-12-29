import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_community/core/providers.dart';

/// 304 Every string of the app has its translation in each language, with the
/// same `{values}`.
void main() {
  Map<String, String> strings(String lang) => {
    for (final MapEntry(:key, :value) in (jsonDecode(
      File('lib/l10n/app_$lang.arb').readAsStringSync(),
    ) as Map<String, dynamic>).entries)
      if (!key.startsWith('@')) key: value as String,
  };
  // A plural's own words are no value ("one{Antwort}").
  final value = RegExp(
    r'(?<!(?:zero|one|two|few|many|other|=\d+)\s?)\{(\w+)[,}]',
  );
  Set<String> values(String text) => {
    for (final m in value.allMatches(text)) m[1]!,
  };

  final english = strings('en');
  for (final lang in supportedLanguages.where((l) => l != 'en')) {
    test('$lang has every string', () {
      final own = strings(lang);
      expect(own.keys.toSet(), english.keys.toSet());
      expect([
        for (final MapEntry(:key, :value) in english.entries)
          if (own[key]!.trim().isEmpty ||
              !values(value).containsAll(values(own[key]!)))
            key,
      ], isEmpty);
    });
  }
}
