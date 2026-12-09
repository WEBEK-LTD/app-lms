// Applies the app's build config to this project, as the build pipeline does
// for every client app (build/scripts/android.sh and ios.sh):
//
//   dart run tool/apply_config.dart <config.json>
//
// Writes identity.xcconfig, lib/generated/build_config.g.dart and the
// pubspec.yaml version (tool/src/build_config.dart). Run with
// config/example.json to go back to the checked-in example.
import 'dart:convert';
import 'dart:io';

import 'src/build_config.dart';

void main(List<String> args) {
  if (args.length != 1) {
    stderr.writeln('Usage: dart run tool/apply_config.dart <config.json>');
    exit(2);
  }
  final root = File.fromUri(Platform.script).parent.parent.path;
  final Map<String, dynamic> config;
  try {
    config = jsonDecode(File(args[0]).readAsStringSync()) as Map<String, dynamic>;
    check(config);
  } on FormatException catch (e) {
    stderr.writeln('The build config can\'t be used: ${e.message}');
    exit(1);
  }
  File('$root/identity.xcconfig').writeAsStringSync(renderIdentity(config));
  Directory('$root/lib/generated').createSync(recursive: true);
  File('$root/lib/generated/build_config.g.dart').writeAsStringSync(renderDartConfig(config));
  final pubspec = File('$root/pubspec.yaml');
  pubspec.writeAsStringSync(updatePubspecVersion(pubspec.readAsStringSync(), config));
  stdout.writeln('Applied ${config['short_name']} (${config['android_package']} / ${config['ios_bundle_id']}) ${config['version_name']}+${config['version_code']}.');
}
