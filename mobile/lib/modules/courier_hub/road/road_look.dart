import 'package:flutter/material.dart';

import '../../../core/config/build_config_data.dart';
import '../../../core/theme/app_look.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/theme/palette.dart';

/// 302 Yallapp Courier's own look, for its screens only (never a client's
/// app): Midnight, Ivory and Ember in wide bars that come in from the side
/// the language starts at, as the speed lines of its icon do. No gradients,
/// no glow, no glass; every word is on a plain colour it reads on.
@immutable
class Road {
  const Road._({
    required this.ground,
    required this.panel,
    required this.raised,
    required this.ink,
    required this.soft,
    required this.bar,
    required this.onBar,
    required this.steel,
    required this.idle,
    required this.emberInk,
    required this.afloat,
  });

  static Road of(BuildContext context) =>
      Theme.of(context).brightness == Brightness.dark ? night : day;

  static const night = Road._(
    ground: BrandColors.midnight,
    panel: Color(0xFF1B1F38),
    raised: Color(0xFF2E3454),
    ink: BrandColors.ivory,
    soft: Color(0xFFB4B9CC),
    bar: BrandColors.ivory,
    onBar: BrandColors.midnight,
    steel: Color(0xFFA9B5C7),
    idle: Color(0xFF3A4163),
    emberInk: Color(0xFFFF8A5B),
    afloat: Color(0xFF2E3454),
  );

  static const day = Road._(
    ground: Color(0xFFE9ECF1),
    panel: Color(0xFFFFFFFF),
    raised: Color(0xFFDDE2EA),
    ink: BrandColors.midnight,
    soft: Color(0xFF4F556B),
    bar: BrandColors.midnight,
    onBar: BrandColors.ivory,
    steel: Color(0xFFB3BECE),
    idle: Color(0xFFBCC5D2),
    emberInk: BrandColors.emberText,
    afloat: Color(0xFFFFFFFF),
  );

  /// The first bar and the main action; its words are always Midnight.
  static const ember = BrandColors.ember;
  static const onEmber = BrandColors.midnight;

  /// Behind the content.
  final Color ground;

  /// A sheet or a panel on [ground], and a button on a panel.
  final Color panel;
  final Color raised;

  final Color ink;
  final Color soft;

  /// The second bar, and its words.
  final Color bar;
  final Color onBar;

  /// The third bar; its words are Midnight.
  final Color steel;

  /// What isn't on: a day in the chart, the road already driven.
  final Color idle;

  /// Ember words on [ground] or [panel].
  final Color emberInk;

  /// A button over the map: apart from the map and from the sheet.
  final Color afloat;
}

/// 302 The Arabic of Yallapp Courier: a kufi with square shoulders, as
/// plain as a road sign (SIL OFL, bundled).
const roadArabicFont = 'Noto Kufi Arabic';

/// The look's font, for what Material draws in a style of its own.
String? roadFont(BuildContext context) =>
    Theme.of(context).textTheme.bodyMedium?.fontFamily;

/// 302 [Road] as the app's look, so what Yallapp Courier shares with the
/// other apps (settings, notifications, dialogs, messages) wears it too.
class RoadLook extends AppLook {
  // ignore: prefer_const_constructors_in_immutables
  RoadLook({required String language})
    : super(
        template: AppTemplate.bold,
        font: language == 'ar' ? roadArabicFont : 'Bricolage Grotesque',
        fallback: const [roadArabicFont, ...fontFallback],
        primary: BrandColors.midnight,
      );

  @override
  ThemeData theme(Brightness brightness) {
    final dark = brightness == Brightness.dark;
    final road = dark ? Road.night : Road.day;
    final theme = buildAppTheme(
      // Buttons in the bar's colour: Ivory by night, Midnight by day.
      primary: road.bar,
      brightness: brightness,
      template: template,
      fontFamily: font,
      corners: corners,
      cards: cards,
      fallback: fallback,
      darkBackground: Road.night.ground,
      darkSurface: Road.night.panel,
      lightBackground: Road.day.ground,
      lightSurface: Road.day.panel,
    );
    const pill = StadiumBorder();
    return theme.copyWith(
      segmentedButtonTheme: SegmentedButtonThemeData(
        style: ButtonStyle(
          minimumSize: const WidgetStatePropertyAll(Size(48, 54)),
          backgroundColor: WidgetStateProperty.resolveWith(
            (s) => s.contains(WidgetState.selected) ? road.bar : road.panel,
          ),
          foregroundColor: WidgetStateProperty.resolveWith(
            (s) => s.contains(WidgetState.selected) ? road.onBar : road.ink,
          ),
          side: WidgetStatePropertyAll(BorderSide(color: road.raised)),
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: theme.filledButtonTheme.style?.copyWith(
          minimumSize: const WidgetStatePropertyAll(Size.fromHeight(60)),
          shape: const WidgetStatePropertyAll(pill),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: theme.outlinedButtonTheme.style?.copyWith(
          shape: const WidgetStatePropertyAll(pill),
        ),
      ),
    );
  }
}
