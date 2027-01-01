part of 'fake_owner_api.dart';

/// 315 What an app holds, for the fake API: a car showroom and a travel
/// company as the server describes them, kept as each entry's form values.
/// Its page is made from its form, so a change shows at once.
mixin _FakeContent implements OwnerApi {
  Future<void> _call(String name);
  AppSummary _app(String appId, [bool Function(AppFeatures f)? feature]);

  static const showroomId = '31531531-3153-4153-8153-315315315315';
  static const travelId = '31631631-3163-4163-8163-316316316316';

  final contentKindsOf = <String, List<FakeKind>>{};

  /// The photos sent, by their ID.
  final contentPictures = <String, Uint8List>{};

  /// What the last form sent.
  ContentInput? lastContent;
  int _nextContentId = 100;

  @override
  ContentSource content(String appId) => _FakeAppContent(this, appId);

  FakeKind _kind(String appId, String kind) {
    _app(appId, (f) => f.content);
    return contentKindsOf[appId]?.where((k) => k.id == kind).firstOrNull ??
        (throw const ApiException(
          code: ApiException.notFound,
          statusCode: 404,
        ));
  }

  FakeEntry _entry(FakeKind kind, String id, String? parent) =>
      kind.entries.where((e) => e.id == id && e.parent == parent).firstOrNull ??
      (throw const ApiException(code: ApiException.notFound, statusCode: 404));

  Future<List<ContentKind>> contentKinds(String appId) async {
    await _call('contentKinds');
    _app(appId, (f) => f.content);
    return [
      for (final k in contentKindsOf[appId] ?? const <FakeKind>[])
        if (k.parentKind == null)
          ContentKind(
            id: k.id,
            label: k.label,
            icon: k.icon,
            group: k.group,
            single: k.single,
            canAdd: k.addLabel != null,
          ),
    ];
  }

  Future<ContentPage> contentList(
    String appId,
    String kind, {
    int page = 1,
    String? filter,
    String? search,
    String? parent,
  }) async {
    await _call('contentList');
    final k = _kind(appId, kind);
    final all = k.entries.where((e) => e.parent == parent).toList();
    final q = (search ?? '').toLowerCase();
    final found = [
      for (final e in all)
        if ((filter == null || e.status == filter) &&
            (q.isEmpty || k.titleOf(e).toLowerCase().contains(q)))
          e,
    ];
    const size = 30;
    return ContentPage(
      items: [
        for (final e in found.skip((page - 1) * size).take(size))
          ContentRow(
            id: e.id,
            title: k.titleOf(e),
            subtitle: k.subtitle == null ? null : e.values[k.subtitle],
            status: k.statuses[e.status],
            waiting: e.waiting,
          ),
      ],
      page: page,
      total: found.length,
      totalPages: (found.length / size).ceil().clamp(1, 1000),
      label: k.label,
      addLabel: k.addLabel,
      empty: k.empty,
      filters: [
        for (final s in k.statuses.entries)
          ContentFilter(
            s.key,
            s.value.label,
            all.where((e) => e.status == s.key).length,
          ),
      ],
      canSearch: true,
      canMove: k.canMove && q.isEmpty && filter == null,
    );
  }

  ContentItem _entryPage(String appId, FakeKind k, FakeEntry e) {
    final sections = <ContentSection>[];
    String? title;
    var facts = <ContentFact>[];
    void close() {
      if (facts.isNotEmpty) {
        sections.add(ContentSection(title: title, facts: facts));
      }
      facts = [];
    }

    for (final f in k.fields) {
      if (f.section != null) {
        close();
        title = f.section;
      }
      final value = switch (f.kind) {
        FieldKind.toggle => e.values[f.name] == 'on' ? '✓' : '',
        FieldKind.select =>
          f.options
                  .where((o) => o.value == e.values[f.name])
                  .firstOrNull
                  ?.label ??
              '',
        FieldKind.checks => [
          for (final o in f.options)
            if (e.values[o.value] == 'on') o.label,
        ].join(', '),
        FieldKind.place => [
          for (final n in f.names)
            if ((e.values[n] ?? '').isNotEmpty) e.values[n],
        ].join(','),
        _ => e.values[f.name] ?? '',
      };
      if (value.isEmpty) continue;
      if (f.kind == FieldKind.long) {
        sections.add(ContentSection(title: f.label, text: value));
      } else {
        facts.add(
          ContentFact(f.label, value, switch (f.kind) {
            FieldKind.phone => FactKind.phone,
            FieldKind.email => FactKind.email,
            FieldKind.url => FactKind.link,
            FieldKind.place => FactKind.map,
            _ => FactKind.text,
          }),
        );
      }
    }
    close();
    for (final f in k.fields.where((f) => f.kind == FieldKind.rows)) {
      final rows = e.rows[f.name] ?? const [];
      if (rows.isEmpty) continue;
      sections.add(
        ContentSection(
          title: f.label,
          lines: [
            for (final r in rows) ContentLine(r.values.firstOrNull ?? ''),
          ],
        ),
      );
    }
    return ContentItem(
      id: e.id,
      title: k.titleOf(e),
      subtitle: k.subtitle == null ? null : e.values[k.subtitle],
      status: k.statuses[e.status],
      link: k.linked ? 'https://yallapp.com.tr/l/${k.id}/${e.id}' : null,
      sections: sections,
      actions: [
        for (final a in k.actions)
          if (a.to != e.status) a.action,
      ],
      children: [
        for (final child in contentKindsOf[appId]!)
          if (child.parentKind == k.id)
            ContentChild(
              child.id,
              child.label,
              child.entries.where((x) => x.parent == e.id).length,
            ),
      ],
      canEdit: k.fields.isNotEmpty && k.group == ContentGroup.content,
      canDelete: k.group == ContentGroup.content,
    );
  }

  Future<ContentItem> contentItem(
    String appId,
    String kind,
    String id, {
    String? parent,
  }) async {
    await _call('contentItem');
    final k = _kind(appId, kind);
    return _entryPage(appId, k, _entry(k, id, parent));
  }

  Future<ContentForm> contentForm(
    String appId,
    String kind, {
    String? item,
    String? parent,
  }) async {
    await _call('contentForm');
    final k = _kind(appId, kind);
    final e = k.single
        ? k.entries.first
        : item == null
        ? null
        : _entry(k, item, parent);
    return ContentForm(
      title: k.single ? k.label : (e == null ? k.addLabel : null),
      fields: k.fields,
      values: {...k.starts, ...?e?.values},
      rows: {...?e?.rows},
      pictures: {...?e?.pictures},
    );
  }

  Future<ContentSaved> saveContent(
    String appId,
    String kind,
    ContentInput input, {
    String? item,
    String? parent,
    bool single = false,
  }) async {
    await _call('saveContent');
    lastContent = input;
    final k = _kind(appId, kind);
    final errors = {
      for (final f in k.fields)
        if (f.required &&
            f.shownFor(input.values) &&
            f.names.any((n) => (input.values[n] ?? '').trim().isEmpty))
          f.name: 'Fill this in.',
    };
    if (errors.isNotEmpty) {
      throw ApiException(
        code: 'invalid_request',
        message: errors.values.first,
        statusCode: 400,
        fieldErrors: errors,
      );
    }
    final e = single
        ? k.entries.first
        : item == null
        ? FakeEntry(
            '${_nextContentId++}',
            parent: parent,
            status: k.statuses.keys.firstOrNull,
          )
        : _entry(k, item, parent);
    e.values
      ..clear()
      ..addAll(input.values);
    e.rows
      ..clear()
      ..addAll(input.rows);
    for (final p in input.pictures.entries) {
      e.pictures[p.key] = [
        for (final id in [...p.value.kept, ...p.value.added])
          ContentPicture(id, null),
      ];
    }
    if (item == null && !single) k.entries.add(e);
    return ContentSaved(id: single ? null : e.id);
  }

  Future<void> deleteContent(
    String appId,
    String kind,
    String id, {
    String? parent,
  }) async {
    await _call('deleteContent');
    final k = _kind(appId, kind);
    k.entries.remove(_entry(k, id, parent));
  }

  Future<void> moveContent(
    String appId,
    String kind,
    String id, {
    required bool up,
    String? parent,
  }) async {
    await _call('moveContent');
    final k = _kind(appId, kind);
    final e = _entry(k, id, parent);
    final i = k.entries.indexOf(e);
    final to = (up ? i - 1 : i + 1).clamp(0, k.entries.length - 1);
    k.entries
      ..removeAt(i)
      ..insert(to, e);
  }

  Future<ContentActed> actOnContent(
    String appId,
    String kind,
    String id,
    String action, {
    Map<String, String> values = const {},
    String? parent,
  }) async {
    await _call('actOnContent:$action');
    final k = _kind(appId, kind);
    final e = _entry(k, id, parent);
    final a = k.actions.firstWhere((a) => a.action.id == action);
    for (final f in a.action.fields) {
      if (f.required && (values[f.name] ?? '').trim().isEmpty) {
        throw ApiException(
          code: 'invalid_request',
          message: 'Write your answer.',
          statusCode: 400,
          fieldErrors: {f.name: 'Write your answer.'},
        );
      }
      e.values[f.name] = values[f.name] ?? '';
    }
    e
      ..status = a.to
      ..waiting = false;
    return ContentActed(message: a.said, item: _entryPage(appId, k, e));
  }

  Future<String> uploadContentPicture(String appId, Uint8List bytes) async {
    await _call('uploadContentPicture');
    final id = 'picture-${contentPictures.length + 1}';
    contentPictures[id] = bytes;
    return id;
  }

  /// 315 The contract that waits for the owner; none unless a test adds one.
  ContractState contractState = const ContractState();
  ContractSignature? signedContract;
  static const contractCode = '246810';

  /// One waiting, with [daysLeft] of its week.
  void addContract({int daysLeft = 5, String language = 'en'}) =>
      contractState = ContractState(
        toSign: ContractToSign(
          id: 'contract-1',
          number: 'YC-7Q2K9D',
          version: 1,
          language: language,
          title: 'Service agreement',
          yallapp: 'Yallapp',
          client: 'Layla Haddad',
          blocks: const [
            (ContractBlockKind.heading, '1. The service'),
            (ContractBlockKind.paragraph, 'Yallapp makes and runs the app.'),
            (ContractBlockKind.point, 'Updates and support.'),
          ],
          contentHash: 'hash-1',
          email: 'o***@example.com',
          dueAt: DateTime.now().add(Duration(days: daysLeft)),
        ),
      );

  @override
  Future<ContractState> contract() async {
    await _call('contract');
    return contractState;
  }

  @override
  Future<void> sendContractCode() => _call('sendContractCode');

  @override
  Future<String> checkContractCode(String code) async {
    await _call('checkContractCode');
    if (code != contractCode) {
      throw const ApiException(
        code: 'invalid_request',
        message: "That code isn't right.",
        statusCode: 400,
        fieldErrors: {'code': "That code isn't right."},
      );
    }
    return 'proof-1';
  }

  @override
  Future<ContractState> signContract(ContractSignature signature) async {
    await _call('signContract');
    signedContract = signature;
    return contractState = ContractState(
      signed: [
        SignedContract(
          number: 'YC-7Q2K9D',
          version: 1,
          title: 'Service agreement',
          signedAt: DateTime.now(),
          signer: signature.name,
          pdfUrl: 'https://yallapp.com.tr/api/in-app/contract?t=1',
        ),
      ],
    );
  }

  AppSummary _contentApp(
    String id,
    String name,
    String type,
    String typeName,
  ) => AppSummary(
    id: id,
    name: name,
    type: type,
    typeName: typeName,
    backend: 'hosted',
    state: AccountState.active,
    features: const AppFeatures(
      content: true,
      appUsers: true,
      notifications: true,
      analytics: true,
      preview: true,
      builds: true,
    ),
  );

  /// A car showroom: its cars, test drives and settings.
  AppSummary _showroom() {
    ContentField field(
      String name,
      FieldKind kind,
      String label, {
      bool required = false,
      String? section,
      String? unit,
      List<ContentOption> options = const [],
      String? whenField,
      List<String> whenIs = const [],
      int? max,
      List<ContentField> fields = const [],
    }) => ContentField(
      name: name,
      kind: kind,
      label: label,
      required: required,
      section: section,
      unit: unit,
      options: options,
      whenField: whenField,
      whenIs: whenIs,
      max: max,
      ordered: true,
      fields: fields,
    );
    contentKindsOf[showroomId] = [
      FakeKind(
        id: 'vehicles',
        label: 'Cars',
        icon: 'car',
        addLabel: 'Add a car',
        empty: 'Add the cars you sell or rent.',
        title: const ['make', 'model'],
        subtitle: 'price',
        canMove: true,
        linked: true,
        statuses: const {
          'available': ContentStatus('Available', 'good'),
          'sold': ContentStatus('Sold', 'neutral'),
        },
        starts: const {'listing': 'sale'},
        fields: [
          field(
            'listing',
            FieldKind.select,
            'For',
            section: 'Listing',
            required: true,
            options: const [
              ContentOption('sale', 'Sale'),
              ContentOption('rent', 'Rent'),
            ],
          ),
          field(
            'price',
            FieldKind.money,
            'Price',
            unit: 'EGP',
            required: true,
            whenField: 'listing',
            whenIs: const ['sale'],
          ),
          field(
            'daily',
            FieldKind.money,
            'Price a day',
            unit: 'EGP',
            required: true,
            whenField: 'listing',
            whenIs: const ['rent'],
          ),
          field(
            'make',
            FieldKind.text,
            'Make',
            section: 'The car',
            required: true,
          ),
          field('model', FieldKind.text, 'Model', required: true),
          field('year', FieldKind.whole, 'Year'),
          field('available_from', FieldKind.date, 'Available from'),
          field(
            'features',
            FieldKind.checks,
            'Features',
            options: const [
              ContentOption('sunroof', 'Sunroof'),
              ContentOption('camera', 'Rear camera'),
            ],
          ),
          field('', FieldKind.place, 'Where it is'),
          field('phone', FieldKind.phone, 'Phone'),
          field('description', FieldKind.long, 'Description', max: 2000),
          field(
            'extras',
            FieldKind.rows,
            'Extras',
            max: 10,
            fields: [field('name', FieldKind.text, 'Name', required: true)],
          ),
          field(
            'photos',
            FieldKind.pictures,
            'Photos',
            section: 'Photos',
            max: 20,
          ),
          field('featured', FieldKind.toggle, 'Show it first'),
        ],
        actions: const [
          FakeAction(ContentAction(id: 'sold', label: 'Mark as sold'), 'sold'),
          FakeAction(
            ContentAction(id: 'available', label: 'Mark as available'),
            'available',
          ),
        ],
        entries: [
          FakeEntry('1', status: 'available')
            ..values.addAll({
              'listing': 'sale',
              'make': 'Toyota',
              'model': 'Land Cruiser',
              'price': '4250000.00',
              'year': '2024',
              'description': 'One owner, serviced on time.',
              'sunroof': 'on',
              'lat': '30.0444',
              'lng': '31.2357',
              'phone': '+201001234567',
              'featured': 'on',
            }),
          FakeEntry('2', status: 'available')
            ..values.addAll({
              'listing': 'rent',
              'make': 'Kia',
              'model': 'Rio',
              'daily': '1200.00',
              'year': '2023',
            }),
        ],
      ),
      FakeKind(
        id: 'test-drives',
        label: 'Test drives',
        icon: 'event',
        group: ContentGroup.requests,
        title: const ['name'],
        subtitle: 'when',
        statuses: const {
          'requested': ContentStatus('Asked for', 'warn'),
          'confirmed': ContentStatus('Confirmed', 'good'),
        },
        fields: [
          field('name', FieldKind.text, 'Name'),
          field('phone', FieldKind.phone, 'Phone'),
          field('when', FieldKind.text, 'When'),
          field('reply', FieldKind.text, 'Your answer'),
        ],
        actions: [
          FakeAction(
            ContentAction(
              id: 'confirm',
              label: 'Confirm',
              tone: 'primary',
              fields: [
                field('reply', FieldKind.long, 'Your answer', required: true),
              ],
            ),
            'confirmed',
            said: 'Your answer was sent.',
          ),
        ],
        entries: [
          FakeEntry('31', status: 'requested', waiting: true)
            ..values.addAll({
              'name': 'Omar Nabil',
              'phone': '+201005550101',
              'when': 'Thu 31 Dec, 17:00',
            }),
        ],
      ),
      FakeKind(
        id: 'showroom-settings',
        label: 'Showroom settings',
        icon: 'tune',
        group: ContentGroup.settings,
        single: true,
        title: const ['name'],
        fields: [
          field('name', FieldKind.text, 'Name', required: true),
          field('opens', FieldKind.time, 'Opens at'),
          field('colour', FieldKind.colour, 'Colour'),
        ],
        entries: [
          FakeEntry('settings')
            ..values.addAll({'name': 'Nile Cars', 'opens': '10:00'}),
        ],
      ),
    ];
    return _contentApp(showroomId, 'Nile Cars', 'car_showroom', 'Car showroom');
  }

  /// A travel company: hotels, and each one's rooms.
  AppSummary _travel() {
    const name = ContentField(
      name: 'name',
      kind: FieldKind.text,
      label: 'Name',
      required: true,
    );
    contentKindsOf[travelId] = [
      FakeKind(
        id: 'hotels',
        label: 'Hotels',
        icon: 'bed',
        addLabel: 'Add a hotel',
        title: const ['name'],
        subtitle: 'city',
        fields: const [
          name,
          ContentField(name: 'city', kind: FieldKind.text, label: 'City'),
        ],
        entries: [
          FakeEntry('7')
            ..values.addAll({'name': 'Coral Bay', 'city': 'Hurghada'}),
        ],
      ),
      FakeKind(
        id: 'rooms',
        label: 'Rooms',
        icon: 'bed',
        parentKind: 'hotels',
        addLabel: 'Add a room',
        title: const ['name'],
        fields: const [name],
        entries: [
          FakeEntry('71', parent: '7')..values.addAll({'name': 'Sea view'}),
        ],
      ),
    ];
    return _contentApp(travelId, 'Safar', 'travel', 'Travel');
  }
}

/// A kind of entry of the fake API.
class FakeKind {
  FakeKind({
    required this.id,
    required this.label,
    required this.icon,
    required this.title,
    required this.fields,
    required this.entries,
    this.group = ContentGroup.content,
    this.single = false,
    this.parentKind,
    this.addLabel,
    this.empty,
    this.subtitle,
    this.canMove = false,
    this.linked = false,
    this.statuses = const {},
    this.starts = const {},
    this.actions = const [],
  });

  final String id;
  final String label;
  final String icon;
  final ContentGroup group;
  final bool single;
  final String? parentKind;
  final String? addLabel;
  final String? empty;

  /// The fields its name is made of.
  final List<String> title;
  final String? subtitle;
  final bool canMove;
  final bool linked;
  final Map<String, ContentStatus> statuses;
  final Map<String, String> starts;
  final List<ContentField> fields;
  final List<FakeAction> actions;
  final List<FakeEntry> entries;

  String titleOf(FakeEntry e) =>
      [for (final n in title) e.values[n] ?? ''].join(' ').trim();
}

class FakeAction {
  const FakeAction(this.action, this.to, {this.said});

  final ContentAction action;

  /// The status it gives.
  final String to;
  final String? said;
}

class FakeEntry {
  FakeEntry(this.id, {this.parent, this.status, this.waiting = false});

  final String id;
  final String? parent;
  String? status;
  bool waiting;
  final values = <String, String>{};
  final rows = <String, List<Map<String, String>>>{};
  final pictures = <String, List<ContentPicture>>{};
}

/// 326 One app's content of the fake API.
class _FakeAppContent extends FakeContentSource {
  _FakeAppContent(this._api, this._app);

  final _FakeContent _api;
  final String _app;

  @override
  Future<ContentMenu> menu() async =>
      ContentMenu(kinds: await _api.contentKinds(_app));

  @override
  Future<ContentPage> list(
    String kind, {
    int page = 1,
    String? filter,
    String? search,
    String? parent,
    Map<String, String> picks = const {},
  }) async => kind == 'help'
      ? const ContentPage(
          label: 'Documentation',
          canSearch: true,
          total: 1,
          items: [
            ContentRow(
              id: 'welcome',
              title: 'Welcome to Yallapp',
              subtitle:
                  'How your app, its dashboard and this app fit together.',
            ),
          ],
        )
      : _api.contentList(
          _app,
          kind,
          page: page,
          filter: filter,
          search: search,
          parent: parent,
        );

  @override
  Future<ContentItem> item(
    String kind,
    String id, {
    String? parent,
    Map<String, String> picks = const {},
  }) async => const {'help', 'terms', 'privacy'}.contains(kind)
      ? ContentItem(
          id: id,
          title: switch (kind) {
            'terms' => 'Terms of service',
            'privacy' => 'Privacy policy',
            _ => 'Welcome to Yallapp',
          },
          sections: const [
            ContentSection(
              rich: [
                {
                  't': 'h',
                  'level': 2,
                  'c': [
                    {'t': 'text', 'v': 'In short'},
                  ],
                },
                {
                  't': 'p',
                  'c': [
                    {'t': 'text', 'v': 'Read the '},
                    {
                      't': 'link',
                      'href': 'content:privacy/page',
                      'c': [
                        {'t': 'text', 'v': 'privacy policy'},
                      ],
                    },
                    {'t': 'text', 'v': ' too.'},
                  ],
                },
              ],
            ),
          ],
        )
      : _api.contentItem(_app, kind, id, parent: parent);

  @override
  Future<ContentForm> form(
    String kind, {
    String? item,
    String? parent,
    Map<String, String> picks = const {},
  }) => _api.contentForm(_app, kind, item: item, parent: parent);

  @override
  Future<ContentSaved> save(
    String kind,
    ContentInput input, {
    String? item,
    String? parent,
    bool single = false,
    Map<String, String> picks = const {},
  }) => _api.saveContent(
    _app,
    kind,
    input,
    item: item,
    parent: parent,
    single: single,
  );

  @override
  Future<void> delete(String kind, String id, {String? parent}) =>
      _api.deleteContent(_app, kind, id, parent: parent);

  @override
  Future<void> move(
    String kind,
    String id, {
    required bool up,
    String? parent,
  }) => _api.moveContent(_app, kind, id, up: up, parent: parent);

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
  }) => _api.actOnContent(
    _app,
    kind,
    id ?? '',
    action,
    values: input.values,
    parent: parent,
  );

  @override
  Future<String> uploadPicture(Uint8List bytes) =>
      _api.uploadContentPicture(_app, bytes);
}
