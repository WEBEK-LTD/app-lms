import 'package:flutter/painting.dart';

/// 311 What a look's scenes show of a product: its colours, each with its
/// own photo, its sizes and its price. Made from the shop's product
/// (look_source.dart), so a scene never names one.
class LookDye {
  const LookDye({
    required this.key,
    required this.name,
    required this.color,
    this.imageUrl,
    this.inStock = true,
  });

  final String key;
  final String name;
  final Color color;
  final String? imageUrl;
  final bool inStock;
}

class LookSize {
  const LookSize({
    required this.key,
    required this.name,
    this.inStock = true,
    this.kg,
  });

  final String key;
  final String name;
  final bool inStock;

  /// The body weight it is for, from and to, as the shop wrote it.
  final (double, double)? kg;
}

class LookPiece {
  const LookPiece({
    required this.id,
    required this.name,
    required this.price,
    required this.dyes,
    this.sizes = const [],
    this.wasPrice,
  });

  final int id;
  final String name;

  /// As the shop writes it ("890 EGP").
  final String price;
  final String? wasPrice;
  final List<LookDye> dyes;
  final List<LookSize> sizes;
}

/// 311 A list of the shop's products as a scene draws them: a name, a
/// price, a photo.
class LookItem {
  const LookItem({
    required this.id,
    required this.name,
    this.price,
    this.wasPrice,
    this.imageUrl,
  });

  final int id;
  final String name;
  final String? price;
  final String? wasPrice;
  final String? imageUrl;
}
