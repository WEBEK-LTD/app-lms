import '../look_scene.dart';
import 'koshk_hero.dart';
import 'koshk_shelf.dart';
import 'koshk_tops.dart';

/// 311 The scenes of the look Koshk (كشك): everything is still in its wrap.
final Map<String, LookSceneBuilder> koshkScenes = {
  'hero': KoshkHero.new,
  'shop': KoshkShop.new,
  'cart': KoshkCart.new,
  'product': KoshkPacket.new,
  'products': KoshkShelf.new,
  'categories': KoshkCaps.new,
};
