import 'dart:convert';
import 'dart:js_interop';

import 'package:web/web.dart' as web;

var _listening = false;

/// Listens for `{type: 'yallapp-look', values: {...}}` from the page that frames
/// this build (Yallapp Studio), and tells the parent it is ready for them.
void listenForStudio(void Function(Map<String, dynamic> values) onLook) {
  if (_listening) return;
  _listening = true;
  web.window.addEventListener(
    'message',
    ((web.MessageEvent event) {
      try {
        final data = jsonDecode((event.data as JSString?)?.toDart ?? '');
        if (data is Map<String, dynamic> && data['type'] == 'yallapp-look' && data['values'] is Map<String, dynamic>) {
          onLook(data['values'] as Map<String, dynamic>);
        }
      } catch (_) {}
    }).toJS,
  );
  if (web.window.parent != null) web.window.parent!.postMessage('{"type":"yallapp-look-ready"}'.toJS, '*'.toJS);
}
