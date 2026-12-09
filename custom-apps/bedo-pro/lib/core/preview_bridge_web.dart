import 'dart:convert';
import 'dart:js_interop';

import 'package:web/web.dart' as web;

import 'studio_origins.dart';

var _listening = false;

/// Listens for `{type: 'yallapp-look', values: {...}}` from the page that frames
/// this build (Yallapp Studio), and tells the parent it is ready for them. Only the
/// Studio origins this build was made for ([studioOrigins]) are heard or told.
void listenForStudio(void Function(Map<String, dynamic> values) onLook) {
  if (_listening) return;
  final parent = web.window.parent;
  if (parent == null || parent.strictEquals(web.window).toDart) return;
  _listening = true;
  final allowed = studioOrigins(web.window.location.origin);
  web.window.addEventListener(
    'message',
    ((web.MessageEvent event) {
      if (!isStudioOrigin(event.origin, allowed)) return;
      if (!event.source.strictEquals(parent).toDart) return;
      try {
        final data = jsonDecode((event.data as JSString?)?.toDart ?? '');
        if (data is Map<String, dynamic> && data['type'] == 'yallapp-look' && data['values'] is Map<String, dynamic>) {
          onLook(data['values'] as Map<String, dynamic>);
        }
      } catch (_) {}
    }).toJS,
  );
  for (final origin in allowed) {
    parent.postMessage('{"type":"yallapp-look-ready"}'.toJS, origin.toJS);
  }
}
