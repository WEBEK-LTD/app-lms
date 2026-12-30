import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/features/content/content_icons.dart';

/// 315 Every icon the website names for a kind of entry has one here
/// (tool/content_icons.py writes them).
void main() {
  test('the kinds of entry have their icons', () {
    final names = {
      for (final f in Directory(
        '../platform/web/src/lib/owner/content/collections',
      ).listSync().whereType<File>())
        for (final m in RegExp(
          r'^\s+icon: "([a-z0-9_]+)"',
          multiLine: true,
        ).allMatches(f.readAsStringSync()))
          m[1]!,
    };
    expect(names, isNotEmpty);
    expect(names.where((n) => !knowsContentIcon(n)), isEmpty);
  });
}
