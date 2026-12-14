import 'dart:io';
import 'dart:typed_data';

import 'package:flutter_riverpod/misc.dart' show Override;
import 'package:yallapp/core/theme/fonts/font_cache.dart';
import 'package:yallapp/core/theme/fonts/remote_fonts.dart';

/// 267 The free fonts a look's pages name (`appearance.page_fonts`), from
/// the platform's copies kept with the tests (support/fonts, each with its
/// licence), as the app downloads them: Playfair Display (Nakhla School's
/// look C) and Fraunces.
final pageFontOverrides = <Override>[
  remoteFontDepsProvider.overrideWithValue(
    RemoteFontDeps(
      fetch: (url) async {
        final path = url.path.toLowerCase();
        final file = path.contains('playfairdisplay')
            ? 'PlayfairDisplay.ttf'
            : path.contains('fraunces')
            ? 'Fraunces.ttf'
            : null;
        return file == null
            ? null
            : File('test/screenshots/support/fonts/$file').readAsBytesSync();
      },
      cache: _Cache(),
      register: flutterFontRegistrar,
    ),
  ),
];

class _Cache implements FontCache {
  final _files = <String, Uint8List>{};
  @override
  Future<Uint8List?> read(String key) async => _files[key];
  @override
  Future<void> write(String key, Uint8List bytes) async => _files[key] = bytes;
}
