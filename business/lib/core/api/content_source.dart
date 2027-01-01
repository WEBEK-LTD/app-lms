import 'dart:typed_data';

import 'content_models.dart';

/// 326 Where the content screens read and write: an app of the business
/// (`/apps/{app_id}/content…`), or the whole admin for Yallapp's team
/// (`/staff/content…`). An entry that belongs to another (a hotel's room)
/// needs that one as `parent`.
abstract class ContentSource {
  Future<ContentMenu> menu();

  Future<ContentPage> list(
    String kind, {
    int page = 1,
    String? filter,
    String? search,
    String? parent,
    Map<String, String> picks = const {},
  });

  Future<ContentItem> item(
    String kind,
    String id, {
    String? parent,
    Map<String, String> picks = const {},
  });

  /// A new entry's form, [item]'s, or a page of settings.
  Future<ContentForm> form(
    String kind, {
    String? item,
    String? parent,
    Map<String, String> picks = const {},
  });

  /// Adds one, changes [item], or saves a page of settings ([single]). Field
  /// errors as `ApiException.fieldErrors`, by the fields' names.
  Future<ContentSaved> save(
    String kind,
    ContentInput input, {
    String? item,
    String? parent,
    bool single = false,
    Map<String, String> picks = const {},
  });

  Future<void> delete(String kind, String id, {String? parent});

  /// Up or down in its list.
  Future<void> move(String kind, String id, {required bool up, String? parent});

  /// Presses one of an entry's buttons; without [id], one of its list's or
  /// its form's ([of]: the entry the form changes), or one for the lines
  /// chosen ([items]).
  Future<ContentActed> act(
    String kind,
    String action, {
    String? id,
    ContentInput input = const ContentInput(),
    List<String> items = const [],
    String? of,
    String? parent,
    Map<String, String> picks = const {},
  });

  /// Sends a photo for a form; its ID goes with the form.
  Future<String> uploadPicture(Uint8List bytes);

  /// Sends a file for a form, in parts when it is large.
  Future<String> uploadFile(String name, Uint8List bytes);

  /// A file of an entry, or of the whole kind.
  Future<Uint8List> file(
    String kind,
    String file, {
    String? id,
    String? parent,
    Map<String, String> picks = const {},
  });
}
