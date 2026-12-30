import '../look_scene.dart';
import 'bayt_hero.dart';
import 'bayt_lists.dart';
import 'bayt_pages.dart';

/// 311 The scenes of the look Bayt (البيت): a house of coloured lime walls
/// where the sun writes.
final Map<String, LookSceneBuilder> baytScenes = {
  'hero': (a) => BaytHero(a),
  'shop': (a) => BaytSign(a),
  'cart': (a) => BaytBench(a),
  'product': (a) => BaytStage(a),
  'products': (a) => BaytWashing(a),
  'categories': (a) => BaytWalls(a),
};

/// The gutter of a page of the house.
double baytGutter(double width) => (width * .046).clamp(16.0, 40.0);
