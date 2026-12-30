import 'dart:convert';
import 'dart:io';

import 'package:yallapp/core/api/models/json.dart' show snake;
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/api/yallapp_api.dart';
import 'package:yallapp/core/format/dates.dart';

import '../../support/realty_fixtures.dart';
import '../../support/fake_api.dart';
import '../../support/fixtures.dart';
import '../../support/market_order_fixtures.dart';
import 'demo_images.dart';
import 'map_tiles.dart';

/// The fake API with believable content for the website screenshots: an
/// academy, a flower and gift shop in Istanbul, a hair and beauty studio
/// and an estate agency in Cairo. Shapes come from the contract fixtures.
class DemoApi extends FakeApi {
  DemoApi._({
    required Map<String, dynamic> config,
    this.arabic = false,
    this.restaurant = false,
  }) : super(config: config);

  /// 26 The café's menu instead of the flower shop's products.
  final bool restaurant;

  /// 131.20 Leqaa's bouquets and collections instead of Lale Flowers' (leqaa.dart).
  List<Map<String, dynamic>>? shopProducts;
  List<Map<String, dynamic>>? shopCategories;

  /// 131.20 Leqaa, the flower shop in Cairo (its products: leqaa.dart).
  factory DemoApi.leqaa() => DemoApi.store(primary: '#8E2445');

  /// An academy with Yallapp's default colors.
  factory DemoApi.academy({
    bool arabic = false,
    Map<String, dynamic>? appearance,
  }) {
    final api = DemoApi._(
      arabic: arabic,
      config: {
        ...configJson(qna: true, orders: true, languages: _languages),
        'site': _site(arabic ? 'أكاديمية نور' : 'Nour Academy'),
        'branding': {'logo_url': null, 'primary_color': '#0E0D24'},
        'appearance': ?appearance,
      },
    );
    api
      ..course = api._courseDetail(_courses(arabic).first)
      ..lesson = api._lesson();
    return api;
  }

  /// A flower and gift shop in Istanbul.
  factory DemoApi.store({Map<String, dynamic>? appearance, String? primary}) {
    final api = DemoApi._(
      config: {
        ...configJson(lms: null, orders: true, languages: _languages),
        'site': _site('Lale Flowers'),
        'branding': {'logo_url': null, 'primary_color': primary ?? '#0E0D24'},
        'store': {
          ...storeConfigJson(),
          // Optional, so the cart shows a ready checkout button.
          'delivery_date': {
            'enabled': true,
            'required': false,
            'min_days': 1,
            'max_days': 14,
            'closed_weekdays': [0],
          },
        },
        'appearance': ?appearance,
      },
    );
    api
      ..product = _productDetail()
      ..cartQuote = _cartQuote()
      ..order = _storeOrder();
    return api;
  }

  /// 110 A shop's order on its way, with what each line comes to.
  static Map<String, dynamic> _storeOrder() => {
    'id': 1042,
    'number': '1042',
    'status': 'processing',
    'status_label': 'Processing',
    'total': '₺2,410.00',
    'created_at': '2026-10-10T09:30:00Z',
    'can_return': false,
    'items': [
      {
        'name': 'Blush Rose Bouquet',
        'product_id': 21,
        'quantity': 1,
        'image_url': demoImage('product-roses'),
        'total': '₺1,290.00',
      },
      {
        'name': 'Fig & Cedar Candle',
        'product_id': 25,
        'quantity': 2,
        'image_url': demoImage('product-candle'),
        'total': '₺1,120.00',
      },
    ],
  };

  /// 26 A neighbourhood café: a menu with options, pickup or delivery, and
  /// an order on its way.
  factory DemoApi.restaurant() {
    final api = DemoApi._(
      restaurant: true,
      config: {
        ...configJson(lms: null, orders: true, languages: _languages),
        'site': _site('Defne Café'),
        'branding': {'logo_url': null, 'primary_color': '#B5552A'},
        'vertical': 'restaurant',
        'store': {
          ...storeConfigJson(
            guestCheckout: false,
            deliveryDate: false,
            giftMessage: false,
          ),
          'fulfilment': fulfilmentConfigJson(),
        },
      },
    );
    api
      ..product = _dishDetail()
      ..order = _restaurantOrder()
      ..orderTimes = orderTimesJson();
    return api;
  }

  /// A hair and beauty studio in Istanbul.
  factory DemoApi.bookings({Map<String, dynamic>? appearance}) {
    final api = DemoApi._(
      config: {
        ...configJson(lms: null, bookings: true, languages: _languages),
        'site': _site('Studio Nur'),
        'branding': {'logo_url': null, 'primary_color': '#0E0D24'},
        'appearance': ?appearance,
      },
    );
    api.service = _serviceDetail();
    return api;
  }

  /// 21 A family clinic: doctors with profiles and an intake form.
  factory DemoApi.clinic() {
    final config = {
      ...configJson(lms: null, bookings: true, languages: _languages),
      'site': _site('Kardelen Clinic'),
      'branding': {'logo_url': null, 'primary_color': '#2C6A8A'},
      'vertical': 'clinic',
    };
    config['bookings'] = {
      ...(config['bookings'] as Map<String, dynamic>),
      'notes': false,
      'intake_fields': _intake,
    };
    final api = DemoApi._(config: config);
    api.service = _clinicService();
    return api;
  }

  /// 27 A yoga, spin and strength studio: today's classes and memberships.
  factory DemoApi.fitness() {
    final config = {
      ...configJson(lms: null, bookings: true, languages: _languages),
      'site': _site('Pulse Studio'),
      'branding': {'logo_url': null, 'primary_color': '#4338A8'},
      'vertical': 'fitness',
    };
    config['bookings'] = {
      ...(config['bookings'] as Map<String, dynamic>),
      'classes': classesConfigJson(),
    };
    final today = isoDate(DateTime.now());
    Map<String, dynamic> c(
      int id,
      String time,
      String name,
      String coach,
      String color,
      int capacity,
      int left, {
      bool booked = false,
    }) => {
      ...classJson(
        id: id,
        name: name,
        localDate: today,
        localTime: time,
        capacity: capacity,
        spotsLeft: left,
        booked: booked,
        canCancel: booked,
        coach: coach,
      ),
      'service': {'id': id, 'name': name, 'image_url': null, 'color': color},
    };
    final api = DemoApi._(config: config)
      ..classes = [
        c(1, '07:00', 'Spin', 'Can Yılmaz', '#B5471B', 12, 0),
        c(2, '07:30', 'Yoga flow', 'Selin Aydın', '#2E7D5B', 14, 6),
        c(3, '12:15', 'HIIT', 'Mira Haddad', '#C98A16', 10, 3),
        c(4, '18:30', 'Spin', 'Can Yılmaz', '#B5471B', 12, 5, booked: true),
        c(5, '19:30', 'Mat pilates', 'Selin Aydın', '#5B4A9E', 12, 8),
      ]
      ..memberships = [membershipJson(creditsLeft: 7)]
      ..plans = [
        planJson(),
        planJson(
          id: 31,
          name: '10-class pack',
          period: 'pack',
          credits: 10,
          amount: '1500.00',
          description: 'Ten classes, no end date.',
        ),
        planJson(
          id: 32,
          name: 'Three months unlimited',
          period: 'quarter',
          amount: '4800.00',
          description: 'Every class for three months, at a better price.',
        ),
      ];
    return api;
  }

  /// An estate agency in Cairo.
  factory DemoApi.realEstate({
    bool arabic = false,
    Map<String, dynamic>? appearance,
    String? primary,
  }) {
    final api = DemoApi._(
      arabic: arabic,
      config: {
        ...configJson(
          lms: null,
          languages: _languages,
          listings: {
            ...listingsConfigJson(),
            'contact': {
              'name': arabic ? 'نايل هومز' : 'Nile Homes',
              'phone': '+201001234567',
              'whatsapp': '+201001234567',
              'email': 'hello@nilehomes.example',
            },
          },
        ),
        'site': _site(arabic ? 'نايل هومز' : 'Nile Homes'),
        'branding': {'logo_url': null, 'primary_color': primary ?? '#0E0D24'},
        'appearance': ?appearance,
      },
    );
    final listings = _listings(arabic);
    api
      ..listings = listings
      ..favorites = [listings[1]]
      ..listing = api._listingDetail(listings.first, listings.skip(1).toList());
    return api;
  }

  /// A local news site (23).
  factory DemoApi.news({Map<String, dynamic>? appearance, String? primary}) {
    final api = DemoApi._(
      config: {
        ...configJson(lms: null, languages: _languages),
        'site': _site('The Harbour Post'),
        'branding': {'logo_url': null, 'primary_color': primary ?? '#0E0D24'},
        'news': newsConfigJson(),
        'appearance': ?appearance,
      },
    );
    final articles = _articles();
    api
      ..articles = articles
      ..newsCategories = [
        for (final (i, name) in _sections.indexed)
          {'id': '${i + 1}', 'name': name, 'count': 4},
      ]
      ..newsHome = {
        'featured': articles.take(3).toList(),
        'latest': articles.skip(3).toList(),
        'rails': [
          for (final (i, name) in _sections.indexed)
            {
              'category': {'id': '${i + 1}', 'name': name, 'count': 4},
              'articles': [
                for (final a in articles)
                  if ((a['categories'] as List).any(
                    (c) => (c as Map)['name'] == name,
                  ))
                    a,
              ],
            },
        ],
      }
      ..article = {
        ...articles.first,
        'render_mode': 'native',
        'html':
            '<p>Late ferries across the harbour return on Monday after a two-year break, the city\'s ferry company announced on Tuesday.</p>'
            '<p>Boats will leave every 40 minutes until 1:00 on weekdays and until 2:30 on Friday and Saturday nights. Fares stay the same as during the day.</p>'
            '<h3>Why now</h3>'
            '<p>Two new boats joined the fleet this summer, which frees the crews needed for the night timetable.</p>'
            '<blockquote>People asked for this every week. Now we have the boats to do it properly.</blockquote>',
        'webview_url': null,
        'embeds': <Map<String, dynamic>>[],
      };
    return api;
  }

  /// 28 A culture centre in Istanbul: concerts, a film club, a workshop and
  /// online talks, free and paid.
  factory DemoApi.events({Map<String, dynamic>? appearance, String? primary}) {
    final api = DemoApi._(
      config: {
        ...configJson(lms: null, languages: _languages),
        'site': _site('Kuzey Culture Centre'),
        'branding': {'logo_url': null, 'primary_color': primary ?? '#0E0D24'},
        'events': eventsConfigJson(),
        'appearance': ?appearance,
      },
    );
    Map<String, dynamic> event(
      int id,
      String title,
      String category,
      String image,
      int days, {
      String price = 'Free',
      bool venue = true,
      int? left,
    }) => {
      ...eventSummaryJson(
        id: id,
        title: title,
        daysAhead: days,
        venue: venue,
        online: !venue,
        priceLabel: price,
        spotsLeft: left,
        category: category,
      ),
      'image_url': demoImage(image),
    };
    api
      ..eventFilters = {
        'categories': [
          {'id': 'concerts', 'name': 'Concerts', 'count': 1},
          {'id': 'film', 'name': 'Film', 'count': 1},
          {'id': 'workshops', 'name': 'Workshops', 'count': 1},
          {'id': 'talks', 'name': 'Talks', 'count': 2},
        ],
        'first_date': null,
        'last_date': null,
      }
      ..events = [
        event(
          2,
          'Saturday Film Club: harbour classics',
          'Film',
          'event-film',
          3,
          left: 41,
        ),
        event(
          1,
          'Autumn Jazz Night',
          'Concerts',
          'event-jazz',
          6,
          price: 'From ₺350.00',
          left: 112,
        ),
        event(
          4,
          'Online talk: writing about your city',
          'Talks',
          'event-talk',
          8,
          venue: false,
        ),
        event(
          3,
          'Ceramics for beginners',
          'Workshops',
          'event-ceramics',
          10,
          price: '₺450.00',
          left: 4,
        ),
        event(
          5,
          'Online masterclass: the city at night',
          'Talks',
          'event-photo',
          14,
          price: '₺150.00',
          venue: false,
        ),
      ]
      ..tickets = [
        {
          ...ticketJson(
            code: 'K7QM4XP2HD9W',
            holder: 'Mona Aziz',
            daysAhead: 6,
          ),
          'event': event(
            1,
            'Autumn Jazz Night',
            'Concerts',
            'event-jazz',
            6,
            price: 'From ₺350.00',
          ),
          'ticket_type': {'id': 11, 'name': 'Front rows'},
          'price': {
            'is_free': false,
            'amount': '550.00',
            'sale_amount': null,
            'currency': 'TRY',
            'formatted': '₺550.00',
          },
          'can_cancel': false,
        },
      ];
    return api;
  }

  /// A local food bank (29).
  factory DemoApi.charity({Map<String, dynamic>? appearance, String? primary}) {
    final api = DemoApi._(
      config: {
        ...configJson(lms: null, languages: _languages),
        'site': _site('Bereket Food Bank'),
        'branding': {'logo_url': null, 'primary_color': primary ?? '#0E0D24'},
        'vertical': 'charity',
        'donations': donationsConfigJson(),
        'appearance': ?appearance,
      },
    );
    final parcels = campaignSummaryJson(
      imageUrl: demoImage('campaign-parcels'),
      endsAt: '2026-11-30T20:59:59Z',
    );
    api
      ..campaigns = [
        parcels,
        campaignSummaryJson(
          id: 2,
          title: 'School lunches for 200 children',
          summary:
              'A hot lunch every school day for children whose families '
              "can't pack one. ₺75 feeds a child for a day.",
          goal: '120000.00',
          raised: '37800.00',
          donorCount: 96,
          featured: false,
          imageUrl: demoImage('campaign-lunch'),
        ),
        campaignSummaryJson(
          id: 3,
          title: 'Warm coats for winter',
          summary: 'Every child at our centres went home with a warm coat.',
          goal: '40000.00',
          raised: '41250.00',
          donorCount: 158,
          status: 'closed',
          featured: false,
          imageUrl: demoImage('campaign-coats'),
          endsAt: '2026-03-01T20:59:59Z',
        ),
      ]
      ..campaign = {
        ...campaignJson(),
        ...parcels,
        'images': [
          {'url': demoImage('campaign-parcels'), 'alt': null},
        ],
        'html':
            '<p>Every winter, more families in our city come to our centres than in the rest of the year together.</p>'
            '<h3>What a parcel holds</h3>'
            '<ul><li>5 kg of rice and 3 kg of lentils</li><li>Oil, flour, tea and sugar</li></ul>'
            '<p>A parcel costs us ₺600 and feeds a family of four for about two weeks.</p>',
      };
    return api;
  }

  /// 103R A café whose home page was designed in Yallapp Studio: a hero
  /// with the café's photo, quick buttons, its dishes in its own cards and
  /// its rating.
  factory DemoApi.studioCafe() {
    final api = DemoApi.restaurant();
    api
      ..navigation = navigationJson(
        tabs: [
          navTabJson('t1', 'Home', 'home', {
            'type': 'page',
            'page_slug': 'home',
          }),
          navTabJson('t2', 'Cart', 'shopping_bag', {
            'type': 'screen',
            'screen': 'cart',
          }),
          navTabJson('t3', 'Orders', 'receipt_long', {
            'type': 'screen',
            'screen': 'orders',
          }),
          navTabJson('t4', 'Account', 'person', {
            'type': 'screen',
            'screen': 'account',
          }),
        ],
      )
      ..pages = {
        'home': {
          ...appPageJson(title: 'Home', showTitle: false, blocks: []),
          'studio': _studioCafe(),
        },
      };
    return api;
  }

  static Map<String, dynamic> _studioDish(
    int id,
    String title,
    String price,
    String image,
  ) => {
    'source': 'products',
    'id': '$id',
    'title': title,
    'subtitle': null,
    'image_url': demoImage(image),
    'price_label': price,
    'badge': null,
    'favorited': false,
    'action': {
      'type': 'item',
      'item': {'source': 'products', 'id': '$id'},
    },
  };

  static Map<String, dynamic> _studioCafe() => {
    'header': {
      'type': 'logo_actions',
      'title': 'Defne Café',
      'buttons': ['cart', 'account'],
      'background': '#FBF4EC',
      'color': '#3B1E10',
      'dark_background': '#1B120D',
      'dark_color': '#F6EFD9',
    },
    'background': '#FBF4EC',
    'dark_background': '#1B120D',
    'body': {
      'id': 'root',
      'type': 'column',
      'gap': 16,
      'padding': {'top': 6, 'bottom': 24},
      'children': [
        {
          'id': 'hero',
          'type': 'column',
          'radius': 26,
          'margin': {'start': 16, 'end': 16},
          'padding': {'top': 14, 'end': 14, 'bottom': 18, 'start': 14},
          'gap': 10,
          'gradient': {'from': '#C4622F', 'to': '#7A2E14', 'angle': 160},
          'children': [
            {
              'id': 'hero-image',
              'type': 'image',
              'image_url': demoImage('dish-breakfast'),
              'height': 120,
              'radius': 18,
            },
            {
              'id': 'hero-badge',
              'type': 'text',
              'text': 'Open until 23:00',
              'color': '#3B1E10',
              'background': '#F6C453',
              'radius': 999,
              'self_align': 'start',
              'padding': {'top': 4, 'end': 10, 'bottom': 4, 'start': 10},
              'font': {'size': 12, 'weight': 700},
            },
            {
              'id': 'hero-title',
              'type': 'text',
              'text': 'Breakfast all day, on its way to you',
              'color': '#FFFFFF',
              'font': {'size': 26, 'weight': 800},
              'motion': {'enter': 'slide_up', 'duration_ms': 300},
            },
            {
              'id': 'hero-cta',
              'type': 'button',
              'text': 'Order now',
              'icon': 'arrow_forward',
              'background': '#3B1E10',
              'color': '#FFFFFF',
              'radius': 14,
              'self_align': 'start',
              'motion': {'press': 'shrink'},
              'action': {'type': 'screen', 'screen': 'cart'},
            },
          ],
        },
        {
          'id': 'quick',
          'type': 'row',
          'gap': 10,
          'margin': {'start': 16, 'end': 16},
          'children': [
            for (final (id, icon, label) in [
              ('q-delivery', 'two_wheeler', 'Delivery'),
              ('q-pickup', 'storefront', 'Pickup'),
              ('q-later', 'schedule', 'Later'),
            ])
              {
                'id': id,
                'type': 'column',
                'width': 'fill',
                'gap': 6,
                'cross': 'center',
                'background': '#FFFFFF',
                'dark_background': '#2A1D16',
                'radius': 18,
                'shadow': 'light',
                'padding': {'top': 14, 'end': 8, 'bottom': 14, 'start': 8},
                'children': [
                  {
                    'id': '$id-icon',
                    'type': 'icon',
                    'icon': icon,
                    'icon_size': 26,
                    'color': '#B5552A',
                  },
                  {
                    'id': '$id-text',
                    'type': 'text',
                    'text': label,
                    'font': {'size': 14, 'weight': 700},
                  },
                ],
              },
          ],
        },
        {
          'id': 'popular-title',
          'type': 'text',
          'text': 'Popular this week',
          'margin': {'start': 16, 'end': 16},
          'font': {'size': 20, 'weight': 800},
        },
        {
          'id': 'popular',
          'type': 'items',
          'source': 'products',
          'layout': 'carousel',
          'margin': {'start': 16},
          'card': {
            'id': 'dish-card',
            'type': 'column',
            'width': 170,
            'gap': 6,
            'background': '#FFFFFF',
            'dark_background': '#2A1D16',
            'radius': 20,
            'shadow': 'light',
            'padding': {'top': 8, 'end': 8, 'bottom': 12, 'start': 8},
            'children': [
              {
                'id': 'dish-image',
                'type': 'image',
                'bind': 'image',
                'height': 110,
                'radius': 14,
              },
              {
                'id': 'dish-title',
                'type': 'text',
                'bind': 'title',
                'max_lines': 1,
                'font': {'size': 15, 'weight': 700},
              },
              {
                'id': 'dish-price',
                'type': 'text',
                'bind': 'price',
                'color': '#B5552A',
                'font': {'size': 14, 'weight': 800},
              },
            ],
          },
          'items': [
            _studioDish(53, 'Defne burger', '₺420', 'dish-burger'),
            _studioDish(51, 'Village breakfast', '₺380', 'dish-breakfast'),
            _studioDish(55, 'Lentil soup', '₺150', 'dish-soup'),
          ],
        },
        {
          'id': 'rating',
          'type': 'ratings',
          'rating': 4.8,
          'text': '4.8 · 1,240 reviews',
          'margin': {'start': 16, 'end': 16},
        },
      ],
    },
  };

  /// 104 A courier company in Cairo: the customer sends a parcel and follows
  /// it; its couriers see their jobs in the same app.
  factory DemoApi.delivery({bool courier = false}) {
    final api = DemoApi._(
      config: {
        ...configJson(lms: null, languages: _languages),
        'site': _site('Nile Express'),
        'branding': {'logo_url': null, 'primary_color': '#123A5C'},
        'delivery': {
          ...deliveryConfigJson(pricing: 'distance', tracking: 'stages'),
          'map': {'tiles_url': demoTilesUrl, 'attribution': null},
        },
      },
    );
    api.shipments = [
      shipmentJson(status: 'on_the_way'),
      shipmentJson(id: 2, status: 'delivered', withCourier: true),
    ];
    api.shipments[0]['timeline'] = [
      {'status': 'pending', 'at': '2026-10-28T09:40:00.000Z', 'note': null},
      {'status': 'assigned', 'at': '2026-10-28T09:45:00.000Z', 'note': null},
      {'status': 'picked_up', 'at': '2026-10-28T10:05:00.000Z', 'note': null},
      {'status': 'on_the_way', 'at': '2026-10-28T10:07:00.000Z', 'note': null},
    ];
    if (courier) {
      api.me = {
        ...userJson(),
        'roles': ['courier'],
      };
      api.courierJobs = {
        'active': [courierJobJson(status: 'picked_up')],
        'available': [courierJobJson(id: 2, status: 'pending', mine: false)],
        'done': [],
      };
    }
    return api;
  }

  /// The website's delivery story: Studio's delivery demo, Sahm Express
  /// (lib/demo/content.ts), with its look, its three services, prices by
  /// distance (E£30 and E£6 a km), cash only and live tracking. Hany's
  /// Leather in Nasr City sends S-1001 to Maadi (12.8 km, E£106.80), and
  /// Karim's motorbike is halfway. With [courier], Karim's courier app with
  /// the job waiting for a courier.
  /// [courierStage] moves that job along: `on_the_way` (Karim took it and is
  /// riding to Maadi) or `delivered` (it's in his Done list).
  factory DemoApi.sahm({
    bool courier = false,
    String courierStage = 'pending',
  }) {
    final api = DemoApi._(
      config: {
        ...configJson(lms: null, languages: _languages),
        'site': _site('Sahm Express'),
        'branding': {'logo_url': null, 'primary_color': '#1F6FB2'},
        'appearance': {
          'template': 'bold',
          'theme_mode': 'system',
          'user_can_change_mode': true,
          'secondary_color': '#F2B544',
          'font': 'Manrope',
          'corners': 'round',
          'cards': 'elevated',
        },
        'delivery': {
          ...deliveryConfigJson(card: false),
          'zones': const [],
          'max_distance_km': 60,
          'map': {'tiles_url': demoTilesUrl, 'attribution': null},
        },
      },
    );
    Map<String, dynamic> service(
      int id,
      String name,
      String description,
      String eta,
      String? extra,
    ) => {
      'id': id,
      'name': name,
      'description': description,
      'image_url': null,
      'extra_formatted': extra,
      'eta': eta,
    };
    api.deliveryServices = [
      service(
        1,
        'Same day',
        'Picked up within the hour, delivered before 10 pm.',
        '2 to 4 hours',
        null,
      ),
      service(
        2,
        'Express',
        'Straight from the pickup to the drop-off, no other stops.',
        'Within the hour',
        '+E£45.00',
      ),
      service(
        3,
        'Documents',
        'Papers and envelopes, signed for at the door.',
        'Within 4 hours',
        '+E£15.00',
      ),
    ];
    const pickup = {
      'address': 'Abbas El Akkad St, Nasr City',
      'details': "Hany's Leather, ground floor",
      'lat': 30.0561,
      'lng': 31.3301,
    };
    const dropoff = {
      'address': 'Road 9, Maadi',
      'details': 'Building 14, apartment 6',
      'lat': 29.9602,
      'lng': 31.2569,
    };
    const package = {'size': 'small', 'description': 'Leather wallet'};
    // The story's times: sent at 09:25, taken at 09:31, on the way at
    // 10:05 (UTC+3 on 28 October, Cairo's and the screenshots' time zone).
    api.shipments = [
      {
        ...shipmentJson(status: 'on_the_way'),
        'service': {'id': 1, 'name': 'Same day'},
        'pickup': pickup,
        'dropoff': dropoff,
        'recipient': {'name': 'Nour Samir', 'phone': '+201001234567'},
        'package': package,
        'distance_km': 12.8,
        'price_formatted': 'E£106.80',
        'courier_location': {
          'lat': 30.0034,
          'lng': 31.2898,
          'updated_at': '2026-10-28T07:18:00.000Z',
        },
        'timeline': [
          {'status': 'pending', 'at': '2026-10-28T06:25:00.000Z', 'note': null},
          {
            'status': 'assigned',
            'at': '2026-10-28T06:31:00.000Z',
            'note': null,
          },
          {
            'status': 'picked_up',
            'at': '2026-10-28T07:02:00.000Z',
            'note': null,
          },
          {
            'status': 'on_the_way',
            'at': '2026-10-28T07:05:00.000Z',
            'note': null,
          },
        ],
        'created_at': '2026-10-28T06:25:00.000Z',
      },
    ];
    if (courier) {
      api.me = {
        ...userJson(),
        'roles': ['courier'],
      };
      final job = <String, dynamic>{
        ...courierJobJson(
          status: courierStage,
          collect: 'E£106.80',
          mine: courierStage != 'pending',
        ),
        'service': 'Same day',
        'pickup': pickup,
        'dropoff': dropoff,
        'sender': {'name': "Hany's Leather", 'phone': null},
        'recipient': {'name': 'Nour Samir', 'phone': null},
        'package': package,
        'distance_km': 12.8,
        'timeline': [
          {'status': 'pending', 'at': '2026-10-28T06:25:00.000Z', 'note': null},
        ],
        'created_at': '2026-10-28T06:25:00.000Z',
      };
      final stages = ['picked_up', 'on_the_way', 'delivered'];
      final upTo = stages.indexOf(courierStage);
      job['timeline'] = [
        ...(job['timeline'] as List),
        for (var i = 0; i <= upTo; i++)
          {
            'status': stages[i],
            'at': '2026-10-28T0${7 + i}:1$i:00.000Z',
            'note': null,
          },
      ];
      api.courierJobs = {
        'active': courierStage == 'pending' || courierStage == 'delivered'
            ? []
            : [job],
        'available': courierStage == 'pending' ? [job] : [],
        'done': courierStage == 'delivered' ? [job] : [],
      };
    }
    return api;
  }

  /// Yallapp Studio's food delivery demo (Sofra Eats, as on /demo/studio):
  /// three restaurants, a menu, and an order on its way.
  factory DemoApi.food() {
    final api = DemoApi._(
      config: {
        ...configJson(lms: null, languages: _languages),
        'site': _site('Sofra Eats'),
        'branding': {'logo_url': null, 'primary_color': '#D2552B'},
        'food': {
          ...foodConfigJson(card: false),
          'cuisines': [
            {'id': 'egyptian', 'name': 'Egyptian'},
            {'id': 'grill', 'name': 'Grill'},
            {'id': 'pizza', 'name': 'Pizza'},
            {'id': 'desserts', 'name': 'Desserts'},
          ],
          'map': {'tiles_url': demoTilesUrl, 'attribution': null},
        },
      },
    );
    Map<String, dynamic> place(
      int id,
      String name,
      String logo,
      List<String> cuisines,
      int minutes,
      String fee,
      double rating,
      int count,
    ) => {
      ...restaurantSummaryJson(id: id, name: name),
      'logo_url': demoImage(logo),
      'cuisines': cuisines,
      'delivery_minutes': minutes,
      'delivery_fee_formatted': fee,
      'rating': rating,
      'ratings_count': count,
    };
    api.restaurants = [
      place(
        1,
        'Bayt El Koshary',
        'dish-soup',
        ['Egyptian', 'Desserts'],
        25,
        'E£25.00',
        4.7,
        238,
      ),
      place(
        2,
        'Sahara Grill',
        'dish-burger',
        ['Grill'],
        40,
        'E£25.00',
        4.6,
        164,
      ),
      place(
        3,
        'Forno Zamalek',
        'dish-cheesecake',
        ['Pizza', 'Desserts'],
        35,
        'E£25.00',
        4.8,
        97,
      ),
    ];
    Map<String, dynamic> dish(
      int id,
      String name,
      String text,
      String price,
      String image, {
      bool popular = false,
    }) => {
      'id': id,
      'name': name,
      'description': text,
      'image_url': demoImage(image),
      'price': price,
      'price_formatted': 'E£$price',
      'available': true,
      'popular': popular,
      'choice_groups': <Object>[],
    };
    api.restaurantMenus = {
      1: {
        ...restaurantJson(),
        ...api.restaurants[0],
        'description': 'Koshary, liver sandwiches and rice pudding, the way they are made at home.',
        'menu': [
          {
            'id': 1,
            'name': 'Mains',
            'dishes': [
              dish(
                2,
                'Koshary',
                'Rice, lentils, pasta, chickpeas, crispy onions and spicy tomato sauce.',
                '55.00',
                'dish-soup',
                popular: true,
              ),
              dish(
                3,
                'Liver sandwich',
                'Alexandrian liver with chili and garlic, in a baladi bread.',
                '35.00',
                'dish-wrap',
              ),
              dish(
                4,
                'Lentil soup',
                'With lemon and crispy bread.',
                '30.00',
                'dish-soup',
              ),
            ],
          },
          {
            'id': 5,
            'name': 'Desserts',
            'dishes': [
              dish(
                6,
                'Rice pudding',
                'Baked, with nuts on top.',
                '25.00',
                'dish-cheesecake',
              ),
            ],
          },
        ],
      },
    };
    final order = foodOrderJson(status: 'on_the_way', withCourier: true);
    api.foodOrders = [
      {
        ...order,
        'reference': 'F-1048',
        'restaurant': {
          ...(order['restaurant'] as Map<String, dynamic>),
          'name': 'Bayt El Koshary',
          'logo_url': demoImage('dish-soup'),
        },
        'courier': {'name': 'Karim Hassan', 'phone': '+201112223334'},
        // Karim on his way to Cairo Tower.
        'courier_location': {
          'lat': 30.0378,
          'lng': 31.2331,
          'updated_at': '2026-10-28T10:12:00.000Z',
        },
        'timeline': [
          {'status': 'placed', 'at': '2026-10-28T09:40:00.000Z', 'note': null},
          {
            'status': 'accepted',
            'at': '2026-10-28T09:42:00.000Z',
            'note': null,
          },
          {'status': 'ready', 'at': '2026-10-28T09:58:00.000Z', 'note': null},
          {
            'status': 'picked_up',
            'at': '2026-10-28T10:03:00.000Z',
            'note': null,
          },
          {
            'status': 'on_the_way',
            'at': '2026-10-28T10:04:00.000Z',
            'note': null,
          },
        ],
      },
    ];
    return api;
  }

  /// Yallapp Studio's rides demo (Masar Rides, as on /demo/studio): the
  /// fares before asking, a ride on its way, and a driver with an offer.
  factory DemoApi.rides({bool driver = false}) {
    final api = DemoApi._(
      config: {
        ...configJson(lms: null, languages: _languages),
        'site': _site('Masar Rides'),
        'branding': {'logo_url': null, 'primary_color': '#14857A'},
        'rides': {
          ...ridesConfigJson(card: false),
          'vehicle_types': [
            vehicleTypeJson(),
            vehicleTypeJson(id: 2, name: 'Comfort', icon: 'local_taxi'),
            vehicleTypeJson(
              id: 3,
              name: 'Van',
              icon: 'airport_shuttle',
              seats: 7,
            ),
          ],
          'map': {'tiles_url': demoTilesUrl, 'attribution': null},
        },
      },
    );
    Map<String, dynamic> option(
      int id,
      String name,
      String icon,
      int seats,
      String fare,
      int? minutes,
    ) => {
      'vehicle_type': vehicleTypeJson(
        id: id,
        name: name,
        icon: icon,
        seats: seats,
      ),
      'fare': fare,
      'fare_formatted': 'E£$fare',
      'available': minutes != null,
      'pickup_minutes': minutes,
    };
    api.rideEstimate = {
      ...rideEstimateJson(),
      'distance_km': 6.8,
      'minutes': 17,
      'options': [
        option(1, 'Economy', 'directions_car', 4, '79.00', 3),
        option(2, 'Comfort', 'local_taxi', 4, '110.00', 6),
        option(3, 'Van', 'airport_shuttle', 7, '150.00', 11),
      ],
    };
    api.rides = [rideJson(status: 'accepted')];
    if (driver) {
      api.me = {
        ...userJson(),
        'roles': ['driver'],
      };
      api.driver = driverJson(online: true);
      api.driverOffers = [
        driverRideJson(
          id: 7,
          status: 'searching',
          offerExpiresAt: DateTime.now()
              .add(const Duration(seconds: 14))
              .toUtc()
              .toIso8601String(),
        ),
      ];
    }
    return api;
  }

  /// 110.5 Yallapp Studio's live taxi demo (Lamha Taxi): the map with the
  /// free taxis around the rider, a taxi on its way, and a driver online on
  /// the map with an offer. The map's tiles are drawn (map_tiles.dart).
  /// The website's rides story also shows the ride on board ([onBoard]:
  /// on the way to Cairo Tower, which the rider can share, with the
  /// emergency button) and the driver's week ([earnings]: no offer, and
  /// no share for the company, as the demo has none).
  factory DemoApi.taxi({
    bool driver = false,
    bool ride = true,
    bool onBoard = false,
    bool earnings = false,
  }) {
    final types = [
      vehicleTypeJson(name: 'Taxi', icon: 'local_taxi'),
      vehicleTypeJson(id: 2, name: 'Comfort', icon: 'directions_car'),
      vehicleTypeJson(id: 3, name: 'XL', icon: 'airport_shuttle', seats: 6),
    ];
    final api = DemoApi._(
      config: {
        ...configJson(lms: null, languages: _languages),
        'site': _site('Lamha Taxi'),
        'branding': {'logo_url': null, 'primary_color': '#1C2541'},
        'rides': {
          ...ridesConfigJson(card: false),
          'vehicle_types': types,
          'map': {'tiles_url': null, 'attribution': null},
        },
        'taxi': {
          'map': {
            'provider': 'osm',
            'tiles_url': demoTilesUrl,
            'attribution': null,
            'search': true,
            'routes': true,
          },
          'live': null,
          'nearby_every_seconds': 5,
        },
      },
    );
    Map<String, dynamic> taxi(
      String key,
      double lat,
      double lng,
      int heading,
      int type,
    ) => {
      'driver_key': key,
      'lat': lat,
      'lng': lng,
      'heading': heading,
      'vehicle_type_id': type,
    };
    api.nearbyTaxis = [
      taxi('d1', 30.0478, 31.2392, 90, 1),
      taxi('d2', 30.0421, 31.2371, 0, 1),
      taxi('d3', 30.0503, 31.2341, 180, 2),
      taxi('d4', 30.0395, 31.2418, 270, 1),
      taxi('d5', 30.0532, 31.2415, 90, 3),
      taxi('d6', 30.0448, 31.2455, 0, 1),
      taxi('d7', 30.0369, 31.2349, 90, 2),
    ];
    Map<String, dynamic> option(int id, String fare, int minutes) => {
      'vehicle_type': types[id - 1],
      'fare': fare,
      'fare_formatted': 'E£$fare',
      'available': true,
      'pickup_minutes': minutes,
    };
    api.rideEstimate = {
      ...rideEstimateJson(),
      'distance_km': 6.4,
      'minutes': 16,
      'options': [
        option(1, '85.00', 2),
        option(2, '118.00', 4),
        option(3, '160.00', 7),
      ],
    };
    final accepted = rideJson(status: onBoard ? 'in_progress' : 'accepted');
    final now = DateTime.now();
    String ago(int minutes) =>
        now.subtract(Duration(minutes: minutes)).toUtc().toIso8601String();
    api.rides = [
      if (ride)
        {
          ...accepted,
          // On board: picked up at Tahrir Square, on the bridge to Zamalek.
          if (onBoard) ...{
            'created_at': ago(12),
            'timeline': [
              {'status': 'searching', 'at': ago(12), 'note': null},
              {'status': 'accepted', 'at': ago(12), 'note': null},
              {'status': 'arrived', 'at': ago(8), 'note': null},
              {'status': 'in_progress', 'at': ago(6), 'note': null},
            ],
          },
          'vehicle_type': {'id': 1, 'name': 'Taxi', 'icon': 'local_taxi'},
          'pickup': {
            'address': 'Tahrir Square',
            'details': null,
            'lat': 30.0444,
            'lng': 31.2357,
          },
          'dropoff': {
            'address': 'Cairo Tower, Zamalek',
            'details': null,
            'lat': 30.0459,
            'lng': 31.2243,
          },
          'fare': '85.00',
          'fare_formatted': 'E£85.00',
          'driver': {
            ...(accepted['driver'] as Map<String, dynamic>),
            'name': 'Hany Saeed',
            'rating': 4.9,
            'car': {
              'model': 'Compact sedan',
              'color': 'White',
              'plate': 'TX 4821',
            },
          },
          'driver_location': {
            'lat': onBoard ? 30.0444 : 30.0479,
            'lng': onBoard ? 31.2300 : 31.2398,
            'heading': onBoard ? 280 : 200,
            'updated_at': now.toUtc().toIso8601String(),
          },
          'pickup_minutes': onBoard ? null : 3,
        },
    ];
    api.taxiRoute = {
      'distance_km': 2.1,
      'minutes': 9,
      'points': [
        [30.0444, 31.2357],
        [30.0437, 31.2330],
        [30.0452, 31.2262],
        [30.0459, 31.2243],
      ],
    };
    if (driver) {
      api.me = {
        ...userJson(),
        'roles': ['driver'],
      };
      api.driver = {
        ...driverJson(online: true),
        'name': 'Hany Saeed',
        'vehicle_type': {'id': 1, 'name': 'Taxi'},
        'car': {'model': 'Compact sedan', 'color': 'White', 'plate': 'TX 4821'},
        if (earnings) 'today': {'rides': 9, 'earned_formatted': 'E£812.00'},
      };
      if (earnings) {
        // Cash only, and the demo company takes no share of the fares.
        const days = [
          ('2026-10-28', 9, '812.00'),
          ('2026-10-27', 11, '968.00'),
          ('2026-10-26', 8, '705.00'),
          ('2026-10-25', 12, '1,094.00'),
          ('2026-10-24', 10, '890.00'),
          ('2026-10-23', 7, '618.00'),
          ('2026-10-22', 9, '779.00'),
        ];
        api.driverEarnings = {
          'rides': 66,
          'fares_formatted': 'E£5,866.00',
          'cash_formatted': 'E£5,866.00',
          'company_share_formatted': 'E£0.00',
          'earned_formatted': 'E£5,866.00',
          'days': [
            for (final (date, rides, earned) in days)
              {'date': date, 'rides': rides, 'earned_formatted': 'E£$earned'},
          ],
        };
        return api;
      }
      final offer = driverRideJson(
        id: 7,
        status: 'searching',
        offerExpiresAt: DateTime.now()
            .add(const Duration(seconds: 14))
            .toUtc()
            .toIso8601String(),
      );
      api.driverOffers = [
        {
          ...offer,
          'vehicle_type': {'id': 1, 'name': 'Taxi', 'icon': 'local_taxi'},
          'pickup': {
            'address': 'Talaat Harb Street',
            'details': null,
            'lat': 30.0489,
            'lng': 31.2401,
          },
          'dropoff': {
            'address': 'Garden City',
            'details': null,
            'lat': 30.0375,
            'lng': 31.2315,
          },
        },
      ];
    }
    return api;
  }

  /// 110.5 Yallapp Studio's school demo (Nakhla School): Lina's day, her
  /// homework, and her class teacher taking attendance in the Classroom tab.
  /// The website's school story also shows her mother's Parent tab, the
  /// bus coming on the map ([map]: the drawn tiles), the fees, Ms. Mona's
  /// payslip and the library, with the demo's own people and places
  /// (lib/demo/school.ts, school-bus-library.ts, school-life.ts).
  factory DemoApi.school({bool map = false}) {
    final api = DemoApi._(
      config: {
        ...configJson(lms: null, languages: _languages),
        'site': _site('Nakhla School'),
        'branding': {'logo_url': null, 'primary_color': '#1F4E79'},
        'school': {
          ...schoolConfigJson(),
          'term': {
            'name': 'Term 1',
            'starts_on': '2026-09-20',
            'ends_on': '2027-01-21',
          },
          if (map) 'map': {'tiles_url': demoTilesUrl, 'attribution': null},
        },
      },
    );
    Map<String, dynamic> student(int id, String name, String klass) => {
      ...schoolStudentJson(id: id, name: name, className: klass),
      'code': 'NS-${1000 + id * 7}',
      'class_id': klass == 'Grade 5 A' ? 2 : 1,
    };
    final lina = student(11, 'Lina Haddad', 'Grade 5 A');
    final adam = student(12, 'Adam Haddad', 'Grade 3 B');
    api.me = {
      ...userJson(),
      'name': 'Rania Haddad',
      'roles': ['student', 'parent', 'teacher'],
    };
    api.schoolMe = {
      'name': 'Rania Haddad',
      'roles': ['student', 'parent', 'teacher'],
      'students': [lina, adam],
    };
    const day = [
      ('08:00', '08:45', 'Maths', 'Mona Saleh', '12'),
      ('08:50', '09:35', 'Arabic', 'Tarek Adel', '12'),
      ('09:50', '10:35', 'English', 'Daniel Brooks', '12'),
      ('10:40', '11:25', 'Science', 'Youssef Kamal', '21'),
      ('11:45', '12:30', 'Art', 'Heba Mansour', '23'),
    ];
    api.timetable = {
      'days': [
        // Every day, so "today" always has its lessons in the screenshot.
        for (var weekday = 1; weekday <= 7; weekday++)
          {
            'weekday': weekday,
            'lessons': [
              for (final (i, (starts, ends, subject, teacher, room))
                  in day.indexed)
                {
                  'id': weekday * 10 + i,
                  'starts': starts,
                  'ends': ends,
                  'subject': subject,
                  'class_id': 2,
                  'class_name': 'Grade 5 A',
                  'teacher_name': teacher,
                  'room': room,
                },
            ],
          },
      ],
    };
    String dueIn(int days) => DateTime.now()
        .add(Duration(days: days))
        .toIso8601String()
        .substring(0, 10);
    Map<String, dynamic> homework(
      int id,
      String subject,
      String title,
      String text,
      int due,
      String teacher, {
      Map<String, dynamic>? submission,
    }) => {
      'id': id,
      'subject': subject,
      'title': title,
      'text': text,
      'due_on': dueIn(due),
      'attachments': <Map<String, dynamic>>[],
      'teacher_name': teacher,
      'submission': submission,
    };
    api.homeworkDue = [
      homework(
        21,
        'English',
        'My weekend in five sentences',
        'Write five sentences about your weekend. Use the past tense.',
        1,
        'Daniel Brooks',
      ),
      homework(
        22,
        'Science',
        'Plant cells worksheet',
        'Label the parts of the plant cell and write one line about what each part does.',
        2,
        'Youssef Kamal',
      ),
      homework(
        23,
        'Arabic',
        'Read the story on pages 30 to 34',
        'Read it aloud at home and answer the three questions at the end.',
        3,
        'Tarek Adel',
      ),
    ];
    api.homeworkDone = [
      homework(
        20,
        'Maths',
        'Fractions: exercises 1 to 10',
        'Page 42 of your book. Show how you worked out each one.',
        -2,
        'Mona Saleh',
        submission: {
          'text': "Done, it's in my book.",
          'file': null,
          'submitted_at': DateTime.now()
              .subtract(const Duration(days: 3))
              .toUtc()
              .toIso8601String(),
          'late': false,
          'mark': '9/10',
          'feedback': 'Very good. Look at number 7 again.',
        },
      ),
    ];
    api.studentFees = {
      'currency': 'EGP',
      'due_formatted': 'E£350.00',
      'can_pay': true,
      'items': [
        {
          ...schoolFeeJson(id: 41),
          'title': 'Science museum trip',
          'amount': '350.00',
          'amount_formatted': 'E£350.00',
          'due_on': dueIn(7),
        },
        {
          ...schoolFeeJson(id: 42, status: 'paid'),
          'title': 'Term 1 fees',
          'amount': '45000.00',
          'amount_formatted': 'E£45,000.00',
          'paid_by': 'office',
        },
      ],
    };
    api.announcements = [
      {
        'id': 51,
        'title': "Parents' evening on Thursday",
        'body': "Teachers will meet parents in the classrooms from 17:00 to 19:30. Your child's timetable shows which room to go to.",
        'audience': 'school',
        'class_name': null,
        'author': 'Nakhla School',
        'created_at': DateTime.now()
            .subtract(const Duration(hours: 2))
            .toUtc()
            .toIso8601String(),
      },
      {
        'id': 52,
        'title': 'Bring a ruler and a protractor',
        'body': 'We start angles in Maths this week. Please bring a ruler and a protractor to every Maths lesson.',
        'audience': 'class',
        'class_name': 'Grade 5 A',
        'author': 'Mona Saleh',
        'created_at': DateTime.now()
            .subtract(const Duration(hours: 3))
            .toUtc()
            .toIso8601String(),
      },
    ];
    final names = [
      'Lina Haddad',
      'Omar Khalil',
      'Farida Nabil',
      'Ziad Samir',
      'Malak Hosny',
      'Yassin Fawzy',
    ];
    final marks = ['present', 'present', 'present', 'absent', 'late', null];
    api.classAttendance = {
      'class_id': 2,
      'date': DateTime.now().toIso8601String().substring(0, 10),
      'students': [
        for (final (i, name) in names.indexed)
          {
            'student': student(11 + i * 2, name, 'Grade 5 A'),
            'status': marks[i],
            'note': null,
          },
      ],
    };
    api.classroomMe = {
      'name': 'Mona Saleh',
      'photo_url': null,
      'classes': [
        {
          'id': 2,
          'name': 'Grade 5 A',
          'student_count': 6,
          'subjects': [
            {'id': 3, 'name': 'Maths'},
          ],
          'class_teacher': true,
        },
        {
          'id': 3,
          'name': 'Grade 5 B',
          'student_count': 5,
          'subjects': [
            {'id': 3, 'name': 'Maths'},
          ],
          'class_teacher': false,
        },
      ],
      'today': [
        {
          ...(api.timetable['days'] as List).first['lessons'].first
              as Map<String, dynamic>,
        },
      ],
    };
    _nakhlaFamily(api, lina, adam, dueIn);
    return api;
  }

  /// The website's school story: Rania's Parent tab with Lina's day, the
  /// morning bus a few minutes from their stop, Ms. Mona's payslip and the
  /// school's library, as Nakhla School's demo has them.
  static void _nakhlaFamily(
    DemoApi api,
    Map<String, dynamic> lina,
    Map<String, dynamic> adam,
    String Function(int days) dueIn,
  ) {
    final today = dueIn(0);
    String at(int hour, int minute) => DateTime(
      DateTime.now().year,
      DateTime.now().month,
      DateTime.now().day,
      hour,
      minute,
    ).toUtc().toIso8601String();
    api.parentMe = {
      'name': 'Rania Haddad',
      'children': [
        {...lina, 'slips_waiting': 1},
        {...adam, 'slips_waiting': 0},
      ],
      'messages': true,
      'slips_waiting': 1,
    };
    final stops = [
      {
        'id': 1,
        'name': 'Corniche, Dar El Salam',
        'lat': 29.9786,
        'lng': 31.2387,
        'time': '07:00',
        'passed': true,
      },
      {
        'id': 2,
        'name': 'Victoria Square',
        'lat': 29.9668,
        'lng': 31.2502,
        'time': '07:10',
        'passed': true,
      },
      {
        'id': 3,
        'name': 'Road 9, Maadi',
        'lat': 29.9602,
        'lng': 31.2569,
        'time': '07:20',
        'passed': false,
      },
    ];
    api.studentBus = {
      'items': [
        {
          'trip': 'morning',
          'route': {'id': 1, 'name': 'Route 1, Maadi', 'plate': 'ن ق ص 2741'},
          'stop': stops.last,
          'stops': stops,
          'run': {
            'id': 70,
            'status': 'running',
            'started_at': at(6, 55),
            'ended_at': null,
            'bus': {'lat': 29.9641, 'lng': 31.2531, 'updated_at': at(7, 15)},
            'eta_minutes': 4,
            'distance_m': 900,
            'student': {'status': null, 'boarded_at': null, 'off_at': null},
          },
        },
      ],
    };
    api.childDay = {
      'date': today,
      'student': lina,
      'day_off': null,
      'checkin': {
        'date': today,
        'state': 'in',
        'in_at': at(7, 46),
        'in_time': '07:46',
        'in_method': 'qr',
        'out_at': null,
        'out_time': null,
        'out_method': null,
        'late': false,
        'left_early': false,
        'corrections': [],
      },
      'lessons': [
        for (final lesson
            in ((api.timetable['days'] as List).first['lessons'] as List).take(
              3,
            ))
          lesson,
      ],
      'homework': {
        'due_count': 2,
        'items': [for (final h in api.homeworkDue.take(2)) h],
      },
      'grades': [
        {
          'assessment_id': 31,
          'subject': 'Maths',
          'title': 'Fractions quiz',
          'kind': 'quiz',
          'date': dueIn(-3),
          'score': 9,
          'max_score': 10,
        },
      ],
      'behaviour': {
        'points': 6,
        'positive_count': 3,
        'negative_count': 0,
        'latest': null,
      },
      'bus': api.studentBus['items'],
      'loans': [
        {
          'id': 5,
          'title': "Charlotte's Web",
          'due_on': dueIn(7),
          'overdue': false,
        },
      ],
      'reports': {'count': 1, 'latest_at': at(9, 0)},
      'fees': {'currency': 'EGP', 'due_count': 1, 'due_formatted': 'E£350.00'},
      'slips_waiting': 1,
      'excuse': null,
      'pickup': {
        'people': 2,
        'today': {
          'date': today,
          'name': 'Samir Haddad',
          'relation': 'Grandfather',
          'phone': null,
          'note': null,
          'written_by': 'Rania Haddad',
          'created_at': at(6, 30),
        },
      },
      'events': [],
      'exams': [],
    };
    Map<String, dynamic> money(String amount, String formatted) => {
      'amount': amount,
      'amount_formatted': formatted,
    };
    final month = dueIn(0).substring(0, 7);
    api.payslips = [
      {
        'id': 42,
        'number': 'PS-$month-42',
        'month': month,
        'currency': 'EGP',
        'name': 'Mona Saleh',
        'job_title': "Maths teacher, Grade 5 A's class teacher",
        'department': 'Primary',
        'base': money('16500.00', 'E£16,500.00'),
        'allowances': [
          {'name': 'Transport', ...money('800.00', 'E£800.00')},
        ],
        'bonuses': [
          {
            'kind': 'bonus',
            'source': 'office',
            'label': 'Bus duty',
            'count': null,
            ...money('600.00', 'E£600.00'),
          },
        ],
        'deductions': [
          {
            'kind': 'advance',
            'source': 'advance',
            'label': 'Advance, instalment 1 of 3',
            'count': null,
            ...money('1000.00', 'E£1,000.00'),
          },
        ],
        'gross': money('17900.00', 'E£17,900.00'),
        'total_deductions': money('1000.00', 'E£1,000.00'),
        'net': money('16900.00', 'E£16,900.00'),
        'paid': money('16900.00', 'E£16,900.00'),
        'left': money('0.00', 'E£0.00'),
        'status': 'paid',
        'payments': [
          {
            'method': 'bank',
            'paid_on': today,
            'note': null,
            ...money('16900.00', 'E£16,900.00'),
          },
        ],
        'attendance': {
          'working_days': 21,
          'present': 20,
          'late': 1,
          'left_early': 0,
          'absent': 0,
          'excused': 0,
          'leave': 1,
        },
        'note': null,
        'issued_at': at(10, 0),
        'pdf_url': 'https://yallapp.test/a/app/payslips/42/pdf?lang=en&expires=1&sig=x',
      },
    ];
    api.salaryAdvances = [];
    Map<String, dynamic> book(
      int id,
      String title,
      String author,
      String category,
      String language, {
      int copies = 2,
      int available = 1,
      bool ebook = false,
    }) => {
      'id': id,
      'title': title,
      'author': author,
      'cover_url': null,
      'isbn': null,
      'shelf': 'A$id',
      'category': category,
      'language': language,
      'copies': copies,
      'available': available,
      'waiting': available == 0 ? 1 : 0,
      'ebook': ebook,
    };
    api.libraryBooks = {
      'page': 1,
      'per_page': 20,
      'total': 5,
      'total_pages': 1,
      'items': [
        book(
          1,
          'The Little Prince',
          'Antoine de Saint-Exupéry',
          'Stories',
          'English',
          ebook: true,
        ),
        book(
          2,
          'Kalila wa Dimna',
          'Ibn al-Muqaffa',
          'Stories',
          'Arabic',
          copies: 3,
          available: 2,
        ),
        book(
          3,
          'Atlas of Egypt',
          'Nakhla School',
          'Geography',
          'Arabic',
          copies: 1,
          available: 0,
        ),
        book(
          4,
          "Charlotte's Web",
          'E. B. White',
          'Stories',
          'English',
          copies: 1,
          available: 0,
        ),
        book(
          5,
          'Science for Young Minds',
          'Nakhla School',
          'Science',
          'English',
          available: 2,
        ),
      ],
      'categories': ['Geography', 'Science', 'Stories'],
    };
  }

  /// 115.15 Zad, Studio's multi-vendor demo: its home as the platform
  /// makes it (test/support/zad_demo_home.json), its places and their
  /// menus from zad.dart (the screen's providers), and the Fathys' groceries
  /// on their way with Zad's courier on the drawn map.
  factory DemoApi.zad() {
    Map<String, dynamic> egp(String amount) => {
      'amount': amount,
      'formatted': 'EGP $amount',
    };
    final api = DemoApi._(
      config: {
        ...configJson(lms: null, languages: _languages),
        'site': _site('Zad'),
        'branding': {'logo_url': null, 'primary_color': '#1E6B52'},
        'appearance': {
          'template': 'bold',
          'theme_mode': 'light',
          'user_can_change_mode': true,
          'secondary_color': '#F2A93B',
          'font': 'Outfit',
          'corners': 'soft',
          'cards': null,
        },
        'delivery': {
          ...deliveryConfigJson(),
          'map': {'tiles_url': demoTilesUrl, 'attribution': null},
        },
        'market': {
          'country': 'EG',
          'currency': 'EGP',
          'timezone': 'Africa/Cairo',
          'kinds': ['restaurant', 'grocery'],
          'payment': {'cash': true, 'card': true},
          'map': {'tiles_url': demoTilesUrl, 'attribution': null},
        },
      },
    );
    final home = jsonDecode(
      File('test/support/zad_demo_home.json').readAsStringSync(),
    );
    api
      ..me = {...userJson(), 'name': 'Mona Fathy'}
      ..navigation = navigationJson(
        tabs: [
          navTabJson('t1', 'Home', 'home', {
            'type': 'page',
            'page_slug': 'home',
          }),
          navTabJson('t2', 'Search', 'search', {
            'type': 'screen',
            'screen': 'search',
          }),
          navTabJson('t3', 'Orders', 'receipt_long', {
            'type': 'screen',
            'screen': 'food_orders',
          }),
          navTabJson('t4', 'Club', 'workspace_premium', {
            'type': 'screen',
            'screen': 'club',
          }),
          navTabJson('t5', 'Account', 'person', {
            'type': 'screen',
            'screen': 'account',
          }),
        ],
      )
      ..pages = {
        'home': {
          ...appPageJson(title: 'Home', showTitle: false, blocks: []),
          'studio': home,
        },
      };
    // Friday lunch: ordered at 13:05, Cairo time (the shots run on Istanbul's).
    final now = DateTime.now();
    final placed = DateTime(now.year, now.month, now.day, 14, 5);
    String ago(int minutes) =>
        placed.add(Duration(minutes: minutes)).toUtc().toIso8601String();
    Map<String, dynamic> line(
      int id,
      String name,
      num quantity,
      String unit,
      String price,
      String total,
    ) => {
      ...marketOrderLineJson(productId: id, name: name, quantity: quantity),
      'unit': unit,
      'unit_price': egp(price),
      'total': egp(total),
    };
    api.marketOrders[1207] = {
      ...marketOrderJson(id: 1207, status: 'on_the_way'),
      'reference': 'Z-1207',
      'vendor': {
        ...marketVendorSummaryJson(id: 3, kind: 'grocery'),
        'name': 'Zad Market',
        'categories': const <String>[],
        'delivery_minutes': {'min': 25, 'max': 40},
        'delivery_fee': egp('0.00'),
      },
      'lines': [
        line(31, 'Red apples', 1.5, 'kg', '90.00', '135.00'),
        line(35, 'Tomatoes', 2, 'kg', '18.00', '36.00'),
        line(38, 'Baladi bread, 5 loaves', 2, 'item', '10.00', '20.00'),
        line(37, 'Lemons', 0.5, 'kg', '40.00', '20.00'),
      ],
      'price': [
        {'kind': 'items', 'label': 'Items', 'amount': egp('211.00')},
        {'kind': 'delivery', 'label': 'Delivery', 'amount': egp('0.00')},
        {'kind': 'total', 'label': 'Total', 'amount': egp('211.00')},
      ],
      'total': egp('211.00'),
      'payment': {'method': 'cash', 'status': 'unpaid', 'wallet_used': null},
      'eta': ago(36),
      'created_at': ago(0),
      'timeline': [
        {'status': 'placed', 'at': ago(0)},
        {'status': 'accepted', 'at': ago(2)},
        {'status': 'ready', 'at': ago(16)},
        {'status': 'on_the_way', 'at': ago(19)},
      ],
      'tracking': {
        'mode': 'map',
        'courier': {
          'name': 'Karim Adel',
          'photo_url': null,
          'vehicle': 'Motorbike',
        },
        'position': {'lat': 30.0548, 'lng': 31.2195},
        'updated_at': ago(23),
        'route': const [],
      },
    };
    return api;
  }

  /// 110.5 Yallapp Studio's academy with many teachers (Rawaq Academy):
  /// the teachers, a teacher's page, and a teacher's own tab.
  factory DemoApi.teachers({bool arabic = false}) {
    final api = DemoApi._(
      arabic: arabic,
      config: {
        ...configJson(qna: true, orders: true, languages: _languages),
        'site': _site('Rawaq Academy'),
        'branding': {'logo_url': null, 'primary_color': '#2E5E4E'},
        'vertical': 'instructors',
        'instructors': {'applications': true, 'timezone': 'Africa/Cairo'},
      },
    );
    Map<String, dynamic> teacher(
      int id,
      String name,
      String headline,
      List<String> subjects,
      double rating,
      int ratings,
      int courses, {
      bool featured = false,
    }) => {
      'id': id,
      'name': name,
      'avatar_url': null,
      'headline': headline,
      'subjects': subjects,
      'rating': rating,
      'rating_count': ratings,
      'course_count': courses,
      'featured': featured,
    };
    api.teachers = [
      teacher(
        1,
        'Deniz Kaya',
        'A product designer who has worked on banking and travel apps for ten years.',
        ['UX design', 'Prototyping'],
        4.9,
        214,
        1,
        featured: true,
      ),
      teacher(
        2,
        'Hannah Clarke',
        'An English teacher who has taught adults at work for twelve years.',
        ['English', 'Speaking'],
        4.8,
        167,
        1,
        featured: true,
      ),
      teacher(
        3,
        'Omar Farouk',
        'Ran a family shop for fifteen years before he started teaching.',
        ['Excel', 'Small business'],
        4.7,
        302,
        2,
      ),
      teacher(
        4,
        'Yasmin Adel',
        'Plans social media for cafés, shops and clinics.',
        ['Social media', 'Marketing'],
        4.8,
        96,
        1,
      ),
      teacher(
        5,
        'Emre Aydın',
        'A photographer who shoots for small shops and their websites.',
        ['Photography', 'Product photos'],
        4.6,
        58,
        1,
      ),
      teacher(
        6,
        'Mert Şahin',
        'A data analyst who likes short code and clear charts.',
        ['Python', 'Data analysis'],
        4.9,
        121,
        1,
      ),
      teacher(
        7,
        'Salma Nasser',
        'Teaches Arabic to beginners of every age.',
        ['Arabic', 'Beginners'],
        4.8,
        74,
        1,
      ),
    ];
    api.teacherSubjects = [
      'Arabic',
      'Data analysis',
      'English',
      'Excel',
      'Marketing',
      'Photography',
      'Python',
      'UX design',
    ];
    api.teacher = {
      ...api.teachers.first,
      'bio': 'A product designer who has worked on banking and travel apps for ten years.\nTeaches design the way it is done at work: with real people and small steps.',
      'student_count': 1240,
      'follower_count': 386,
      'following': true,
      'can_review': false,
      'my_review': null,
      'courses': [
        _course(
          1,
          'UX Design Fundamentals',
          'Deniz Kaya',
          'course-ux',
          price: 'E£850',
          lessons: 6,
          rating: 4.9,
          ratings: 214,
        ),
      ],
    };
    api.teacherReviews = [
      teacherReviewJson(
        text: 'Every lesson ends with something you can try the same day.',
      ),
      teacherReviewJson(
        id: 2,
        rating: 5,
        text: 'Clear, patient and practical.',
      ),
    ];
    api.me = {
      ...userJson(),
      'roles': ['teacher'],
    };
    api.teacherMe = {
      'id': 2,
      'name': 'Hannah Clarke',
      'avatar_url': null,
      'bio':
          'An English teacher who has taught adults at work for twelve years.',
      'subjects': ['English', 'Speaking'],
      'share_percent': 70,
      'rating': 4.8,
      'rating_count': 167,
      'follower_count': 214,
      'student_count': 860,
    };
    api.teacherCourses = [
      {
        ...teacherCourseJson(
          id: 30,
          title: 'Everyday English Conversation',
          stage: 'published',
        ),
        'description': 'Talk with more confidence at work and on your travels.',
        'price': '620.00',
        'price_formatted': 'E£620.00',
        'student_count': 860,
      },
      {
        ...teacherCourseJson(
          id: 31,
          title: 'English for Meetings',
          stage: 'in_review',
        ),
        'description': 'Open a meeting, agree, disagree and sum up, politely.',
        'price': '540.00',
        'price_formatted': 'E£540.00',
      },
      {
        ...teacherCourseJson(
          id: 32,
          title: 'Writing Clear Emails',
          stage: 'draft',
          withLesson: false,
        ),
        'description': 'Short emails people answer.',
        'price': '0.00',
        'price_formatted': 'Free',
      },
    ];
    api.teacherQuestions = [
      {
        ...teacherQuestionJson(),
        'course_id': 30,
        'course_title': 'Everyday English Conversation',
        'text': 'How do I say no politely to a colleague?',
        'student_name': 'Karim',
      },
    ];
    api.earnings = {
      ...teacherEarningsJson(),
      'sales': 14,
      'sales_formatted': 'E£8,680.00',
      'refunds_formatted': 'E£0.00',
      'earned_formatted': 'E£6,076.00',
      'courses': [
        {
          'id': 30,
          'title': 'Everyday English Conversation',
          'sales': 14,
          'earned_formatted': 'E£6,076.00',
        },
      ],
    };
    return api;
  }

  // 110.5 What the school and teachers demos change of the fake API's answers.
  Map<String, dynamic>? classroomMe;
  List<Map<String, dynamic>>? announcements;
  Map<String, dynamic>? earnings;

  @override
  Future<ClassroomMe> getClassroomMe() {
    final me = classroomMe;
    return me == null
        ? super.getClassroomMe()
        : Future.value(ClassroomMe.fromJson(me));
  }

  @override
  Future<Paged<SchoolAnnouncement>> listSchoolAnnouncements({int page = 1}) {
    final items = announcements;
    if (items == null) return super.listSchoolAnnouncements(page: page);
    return Future.value(
      Paged.fromJson({
        'items': items,
        'page': 1,
        'per_page': 20,
        'total': items.length,
        'total_pages': 1,
      }, SchoolAnnouncement.fromJson),
    );
  }

  /// The taxi demo's driver's week, whatever period is asked.
  Map<String, dynamic>? driverEarnings;

  @override
  Future<DriverEarnings> getDriverEarnings(EarningsPeriod period) {
    final e = driverEarnings;
    return e == null
        ? super.getDriverEarnings(period)
        : Future.value(
            DriverEarnings.fromJson({...e, 'period': snake(period)}),
          );
  }

  @override
  Future<TeacherEarnings> getTeacherEarnings(TeacherPeriod period) {
    final e = earnings;
    return e == null
        ? super.getTeacherEarnings(period)
        : Future.value(
            TeacherEarnings.fromJson({...e, 'period': snake(period)}),
          );
  }

  final bool arabic;

  /// 126 Yallapp Studio's travel demo (Safra): its hotels with their
  /// photos, a hotel's page and the demo number's trip to Bali, as the API
  /// serves them (test/support/safra_api.json, written by
  /// platform/web/tests/unit/travel-app-fixture.test.ts).
  factory DemoApi.travel() {
    final data = jsonDecode(
      File('test/support/safra_api.json').readAsStringSync(),
    ) as Map<String, dynamic>;
    Map<String, dynamic> part(String name) =>
        jsonDecode(jsonEncode(data[name])) as Map<String, dynamic>;
    final api = DemoApi._(
      config: {
        ...configJson(lms: null, languages: _languages),
        'site': _site('Safra'),
        'branding': {'logo_url': null, 'primary_color': '#0E1424'},
        // The display font is fetched from the platform: offline, the app's.
        'travel': part('config')..remove('display_font'),
      },
    );
    api.me = {...userJson(), 'name': 'Layla Hassan'};
    const none = {'items': <Object>[], 'total': 0, 'page': 1, 'per_page': 30};
    api.travelHandler = (method, path, query, body) {
      if (RegExp(r'^/travel/hotels/\d+$').hasMatch(path)) return part('hotel');
      if (RegExp(r'^/me/travel/bookings/\d+$').hasMatch(path)) {
        return part('booking');
      }
      return switch (path) {
        '/travel/explore' => part('explore'),
        '/travel/places' => part('places'),
        '/travel/hotels' => part('hotels'),
        '/me/travel/bookings' when query?['scope'] == 'past' => none,
        '/me/travel/bookings' => part('bookings'),
        '/me/travel/saved' || '/me/travel/alerts' => {'items': <Object>[]},
        _ => none,
      };
    };
    return api;
  }

  /// 260.8 A car showroom with the sample cars, as the hosted API serves
  /// them (test/support/showroom/api.json, written by
  /// platform/web/tests/unit/phase260-showroom-shots.test.ts): its lists
  /// filtered by listing and condition as the API does, each car's page,
  /// the rental car's free days and a three-day quote.
  factory DemoApi.showroom() {
    final data = jsonDecode(
      File('test/support/showroom/api.json').readAsStringSync(),
    ) as Map<String, dynamic>;
    Map<String, dynamic> part(Object? value) =>
        jsonDecode(jsonEncode(value)) as Map<String, dynamic>;
    final api = DemoApi._(
      config: {
        ...configJson(lms: null, languages: _languages),
        'site': _site('Diwan Motors'),
        'showroom': part(data['config']),
      },
    );
    api.me = {...userJson(), 'name': 'Layla Hassan'};
    final cars = ((data['cars'] as Map)['items'] as List)
        .cast<Map<String, dynamic>>();
    final vehicles = data['vehicles'] as Map<String, dynamic>;
    const none = {'items': <Object>[], 'total': 0, 'page': 1, 'per_page': 20};
    api.showroomHandler = (method, path, query, body) {
      if (method == 'POST' && path == '/showroom/rentals/quote') {
        return part(data['quote']);
      }
      if (RegExp(r'^/showroom/vehicles/\d+/availability$').hasMatch(path)) {
        return part(data['availability']);
      }
      if (RegExp(r'^/showroom/vehicles/\d+$').hasMatch(path)) {
        final car = vehicles[path.split('/').last];
        return car == null ? null : part(car);
      }
      if (path == '/showroom/filters') {
        return part(
          query?['listing'] == 'rent' ? data['rent_filters'] : data['filters'],
        );
      }
      if (path == '/showroom/vehicles') {
        final listing = query?['listing'];
        final condition = query?['condition'];
        final shown = [
          for (final c in cars)
            if ((listing == null || c['listing'] == listing) &&
                (condition == null || c['condition'] == condition) &&
                (query?['featured'] != true || c['featured'] == true))
              part(c),
        ];
        return {
          'items': shown,
          'page': 1,
          'per_page': 20,
          'total': shown.length,
          'total_pages': 1,
        };
      }
      if (path == '/me/showroom/saved') return {'items': <Object>[]};
      return none;
    };
    return api;
  }

  /// 310 The real estate company Masaken, as the hosted API serves it
  /// (test/support/realty_fixtures.dart).
  factory DemoApi.realty(RealtyFixture data) {
    final api = DemoApi._(
      config: {
        ...configJson(lms: null, languages: _languages),
        'site': _site(data.data['app_name'] as String),
        'realty': data.config,
      },
    );
    api.me = {...userJson(), 'name': 'Layla Hassan'};
    api.realtyHandler = data.answer;
    return api;
  }

  static const _languages = {
    'default': 'en',
    'available': ['en', 'ar', 'tr'],
  };

  static Map<String, dynamic> _site(String name) => {
    'name': name,
    'url': 'https://example.com',
    'terms_url': 'https://example.com/terms',
    'privacy_url': 'https://example.com/privacy',
    'support_whatsapp': '+90 532 123 45 67',
  };

  // ------------------------------------------------------------- Account

  @override
  Future<User> getMe() => super.getMe().then(
    (me) => User.fromJson({
      ...userJson(),
      // 104 A courier keeps their role.
      if (me.roles.isNotEmpty) 'roles': me.roles,
      'name': arabic ? 'سارة يلماز' : 'Sara Yılmaz',
      'email': 'sara@example.com',
    }),
  );

  // ------------------------------------------------------------- Academy

  static Map<String, dynamic> _price(String? formatted, {String? amount}) =>
      formatted == null
      ? {
          'is_free': true,
          'amount': null,
          'sale_amount': null,
          'currency': null,
          'formatted': null,
        }
      : {
          'is_free': false,
          'amount': amount,
          'sale_amount': null,
          'currency': 'TRY',
          'formatted': formatted,
        };

  static Map<String, dynamic> _course(
    int id,
    String title,
    String instructor,
    String image, {
    String? price,
    int lessons = 24,
    double rating = 4.8,
    int ratings = 312,
    bool enrolled = false,
  }) => {
    'id': id,
    'title': title,
    // 123 The first course new, the third one of the three with the most students.
    'badge': id == 1 ? 'new' : (id == 3 ? 'bestseller' : null),
    'image_url': demoImage(image),
    'instructor': {
      'id': id + 100,
      'name': instructor,
      'avatar_url': null,
      'bio': null,
    },
    'price': _price(price),
    'lesson_count': lessons,
    'rating': rating,
    'rating_count': ratings,
    'enrolled': enrolled,
    'wishlisted': false,
  };

  static List<Map<String, dynamic>> _courses(bool arabic) => arabic
      ? [
          _course(
            1,
            'أساسيات تصميم تجربة المستخدم',
            'دنيز كايا',
            'course-ux',
            price: '₺1.450',
            lessons: 32,
            rating: 4.9,
            ratings: 418,
          ),
          _course(
            2,
            'الخط العربي للمبتدئين',
            'ليلى حداد',
            'course-arabic',
            price: '₺1.250',
            lessons: 18,
          ),
          _course(
            3,
            'إكسل لأصحاب المشاريع الصغيرة',
            'عمر فاروق',
            'course-excel',
            lessons: 14,
            rating: 4.7,
            ratings: 1240,
          ),
          _course(
            4,
            'تصوير المنتجات بهاتفك',
            'أمره أيدن',
            'course-photo',
            price: '₺890',
            lessons: 21,
            rating: 4.6,
            ratings: 205,
          ),
          _course(
            5,
            'تسويق عبر وسائل التواصل يبيع فعلاً',
            'ياسمين عادل',
            'course-marketing',
            price: '₺1.100',
            lessons: 26,
            rating: 4.8,
            ratings: 356,
          ),
        ]
      : [
          _course(
            1,
            'UX Design Fundamentals',
            'Deniz Kaya',
            'course-ux',
            price: '₺1,450',
            lessons: 32,
            rating: 4.9,
            ratings: 418,
          ),
          _course(
            2,
            'Arabic Calligraphy for Beginners',
            'Leila Haddad',
            'course-arabic',
            price: '₺1,250',
            lessons: 18,
          ),
          _course(
            3,
            'Excel for Small Business Owners',
            'Omar Farouk',
            'course-excel',
            lessons: 14,
            rating: 4.7,
            ratings: 1240,
          ),
          _course(
            4,
            'Product Photography with Your Phone',
            'Emre Aydın',
            'course-photo',
            price: '₺890',
            lessons: 21,
            rating: 4.6,
            ratings: 205,
          ),
          _course(
            5,
            'Social Media Marketing That Sells',
            'Yasmin Adel',
            'course-marketing',
            price: '₺1,100',
            lessons: 26,
            rating: 4.8,
            ratings: 356,
          ),
          _course(
            6,
            'Everyday English Conversation',
            'Hannah Clarke',
            'course-english',
            price: '₺650',
            lessons: 40,
            rating: 4.7,
            ratings: 980,
          ),
          _course(
            7,
            'Python for Data Analysis',
            'Mert Şahin',
            'course-python',
            price: '₺1,600',
            lessons: 45,
            rating: 4.9,
            ratings: 524,
          ),
        ];

  /// 128.8 A picture per course over the academy's drawn ones (Ufuq
  /// Academy's photos).
  final courseImages = <int, String>{};

  Map<String, dynamic> _pictured(Map<String, dynamic> course) =>
      switch (courseImages[course['id']]) {
        final String url => {...course, 'image_url': url},
        null => course,
      };

  Map<String, dynamic> _myCourse() => {
    'course': _pictured({..._courses(arabic)[1], 'enrolled': true}),
    'progress': {
      'course_id': 2,
      'completed_items': 11,
      'total_items': 18,
      'percent': 61,
      'course_completed': false,
    },
    'next_item': {
      'id': 112,
      'type': 'lesson',
      'title': arabic
          ? 'الدرس 12: حرف الألف والباء بخط النسخ'
          : 'Lesson 12: Alif and Ba in Naskh script',
      'duration_minutes': 14,
      'question_count': null,
      'preview': false,
      'locked': false,
      'completed': false,
    },
    'certificate_url': null,
  };

  List<Map<String, dynamic>> get _categories => arabic
      ? [
          {'id': 4, 'name': 'التصميم', 'count': 12},
          {'id': 5, 'name': 'الأعمال', 'count': 9},
          {'id': 6, 'name': 'اللغات', 'count': 7},
          {'id': 7, 'name': 'التصوير', 'count': 5},
        ]
      : [
          {'id': 4, 'name': 'Design', 'count': 12},
          {'id': 5, 'name': 'Business', 'count': 9},
          {'id': 6, 'name': 'Languages', 'count': 7},
          {'id': 7, 'name': 'Photography', 'count': 5},
          {'id': 8, 'name': 'Programming', 'count': 6},
        ];

  @override
  Future<List<HomeSection>> getHome() => super.getHome().then((_) {
    final courses = [for (final c in _courses(arabic)) _pictured(c)];
    return [
      for (final s in [
        {'type': 'continue_learning', 'title': null, 'course': _myCourse()},
        {'type': 'categories', 'title': null, 'categories': _categories},
        {
          'type': 'featured_courses',
          'title': null,
          'courses': [courses[0], courses[3], courses[4]],
        },
        {
          'type': 'latest_courses',
          'title': null,
          'courses': [courses[2], courses.last],
        },
      ])
        HomeSection.fromJson(s),
    ];
  });

  /// 258 B An academy's own categories and courses (Bedo Pro's); null,
  /// the demo's.
  List<Map<String, dynamic>>? categoryList;
  List<Map<String, dynamic>>? courseList;

  @override
  Future<List<Category>> listCategories() => super.listCategories().then(
    (_) => [for (final c in categoryList ?? _categories) Category.fromJson(c)],
  );

  @override
  Future<Paged<CourseSummary>> listCourses(CourseQuery query) => super
      .listCourses(query)
      .then(
        (_) => Paged.fromJson(
          pageJson([
            for (final c
                in courseList ??
                    [for (final c in _courses(arabic)) _pictured(c)])
              if (query.category == null ||
                  ((c['categories'] as List?) ?? const []).any(
                    (k) => (k as Map)['id'] == query.category,
                  ))
                c,
          ]),
          CourseSummary.fromJson,
        ),
      );

  @override
  Future<Paged<MyCourse>> listMyCourses({
    MyCoursesStatus status = MyCoursesStatus.inProgress,
    int page = 1,
  }) => super
      .listMyCourses(status: status, page: page)
      .then(
        (_) => Paged.fromJson(
          pageJson(myCourseLists?[status] ?? [_myCourse()]),
          MyCourse.fromJson,
        ),
      );

  /// 130.52 The student's courses in each list (the course screens'
  /// gallery); null, the one course in progress in both.
  Map<MyCoursesStatus, List<Map<String, dynamic>>>? myCourseLists;

  /// 258 C The notifications a demo shows; null, the two below.
  List<Map<String, dynamic>>? demoNotifications;

  /// 130.52 The academy's courses (in its language), its first course's
  /// page and its lesson, as [DemoApi.academy] has them.
  void useAcademyCourses() {
    course = _courseDetail(_courses(arabic).first);
    lesson = _lesson();
  }

  /// 130.52 The academy's courses as a list, in its language.
  List<Map<String, dynamic>> get academyCourses => [
    for (final c in _courses(arabic)) _pictured(c),
  ];

  Map<String, dynamic> _courseDetail(Map<String, dynamic> summary) => {
    ...summary,
    // 123 The teacher to follow, with their bio.
    'instructor': {
      ...(summary['instructor'] as Map<String, dynamic>),
      'bio': arabic
          ? 'مصممة منتجات في شركات عالمية · ٨ دورات'
          : 'Product designer at global companies · 8 courses',
      'following': false,
    },
    'description_html': arabic
        ? '<p>تعلّم كيف تصمم تطبيقات ومواقع سهلة الاستخدام، من البحث مع المستخدمين إلى النماذج الأولية القابلة للنقر.</p>'
        : '<p>Learn how to design apps and websites people find easy to '
              'use: from talking to users and mapping their journeys to '
              'wireframes, clickable prototypes and a simple design '
              'system you can hand to developers.</p>'
              '<p>Every module ends with a short project, and you finish '
              'with three case studies for your portfolio.</p>',
    'intro_video': null,
    'duration_minutes': 610,
    'level': arabic ? 'مبتدئ' : 'Beginner',
    'has_certificate': true,
    'categories': [_categories.first],
    'purchase': {'action': 'checkout'},
  };

  @override
  Future<List<Topic>> getCurriculum(int courseId) => super
      .getCurriculum(courseId)
      .then(
        (topics) => curriculum != null
            ? topics
            : [for (final t in _curriculum) Topic.fromJson(t)],
      );

  static Map<String, dynamic> _item(
    int id,
    String title, {
    String type = 'lesson',
    int? minutes,
    int? questions,
    bool preview = false,
    bool locked = true,
    bool completed = false,
  }) => {
    'id': id,
    'type': type,
    'title': title,
    'duration_minutes': minutes,
    'question_count': questions,
    'preview': preview,
    'locked': locked,
    'completed': completed,
  };

  static final _curriculum = [
    {
      'id': 10,
      'title': 'Module 1: Thinking like a designer',
      'items': [
        _item(101, 'What UX design is (and isn’t)', minutes: 8, preview: true),
        _item(102, 'Talking to your users', minutes: 14),
        _item(103, 'Mapping the user journey', minutes: 12),
        _item(201, 'Module 1 quiz', type: 'quiz', questions: 8),
      ],
    },
    {
      'id': 11,
      'title': 'Module 2: From sketches to wireframes',
      'items': [
        _item(104, 'Sketching ten ideas in ten minutes', minutes: 10),
        _item(105, 'Wireframes that answer questions', minutes: 16),
      ],
    },
    {
      'id': 12,
      'title': 'Module 3: Prototypes and testing',
      'items': [
        _item(106, 'Your first clickable prototype', minutes: 18),
        _item(107, 'Running a five-person usability test', minutes: 15),
      ],
    },
  ];

  Map<String, dynamic> _lesson() => {
    'id': 105,
    'course_id': 1,
    'title': 'Wireframes that answer questions',
    'render_mode': 'native',
    'html':
        '<p>A wireframe is a quick, grey-box drawing of a screen. Its job is '
        'not to look good: it answers <strong>what goes where</strong> and '
        '<strong>what happens next</strong>, before anyone spends time on '
        'colours and fonts.</p>'
        '<h3>Start from the task</h3>'
        '<p>Write the one thing a person comes to this screen to do. For a '
        'booking app that might be “find a free slot on Saturday”.</p>'
        '<ul><li>List the information they need to decide.</li>'
        '<li>Put the main action where a thumb can reach it.</li>'
        '<li>Leave out anything that doesn’t help the task.</li></ul>'
        '<blockquote>Tip: draw at phone size first. If it works on a small '
        'screen, it will work on a large one.</blockquote>'
        '<h3>Label everything</h3>'
        '<p>Use real words instead of “lorem ipsum”. Real labels show you '
        'early when a button or heading is unclear.</p>',
    'webview_url': null,
    'embeds': <Object>[],
    'embed_height': null,
    'video': null,
    'attachments': [
      {
        'name': 'Wireframe kit.pdf',
        'url': 'https://example.com/wireframe-kit.pdf',
        'size_bytes': 2411724,
        'mime_type': 'application/pdf',
      },
      {
        'name': 'Practice brief.docx',
        'url': 'https://example.com/brief.docx',
        'size_bytes': 48230,
        'mime_type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      },
    ],
    'completed': false,
    'position_seconds': 0,
    'previous_id': 104,
    'next_id': 106,
  };

  @override
  Future<ReviewPage> listReviews(int courseId, {int page = 1}) => super
      .listReviews(courseId, page: page)
      .then(
        (_) => ReviewPage.fromJson({
          ...pageJson([
            {
              ...reviewJson(),
              'text':
                  'Clear, practical and well paced. I redesigned our '
                  'booking form during module 2.',
              'author': personJson(name: 'Ayşe Demir'),
            },
            {
              ...reviewJson(id: 8, rating: 5),
              'text': 'The usability test module alone was worth it.',
              'author': personJson(name: 'Karim Mansour'),
            },
          ]),
          'summary': {
            'rating': 4.9,
            'rating_count': 418,
            'counts': {'1': 2, '2': 3, '3': 9, '4': 41, '5': 363},
          },
          'mine': null,
          'can_review': false,
        }),
      );

  @override
  Future<NotificationPage> listNotifications({
    int page = 1,
    int perPage = 20,
  }) => super
      .listNotifications(page: page, perPage: perPage)
      .then(
        (_) => NotificationPage.fromJson({
          ...pageJson(
            demoNotifications ??
                [
                  {
                    ...notificationJson(),
                    'title': 'New lesson: Running a usability test',
                    'body': 'Module 3 is ready in UX Design Fundamentals.',
                    'type': 'new_lesson',
                  },
                  {
                    ...notificationJson(id: 2, read: true),
                    'title': 'Live Q&A on Thursday',
                    'body':
                        'Join Deniz at 19:00 for questions about your project.',
                  },
                ],
          ),
          'unread_count': 1,
        }),
      );

  // --------------------------------------------------------------- Store

  static Map<String, dynamic> _money(
    String amount, {
    String? regular,
    String? formatted,
    String? regularFormatted,
  }) => {
    'amount': amount,
    'regular_amount': regular,
    'regular_formatted': regularFormatted,
    'currency': 'TRY',
    'formatted': formatted,
    'on_sale': regular != null,
    'range': false,
  };

  static Map<String, dynamic> _product(
    int id,
    String name,
    String image,
    String price, {
    String? was,
    double rating = 4.8,
    int ratings = 64,
    String stock = 'in_stock',
  }) => {
    'id': id,
    'name': name,
    'type': 'simple',
    'image_url': demoImage(image),
    'price': _money(
      price.replaceAll(RegExp(r'[^0-9]'), ''),
      regular: was?.replaceAll(RegExp(r'[^0-9]'), ''),
      formatted: price,
      regularFormatted: was,
    ),
    'rating': rating,
    'rating_count': ratings,
    'stock_status': stock,
    'purchasable': true,
    'digital': false,
  };

  static final _products = [
    _product(
      21,
      'Blush Rose Bouquet',
      'product-roses',
      '₺1,290',
      was: '₺1,490',
      ratings: 128,
    ),
    _product(22, 'White Orchid in Ceramic Pot', 'product-orchid', '₺1,850'),
    _product(
      23,
      'Turkish Coffee Gift Set',
      'product-coffee',
      '₺940',
      rating: 4.9,
      ratings: 87,
    ),
    _product(
      24,
      'Rose Turkish Delight Box',
      'product-delight',
      '₺420',
      was: '₺520',
      ratings: 211,
    ),
    _product(25, 'Fig & Cedar Candle', 'product-candle', '₺560', ratings: 42),
    _product(
      26,
      'Spring Tulip Bunch',
      'product-tulips',
      '₺690',
      rating: 4.7,
      ratings: 55,
    ),
    _product(27, 'Birthday Surprise Box', 'product-gift', '₺1,450'),
    _product(28, 'Linden Tea Tin', 'product-tea', '₺280', ratings: 33),
  ];

  static List<Map<String, dynamic>> get _productCategories => [
    {
      ...productCategoryJson(id: 5, name: 'Flowers'),
      'count': 24,
      'image_url': demoImage('category-flowers'),
    },
    {
      ...productCategoryJson(id: 6, name: 'Gift boxes'),
      'count': 12,
      'image_url': demoImage('category-gifts'),
    },
    {
      ...productCategoryJson(id: 7, name: 'Sweets'),
      'count': 18,
      'image_url': demoImage('category-sweets'),
    },
    {
      ...productCategoryJson(id: 8, name: 'Home'),
      'count': 9,
      'image_url': demoImage('category-home'),
    },
  ];

  @override
  Future<List<StoreHomeSection>> getStoreHome() => super.getStoreHome().then(
    (_) => [
      for (final s in [
        {
          'type': 'banner',
          'title': 'Same-day delivery in Istanbul',
          'banner': {
            'image_url': demoImage('banner-store'),
            'link_product_id': null,
            'link_category_id': 5,
          },
        },
        {'type': 'categories', 'title': null, 'categories': _productCategories},
        {
          'type': 'featured_products',
          'title': 'Fresh this week',
          'products': _products.take(4).toList(),
        },
        {
          'type': 'sale_products',
          'title': null,
          'products': [_products[3], _products[0]],
        },
        {
          'type': 'best_sellers',
          'title': null,
          'products': _products.skip(4).toList(),
        },
      ])
        StoreHomeSection.fromJson(s),
    ],
  );

  @override
  Future<List<ProductCategory>> listProductCategories() =>
      super.listProductCategories().then(
        (_) => [
          for (final c
              in restaurant
                  ? _menuCategories
                  : (shopCategories ?? _productCategories))
            ProductCategory.fromJson(c),
        ],
      );

  @override
  Future<Paged<ProductSummary>> listProducts(ProductQuery query) => super
      .listProducts(query)
      .then(
        (_) => Paged.fromJson(
          pageJson(
            restaurant
                ? [
                    for (final (category, dish) in _dishes)
                      if (query.category == null || query.category == category)
                        dish,
                  ]
                : (shopProducts ?? _products),
          ),
          ProductSummary.fromJson,
        ),
      );

  // ------------------------------------------------------------ Restaurant

  static final _menuCategories = [
    for (final (id, name, count) in [
      (41, 'Breakfast', 2),
      (42, 'Mains', 3),
      (43, 'Desserts', 1),
      (44, 'Drinks', 2),
    ])
      {...productCategoryJson(id: id, name: name), 'count': count},
  ];

  static final _dishes = [
    (41, _product(51, 'Turkish Breakfast Plate', 'dish-breakfast', '₺420')),
    (41, _product(52, 'Simit with Cheese', 'dish-breakfast', '₺120')),
    (42, _product(53, 'Defne Burger', 'dish-burger', '₺460')),
    (42, _product(54, 'Grilled Chicken Wrap', 'dish-wrap', '₺340')),
    (42, _product(55, 'Lentil Soup', 'dish-soup', '₺140', was: '₺160')),
    (43, _product(56, 'San Sebastian Cheesecake', 'dish-cheesecake', '₺220')),
    (44, _product(57, 'Turkish Coffee', 'drink-coffee', '₺90')),
    (44, _product(58, 'Fresh Orange Juice', 'drink-juice', '₺120')),
  ];

  static Map<String, dynamic> _dishDetail() => {
    ...dishJson(),
    ..._dishes[2].$2,
    'description_html':
        '<p>A beef patty, lettuce, tomato and our house sauce in a brioche '
        'bun, with fries or a salad.</p>',
    'short_description_html': null,
    'images': [
      {'url': demoImage('dish-burger'), 'alt': 'Defne Burger'},
    ],
    'categories': [_menuCategories[1]],
    'option_groups': [
      ...(dishJson()['option_groups'] as List),
      {
        'id': 'side',
        'name': 'Side',
        'min': 1,
        'max': 1,
        'options': [
          {'id': 'fries', 'name': 'Fries', 'price_delta': '0.00'},
          {'id': 'salad', 'name': 'Salad', 'price_delta': '0.00'},
        ],
      },
    ],
  };

  static Map<String, dynamic> _restaurantOrder() => {
    ...restaurantOrderJson(status: 'out_for_delivery'),
    'number': '1042',
    'total': '₺715.00',
    'items': [
      {
        'name': 'Defne Burger',
        'product_id': 53,
        'quantity': 1,
        'image_url': demoImage('dish-burger'),
        'options': ['Double', 'Cheddar', 'Fries'],
        'total': '₺560.00',
      },
      {
        'name': 'Fresh Orange Juice',
        'product_id': 58,
        'quantity': 1,
        'image_url': demoImage('drink-juice'),
        'options': ['Small'],
        'total': '₺120.00',
      },
    ],
    'fulfilment': {
      'type': 'delivery',
      'scheduled_for': null,
      'delivery_address': {
        'address': 'Moda Caddesi 12, flat 3',
        'district': 'Moda',
        'notes': null,
      },
      'delivery_fee': '₺35.00',
    },
  };

  static Map<String, dynamic> _productDetail() => {
    ..._products.first,
    'description_html':
        '<p>Fifteen garden roses in soft blush and cream, with eucalyptus '
        'and wax flower, hand-tied by our florists in Nişantaşı on the '
        'morning of delivery.</p>'
        '<p>Comes in recyclable paper with a care card and flower food. '
        'Lasts 7 to 10 days with fresh water.</p>',
    'short_description_html':
        '<p>Fifteen garden roses with eucalyptus, hand-tied on the day.</p>',
    'images': [
      {'url': demoImage('product-roses'), 'alt': 'Blush Rose Bouquet'},
      {'url': demoImage('product-tulips'), 'alt': null},
      {'url': demoImage('product-gift'), 'alt': null},
    ],
    'sku': 'LF-ROSE-15',
    'max_quantity': 5,
    'attributes': <Object>[],
    'variations': <Object>[],
    'categories': [_productCategories.first],
    'related': [_products[1], _products[5], _products[3]],
    'external_url': null,
    'permalink': 'https://example.com/product/blush-rose-bouquet',
  };

  /// The cart as the device keeps it (`CartController.storageKey`).
  static List<Map<String, dynamic>> cartItems() => [
    for (final (p, q) in [
      (_products[0], 1),
      (_products[2], 2),
      (_products[4], 1),
    ])
      {
        'product_id': p['id'],
        'variation_id': null,
        'quantity': q,
        'name': p['name'],
        'attributes': <String, String>{},
        'image_url': p['image_url'],
        'price': (p['price'] as Map)['formatted'],
        'max_quantity': 5,
      },
  ];

  static Map<String, dynamic> _cartQuote() => {
    'lines': [
      for (final (p, q, total) in [
        (_products[0], 1, '₺1,290'),
        (_products[2], 2, '₺1,880'),
        (_products[4], 1, '₺560'),
      ])
        {
          'product_id': p['id'],
          'variation_id': null,
          'quantity': q,
          'name': p['name'],
          'image_url': p['image_url'],
          'unit_price': (p['price'] as Map)['formatted'],
          'line_total': total,
          'available': true,
          'problem': null,
          'max_quantity': 5,
          'digital': false,
        },
    ],
    'item_count': 4,
    'subtotal': '₺3,730',
    'subtotal_amount': '3730.00',
    'currency': 'TRY',
  };

  @override
  Future<ReviewPage> listProductReviews(
    int productId, {
    int page = 1,
    bool photos = false,
  }) => listReviews(productId, page: page);

  // ------------------------------------------------------------ Bookings

  static Map<String, dynamic> _bookingPrice(String amount, String label) => {
    'amount': amount,
    'currency': 'TRY',
    'formatted': label,
    'free': false,
  };

  static Map<String, dynamic> _service(
    int id,
    String name,
    String image,
    int minutes,
    String amount,
    String label, {
    int category = 1,
    String color = '#2E6E5A',
  }) => {
    'id': id,
    'name': name,
    'image_url': demoImage(image),
    'duration_minutes': minutes,
    'price': _bookingPrice(amount, label),
    'category_id': category,
    'color': color,
  };

  static final _services = [
    _service(1, 'Haircut & blow-dry', 'service-cut', 45, '850.00', '₺850'),
    _service(
      2,
      'Balayage colour',
      'service-colour',
      180,
      '3200.00',
      '₺3,200',
      color: '#A34D7A',
    ),
    _service(
      3,
      'Hot stone massage',
      'service-massage',
      60,
      '1400.00',
      '₺1,400',
      category: 2,
      color: '#8C7650',
    ),
    _service(
      4,
      'Gel manicure',
      'service-nails',
      45,
      '600.00',
      '₺600',
      category: 3,
      color: '#C9644E',
    ),
    _service(
      5,
      'Hydrating facial',
      'service-facial',
      50,
      '1100.00',
      '₺1,100',
      category: 2,
      color: '#52709C',
    ),
    _service(
      6,
      'Brow shaping & tint',
      'service-brows',
      30,
      '450.00',
      '₺450',
      category: 3,
      color: '#9C7B4C',
    ),
  ];

  static Map<String, dynamic> _staff(int id, String name, String title) => {
    'id': id,
    'name': name,
    'image_url': null,
    'title': title,
    'price': null,
  };

  static final _team = [
    _staff(1, 'Ayşe Kaya', 'Senior stylist'),
    _staff(2, 'Elif Demir', 'Colour specialist'),
    _staff(3, 'Mehmet Arslan', 'Massage therapist'),
  ];

  static const _serviceCategories = [
    {'id': 1, 'name': 'Hair', 'count': 8, 'image_url': null},
    {'id': 2, 'name': 'Spa', 'count': 5, 'image_url': null},
    {'id': 3, 'name': 'Nails & brows', 'count': 6, 'image_url': null},
  ];

  @override
  Future<List<BookingsHomeSection>> getBookingsHome() =>
      super.getBookingsHome().then(
        (_) => [
          for (final s in [
            {
              'type': 'next_appointment',
              'title': null,
              'appointment': _appointment(),
            },
            {
              'type': 'categories',
              'title': null,
              'categories': _serviceCategories,
            },
            {'type': 'services', 'title': 'Popular', 'services': _services},
            {'type': 'staff', 'title': null, 'staff': _team},
          ])
            BookingsHomeSection.fromJson(s),
        ],
      );

  @override
  Future<List<ServiceCategory>> listServiceCategories() =>
      super.listServiceCategories().then(
        (_) => [
          for (final c in _serviceCategories) ServiceCategory.fromJson(c),
        ],
      );

  @override
  Future<Paged<ServiceSummary>> listServices({
    int page = 1,
    String? search,
    int? category,
  }) => super
      .listServices(page: page, search: search, category: category)
      .then(
        (_) => Paged.fromJson(
          pageJson([
            for (final s in _services)
              if (category == null || s['category_id'] == category) s,
          ]),
          ServiceSummary.fromJson,
        ),
      );

  static const _intake = [
    {
      'id': 'reason',
      'label': 'Reason for your visit',
      'type': 'textarea',
      'required': true,
    },
    {
      'id': 'first_visit',
      'label': 'Is this your first visit to us?',
      'type': 'choice',
      'options': ['Yes', 'No'],
      'required': true,
    },
    {
      'id': 'date_of_birth',
      'label': 'Date of birth',
      'type': 'date',
      'required': false,
    },
    {
      'id': 'allergies',
      'label': 'Allergies we should know about',
      'type': 'text',
      'required': false,
    },
  ];

  static Map<String, dynamic> _doctor(
    int id,
    String name,
    String title,
    List<String> specialties,
    List<String> languages,
    String bio,
  ) => {
    ..._staff(id, name, title),
    'specialties': specialties,
    'languages': languages,
    'bio': bio,
  };

  static Map<String, dynamic> _clinicService() => {
    'id': 1,
    'name': 'Dental check-up',
    'image_url': null,
    'duration_minutes': 45,
    'price': _bookingPrice('1500.00', '₺1,500'),
    'category_id': 1,
    'color': '#4A7FB0',
    'description_html':
        '<p>A check of your teeth and gums, with a cleaning. Payment is at '
        'the clinic.</p>',
    'staff': [
      _doctor(
        1,
        'Dr. Kerem Aksoy',
        'Dentist',
        ['General dentistry', "Children's dentistry"],
        ['Turkish', 'English', 'German'],
        'Kerem studied in Istanbul and Berlin. Children like his visits '
            'because he shows them every tool before he uses it.',
      ),
      _doctor(
        2,
        'Dr. Selin Yurt',
        'Dentist',
        ['Orthodontics'],
        ['Turkish', 'English'],
        'Selin plans braces and aligners for teenagers and adults.',
      ),
    ],
  };

  static Map<String, dynamic> _serviceDetail() => {
    ..._services.first,
    'description_html':
        '<p>A consultation, wash, precision cut and blow-dry. Tell us how '
        'you wear your hair day to day and we will suggest a shape that '
        'is easy to keep.</p>'
        '<p>Please arrive five minutes early. Free cancellation up to an '
        'hour before.</p>',
    'staff': [
      _team[0],
      {..._team[1], 'price': _bookingPrice('950.00', '₺950')},
    ],
  };

  @override
  Future<Availability> getAvailability(
    int serviceId, {
    required String from,
    int? staffId,
    int days = 7,
  }) => super
      .getAvailability(serviceId, from: from, staffId: staffId, days: days)
      .then((_) {
        final json = availabilityJson(from);
        const times = [
          '09:30',
          '10:15',
          '11:00',
          '13:30',
          '14:15',
          '15:00',
          '16:30',
          '17:15',
        ];
        var day = 0;
        for (final d in (json['days'] as List).cast<Map<String, dynamic>>()) {
          final date = DateTime.parse(d['date'] as String);
          if (date.weekday == DateTime.sunday) continue;
          d['slots'] = [
            for (final (i, t) in times.indexed)
              if ((i + day) % 4 != 1)
                () {
                  final start = DateTime.utc(
                    date.year,
                    date.month,
                    date.day,
                    int.parse(t.substring(0, 2)) - 3,
                    int.parse(t.substring(3)),
                  );
                  return {
                    'start': start.toIso8601String(),
                    'end': start
                        .add(const Duration(minutes: 45))
                        .toIso8601String(),
                    'local_time': t,
                    'staff_ids': [1, 2],
                  };
                }(),
          ];
          day++;
        }
        return Availability.fromJson(json);
      });

  static Map<String, dynamic> _appointment() => {
    ...appointmentJson(),
    'service': {
      'id': 1,
      'name': 'Haircut & blow-dry',
      'image_url': demoImage('service-cut'),
    },
    'staff': _team.first,
    'price': _bookingPrice('850.00', '₺850'),
    'local_time': '10:15',
  };

  @override
  Future<Paged<Appointment>> listMyAppointments({
    AppointmentsFilter filter = AppointmentsFilter.upcoming,
    int page = 1,
  }) => super
      .listMyAppointments(filter: filter, page: page)
      .then(
        (_) => Paged.fromJson(pageJson([_appointment()]), Appointment.fromJson),
      );

  // --------------------------------------------------------- Real estate

  static Map<String, dynamic> _home(
    int id,
    String title,
    String image, {
    required String purpose,
    required String amount,
    required String price,
    required String type,
    required String typeLabel,
    required String city,
    required String district,
    required int area,
    required int bedrooms,
    required int bathrooms,
    bool featured = false,
    bool favorited = false,
  }) => {
    'id': id,
    'reference': 'NH-$id',
    'title': title,
    'purpose': purpose,
    'type': type,
    'type_label': typeLabel,
    'price': {
      'amount': amount,
      'currency': 'EGP',
      'formatted': price,
      'period': purpose == 'rent' ? 'month' : null,
      'negotiable': purpose == 'sale',
    },
    'image_url': demoImage(image),
    'city': city,
    'district': district,
    'area': area,
    'bedrooms': bedrooms,
    'bathrooms': bathrooms,
    'featured': featured,
    'favorited': favorited,
  };

  static List<Map<String, dynamic>> _listings(bool arabic) => [
    _home(
      1042,
      arabic
          ? 'شقة مشرقة بإطلالة على النيل'
          : 'Bright apartment with a Nile view',
      'home-nile',
      purpose: 'sale',
      amount: '12500000.00',
      price: arabic ? '12,500,000 ج.م' : 'EGP 12,500,000',
      type: 'apartment',
      typeLabel: arabic ? 'شقة' : 'Apartment',
      city: arabic ? 'القاهرة' : 'Cairo',
      district: arabic ? 'الزمالك' : 'Zamalek',
      area: 185,
      bedrooms: 3,
      bathrooms: 2,
      featured: true,
    ),
    _home(
      1043,
      arabic ? 'دوبلكس بحديقة خاصة' : 'Garden duplex with a private pool',
      'home-duplex',
      purpose: 'rent',
      amount: '45000.00',
      price: arabic ? '45,000 ج.م' : 'EGP 45,000',
      type: 'duplex',
      typeLabel: arabic ? 'دوبلكس' : 'Duplex',
      city: arabic ? 'القاهرة' : 'Cairo',
      district: arabic ? 'التجمع الخامس' : 'New Cairo',
      area: 260,
      bedrooms: 4,
      bathrooms: 3,
      favorited: true,
    ),
    _home(
      1044,
      arabic ? 'فيلا حديثة في الشيخ زايد' : 'Modern villa in Sheikh Zayed',
      'home-villa',
      purpose: 'sale',
      amount: '28000000.00',
      price: arabic ? '28,000,000 ج.م' : 'EGP 28,000,000',
      type: 'villa',
      typeLabel: arabic ? 'فيلا' : 'Villa',
      city: arabic ? 'الجيزة' : 'Giza',
      district: arabic ? 'الشيخ زايد' : 'Sheikh Zayed',
      area: 420,
      bedrooms: 5,
      bathrooms: 4,
      featured: true,
    ),
    _home(
      1045,
      arabic ? 'استوديو مفروش في المعادي' : 'Furnished studio in Maadi',
      'home-studio',
      purpose: 'rent',
      amount: '18000.00',
      price: arabic ? '18,000 ج.م' : 'EGP 18,000',
      type: 'apartment',
      typeLabel: arabic ? 'شقة' : 'Apartment',
      city: arabic ? 'القاهرة' : 'Cairo',
      district: arabic ? 'المعادي' : 'Maadi',
      area: 70,
      bedrooms: 1,
      bathrooms: 1,
    ),
    _home(
      1046,
      arabic ? 'بنتهاوس مع تراس على السطح' : 'Penthouse with a roof terrace',
      'home-penthouse',
      purpose: 'sale',
      amount: '9750000.00',
      price: arabic ? '9,750,000 ج.م' : 'EGP 9,750,000',
      type: 'apartment',
      typeLabel: arabic ? 'شقة' : 'Apartment',
      city: arabic ? 'القاهرة' : 'Cairo',
      district: arabic ? 'مصر الجديدة' : 'Heliopolis',
      area: 210,
      bedrooms: 3,
      bathrooms: 3,
    ),
  ];

  Map<String, dynamic> _listingDetail(
    Map<String, dynamic> summary,
    List<Map<String, dynamic>> similar,
  ) => {
    ...summary,
    'description_html': arabic
        ? '<p>شقة على زاوية في الطابق السابع مع شرفتين تطلان على النيل، ومطبخ مفتوح وغرفة نوم رئيسية بحمام خاص.</p>'
        : '<p>A sunny corner apartment on the seventh floor with '
              '<strong>two balconies</strong> facing the Nile, an open '
              'kitchen and a main bedroom with its own bathroom.</p>'
              '<p>Five minutes’ walk from the Cairo Marriott and the '
              'Zamalek cafés on 26th of July Street.</p>',
    'images': [
      {'url': demoImage('home-nile'), 'alt': 'Building'},
      {'url': demoImage('home-living'), 'alt': 'Living room'},
      {'url': demoImage('home-kitchen'), 'alt': 'Kitchen'},
      {'url': demoImage('home-bedroom'), 'alt': 'Bedroom'},
    ],
    'video_url': null,
    'features': arabic
        ? ['مصعد', 'شرفة', 'أمن 24 ساعة', 'موقف سيارات', 'تكييف مركزي']
        : [
            'Elevator',
            'Two balconies',
            '24-hour security',
            'Parking',
            'Central air',
          ],
    'floor': 7,
    'year_built': 2019,
    'furnished': false,
    'location': {
      'address': arabic
          ? '12 شارع حسن صبري، الزمالك، القاهرة'
          : '12 Hassan Sabry Street, Zamalek, Cairo',
      'latitude': 30.06,
      'longitude': 31.22,
    },
    'similar': similar,
    'created_at': '2026-10-01T09:00:00Z',
  };

  @override
  Future<ListingFilters> getListingFilters() => super.getListingFilters().then(
    (_) => ListingFilters.fromJson({
      ...listingFiltersJson(),
      'types': [
        {
          'key': 'apartment',
          'label': arabic ? 'شقة' : 'Apartment',
          'count': 48,
        },
        {'key': 'villa', 'label': arabic ? 'فيلا' : 'Villa', 'count': 12},
        {'key': 'duplex', 'label': arabic ? 'دوبلكس' : 'Duplex', 'count': 9},
      ],
      'cities': [
        {
          'name': arabic ? 'القاهرة' : 'Cairo',
          'count': 54,
          'districts': arabic
              ? ['الزمالك', 'المعادي', 'التجمع الخامس', 'مصر الجديدة']
              : ['Zamalek', 'Maadi', 'New Cairo', 'Heliopolis'],
        },
        {
          'name': arabic ? 'الجيزة' : 'Giza',
          'count': 15,
          'districts': arabic ? ['الشيخ زايد'] : ['Sheikh Zayed'],
        },
      ],
    }),
  );

  // ---------------------------------------------------------- News & blog

  static const _sections = ['City', 'Culture', 'Sport', 'Food'];

  static Map<String, dynamic> _article(
    int id,
    String title,
    String section,
    String image,
    String author,
    String publishedAt,
  ) => {
    'id': '$id',
    'title': title,
    'excerpt': null,
    'author': author,
    'published_at': publishedAt,
    'image_url': demoImage(image),
    'categories': [
      {'id': '${_sections.indexOf(section) + 1}', 'name': section},
    ],
    'url': 'https://example.com/news/$id',
    'featured': false,
  };

  static List<Map<String, dynamic>> _articles() => [
    _article(
      101,
      'Night ferries return to the harbour from Monday',
      'City',
      'article-harbour',
      'Ayla Demir',
      '2026-10-14T07:10:00Z',
    ),
    _article(
      102,
      'Old market hall reopens with forty stalls',
      'Food',
      'article-market',
      'Kerem Aydın',
      '2026-10-14T05:30:00Z',
    ),
    _article(
      103,
      'Harbour United sign a new coach before the derby',
      'Sport',
      'article-stadium',
      'Murat Şen',
      '2026-10-13T19:45:00Z',
    ),
    _article(
      104,
      'Tram line 3 extends to the university next spring',
      'City',
      'article-tram',
      'Ayla Demir',
      '2026-10-13T12:00:00Z',
    ),
    _article(
      105,
      'Five books to read on the ferry this month',
      'Culture',
      'article-books',
      'Deniz Arslan',
      '2026-10-12T16:20:00Z',
    ),
    _article(
      106,
      'A new bridge path opens to walkers and cyclists',
      'City',
      'article-bridge',
      'Selin Kaya',
      '2026-10-12T09:00:00Z',
    ),
  ];
}
