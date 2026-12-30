import 'api_exception.dart';
import 'models.dart';
import 'staff_api.dart';
import 'staff_models.dart';
import 'web_page_models.dart';

/// 301 The team's side in memory: the demo (`YB_DEMO=true`, signing in as
/// [demoEmail]) and the widget tests. Every name in it is made up.
class FakeStaffApi implements StaffApi {
  FakeStaffApi({this.role = 'owner', DateTime? now})
    : now = now ?? DateTime.now() {
    _fill();
  }

  static const demoEmail = 'team@example.com';

  String role;
  final DateTime now;

  /// The next calls to these methods fail with this error.
  final failures = <String, ApiException>{};
  final called = <String>[];
  final sent = <OutgoingMail>[];

  /// Someone else answers the conversation before the next answer goes.
  StaffPerson? answersFirst;

  static const _me = StaffPerson('u-1', 'Yousef Adel');
  static const _sara = StaffPerson('u-2', 'Sara Nabil');
  static const _omar = StaffPerson('u-3', 'Omar Fathy');

  static const _permissions = {
    'owner': [
      'view',
      'team.manage',
      'builds.manage',
      'publishing.manage',
      'clients.edit',
      'marketing.edit',
      'mailboxes.manage',
      'mail.reply',
    ],
    'admin': [
      'view',
      'builds.manage',
      'publishing.manage',
      'clients.edit',
      'marketing.edit',
      'mail.reply',
    ],
    'support': [
      'view',
      'builds.manage',
      'publishing.manage',
      'clients.edit',
      'mail.reply',
    ],
    'viewer': ['view'],
  };

  bool _can(String permission) => _permissions[role]!.contains(permission);

  late List<Mailbox> boxes;
  late Map<String, List<MailMessage>> mail;
  late List<MailThread> threadList;
  final draftList = <MailDraft>[];
  final templateList = <MailTemplate>[
    const MailTemplate(
      't-1',
      'Prices',
      'Hello,\n\nThank you for your message. Our plans and prices are at '
          'yallapp.com.tr/pricing.',
    ),
    const MailTemplate(
      't-2',
      'شكرًا على رسالتك',
      'أهلًا بك،\n\nوصلتنا رسالتك وسنرد عليك اليوم.',
    ),
  ];
  final people = <String, List<String>>{
    'm-1': [],
    'm-2': ['u-2', 'u-3'],
    'm-3': ['u-3'],
  };
  final alertList = <StaffAlert>[];
  late List<StaffCall> callList;
  late List<StaffReview> reviewList;
  late List<StaffBuild> buildList;
  late List<StaffPublishing> publishingList;
  late List<StaffClient> clientList;
  StaffPushSettings push = const StaffPushSettings(
    kinds: {
      'mail': true,
      'new_client': true,
      'payment': true,
      'build_failed': true,
      'publishing': true,
      'alert': true,
      'call': true,
    },
    muted: {},
  );

  DateTime _ago({int days = 0, int hours = 0, int minutes = 0}) =>
      now.subtract(Duration(days: days, hours: hours, minutes: minutes));

  void _fill() {
    final canReply = role != 'viewer';
    final manages = role == 'owner';
    boxes = [
      Mailbox(
        id: 'm-1',
        name: 'Info',
        address: 'info@company.example',
        colour: 0xFFE5572F,
        personal: false,
        enabled: true,
        canReply: canReply,
        canManage: manages,
        lastOkAt: _ago(minutes: 1),
        signature: 'The Yallapp team',
        imapHost: 'mail.company.example',
        smtpHost: 'mail.company.example',
        username: 'info@company.example',
      ),
      Mailbox(
        id: 'm-2',
        name: 'Support',
        address: 'support@company.example',
        colour: 0xFF2F6FE5,
        personal: false,
        enabled: true,
        canReply: canReply,
        canManage: manages,
        lastOkAt: _ago(minutes: 1),
        signature: 'Yallapp support',
        imapHost: 'mail.company.example',
        smtpHost: 'mail.company.example',
        username: 'support@company.example',
      ),
      Mailbox(
        id: 'm-3',
        name: 'Billing',
        address: 'billing@company.example',
        colour: 0xFF2E8B57,
        personal: false,
        enabled: true,
        canReply: canReply,
        canManage: manages,
        problem: const MailboxProblem(
          kind: 'auth',
          text:
              'The mail server refused the username or password. Gmail, '
              'Yandex and Zoho need an app password here.',
          stopped: true,
        ),
        imapHost: 'mail.company.example',
        smtpHost: 'mail.company.example',
        username: 'billing@company.example',
      ),
    ];
    mail = {};
    threadList = [];
    void add(
      String id,
      String box,
      MailAddress from,
      String subject,
      List<(String text, DateTime at, StaffPerson? by)> texts, {
      bool seen = false,
      StaffPerson? assigned,
      List<MailAttachment> files = const [],
      bool rtl = false,
      bool html = false,
      MailFolder folder = MailFolder.inbox,
    }) {
      final mine = boxes.firstWhere((b) => b.id == box);
      final own = MailAddress(mine.address, mine.name);
      mail[id] = [
        for (final (i, (text, at, by)) in texts.indexed)
          MailMessage(
            id: '$id-$i',
            incoming: by == null,
            from: by == null ? from : own,
            to: [by == null ? own : from],
            cc: const [],
            replyTo: const [],
            subject: subject,
            text: text,
            rtl: rtl,
            html: html && by == null,
            cut: false,
            attachments: i == 0 ? files : const [],
            at: at,
            sentBy: by,
            state: by == null ? null : 'sent',
          ),
      ];
      final last = texts.last;
      threadList.add(
        MailThread(
          id: id,
          mailboxId: box,
          subject: subject,
          other: from,
          snippet: last.$1.replaceAll('\n', ' '),
          folder: folder,
          unread: seen ? 0 : 1,
          messages: texts.length,
          attachments: files.isNotEmpty,
          at: last.$2,
          assignedTo: assigned,
          answeredBy: texts.reversed
              .map((t) => t.$3)
              .whereType<StaffPerson>()
              .firstOrNull,
        ),
      );
    }

    add(
      'c-1',
      'm-1',
      const MailAddress('mona@flowers.example', 'منى الشافعي'),
      'سؤال عن تطبيق لمحل ورد',
      [
        (
          'أهلًا بكم،\n\nعندي محل ورد في القاهرة وأريد تطبيقًا للطلبات '
              'والتوصيل. كم التكلفة، وكم يستغرق النشر؟\n\nشكرًا لكم،\nمنى',
          _ago(minutes: 6),
          null,
        ),
      ],
      rtl: true,
    );
    add(
      'c-2',
      'm-2',
      const MailAddress('deniz@academy.example', 'Deniz Kaya'),
      'Our app on the App Store',
      [
        (
          'Hello,\n\nWhen will our app be live on the App Store? The Android '
              'one is already there.\n\nThanks,\nDeniz',
          _ago(hours: 3),
          null,
        ),
        (
          'Hello Deniz,\n\nIt was sent to Apple this morning. Reviews usually '
              'take a day or two.\n\n-- \nYallapp support',
          _ago(hours: 2),
          _sara,
        ),
        ('Great, thank you!', _ago(minutes: 48), null),
      ],
      assigned: _sara,
    );
    add(
      'c-3',
      'm-1',
      const MailAddress('news@hosting.example', 'Hosting news'),
      'Your invoice for December',
      [
        (
          'Your invoice is attached. Nothing to do: it was paid by card.',
          _ago(hours: 7),
          null,
        ),
      ],
      seen: true,
      html: true,
      files: const [
        MailAttachment(
          part: '2',
          name: 'invoice-december.pdf',
          type: 'application/pdf',
          size: 184320,
          available: true,
        ),
      ],
    );
    add(
      'c-4',
      'm-2',
      const MailAddress('karim@burger.example', 'Karim Hassan'),
      'Change the delivery fee',
      [
        (
          'Can I set a different delivery fee for each area?',
          _ago(days: 1, hours: 2),
          null,
        ),
        (
          'Hello Karim,\n\nYes: Dashboard › Delivery › Zones.\n\n-- \nYallapp '
              'support',
          _ago(days: 1, hours: 1),
          _me,
        ),
      ],
      seen: true,
    );
    add(
      'c-5',
      'm-1',
      const MailAddress('hello@studio.example', 'Studio Nord'),
      'A partnership',
      [
        (
          'We build websites for restaurants and would like to resell your '
              'apps. Who can we talk to?',
          _ago(days: 3),
          null,
        ),
      ],
      seen: true,
      assigned: _omar,
    );

    alertList
      ..clear()
      ..add(
        StaffAlert(
          id: 'a-1',
          title: 'A build has waited for 40 minutes',
          detail:
              'Build #14 of Noor Academy is still queued. Check the build '
              'pipeline.',
          count: 2,
          createdAt: _ago(minutes: 40),
        ),
      );
    callList = [
      StaffCall(
        id: 1,
        clientId: 'k-3',
        client: 'Burger Lab',
        manager: 'Sara Nabil',
        requester: 'Karim Hassan',
        date: _ago(days: -1).toIso8601String().substring(0, 10),
        time: '14:30',
        timeZone: 'Africa/Cairo',
        note: 'About the new branch.',
        status: 'requested',
      ),
    ];
    reviewList = const [
      StaffReview(
        id: 'r-1',
        name: 'Elif A.',
        role: 'Owner, a flower shop',
        rating: 5,
        text: 'Our app was live in two weeks.',
        hidden: false,
        reviewedOn: '2026-11-18',
      ),
    ];
    buildList = [
      StaffBuild(
        id: 'b-1',
        number: 14,
        version: '1.4.0',
        clientId: 'k-1',
        client: 'Noor Academy',
        app: 'Noor Academy',
        status: 'building',
        stopped: true,
        createdAt: _ago(hours: 5),
      ),
      StaffBuild(
        id: 'b-2',
        number: 9,
        version: '2.0.1',
        clientId: 'k-3',
        client: 'Burger Lab',
        app: 'Burger Lab',
        status: 'failed',
        stopped: false,
        reason: "The app's icon is smaller than 1024 × 1024.",
        createdAt: _ago(hours: 9),
        finishedAt: _ago(hours: 8),
      ),
      StaffBuild(
        id: 'b-3',
        number: 3,
        version: '1.0.2',
        clientId: 'k-2',
        client: 'Mona El Shafei',
        app: 'Mona Flowers',
        status: 'ready',
        stopped: false,
        createdAt: _ago(days: 1),
        finishedAt: _ago(hours: 23),
      ),
    ];
    publishingList = [
      StaffPublishing(
        appId: 'p-1',
        app: 'Noor Academy',
        clientId: 'k-1',
        client: 'Noor Academy',
        requestedAt: _ago(days: 4),
        readyAt: _ago(days: 2),
        website: 'https://yallapp.example/admin/publishing',
        stores: [
          StaffStore(
            store: 'android',
            status: 'live',
            url: 'https://play.google.com/store/apps/details?id=example',
            updatedAt: _ago(days: 1),
          ),
          StaffStore(
            store: 'ios',
            status: 'in_review',
            updatedAt: _ago(hours: 6),
          ),
        ],
        events: [
          (
            store: 'ios',
            status: 'in_review',
            note: null,
            by: 'sara@company.example',
            at: _ago(hours: 6),
          ),
        ],
      ),
    ];
    StaffClient client(
      String id,
      String name,
      String group, {
      int? daysLeft,
      double used = 0.4,
      String signal = 'seen',
      int apps = 1,
      int days = 200,
    }) => StaffClient(
      id: id,
      name: name,
      email: '$id@client.example',
      whatsapp: '+201001234567',
      country: 'EG',
      group: group,
      endsAt: daysLeft == null ? null : _ago(days: -daysLeft),
      lifetime: false,
      daysLeft: daysLeft,
      used: used,
      signal: signal,
      apps: apps,
      createdAt: _ago(days: days),
      lastSeenAt: _ago(hours: 5),
    );
    clientList = [
      client(
        'k-2',
        'Mona El Shafei',
        'waiting',
        signal: 'waiting',
        days: 0,
        apps: 0,
      ),
      client('k-3', 'Burger Lab', 'renew', daysLeft: 6, used: 0.95, apps: 2),
      client('k-4', 'Lale Çiçek', 'expired', daysLeft: -3, used: 1),
      client(
        'k-1',
        'Noor Academy',
        'live',
        daysLeft: 210,
        signal: 'building',
        apps: 3,
      ),
      client('k-5', 'Pulse Gym', 'live', daysLeft: 120),
    ];
  }

  Future<void> _call(String name, {String? permission}) async {
    called.add(name);
    await Future<void>.delayed(const Duration(milliseconds: 30));
    final failure = failures[name];
    if (failure != null) throw failure;
    if (permission != null && !_can(permission)) {
      throw const ApiException(
        code: ApiException.notAllowed,
        message: "Your role on the team doesn't allow this.",
        statusCode: 403,
      );
    }
  }

  static const _missing = ApiException(
    code: ApiException.notFound,
    statusCode: 404,
  );

  Session session() => Session(
    accessToken: 'team-access',
    accessExpiresAt: DateTime.now().toUtc().add(const Duration(minutes: 10)),
    refreshToken: 'team-refresh',
    refreshExpiresAt: DateTime.now().toUtc().add(const Duration(days: 60)),
    deviceId: 'd0000000-0000-4000-8000-000000000301',
    accountState: AccountState.active,
  );

  @override
  Future<Session> refresh(String refreshToken) async {
    await _call('refresh');
    return session();
  }

  @override
  Future<void> signOut() => _call('signOut');

  @override
  Future<StaffMe> me() async {
    await _call('me');
    return StaffMe(
      id: _me.id,
      name: _me.name,
      email: demoEmail,
      role: role,
      permissions: _permissions[role]!.toSet(),
      website: 'https://yallapp.example/admin',
    );
  }

  @override
  Future<StaffMe> setLanguage(String? language) async {
    await _call('setLanguage');
    return me();
  }

  @override
  Future<List<Device>> devices() async {
    await _call('devices');
    return [
      Device(
        id: 'd0000000-0000-4000-8000-000000000301',
        name: 'Pixel 8',
        platform: 'android',
        appVersion: '1.1.0',
        createdAt: _ago(days: 2),
        lastSeenAt: _ago(minutes: 1),
        current: true,
        push: false,
      ),
    ];
  }

  @override
  Future<void> signOutDevice(String id) => _call('signOutDevice');

  @override
  Future<void> setPushToken(String token) => _call('setPushToken');

  @override
  Future<StaffPushSettings> pushSettings() async {
    await _call('pushSettings');
    return push;
  }

  @override
  Future<StaffPushSettings> setPushSettings({
    Map<String, bool>? kinds,
    Set<String>? muted,
    ({String from, String to})? Function()? quiet,
    String? timeZone,
  }) async {
    await _call('setPushSettings');
    final hours = quiet?.call();
    return push = StaffPushSettings(
      kinds: {...push.kinds, ...?kinds},
      muted: muted ?? push.muted,
      quietFrom: quiet == null ? push.quietFrom : hours?.from,
      quietTo: quiet == null ? push.quietTo : hours?.to,
    );
  }

  @override
  Future<StaffHome> home() async {
    await _call('home');
    const months = [
      310,
      420,
      380,
      510,
      640,
      590,
      720,
      810,
      760,
      930,
      1080,
      1240,
    ];
    return StaffHome(
      clientsToday: 2,
      clientsWeek: 9,
      paymentsToday: 3,
      paidToday: const [StaffAmount(28700, 'USD'), StaffAmount(249900, 'EGP')],
      paymentsMonth: 21,
      paidMonth: const [StaffAmount(124000, 'USD')],
      buildsReady: 17,
      buildsFailed: 1,
      buildsRunning: 2,
      trendCurrency: 'USD',
      trend: [
        for (final (i, v) in months.indexed)
          (month: '2026-${'${i + 1}'.padLeft(2, '0')}', cents: v * 100),
      ],
      clients: const {
        'total': 128,
        'waiting': 1,
        'renew': 6,
        'expired': 4,
        'live': 116,
        'suspended': 1,
      },
      waiting: {
        'clients': 1,
        'alerts': alertList.where((a) => a.resolvedAt == null).length,
        'publishing': 1,
        'calls': callList.where((c) => c.status == 'requested').length,
        'failed_builds': 1,
        'contracts': 2,
      },
      alerts: alertList.where((a) => a.resolvedAt == null).toList(),
      feed: [
        StaffNews(
          kind: 'client',
          id: 'k-2',
          at: _ago(minutes: 12),
          title: 'Mona El Shafei',
        ),
        StaffNews(
          kind: 'payment',
          id: 'k-3',
          at: _ago(hours: 1),
          title: 'Burger Lab',
          detail: 'Burger Lab',
          amount: const StaffAmount(14900, 'USD'),
        ),
        StaffNews(
          kind: 'build_failed',
          id: 'b-2',
          at: _ago(hours: 8),
          title: 'Burger Lab',
          detail: '2.0.1',
        ),
        StaffNews(
          kind: 'build_ready',
          id: 'b-3',
          at: _ago(hours: 23),
          title: 'Mona Flowers',
          detail: '1.0.2',
        ),
      ],
    );
  }

  @override
  Future<Paged<StaffClient>> clients({
    int page = 1,
    String? query,
    String? group,
  }) async {
    await _call('clients');
    final q = query?.toLowerCase() ?? '';
    final found = [
      for (final c in clientList)
        if (c.name.toLowerCase().contains(q) || c.email.contains(q)) c,
    ];
    final items = [
      for (final c in found)
        if (group == null || c.group == group) c,
    ];
    return Paged(
      items: items,
      total: items.length,
      counts: {
        for (final g in ['waiting', 'renew', 'expired', 'suspended', 'live'])
          g: found.where((c) => c.group == g).length,
      },
    );
  }

  StaffPayment _payment(int i, StaffClient c, String status) => StaffPayment(
    id: 'pay-$i',
    number: 'YA-00$i',
    clientId: c.id,
    client: c.name,
    app: c.name,
    what: 'Pro · A year',
    status: status,
    amount: const StaffAmount(14900, 'USD'),
    provider: i.isEven ? 'stripe' : 'kashier',
    renewal: i == 2,
    createdAt: _ago(days: i),
    paidAt: status == 'paid' ? _ago(days: i) : null,
  );

  @override
  Future<StaffClientDetail> client(String id) async {
    await _call('client');
    final c = clientList.where((c) => c.id == id).firstOrNull;
    if (c == null) throw _missing;
    return StaffClientDetail(
      client: c,
      site: 'https://${c.id}.example',
      teamNote: c.id == 'k-3' ? 'Prefers calls after 14:00.' : null,
      apps: [
        for (var i = 0; i < c.apps; i++)
          StaffClientApp(
            id: '${c.id}-$i',
            name: i == 0 ? c.name : '${c.name} ${i + 1}',
            state: c.group == 'expired' ? 'expired' : 'active',
            plan: 'Pro',
            endsAt: c.endsAt,
            lifetime: false,
            buildVersion: '1.${i + 1}.0',
            buildStatus: 'ready',
          ),
      ],
      payments: c.group == 'waiting' ? const [] : [_payment(1, c, 'paid')],
      timeline: [
        StaffTimelineItem(
          title: 'Build #3 ready',
          tone: 'good',
          at: _ago(days: 1),
          app: c.name,
        ),
        StaffTimelineItem(
          title: 'Plan paid: pro, a year',
          detail: r'$149',
          tone: 'good',
          at: _ago(days: 2),
          app: c.name,
        ),
      ],
      website: 'https://yallapp.example/admin/clients/$id',
    );
  }

  @override
  Future<Paged<StaffPayment>> payments({int page = 1, String? status}) async {
    await _call('payments');
    final all = [
      for (final (i, s) in ['paid', 'paid', 'pending', 'failed'].indexed)
        _payment(i + 1, clientList[i + 1], s),
    ];
    final items = [
      for (final p in all)
        if (status == null || p.status == status) p,
    ];
    return Paged(items: items, total: items.length);
  }

  @override
  Future<List<StaffBuild>> builds({String? status}) async {
    await _call('builds');
    return [
      for (final b in buildList)
        if (status == null || b.status == status) b,
    ];
  }

  @override
  Future<Paged<StaffContract>> contracts({int page = 1, String? state}) async {
    await _call('contracts');
    final all = [
      StaffContract(
        state: 'late',
        name: 'Layla Haddad',
        email: 'layla@example.com',
        clientId: 'c-1',
        dueAt: now.subtract(const Duration(days: 2)),
      ),
      StaffContract(
        state: 'shown',
        name: 'Karim Said',
        email: 'karim@example.com',
        clientId: 'c-2',
        dueAt: now.add(const Duration(days: 4)),
      ),
      const StaffContract(
        state: 'no_contract',
        name: 'Mina Adel',
        email: 'mina@example.com',
        clientId: 'c-3',
      ),
      StaffContract(
        state: 'signed',
        name: 'Hana Omar',
        email: 'hana@example.com',
        clientId: 'c-4',
        signedAt: now.subtract(const Duration(days: 9)),
      ),
    ];
    final items = [
      for (final c in all)
        if (state == null || c.state == state) c,
    ];
    return Paged(
      items: items,
      total: items.length,
      counts: {
        for (final s in StaffContract.states)
          s: all.where((c) => c.state == s).length,
      },
    );
  }

  /// The admin's pages opened, by their address.
  final openedPages = <String>[];

  @override
  Future<List<WebPageGroup>> adminPages() async {
    await _call('adminPages');
    final may = _permissions[role] ?? const [];
    return [
      WebPageGroup('Clients and apps', [
        WebPageLink(
          label: 'Clients',
          path: '/admin/clients',
          icon: 'groups',
          readOnly: !may.contains('clients.edit'),
        ),
        WebPageLink(
          label: 'Publishing',
          path: '/admin/publishing',
          icon: 'publish',
          count: 2,
          readOnly: !may.contains('publishing.manage'),
        ),
      ]),
      WebPageGroup('Settings', [
        WebPageLink(
          label: 'Payments',
          path: '/admin/settings/payments',
          icon: 'credit_card',
          readOnly: role != 'owner',
        ),
      ]),
    ];
  }

  @override
  Future<WebPageTicket> openAdminPage(String path) async {
    await _call('openAdminPage');
    openedPages.add(path);
    return WebPageTicket(
      'https://yallapp.com.tr/api/in-app/open',
      'ticket-${openedPages.length}',
    );
  }

  @override
  Future<void> closeBuild(String id) async {
    await _call('closeBuild', permission: 'builds.manage');
    buildList = [
      for (final b in buildList)
        if (b.id == id)
          StaffBuild(
            id: b.id,
            number: b.number,
            version: b.version,
            clientId: b.clientId,
            client: b.client,
            app: b.app,
            status: 'failed',
            stopped: false,
            reason: 'This build stopped without finishing.',
            createdAt: b.createdAt,
            finishedAt: now,
          )
        else
          b,
    ];
  }

  @override
  Future<List<StaffPublishing>> publishing({bool live = false}) async {
    await _call('publishing');
    return live ? const [] : publishingList;
  }

  @override
  Future<StaffPublishing> publishingOf(String appId) async {
    await _call('publishingOf');
    return publishingList.firstWhere(
      (p) => p.appId == appId,
      orElse: () => throw _missing,
    );
  }

  @override
  Future<StaffPublishing> setPublishingNotes(String appId, String notes) async {
    await _call('setPublishingNotes', permission: 'publishing.manage');
    final p = publishingList.first;
    publishingList = [
      StaffPublishing(
        appId: p.appId,
        app: p.app,
        clientId: p.clientId,
        client: p.client,
        stores: p.stores,
        events: p.events,
        requestedAt: p.requestedAt,
        readyAt: p.readyAt,
        website: p.website,
        teamNotes: notes.isEmpty ? null : notes,
      ),
    ];
    return publishingList.first;
  }

  @override
  Future<({List<StaffAlert> open, List<StaffAlert> closed})> alerts() async {
    await _call('alerts');
    return (
      open: alertList.where((a) => a.resolvedAt == null).toList(),
      closed: alertList.where((a) => a.resolvedAt != null).toList(),
    );
  }

  @override
  Future<void> closeAlert(String id) async {
    await _call('closeAlert', permission: 'builds.manage');
    final i = alertList.indexWhere((a) => a.id == id);
    if (i < 0) throw _missing;
    final a = alertList[i];
    alertList[i] = StaffAlert(
      id: a.id,
      title: a.title,
      detail: a.detail,
      count: a.count,
      createdAt: a.createdAt,
      resolvedAt: now,
    );
  }

  @override
  Future<List<StaffCall>> calls() async {
    await _call('calls');
    return callList;
  }

  @override
  Future<List<StaffCall>> answerCall(
    int id,
    String op, {
    String? date,
    String? time,
  }) async {
    await _call('answerCall', permission: 'clients.edit');
    callList = [
      for (final c in callList)
        if (c.id == id && op != 'cancel')
          StaffCall(
            id: c.id,
            clientId: c.clientId,
            client: c.client,
            manager: c.manager,
            requester: c.requester,
            date: date ?? c.date,
            time: time ?? c.time,
            timeZone: c.timeZone,
            note: c.note,
            status: op == 'move' ? 'moved' : 'confirmed',
          )
        else if (c.id != id)
          c,
    ];
    return callList;
  }

  @override
  Future<List<StaffReview>> reviews() async {
    await _call('reviews');
    return reviewList;
  }

  @override
  Future<List<StaffReview>> hideReview(
    String id, {
    required bool hidden,
  }) async {
    await _call('hideReview', permission: 'marketing.edit');
    return reviewList = [
      for (final r in reviewList)
        StaffReview(
          id: r.id,
          name: r.name,
          role: r.role,
          rating: r.rating,
          text: r.text,
          hidden: r.id == id ? hidden : r.hidden,
          reviewedOn: r.reviewedOn,
        ),
    ];
  }

  // Mail

  int _unread(String box) => threadList
      .where(
        (t) =>
            t.mailboxId == box && t.folder == MailFolder.inbox && t.unread > 0,
      )
      .length;

  Mailbox _with(Mailbox m, {List<String>? people, bool? enabled}) => Mailbox(
    id: m.id,
    name: m.name,
    address: m.address,
    colour: m.colour,
    personal: m.personal,
    enabled: enabled ?? m.enabled,
    canReply: m.canReply,
    canManage: m.canManage,
    unread: _unread(m.id),
    problem: m.problem,
    lastOkAt: m.lastOkAt,
    signature: m.signature,
    people: people ?? m.people,
    imapHost: m.imapHost,
    imapPort: m.imapPort,
    smtpHost: m.smtpHost,
    smtpPort: m.smtpPort,
    username: m.username,
  );

  @override
  Future<Mailboxes> mailboxes() async {
    await _call('mailboxes');
    return Mailboxes(
      items: [for (final b in boxes) _with(b)],
      canAddTeam: _can('mailboxes.manage'),
      canAddPersonal: true,
      keepDays: 90,
      presets: const [
        MailboxPreset(
          id: 'cpanel',
          name: 'cPanel host',
          imapHost: '',
          imapPort: 993,
          smtpHost: '',
          smtpPort: 465,
        ),
        MailboxPreset(
          id: 'gmail',
          name: 'Gmail',
          imapHost: 'imap.gmail.com',
          imapPort: 993,
          smtpHost: 'smtp.gmail.com',
          smtpPort: 465,
        ),
        MailboxPreset(
          id: 'yandex',
          name: 'Yandex',
          imapHost: 'imap.yandex.com',
          imapPort: 993,
          smtpHost: 'smtp.yandex.com',
          smtpPort: 465,
        ),
        MailboxPreset(
          id: 'zoho',
          name: 'Zoho Mail',
          imapHost: 'imap.zoho.com',
          imapPort: 993,
          smtpHost: 'smtp.zoho.com',
          smtpPort: 465,
        ),
        MailboxPreset(
          id: 'other',
          name: 'Other',
          imapHost: '',
          imapPort: 993,
          smtpHost: '',
          smtpPort: 465,
        ),
      ],
      colours: const [
        '#E5572F',
        '#2F6FE5',
        '#2E8B57',
        '#8A4FD3',
        '#C28A00',
        '#0E8C99',
      ],
    );
  }

  @override
  Future<ManagedMailboxes> managedMailboxes() async {
    await _call('managedMailboxes', permission: 'mailboxes.manage');
    return ManagedMailboxes(
      items: [
        for (final b in boxes)
          if (!b.personal) _with(b, people: people[b.id] ?? const []),
      ],
      personal: const [
        (id: 'm-9', address: 'sara@home.example', person: 'Sara Nabil'),
      ],
      team: const [
        TeamPerson(
          id: 'u-1',
          name: 'Yousef Adel',
          email: demoEmail,
          role: 'owner',
        ),
        TeamPerson(
          id: 'u-2',
          name: 'Sara Nabil',
          email: 'sara@company.example',
          role: 'support',
        ),
        TeamPerson(
          id: 'u-3',
          name: 'Omar Fathy',
          email: 'omar@company.example',
          role: 'admin',
        ),
      ],
    );
  }

  @override
  Future<Mailbox> mailbox(String id) async {
    await _call('mailbox');
    return boxes.firstWhere((b) => b.id == id, orElse: () => throw _missing);
  }

  /// A password of "wrong" is refused, as a mail server would.
  bool _refused(Json values) => values['password'] == 'wrong';
  static const _said =
      'The mail server refused the username or password. Gmail, Yandex and '
      'Zoho need an app password here.';

  @override
  Future<MailboxTest> testMailbox(Json values) async {
    await _call('testMailbox');
    final bad = _refused(values);
    return MailboxTest(
      imapOk: !bad,
      smtpOk: !bad,
      imapText: bad ? _said : null,
      smtpText: bad ? _said : null,
    );
  }

  Mailbox _from(String id, Json values, bool personal) => Mailbox(
    id: id,
    name: '${values['name'] ?? ''}'.isEmpty
        ? '${values['address']}'
        : '${values['name']}',
    address: '${values['address']}',
    colour: Mailbox.fromJson({'colour': values['colour']}).colour,
    personal: personal,
    enabled: true,
    canReply: true,
    canManage: true,
    signature: values['signature'] as String?,
    imapHost: '${values['imap_host']}',
    imapPort: values['imap_port'] as int,
    smtpHost: '${values['smtp_host']}',
    smtpPort: values['smtp_port'] as int,
    username: '${values['username']}',
  );

  void _check(Json values) {
    if (!'${values['address'] ?? ''}'.contains('@')) {
      throw const ApiException(
        code: ApiException.invalidRequest,
        message: "The request isn't valid.",
        statusCode: 400,
        fieldErrors: {
          'address': "Enter the mailbox's address, like info@example.com.",
        },
      );
    }
    if (_refused(values)) {
      throw const ApiException(
        code: 'mailbox_refused',
        message: _said,
        statusCode: 422,
      );
    }
  }

  @override
  Future<Mailbox> addMailbox(Json values) async {
    final personal = values['personal'] == true;
    await _call('addMailbox', permission: personal ? null : 'mailboxes.manage');
    _check(values);
    final made = _from('m-${boxes.length + 10}', values, personal);
    boxes.add(made);
    people[made.id] = [...?(values['people'] as List?)?.map((p) => '$p')];
    return made;
  }

  @override
  Future<Mailbox> changeMailbox(String id, Json values) async {
    await _call('changeMailbox');
    final i = boxes.indexWhere((b) => b.id == id);
    if (i < 0) throw _missing;
    if (values['enabled'] is bool) {
      return boxes[i] = _with(boxes[i], enabled: values['enabled'] as bool);
    }
    _check(values);
    return boxes[i] = _from(id, values, boxes[i].personal);
  }

  @override
  Future<ManagedMailboxes> setMailboxPeople(
    String id,
    List<String> chosen,
  ) async {
    await _call('setMailboxPeople', permission: 'mailboxes.manage');
    people[id] = chosen;
    return managedMailboxes();
  }

  @override
  Future<void> removeMailbox(String id) async {
    await _call('removeMailbox');
    boxes.removeWhere((b) => b.id == id);
    threadList.removeWhere((t) => t.mailboxId == id);
  }

  @override
  Future<Mailboxes> checkMail({String? mailboxId}) async {
    await _call('checkMail');
    return mailboxes();
  }

  @override
  Future<Paged<MailThread>> threads({
    int page = 1,
    String? mailboxId,
    MailFolder folder = MailFolder.inbox,
    bool unread = false,
    bool mine = false,
    String? query,
  }) async {
    await _call('threads');
    final q = query?.toLowerCase() ?? '';
    final items = [
      for (final t in threadList)
        if (t.folder == folder &&
            (mailboxId == null || t.mailboxId == mailboxId) &&
            (!unread || t.unread > 0) &&
            (!mine || t.assignedTo?.id == _me.id) &&
            '${t.subject} ${t.other.name} ${t.snippet}'.toLowerCase().contains(
              q,
            ))
          t,
    ]..sort((a, b) => b.at.compareTo(a.at));
    return Paged(items: items, total: items.length);
  }

  MailThread _thread(String id) =>
      threadList.firstWhere((t) => t.id == id, orElse: () => throw _missing);

  void _put(
    MailThread t, {
    MailFolder? folder,
    int? unread,
    StaffPerson? Function()? assignedTo,
    StaffPerson? answeredBy,
    DateTime? at,
    String? snippet,
  }) {
    threadList[threadList.indexWhere((x) => x.id == t.id)] = MailThread(
      id: t.id,
      mailboxId: t.mailboxId,
      subject: t.subject,
      other: t.other,
      snippet: snippet ?? t.snippet,
      folder: folder ?? t.folder,
      unread: unread ?? t.unread,
      messages: mail[t.id]!.length,
      attachments: t.attachments,
      at: at ?? t.at,
      assignedTo: assignedTo == null ? t.assignedTo : assignedTo(),
      answeredBy: answeredBy ?? t.answeredBy,
    );
  }

  @override
  Future<MailConversation> thread(String id) async {
    await _call('thread');
    final t = _thread(id);
    return MailConversation(
      thread: t,
      mailbox: _with(boxes.firstWhere((b) => b.id == t.mailboxId)),
      messages: List.of(mail[id]!),
      writing: id == 'c-2' ? const [_sara] : const [],
      draft: draftList.where((d) => d.threadId == id).firstOrNull,
    );
  }

  @override
  Future<List<StaffPerson>> threadPeople(String id) async {
    await _call('threadPeople');
    return const [_me, _sara, _omar];
  }

  @override
  Future<void> markRead(String threadId, {bool seen = true}) async {
    await _call('markRead');
    _put(_thread(threadId), unread: seen ? 0 : 1);
  }

  @override
  Future<void> moveThread(String threadId, MailFolder to) async {
    await _call('moveThread');
    _put(_thread(threadId), folder: to);
  }

  @override
  Future<MailConversation> assign(String threadId, String? userId) async {
    await _call('assign');
    final person = [_me, _sara, _omar].where((p) => p.id == userId).firstOrNull;
    _put(_thread(threadId), assignedTo: () => person);
    return thread(threadId);
  }

  @override
  Future<({String html, int blockedImages})> messageHtml(
    String messageId, {
    bool images = false,
  }) async {
    await _call('messageHtml');
    return (
      html: '<p>Your invoice is attached.</p>',
      blockedImages: images ? 0 : 2,
    );
  }

  @override
  Future<String> attachmentLink(String messageId, String part) async {
    await _call('attachmentLink');
    return 'https://yallapp.example/api/owner/v1/staff/file?t=demo';
  }

  void _addAnswer(String threadId, StaffPerson by, String text) {
    final t = _thread(threadId);
    final box = boxes.firstWhere((b) => b.id == t.mailboxId);
    mail[threadId]!.add(
      MailMessage(
        id: '$threadId-${mail[threadId]!.length}',
        incoming: false,
        from: MailAddress(box.address, box.name),
        to: [t.other],
        cc: const [],
        replyTo: const [],
        subject: 'Re: ${t.subject}',
        text: text,
        rtl: false,
        html: false,
        cut: false,
        attachments: const [],
        at: DateTime.now(),
        sentBy: by,
        state: 'sent',
      ),
    );
    _put(t, answeredBy: by, at: DateTime.now(), snippet: text, unread: 0);
  }

  @override
  Future<({String threadId, String messageId})> send(OutgoingMail m) async {
    await _call('send');
    final other = answersFirst;
    if (other != null && m.threadId != null && !m.force) {
      answersFirst = null;
      _addAnswer(m.threadId!, other, 'Already answered.');
      throw const ApiException(
        code: 'answered_meanwhile',
        message:
            'Someone on the team answered this conversation while you were '
            'writing.',
        statusCode: 409,
      );
    }
    sent.add(m);
    draftList.removeWhere((d) => d.id == m.draftId);
    var id = m.threadId;
    if (id == null) {
      id = 'c-${threadList.length + 1}';
      mail[id] = [];
      threadList.add(
        MailThread(
          id: id,
          mailboxId: m.mailboxId!,
          subject: m.subject,
          other: MailAddress(m.to.first),
          snippet: m.text,
          folder: MailFolder.sent,
          unread: 0,
          messages: 1,
          attachments: m.files.isNotEmpty,
          at: DateTime.now(),
        ),
      );
    }
    _addAnswer(id, _me, m.text);
    return (threadId: id, messageId: mail[id]!.last.id);
  }

  @override
  Future<List<MailDraft>> drafts() async {
    await _call('drafts');
    return List.of(draftList);
  }

  @override
  Future<void> saveDraft(
    String id, {
    String? mailboxId,
    String? threadId,
    List<String> to = const [],
    List<String> cc = const [],
    List<String> bcc = const [],
    String subject = '',
    String text = '',
  }) async {
    await _call('saveDraft');
    draftList
      ..removeWhere((d) => d.id == id)
      ..add(
        MailDraft(
          id: id,
          mailboxId: mailboxId ?? _thread(threadId!).mailboxId,
          threadId: threadId,
          to: [for (final a in to) MailAddress(a)],
          cc: [for (final a in cc) MailAddress(a)],
          bcc: [for (final a in bcc) MailAddress(a)],
          subject: subject,
          text: text,
          updatedAt: DateTime.now(),
        ),
      );
  }

  @override
  Future<void> deleteDraft(String id) async {
    await _call('deleteDraft');
    draftList.removeWhere((d) => d.id == id);
  }

  @override
  Future<List<MailTemplate>> templates() async {
    await _call('templates');
    return List.of(templateList);
  }

  @override
  Future<List<MailTemplate>> saveTemplate(
    String? id,
    String name,
    String text,
  ) async {
    await _call('saveTemplate', permission: 'mail.reply');
    templateList.removeWhere((t) => t.id == id);
    templateList.add(
      MailTemplate(id ?? 't-${templateList.length + 5}', name, text),
    );
    return List.of(templateList);
  }

  @override
  Future<void> deleteTemplate(String id) async {
    await _call('deleteTemplate', permission: 'mail.reply');
    templateList.removeWhere((t) => t.id == id);
  }
}
