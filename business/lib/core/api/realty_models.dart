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
  });

  factory RealtyContractLine.fromJson(Json json) => RealtyContractLine(
    number: str(json, 'number'),
    unit: str(json, 'unit'),
    statusLabel: str(json, 'status_label'),
    price: str(json, 'price'),
  );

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
