import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/api_exception.dart';
import 'package:yallapp_business/core/api/content_models.dart';
import 'package:yallapp_business/core/api/fake_owner_api.dart';
import 'package:yallapp_business/core/api/models.dart';
import 'package:yallapp_business/core/routing/paths.dart';
import 'package:yallapp_business/core/theme/icons.dart';
import 'package:yallapp_business/core/widgets/l10n.dart';

import '../support/nav.dart';
import '../support/test_app.dart';

/// The fake server with what it describes of an entry, and what was sent.
class _Api extends FakeOwnerApi {
  _Api({bool content = true}) {
    if (content) turnContentOn();
  }

  /// 'kind/id': the entry; another is a 404, as from an older server.
  final items = <String, ContentItem>{};
  final kinds = <String>[];

  /// What comes back instead of an entry.
  Object? failing;
  final read = <String>[];
  final acted = <String>[];
  final sent = <String, Object?>{};
  final orderOf = <int, Json>{};
  ComplaintDetail? complaintIs;
  List<LeaveRequest>? leaveIs;

  @override
  Future<List<ContentKind>> contentKinds(String appId) async => [
    for (final k in kinds) ContentKind(id: k, label: k, icon: 'list'),
  ];

  @override
  Future<ContentItem> contentItem(
    String appId,
    String kind,
    String id, {
    String? parent,
  }) async {
    read.add('$kind/$id');
    if (failing != null) throw failing!;
    return items['$kind/$id'] ??
        (throw const ApiException(
          code: ApiException.notFound,
          statusCode: 404,
        ));
  }

  @override
  Future<ContentActed> actOnContent(
    String appId,
    String kind,
    String id,
    String action, {
    String? parent,
    Map<String, String> values = const {},
  }) async {
    acted.add('$kind/$id/$action');
    return const ContentActed(message: 'Done');
  }

  @override
  Future<Order> order(String appId, int orderId) async =>
      switch (orderOf[orderId]) {
        final Json j => Order.fromJson(j),
        null => await super.order(appId, orderId),
      };

  @override
  Future<Order> shipOrder(
    String appId,
    int orderId,
    ShipmentInput shipment,
  ) async {
    sent['ship'] = shipment.waybill;
    return Order.fromJson(orderOf[orderId]!);
  }

  @override
  Future<ShipmentDetail> moveShipment(
    String appId,
    String id,
    String status, {
    String? note,
  }) {
    sent['shipment'] = (status, note);
    return super.moveShipment(appId, id, status, note: note);
  }

  @override
  Future<RideDetail> cancelRide(String appId, String id, {String? note}) {
    sent['ride'] = note;
    return super.cancelRide(appId, id, note: note);
  }

  @override
  Future<ComplaintDetail> complaint(String appId, String id) async =>
      complaintIs ?? await super.complaint(appId, id);

  @override
  Future<ComplaintDetail> decideComplaint(
    String appId,
    String id, {
    required String decision,
    int? amountCents,
    String? note,
    String? to,
    String funder = 'owner',
    bool shareWithVendor = false,
  }) async {
    sent['decision'] = (decision, funder, shareWithVendor);
    return complaint(appId, id);
  }

  @override
  Future<Paged<LeaveRequest>> leaveRequests(
    String appId, {
    String status = 'pending',
    int page = 1,
  }) async => leaveIs == null
      ? await super.leaveRequests(appId, status: status, page: page)
      : Paged(items: leaveIs!, page: 1, total: leaveIs!.length, totalPages: 1);
}

typedef Json = Map<String, dynamic>;

Json _money(int cents, String shown) => {
  'amount_cents': cents,
  'currency': 'EGP',
  'formatted': shown,
};

/// A paid order that waited for money from outside, shipped with a waybill.
Json _order() => {
  'id': 71,
  'number': '71',
  'reference': 'YA-71',
  'status': 'processing',
  'status_label': 'Processing',
  'source': 'app',
  'created_at': '2026-07-20T09:00:00Z',
  'paid_at': '2026-07-20T10:00:00Z',
  'total': _money(90000, 'E£900.00'),
  'amounts': {
    'subtotal': _money(110000, 'E£1,100.00'),
    'offers': [
      {'label': 'Buy 2 get 1', 'amount': _money(20000, 'E£200.00')},
    ],
    'total': _money(90000, 'E£900.00'),
  },
  'pay_outside': {'id': 3, 'name': 'Bank transfer'},
  'customer': {'name': 'Mona Adel', 'source': 'checkout'},
  'lines': <Json>[],
  'next_statuses': <String>[],
  'shippable': true,
  'shipment': {
    'carrier': 'Aras Kargo',
    'tracking_number': '3815602243',
    'waybill': 'WB-99',
    'shipped_at': '2026-07-21T10:00:00Z',
  },
};

void main() {
  Finder key(String name) => find.byKey(ValueKey(name));
  Future<TestApp> open(
    WidgetTester t,
    _Api api,
    String appId,
    String location, {
    double height = 5200,
    String language = 'en',
  }) async {
    final app = TestApp(
      api: api..language = language,
      appId: appId,
      language: language,
    );
    await app.pump(t, size: Size(400, height));
    await push(t, app, location);
    expect(t.takeException(), isNull);
    return app;
  }

  group('The rest of an order', () {
    ContentItem returned({bool asked = true}) => ContentItem(
      id: '2051',
      title: '#2051',
      sections: [
        ContentSection(
          title: 'Return',
          facts: [ContentFact('Asked', asked ? 'Yes' : 'Approved')],
        ),
        const ContentSection(
          title: 'Payment details',
          facts: [ContentFact('Paid with', 'Kashier')],
        ),
      ],
      actions: [
        if (asked)
          const ContentAction(
            id: 'approve-return',
            label: 'Approve the return',
            confirm: 'The customer is told.',
          ),
      ],
    );

    testWidgets('is at its end, with the dashboard\'s buttons', (t) async {
      final api = _Api()..items['more-orders/2051'] = returned();
      await open(t, api, FakeOwnerApi.flowersId, Paths.order(2051));
      expect(find.text('Payment details'), findsOneWidget);
      expect(find.textContaining('Kashier'), findsOneWidget);

      api.items['more-orders/2051'] = returned(asked: false);
      final before = api.calls.where((c) => c == 'order').length;
      await tapOn(t, find.text('Approve the return'));
      expect(find.text('The customer is told.'), findsOneWidget);
      await t.tap(find.text('Approve the return').last);
      await settle(t);
      expect(api.acted, ['more-orders/2051/approve-return']);
      // The order's own page and its rest are read again.
      expect(api.calls.where((c) => c == 'order').length, greaterThan(before));
      expect(find.text('Approve the return'), findsNothing);
      expect(find.textContaining('Approved'), findsWidgets);
      expect(t.takeException(), isNull);
    });

    testWidgets('isn\'t there on an older server, and a failure says so', (
      t,
    ) async {
      final api = _Api();
      await open(t, api, FakeOwnerApi.flowersId, Paths.order(2051));
      expect(api.read, contains('more-orders/2051'));
      expect(key('more-more-orders'), findsNothing);
      expect(key('more-retry'), findsNothing);
      expect(find.text('Blush Garden'), findsOneWidget);
    });

    testWidgets('tries again after a failure', (t) async {
      final api = _Api()
        ..failing = const ApiException(code: 'internal', statusCode: 500)
        ..items['more-orders/2051'] = returned();
      await open(t, api, FakeOwnerApi.flowersId, Paths.order(2051));
      await settle(t, 200);
      expect(key('more-retry'), findsOneWidget);
      api.failing = null;
      await tapOn(t, key('more-retry'));
      expect(find.text('Payment details'), findsOneWidget);
    });
  });

  testWidgets('a paid order: no "waiting", its offer, its waybill is kept', (
    t,
  ) async {
    final api = _Api()..orderOf[71] = _order();
    await open(t, api, FakeOwnerApi.flowersId, Paths.order(71));
    expect(find.textContaining('Waiting for'), findsNothing);
    expect(find.textContaining('Buy 2 get 1'), findsOneWidget);
    expect(find.textContaining('E£200.00'), findsOneWidget);
    expect(find.textContaining('WB-99'), findsOneWidget);
    await tapOn(t, key('ship-change'));
    expect(find.text('Waybill (number or link)'), findsOneWidget);
    await t.tap(key('ship-save'));
    await settle(t);
    expect(api.sent['ship'], 'WB-99');
  });

  testWidgets('a shipment: when it was sent, and why it failed', (t) async {
    final api = _Api()
      ..items['more-shipments/2028'] = const ContentItem(
        id: '2028',
        title: 'S-2028',
        sections: [
          ContentSection(
            title: 'Money',
            facts: [ContentFact('Commission', 'E£12.00')],
          ),
        ],
      );
    await open(t, api, FakeOwnerApi.deliveryId, Paths.shipment('2028'));
    expect(find.textContaining('Sent '), findsWidgets);
    expect(find.textContaining('E£12.00'), findsOneWidget);
    final failed = find.text("Couldn't deliver");
    await tapOn(t, failed);
    await t.enterText(key('why'), 'Nobody opened the door');
    await t.tap(find.text("Couldn't deliver").last);
    await settle(t);
    expect(api.sent['shipment'], ('failed', 'Nobody opened the door'));
    expect(t.takeException(), isNull);
  });

  testWidgets('a ride: both ends open in Maps, and why it is cancelled', (
    t,
  ) async {
    final api = _Api();
    final app = await open(t, api, FakeOwnerApi.ridesId, Paths.ride('551'));
    expect(find.text('Open in Maps'), findsNWidgets(2));
    await tapOn(t, find.text('Open in Maps').last);
    expect(app.opened.last, startsWith('geo:'));
    await tapOn(t, find.widgetWithText(OutlinedButton, 'Cancel ride'));
    await t.enterText(key('why'), 'The car broke down');
    await t.tap(find.widgetWithText(FilledButton, 'Cancel ride').last);
    await settle(t);
    expect(api.sent['ride'], 'The car broke down');
  });

  group('A complaint', () {
    const whole =
        'Two bottles were broken and the bag was wet. I called the shop twice and nobody answered, so I took photos of everything.';
    Json complaint({bool decided = false}) => {
      'id': 'k1',
      'reference': 'C-12',
      'order_id': 'm1',
      'order_reference': 'M-1039',
      'vendor': {'id': 'v1', 'name': 'Fresh Mart'},
      'vendor_name': 'Fresh Mart',
      'customer_name': 'Ece Demir',
      'reason': 'damaged',
      'reason_label': 'Damaged',
      'excerpt': '${whole.substring(0, 60)}…',
      'status': decided ? 'refunded' : 'new',
      'status_label': decided ? 'Refunded' : 'New',
      'waiting_for': decided ? null : 'you',
      'created_at': '2026-07-20T09:00:00Z',
      'updated_at': '2026-07-20T09:00:00Z',
      'messages': [
        {
          'from': 'customer',
          'name': 'Ece Demir',
          'text': 'Hello?',
          'at': '2026-07-20T11:30:00Z',
        },
      ],
      'decisions': [
        if (!decided)
          {
            'decision': 'refund',
            'label': 'Refund',
            'to': ['payment', 'wallet'],
          },
      ],
      'decision': decided
          ? {
              'label': 'Partial refund',
              'amount': _money(9000, 'E£90.00'),
              'to': 'wallet',
              'at': '2026-07-22T09:00:00Z',
            }
          : null,
    };
    _Api api({bool decided = false}) => _Api()
      ..kinds.add('market-complaints')
      ..complaintIs = ComplaintDetail.fromJson(complaint(decided: decided))
      ..items['market-complaints/k1'] = const ContentItem(
        id: 'k1',
        title: 'C-12',
        sections: [ContentSection(title: 'The complaint', text: whole)],
      );

    testWidgets('is read whole, and the decision says who pays', (t) async {
      final a = api();
      await open(t, a, FakeOwnerApi.marketId, Paths.complaint('k1'));
      expect(find.text('C-12'), findsOneWidget);
      expect(find.text(whole), findsOneWidget);
      // A message says its day, not only its hour.
      expect(find.textContaining('20'), findsWidgets);
      expect(key('all-details-market-complaints-k1'), findsOneWidget);
      await tapOn(t, find.text('Refund'));
      await tapOn(t, key('funder-vendor'));
      await tapOn(t, key('share-with-place'));
      await t.tap(find.byType(FilledButton).last);
      await settle(t);
      expect(a.sent['decision'], ('refund', 'vendor', true));
    });

    testWidgets('decided: what, how much and where it went', (t) async {
      await open(
        t,
        api(decided: true),
        FakeOwnerApi.marketId,
        Paths.complaint('k1'),
      );
      expect(find.text('The decision'), findsOneWidget);
      expect(
        find.text('Partial refund · ${isolate('E£90.00')}'),
        findsOneWidget,
      );
    });
  });

  testWidgets('an appointment says when it ends, and its status', (t) async {
    await open(t, _Api(), FakeOwnerApi.clinicId, '/appointments');
    expect(find.textContaining(RegExp(r'\d\d:\d\d–\d\d:\d\d')), findsWidgets);
    expect(find.textContaining('First visit'), findsOneWidget);
    await tapOn(t, find.text('Yusuf Kaya'));
    expect(find.text('WhatsApp'), findsOneWidget);
    expect(find.text('Copy number'), findsOneWidget);
  });

  testWidgets('an event opens whole', (t) async {
    final api = _Api()
      ..kinds.add('events')
      ..items['events/501'] = const ContentItem(id: '501', title: 'Jazz');
    await open(t, api, FakeOwnerApi.eventsId, Paths.events);
    await tapOn(t, find.text('Jazz on the Nile'));
    expect(api.read.single, startsWith('events/'));
  });

  testWidgets('an event on a server without it stays as it is', (t) async {
    final api = _Api(content: false);
    await open(t, api, FakeOwnerApi.eventsId, Paths.events);
    await tapOn(t, find.text('Jazz on the Nile'));
    expect(api.read, isEmpty);
  });

  testWidgets('a donation opens whole', (t) async {
    final api = _Api()
      ..items['more-donations/900'] = const ContentItem(
        id: '900',
        title: 'E£250.00',
        sections: [
          ContentSection(
            title: 'Donor',
            facts: [ContentFact('Asked to stay anonymous', 'Yes')],
          ),
        ],
      );
    await open(t, api, FakeOwnerApi.charityId, Paths.donations);
    expect(find.textContaining('Refunded: '), findsOneWidget);
    await tapOn(t, find.text('Hana'));
    expect(find.textContaining('Asked to stay anonymous'), findsOneWidget);
  });

  testWidgets('a conversation: the person, its state and the listing', (
    t,
  ) async {
    final api = _Api()..kinds.addAll(['listings', 'listing-inquiries']);
    await open(t, api, FakeOwnerApi.homesId, '/inbox');
    await tapOn(t, find.text('Deniz Arslan'));
    expect(find.text('Open'), findsWidgets);
    expect(find.text('About: Sea-view flat in Beşiktaş'), findsOneWidget);
    await tapOn(t, key('inquiry-listing'));
    expect(api.read.single, startsWith('listings/'));
  });

  testWidgets('a member: since when, a tap to call, and all of it', (t) async {
    final api = _Api()..kinds.add('members');
    final app = await open(t, api, FakeOwnerApi.gymId, Paths.members);
    await tapOn(t, find.byIcon(AppIcons.phone));
    expect(app.opened.single, startsWith('tel:'));
    expect(find.text('All details'), findsWidgets);
  });

  testWidgets('a leave request: its paper, its days, a refusal says why', (
    t,
  ) async {
    final api = _Api()
      ..leaveIs = [
        LeaveRequest.fromJson(const {
          'id': '7',
          'person': {'id': '3', 'name': 'Nadia Samir', 'role': 'teacher'},
          'from': '2026-11-12',
          'to': '2026-11-14',
          'days': 3,
          'kind': 'sick',
          'kind_label': 'Sick',
          'note': 'Fever',
          'attachment': {
            'name': 'doctor.pdf',
            'url': 'https://example.com/doctor.pdf',
          },
          'status': 'pending',
          'status_label': 'Waiting',
          'sent_at': '2026-11-10T09:00:00Z',
        }),
      ];
    final app = await open(
      t,
      api,
      FakeOwnerApi.schoolId,
      Paths.schoolReview('leave'),
      height: 1400,
    );
    expect(find.text('Teacher'), findsOneWidget);
    expect(find.textContaining('3 days'), findsOneWidget);
    await tapOn(t, find.text('doctor.pdf'));
    expect(app.opened, ['https://example.com/doctor.pdf']);
    await tapOn(t, find.text('Refuse'));
    expect(find.text('Write why you refuse it.'), findsOneWidget);
    expect(api.calls.where((c) => c.startsWith('answerLeave')), isEmpty);
  });

  testWidgets('all of it in Arabic, on a small phone', (t) async {
    final api = _Api()
      ..kinds.addAll(['market-complaints', 'members', 'leave-requests'])
      ..orderOf[71] = _order();
    for (final (id, location) in [
      (FakeOwnerApi.flowersId, Paths.order(71)),
      (FakeOwnerApi.deliveryId, Paths.shipment('2028')),
      (FakeOwnerApi.ridesId, Paths.ride('551')),
      (FakeOwnerApi.marketId, Paths.complaint('k1')),
      (FakeOwnerApi.gymId, Paths.members),
      (FakeOwnerApi.schoolId, Paths.schoolReview('leave')),
      (FakeOwnerApi.charityId, Paths.donations),
      (FakeOwnerApi.clinicId, '/appointments'),
    ]) {
      final app = TestApp(api: api..language = 'ar', appId: id, language: 'ar');
      await app.pump(t, size: const Size(360, 3000));
      await push(t, app, location);
      expect(t.takeException(), isNull, reason: location);
      await t.pumpWidget(const SizedBox());
    }
  });
}
