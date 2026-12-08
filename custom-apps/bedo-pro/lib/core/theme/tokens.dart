import 'package:material_ui/material_ui.dart';

/// The Australian Dental Academy's WDA brand, as the app draws it.
///
/// Navy carries the brand, red is the one action colour, sky is the second
/// voice (numbers, links on navy). No gradients: every surface is a flat
/// colour, and depth comes from hairlines and one soft shadow.
abstract final class Brand {
  static const navy = Color(0xFF0A2A47);
  static const navyDeep = Color(0xFF0F3C63);
  static const red = Color(0xFFD4202B);
  static const redPressed = Color(0xFFB81A24);
  static const sky = Color(0xFF4B89BC);
  static const skyOnNavy = Color(0xFF8DB9E0);
  static const mist = Color(0xFFA9BBD0);
}

/// The colours of one appearance (light or dark).
@immutable
class Palette extends ThemeExtension<Palette> {
  const Palette({
    required this.ground,
    required this.surface,
    required this.raised,
    required this.ink,
    required this.muted,
    required this.faint,
    required this.line,
    required this.navyBlock,
    required this.onNavy,
    required this.onNavyMuted,
    required this.accent,
    required this.accentText,
    required this.skyText,
    required this.skyTint,
    required this.redTint,
    required this.skeleton,
    required this.shadow,
    required this.isDark,
  });

  /// The page.
  final Color ground;

  /// Cards and sheets.
  final Color surface;

  /// A card on a card (chips, wells).
  final Color raised;
  final Color ink;
  final Color muted;
  final Color faint;
  final Color line;

  /// The brand's navy blocks (by night a deeper navy that still reads as one).
  final Color navyBlock;
  final Color onNavy;
  final Color onNavyMuted;

  /// The red of buttons and the one thing that matters on a screen.
  final Color accent;

  /// Red words, readable on [ground].
  final Color accentText;

  /// Sky words, readable on [ground].
  final Color skyText;
  final Color skyTint;
  final Color redTint;
  final Color skeleton;
  final Color shadow;
  final bool isDark;

  static const light = Palette(
    ground: Color(0xFFF4F7FA),
    surface: Color(0xFFFFFFFF),
    raised: Color(0xFFEEF2F7),
    ink: Color(0xFF0A2A47),
    muted: Color(0xFF56657A),
    faint: Color(0xFF8A97A8),
    line: Color(0xFFE3E8EF),
    navyBlock: Brand.navy,
    onNavy: Colors.white,
    onNavyMuted: Brand.mist,
    accent: Brand.red,
    accentText: Color(0xFFC41C26),
    skyText: Color(0xFF2F6EA3),
    skyTint: Color(0xFFE7F0F8),
    redTint: Color(0xFFFBE9EA),
    skeleton: Color(0xFFE6EBF1),
    shadow: Color(0x1A0A2A47),
    isDark: false,
  );

  static const dark = Palette(
    ground: Color(0xFF061B30),
    surface: Color(0xFF0C2742),
    raised: Color(0xFF12324F),
    ink: Color(0xFFF2F6FA),
    muted: Color(0xFFA9BBD0),
    faint: Color(0xFF7189A3),
    line: Color(0xFF1A3D5E),
    navyBlock: Color(0xFF0F3C63),
    onNavy: Colors.white,
    onNavyMuted: Color(0xFFB7C8DA),
    accent: Brand.red,
    accentText: Color(0xFFFF6B73),
    skyText: Color(0xFF8DB9E0),
    skyTint: Color(0xFF123A5C),
    redTint: Color(0xFF3A1A24),
    skeleton: Color(0xFF12324F),
    shadow: Color(0x66000000),
    isDark: true,
  );

  @override
  Palette copyWith() => this;

  @override
  Palette lerp(Palette? other, double t) => t < 0.5 ? this : (other ?? this);
}

/// Spacing on a 4-point grid, and the corners.
abstract final class Space {
  static const xs = 4.0;
  static const s = 8.0;
  static const m = 12.0;
  static const l = 16.0;
  static const xl = 20.0;
  static const xxl = 28.0;
  static const section = 44.0;

  /// The page's side margin.
  static const gutter = 20.0;
}

abstract final class Corner {
  static const chip = 10.0;
  static const card = 16.0;
  static const panel = 20.0;
  static const sheet = 26.0;
  static const button = 14.0;
}

extension PaletteOf on BuildContext {
  Palette get palette => Theme.of(this).extension<Palette>()!;
  bool get isRtl => Directionality.of(this) == TextDirection.rtl;
}
