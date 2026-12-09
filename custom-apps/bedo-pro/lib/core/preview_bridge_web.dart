import 'dart:convert';
import 'dart:js_interop';

import 'package:web/web.dart' as web;

var _listening = false;

/// Listens for `{type: 'yallapp-look', values: {...}}` from the page that frames
/// this build (Yallapp Studio), and tells the parent it is ready for them.
///
/// 258 Studio serves this build from its own origin: messages from any other
/// origin are ignored, and the ready message goes to that origin only.
void listenForStudio(void Function(Map<String, dynamic> values) onLook) {
  if (_listening) return;
  _listening = true;
  final own = web.window.location.origin;
  web.window.addEventListener(
    'message',
    ((web.MessageEvent event) {
      if (event.origin != own) return;
      try {
        final data = jsonDecode((event.data as JSString?)?.toDart ?? '');
        if (data is Map<String, dynamic> &&
            data['type'] == 'yallapp-look' &&
            data['values'] is Map<String, dynamic>) {
          onLook(data['values'] as Map<String, dynamic>);
        }
      } catch (_) {}
    }).toJS,
  );
  final parent = web.window.parent;
  if (parent != null) {
    parent.postMessage('{"type":"yallapp-look-ready"}'.toJS, own.toJS);
  }
}
