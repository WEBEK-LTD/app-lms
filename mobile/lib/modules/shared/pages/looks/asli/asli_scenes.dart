import '../look_scene.dart';
import 'asli_hero.dart';
import 'asli_lists.dart';
import 'asli_pages.dart';

/// 311 The scenes of the look Asli (الأصلي): everything stands before one
/// studio wall. Two shapes only: the circle, for what one picks, and the
/// straight cut, for photographs and buttons.
final Map<String, LookSceneBuilder> asliScenes = {
  'hero': (a) => AsliHero(a),
  'shop': (a) => AsliHead(a),
  'cart': (a) => AsliStudio(a),
  'product': (a) => AsliStage(a),
  'products': (a) => AsliRow(a),
  'categories': (a) => AsliRounds(a),
};
