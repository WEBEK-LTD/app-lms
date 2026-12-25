import 'package:flutter/painting.dart';

/// 163, 295.16 Room for Arabic letters. The app's Arabic face (Readex Pro)
/// gives its line 1.25 of its size, 0.25 of it under the baseline, yet its
/// letters reach 0.5 under it (ي ج ح ع م) and 1.02 over it (أ). A title's
/// 1.04 or 1.1, made for a Latin display face, let them draw over what
/// follows: Leqaa's "رحلة زهورك إليهم" over the journey's card, the dots of
/// Safra's "بالي" over the line under it, more so at a larger text size.
const double arabicLeading = 1.5;

final _arabicLetters = RegExp(
  '[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]',
);

/// Whether [text] has Arabic letters (Arabic, Persian, Urdu).
bool hasArabicLetters(String? text) =>
    text != null && _arabicLetters.hasMatch(text);

extension ArabicLeading on TextStyle {
  /// This style with a line tall enough for the letters of [text]: the
  /// height designed, but for Arabic never under [least], and the room shared
  /// over and under the letters. Latin text keeps its height. In a card of a
  /// fixed height a [least] of 1.35 still keeps two lines apart.
  TextStyle roomFor(String? text, {double least = arabicLeading}) {
    final designed = height;
    if (designed == null || designed >= least || !hasArabicLetters(text)) {
      return this;
    }
    return copyWith(
      height: least,
      leadingDistribution: TextLeadingDistribution.even,
    );
  }
}
