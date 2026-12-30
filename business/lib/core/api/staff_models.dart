import 'json.dart';
import 'models.dart';

/// 301 What Yallapp's own team sees in Yallapp Business (`/staff` in
/// docs/api/owner.yaml).

/// After `POST /auth/sign-in`: the owner's session, the team's, or both.
class SignInResult {
  const SignInResult({this.owner, this.team});

  factory SignInResult.fromJson(Json json) {
    final team = optObject(json, 'staff');
    return SignInResult(
      owner: optStr(json, 'access_token') == null
          ? null
          : Session.fromJson(json),
      team: team == null ? null : Session.fromJson(team),
    );
  }

  final Session? owner;
  final Session? team;
}

class StaffMe {
  const StaffMe({
    required this.id,
    required this.name,
    required this.email,
    required this.role,
    required this.permissions,
    required this.website,
    this.language,
  });

  factory StaffMe.fromJson(Json json) {
    final user = asJson(json['user']);
    return StaffMe(
      id: str(user, 'id'),
      name: str(user, 'name'),
      email: str(user, 'email'),
      language: optStr(user, 'language'),
      role: str(json, 'role'),
      permissions: strings(json, 'permissions').toSet(),
      website: str(json, 'website'),
    );
  }

  final String id;
  final String name;
  final String email;
  final String? language;

  /// owner, admin, support or viewer.
  final String role;
  final Set<String> permissions;

  /// The admin on the website.
  final String website;

  bool can(String permission) => permissions.contains(permission);
}

class StaffPerson {
  const StaffPerson(this.id, this.name);

  factory StaffPerson.fromJson(Json json) =>
      StaffPerson(str(json, 'id'), str(json, 'name'));

  static StaffPerson? opt(Json json, String key) {
    final value = optObject(json, key);
    return value == null ? null : StaffPerson.fromJson(value);
  }

  final String id;
  final String name;
}

/// An amount in one currency; several are never added together.
class StaffAmount {
  const StaffAmount(this.cents, this.currency);

  factory StaffAmount.fromJson(Json json) =>
      StaffAmount(integer(json, 'amount_cents'), str(json, 'currency'));

  final int cents;
  final String currency;
}

class StaffHome {
  const StaffHome({
    required this.clientsToday,
    required this.clientsWeek,
    required this.paymentsToday,
    required this.paidToday,
    required this.paymentsMonth,
    required this.paidMonth,
    required this.buildsReady,
    required this.buildsFailed,
    required this.buildsRunning,
    required this.trendCurrency,
    required this.trend,
    required this.clients,
    required this.waiting,
    required this.alerts,
    required this.feed,
  });

  factory StaffHome.fromJson(Json json) {
    final today = asJson(json['today']);
    final week = asJson(json['week']);
    final paid = asJson(today['payments']);
    final month = asJson(asJson(json['month'])['payments']);
    final trend = optObject(json, 'trend');
    Map<String, int> counts(String key) => {
      for (final e in asJson(json[key]).entries)
        e.key: (e.value as num).toInt(),
    };
    return StaffHome(
      clientsToday: integer(today, 'clients'),
      clientsWeek: integer(week, 'clients'),
      paymentsToday: integer(paid, 'count'),
      paidToday: listOf(paid, 'amounts', StaffAmount.fromJson),
      paymentsMonth: integer(month, 'count'),
      paidMonth: listOf(month, 'amounts', StaffAmount.fromJson),
      buildsReady: integer(week, 'builds_ready'),
      buildsFailed: integer(week, 'builds_failed'),
      buildsRunning: integer(week, 'builds_running'),
      trendCurrency: trend == null ? null : str(trend, 'currency'),
      trend: trend == null
          ? const []
          : listOf(
              trend,
              'months',
              (m) =>
                  (month: str(m, 'month'), cents: integer(m, 'amount_cents')),
            ),
      clients: counts('clients'),
      waiting: counts('waiting'),
      alerts: listOf(json, 'alerts', StaffAlert.fromJson),
      feed: listOf(json, 'feed', StaffNews.fromJson),
    );
  }

  final int clientsToday;
  final int clientsWeek;
  final int paymentsToday;
  final List<StaffAmount> paidToday;
  final int paymentsMonth;
  final List<StaffAmount> paidMonth;
  final int buildsReady;
  final int buildsFailed;
  final int buildsRunning;
  final String? trendCurrency;
  final List<({String month, int cents})> trend;
  final Map<String, int> clients;
  final Map<String, int> waiting;
  final List<StaffAlert> alerts;
  final List<StaffNews> feed;
}

class StaffNews {
  const StaffNews({
    required this.kind,
    required this.id,
    required this.at,
    required this.title,
    this.detail,
    this.amount,
  });

  factory StaffNews.fromJson(Json json) => StaffNews(
    kind: str(json, 'kind'),
    id: str(json, 'id'),
    at: date(json, 'at'),
    title: str(json, 'title'),
    detail: optStr(json, 'detail'),
    amount: optInt(json, 'amount_cents') == null
        ? null
        : StaffAmount.fromJson(json),
  );

  /// client, payment, build_ready or build_failed.
  final String kind;
  final String id;
  final DateTime at;
  final String title;
  final String? detail;
  final StaffAmount? amount;
}

class StaffClient {
  const StaffClient({
    required this.id,
    required this.name,
    required this.email,
    required this.whatsapp,
    required this.group,
    required this.lifetime,
    required this.used,
    required this.signal,
    required this.apps,
    required this.createdAt,
    this.country,
    this.endsAt,
    this.daysLeft,
    this.lastSeenAt,
  });

  factory StaffClient.fromJson(Json json) => StaffClient(
    id: str(json, 'id'),
    name: str(json, 'name'),
    email: str(json, 'email'),
    whatsapp: str(json, 'whatsapp'),
    country: optStr(json, 'country'),
    group: str(json, 'group'),
    endsAt: optDate(json, 'ends_at'),
    lifetime: boolean(json, 'lifetime'),
    daysLeft: optInt(json, 'days_left'),
    used: number(json, 'used'),
    signal: str(json, 'signal'),
    apps: integer(json, 'apps'),
    createdAt: date(json, 'created_at'),
    lastSeenAt: optDate(json, 'last_seen_at'),
  );

  final String id;
  final String name;
  final String email;
  final String whatsapp;
  final String? country;

  /// What the team does next: waiting, renew, expired, suspended or live.
  final String group;
  final DateTime? endsAt;
  final bool lifetime;
  final int? daysLeft;

  /// How much of the paid time is used, 0 to 1.
  final double used;
  final String signal;
  final int apps;
  final DateTime createdAt;
  final DateTime? lastSeenAt;
}

class StaffClientApp {
  const StaffClientApp({
    required this.id,
    required this.name,
    required this.state,
    required this.lifetime,
    this.plan,
    this.endsAt,
    this.iconUrl,
    this.buildVersion,
    this.buildStatus,
  });

  factory StaffClientApp.fromJson(Json json) {
    final build = optObject(json, 'build');
    return StaffClientApp(
      id: str(json, 'id'),
      name: str(json, 'name'),
      state: str(json, 'state'),
      plan: optStr(json, 'plan'),
      endsAt: optDate(json, 'ends_at'),
      lifetime: boolean(json, 'lifetime'),
      iconUrl: optStr(json, 'icon_url'),
      buildVersion: build == null ? null : str(build, 'version'),
      buildStatus: build == null ? null : str(build, 'status'),
    );
  }

  final String id;
  final String name;
  final String state;
  final String? plan;
  final DateTime? endsAt;
  final bool lifetime;
  final String? iconUrl;
  final String? buildVersion;
  final String? buildStatus;
}

class StaffTimelineItem {
  const StaffTimelineItem({
    required this.title,
    required this.tone,
    required this.at,
    this.detail,
    this.app,
  });

  factory StaffTimelineItem.fromJson(Json json) => StaffTimelineItem(
    title: str(json, 'title'),
    detail: optStr(json, 'detail'),
    app: optStr(json, 'app'),
    tone: str(json, 'tone'),
    at: date(json, 'at'),
  );

  final String title;
  final String? detail;
  final String? app;
  final String tone;
  final DateTime at;
}

class StaffClientDetail {
  const StaffClientDetail({
    required this.client,
    required this.apps,
    required this.payments,
    required this.timeline,
    required this.website,
    this.site,
    this.teamNote,
  });

  factory StaffClientDetail.fromJson(Json json) => StaffClientDetail(
    client: StaffClient.fromJson(json),
    site: optStr(json, 'site'),
    teamNote: optStr(json, 'team_note'),
    apps: listOf(json, 'apps_list', StaffClientApp.fromJson),
    payments: listOf(json, 'payments', StaffPayment.fromJson),
    timeline: listOf(json, 'timeline', StaffTimelineItem.fromJson),
    website: str(json, 'website'),
  );

  final StaffClient client;
  final String? site;
  final String? teamNote;
  final List<StaffClientApp> apps;
  final List<StaffPayment> payments;
  final List<StaffTimelineItem> timeline;
  final String website;
}

class StaffPayment {
  const StaffPayment({
    required this.id,
    required this.number,
    required this.clientId,
    required this.client,
    required this.what,
    required this.status,
    required this.amount,
    required this.provider,
    required this.renewal,
    required this.createdAt,
    this.app,
    this.paidAt,
  });

  factory StaffPayment.fromJson(Json json) => StaffPayment(
    id: str(json, 'id'),
    number: str(json, 'number'),
    clientId: str(json, 'client_id'),
    client: str(json, 'client'),
    app: optStr(json, 'app'),
    what: str(json, 'what'),
    status: str(json, 'status'),
    amount: StaffAmount.fromJson(json),
    provider: str(json, 'provider'),
    renewal: boolean(json, 'renewal'),
    createdAt: date(json, 'created_at'),
    paidAt: optDate(json, 'paid_at'),
  );

  final String id;
  final String number;
  final String clientId;
  final String client;
  final String? app;
  final String what;
  final String status;
  final StaffAmount amount;
  final String provider;
  final bool renewal;
  final DateTime createdAt;
  final DateTime? paidAt;
}

class StaffBuild {
  const StaffBuild({
    required this.id,
    required this.number,
    required this.version,
    required this.clientId,
    required this.client,
    required this.app,
    required this.status,
    required this.stopped,
    required this.createdAt,
    this.reason,
    this.finishedAt,
  });

  factory StaffBuild.fromJson(Json json) => StaffBuild(
    id: str(json, 'id'),
    number: integer(json, 'number'),
    version: str(json, 'version'),
    clientId: str(json, 'client_id'),
    client: str(json, 'client'),
    app: str(json, 'app'),
    status: str(json, 'status'),
    stopped: boolean(json, 'stopped'),
    reason: optStr(json, 'reason'),
    createdAt: date(json, 'created_at'),
    finishedAt: optDate(json, 'finished_at'),
  );

  final String id;
  final int number;
  final String version;
  final String clientId;
  final String client;
  final String app;
  final String status;

  /// It reported nothing for hours: it can be closed.
  final bool stopped;
  final String? reason;
  final DateTime createdAt;
  final DateTime? finishedAt;
}

class StaffStore {
  const StaffStore({
    required this.store,
    required this.status,
    this.note,
    this.url,
    this.updatedAt,
  });

  factory StaffStore.fromJson(Json json) => StaffStore(
    store: str(json, 'store'),
    status: str(json, 'status'),
    note: optStr(json, 'note'),
    url: optStr(json, 'url'),
    updatedAt: optDate(json, 'updated_at'),
  );

  final String store;
  final String status;
  final String? note;
  final String? url;
  final DateTime? updatedAt;
}

class StaffPublishing {
  const StaffPublishing({
    required this.appId,
    required this.app,
    required this.clientId,
    required this.client,
    required this.stores,
    required this.events,
    this.requestedAt,
    this.readyAt,
    this.teamNotes,
    this.website,
  });

  factory StaffPublishing.fromJson(Json json) => StaffPublishing(
    appId: str(json, 'app_id'),
    app: str(json, 'app'),
    clientId: str(json, 'client_id'),
    client: str(json, 'client'),
    stores: listOf(json, 'stores', StaffStore.fromJson),
    requestedAt: optDate(json, 'requested_at'),
    readyAt: optDate(json, 'ready_at'),
    teamNotes: optStr(json, 'team_notes'),
    website: optStr(json, 'website'),
    events: listOf(
      json,
      'events',
      (e) => (
        store: str(e, 'store'),
        status: str(e, 'status'),
        note: optStr(e, 'note'),
        by: str(e, 'by'),
        at: date(e, 'at'),
      ),
    ),
  );

  final String appId;
  final String app;
  final String clientId;
  final String client;
  final List<StaffStore> stores;
  final DateTime? requestedAt;
  final DateTime? readyAt;
  final String? teamNotes;
  final String? website;
  final List<
    ({String store, String status, String? note, String by, DateTime at})
  >
  events;
}

class StaffAlert {
  const StaffAlert({
    required this.id,
    required this.title,
    required this.detail,
    required this.count,
    required this.createdAt,
    this.resolvedAt,
  });

  factory StaffAlert.fromJson(Json json) => StaffAlert(
    id: str(json, 'id'),
    title: str(json, 'title'),
    detail: str(json, 'detail'),
    count: integer(json, 'count', 1),
    createdAt: date(json, 'created_at'),
    resolvedAt: optDate(json, 'resolved_at'),
  );

  final String id;
  final String title;
  final String detail;
  final int count;
  final DateTime createdAt;
  final DateTime? resolvedAt;
}

class StaffCall {
  const StaffCall({
    required this.id,
    required this.clientId,
    required this.client,
    required this.manager,
    required this.requester,
    required this.date,
    required this.time,
    required this.status,
    this.timeZone,
    this.note,
  });

  factory StaffCall.fromJson(Json json) => StaffCall(
    id: integer(json, 'id'),
    clientId: str(json, 'client_id'),
    client: str(json, 'client'),
    manager: str(json, 'manager'),
    requester: str(json, 'requester'),
    date: str(json, 'date'),
    time: str(json, 'time'),
    timeZone: optStr(json, 'time_zone'),
    note: optStr(json, 'note'),
    status: str(json, 'status'),
  );

  final int id;
  final String clientId;
  final String client;
  final String manager;
  final String requester;
  final String date;
  final String time;
  final String? timeZone;
  final String? note;
  final String status;
}

class StaffReview {
  const StaffReview({
    required this.id,
    required this.name,
    required this.rating,
    required this.text,
    required this.hidden,
    required this.reviewedOn,
    this.role,
  });

  factory StaffReview.fromJson(Json json) => StaffReview(
    id: str(json, 'id'),
    name: str(json, 'name'),
    role: optStr(json, 'role'),
    rating: number(json, 'rating').round(),
    text: str(json, 'text'),
    hidden: boolean(json, 'hidden'),
    reviewedOn: str(json, 'reviewed_on'),
  );

  final String id;
  final String name;
  final String? role;
  final int rating;
  final String text;
  final bool hidden;
  final String reviewedOn;
}

class StaffPushSettings {
  const StaffPushSettings({
    required this.kinds,
    required this.muted,
    this.quietFrom,
    this.quietTo,
  });

  factory StaffPushSettings.fromJson(Json json) {
    final quiet = optObject(json, 'quiet');
    return StaffPushSettings(
      kinds: {
        for (final e in asJson(json['kinds']).entries) e.key: e.value == true,
      },
      muted: strings(json, 'muted_mailboxes').toSet(),
      quietFrom: quiet == null ? null : str(quiet, 'from'),
      quietTo: quiet == null ? null : str(quiet, 'to'),
    );
  }

  final Map<String, bool> kinds;

  /// Mailboxes whose new email doesn't push to this phone.
  final Set<String> muted;
  final String? quietFrom;
  final String? quietTo;
}

// Mail

class MailAddress {
  const MailAddress(this.address, [this.name = '']);

  factory MailAddress.fromJson(Json json) =>
      MailAddress(str(json, 'address'), str(json, 'name'));

  final String address;
  final String name;

  String get label => name.isEmpty ? address : name;
}

class MailboxProblem {
  const MailboxProblem({
    required this.kind,
    required this.text,
    required this.stopped,
  });

  factory MailboxProblem.fromJson(Json json) => MailboxProblem(
    kind: str(json, 'kind'),
    text: str(json, 'text'),
    stopped: boolean(json, 'stopped'),
  );

  final String kind;
  final String text;

  /// The tries stopped: it waits for its password.
  final bool stopped;
}

class Mailbox {
  const Mailbox({
    required this.id,
    required this.name,
    required this.address,
    required this.colour,
    required this.personal,
    required this.enabled,
    required this.canReply,
    required this.canManage,
    this.unread = 0,
    this.problem,
    this.lastOkAt,
    this.signature,
    this.canArchive = true,
    this.canTrash = true,
    this.people = const [],
    this.imapHost = '',
    this.imapPort = 993,
    this.smtpHost = '',
    this.smtpPort = 465,
    this.username = '',
  });

  factory Mailbox.fromJson(Json json) {
    final error = optObject(json, 'error');
    final folders = optObject(json, 'folders') ?? const {};
    return Mailbox(
      id: str(json, 'id'),
      name: str(json, 'name'),
      address: str(json, 'address'),
      colour: _colour(str(json, 'colour')),
      personal: boolean(json, 'personal'),
      enabled: boolean(json, 'enabled', true),
      unread: integer(json, 'unread'),
      problem: error == null ? null : MailboxProblem.fromJson(error),
      lastOkAt: optDate(json, 'last_ok_at'),
      signature: optStr(json, 'signature'),
      canReply: boolean(json, 'can_reply'),
      canManage: boolean(json, 'can_manage'),
      canArchive: boolean(folders, 'archive'),
      canTrash: boolean(folders, 'trash'),
      people: strings(json, 'people'),
      imapHost: str(json, 'imap_host'),
      imapPort: integer(json, 'imap_port', 993),
      smtpHost: str(json, 'smtp_host'),
      smtpPort: integer(json, 'smtp_port', 465),
      username: str(json, 'username'),
    );
  }

  static int _colour(String hex) =>
      0xFF000000 | (int.tryParse(hex.replaceFirst('#', ''), radix: 16) ?? 0);

  final String id;
  final String name;
  final String address;

  /// ARGB.
  final int colour;

  /// Their own: seen by them alone.
  final bool personal;
  final bool enabled;
  final int unread;
  final MailboxProblem? problem;
  final DateTime? lastOkAt;
  final String? signature;
  final bool canReply;
  final bool canManage;
  final bool canArchive;
  final bool canTrash;

  /// Who uses it besides the team's owners (only where it's managed).
  final List<String> people;

  /// The servers, only where its settings are open.
  final String imapHost;
  final int imapPort;
  final String smtpHost;
  final int smtpPort;
  final String username;
}

class MailboxPreset {
  const MailboxPreset({
    required this.id,
    required this.name,
    required this.imapHost,
    required this.imapPort,
    required this.smtpHost,
    required this.smtpPort,
  });

  factory MailboxPreset.fromJson(Json json) => MailboxPreset(
    id: str(json, 'id'),
    name: str(json, 'name'),
    imapHost: str(json, 'imap_host'),
    imapPort: integer(json, 'imap_port', 993),
    smtpHost: str(json, 'smtp_host'),
    smtpPort: integer(json, 'smtp_port', 465),
  );

  final String id;
  final String name;
  final String imapHost;
  final int imapPort;
  final String smtpHost;
  final int smtpPort;
}

class Mailboxes {
  const Mailboxes({
    required this.items,
    required this.canAddTeam,
    required this.canAddPersonal,
    required this.keepDays,
    required this.presets,
    required this.colours,
  });

  factory Mailboxes.fromJson(Json json) => Mailboxes(
    items: listOf(json, 'items', Mailbox.fromJson),
    canAddTeam: boolean(json, 'can_add_team'),
    canAddPersonal: boolean(json, 'can_add_personal'),
    keepDays: integer(json, 'keep_days', 90),
    presets: listOf(json, 'presets', MailboxPreset.fromJson),
    colours: strings(json, 'colours'),
  );

  final List<Mailbox> items;
  final bool canAddTeam;
  final bool canAddPersonal;
  final int keepDays;
  final List<MailboxPreset> presets;

  /// `#RRGGBB`.
  final List<String> colours;

  int get unread => items.fold(0, (n, m) => n + m.unread);
}

class TeamPerson {
  const TeamPerson({
    required this.id,
    required this.name,
    required this.email,
    required this.role,
  });

  factory TeamPerson.fromJson(Json json) => TeamPerson(
    id: str(json, 'id'),
    name: str(json, 'name'),
    email: str(json, 'email'),
    role: str(json, 'role'),
  );

  final String id;
  final String name;
  final String email;
  final String role;
}

class ManagedMailboxes {
  const ManagedMailboxes({
    required this.items,
    required this.personal,
    required this.team,
  });

  factory ManagedMailboxes.fromJson(Json json) => ManagedMailboxes(
    items: listOf(json, 'items', Mailbox.fromJson),
    personal: listOf(
      json,
      'personal',
      (p) => (
        id: str(p, 'id'),
        address: str(p, 'address'),
        person: optStr(p, 'person'),
      ),
    ),
    team: listOf(json, 'team', TeamPerson.fromJson),
  );

  final List<Mailbox> items;

  /// Other people's own: that they're connected, never what's in them.
  final List<({String id, String address, String? person})> personal;
  final List<TeamPerson> team;
}

/// What signing in to a mailbox's servers said; a null text is a success.
class MailboxTest {
  const MailboxTest({
    required this.imapOk,
    required this.smtpOk,
    this.imapText,
    this.smtpText,
  });

  factory MailboxTest.fromJson(Json json) {
    final imap = asJson(json['imap']);
    final smtp = asJson(json['smtp']);
    return MailboxTest(
      imapOk: boolean(imap, 'ok'),
      imapText: optStr(imap, 'text'),
      smtpOk: boolean(smtp, 'ok'),
      smtpText: optStr(smtp, 'text'),
    );
  }

  final bool imapOk;
  final String? imapText;
  final bool smtpOk;
  final String? smtpText;

  bool get ok => imapOk && smtpOk;
}

enum MailFolder { inbox, archive, sent, trash }

class MailThread {
  const MailThread({
    required this.id,
    required this.mailboxId,
    required this.subject,
    required this.other,
    required this.snippet,
    required this.folder,
    required this.unread,
    required this.messages,
    required this.attachments,
    required this.at,
    this.assignedTo,
    this.answeredBy,
  });

  factory MailThread.fromJson(Json json) => MailThread(
    id: str(json, 'id'),
    mailboxId: str(json, 'mailbox_id'),
    subject: str(json, 'subject'),
    other: MailAddress.fromJson(asJson(json['with'])),
    snippet: str(json, 'snippet'),
    folder: MailFolder.values.firstWhere(
      (f) => f.name == str(json, 'folder'),
      orElse: () => MailFolder.inbox,
    ),
    unread: integer(json, 'unread'),
    messages: integer(json, 'messages', 1),
    attachments: boolean(json, 'attachments'),
    at: date(json, 'at'),
    assignedTo: StaffPerson.opt(json, 'assigned_to'),
    answeredBy: StaffPerson.opt(json, 'answered_by'),
  );

  final String id;
  final String mailboxId;
  final String subject;
  final MailAddress other;
  final String snippet;
  final MailFolder folder;
  final int unread;
  final int messages;
  final bool attachments;
  final DateTime at;
  final StaffPerson? assignedTo;
  final StaffPerson? answeredBy;
}

class MailAttachment {
  const MailAttachment({
    required this.part,
    required this.name,
    required this.type,
    required this.size,
    required this.available,
  });

  factory MailAttachment.fromJson(Json json) => MailAttachment(
    part: str(json, 'part'),
    name: str(json, 'name'),
    type: str(json, 'type'),
    size: integer(json, 'size'),
    available: boolean(json, 'available'),
  );

  final String part;
  final String name;
  final String type;
  final int size;

  /// It can be opened here (it's on the mail server).
  final bool available;
}

class MailMessage {
  const MailMessage({
    required this.id,
    required this.incoming,
    required this.from,
    required this.to,
    required this.cc,
    this.bcc = const [],
    required this.replyTo,
    required this.subject,
    required this.text,
    required this.rtl,
    required this.html,
    required this.cut,
    required this.attachments,
    required this.at,
    this.sentBy,
    this.state,
  });

  factory MailMessage.fromJson(Json json) => MailMessage(
    id: str(json, 'id'),
    incoming: str(json, 'direction') == 'in',
    from: MailAddress.fromJson(asJson(json['from'])),
    to: listOf(json, 'to', MailAddress.fromJson),
    cc: listOf(json, 'cc', MailAddress.fromJson),
    bcc: listOf(json, 'bcc', MailAddress.fromJson),
    replyTo: listOf(json, 'reply_to', MailAddress.fromJson),
    subject: str(json, 'subject'),
    text: str(json, 'text'),
    rtl: boolean(json, 'rtl'),
    html: boolean(json, 'html'),
    cut: boolean(json, 'cut'),
    attachments: listOf(json, 'attachments', MailAttachment.fromJson),
    at: date(json, 'at'),
    sentBy: StaffPerson.opt(json, 'sent_by'),
    state: optStr(json, 'state'),
  );

  final String id;
  final bool incoming;
  final MailAddress from;
  final List<MailAddress> to;
  final List<MailAddress> cc;

  /// The hidden copies of one we sent: never in an answer.
  final List<MailAddress> bcc;
  final List<MailAddress> replyTo;
  final String subject;
  final String text;
  final bool rtl;

  /// It has a designed version too.
  final bool html;
  final bool cut;
  final List<MailAttachment> attachments;
  final DateTime at;
  final StaffPerson? sentBy;

  /// sending, sent or failed, for one sent from here.
  final String? state;
}

class MailDraft {
  const MailDraft({
    required this.id,
    required this.mailboxId,
    required this.to,
    required this.cc,
    this.bcc = const [],
    required this.subject,
    required this.text,
    required this.updatedAt,
    this.threadId,
  });

  factory MailDraft.fromJson(Json json) => MailDraft(
    id: str(json, 'id'),
    mailboxId: str(json, 'mailbox_id'),
    threadId: optStr(json, 'thread_id'),
    to: listOf(json, 'to', MailAddress.fromJson),
    cc: listOf(json, 'cc', MailAddress.fromJson),
    bcc: listOf(json, 'bcc', MailAddress.fromJson),
    subject: str(json, 'subject'),
    text: str(json, 'text'),
    updatedAt: date(json, 'updated_at'),
  );

  final String id;
  final String mailboxId;
  final String? threadId;
  final List<MailAddress> to;
  final List<MailAddress> cc;
  final List<MailAddress> bcc;
  final String subject;
  final String text;
  final DateTime updatedAt;
}

class MailConversation {
  const MailConversation({
    required this.thread,
    required this.mailbox,
    required this.messages,
    required this.writing,
    this.draft,
  });

  factory MailConversation.fromJson(Json json) {
    final draft = optObject(json, 'draft');
    return MailConversation(
      thread: MailThread.fromJson(json),
      mailbox: Mailbox.fromJson(asJson(json['mailbox'])),
      messages: listOf(json, 'items', MailMessage.fromJson),
      writing: listOf(json, 'writing', StaffPerson.fromJson),
      draft: draft == null ? null : MailDraft.fromJson(draft),
    );
  }

  final MailThread thread;
  final Mailbox mailbox;
  final List<MailMessage> messages;

  /// Who else is writing an answer now.
  final List<StaffPerson> writing;
  final MailDraft? draft;
}

class MailTemplate {
  const MailTemplate(this.id, this.name, this.text);

  factory MailTemplate.fromJson(Json json) =>
      MailTemplate(str(json, 'id'), str(json, 'name'), str(json, 'text'));

  final String id;
  final String name;
  final String text;
}

/// A file attached to an email being written.
class OutgoingFile {
  const OutgoingFile(this.name, this.type, this.bytes);

  final String name;
  final String type;
  final List<int> bytes;
}

class OutgoingMail {
  const OutgoingMail({
    required this.sendKey,
    required this.to,
    this.mailboxId,
    this.threadId,
    this.replyTo,
    this.seenIds = const [],
    this.force = false,
    this.forwardOf,
    this.forwardAttachments = true,
    this.draftId,
    this.cc = const [],
    this.bcc = const [],
    this.subject = '',
    this.text = '',
    this.files = const [],
  });

  /// One press of Send: sent again after a lost answer, it goes once.
  final String sendKey;
  final String? mailboxId;
  final String? threadId;
  final String? replyTo;

  /// The emails of the conversation that were on the screen.
  final List<String> seenIds;

  /// Send although someone else answered meanwhile.
  final bool force;
  final String? forwardOf;
  final bool forwardAttachments;
  final String? draftId;
  final List<String> to;
  final List<String> cc;
  final List<String> bcc;
  final String subject;
  final String text;
  final List<OutgoingFile> files;
}

/// 315 A client's contract as the team follows it: late (the app opens only
/// to it), shown (in their week), not_shown, no_contract (made when they open
/// the app) or signed.
class StaffContract {
  const StaffContract({
    required this.state,
    required this.name,
    required this.email,
    this.clientId,
    this.contractId,
    this.number,
    this.dueAt,
    this.signedAt,
  });

  factory StaffContract.fromJson(Json json) => StaffContract(
    state: str(json, 'state'),
    name: str(json, 'name'),
    email: str(json, 'email'),
    clientId: optStr(json, 'client_id'),
    contractId: optStr(json, 'contract_id'),
    number: optStr(json, 'number'),
    dueAt: optDate(json, 'due_at'),
    signedAt: optDate(json, 'signed_at'),
  );

  static const states = ['late', 'shown', 'not_shown', 'no_contract', 'signed'];

  final String state;
  final String name;
  final String email;
  final String? clientId;
  final String? contractId;
  final String? number;
  final DateTime? dueAt;
  final DateTime? signedAt;
}
