import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/format/bidi.dart';
import 'package:yallapp/core/l10n/l10n.dart';

/// 295.13 A sum put into one of the app's own sentences ("Paid: $316",
/// "Join for $49") is kept whole inside it (core/format/bidi.dart): after
/// Arabic letters its sign went to its other side ("316$").
void main() {
  test('every sum in a sentence of the app\'s is isolated', () {
    final bare = <String>[];
    // A sum straight among a sentence's values; what is only read aloud
    // needs nothing.
    final sum = RegExp(
      r'(?<!semanticsLabel: context\.)\b(?:l|l10n|currentL10n)\.[a-zA-Z0-9]+'
      r'\((?:[^()]*,)?\s*[a-zA-Z0-9_.!?]*[fF]ormatted\b',
    );
    for (final file in Directory('lib').listSync(recursive: true)) {
      if (file is! File || !file.path.endsWith('.dart')) continue;
      final source = file.readAsStringSync();
      for (final m in sum.allMatches(source)) {
        final line = '\n'.allMatches(source.substring(0, m.start)).length + 1;
        bare.add('${file.path}:$line ${m.group(0)}');
      }
    }
    expect(bare, isEmpty);
  });

  test('in Arabic its sign stays where it is written', () {
    setCurrentLanguage('ar');
    addTearDown(() => setCurrentLanguage('en'));
    expect(
      currentL10n.travelPaid(isolate(r'$316')),
      contains('\u2068\$316\u2069'),
    );
    expect(ltrRun('−E£40'), '\u2066−E£40\u2069');
    setCurrentLanguage('en');
    expect(currentL10n.travelPaid(isolate(r'$316')), r'Paid: $316');
  });
}
