import 'dart:io';
import 'dart:typed_data';

import 'package:flutter_riverpod/misc.dart' show Override;
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/theme/fonts/font_cache.dart';
import 'package:yallapp/core/theme/fonts/remote_fonts.dart';

import 'demo_api.dart';
import 'studio_demo.dart';

/// 260.8 The car showroom for the website's pictures of it
/// (/solutions/car-showroom): a project started from Diwan, Mizan or
/// Layan (test/support/showroom/<template>.json) with the sample cars
/// (test/support/showroom/api.json), both written by
/// platform/web/tests/unit/phase260-showroom-shots.test.ts.

/// The three templates' projects and 266 the two premium ones (Majd,
/// Raya), by their name.
final showroomProjects = {
  for (final name in const ['diwan', 'mizan', 'layan', 'majd', 'raya'])
    name: StudioDemo.file('showroom/$name.json'),
};

/// 266 The showroom [template]'s pictures show, in [language]: its own
/// name from its file (Diwan Motors, Mizan Auto, Layan Cars, Majd Motors,
/// Raya Auto).
String showroomName(String template, [String language = 'en']) =>
    showroomProjects[template]!.appNameIn(language) ?? 'Diwan Motors';

/// The showroom's app made from [template]'s project; 266 with its lists
/// in [language] where its file has them.
DemoApi showroomStudioApi(String template, {String language = 'en'}) {
  final demo = showroomProjects[template]!;
  return demo.apply(
    DemoApi.showroom(),
    appName: showroomName(template, language),
    primaryColor: switch (template) {
      'mizan' => '#E1251B',
      'layan' => '#4A6378',
      // 266 The premium two.
      'majd' => '#8C6A32',
      'raya' => '#0D0D0D',
      _ => '#16130F',
    },
    lists: {
      for (final MapEntry(:key, :value)
          in (demo.listsIn(language) ?? const <String, dynamic>{}).entries)
        key: (value as List).cast<Map<String, dynamic>>(),
    },
  );
}

/// The project's pictures and every showroom photo
/// (platform/web/public/showroom-photos, CC0 1.0) in the image cache.
Future<void> prepareShowroom(WidgetTester tester, String template) {
  final photos = Directory('../platform/web/public/showroom-photos')
      .listSync()
      .whereType<File>()
      .map((f) => f.uri.pathSegments.last)
      .where((name) => name.endsWith('.jpg'))
      .map((name) => '/showroom-photos/$name');
  return showroomProjects[template]!.prepare(tester, photos);
}

/// The templates' own fonts (IBM Plex Sans, IBM Plex Sans Condensed,
/// Alexandria), from the copies tool/showroom_screenshots.sh downloads to
/// build/showroom-fonts from the font library the platform serves them from.
final showroomFontOverrides = <Override>[
  remoteFontDepsProvider.overrideWithValue(
    RemoteFontDeps(
      fetch: (url) async {
        const prefix = '/api/v1/fonts/';
        final at = url.path.indexOf(prefix);
        if (at < 0) return null;
        final file = File(
          'build/showroom-fonts/'
          '${Uri.decodeComponent(url.path.substring(at + prefix.length))}',
        );
        return file.existsSync() ? file.readAsBytesSync() : null;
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
