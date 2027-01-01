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
    this.groupId = '',
    this.single = false,
    this.page = false,
    this.canAdd = false,
    this.count = 0,
    this.readOnly = false,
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
    groupId: str(json, 'group'),
    single: boolean(json, 'single'),
    page: boolean(json, 'page'),
    canAdd: boolean(json, 'can_add'),
    count: integer(json, 'count'),
    readOnly: boolean(json, 'read_only'),
  );

  final String id;
  final String label;
  final String icon;
  final ContentGroup group;

  /// 326 The team's groups are the server's ([ContentMenu.groups]).
  final String groupId;

  /// A page of settings: one form, no list.
  final bool single;

  /// 326 One page, no list.
  final bool page;
  final bool canAdd;

  /// What waits there.
  final int count;

  /// The person's role reads it and changes nothing.
  final bool readOnly;

  ContentTo get to => ContentTo(
    id,
    as: single
        ? ContentAs.single
        : page
        ? ContentAs.item
        : ContentAs.list,
    item: page ? ContentTo.whole : null,
  );
}

/// 326 Everything the person reaches, in its groups.
class ContentMenu {
  const ContentMenu({this.groups = const [], this.kinds = const [], this.app});

  factory ContentMenu.fromJson(Json json) => ContentMenu(
    groups: [
      for (final g in listOf(json, 'groups', (g) => g))
        (id: str(g, 'id'), label: str(g, 'label')),
    ],
    kinds: listOf(json, 'items', ContentKind.fromJson),
    app: switch (optObject(json, 'app')) {
      final Json app => (name: str(app, 'name'), client: str(app, 'client')),
      null => null,
    },
  );

  final List<({String id, String label})> groups;
  final List<ContentKind> kinds;

  /// A client's app opened by Yallapp's team.
  final ({String name, String client})? app;
}

enum ContentAs { list, item, single }

/// 326 A page of the app that something opens.
class ContentTo {
  const ContentTo(
    this.kind, {
    this.as = ContentAs.list,
    this.item,
    this.parent,
    this.picks = const {},
    this.filter,
  });

  /// The one page of a kind without a list.
  static const whole = 'page';

  static ContentTo? of(Json json, String key) {
    final to = optObject(json, key);
    return to == null
        ? null
        : ContentTo(
            str(to, 'collection'),
            as: ContentAs.values.asNameMap()[str(to, 'as')] ?? ContentAs.list,
            item: optStr(to, 'item'),
            parent: optStr(to, 'parent'),
            picks: _texts(to, 'picks'),
            filter: optStr(to, 'filter'),
          );
  }

  final String kind;
  final ContentAs as;
  final String? item;
  final String? parent;
  final Map<String, String> picks;
  final String? filter;
}

/// 326 A choice above a list or a page: a period, a kind, a day.
class ContentPick {
  const ContentPick({
    required this.name,
    required this.label,
    required this.value,
    this.date = false,
    this.options = const [],
  });

  factory ContentPick.fromJson(Json json) => ContentPick(
    name: str(json, 'name'),
    label: str(json, 'label'),
    value: str(json, 'value'),
    date: str(json, 'type') == 'date',
    options: listOf(json, 'options', ContentOption.fromJson),
  );

  final String name;
  final String label;
  final String value;
  final bool date;
  final List<ContentOption> options;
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
    this.icon,
    this.to,
  });

  factory ContentRow.fromJson(Json json) => ContentRow(
    id: str(json, 'id'),
    title: str(json, 'title'),
    subtitle: optStr(json, 'subtitle'),
    imageUrl: optStr(json, 'image_url'),
    status: ContentStatus.of(json, 'status'),
    meta: strings(json, 'meta'),
    waiting: boolean(json, 'waiting'),
    icon: optStr(json, 'icon'),
    to: ContentTo.of(json, 'to'),
  );

  final String id;
  final String title;
  final String? subtitle;
  final String? imageUrl;

  /// 326 Its own icon where it has no picture.
  final String? icon;
  final ContentStatus? status;
  final List<String> meta;

  /// Waits for the business.
  final bool waiting;

  /// What it opens, when that isn't its own page.
  final ContentTo? to;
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
    this.icon,
    this.addLabel,
    this.empty,
    this.filters = const [],
    this.canSearch = false,
    this.canMove = false,
    this.picks = const [],
    this.head = const [],
    this.tools = const [],
    this.bulk = const [],
  });

  factory ContentPage.fromJson(Json json) => ContentPage(
    items: listOf(json, 'items', ContentRow.fromJson),
    page: integer(json, 'page', 1),
    total: integer(json, 'total'),
    totalPages: integer(json, 'total_pages', 1),
    label: str(json, 'label'),
    icon: optStr(json, 'icon'),
    addLabel: optStr(json, 'add_label'),
    empty: optStr(json, 'empty'),
    filters: listOf(json, 'filters', ContentFilter.fromJson),
    canSearch: boolean(json, 'can_search'),
    canMove: boolean(json, 'can_move'),
    picks: listOf(json, 'picks', ContentPick.fromJson),
    head: listOf(json, 'head', ContentSection.fromJson),
    tools: listOf(json, 'tools', ContentAction.fromJson),
    bulk: listOf(json, 'bulk', ContentAction.fromJson),
  );

  final List<ContentRow> items;
  final int page;
  final int total;
  final int totalPages;
  final String label;

  /// "Add a car"; null when one can't be added here.

  /// 326 The collection's icon (the menu doesn't list every one).
  final String? icon;
  final String? addLabel;
  final String? empty;
  final List<ContentFilter> filters;
  final bool canSearch;
  final bool canMove;
  final List<ContentPick> picks;

  /// Above the list (with its first page): its numbers, a note.
  final List<ContentSection> head;

  /// Buttons of the list as a whole (with its first page).
  final List<ContentAction> tools;

  /// Buttons for the chosen lines.
  final List<ContentAction> bulk;

  bool get hasMore => page < totalPages;
}

enum FactKind { text, phone, email, link, map, code, file }

class ContentFact {
  const ContentFact(
    this.label,
    this.value, [
    this.kind = FactKind.text,
    this.to,
    this.file,
    this.tone,
    this.shown,
  ]);

  factory ContentFact.fromJson(Json json) => ContentFact(
    str(json, 'label'),
    str(json, 'value'),
    FactKind.values.asNameMap()[str(json, 'kind')] ?? FactKind.text,
    ContentTo.of(json, 'to'),
    optStr(json, 'file'),
    optStr(json, 'tone'),
    optStr(json, 'shown'),
  );

  final String label;
  final String value;
  final FactKind kind;
  final ContentTo? to;

  /// The file it opens; [value] is its name.
  final String? file;
  final String? tone;

  /// What a link says instead of its address.
  final String? shown;
}

class ContentLine {
  const ContentLine(
    this.title, {
    this.detail,
    this.amount,
    this.imageUrl,
    this.status,
    this.to,
  });

  factory ContentLine.fromJson(Json json) => ContentLine(
    str(json, 'title'),
    detail: optStr(json, 'detail'),
    amount: optStr(json, 'amount'),
    imageUrl: optStr(json, 'image_url'),
    status: ContentStatus.of(json, 'status'),
    to: ContentTo.of(json, 'to'),
  );

  final String title;
  final String? detail;
  final String? amount;
  final String? imageUrl;
  final ContentStatus? status;
  final ContentTo? to;
}

/// 326 A number that matters, and how it moved.
class ContentTile {
  const ContentTile(
    this.label,
    this.value, {
    this.detail,
    this.change,
    this.tone,
    this.to,
  });

  factory ContentTile.fromJson(Json json) => ContentTile(
    str(json, 'label'),
    str(json, 'value'),
    detail: optStr(json, 'detail'),
    change: optStr(json, 'change'),
    tone: optStr(json, 'tone'),
    to: ContentTo.of(json, 'to'),
  );

  final String label;
  final String value;
  final String? detail;
  final String? change;
  final String? tone;
  final ContentTo? to;
}

enum ChartKind { line, columns, bars, share }

class ContentSeries {
  const ContentSeries(this.name, this.values, [this.texts]);

  factory ContentSeries.fromJson(Json json) =>
      ContentSeries(str(json, 'name'), [
        for (final v
            in json['values'] is List ? json['values'] as List : const [])
          v is num ? v.toDouble() : 0,
      ], json['texts'] is List ? strings(json, 'texts') : null);

  final String name;
  final List<double> values;

  /// Each value as it is written; null: the number.
  final List<String>? texts;
}

/// 326 Numbers as a picture.
class ContentChart {
  const ContentChart(this.kind, this.labels, this.series);

  static ContentChart? of(Json json, String key) {
    final chart = optObject(json, key);
    return chart == null
        ? null
        : ContentChart(
            ChartKind.values.asNameMap()[str(chart, 'kind')] ?? ChartKind.bars,
            strings(chart, 'labels'),
            listOf(chart, 'series', ContentSeries.fromJson),
          );
  }

  final ChartKind kind;
  final List<String> labels;
  final List<ContentSeries> series;
}

class ContentTable {
  const ContentTable(this.columns, this.rows);

  static ContentTable? of(Json json, String key) {
    final table = optObject(json, key);
    return table == null
        ? null
        : ContentTable(
            [
              for (final x in listOf(table, 'columns', (x) => x))
                (label: str(x, 'label'), number: boolean(x, 'number')),
            ],
            [
              for (final x in listOf(table, 'rows', (x) => x))
                (
                  cells: strings(x, 'cells'),
                  tone: optStr(x, 'tone'),
                  to: ContentTo.of(x, 'to'),
                ),
            ],
          );
  }

  final List<({String label, bool number})> columns;
  final List<({List<String> cells, String? tone, ContentTo? to})> rows;
}

class ContentSection {
  const ContentSection({
    this.title,
    this.text,
    this.facts = const [],
    this.lines = const [],
    this.tone,
    this.tiles = const [],
    this.chart,
    this.table,
    this.rich = const [],
    this.html,
    this.imageUrls = const [],
    this.actions = const [],
  });

  factory ContentSection.fromJson(Json json) => ContentSection(
    title: optStr(json, 'title'),
    text: optStr(json, 'text'),
    facts: listOf(json, 'facts', ContentFact.fromJson),
    lines: listOf(json, 'lines', ContentLine.fromJson),
    tone: optStr(json, 'tone'),
    tiles: listOf(json, 'tiles', ContentTile.fromJson),
    chart: ContentChart.of(json, 'chart'),
    table: ContentTable.of(json, 'table'),
    rich: listOf(json, 'rich', (block) => block),
    html: optStr(json, 'html'),
    imageUrls: strings(json, 'image_urls'),
    actions: listOf(json, 'actions', ContentAction.fromJson),
  );

  final String? title;
  final String? text;
  final List<ContentFact> facts;
  final List<ContentLine> lines;

  /// 326 A note in its tone.
  final String? tone;
  final List<ContentTile> tiles;
  final ContentChart? chart;
  final ContentTable? table;

  /// A longer text in blocks (`RichBlocks`).
  final List<Json> rich;

  /// An email on its own paper.
  final String? html;
  final List<String> imageUrls;
  final List<ContentAction> actions;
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
    this.rows = const {},
    this.pictures = const {},
    this.withForm = false,
    this.mark,
  });

  factory ContentAction.fromJson(Json json) => ContentAction(
    id: str(json, 'id'),
    label: str(json, 'label'),
    tone: str(json, 'tone', 'plain'),
    confirm: optStr(json, 'confirm'),
    fields: listOf(json, 'fields', ContentField.fromJson),
    values: _texts(json, 'values'),
    rows: _rows(json),
    pictures: _pictures(json),
    withForm: boolean(json, 'with_form'),
    mark: optStr(json, 'mark'),
  );

  final String id;
  final String label;

  /// primary, plain or danger.
  final String tone;
  final String? confirm;

  /// Asked for with it (a reason, an answer).
  final List<ContentField> fields;
  final Map<String, String> values;
  final Map<String, List<Map<String, String>>> rows;
  final Map<String, List<ContentPicture>> pictures;

  /// 326 On a form: what is typed in it goes along, and nothing is saved.
  final bool withForm;

  /// 327 As [ContentForm.mark], for what it asks.
  final String? mark;
}

/// The entries an entry has of its own (a hotel's rooms).
class ContentChild {
  const ContentChild(
    this.collection,
    this.label,
    this.count, {
    this.detail,
    this.icon,
    this.to,
  });

  factory ContentChild.fromJson(Json json) => ContentChild(
    str(json, 'collection'),
    str(json, 'label'),
    optInt(json, 'count'),
    detail: optStr(json, 'detail'),
    icon: optStr(json, 'icon'),
    to: ContentTo.of(json, 'to'),
  );

  final String collection;
  final String label;
  final int? count;
  final String? detail;
  final String? icon;

  /// Where it opens; null: its list, under this entry.
  final ContentTo? to;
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
    this.label,
    this.picks = const [],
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
    label: optStr(json, 'label'),
    picks: listOf(json, 'picks', ContentPick.fromJson),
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

  /// Its kind's name, over its page.
  final String? label;
  final List<ContentPick> picks;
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
  secret,
  file,
  find,
  many,
  info,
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
    this.from,
    this.accept = const [],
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
      from: ContentTo.of(json, 'from'),
      accept: strings(json, 'accept'),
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

  /// 326 `find` and `many`: whose entries are searched.
  final ContentTo? from;

  /// 326 `file`: the endings it may have.
  final List<String> accept;

  /// A place's two values: `lat` and `lng`, after its own name if it has one.
  String get latName => name.isEmpty ? 'lat' : '$name.lat';
  String get lngName => name.isEmpty ? 'lng' : '$name.lng';

  /// The names its values are kept under.
  List<String> get names => switch (kind) {
    FieldKind.checks => [for (final o in options) o.value],
    FieldKind.place => [latName, lngName],
    FieldKind.pictures || FieldKind.rows || FieldKind.info => const [],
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
    this.canSave = true,
    this.head = const [],
    this.tools = const [],
    this.picks = const [],
    this.mark,
  });

  factory ContentForm.fromJson(Json json) => ContentForm(
    title: optStr(json, 'title'),
    fields: listOf(json, 'fields', ContentField.fromJson),
    values: _texts(json, 'values'),
    rows: _rows(json),
    pictures: _pictures(json),
    canSave: boolean(json, 'can_save', true),
    head: listOf(json, 'head', ContentSection.fromJson),
    tools: listOf(json, 'tools', ContentAction.fromJson),
    picks: listOf(json, 'picks', ContentPick.fromJson),
    mark: optStr(json, 'mark'),
  );

  final String? title;
  final List<ContentField> fields;
  final Map<String, String> values;
  final Map<String, List<Map<String, String>>> rows;
  final Map<String, List<ContentPicture>> pictures;

  /// 326 The person's role reads it only.
  final bool canSave;
  final List<ContentSection> head;

  /// Its other buttons: a test, a count, back to the start.
  final List<ContentAction> tools;
  final List<ContentPick> picks;

  /// Where what it changes stood when it was opened; sent back with it, so
  /// a change somebody else saved since isn't written over.
  final String? mark;
}

/// What a form sends: the pictures kept (in order) and the new uploads.
class ContentInput {
  const ContentInput({
    this.values = const {},
    this.rows = const {},
    this.pictures = const {},
    this.mark,
  });

  final Map<String, String> values;
  final Map<String, List<Map<String, String>>> rows;

  /// 327 [ContentForm.mark], as it came.
  final String? mark;
  final Map<String, ({List<String> kept, List<String> added})> pictures;

  Json toJson() => {
    'mark': ?mark,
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
  const ContentActed({this.message, this.item, this.shows = const []});

  factory ContentActed.fromJson(Json json) {
    final item = optObject(json, 'item');
    return ContentActed(
      message: optStr(json, 'message'),
      item: item == null ? null : ContentItem.fromJson(item),
      shows: listOf(json, 'shows', ContentSection.fromJson),
    );
  }

  final String? message;
  final ContentItem? item;

  /// 326 What it answers beside that: a new key, a count, a preview.
  final List<ContentSection> shows;
}

Map<String, String> _texts(Json json, String key) => {
  for (final e in (optObject(json, key) ?? const {}).entries)
    e.key: e.value == null ? '' : '${e.value}',
};

Map<String, List<Map<String, String>>> _rows(Json json) => {
  for (final e in (optObject(json, 'rows') ?? const {}).entries)
    e.key: [
      for (final row in e.value is List ? e.value as List : const [])
        if (row is Map)
          row.map((k, v) => MapEntry('$k', v == null ? '' : '$v')),
    ],
};

Map<String, List<ContentPicture>> _pictures(Json json) => {
  for (final e in (optObject(json, 'pictures') ?? const {}).entries)
    e.key: [
      for (final p in e.value is List ? e.value as List : const [])
        if (p is Map) ContentPicture.fromJson(asJson(p)),
    ],
};
