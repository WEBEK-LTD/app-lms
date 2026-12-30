import 'json.dart';

/// 310 A real estate office on its agents' phones: the Owner API's
/// `/realty` schemas. Its texts (`when`, `line`, `money`, labels) come ready
/// to show, in the person's language and on the office's clock.

class RealtyClient {
  const RealtyClient({
    required this.id,
    required this.name,
    required this.stage,
    required this.stageLabel,
    required this.sourceLabel,
    required this.when,
    this.phone,
    this.late = false,
    this.line,
    this.money,
    this.agent,
  });

  factory RealtyClient.fromJson(Json json) => RealtyClient(
    id: str(json, 'id'),
    name: str(json, 'name'),
    phone: optStr(json, 'phone'),
    stage: str(json, 'stage'),
    stageLabel: str(json, 'stage_label'),
    sourceLabel: str(json, 'source_label'),
    when: str(json, 'when'),
    late: boolean(json, 'late'),
    line: optStr(json, 'line'),
    money: optStr(json, 'money'),
    agent: optStr(json, 'agent'),
  );

  final String id;
  final String name;
  final String? phone;

  /// new, contacted, viewing, negotiation, won, lost.
  final String stage;
  final String stageLabel;
  final String sourceLabel;

  /// When to talk next, how late they are, or the last word with them.
  final String when;
  final bool late;

  /// The unit they are taking, or what they look for.
  final String? line;
  final String? money;

  /// Who follows them; null for someone who sees only their own.
  final String? agent;
}

class RealtyVisit {
  const RealtyVisit({
    required this.id,
    required this.leadId,
    required this.client,
    required this.what,
    required this.when,
    required this.status,
    required this.statusLabel,
    this.phone,
    this.note,
    this.answers = const [],
  });

  factory RealtyVisit.fromJson(Json json) => RealtyVisit(
    id: str(json, 'id'),
    leadId: str(json, 'lead_id'),
    client: str(json, 'client'),
    phone: optStr(json, 'phone'),
    what: str(json, 'what'),
    when: str(json, 'when'),
    status: str(json, 'status'),
    statusLabel: str(json, 'status_label'),
    note: optStr(json, 'note'),
    answers: _texts(json['answers']),
  );

  final String id;
  final String leadId;
  final String client;
  final String? phone;
  final String what;
  final String when;
  final String status;
  final String statusLabel;
  final String? note;

  /// confirmed, done, missed, cancelled: what it can be answered with now.
  final List<String> answers;
}

class RealtyDay {
  const RealtyDay({
    required this.everyone,
    this.lateCount = 0,
    this.visitCount = 0,
    this.dueCount = 0,
    this.late = const [],
    this.visits = const [],
    this.due = const [],
  });

  factory RealtyDay.fromJson(Json json) {
    final counts = optObject(json, 'counts') ?? const <String, dynamic>{};
    return RealtyDay(
      everyone: boolean(json, 'everyone'),
      lateCount: integer(counts, 'late'),
      visitCount: integer(counts, 'visits'),
      dueCount: integer(counts, 'due'),
      late: listOf(json, 'late', RealtyClient.fromJson),
      visits: listOf(json, 'visits', RealtyVisit.fromJson),
      due: listOf(json, 'due', RealtyClient.fromJson),
    );
  }

  /// Every client of the office, or only the person's own.
  final bool everyone;
  final int lateCount;
  final int visitCount;
  final int dueCount;
  final List<RealtyClient> late;
  final List<RealtyVisit> visits;
  final List<RealtyClient> due;

  bool get isEmpty => late.isEmpty && visits.isEmpty && due.isEmpty;
}

class RealtyUnit {
  const RealtyUnit({
    required this.id,
    required this.title,
    required this.line,
    required this.status,
    this.price,
    this.says,
    this.overBudget = false,
  });

  factory RealtyUnit.fromJson(Json json) => RealtyUnit(
    id: str(json, 'id'),
    title: str(json, 'title'),
    line: str(json, 'line'),
    price: optStr(json, 'price'),
    status: str(json, 'status'),
    says: optStr(json, 'says'),
    overBudget: boolean(json, 'over_budget'),
  );

  final String id;
  final String title;
  final String line;
  final String? price;
  final String status;

  /// The client's own unit: whether it is held for them.
  final String? says;
  final bool overBudget;
}

/// Where a visit can be: a unit, a project, or the office (neither).
class RealtyPlace {
  const RealtyPlace({required this.label, this.unitId, this.projectId});

  factory RealtyPlace.fromJson(Json json) => RealtyPlace(
    label: str(json, 'label'),
    unitId: optInt(json, 'unit_id'),
    projectId: optInt(json, 'project_id'),
  );

  final String label;
  final int? unitId;
  final int? projectId;
}

class RealtyContractLine {
  const RealtyContractLine({
    required this.number,
    required this.unit,
    required this.statusLabel,
    required this.price,
    this.id,
  });

  factory RealtyContractLine.fromJson(Json json) => RealtyContractLine(
    id: optStr(json, 'id'),
    number: str(json, 'number'),
    unit: str(json, 'unit'),
    statusLabel: str(json, 'status_label'),
    price: str(json, 'price'),
  );

  /// Null when someone else of the team wrote it.
  final String? id;
  final String number;
  final String unit;
  final String statusLabel;
  final String price;
}

class RealtyEvent {
  const RealtyEvent({
    required this.kind,
    required this.line,
    required this.when,
    this.text,
    this.next,
    this.by,
  });

  factory RealtyEvent.fromJson(Json json) => RealtyEvent(
    kind: str(json, 'kind'),
    line: str(json, 'line'),
    text: optStr(json, 'text'),
    next: optStr(json, 'next'),
    by: optStr(json, 'by'),
    when: str(json, 'when'),
  );

  /// call, whatsapp, note, viewing, unit, contract, stage…
  final String kind;
  final String line;
  final String? text;
  final String? next;
  final String? by;
  final String when;
}

/// Someone of the team a client can be given to.
class RealtyAgent {
  const RealtyAgent({
    required this.id,
    required this.name,
    this.current = false,
  });

  factory RealtyAgent.fromJson(Json json) => RealtyAgent(
    id: str(json, 'id'),
    name: str(json, 'name'),
    current: boolean(json, 'current'),
  );

  final String id;
  final String name;
  final bool current;
}

class RealtyClientDetail {
  const RealtyClientDetail({
    required this.client,
    this.canWriteContract = false,
    this.email,
    this.lostReason,
    this.wish = const [],
    this.unit,
    this.suits = const [],
    this.visits = const [],
    this.places = const [],
    this.contracts = const [],
    this.history = const [],
    this.agents = const [],
  });

  factory RealtyClientDetail.fromJson(Json json) {
    final unit = optObject(json, 'unit');
    return RealtyClientDetail(
      client: RealtyClient.fromJson(json),
      canWriteContract: boolean(json, 'can_write_contract'),
      email: optStr(json, 'email'),
      lostReason: optStr(json, 'lost_reason'),
      wish: _texts(json['wish']),
      unit: unit == null ? null : RealtyUnit.fromJson(unit),
      suits: listOf(json, 'suits', RealtyUnit.fromJson),
      visits: listOf(json, 'visits', RealtyVisit.fromJson),
      places: listOf(json, 'places', RealtyPlace.fromJson),
      contracts: listOf(json, 'contracts', RealtyContractLine.fromJson),
      history: listOf(json, 'history', RealtyEvent.fromJson),
      agents: listOf(json, 'agents', RealtyAgent.fromJson),
    );
  }

  final RealtyClient client;

  /// Their unit is free for a contract, and has none yet.
  final bool canWriteContract;
  final String? email;
  final String? lostReason;
  final List<String> wish;
  final RealtyUnit? unit;
  final List<RealtyUnit> suits;
  final List<RealtyVisit> visits;
  final List<RealtyPlace> places;
  final List<RealtyContractLine> contracts;
  final List<RealtyEvent> history;

  /// Empty for someone who sees only their own clients.
  final List<RealtyAgent> agents;
}

List<String> _texts(Object? value) => [
  if (value is List)
    for (final v in value)
      if (v is String && v.isNotEmpty) v,
];

/// How many units are free, on hold, reserved and sold.
class RealtyUnitCounts {
  const RealtyUnitCounts({
    this.available = 0,
    this.held = 0,
    this.reserved = 0,
    this.sold = 0,
  });

  factory RealtyUnitCounts.read(Json json, String key) {
    final c = optObject(json, key) ?? const <String, dynamic>{};
    return RealtyUnitCounts(
      available: integer(c, 'available'),
      held: integer(c, 'held'),
      reserved: integer(c, 'reserved'),
      sold: integer(c, 'sold'),
    );
  }

  final int available;
  final int held;
  final int reserved;
  final int sold;

  int get total => available + held + reserved + sold;
}

class RealtyProject {
  const RealtyProject({
    required this.id,
    required this.name,
    required this.statusLabel,
    required this.units,
    this.city,
    this.photoUrl,
  });

  factory RealtyProject.fromJson(Json json) => RealtyProject(
    id: str(json, 'id'),
    name: str(json, 'name'),
    city: optStr(json, 'city'),
    statusLabel: str(json, 'status_label'),
    photoUrl: optStr(json, 'photo_url'),
    units: RealtyUnitCounts.read(json, 'units'),
  );

  final String id;
  final String name;
  final String? city;
  final String statusLabel;
  final String? photoUrl;
  final RealtyUnitCounts units;
}

class RealtyProjects {
  const RealtyProjects({
    required this.items,
    required this.properties,
    this.money = const RealtyForm({}),
  });

  factory RealtyProjects.fromJson(Json json) => RealtyProjects(
    items: listOf(json, 'items', RealtyProject.fromJson),
    properties: RealtyUnitCounts.read(json, 'properties'),
    money: RealtyForm({
      'currency': json['currency'],
      'area_unit': json['area_unit'],
    }),
  );

  final List<RealtyProject> items;

  /// What is sold or rented one by one, outside the projects.
  final RealtyUnitCounts properties;

  /// The office's `currency` and `area_unit`: a new unit's form needs them.
  final RealtyForm money;
}

/// A unit in the office's list, with whose it is when they may see them.
class RealtyListUnit {
  const RealtyListUnit({
    required this.id,
    required this.title,
    required this.line,
    required this.status,
    required this.statusLabel,
    required this.purposeLabel,
    this.price,
    this.photoUrl,
    this.clientId,
    this.clientName,
  });

  factory RealtyListUnit.fromJson(Json json) {
    final client = optObject(json, 'client');
    return RealtyListUnit(
      id: str(json, 'id'),
      title: str(json, 'title'),
      line: str(json, 'line'),
      price: optStr(json, 'price'),
      status: str(json, 'status'),
      statusLabel: str(json, 'status_label'),
      purposeLabel: str(json, 'purpose_label'),
      photoUrl: optStr(json, 'photo_url'),
      clientId: client == null ? null : str(client, 'id'),
      clientName: client == null ? null : str(client, 'name'),
    );
  }

  final String id;
  final String title;
  final String line;
  final String? price;

  /// available, held, reserved, sold.
  final String status;
  final String statusLabel;
  final String purposeLabel;
  final String? photoUrl;
  final String? clientId;
  final String? clientName;
}

/// A payment due on some contract.
class RealtyDuePayment {
  const RealtyDuePayment({
    required this.contractId,
    required this.client,
    required this.unit,
    required this.amount,
    required this.day,
    this.late = false,
  });

  factory RealtyDuePayment.fromJson(Json json) => RealtyDuePayment(
    contractId: str(json, 'contract_id'),
    client: str(json, 'client'),
    unit: str(json, 'unit'),
    amount: str(json, 'amount'),
    day: str(json, 'day'),
    late: boolean(json, 'late'),
  );

  final String contractId;
  final String client;
  final String unit;
  final String amount;
  final String day;
  final bool late;
}

class RealtyContractItem {
  const RealtyContractItem({
    required this.id,
    required this.number,
    required this.client,
    required this.unit,
    required this.price,
    required this.status,
    required this.statusLabel,
    this.agent,
  });

  factory RealtyContractItem.fromJson(Json json) => RealtyContractItem(
    id: str(json, 'id'),
    number: str(json, 'number'),
    client: str(json, 'client'),
    unit: str(json, 'unit'),
    price: str(json, 'price'),
    status: str(json, 'status'),
    statusLabel: str(json, 'status_label'),
    agent: optStr(json, 'agent'),
  );

  final String id;
  final String number;
  final String client;
  final String unit;
  final String price;

  /// draft, sent, signed, cancelled.
  final String status;
  final String statusLabel;
  final String? agent;
}

/// A page of contracts, with the money due on all of them.
class RealtyContracts {
  const RealtyContracts({
    required this.items,
    required this.dueSoon,
    required this.dueDays,
    this.signed = 0,
    this.late,
    this.payments = const [],
    this.hasMore = false,
  });

  factory RealtyContracts.fromJson(Json json) => RealtyContracts(
    items: listOf(json, 'items', RealtyContractItem.fromJson),
    signed: integer(optObject(json, 'counts') ?? const {}, 'signed'),
    dueSoon: str(json, 'due_soon'),
    dueDays: integer(json, 'due_days'),
    late: optStr(json, 'late'),
    payments: listOf(json, 'payments', RealtyDuePayment.fromJson),
    hasMore: integer(json, 'page', 1) < integer(json, 'total_pages', 1),
  );

  final List<RealtyContractItem> items;
  final int signed;
  final String dueSoon;
  final int dueDays;
  final String? late;
  final List<RealtyDuePayment> payments;
  final bool hasMore;
}

class RealtyPayment {
  const RealtyPayment({
    required this.id,
    required this.label,
    required this.day,
    required this.amount,
    this.paid = false,
    this.late = false,
  });

  factory RealtyPayment.fromJson(Json json) => RealtyPayment(
    id: str(json, 'id'),
    label: str(json, 'label'),
    day: str(json, 'day'),
    amount: str(json, 'amount'),
    paid: boolean(json, 'paid'),
    late: boolean(json, 'late'),
  );

  final String id;
  final String label;
  final String day;
  final String amount;
  final bool paid;
  final bool late;
}

class RealtyContract {
  const RealtyContract({
    required this.id,
    required this.number,
    required this.status,
    required this.statusLabel,
    required this.client,
    required this.unit,
    required this.price,
    this.phone,
    this.leadId,
    this.place,
    this.area,
    this.signed,
    this.paid,
    this.left,
    this.late,
    this.paidPercent = 0,
    this.payments = const [],
    this.commission,
    this.commissionLine,
    this.terms,
    this.can = const [],
  });

  factory RealtyContract.fromJson(Json json) {
    final c = optObject(json, 'commission');
    return RealtyContract(
      id: str(json, 'id'),
      number: str(json, 'number'),
      status: str(json, 'status'),
      statusLabel: str(json, 'status_label'),
      client: str(json, 'client'),
      phone: optStr(json, 'phone'),
      leadId: optStr(json, 'lead_id'),
      unit: str(json, 'unit'),
      place: optStr(json, 'place'),
      area: optStr(json, 'area'),
      price: str(json, 'price'),
      signed: optStr(json, 'signed'),
      paid: optStr(json, 'paid'),
      left: optStr(json, 'left'),
      late: optStr(json, 'late'),
      paidPercent: integer(json, 'paid_percent'),
      payments: listOf(json, 'payments', RealtyPayment.fromJson),
      commission: c == null ? null : str(c, 'amount'),
      commissionLine: c == null
          ? null
          : [?optStr(c, 'agent'), str(c, 'says')].join(' · '),
      terms: optStr(json, 'terms'),
      can: strings(json, 'can'),
    );
  }

  final String id;
  final String number;
  final String status;
  final String statusLabel;
  final String client;
  final String? phone;

  /// The client's page, when they may open it.
  final String? leadId;
  final String unit;
  final String? place;
  final String? area;
  final String price;

  /// Who signed it, how and when.
  final String? signed;
  final String? paid;
  final String? left;
  final String? late;
  final int paidPercent;
  final List<RealtyPayment> payments;
  final String? commission;
  final String? commissionLine;
  final String? terms;

  /// edit, send, sign, cancel, pay, commission_paid, commission_unpaid: what
  /// this person can do with it now.
  final List<String> can;
}

class RealtyAgentLine {
  const RealtyAgentLine({
    required this.name,
    required this.clients,
    required this.visits,
    required this.contracts,
    required this.sold,
    required this.commission,
  });

  factory RealtyAgentLine.fromJson(Json json) => RealtyAgentLine(
    name: str(json, 'name'),
    clients: integer(json, 'clients'),
    visits: integer(json, 'visits'),
    contracts: integer(json, 'contracts'),
    sold: str(json, 'sold'),
    commission: str(json, 'commission'),
  );

  final String name;
  final int clients;
  final int visits;
  final int contracts;
  final String sold;
  final String commission;
}

class RealtySourceLine {
  const RealtySourceLine({
    required this.label,
    required this.clients,
    required this.won,
  });

  factory RealtySourceLine.fromJson(Json json) => RealtySourceLine(
    label: str(json, 'label'),
    clients: integer(json, 'clients'),
    won: integer(json, 'won'),
  );

  final String label;
  final int clients;
  final int won;
}

/// A commission still to pay.
class RealtyCommission {
  const RealtyCommission({
    required this.contractId,
    required this.agent,
    required this.about,
    required this.amount,
  });

  factory RealtyCommission.fromJson(Json json) => RealtyCommission(
    contractId: str(json, 'contract_id'),
    agent: str(json, 'agent'),
    about: str(json, 'about'),
    amount: str(json, 'amount'),
  );

  final String contractId;
  final String agent;
  final String about;
  final String amount;
}

class RealtyReport {
  const RealtyReport({
    required this.clients,
    required this.visits,
    required this.contracts,
    required this.sold,
    this.agents = const [],
    this.sources = const [],
    this.commissions = const [],
  });

  factory RealtyReport.fromJson(Json json) => RealtyReport(
    clients: integer(json, 'clients'),
    visits: integer(json, 'visits'),
    contracts: integer(json, 'contracts'),
    sold: str(json, 'sold'),
    agents: listOf(json, 'agents', RealtyAgentLine.fromJson),
    sources: listOf(json, 'sources', RealtySourceLine.fromJson),
    commissions: listOf(json, 'commissions', RealtyCommission.fromJson),
  );

  final int clients;
  final int visits;
  final int contracts;
  final String sold;
  final List<RealtyAgentLine> agents;
  final List<RealtySourceLine> sources;
  final List<RealtyCommission> commissions;
}

/// A photo already sent to the server.
class RealtyPicture {
  const RealtyPicture({required this.id, required this.url});

  factory RealtyPicture.fromJson(Json json) =>
      RealtyPicture(id: str(json, 'id'), url: str(json, 'url'));

  final String id;
  final String url;
}

/// 310.9 What a form of the office starts with: a project, a unit, a client,
/// a contract's terms or a model, each value as people write it. Only what
/// they change is sent back.
class RealtyForm {
  const RealtyForm(this._json);

  final Json _json;

  String text(String key) => optStr(_json, key) ?? '';
  bool on(String key) => boolean(_json, key);
  int count(String key) => integer(_json, key);
  List<String> lines(String key) => strings(_json, key);

  /// A part of it (`plan`, `price`, `wish`), or null without one.
  RealtyForm? part(String key) {
    final value = optObject(_json, key);
    return value == null ? null : RealtyForm(value);
  }

  List<RealtyForm> parts(String key) => listOf(_json, key, RealtyForm.new);

  List<RealtyPicture> get photos =>
      listOf(_json, 'photos', RealtyPicture.fromJson);

  /// Each home on a floor: its model's place, or null.
  List<int?> get slots => [
    for (final v in _json['slots'] as List? ?? const []) v as int?,
  ];
}
