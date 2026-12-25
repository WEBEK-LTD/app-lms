import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/theme/palette.dart';

/// 295.10 The words over a fill of any colour, the same rule as the site's
/// canvas has (platform/web/src/components/studio/inks.ts, the same table in
/// tests/unit/phase295-readable.test.ts).
void main() {
  test('are white where white reads, near black elsewhere', () {
    const white = Colors.white;
    const black = Color(0xFF111111);
    final table = <Color, Color>{
      Color(0xFF1D2B4F): white,
      Color(0xFFFF5A1F): white,
      Color(0xFFC77A12): white,
      Color(0xFFA4503F): white,
      Color(0xFFC6F24E): black,
      Color(0xFFE3B341): black,
      Color(0xFF8FDDB9): black,
      Color(0xFFFFFFFF): black,
    };
    table.forEach((fill, ink) => expect(inkOn(fill), ink, reason: '$fill'));
  });

  test('a colour written as words is darker on a light card, lighter on a '
      'dark one', () {
    expect(
      readableOn(const Color(0xFF1D2B4F), Colors.white),
      const Color(0xFF1D2B4F),
    );
    for (final (color, card) in const [
      (Color(0xFFC6F24E), Color(0xFFFFFFFF)),
      (Color(0xFFE3B341), Color(0xFFF4EFE6)),
      (Color(0xFF173B2F), Color(0xFF17162E)),
    ]) {
      expect(
        contrastRatio(readableOn(color, card), card),
        greaterThanOrEqualTo(4.5),
        reason: '$color',
      );
    }
  });
}
