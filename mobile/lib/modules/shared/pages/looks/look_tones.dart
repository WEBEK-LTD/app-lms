import 'dart:math' as math;

import 'package:flutter/painting.dart';

/// 311 From one dye to everything the look Sabgha needs: the wall it lights,
/// the liquid it makes, and the words that can be read on it.
class LookTones {
  const LookTones({
    required this.light,
    required this.word,
    required this.off,
    required this.lit,
    required this.wall,
    required this.edge,
    required this.shallow,
    required this.deep,
  });

  factory LookTones.of(Color dye) {
    final (l, a, b) = _toLab(dye);
    final light = _contrast(ink, dye) > _contrast(bone, dye);
    final grey = math.sqrt(a * a + b * b) < 0.035;
    Color at(double l, [double c = 1, double cool = 0]) =>
        _fromLab(l.clamp(0, 1), a * c - cool * 0.006, b * c - cool * 0.016);
    if (light) {
      final k = grey ? 1.0 : 0.0;
      return LookTones(
        light: true,
        word: ink,
        off: bone,
        lit: at(l + 0.015, 0.9),
        wall: at(l - 0.055, 0.95, k * 0.5),
        edge: at(l - 0.17, 1, k),
        shallow: at(l - 0.15, 1.02, k),
        deep: at(l - 0.36, 1.05, k * 1.4),
      );
    }
    return LookTones(
      light: false,
      word: bone,
      off: at(l),
      lit: at(l + (l < 0.24 ? 0.16 : 0.105), 1.05),
      wall: at(l + (l < 0.24 ? 0.045 : 0.012)),
      edge: at(l * 0.58, 0.9),
      shallow: at(l * 0.86, 1.02),
      deep: at(l * 0.44, 0.86),
    );
  }

  static const bone = Color(0xFFF4F1EC);
  static const ink = Color(0xFF0F172A);

  /// Whether [word] is the dark ink (a pale dye).
  final bool light;

  /// The letters on the dye, and what reads on a button of their colour.
  final Color word;
  final Color off;

  /// The set: its lit middle, its wall and its dark edge.
  final Color lit;
  final Color wall;
  final Color edge;

  /// The liquid, where it is thin and where it is deep.
  final Color shallow;
  final Color deep;

  static double _linear(double c) => c <= 0.04045
      ? c / 12.92
      : math.pow((c + 0.055) / 1.055, 2.4).toDouble();
  static double _gamma(double c) => c <= 0.0031308
      ? c * 12.92
      : 1.055 * math.pow(c, 1 / 2.4).toDouble() - 0.055;
  static double _cbrt(double v) =>
      v <= 0 ? 0 : math.pow(v, 1 / 3).toDouble();

  static double _contrast(Color a, Color b) {
    final x = a.computeLuminance(), y = b.computeLuminance();
    return (math.max(x, y) + 0.05) / (math.min(x, y) + 0.05);
  }

  static (double, double, double) _toLab(Color c) {
    final r = _linear(c.r), g = _linear(c.g), b = _linear(c.b);
    final l = _cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    final m = _cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    final s = _cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return (
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    );
  }

  static Color _fromLab(double light, double a, double b) {
    double cube(double v) => v * v * v;
    final l = cube(light + 0.3963377774 * a + 0.2158037573 * b);
    final m = cube(light - 0.1055613458 * a - 0.0638541728 * b);
    final s = cube(light - 0.0894841775 * a - 1.291485548 * b);
    double out(double v) => _gamma(v.clamp(0, 1)).clamp(0, 1);
    return Color.from(
      alpha: 1,
      red: out(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
      green: out(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
      blue: out(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
    );
  }
}
