import 'package:flutter/widgets.dart';
import 'package:material_symbols_icons/symbols.dart';

/// 315 The icons a kind of entry may have (`icon` in
/// platform/web/src/lib/owner/content/collections); a name this version
/// doesn't know gets a plain one.
IconData contentIcon(String name) => _icons[name] ?? Symbols.category_rounded;

const _icons = <String, IconData>{};
