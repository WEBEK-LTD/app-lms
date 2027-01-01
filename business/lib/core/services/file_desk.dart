import 'dart:io';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:file_selector/file_selector.dart';
import 'package:open_filex/open_filex.dart';
import 'package:path_provider/path_provider.dart';

import '../api/api_exception.dart';

/// 326 The phone's own files: one chosen for a form (a CSV, a PDF, a key),
/// and one the server gives, opened as the phone opens its kind.
abstract class FileDesk {
  /// [endings] like `.csv`; empty: any file. Null: nothing was chosen.
  Future<({String name, Uint8List bytes})?> choose(List<String> endings);

  Future<void> open(String name, Uint8List bytes);

  /// The file at a public (or signed) address.
  Future<void> openAt(String url, String name);
}

class PhoneFileDesk implements FileDesk {
  @override
  Future<void> openAt(String url, String name) async {
    try {
      final response = await Dio().get<List<int>>(
        url,
        options: Options(responseType: ResponseType.bytes),
      );
      await open(name, Uint8List.fromList(response.data ?? const []));
    } on DioException catch (e) {
      throw ApiException.fromDio(e);
    }
  }

  @override
  Future<({String name, Uint8List bytes})?> choose(List<String> endings) async {
    final plain = [for (final e in endings) e.replaceFirst('.', '')];
    final file = await openFile(
      acceptedTypeGroups: [
        // iPhones know a file by its kind, and a key or a plugin has none
        // they know: every file can be chosen, its ending is looked at after.
        XTypeGroup(
          extensions: Platform.isIOS ? null : plain,
          uniformTypeIdentifiers: const ['public.item'],
        ),
      ],
    );
    return file == null
        ? null
        : (name: file.name, bytes: await file.readAsBytes());
  }

  @override
  Future<void> open(String name, Uint8List bytes) async {
    final folder = Directory('${(await getTemporaryDirectory()).path}/files');
    // The last ones opened aren't kept.
    if (folder.existsSync()) await folder.delete(recursive: true);
    await folder.create(recursive: true);
    final safe = name.replaceAll(RegExp(r'[\\/:*?"<>|\x00-\x1f]'), '-');
    final file = File('${folder.path}/$safe');
    await file.writeAsBytes(bytes, flush: true);
    final opened = await OpenFilex.open(file.path);
    if (opened.type != ResultType.done) throw StateError(opened.message);
  }
}
