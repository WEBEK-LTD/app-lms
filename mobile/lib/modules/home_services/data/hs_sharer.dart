import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/models/models.dart';
import '../../delivery/data/delivery_providers.dart' show locatorProvider;
import 'hs_providers.dart';

/// 331 Sends where a professional is while they are on their way and the
/// job's page is open; stops with it. Nothing runs in the background.
class HsSharer {
  HsSharer(this._ref);

  static const every = Duration(seconds: 12);

  final Ref _ref;
  Timer? _timer;
  bool _sending = false;

  /// Where they were last seen.
  final at = ValueNotifier<HsPoint?>(null);

  void run(bool on) {
    if (!on) {
      _timer?.cancel();
      _timer = null;
    } else if (_timer == null) {
      _timer = Timer.periodic(every, (_) => _send());
      _send();
    }
  }

  Future<void> _send() async {
    if (_sending) return;
    _sending = true;
    try {
      final found = (await _ref.read(locatorProvider).current()).position;
      if (found != null && _timer != null) {
        final here = (lat: found.lat, lng: found.lng);
        at.value = here;
        await _ref.read(hsApiProvider).position(here);
      }
    } on Object {
      // The next one tries again.
    } finally {
      _sending = false;
    }
  }
}

final hsSharerProvider = Provider.autoDispose<HsSharer>((ref) {
  final sharer = HsSharer(ref);
  ref.onDispose(() {
    sharer.run(false);
    sharer.at.dispose();
  });
  return sharer;
});
