import 'dart:convert';

import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../features/exams/exams_screen.dart';
import '../generated/build_config.g.dart';
import 'l10n/strings.dart';
import 'look.dart';
import 'preview_bridge.dart';
import 'state.dart';
import 'theme/tokens.dart';

/// The look in use: the last one the platform sent (kept on the phone), else
/// the app as designed; refreshed from the platform at every start. In the
/// demo build Studio shows, Studio sends each change straight to it.
class LookController extends Notifier<Look> {
  static const _key = 'bedo.look';

  @override
  Look build() {
    final prefs = ref.watch(prefsProvider);
    final config = ref.watch(configProvider);
    var look = Look.defaults;
    final saved = config.demo ? null : prefs?.getString(_key);
    if (saved != null) {
      try {
        look = Look.fromJson(jsonDecode(saved) as Map<String, dynamic>);
      } catch (_) {}
    }
    use(look);
    if (config.demo) {
      if (kIsWeb) listenForStudio((values) => set(Look.fromJson(values)));
    } else if (builtAppId.isNotEmpty && builtPlatformUrl.isNotEmpty) {
      Future.microtask(_refresh);
    }
    return look;
  }

  void set(Look look) {
    use(look);
    state = look;
  }

  static void use(Look look) {
    Brand.apply(look);
    S.overrides = look.texts;
    ExamPage.overrides = {...look.links, ExamPage.announcement.name: ?look.bannerLink};
  }

  /// The platform's current look for this app; offline or on any error the app keeps what it has.
  Future<void> _refresh() async {
    try {
      final res = await Dio(BaseOptions(connectTimeout: const Duration(seconds: 8), receiveTimeout: const Duration(seconds: 8)))
          .get<Map<String, dynamic>>('$builtPlatformUrl/api/v1/custom-apps/$builtAppId/look');
      final values = res.data?['values'];
      if (values is! Map<String, dynamic>) return;
      await ref.read(prefsProvider)?.setString(_key, jsonEncode(values));
      set(Look.fromJson(values));
    } catch (_) {}
  }
}

final lookProvider = NotifierProvider<LookController, Look>(LookController.new);
