import 'package:flutter/widgets.dart';

import 'palette.dart';

/// 267.5 A street map in the look's own colours: the map company's tiles
/// (whatever their style) drawn almost grey, between the look's ink and its
/// page, so a map sits on the page like print. By day the land and the
/// streets are the page's paper and the names its ink; by night the map is
/// turned over, the streets the dark page and the names a soft light ink.
/// A little of the tiles' own colour stays, so water and parks still read.
ColorFilter mapTint(AppPalette p) => ColorFilter.matrix(mapTintMatrix(p));

/// [mapTint]'s colour matrix.
List<double> mapTintMatrix(AppPalette p) {
  final dark = p.brightness == Brightness.dark;
  // The darkest and the lightest the map goes: by day the page's own
  // colour, deep for the names and light for the land.
  final ink = dark
      ? Color.lerp(p.background, p.textSecondary, 0.6)!
      : Color.lerp(p.background, const Color(0xFF000000), 0.8)!;
  // A little lighter than the page, so the land (a touch darker than the
  // streets on most maps) is the page's own colour by day, and by night the
  // streets aren't black.
  final paper = Color.lerp(p.background, p.surface, 0.6)!;
  // How much of the tiles' own colour stays, and how far the night map's
  // greys are spread (its land and streets are close in light): its names
  // end up nearly the look's secondary text.
  final keep = dark ? 0.18 : 0.3;
  final spread = dark ? 1.3 : 1.0;
  const w = [0.2126, 0.7152, 0.0722];
  final ends = [(ink.r, paper.r), (ink.g, paper.g), (ink.b, paper.b)];
  final m = <double>[];
  for (var i = 0; i < 3; i++) {
    final (inkC, paperC) = ends[i];
    // By day a channel goes from the ink (black) to the paper (white); by
    // night from the paper (white) to the ink (black).
    final from = dark ? paperC : inkC;
    final range = ((dark ? inkC : paperC) - from) * spread;
    for (var j = 0; j < 3; j++) {
      // The tile's light, with a little of its own colour kept.
      final own = (i == j ? keep : 0.0);
      final grey = (1 - keep) * w[j];
      final light = dark ? own - keep * w[j] - w[j] : own + grey;
      m.add(range * light);
    }
    m
      ..add(0)
      ..add(255 * (from + (dark ? range : 0)));
  }
  m.addAll(const [0, 0, 0, 1, 0]);
  return m;
}

/// 267.5 [tiles] (a map's tile layer) in the look's colours ([mapTint]).
Widget tintedTiles(AppPalette p, Widget tiles) =>
    ColorFiltered(colorFilter: mapTint(p), child: tiles);
