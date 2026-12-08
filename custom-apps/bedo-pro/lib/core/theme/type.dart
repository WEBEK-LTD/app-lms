import 'package:material_ui/material_ui.dart';

import 'tokens.dart';

/// Bedo Pro's own type scale: Plus Jakarta Sans in English, Cairo in Arabic.
///
/// Large sizes are set tight (negative tracking, short leading) in Latin;
/// Arabic keeps its letters joined (no tracking) and gets more leading,
/// since its marks sit above and below the line.
@immutable
class BedoType {
  const BedoType._(this.arabic);

  final bool arabic;

  static const latinFamily = 'Plus Jakarta Sans';
  static const arabicFamily = 'Cairo';

  static BedoType of(BuildContext context) => BedoType._(Localizations.localeOf(context).languageCode == 'ar');

  String get family => arabic ? arabicFamily : latinFamily;

  TextStyle _s(double size, FontWeight weight, double latinHeight, double tracking, {double? arabicHeight}) => TextStyle(
    fontFamily: family,
    fontSize: size,
    fontWeight: weight,
    height: arabic ? (arabicHeight ?? latinHeight + 0.22) : latinHeight,
    letterSpacing: arabic ? 0 : tracking,
    fontVariations: arabic ? null : [FontVariation('wght', weight.value.toDouble())],
  );

  /// The one big line of a screen (the welcome, a course's name).
  TextStyle get display => _s(42, FontWeight.w700, 1.02, -1.7, arabicHeight: 1.3);

  /// A screen's title.
  TextStyle get headline => _s(30, FontWeight.w700, 1.08, -1.0, arabicHeight: 1.35);

  /// A section's line ("One program. Two parts.").
  TextStyle get title => _s(23, FontWeight.w700, 1.14, -0.6);

  /// A card's name.
  TextStyle get heading => _s(17, FontWeight.w700, 1.25, -0.25);
  TextStyle get body => _s(15, FontWeight.w400, 1.55, -0.05, arabicHeight: 1.7);
  TextStyle get small => _s(13, FontWeight.w500, 1.45, 0, arabicHeight: 1.6);
  TextStyle get label => _s(14, FontWeight.w700, 1.2, -0.1);

  /// The small capitals over a section ("THE PROGRAM").
  TextStyle get kicker => arabic ? _s(12.5, FontWeight.w700, 1.3, 0) : _s(11, FontWeight.w800, 1.2, 1.6);

  /// Figures: a percent, a count.
  TextStyle numeral(double size) => _s(
    size,
    FontWeight.w700,
    1.0,
    arabic ? 0 : -size * 0.045,
  ).copyWith(fontFamily: latinFamily, fontVariations: const [FontVariation('wght', 700)], fontFeatures: const [FontFeature.tabularFigures()]);

  /// Kicker text as it's shown: capitals in English.
  String caps(String s) => arabic ? s : s.toUpperCase();
}

extension TypeOf on BuildContext {
  BedoType get type => BedoType.of(this);
}

ThemeData buildTheme(Palette p, {required bool arabic}) {
  final family = arabic ? BedoType.arabicFamily : BedoType.latinFamily;
  final base = ThemeData(
    useMaterial3: true,
    brightness: p.isDark ? Brightness.dark : Brightness.light,
    fontFamily: family,
    scaffoldBackgroundColor: Colors.transparent,
    colorScheme: ColorScheme(
      brightness: p.isDark ? Brightness.dark : Brightness.light,
      primary: p.isDark ? Brand.skyOnNavy : Brand.navy,
      onPrimary: p.isDark ? Brand.navy : Colors.white,
      secondary: Brand.red,
      onSecondary: Colors.white,
      error: p.accentText,
      onError: Colors.white,
      surface: p.surface,
      onSurface: p.ink,
    ),
    splashFactory: NoSplash.splashFactory,
    highlightColor: Colors.transparent,
    dividerColor: p.line,
    extensions: [p],
  );
  return base.copyWith(
    textSelectionTheme: TextSelectionThemeData(cursorColor: Brand.red, selectionColor: Brand.sky.withValues(alpha: 0.3), selectionHandleColor: Brand.red),
    pageTransitionsTheme: const PageTransitionsTheme(builders: {}),
  );
}
