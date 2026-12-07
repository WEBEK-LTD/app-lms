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
  runApp(ProviderScope(overrides: [configProvider.overrideWithValue(config), prefsProvider.overrideWithValue(prefs)], child: const BedoApp()));
}
