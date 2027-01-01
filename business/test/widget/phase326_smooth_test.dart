import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/routing/paths.dart';
import 'package:yallapp_business/core/theme/once.dart';
import 'package:yallapp_business/core/theme/pharaonic_widgets.dart';

import '../support/nav.dart';
import '../support/test_app.dart';

/// 326 The Pharaonic theme is as light as the default: its ground and its
/// friezes are drawn once, whatever moves over them.
void main() {
  setUp(Once.clear);

  testWidgets('scrolling and opening screens draw no ornament again', (
    tester,
  ) async {
    final app = TestApp(preferences: const {'yb.app_theme': 'pharaonic'});
    await app.pump(tester);
    await go(tester, app, Paths.more);
    await go(tester, app, Paths.orders);
    await push(tester, app, Paths.appearance);
    await tester.pageBack();
    await settle(tester);

    final before = Once.drawn;
    await tester.drag(find.byType(Scrollable).first, const Offset(0, -300));
    for (var i = 0; i < 20; i++) {
      await tester.pump(const Duration(milliseconds: 16));
    }
    await go(tester, app, Paths.more);
    await push(tester, app, Paths.appearance);
    expect(Once.drawn, before);
  });

  testWidgets('the ground has its own layer, under the page', (tester) async {
    final app = TestApp(preferences: const {'yb.app_theme': 'pharaonic'});
    await app.pump(tester);
    final ground = find.descendant(
      of: find.byType(PharaonicBackdrop).first,
      matching: find.byType(RepaintBoundary),
    );
    expect(tester.renderObject(ground.first), isA<RenderRepaintBoundary>());
  });
}
