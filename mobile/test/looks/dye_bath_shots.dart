// Draws the dye bath frame by frame into OUT, to look at.
import 'dart:io';
import 'dart:ui' as ui;
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/modules/shared/pages/looks/dye_bath.dart';
import 'package:yallapp/modules/shared/pages/looks/look_piece.dart';

void main() {
  final s = Platform.environment['OUT']!;
  testWidgets('bath', (tester) async {
    tester.view..physicalSize = const Size(780, 1688)..devicePixelRatio = 2;
    LookShaders.photo = (u) => FileImage(File(u));
    await tester.runAsync(() async {
      final l = FontLoader('Reem Kufi')..addFont(File('$s/ReemKufi.ttf').readAsBytes().then((b) => b.buffer.asByteData()));
      await l.load();
    });
    const names = {'white': ('أبيض', 0xFFF2F0EC), 'camel': ('جملي', 0xFFA9743A), 'navy': ('كحلي', 0xFF1C2747), 'black': ('أسود', 0xFF17171A), 'sand': ('رملي', 0xFFC4A986), 'burgundy': ('نبيتي', 0xFF5B1622), 'forest': ('أخضر', 0xFF1C4032), 'espresso': ('إسبريسو', 0xFF3B281E)};
    final dyes = [for (final e in names.entries) LookDye(key: e.key, name: e.value.$1, color: Color(e.value.$2), imageUrl: '$s/png/polo-${e.key}.png')];
    var sel = 5;
    late StateSetter set;
    final key = GlobalKey();
    await tester.pumpWidget(MaterialApp(debugShowCheckedModeBanner: false, home: Directionality(textDirection: TextDirection.rtl, child: RepaintBoundary(key: key, child: Material(child: StatefulBuilder(builder: (c, st) { set = st; return DyeBath(dyes: dyes, selected: sel, onSelect: (i) => set(() => sel = i), height: 844, page: const Color(0xFFF4F1EC), face: 'Reem Kufi', top: 108); }))))));
    Future<void> settle() async { for (var i = 0; i < 6; i++) { await tester.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 250))); await tester.pump(const Duration(milliseconds: 16)); } }
    await settle();
    Future<void> shot(String n) async {
      await tester.runAsync(() async {
        final img = await (key.currentContext!.findRenderObject()! as RenderRepaintBoundary).toImage(pixelRatio: 2);
        final b = await img.toByteData(format: ui.ImageByteFormat.png);
        File('$s/bath-$n.png').writeAsBytesSync(b!.buffer.asUint8List());
      });
    }
    for (var i = 0; i < 60; i++) { await tester.pump(const Duration(milliseconds: 40)); }
    await shot('0');
    await tester.tap(find.byKey(const ValueKey('dye-bead-forest')));
    await tester.pump();
    for (final (n, ms) in [('1', 300), ('2', 800), ('3', 400), ('4', 1600)]) {
      for (var i = 0; i < ms ~/ 20; i++) { await tester.pump(const Duration(milliseconds: 20)); }
      await shot(n);
    }
    await tester.pumpWidget(const SizedBox());
  });
}
