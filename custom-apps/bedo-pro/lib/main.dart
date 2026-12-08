import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'app.dart';
import 'core/state.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final prefs = await SharedPreferences.getInstance();
  // A web build in demo mode takes its screen, language and appearance from its address.
  final config = AppConfig.fromEnvironment(query: Uri.base.queryParameters);
  // Failed requests aren't retried behind the screen: the screen says what happened and offers to try again.
  runApp(ProviderScope(retry: noRetry, overrides: [configProvider.overrideWithValue(config), prefsProvider.overrideWithValue(prefs)], child: const BedoApp()));
}
