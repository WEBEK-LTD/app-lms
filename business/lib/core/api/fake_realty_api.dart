part of 'fake_owner_api.dart';

/// 310 The fake API's real estate office: an agent's clients with one nobody
/// has called, a visit to answer and one due today, by the server's rules.
/// Kept as the server's JSON and read back with the app's own `fromJson`.
mixin _FakeRealty implements OwnerApi {
  Future<void> _call(String name);
  AppSummary _app(String appId, [bool Function(AppFeatures f)? feature]);
  String? get language;

  static const realtyId = 'abababab-abab-4bab-8bab-abababababab';
  static const realtyApp = AppSummary(
    id: realtyId,
    name: 'Nasma',
    type: 'realty',
    typeName: 'Real estate company',
    backend: 'hosted',
    state: AccountState.active,
    access: AppAccess(settings: true),
    features: AppFeatures(
      realty: true,
      appUsers: true,
      notifications: true,
      analytics: true,
      preview: true,
      builds: true,
    ),
  );

  /// Whoever holds the phone sees everyone's clients (the owner), or theirs.
  bool realtyEveryone = false;

  String _w(String en, String ar) => language == 'ar' ? ar : en;

  late final List<Json> _officeClients = [
    _lead(
      1,
      _w('Sara Adel', 'سارة عادل'),
      'new',
      late: true,
      when: _w('Late: 45 minutes ago', 'متأخر: قبل 45 دقيقة'),
      line: _w('3 bedrooms, New Cairo', '3 غرف، القاهرة الجديدة'),
      money: _w('EGP 5.2 million', '5.2 مليون ج.م.'),
    ),
    _lead(
      2,
      _w('Omar Fathy', 'عمر فتحي'),
      'viewing',
      when: _w('Today 17:00', 'النهارده 17:00'),
      line: _w('Unit A-702', 'وحدة A-702'),
      money: _w('EGP 4.8 million', '4.8 مليون ج.م.'),
      unit: _unitA,
    ),
    _lead(
      3,
      _w('Nour Hassan', 'نور حسن'),
      'contacted',
      when: _w('Today 19:30', 'النهارده 19:30'),
      line: _w('2 bedrooms, Sheikh Zayed', 'غرفتين، الشيخ زايد'),
      money: _w('EGP 3.5 million', '3.5 مليون ج.م.'),
    ),
    _lead(
      4,
      _w('Mona Samir', 'منى سمير'),
      'negotiation',
      when: _w('Tomorrow 11:00', 'بكرة 11:00'),
      line: _w('Unit B-304', 'وحدة B-304'),
      money: _w('EGP 6.1 million', '6.1 مليون ج.م.'),
    ),
  ];

  late final Json _unitA = {
    'id': 702,
    'code': 'A-702',
    'title': _w('Unit A-702', 'وحدة A-702'),
    'line': _w(
      'Nasma New Cairo · 145 m² · 3 bedrooms · Floor 7',
      'نسمة القاهرة الجديدة · 145 م² · 3 غرف · الدور 7',
    ),
    'price': _w('EGP 4,800,000', '4,800,000 ج.م.'),
    'status': 'available',
    'says': _w(
      'Not reserved yet: it is once you reach negotiation.',
      'لسه مش محجوزة: هتتحجز أول ما توصلوا للتفاوض.',
    ),
    'over_budget': false,
  };
  late final Json _unitB = {
    ..._unitA,
    'id': 904,
    'code': 'A-904',
    'title': _w('Unit A-904', 'وحدة A-904'),
    'line': _w(
      'Nasma New Cairo · 160 m² · 3 bedrooms · Floor 9',
      'نسمة القاهرة الجديدة · 160 م² · 3 غرف · الدور 9',
    ),
    'price': _w('EGP 5,400,000', '5,400,000 ج.م.'),
    'over_budget': true,
  };

  late final List<Json> _officeVisits = [
    {
      'id': 31,
      'lead_id': 2,
      'client': _w('Omar Fathy', 'عمر فتحي'),
      'phone': '+201000000002',
      'what': _w('Unit A-702 · Nasma New Cairo', 'وحدة A-702 · نسمة'),
      'at': '2027-01-10T15:00:00Z',
      'when': _w('Today 17:00', 'النهارده 17:00'),
      'status': 'requested',
      'status_label': _w('Waiting', 'مستنية'),
      'note': null,
      'answers': ['confirmed', 'cancelled'],
    },
  ];

  Json _lead(
    int id,
    String name,
    String stage, {
    required String when,
    bool late = false,
    String? line,
    String? money,
    Json? unit,
  }) => {
    'id': id,
    'name': name,
    'phone': '+20100000000$id',
    'stage': stage,
    'stage_label': _stage(stage),
    'source_label': _w('The app', 'التطبيق'),
    'when': when,
    'late': late,
    'line': line,
    'money': money,
    'agent': null,
    'email': null,
    'next_at': null,
    'lost_reason': null,
    'wish': [?line, ?money],
    'unit': unit,
    'contracts': <Json>[],
    'history': <Json>[
      {
        'id': id * 100,
        'kind': 'created',
        'line': _w('Came from: The app', 'جه من: التطبيق'),
        'text': _w('Is there a high floor?', 'فيه دور عالي؟'),
        'next': null,
        'by': null,
        'when': _w('45 minutes ago', 'قبل 45 دقيقة'),
        'at': '2027-01-10T09:00:00Z',
      },
    ],
  };

  String _stage(String stage) => switch (stage) {
    'new' => _w('New', 'جديد'),
    'contacted' => _w('Contacted', 'اتكلمنا'),
    'viewing' => _w('Viewing', 'معاينة'),
    'negotiation' => _w('Negotiation', 'تفاوض'),
    'won' => _w('Sold', 'تم البيع'),
    _ => _w('Lost', 'مكملش'),
  };

  bool _isOpen(Json c) => c['stage'] != 'won' && c['stage'] != 'lost';

  Json _officeClient(String appId, String id) {
    _app(appId, (f) => f.realty);
    return _officeClients.where((c) => '${c['id']}' == id).firstOrNull ??
        (throw const ApiException(
          code: ApiException.notFound,
          statusCode: 404,
        ));
  }

  RealtyClientDetail _clientDetail(Json c) {
    final own = c['unit'] as Json?;
    return RealtyClientDetail.fromJson({
      ...c,
      'suits': [
        if (_isOpen(c))
          for (final u in [_unitA, _unitB])
            if (u['id'] != own?['id']) u,
      ],
      'visits': [
        for (final v in _officeVisits)
          if (v['lead_id'] == c['id'] && (v['answers'] as List).isNotEmpty) v,
      ],
      'places': [
        if (own != null)
          {'unit_id': own['id'], 'project_id': null, 'label': own['title']},
        {
          'unit_id': null,
          'project_id': 5,
          'label': _w('Nasma New Cairo', 'نسمة القاهرة الجديدة'),
        },
        {
          'unit_id': null,
          'project_id': null,
          'label': _w('The office', 'المكتب'),
        },
      ],
      'agents': [
        if (realtyEveryone)
          for (final (i, name) in [
            _w('Karim', 'كريم'),
            _w('Salma', 'سلمى'),
          ].indexed)
            {'id': 'agent-$i', 'name': name, 'current': c['agent'] == name},
      ],
    });
  }

  void _keep(Json c, String kind, String line, {String? text, String? next}) =>
      (c['history'] as List<Json>).insert(0, {
        'id': 900 + (c['history'] as List).length,
        'kind': kind,
        'line': line,
        'text': text,
        'next': next,
        'by': _w('Karim', 'كريم'),
        'when': _w('Just now', 'دلوقتي'),
        'at': '2027-01-10T10:00:00Z',
      });

  void _moveStage(Json c, String stage) {
    c
      ..['stage'] = stage
      ..['stage_label'] = _stage(stage);
    final unit = c['unit'] as Json?;
    if (unit == null) return;
    c['unit'] = {
      ...unit,
      'status': stage == 'won'
          ? 'sold'
          : stage == 'negotiation'
          ? 'reserved'
          : 'available',
      'says': stage == 'won'
          ? _w('Sold to them.', 'اتباعتله.')
          : stage == 'negotiation'
          ? _w('Reserved for them.', 'محجوزة ليه.')
          : _unitA['says'],
    };
  }

  Today _realtyToday() {
    final late = _officeClients.where((c) => c['late'] == true).length;
    final visits = _officeVisits
        .where((v) => v['status'] == 'requested')
        .length;
    return Today(
      date: '2027-01-10',
      timeZone: 'Africa/Cairo',
      sales: const [],
      donations: const [],
      counts: TodayCounts(
        realtyClients: _officeClients.where((c) => c['stage'] == 'new').length,
        newUsers: 6,
        appOpens: 214,
      ),
      hasAppOpens: true,
      needsYou: [
        if (late > 0) NeedsYou(kind: 'realty_late', count: late, title: ''),
        if (visits > 0)
          NeedsYou(kind: 'realty_visits', count: visits, title: ''),
      ],
    );
  }

  @override
  Future<RealtyDay> realtyDay(String appId) async {
    await _call('realtyDay');
    _app(appId, (f) => f.realty);
    final visits = [
      for (final v in _officeVisits)
        if ((v['answers'] as List).isNotEmpty) v,
    ];
    final visiting = {for (final v in visits) v['lead_id']};
    final late = [
      for (final c in _officeClients)
        if (c['late'] == true) c,
    ];
    final today = _w('Today', 'النهارده');
    final due = [
      for (final c in _officeClients)
        if (_isOpen(c) &&
            c['late'] != true &&
            !visiting.contains(c['id']) &&
            '${c['when']}'.startsWith(today))
          c,
    ];
    return RealtyDay.fromJson({
      'everyone': realtyEveryone,
      'counts': {
        'late': late.length,
        'visits': visits.length,
        'due': due.length,
        'open': _officeClients.where(_isOpen).length,
      },
      'late': late,
      'visits': visits,
      'due': due,
    });
  }

  @override
  Future<Paged<RealtyClient>> realtyClients(
    String appId, {
    String stage = 'open',
    String? query,
    int page = 1,
  }) async {
    await _call('realtyClients:$stage');
    _app(appId, (f) => f.realty);
    final q = query?.trim().toLowerCase() ?? '';
    final found = [
      for (final c in _officeClients)
        if ((stage == 'all' ||
                (stage == 'open' ? _isOpen(c) : c['stage'] == stage)) &&
            (q.isEmpty ||
                '${c['name']}'.toLowerCase().contains(q) ||
                '${c['phone']}'.contains(q)))
          c,
    ];
    return Paged(
      items: found.map(RealtyClient.fromJson).toList(),
      total: found.length,
      counts: {
        for (final s in const [
          'new',
          'contacted',
          'viewing',
          'negotiation',
          'won',
          'lost',
        ])
          s: _officeClients.where((c) => c['stage'] == s).length,
      },
    );
  }

  @override
  Future<RealtyClientDetail> realtyClient(String appId, String id) async {
    await _call('realtyClient');
    return _clientDetail(_officeClient(appId, id));
  }

  @override
  Future<RealtyClientDetail> addRealtyClient(
    String appId, {
    required String name,
    required String phone,
    required String source,
    String? note,
  }) async {
    await _call('addRealtyClient:$source');
    _app(appId, (f) => f.realty);
    if (phone.replaceAll(RegExp(r'\D'), '').length < 8) {
      throw ApiException(
        code: ApiException.invalidRequest,
        message: 'Something needs a look.',
        statusCode: 400,
        fieldErrors: {'phone': "This phone number isn't right."},
      );
    }
    final c = _lead(
      _officeClients.length + 1,
      name,
      'new',
      when: _w('Just now', 'دلوقتي'),
      line: note,
    )..['phone'] = phone;
    _officeClients.insert(0, c);
    return _clientDetail(c);
  }

  @override
  Future<RealtyClientDetail> logRealtyContact(
    String appId,
    String id, {
    required String kind,
    String? result,
    String? text,
    DateTime? nextAt,
  }) async {
    await _call('logRealtyContact:$kind:${result ?? ''}');
    final c = _officeClient(appId, id);
    if (kind != 'note' && result != 'no_answer' && c['stage'] == 'new') {
      _moveStage(c, 'contacted');
    }
    if (kind != 'note') c['late'] = false;
    c['when'] = nextAt == null
        ? _w('Just now', 'دلوقتي')
        : _w('Tomorrow 11:00', 'بكرة 11:00');
    final said = switch (result) {
      'interested' => _w('Interested', 'مهتم'),
      'thinking' => _w('Thinking', 'بيفكر'),
      'no_answer' => _w('No answer', 'مردش'),
      'not_interested' => _w('Not interested', 'مش مهتم'),
      _ => null,
    };
    final what = switch (kind) {
      'call' => _w('Call', 'مكالمة'),
      'whatsapp' => 'WhatsApp',
      _ => _w('Note', 'ملاحظة'),
    };
    _keep(
      c,
      kind,
      said == null ? what : '$what: $said',
      text: text,
      next: nextAt == null
          ? null
          : _w('Next: Tomorrow 11:00', 'المتابعة: بكرة 11:00'),
    );
    return _clientDetail(c);
  }

  @override
  Future<RealtyClientDetail> moveRealtyClient(
    String appId,
    String id,
    String stage, {
    String? reason,
  }) async {
    await _call('moveRealtyClient:$stage');
    final c = _officeClient(appId, id);
    _moveStage(c, stage);
    c['late'] = false;
    _keep(
      c,
      'stage',
      _w('Moved to: ${_stage(stage)}', 'انتقل إلى: ${_stage(stage)}'),
      text: reason,
    );
    return _clientDetail(c);
  }

  @override
  Future<RealtyClientDetail> chooseRealtyUnit(
    String appId,
    String id,
    String? unitId,
  ) async {
    await _call('chooseRealtyUnit:$unitId');
    final c = _officeClient(appId, id);
    final unit = [
      _unitA,
      _unitB,
    ].where((u) => '${u['id']}' == unitId).firstOrNull;
    c
      ..['unit'] = unit
      ..['line'] = unit?['title'];
    return _clientDetail(c);
  }

  @override
  Future<RealtyClientDetail> giveRealtyClient(
    String appId,
    String id,
    String agentId,
  ) async {
    await _call('giveRealtyClient:$agentId');
    final c = _officeClient(appId, id);
    c['agent'] = agentId == 'agent-0'
        ? _w('Karim', 'كريم')
        : _w('Salma', 'سلمى');
    return _clientDetail(c);
  }

  @override
  Future<RealtyClientDetail> addRealtyVisit(
    String appId,
    String id, {
    required DateTime at,
    required RealtyPlace place,
    String? note,
  }) async {
    await _call('addRealtyVisit:${place.label}');
    final c = _officeClient(appId, id);
    _officeVisits.add({
      ..._officeVisits.first,
      'id': 31 + _officeVisits.length,
      'lead_id': c['id'],
      'client': c['name'],
      'phone': c['phone'],
      'what': place.label,
      'when': _w('Tomorrow 11:00', 'بكرة 11:00'),
      'status': 'confirmed',
      'status_label': _w('Confirmed', 'مؤكدة'),
      'answers': ['cancelled'],
    });
    if (c['stage'] == 'new' || c['stage'] == 'contacted') {
      _moveStage(c, 'viewing');
    }
    return _clientDetail(c);
  }

  @override
  Future<RealtyProjects> realtyProjects(String appId) async {
    await _call('realtyProjects');
    _app(appId, (f) => f.realty);
    return RealtyProjects.fromJson({
      'items': [
        {
          'id': 5,
          'name': _w('Nasma New Cairo', 'نسمة القاهرة الجديدة'),
          'city': _w('New Cairo', 'القاهرة الجديدة'),
          'status_label': _w('In the app', 'ظاهر في التطبيق'),
          'photo_url': null,
          'units': {'available': 18, 'held': 1, 'reserved': 6, 'sold': 23},
        },
      ],
      'properties': {'available': 3, 'held': 0, 'reserved': 0, 'sold': 1},
    });
  }

  @override
  Future<Paged<RealtyListUnit>> realtyUnits(
    String appId, {
    required String project,
    String status = 'all',
    String? query,
    int page = 1,
  }) async {
    await _call('realtyUnits:$project:$status');
    _app(appId, (f) => f.realty);
    final all = [
      {..._unitA, 'status_label': _w('Available', 'متاحة')},
      {
        ..._unitB,
        'id': 304,
        'title': _w('Unit B-304', 'وحدة B-304'),
        'status': 'reserved',
        'status_label': _w('Reserved', 'محجوزة'),
        'client': {'id': 4, 'name': _w('Mona Samir', 'منى سمير')},
      },
    ];
    final q = query?.trim().toLowerCase() ?? '';
    return Paged(
      items: [
        for (final u in all)
          if ((status == 'all' || u['status'] == status) &&
              '${u['title']}'.toLowerCase().contains(q))
            RealtyListUnit.fromJson({
              ...u,
              'purpose_label': _w('For sale', 'للبيع'),
            }),
      ],
      counts: const {'available': 1, 'held': 0, 'reserved': 1, 'sold': 0},
    );
  }

  @override
  Future<RealtyContracts> realtyContracts(
    String appId, {
    String status = 'all',
    int page = 1,
  }) async {
    await _call('realtyContracts:$status');
    _app(appId, (f) => f.realty);
    final client = _w('Mona Samir', 'منى سمير');
    final unit = _w('B-304 · Nasma New Cairo', 'B-304 · نسمة القاهرة الجديدة');
    return RealtyContracts.fromJson({
      'page': page,
      'total_pages': 1,
      'counts': {'draft': 0, 'sent': 0, 'signed': 1, 'cancelled': 0},
      'due_soon': _w('EGP 265,000', '265,000 ج.م.'),
      'due_days': 30,
      'late': _w('EGP 265,000', '265,000 ج.م.'),
      'payments': [
        for (final (day, late) in [
          (_w('15 Dec 2026', '15 ديسمبر 2026'), true),
          (_w('15 Jan 2027', '15 يناير 2027'), false),
        ])
          {
            'contract_id': 7,
            'client': client,
            'unit': unit,
            'amount': _w('EGP 265,000', '265,000 ج.م.'),
            'day': day,
            'late': late,
          },
      ],
      'items': [
        if (status == 'all' || status == 'signed')
          {
            'id': 7,
            'number': 'C-0007',
            'client': client,
            'unit': unit,
            'price': _w('EGP 6,100,000', '6,100,000 ج.م.'),
            'status': 'signed',
            'status_label': _w('Signed', 'اتوقّع'),
            'agent': realtyEveryone ? _w('Karim', 'كريم') : null,
          },
      ],
    });
  }

  @override
  Future<RealtyContract> realtyContract(String appId, String id) async {
    await _call('realtyContract:$id');
    _app(appId, (f) => f.realty);
    return RealtyContract.fromJson({
      'number': 'C-000$id',
      'status': 'signed',
      'status_label': _w('Signed', 'اتوقّع'),
      'client': _w('Mona Samir', 'منى سمير'),
      'phone': '+201000000004',
      'lead_id': 4,
      'unit': _w('B-304 · Nasma New Cairo', 'B-304 · نسمة القاهرة الجديدة'),
      'place': _w('90th Street, New Cairo', 'شارع التسعين، القاهرة الجديدة'),
      'area': _w('160 m²', '160 م²'),
      'price': _w('EGP 6,100,000', '6,100,000 ج.م.'),
      'signed': _w(
        'Mona Samir agreed in the app, 15 September 2026',
        'منى سمير وافقت من التطبيق، 15 سبتمبر 2026',
      ),
      'paid': _w('EGP 800,000', '800,000 ج.م.'),
      'left': _w('EGP 5,300,000', '5,300,000 ج.م.'),
      'late': _w('EGP 265,000', '265,000 ج.م.'),
      'paid_percent': 13,
      'payments': [
        {
          'label': _w('Down payment', 'المقدم'),
          'day': _w('15 Sep 2026', '15 سبتمبر 2026'),
          'amount': _w('EGP 800,000', '800,000 ج.م.'),
          'paid': true,
          'late': false,
        },
        for (var i = 1; i <= 4; i++)
          {
            'label': _w('Instalment $i', 'القسط $i'),
            'day': _w('15 Dec 2026', '15 ديسمبر 2026'),
            'amount': _w('EGP 265,000', '265,000 ج.م.'),
            'paid': false,
            'late': i == 1,
          },
      ],
      'commission': {
        'amount': _w('EGP 152,500', '152,500 ج.م.'),
        'agent': _w('Karim', 'كريم'),
        'paid': false,
        'says': _w('not paid yet', 'لسه متدفعتش'),
      },
      'terms': _w('Handover in 2028.', 'التسليم في 2028.'),
    });
  }

  @override
  Future<RealtyReport> realtyReport(String appId, String period) async {
    await _call('realtyReport:$period');
    _app(appId, (f) => f.realty);
    return RealtyReport.fromJson({
      'clients': 42,
      'visits': 17,
      'contracts': 3,
      'sold': _w('EGP 15.7 million', '15.7 مليون ج.م.'),
      'agents': [
        {
          'name': _w('Karim', 'كريم'),
          'clients': 25,
          'visits': 11,
          'contracts': 2,
          'sold': _w('EGP 10.9 million', '10.9 مليون ج.م.'),
          'commission': _w('EGP 272,500', '272,500 ج.م.'),
        },
        {
          'name': _w('Salma', 'سلمى'),
          'clients': 17,
          'visits': 6,
          'contracts': 1,
          'sold': _w('EGP 4.8 million', '4.8 مليون ج.م.'),
          'commission': _w('EGP 120,000', '120,000 ج.م.'),
        },
      ],
      'sources': [
        {'label': _w('The app', 'التطبيق'), 'clients': 28, 'won': 2},
        {'label': _w('A call', 'مكالمة'), 'clients': 14, 'won': 1},
      ],
      'commissions': [
        {
          'contract_id': 7,
          'agent': _w('Karim', 'كريم'),
          'about': _w('B-304 · Mona Samir', 'B-304 · منى سمير'),
          'amount': _w('EGP 152,500', '152,500 ج.م.'),
        },
      ],
    });
  }

  @override
  Future<RealtyVisit> answerRealtyVisit(
    String appId,
    String id,
    String status,
  ) async {
    await _call('answerRealtyVisit:$status');
    _app(appId, (f) => f.realty);
    final v = _officeVisits.where((v) => '${v['id']}' == id).first;
    v
      ..['status'] = status
      ..['status_label'] = switch (status) {
        'confirmed' => _w('Confirmed', 'مؤكدة'),
        'done' => _w('Came', 'جه'),
        'missed' => _w("Didn't come", 'مجاش'),
        _ => _w('Cancelled', 'اتلغت'),
      }
      ..['answers'] = status == 'confirmed' ? ['cancelled'] : <String>[];
    return RealtyVisit.fromJson(v);
  }
}
