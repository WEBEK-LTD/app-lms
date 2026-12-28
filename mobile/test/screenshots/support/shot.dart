import 'dart:convert';
import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_symbols_icons/symbols.dart';

/// The screenshots are 360 x 780 points at 3x: 1080 x 2340 pixels.
const shotSize = Size(360, 780);
const shotPixelRatio = 3.0;

/// The height of the drawn status bar, also the view's top inset.
const statusBarHeight = 28.0;

/// The gesture bar at the bottom of a modern phone.
const gestureBarHeight = 12.0;

/// Loads every font the app bundles (FontManifest.json), so text and
/// Material Symbols render as on a phone instead of in the test font.
Future<void> loadAppFonts() async {
  final manifest =
      json.decode(await rootBundle.loadString('FontManifest.json')) as List;
  for (final entry in manifest.cast<Map<String, dynamic>>()) {
    final loader = FontLoader(entry['family'] as String);
    for (final font in (entry['fonts'] as List).cast<Map<String, dynamic>>()) {
      loader.addFont(rootBundle.load(font['asset'] as String));
    }
    await loader.load();
  }
}

/// Sizes the test view like a 360 x 780 phone with a status bar and a
/// gesture bar.
void usePhone(WidgetTester tester, {Size size = shotSize}) {
  tester.view
    ..physicalSize = size * shotPixelRatio
    ..devicePixelRatio = shotPixelRatio
    ..padding = const FakeViewPadding(
      top: statusBarHeight * shotPixelRatio,
      bottom: gestureBarHeight * shotPixelRatio,
    )
    ..viewPadding = const FakeViewPadding(
      top: statusBarHeight * shotPixelRatio,
      bottom: gestureBarHeight * shotPixelRatio,
    );
  addTearDown(tester.view.reset);
}

/// The key of the boundary the screenshot is taken from.
const shotKey = ValueKey('website-screenshot');

/// Draws a phone's status bar (time, signal, Wi-Fi, battery) over the app,
/// light or dark as [lightIcons] says (the app's status bar style), and its
/// gesture bar as [lightGesture] says (299.15 by what is under it, as the
/// phone draws it), else as the icons.
Widget withStatusBar(
  Widget app, {
  required ValueListenable<bool> lightIcons,
  ValueListenable<bool>? lightGesture,
}) => ListenableBuilder(
  listenable: Listenable.merge([lightIcons, lightGesture]),
  child: app,
  builder: (context, app) => _withStatusBar(
    app!,
    light: lightIcons.value,
    lightGesture: (lightGesture ?? lightIcons).value,
  ),
);

/// 299.15 Whether the picture is dark beside the gesture bar.
Future<bool> darkUnderGestureBar(WidgetTester tester) async {
  final boundary = tester.renderObject<RenderRepaintBoundary>(
    find.byKey(shotKey),
  );
  final colour = await tester.runAsync(() async {
    final image = await boundary.toImage();
    final data = (await image.toByteData(
      format: ui.ImageByteFormat.rawStraightRgba,
    ))!;
    final x = image.width ~/ 2 - 60;
    final y = image.height - 6;
    final at = (y * image.width + x) * 4;
    image.dispose();
    return Color.fromARGB(
      255,
      data.getUint8(at),
      data.getUint8(at + 1),
      data.getUint8(at + 2),
    );
  });
  return colour!.computeLuminance() < 0.4;
}

/// Whether the app asks for light status bar icons where the bar is.
bool appWantsLightStatusBar(WidgetTester tester) {
  final view = tester.binding.renderViews.first;
  // The same lookup RenderView makes to set the real status bar, at the
  // middle of the bar, in the screen's own pixels.
  // ignore: invalid_use_of_protected_member
  final style = view.layer?.find<SystemUiOverlayStyle>(
    Offset(view.size.width / 2, statusBarHeight / 2) *
        tester.view.devicePixelRatio,
  );
  return style?.statusBarIconBrightness == Brightness.light;
}

Color _barInk(bool light) =>
    light ? const Color(0xFFF4EFE6) : const Color(0xFF0E0D24);

Widget _withStatusBar(
  Widget app, {
  required bool light,
  required bool lightGesture,
}) {
  final color = _barInk(light);
  return RepaintBoundary(
    key: shotKey,
    child: Directionality(
      textDirection: TextDirection.ltr,
      child: Stack(
        children: [
          Positioned.fill(child: app),
          Positioned(
            top: 0,
            left: 0,
            right: 0,
            height: statusBarHeight,
            child: IgnorePointer(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(22, 4, 18, 0),
                child: Row(
                  children: [
                    Text(
                      '9:41',
                      style: TextStyle(
                        fontFamily: 'Manrope',
                        fontSize: 14,
                        fontWeight: FontWeight.w700,
                        color: color,
                      ),
                    ),
                    const Spacer(),
                    for (final icon in const [
                      Symbols.signal_cellular_4_bar_rounded,
                      Symbols.wifi_rounded,
                      Symbols.battery_full_rounded,
                    ])
                      Padding(
                        padding: const EdgeInsets.only(left: 4),
                        child: Icon(icon, size: 16, color: color, fill: 1),
                      ),
                  ],
                ),
              ),
            ),
          ),
          // The gesture bar.
          Positioned(
            left: 0,
            right: 0,
            bottom: 4,
            child: IgnorePointer(
              child: Center(
                child: Container(
                  width: 108,
                  height: 4,
                  decoration: BoxDecoration(
                    color: _barInk(lightGesture).withValues(alpha: 0.85),
                    borderRadius: BorderRadius.circular(2),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    ),
  );
}
