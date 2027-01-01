import 'dart:typed_data';

import 'api_exception.dart';
import 'content_models.dart';
import 'content_source.dart';

/// 326 What a fake source doesn't have isn't there.
class FakeContentSource implements ContentSource {
  static const _gone = ApiException(
    code: ApiException.notFound,
    statusCode: 404,
  );

  @override
  Future<ContentMenu> menu() async => const ContentMenu();
  @override
  Future<ContentPage> list(
    String kind, {
    int page = 1,
    String? filter,
    String? search,
    String? parent,
    Map<String, String> picks = const {},
  }) => throw _gone;
  @override
  Future<ContentItem> item(
    String kind,
    String id, {
    String? parent,
    Map<String, String> picks = const {},
  }) => throw _gone;
  @override
  Future<ContentForm> form(
    String kind, {
    String? item,
    String? parent,
    Map<String, String> picks = const {},
  }) => throw _gone;
  @override
  Future<ContentSaved> save(
    String kind,
    ContentInput input, {
    String? item,
    String? parent,
    bool single = false,
    Map<String, String> picks = const {},
  }) => throw _gone;
  @override
  Future<void> delete(String kind, String id, {String? parent}) => throw _gone;
  @override
  Future<void> move(
    String kind,
    String id, {
    required bool up,
    String? parent,
  }) => throw _gone;
  @override
  Future<ContentActed> act(
    String kind,
    String action, {
    String? id,
    ContentInput input = const ContentInput(),
    List<String> items = const [],
    String? of,
    String? parent,
    Map<String, String> picks = const {},
  }) => throw _gone;
  @override
  Future<String> uploadPicture(Uint8List bytes) async => 'picture-1';
  @override
  Future<String> uploadFile(String name, Uint8List bytes) async => 'file-1';
  @override
  Future<Uint8List> file(
    String kind,
    String file, {
    String? id,
    String? parent,
    Map<String, String> picks = const {},
  }) => throw _gone;
}
