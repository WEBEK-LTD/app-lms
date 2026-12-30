import 'package:flutter/widgets.dart';

import 'asli/asli_scenes.dart';
import 'bayt/bayt_scenes.dart';
import 'dolab/dolab_scenes.dart';
import 'koshk/koshk_scenes.dart';
import 'look_face.dart';
import 'look_piece.dart';
import 'malaab/malaab_scenes.dart';
import 'sabgha/sabgha_scenes.dart';
import 'tarzi/tarzi_scenes.dart';

/// 311 What a scene of a look is drawn from. Everything in it is the shop's
/// own: a scene names no product, price or word of its own.
class LookSceneArgs {
  const LookSceneArgs({
    required this.scene,
    required this.page,
    required this.dark,
    required this.face,
    required this.textFace,
    this.title,
    this.button,
    this.height,
    this.topInset = 0,
    this.imageUrls = const [],
    this.piece,
    this.dye = 0,
    this.onDye,
    this.size,
    this.onSize,
    this.onBuy,
    this.buyLabel = '',
    this.onOpen,
    this.items = const [],
    this.onItem,
  });

  /// Which scene (`LOOK_SCENES` in the platform's lib/pages/types.ts).
  final String scene;

  /// The page's background and whether it is night.
  final Color page;
  final bool dark;

  /// The look's display face and the face of everything else.
  final LookFace face;
  final LookFace textFace;

  /// The scene's words as the owner wrote them (its big word or headline),
  /// and its button's.
  final String? title;
  final String? button;

  /// Its height as the owner set it; missing, the scene's own.
  final double? height;

  /// How much of its top is under the status bar and the header: nothing
  /// to read or touch goes there.
  final double topInset;

  /// The owner's own pictures (a campaign's), when the scene takes some.
  final List<String> imageUrls;

  /// The product on the stage: its colours, sizes and price, the colour and
  /// size chosen. Choosing calls back; the page holds what is chosen.
  final LookPiece? piece;
  final int dye;
  final ValueChanged<int>? onDye;
  final String? size;
  final ValueChanged<String>? onSize;

  /// Adds it to the bag (null: it can't be bought now), under [buyLabel].
  /// Without a size chosen it still calls: the page asks for one.
  final VoidCallback? onBuy;
  final String buyLabel;
  final VoidCallback? onOpen;

  /// The products, or the categories, a list scene shows.
  final List<LookItem> items;
  final ValueChanged<int>? onItem;
}

typedef LookSceneBuilder = Widget Function(LookSceneArgs args);

/// Every scene the app draws, `<look>/<scene>`. One it doesn't know shows
/// nothing (an app older than the look).
final Map<String, LookSceneBuilder> lookScenes = {
  for (final e in sabghaScenes.entries) 'sabgha/${e.key}': e.value,
  for (final e in asliScenes.entries) 'asli/${e.key}': e.value,
  for (final e in baytScenes.entries) 'bayt/${e.key}': e.value,
  for (final e in dolabScenes.entries) 'dolab/${e.key}': e.value,
  for (final e in koshkScenes.entries) 'koshk/${e.key}': e.value,
  for (final e in malaabScenes.entries) 'malaab/${e.key}': e.value,
  for (final e in tarziScenes.entries) 'tarzi/${e.key}': e.value,
};
