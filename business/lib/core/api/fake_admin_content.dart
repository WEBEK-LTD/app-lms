import 'dart:typed_data';

import 'api_exception.dart';
import 'content_models.dart';
import 'fake_admin_pages.dart';
import 'fake_content_source.dart';
import 'json.dart';

/// 326 The admin of the fake team, as the server writes it: invented figures
/// and people, a page of each kind the screens draw.
class FakeAdminContent extends FakeContentSource {
  FakeAdminContent(this._call, this._may);

  final Future<void> Function(String name, {String? permission}) _call;
  final List<String> Function() _may;

  /// What the last button or form sent.
  ContentInput? sent;
  List<String> chosen = const [];

  /// Each page by its address: `<kind>`, `<kind>/<item>`, `<kind>?form`.
  final pages = fakeAdminPages();

  Json _at(String address) =>
      pages[address] ??
      (throw const ApiException(code: ApiException.notFound, statusCode: 404));

  @override
  Future<ContentMenu> menu() async {
    await _call('adminMenu');
    final may = _may();
    return ContentMenu.fromJson({
      'groups': [
        {'id': 'overview', 'label': 'Overview'},
        {'id': 'clients', 'label': 'Clients and apps'},
        {'id': 'settings', 'label': 'Settings'},
      ],
      'items': [
        {
          'id': 'overview',
          'label': 'Overview',
          'icon': 'space_dashboard',
          'group': 'overview',
          'page': true,
        },
        {
          'id': 'coupons',
          'label': 'Coupons',
          'icon': 'local_offer',
          'group': 'clients',
          'count': 2,
          'can_add': may.contains('plans.edit'),
          'read_only': !may.contains('plans.edit'),
        },
        {
          'id': 'contact',
          'label': 'Contact',
          'icon': 'call',
          'group': 'settings',
          'single': true,
          'read_only': !may.contains('settings.edit'),
        },
      ],
    });
  }

  @override
  Future<ContentPage> list(
    String kind, {
    int page = 1,
    String? filter,
    String? search,
    String? parent,
    Map<String, String> picks = const {},
  }) async {
    await _call('adminList:$kind');
    return ContentPage.fromJson(_at(kind));
  }

  @override
  Future<ContentItem> item(
    String kind,
    String id, {
    String? parent,
    Map<String, String> picks = const {},
  }) async {
    await _call('adminItem:$kind${picks.isEmpty ? '' : ':$picks'}');
    return ContentItem.fromJson(_at('$kind/$id'));
  }

  @override
  Future<ContentForm> form(
    String kind, {
    String? item,
    String? parent,
    Map<String, String> picks = const {},
  }) async {
    await _call('adminForm:$kind');
    return ContentForm.fromJson(_at('$kind?form'));
  }

  @override
  Future<ContentSaved> save(
    String kind,
    ContentInput input, {
    String? item,
    String? parent,
    bool single = false,
    Map<String, String> picks = const {},
  }) async {
    await _call('adminSave:$kind');
    sent = input;
    return const ContentSaved(message: 'Saved.');
  }

  @override
  Future<String> uploadFile(String name, Uint8List bytes) async {
    await _call('adminUpload:$name');
    return 'file-1';
  }

  @override
  Future<Uint8List> file(
    String kind,
    String file, {
    String? id,
    String? parent,
    Map<String, String> picks = const {},
  }) async {
    await _call('adminFile:$file');
    return Uint8List.fromList(const [1, 2, 3]);
  }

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
  }) async {
    await _call('adminAct:$action');
    sent = input;
    chosen = items;
    final answer = pages['$kind!$action'];
    return answer == null
        ? ContentActed(
            message: 'Done.',
            item: id == null ? null : ContentItem.fromJson(_at('$kind/$id')),
          )
        : ContentActed.fromJson(answer);
  }
}
