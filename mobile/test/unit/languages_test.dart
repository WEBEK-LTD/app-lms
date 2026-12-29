import 'dart:convert';
import 'dart:io';

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/l10n/l10n.dart';
import 'package:yallapp/core/l10n/language.dart';

Map<String, dynamic> arb(String code) =>
    jsonDecode(File('lib/l10n/app_$code.arb').readAsStringSync())
        as Map<String, dynamic>;

void main() {
  test(
    'every English string has its translation in every language',
    () {
      final english = arb('en').keys.where((k) => !k.startsWith('@')).toSet();
      for (final code in supportedLanguages.where((c) => c != 'en')) {
        final strings = arb(code);
        expect(
          english.difference(strings.keys.toSet()),
          isEmpty,
          reason: 'missing in $code',
        );
        for (final key in english) {
          expect(
            (strings[key] as String).trim(),
            isNotEmpty,
            reason: '$code $key',
          );
        }
      }
    },
  );

  test('plurals and placeholders format in every language', () {
    for (final code in supportedLanguages) {
      final l10n = lookupAppLocalizations(Locale(code));
      for (final n in [0, 1, 2, 3, 11, 100]) {
        expect(l10n.lessonCount(n), isNotEmpty);
        expect(l10n.bedroomsCount(n), isNotEmpty);
      }
      expect(l10n.maintenanceMessage('Nile Homes'), contains('Nile Homes'));
      expect(l10n.countryName('TR'), isNotEmpty);
      expect(l10n.countryName('ZZ'), 'ZZ');
    }
    final en = lookupAppLocalizations(const Locale('en'));
    expect(en.lessonCount(1), '1 lesson');
    expect(en.lessonCount(12), '12 lessons');
    expect(en.countryName('EG'), 'Egypt');
  });

  test('304 the app speaks French, with French plurals', () {
    final fr = lookupAppLocalizations(const Locale('fr'));
    expect(fr.tabCart, 'Panier');
    expect(fr.bouquetStems(1), '1 tige');
    expect(fr.bouquetStems(12), '12 tiges');
  });

  test('307 and the languages after it, each with its own plurals', () {
    final ru = lookupAppLocalizations(const Locale('ru'));
    // One, few, many: 1 and 21, 2 to 4, 5 to 20.
    final forms = {
      for (final n in [1, 21, 2, 3, 5, 11])
        n: ru.lessonCount(n).replaceAll('$n', '#'),
    };
    expect(forms[1], forms[21]);
    expect(forms[2], forms[3]);
    expect(forms[5], forms[11]);
    expect({forms[1], forms[2], forms[5]}, hasLength(3));
    expect(
      lookupAppLocalizations(const Locale('ja')).lessonCount(1),
      contains('1'),
    );
  });

  test('language names are in their own language', () {
    expect(languageName('en'), 'English');
    expect(languageName('ar'), 'العربية');
    expect(languageName('tr'), 'Türkçe');
    expect(languageName('fr'), 'Français');
    expect(languageName('ur'), 'اردو');
    expect(languageName('ja'), '日本語');
  });

  group('resolveLanguage', () {
    const offered = Languages(defaultCode: 'en', available: ['en', 'ar']);

    test('the saved choice wins when offered', () {
      expect(
        resolveLanguage(saved: 'ar', device: ['en'], languages: offered),
        'ar',
      );
    });

    test('then the device language, then the default', () {
      expect(
        resolveLanguage(saved: null, device: ['de', 'ar'], languages: offered),
        'ar',
      );
      expect(
        resolveLanguage(saved: 'tr', device: ['de'], languages: offered),
        'en',
      );
    });

    test('before /config any shipped language may be used', () {
      expect(
        resolveLanguage(saved: null, device: ['tr'], languages: null),
        'tr',
      );
      // 304 Yallapp Courier, which has no server to say, in French too.
      expect(
        resolveLanguage(saved: null, device: ['fr'], languages: null),
        'fr',
      );
      expect(
        resolveLanguage(saved: null, device: ['it'], languages: null),
        'en',
      );
    });

    // 43 Any language the app's system widgets come in; others are dropped.
    test('Config.languages keeps any language the app can show', () {
      final languages = Languages.fromJson({
        'default': 'xx',
        'available': ['fr', 'xx', 'tr', 'en'],
      });
      expect(languages.available, ['fr', 'tr', 'en']);
      expect(languages.defaultCode, 'fr');
      expect(languages.list.map((l) => l.nativeName), [
        'Français',
        'Türkçe',
        'English',
      ]);
    });
  });
}
