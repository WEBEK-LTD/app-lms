import 'package:flutter/foundation.dart';

import '../../../../core/theme/app_theme.dart' show fontFallback;

/// 318.5 A face a look writes in: its family, and the families that draw
/// the letters it hasn't (the theme's: the Arabic text's own font, then
/// Readex Pro, which is in the app). A scene paints its words itself
/// (TextPainter), where nothing of the theme reaches them: with the family
/// alone, Arabic words were empty boxes on the web until the look's
/// downloaded font was there, and for good when it couldn't be had.
///
/// Whatever a scene keeps by its face (a word cut in a wall, a printed
/// film) is made again when either of the two changes.
@immutable
class LookFace {
  const LookFace(this.family, [this.fallback = fontFallback]);

  final String family;
  final List<String> fallback;

  @override
  bool operator ==(Object other) =>
      other is LookFace &&
      other.family == family &&
      listEquals(other.fallback, fallback);

  @override
  int get hashCode => Object.hash(family, Object.hashAll(fallback));

  /// Part of the keys that are words.
  @override
  String toString() => [family, ...fallback].join(',');
}
