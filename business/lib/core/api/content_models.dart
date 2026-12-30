import 'json.dart';

/// 315 What an app holds, by kind of entry (cars, hotels, courses, dishes…)
/// and what its people send, as the server describes it
/// (`/apps/{app_id}/content…`): the screens in features/content draw any of
/// it, so a new kind needs no new version of the app.

enum ContentGroup { content, requests, settings }

/// One line of the "Manage" screen.
class ContentKind {
  const ContentKind({
    required this.id,
    required this.label,
    required this.icon,
    this.group = ContentGroup.content,
    this.single = false,
    this.canAdd = false,
  });

  factory ContentKind.fromJson(Json json) => ContentKind(
    id: str(json, 'id'),
    label: str(json, 'label'),
    icon: str(json, 'icon'),
    group: switch (str(json, 'group')) {
      'requests' => ContentGroup.requests,
      'settings' => ContentGroup.settings,
      _ => ContentGroup.content,
    },
    single: boolean(json, 'single'),
    canAdd: boolean(json, 'can_add'),
  );

  final String id;
  final String label;
  final String icon;
  final ContentGroup group;

  /// A page of settings: one form, no list.
  final bool single;
  final bool canAdd;
}

class ContentStatus {
  const ContentStatus(this.label, this.tone);

  static ContentStatus? of(Json json, String key) {
    final value = optObject(json, key);
    return value == null
        ? null
        : ContentStatus(str(value, 'label'), str(value, 'tone', 'neutral'));
  }

  final String label;

  /// good, warn, bad, info or neutral.
  final String tone;
}

class ContentRow {
  const ContentRow({
    required this.id,
    required this.title,
    this.subtitle,
    this.imageUrl,
    this.status,
    this.meta = const [],
    this.waiting = false,
  });

  factory ContentRow.fromJson(Json json) => ContentRow(
    id: str(json, 'id'),
    title: str(json, 'title'),
    subtitle: optStr(json, 'subtitle'),
    imageUrl: optStr(json, 'image_url'),
    status: ContentStatus.of(json, 'status'),
    meta: strings(json, 'meta'),
    waiting: boolean(json, 'waiting'),
  );

  final String id;
  final String title;
  final String? subtitle;
  final String? imageUrl;
  final ContentStatus? status;
  final List<String> meta;

  /// Waits for the business.
  final bool waiting;
}

class ContentFilter {
  const ContentFilter(this.value, this.label, [this.count]);

  factory ContentFilter.fromJson(Json json) => ContentFilter(
    str(json, 'value'),
    str(json, 'label'),
    optInt(json, 'count'),
  );

  final String value;
  final String label;
  final int? count;
}

/// A page of one kind, with what its screen says and offers.
class ContentPage {
  const ContentPage({
    required this.items,
    this.page = 1,
    this.total = 0,
    this.totalPages = 1,
    this.label = '',
    this.addLabel,
    this.empty,
    this.filters = const [],
    this.canSearch = false,
    this.canMove = false,
  });

  factory ContentPage.fromJson(Json json) => ContentPage(
    items: listOf(json, 'items', ContentRow.fromJson),
    page: integer(json, 'page', 1),
    total: integer(json, 'total'),
    totalPages: integer(json, 'total_pages', 1),
    label: str(json, 'label'),
    addLabel: optStr(json, 'add_label'),
    empty: optStr(json, 'empty'),
    filters: listOf(json, 'filters', ContentFilter.fromJson),
    canSearch: boolean(json, 'can_search'),
    canMove: boolean(json, 'can_move'),
  );

  final List<ContentRow> items;
  final int page;
  final int total;
  final int totalPages;
  final String label;

  /// "Add a car"; null when one can't be added here.
  final String? addLabel;
  final String? empty;
  final List<ContentFilter> filters;
  final bool canSearch;
  final bool canMove;

  bool get hasMore => page < totalPages;
}

enum FactKind { text, phone, email, link, map, code }

class ContentFact {
  const ContentFact(this.label, this.value, [this.kind = FactKind.text]);

  factory ContentFact.fromJson(Json json) => ContentFact(
    str(json, 'label'),
    str(json, 'value'),
    FactKind.values.asNameMap()[str(json, 'kind')] ?? FactKind.text,
  );

  final String label;
  final String value;
  final FactKind kind;
}

class ContentLine {
  const ContentLine(this.title, {this.detail, this.amount, this.imageUrl});

  factory ContentLine.fromJson(Json json) => ContentLine(
    str(json, 'title'),
    detail: optStr(json, 'detail'),
    amount: optStr(json, 'amount'),
    imageUrl: optStr(json, 'image_url'),
  );

  final String title;
  final String? detail;
  final String? amount;
  final String? imageUrl;
}

class ContentSection {
  const ContentSection({
    this.title,
    this.text,
    this.facts = const [],
    this.lines = const [],
  });

  factory ContentSection.fromJson(Json json) => ContentSection(
    title: optStr(json, 'title'),
    text: optStr(json, 'text'),
    facts: listOf(json, 'facts', ContentFact.fromJson),
    lines: listOf(json, 'lines', ContentLine.fromJson),
  );

  final String? title;
  final String? text;
  final List<ContentFact> facts;
  final List<ContentLine> lines;
}

/// A button of an entry's page.
class ContentAction {
  const ContentAction({
    required this.id,
    required this.label,
    this.tone = 'plain',
    this.confirm,
    this.fields = const [],
    this.values = const {},
  });

  factory ContentAction.fromJson(Json json) => ContentAction(
    id: str(json, 'id'),
    label: str(json, 'label'),
    tone: str(json, 'tone', 'plain'),
    confirm: optStr(json, 'confirm'),
    fields: listOf(json, 'fields', ContentField.fromJson),
    values: _texts(json, 'values'),
  );

  final String id;
  final String label;

  /// primary, plain or danger.
  final String tone;
  final String? confirm;

  /// Asked for with it (a reason, an answer).
  final List<ContentField> fields;
  final Map<String, String> values;
}

/// The entries an entry has of its own (a hotel's rooms).
class ContentChild {
  const ContentChild(this.collection, this.label, this.count);

  factory ContentChild.fromJson(Json json) => ContentChild(
    str(json, 'collection'),
    str(json, 'label'),
    integer(json, 'count'),
  );

  final String collection;
  final String label;
  final int count;
}

class ContentItem {
  const ContentItem({
    required this.id,
    required this.title,
    this.subtitle,
    this.imageUrls = const [],
    this.status,
    this.link,
    this.sections = const [],
    this.actions = const [],
    this.children = const [],
    this.canEdit = false,
    this.canDelete = false,
    this.deleteText,
  });

  factory ContentItem.fromJson(Json json) => ContentItem(
    id: str(json, 'id'),
    title: str(json, 'title'),
    subtitle: optStr(json, 'subtitle'),
    imageUrls: strings(json, 'image_urls'),
    status: ContentStatus.of(json, 'status'),
    link: optStr(json, 'link'),
    sections: listOf(json, 'sections', ContentSection.fromJson),
    actions: listOf(json, 'actions', ContentAction.fromJson),
    children: listOf(json, 'children', ContentChild.fromJson),
    canEdit: boolean(json, 'can_edit'),
    canDelete: boolean(json, 'can_delete'),
    deleteText: optStr(json, 'delete_text'),
  );

  final String id;
  final String title;
  final String? subtitle;
  final List<String> imageUrls;
  final ContentStatus? status;

  /// Its page on the web.
  final String? link;
  final List<ContentSection> sections;
  final List<ContentAction> actions;
  final List<ContentChild> children;
  final bool canEdit;
  final bool canDelete;
  final String? deleteText;
}

enum FieldKind {
  text,
  long,
  whole,
  decimal,
  money,
  url,
  phone,
  email,
  date,
  time,
  datetime,
  colour,
  select,
  toggle,
  checks,
  place,
  pictures,
  rows,
}

class ContentOption {
  const ContentOption(this.value, this.label);

  factory ContentOption.fromJson(Json json) =>
      ContentOption(str(json, 'value'), str(json, 'label'));

  final String value;
  final String label;
}

class ContentField {
  const ContentField({
    required this.name,
    required this.kind,
    required this.label,
    this.hint,
    this.required = false,
    this.section,
    this.options = const [],
    this.max,
    this.unit,
    this.whenField,
    this.whenIs = const [],
    this.ordered = false,
    this.fields = const [],
  });

  factory ContentField.fromJson(Json json) {
    final type = str(json, 'type');
    final when = optObject(json, 'when');
    return ContentField(
      name: str(json, 'name'),
      kind: type == 'switch'
          ? FieldKind.toggle
          : FieldKind.values.asNameMap()[type] ?? FieldKind.text,
      label: str(json, 'label'),
      hint: optStr(json, 'hint'),
      required: boolean(json, 'required'),
      section: optStr(json, 'section'),
      options: listOf(json, 'options', ContentOption.fromJson),
      max: optInt(json, 'max'),
      unit: optStr(json, 'unit'),
      whenField: when == null ? null : str(when, 'field'),
      whenIs: when == null ? const [] : strings(when, 'is'),
      ordered: boolean(json, 'ordered'),
      fields: listOf(json, 'fields', ContentField.fromJson),
    );
  }

  final String name;
  final FieldKind kind;
  final String label;
  final String? hint;
  final bool required;

  /// The section it starts.
  final String? section;
  final List<ContentOption> options;

  /// The longest text, or the most pictures or rows.
  final int? max;
  final String? unit;

  /// Shown only while that field has one of these values.
  final String? whenField;
  final List<String> whenIs;

  /// Pictures: their order can change.
  final bool ordered;

  /// Rows: the fields of each one.
  final List<ContentField> fields;

  /// A place's two values: `lat` and `lng`, after its own name if it has one.
  String get latName => name.isEmpty ? 'lat' : '$name.lat';
  String get lngName => name.isEmpty ? 'lng' : '$name.lng';

  /// The names its values are kept under.
  List<String> get names => switch (kind) {
    FieldKind.checks => [for (final o in options) o.value],
    FieldKind.place => [latName, lngName],
    FieldKind.pictures || FieldKind.rows => const [],
    _ => [name],
  };

  bool shownFor(Map<String, String> values) =>
      whenField == null || whenIs.contains(values[whenField] ?? '');
}

class ContentPicture {
  const ContentPicture(this.id, this.url);

  factory ContentPicture.fromJson(Json json) =>
      ContentPicture(str(json, 'id'), optStr(json, 'url'));

  final String id;
  final String? url;
}

/// The form of an entry with what is saved in it.
class ContentForm {
  const ContentForm({
    this.title,
    this.fields = const [],
    this.values = const {},
    this.rows = const {},
    this.pictures = const {},
  });

  factory ContentForm.fromJson(Json json) => ContentForm(
    title: optStr(json, 'title'),
    fields: listOf(json, 'fields', ContentField.fromJson),
    values: _texts(json, 'values'),
    rows: {
      for (final e in (optObject(json, 'rows') ?? const {}).entries)
        e.key: [
          for (final row in e.value is List ? e.value as List : const [])
            if (row is Map)
              row.map((k, v) => MapEntry('$k', v == null ? '' : '$v')),
        ],
    },
    pictures: {
      for (final e in (optObject(json, 'pictures') ?? const {}).entries)
        e.key: [
          for (final p in e.value is List ? e.value as List : const [])
            if (p is Map) ContentPicture.fromJson(asJson(p)),
        ],
    },
  );

  final String? title;
  final List<ContentField> fields;
  final Map<String, String> values;
  final Map<String, List<Map<String, String>>> rows;
  final Map<String, List<ContentPicture>> pictures;
}

/// What a form sends: the pictures kept (in order) and the new uploads.
class ContentInput {
  const ContentInput({
    this.values = const {},
    this.rows = const {},
    this.pictures = const {},
  });

  final Map<String, String> values;
  final Map<String, List<Map<String, String>>> rows;
  final Map<String, ({List<String> kept, List<String> added})> pictures;

  Json toJson() => {
    'values': values,
    'rows': rows,
    'pictures': {
      for (final e in pictures.entries)
        e.key: {'kept': e.value.kept, 'added': e.value.added},
    },
  };
}

/// The entry's ID (a new one's too, when the server knows it) and what the
/// dashboard said.
class ContentSaved {
  const ContentSaved({this.id, this.message});

  factory ContentSaved.fromJson(Json json) =>
      ContentSaved(id: optStr(json, 'id'), message: optStr(json, 'message'));

  final String? id;
  final String? message;
}

/// What a button did: the entry after it, null when it is gone.
class ContentActed {
  const ContentActed({this.message, this.item});

  factory ContentActed.fromJson(Json json) {
    final item = optObject(json, 'item');
    return ContentActed(
      message: optStr(json, 'message'),
      item: item == null ? null : ContentItem.fromJson(item),
    );
  }

  final String? message;
  final ContentItem? item;
}

Map<String, String> _texts(Json json, String key) => {
  for (final e in (optObject(json, key) ?? const {}).entries)
    e.key: e.value == null ? '' : '${e.value}',
};
