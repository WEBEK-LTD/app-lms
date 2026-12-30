import '../look_scene.dart';
import 'dolab_cabinet.dart';
import 'dolab_hero.dart';
import 'dolab_wall.dart';

/// 311 The scenes of the look Dolab (دولاب): the shop is his wardrobe.
final Map<String, LookSceneBuilder> dolabScenes = {
  'hero': DolabHero.new,
  'shop': DolabShop.new,
  'cart': DolabCart.new,
  'product': DolabPeg.new,
  'products': DolabRails.new,
  'categories': DolabCabinet.new,
};
