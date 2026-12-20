import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/api_exception.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/l10n/l10n.dart';
import 'package:yallapp/core/routing/app_router.dart';
import 'package:yallapp/core/routing/paths.dart';
import 'package:yallapp/core/services/push_service.dart';
import 'package:yallapp/core/services/share_links.dart';
import 'package:yallapp/core/web/web_page_screen.dart';
import 'package:yallapp/core/widgets/buttons.dart';
import 'package:yallapp/modules/shared/auth/sign_in_screen.dart';
import 'package:yallapp/modules/shared/pages/studio_page.dart';
import 'package:yallapp/modules/store/screens/my_groups_screen.dart';
import 'package:yallapp/modules/store/screens/product_screen.dart';

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// 289.16 Group buying: a product's group deal on its page (the group
/// price, the open group's seats and time left, Join with how many, Leave,
/// Invite friends), My groups in the account (Pay for a complete group's
/// order, what happened to the others), the notifications opening them,
/// and Studio's `group_price` card element. A shop without group deals,
/// and an older server, sends none of it: everything reads as before.
void main() {
  String inHours(int hours) =>
      DateTime.now().toUtc().add(Duration(hours: hours)).toIso8601String();

  Map<String, dynamic> deal({
    int members = 3,
    int size = 5,
    int? groupId = 40,
    Map<String, dynamic>? me,
    String? variationName,
  }) => {
    'id': 7,
    'product_id': 21,
    'variation_id': variationName == null ? null : 31,
    'variation_name': variationName,
    'price': '₺350.00',
    'price_amount': '350.00',
    'regular_price': '₺500.00',
    'regular_price_amount': '500.00',
    'currency': 'TRY',
    'percent_off': 30,
    'label': 'Group price ₺350.00',
    'size': size,
    'members': groupId == null ? 0 : members,
    'places_left': groupId == null ? size : size - members,
    'group_id': groupId,
    'ends_at': groupId == null ? null : inHours(5),
    'seconds_left': groupId == null ? null : 5 * 3600,
    'hours': 48,
    'deal_ends_at': null,
    'max_quantity': 5,
    'me': me,
  };

  Map<String, dynamic> orderOf({
    String status = 'pending',
    String? payUrl = 'https://yallapp.com.tr/pay/group-token/in-app',
    bool manual = false,
  }) => {
    'id': 1090,
    'number': '1090',
    'status': status,
    'total': '₺380.00',
    'total_amount': '380.00',
    'currency': 'TRY',
    'awaiting_manual_payment': manual,
    'pay_url': payUrl,
    'pay_by': inHours(20),
  };

  Map<String, dynamic> memberOf({
    int quantity = 1,
    String? outcome,
    Map<String, dynamic>? order,
    bool canLeave = true,
  }) => {
    'quantity': quantity,
    'joined_at': '2026-12-20T09:00:00Z',
    'can_leave': canLeave,
    'outcome': outcome,
    'order': order,
  };

  Map<String, dynamic> groupOf({
    int id = 40,
    String status = 'open',
    int members = 4,
    int size = 5,
    String name = 'Sunflower Basket',
    Map<String, dynamic>? me,
  }) => {
    'id': id,
    'deal_id': 7,
    'status': status,
    'product_id': 21,
    'variation_id': null,
    'name': name,
    'product': productSummaryJson(name: name),
    'price': '₺350.00',
    'price_amount': '350.00',
    'currency': 'TRY',
    'size': size,
    'members': members,
    'places_left': size - members,
    'started_at': '2026-12-20T08:00:00Z',
    'ends_at': status == 'open' ? inHours(5) : '2026-12-20T10:00:00Z',
    'seconds_left': status == 'open' ? 5 * 3600 : null,
    'closed_at': status == 'open' ? null : '2026-12-20T10:00:00Z',
    'max_quantity': 5,
    'me': me,
  };

  Future<TestApp> open(
    WidgetTester tester, {
    Map<String, dynamic>? product,
    Map<int, Map<String, dynamic>> groups = const {},
    List<Object> joins = const [],
    bool signedIn = true,
    bool groupDeals = true,
    String language = 'en',
    List<String>? shared,
    Map<String, dynamic>? shipping,
  }) async {
    tester.view
      ..devicePixelRatio = 3
      ..physicalSize = const Size(390, 1800) * 3;
    addTearDown(tester.view.reset);
    final api = FakeApi(
      config: {
        ...configJson(
          lms: null,
          store: true,
          orders: true,
          languages: languagesJson(available: const ['en', 'ar', 'tr']),
        ),
        'store': {
          ...storeConfigJson(),
          'group_deals': groupDeals,
          'shipping': ?shipping,
        },
      },
    );
    if (product != null) api.product = product;
    api.storeGroups.addAll(groups);
    api.groupJoins.addAll(joins);
    final app = TestApp(
      appType: AppType.store,
      api: api,
      signedIn: signedIn,
      preferences: {'settings.language': language},
      overrides: [
        if (shared != null)
          shareTextProvider.overrideWithValue((text) async => shared.add(text)),
      ],
    );
    await app.pump(tester);
    await TestApp.settle(tester, 20);
    return app;
  }

  Future<void> go(WidgetTester tester, TestApp app, String path) async {
    app.container.read(appRouterProvider).go(path);
    await TestApp.settle(tester, 20);
  }

  Future<void> tapKey(WidgetTester tester, String key) async {
    final target = find.byKey(ValueKey(key));
    await tester.ensureVisible(target);
    await tester.pump();
    await tester.tap(target);
    await TestApp.settle(tester, 20);
  }

  Finder inBlock(Finder matching) => find.descendant(
    of: find.byKey(const ValueKey('product-group-deal')),
    matching: matching,
  );

  group('reading', () {
    test('a product\'s group deal, and one without', () {
      final on = ProductSummary.fromJson({
        ...productSummaryJson(),
        'group_deal': deal(variationName: 'Red, L'),
      });
      final d = on.groupDeal!;
      expect(d.id, 7);
      expect(d.price, '₺350.00');
      expect(d.regularPrice, '₺500.00');
      expect(d.percentOff, 30);
      expect(d.size, 5);
      expect(d.members, 3);
      expect(d.placesLeft, 2);
      expect(d.maxQuantity, 5);
      expect(d.variationName, 'Red, L');
      expect(d.groupId, 40);
      expect(d.endsAt!.isAfter(DateTime.now()), isTrue);
      expect(d.me, isNull);
      // An older server says nothing of where it goes: nothing asked.
      expect(d.needsPlace, isFalse);
      expect(
        ProductGroupDeal.tryParse({...deal(), 'needs_place': true})!.needsPlace,
        isTrue,
      );
      expect(
        ProductGroupDeal.tryParse({...deal(), 'needs_place': true})!
            .after(null)
            .needsPlace,
        isTrue,
      );
      expect(ProductSummary.fromJson(productSummaryJson()).groupDeal, isNull);
      // Terms that can't be a group deal are left out.
      for (final bad in [
        {...deal(), 'size': 1},
        {...deal(), 'price': null},
        {...deal(), 'id': null},
        'Group price ₺350',
      ]) {
        expect(
          ProductSummary.fromJson({...productSummaryJson(), 'group_deal': bad})
              .groupDeal,
          isNull,
        );
      }
      // On the product's page: the customer's place in the open group.
      final detail = ProductDetail.fromJson({
        ...productDetailJson(),
        'group_deal': deal(
          me: {'quantity': 2, 'joined_at': '2026-12-20T09:00:00Z'},
        ),
      });
      expect(detail.summary.groupDeal?.me?.quantity, 2);
      // A deal without an open group: the next customer starts one.
      final next = ProductGroupDeal.tryParse(deal(groupId: null))!;
      expect(next.groupId, isNull);
      expect(next.members, 0);
      expect(next.endsAt, isNull);
    });

    test('the time left by the server\'s count, not the phone\'s clock', () {
      final d = ProductGroupDeal.tryParse({
        ...deal(),
        // The phone's clock runs a day ahead of the server's.
        'ends_at': DateTime.now()
            .toUtc()
            .subtract(const Duration(hours: 20))
            .toIso8601String(),
        'seconds_left': 600,
      })!;
      final left = d.endsAt!.difference(DateTime.now());
      expect(left.inMinutes, inInclusiveRange(9, 10));
    });

    test('a group, the customer\'s part and their order', () {
      final g = StoreGroup.fromJson(
        groupOf(
          status: 'complete',
          members: 5,
          me: memberOf(quantity: 2, outcome: 'ordered', order: orderOf()),
        ),
      );
      expect(g.status, GroupStatus.complete);
      expect(g.placesLeft, 0);
      expect(g.product?.name, 'Sunflower Basket');
      expect(g.me?.quantity, 2);
      expect(g.me?.outcome, GroupOutcome.ordered);
      expect(g.me?.order?.payUrl, contains('/pay/group-token/in-app'));
      expect(g.me?.order?.paid, isFalse);
      expect(g.me?.order?.payBy, isNotNull);
      final soldOut = StoreGroup.fromJson(
        groupOf(
          status: 'complete',
          me: memberOf(outcome: 'out_of_stock'),
        ),
      );
      expect(soldOut.me?.outcome, GroupOutcome.outOfStock);
      expect(soldOut.me?.order, isNull);
      final paid = GroupOrder.tryParse(orderOf(status: 'processing'))!;
      expect(paid.paid, isTrue);
      expect(
        GroupOrder.tryParse(orderOf(status: 'cancelled'))!.cancelled,
        isTrue,
      );
      // An open group whose time ended isn't open.
      final ended = StoreGroup.fromJson({...groupOf(), 'seconds_left': 0});
      expect(
        ended.openAt(DateTime.now().add(const Duration(seconds: 1))),
        isFalse,
      );
      expect(StoreGroup.fromJson(groupOf()).openAt(DateTime.now()), isTrue);
    });

    test('the shop says whether it has group deals', () {
      expect(
        StoreConfig.fromJson({...storeConfigJson(), 'group_deals': true})
            .groupDeals,
        isTrue,
      );
      expect(StoreConfig.fromJson(storeConfigJson()).groupDeals, isFalse);
    });

    test(
      'a group\'s notification opens My groups, or its order\'s payment',
      () {
        expect(
          pushTargetLocation({
            'type': 'group_update',
            'group_id': '40',
            'group_event': 'ordered',
          }),
          '/account/groups?pay=40',
        );
        for (final event in ['failed', 'out_of_stock', 'ended', 'cancelled']) {
          expect(
            pushTargetLocation({
              'type': 'group_update',
              'group_id': '40',
              'group_event': event,
            }),
            Paths.myGroups,
          );
        }
        final inbox = InboxNotification.fromJson({
          ...notificationJson(type: 'group_update'),
          'group_id': 40,
          'group_event': 'ordered',
        });
        expect(inbox.type, NotificationType.groupUpdate);
        expect(pushTargetLocation(inbox.target), Paths.myGroupsPay(40));
      },
    );

    test(
      'a Studio card\'s `group_price` element: the entry\'s, else nothing',
      () {
        final node = StudioNode.tryParse({
          'id': 'g',
          'type': 'text',
          'bind': 'group_price',
        })!;
        expect(node.bind, StudioBind.groupPrice);
        final entry = PageItem.fromJson({
          'source': 'products',
          'id': '21',
          'title': 'Linen Kaftan',
          'group_deal': deal(),
        });
        String? shown(PageItem item) => studioOwnText(
          node,
          StudioScope(pageSlug: 'home', dark: false, entry: item),
        );
        expect(shown(entry), 'Group price ₺350.00');
        setCurrentLanguage('tr');
        addTearDown(() => setCurrentLanguage('en'));
        expect(shown(entry), 'Grup fiyatı ₺350.00');
        setCurrentLanguage('en');
        const plain = PageItem(
          source: ItemSource.products,
          id: '22',
          title: 'Silk Scarf',
        );
        expect(shown(plain), '');
      },
    );
  });

  testWidgets('the product page: the group price, its seats and time left', (
    tester,
  ) async {
    final app = await open(
      tester,
      product: {...productDetailJson(), 'group_deal': deal()},
    );
    await go(tester, app, Paths.product(21));
    expect(find.byKey(const ValueKey('product-group-deal')), findsOneWidget);
    expect(inBlock(find.text('Buy together')), findsOneWidget);
    expect(inBlock(find.text('₺350.00')), findsOneWidget);
    expect(inBlock(find.text('₺500.00')), findsOneWidget);
    expect(inBlock(find.text('30% off')), findsOneWidget);
    expect(inBlock(find.text('3 of 5 joined')), findsOneWidget);
    expect(inBlock(find.text('2 more to go')), findsOneWidget);
    expect(inBlock(find.textContaining('Ends in 0')), findsOneWidget);
    expect(inBlock(find.text('Join the group')), findsOneWidget);
    expect(inBlock(find.byKey(const ValueKey('group-seat-4'))), findsOneWidget);
    expect(find.bySemanticsLabel('Group: 3 of 5 joined'), findsOneWidget);
  });

  testWidgets('a deal without an open group: how to start one', (tester) async {
    final app = await open(
      tester,
      product: {...productDetailJson(), 'group_deal': deal(groupId: null)},
    );
    await go(tester, app, Paths.product(21));
    expect(
      inBlock(
        find.text(
          'Start the group. When 5 people join, each one gets this price.',
        ),
      ),
      findsOneWidget,
    );
    expect(
      inBlock(find.byKey(const ValueKey('group-time-left'))),
      findsNothing,
    );
  });

  testWidgets('joining with 2, then leaving; Invite friends shares it', (
    tester,
  ) async {
    final shared = <String>[];
    final app = await open(
      tester,
      product: {...productDetailJson(), 'group_deal': deal()},
      joins: [groupOf(members: 4, me: memberOf(quantity: 2))],
      shared: shared,
    );
    await go(tester, app, Paths.product(21));
    final more = find.descendant(
      of: find.byKey(const ValueKey('group-quantity')),
      matching: find.byType(SquareIconButton),
    );
    await tester.ensureVisible(more.last);
    await tester.tap(more.last);
    await tester.pump();
    await tapKey(tester, 'group-join-button');
    expect(app.api.joinedDeals, [(7, 2)]);
    // The shop asks no place: none sent, no sheet.
    expect(app.api.joinedPlaces, [null]);
    expect(find.byKey(const ValueKey('group-place-sheet')), findsNothing);
    expect(
      find.text('You\'re in! We\'ll tell you when the group is full.'),
      findsOneWidget,
    );
    expect(
      inBlock(find.text('You\'re in the group with 2 items')),
      findsOneWidget,
    );
    expect(inBlock(find.text('4 of 5 joined')), findsOneWidget);
    expect(inBlock(find.text('1 more to go')), findsOneWidget);

    await tapKey(tester, 'group-invite');
    expect(shared.single, startsWith('Sunflower Basket\n'));

    await tapKey(tester, 'group-leave');
    expect(app.api.leftGroups, [40]);
    expect(find.text('You left the group.'), findsOneWidget);
    expect(inBlock(find.text('Join the group')), findsOneWidget);
    expect(inBlock(find.text('3 of 5 joined')), findsOneWidget);
  });

  testWidgets('a shop that delivers to some cities: the checkout\'s place '
      'picker in a sheet, the server\'s answer there, then the join', (
    tester,
  ) async {
    final app = await open(
      tester,
      product: {
        ...productDetailJson(),
        'group_deal': {...deal(), 'needs_place': true},
      },
      shipping: {
        'mode': 'flat',
        'countries': [
          {
            'code': 'TR',
            'names': {'en': 'Türkiye'},
            'cities': ['Istanbul', 'Ankara'],
          },
        ],
        'needs_location': false,
        'charged': true,
      },
      joins: [
        const ApiException(
          code: 'outside_delivery_area',
          message: 'The shop doesn\'t deliver to that city.',
          statusCode: 400,
        ),
        groupOf(members: 4, me: memberOf()),
      ],
    );
    await go(tester, app, Paths.product(21));
    await tapKey(tester, 'group-join-button');
    final sheet = find.byKey(const ValueKey('group-place-sheet'));
    expect(sheet, findsOneWidget);
    expect(
      find.descendant(of: sheet, matching: find.text('Where it goes')),
      findsOneWidget,
    );
    expect(
      find.text('Your order goes here once the group is full.'),
      findsOneWidget,
    );
    // Nothing chosen yet: what's missing, and Join waits for it.
    expect(find.text('Choose where it goes.'), findsOneWidget);
    expect(
      tester
          .widget<PrimaryButton>(find.byKey(const ValueKey('group-place-join')))
          .onPressed,
      isNull,
    );
    expect(app.api.joinedDeals, isEmpty);

    // The checkout's own city picker.
    await tester.tap(find.byKey(const ValueKey('gift-city-TR')));
    await TestApp.settle(tester, 10);
    await tester.tap(find.text('Ankara').last);
    await TestApp.settle(tester, 10);
    expect(find.text('Choose where it goes.'), findsNothing);

    // The shop no longer delivers there: its words, in the sheet, still open.
    await tapKey(tester, 'group-place-join');
    expect(
      find.descendant(
        of: sheet,
        matching: find.text('The shop doesn\'t deliver to that city.'),
      ),
      findsOneWidget,
    );
    expect(app.api.joinedDeals, [(7, 1)]);
    expect(app.api.joinedPlaces.single?.country, 'TR');
    expect(app.api.joinedPlaces.single?.city, 'Ankara');

    // Again: joined, the sheet closes and the block shows the customer in.
    await tapKey(tester, 'group-place-join');
    expect(sheet, findsNothing);
    expect(app.api.joinedDeals, [(7, 1), (7, 1)]);
    expect(
      find.text('You\'re in! We\'ll tell you when the group is full.'),
      findsOneWidget,
    );
    expect(
      inBlock(find.text('You\'re in the group with 1 item')),
      findsOneWidget,
    );
  });

  testWidgets('a shop in one country with any city: the city typed, the '
      'country its own; closing the sheet joins nothing', (tester) async {
    final app = await open(
      tester,
      product: {
        ...productDetailJson(),
        'group_deal': {...deal(), 'needs_place': true},
      },
      shipping: {
        'mode': 'city',
        'countries': [
          {
            'code': 'TR',
            'names': {'en': 'Türkiye'},
            'cities': null,
          },
        ],
        'needs_location': false,
        'charged': true,
      },
      joins: [groupOf(members: 4, me: memberOf())],
    );
    await go(tester, app, Paths.product(21));
    await tapKey(tester, 'group-join-button');
    expect(find.byKey(const ValueKey('group-place-sheet')), findsOneWidget);
    // Closed without choosing: nothing sent.
    await tester.tapAt(const Offset(195, 40));
    await TestApp.settle(tester, 10);
    expect(find.byKey(const ValueKey('group-place-sheet')), findsNothing);
    expect(app.api.joinedDeals, isEmpty);

    await tapKey(tester, 'group-join-button');
    await tester.enterText(
      find.byKey(const ValueKey('gift-recipient-city')),
      'İzmir',
    );
    await TestApp.settle(tester, 10);
    await tapKey(tester, 'group-place-join');
    expect(find.byKey(const ValueKey('group-place-sheet')), findsNothing);
    final place = app.api.joinedPlaces.single!;
    expect((place.country, place.city, place.lat), ('TR', 'İzmir', null));
  });

  testWidgets('a join the server refuses: its message', (tester) async {
    final app = await open(
      tester,
      product: {...productDetailJson(), 'group_deal': deal()},
      joins: [
        const ApiException(
          code: 'already_joined',
          message: 'You\'re already in this group.',
          statusCode: 409,
        ),
      ],
    );
    await go(tester, app, Paths.product(21));
    await tapKey(tester, 'group-join-button');
    expect(find.text('You\'re already in this group.'), findsOneWidget);
    expect(inBlock(find.text('Join the group')), findsOneWidget);
  });

  testWidgets('signed out: Sign in to join, no quantity', (tester) async {
    final app = await open(
      tester,
      signedIn: false,
      product: {...productDetailJson(), 'group_deal': deal()},
    );
    await go(tester, app, Paths.product(21));
    expect(inBlock(find.text('Sign in to join')), findsOneWidget);
    expect(find.byKey(const ValueKey('group-quantity')), findsNothing);
    await tapKey(tester, 'group-join-button');
    expect(app.api.joinedDeals, isEmpty);
    expect(find.byType(SignInScreen), findsOneWidget);
  });

  testWidgets('a shop\'s Studio product page: the block under its price', (
    tester,
  ) async {
    tester.view
      ..devicePixelRatio = 3
      ..physicalSize = const Size(390, 1800) * 3;
    addTearDown(tester.view.reset);
    Map<String, dynamic> page(List<Map<String, dynamic>> children) => {
      ...appPageJson(blocks: []),
      'studio': {
        'body': {'id': 'root', 'type': 'column', 'children': children},
      },
    };
    final api =
        FakeApi(
            config: {
              ...configJson(lms: null, store: true),
              'store': {...storeConfigJson(), 'group_deals': true},
            },
          )
          ..navigation = {
            ...navigationJson(
              tabs: [
                navTabJson('home', 'Home', 'home', {
                  'type': 'page',
                  'page_slug': 'home',
                }),
                navTabJson('shop', 'Shop', 'grid_view', {
                  'type': 'screen',
                  'screen': 'search',
                }),
              ],
            ),
            'pages': [
              {
                'slug': 'home',
                'title': 'Home',
                'updated_at': '2026-12-20T08:00:00Z',
              },
              {
                'slug': 'product',
                'title': 'Product page',
                'updated_at': '2026-12-20T08:00:00Z',
                'screen': 'product',
              },
            ],
          }
          ..pages = {
            'home': page([
              {'id': 'w', 'type': 'text', 'text': 'Welcome'},
            ]),
            'product': page([
              {'id': 't', 'type': 'product_title'},
              {'id': 'p', 'type': 'product_price'},
            ]),
          }
          ..product = {...productDetailJson(), 'group_deal': deal()};
    final app = TestApp(appType: AppType.store, api: api, signedIn: true);
    await app.pump(tester);
    await TestApp.settle(tester, 20);
    app.container.read(appRouterProvider).push(Paths.product(21));
    await TestApp.settle(tester, 20);
    expect(find.byType(ProductStudioPage), findsOneWidget);
    expect(find.byKey(const ValueKey('product-price')), findsOneWidget);
    expect(inBlock(find.text('Group price ₺350.00')), findsNothing);
    expect(inBlock(find.text('₺350.00')), findsOneWidget);
    expect(inBlock(find.text('3 of 5 joined')), findsOneWidget);
    expect(
      tester.getTopLeft(find.byKey(const ValueKey('product-group-deal'))).dy,
      greaterThan(
        tester.getBottomLeft(find.byKey(const ValueKey('product-price'))).dy,
      ),
    );
  });

  testWidgets('a product without a group deal: no block', (tester) async {
    final app = await open(tester, product: productDetailJson());
    await go(tester, app, Paths.product(21));
    expect(find.byKey(const ValueKey('product-group-deal')), findsNothing);
  });

  testWidgets('the last place: the group completes and its payment opens', (
    tester,
  ) async {
    final app = await open(
      tester,
      product: {...productDetailJson(), 'group_deal': deal(members: 4)},
      joins: [
        groupOf(
          status: 'complete',
          members: 5,
          me: memberOf(outcome: 'ordered', order: orderOf()),
        ),
      ],
    );
    await go(tester, app, Paths.product(21));
    await tapKey(tester, 'group-join-button');
    expect(app.api.joinedDeals, [(7, 1)]);
    // My groups, under its payment page.
    expect(find.byType(MyGroupsScreen, skipOffstage: false), findsOneWidget);
    expect(find.byType(WebPageScreen), findsOneWidget);
    final page = app.webViews.requests.last;
    expect(
      page.url.toString(),
      'https://yallapp.com.tr/pay/group-token/in-app',
    );
    page.onUrlChange!(
      Uri.parse('https://yallapp.com.tr/pay/order-received?shop_order=placed'),
    );
    await TestApp.settle(tester);
    await tester.tap(find.bySemanticsLabel('Done'));
    await TestApp.settle(tester, 20);
    expect(find.byType(WebPageScreen), findsNothing);
    expect(find.text('Paid. Thank you!'), findsOneWidget);
  });

  testWidgets('My groups: open, to pay, paid, sold out and didn\'t complete', (
    tester,
  ) async {
    final app = await open(
      tester,
      groups: {
        41: groupOf(id: 41, name: 'Tulip Bouquet', me: memberOf(quantity: 2)),
        42: groupOf(
          id: 42,
          status: 'complete',
          members: 5,
          name: 'Rose Box',
          me: memberOf(outcome: 'ordered', order: orderOf(), canLeave: false),
        ),
        43: groupOf(
          id: 43,
          status: 'complete',
          members: 5,
          name: 'Lily Vase',
          me: memberOf(
            outcome: 'ordered',
            order: orderOf(status: 'processing', payUrl: null),
            canLeave: false,
          ),
        ),
        44: groupOf(
          id: 44,
          status: 'complete',
          members: 5,
          name: 'Orchid Pot',
          me: memberOf(outcome: 'out_of_stock', canLeave: false),
        ),
        45: groupOf(
          id: 45,
          status: 'failed',
          members: 2,
          name: 'Peony Bunch',
          me: memberOf(canLeave: false),
        ),
      },
    );
    await go(tester, app, Paths.myGroups);
    expect(find.text('My groups'), findsWidgets);
    final openCard = find.byKey(const ValueKey('my-group-41'));
    expect(
      find.descendant(of: openCard, matching: find.text('Open')),
      findsOneWidget,
    );
    expect(
      find.descendant(of: openCard, matching: find.text('4 of 5 joined')),
      findsOneWidget,
    );
    expect(
      find.descendant(
        of: openCard,
        matching: find.text('Group price ₺350.00 · Quantity 2'),
      ),
      findsOneWidget,
    );
    expect(
      find.descendant(
        of: find.byKey(const ValueKey('my-group-42')),
        matching: find.text('Pay ₺380.00'),
      ),
      findsOneWidget,
    );
    expect(find.textContaining('Pay by '), findsOneWidget);

    await tester.scrollUntilVisible(
      find.byKey(const ValueKey('my-group-45')),
      200,
      scrollable: find.byType(Scrollable).first,
    );
    expect(find.text('Paid · order 1090'), findsOneWidget);
    expect(
      find.text(
        'It sold out before your order was made. You weren\'t charged.',
      ),
      findsOneWidget,
    );
    expect(
      find.text('Not enough people joined in time. You weren\'t charged.'),
      findsOneWidget,
    );
    expect(find.text('Didn\'t complete'), findsOneWidget);

    // Leaving the open one.
    await tester.scrollUntilVisible(
      find.byKey(const ValueKey('my-group-41')),
      -200,
      scrollable: find.byType(Scrollable).first,
    );
    await tapKey(tester, 'my-group-leave');
    expect(app.api.leftGroups, [41]);
    expect(find.text('You left the group.'), findsOneWidget);
  });

  testWidgets('My groups: Pay, then back without paying', (tester) async {
    final app = await open(
      tester,
      groups: {
        42: groupOf(
          id: 42,
          status: 'complete',
          members: 5,
          me: memberOf(outcome: 'ordered', order: orderOf(), canLeave: false),
        ),
      },
    );
    await go(tester, app, Paths.myGroups);
    await tapKey(tester, 'my-group-pay-42');
    expect(find.byType(WebPageScreen), findsOneWidget);
    expect(
      app.webViews.requests.last.url.toString(),
      'https://yallapp.com.tr/pay/group-token/in-app',
    );
    await tester.tap(find.bySemanticsLabel('Close'));
    await TestApp.settle(tester, 20);
    expect(
      find.text('Not paid yet. You can pay from My groups.'),
      findsOneWidget,
    );
  });

  testWidgets('a complete group\'s notification opens its payment', (
    tester,
  ) async {
    final app = await open(
      tester,
      groups: {
        42: groupOf(
          id: 42,
          status: 'complete',
          members: 5,
          me: memberOf(outcome: 'ordered', order: orderOf(), canLeave: false),
        ),
      },
    );
    await go(tester, app, Paths.myGroupsPay(42));
    expect(find.byType(WebPageScreen), findsOneWidget);
  });

  testWidgets('My groups without any', (tester) async {
    final app = await open(tester);
    await go(tester, app, Paths.myGroups);
    expect(find.byKey(const ValueKey('my-groups-empty')), findsOneWidget);
    expect(find.text('No groups yet'), findsOneWidget);
  });

  testWidgets('the account lists My groups when the shop has group deals', (
    tester,
  ) async {
    final app = await open(tester);
    await go(tester, app, Paths.account);
    await tapKey(tester, 'account-groups');
    expect(find.byType(MyGroupsScreen), findsOneWidget);
  });

  testWidgets('a shop without group deals: no My groups', (tester) async {
    final app = await open(tester, groupDeals: false);
    await go(tester, app, Paths.account);
    expect(find.byKey(const ValueKey('account-groups')), findsNothing);
  });

  testWidgets('in Arabic, right to left: the seats fill from the right', (
    tester,
  ) async {
    final app = await open(
      tester,
      language: 'ar',
      product: {...productDetailJson(), 'group_deal': deal()},
    );
    await go(tester, app, Paths.product(21));
    expect(inBlock(find.text('اشترِ مع الآخرين')), findsOneWidget);
    expect(inBlock(find.text('انضم إلى المجموعة')), findsOneWidget);
    final first = tester.getCenter(find.byKey(const ValueKey('group-seat-0')));
    final second = tester.getCenter(find.byKey(const ValueKey('group-seat-1')));
    expect(first.dx, greaterThan(second.dx));
    expect(tester.takeException(), isNull);
  });
}
