import 'package:yallapp/core/format/dates.dart';

/// 260 A car showroom on the hosted API (tag Showroom), as the fake API
/// answers it.

/// `Config.showroom`; a part left out ([rentals], [testDrives], [sell],
/// [finance] false) is null, as the showroom switched it off.
Map<String, dynamic> showroomConfigJson({
  bool rentals = true,
  bool testDrives = true,
  bool sell = true,
  bool finance = true,
}) => {
  'currency': 'USD',
  'showroom': {
    'name': 'Nile Motors',
    'address': '12 Corniche Road',
    'city': 'Cairo',
    'phone': '+20 100 000 0000',
    'whatsapp': '+20 100 000 0000',
    'opens': '09:00',
    'closes': '21:00',
    'closed_days': <int>[],
    'time_zone': 'Africa/Cairo',
  },
  'inquiries': true,
  'test_drives': testDrives ? {'minutes': 30, 'days_ahead': 14} : null,
  'sell_your_car': sell ? {'max_photos': 12} : null,
  'rentals': rentals
      ? {
          'payment_mode': 'deposit',
          'deposit': {'kind': 'percent', 'percent': 20},
          'security': {'mode': 'showroom', 'cents': 50000, 'return_days': 7},
          'min_days': 1,
          'max_days': 30,
          'days_ahead': 60,
          'insurance_per_day_cents': 1500,
          'delivery_cents': 2500,
          'cancel_hours': 48,
          'terms': 'Drivers must be 21 or older.',
        }
      : null,
  'finance': finance
      ? {
          'rate_percent': 9.5,
          'down_percent': 20,
          'months': [12, 24, 36],
        }
      : null,
};

Map<String, dynamic> showroomCarJson({
  int id = 1,
  String listing = 'sale',
  String condition = 'used',
  String title = 'Toyota Corolla',
  bool saved = false,
}) => {
  'id': id,
  'listing': listing,
  'condition': condition,
  'title': title,
  'make': title.split(' ').first,
  'model': title.split(' ').last,
  'year': 2021,
  'trim': 'XLi',
  'body': 'sedan',
  'fuel': 'petrol',
  'transmission': 'automatic',
  'mileage_km': 42000,
  'colour': 'White',
  'reference': 'NM-$id',
  'currency': 'USD',
  'price_cents': listing == 'sale' ? 1850000 : null,
  'negotiable': listing == 'sale',
  'daily_cents': listing == 'rent' ? 6000 : null,
  'weekly_cents': listing == 'rent' ? 36000 : null,
  'photo': null,
  'status': 'available',
  'featured': id == 1,
  'saved': saved,
};

Map<String, dynamic> showroomDetailJson({
  int id = 1,
  String listing = 'sale',
  String title = 'Toyota Corolla',
}) => {
  ...showroomCarJson(id: id, listing: listing, title: title),
  'photos': <String>[],
  'description': 'One owner, full service history.',
  'features': ['Rear camera', 'Cruise control'],
  'engine': '1.6 L',
  'horsepower': 121,
  'seats': 5,
  'doors': 4,
  'drive': 'fwd',
  'inspection': listing == 'sale'
      ? {
          'score': 92,
          'date': '2026-10-02',
          'notes': 'Tyres replaced.',
          'parts': [
            {'name': 'Engine', 'score': 95},
            {'name': 'Body', 'score': 88},
          ],
        }
      : null,
  'warranty_months': 12,
  'finance': listing == 'sale'
      ? {
          'rate_percent': 9.5,
          'down_percent': 20,
          'down_cents': 370000,
          'terms': [
            {'months': 12, 'monthly_cents': 129000},
            {'months': 36, 'monthly_cents': 47000},
          ],
        }
      : null,
  'can': {'inquire': true, 'test_drive': listing == 'sale', 'rent': true},
  'similar': [showroomCarJson(id: 9, title: 'Honda Civic')],
};

Map<String, dynamic> _page(List<Map<String, dynamic>> items) => {
  'items': items,
  'page': 1,
  'per_page': 20,
  'total': items.length,
  'total_pages': 1,
};

Map<String, dynamic> _price() => {
  'days': 3,
  'daily_cents': 6000,
  'weeks': 0,
  'rent_cents': 18000,
  'insurance_cents': 0,
  'delivery_cents': 0,
  'total_cents': 18000,
  'payment_mode': 'deposit',
  'pay_now_cents': 3600,
  'at_pickup_cents': 14400,
  'security': {'mode': 'showroom', 'cents': 50000, 'return_days': 7},
  'due_now_cents': 3600,
};

Map<String, dynamic> showroomRentalJson({int id = 7}) => {
  'id': id,
  'reference': 'R-$id',
  'status': 'awaiting_payment',
  'vehicle': {'id': 2, 'title': 'Kia Picanto', 'year': 2023, 'photo': null},
  'pickup_date': isoDate(DateTime.now().add(const Duration(days: 2))),
  'return_date': isoDate(DateTime.now().add(const Duration(days: 5))),
  'pickup_time': '09:00',
  'delivery_address': null,
  'insurance': false,
  'currency': 'USD',
  'price': _price(),
  'paid_cents': 0,
  'refund_cents': 0,
  'due_now_cents': 3600,
  'owed_at_pickup_cents': 14400,
  'payment_status': 'unpaid',
  'security_status': 'due',
  'hold_until': DateTime.now()
      .add(const Duration(minutes: 30))
      .toUtc()
      .toIso8601String(),
  'can_pay': true,
  'can_cancel': true,
  'cancellation': null,
};

Map<String, dynamic> showroomTestDriveJson({int id = 4}) => {
  'id': id,
  'status': 'requested',
  'vehicle': {'id': 1, 'title': 'Toyota Corolla', 'year': 2021},
  'date': isoDate(DateTime.now().add(const Duration(days: 1))),
  'time': '10:00',
  'minutes': 30,
  'note': null,
  'reply': null,
  'can_cancel': true,
};

Map<String, dynamic> showroomSellRequestJson({int id = 5}) => {
  'id': id,
  'status': 'new',
  'make': 'Hyundai',
  'model': 'Elantra',
  'year': 2018,
  'mileage_km': 90000,
  'currency': 'USD',
  'photos': <String>[],
  'offer_cents': null,
  'reply': null,
};

Map<String, dynamic> showroomInquiryJson({int id = 3}) => {
  'id': id,
  'kind': 'question',
  'status': 'answered',
  'vehicle': {'id': 1, 'title': 'Toyota Corolla', 'year': 2021},
  'message': 'Is it still available?',
  'reply': 'Yes, come by any day.',
  'replied_at': '2026-11-02T10:00:00Z',
  'created_at': '2026-11-01T10:00:00Z',
};

/// The fake API's answers to the showroom's requests.
Object? showroomAnswer(
  String method,
  String path,
  Map<String, dynamic>? query,
  Object? body,
) {
  if (method == 'GET' && path == '/showroom/filters') {
    return {
      'counts': {'new': 3, 'used': 5, 'rent': 2},
      'makes': [
        {
          'name': 'Toyota',
          'count': 4,
          'models': [
            {'id': 'Corolla', 'count': 3},
            {'id': 'Camry', 'count': 1},
          ],
        },
      ],
      'bodies': [
        {'id': 'sedan', 'count': 6},
      ],
      'fuels': [
        {'id': 'petrol', 'count': 6},
      ],
      'transmissions': [
        {'id': 'automatic', 'count': 6},
      ],
      'years': {'min': 2015, 'max': 2025},
      'price': {'min': 900000, 'max': 4500000},
      'daily': {'min': 4000, 'max': 9000},
      'mileage_max': 160000,
      'sorts': ['newest', 'price_asc', 'price_desc'],
    };
  }
  if (method == 'GET' && path == '/showroom/vehicles') {
    final rent = query?['listing'] == 'rent';
    return _page([
      if (!rent) showroomCarJson(),
      showroomCarJson(id: 2, listing: 'rent', title: 'Kia Picanto'),
    ]);
  }
  if (method == 'GET' && path == '/showroom/vehicles/1') {
    return showroomDetailJson();
  }
  if (method == 'GET' && path == '/showroom/vehicles/2') {
    return showroomDetailJson(id: 2, listing: 'rent', title: 'Kia Picanto');
  }
  if (method == 'GET' && path.endsWith('/availability')) {
    return {'busy': const [], 'closed_days': const <int>[], 'bookable': true};
  }
  if (method == 'GET' && path.endsWith('/test-drive-slots')) {
    return {
      'date': query?['date'],
      'minutes': 30,
      'slots': [
        {'time': '10:00', 'free': true},
        {'time': '10:30', 'free': false},
        {'time': '11:00', 'free': true},
      ],
    };
  }
  if (method == 'POST' && path == '/showroom/rentals/quote') {
    return {..._price(), 'currency': 'USD', 'available': true};
  }
  if (method == 'POST' && path == '/me/showroom/rentals') {
    return showroomRentalJson();
  }
  if (method == 'GET' && path == '/me/showroom/rentals/7') {
    return showroomRentalJson();
  }
  if (method == 'GET' && path == '/me/showroom/rentals') {
    return _page([showroomRentalJson()]);
  }
  if (method == 'POST' && path == '/me/showroom/rentals/7/pay') {
    return {
      'url': 'https://pay.yallapp.com.tr/pay/tok-7',
      'expires_at': '2026-12-31T10:00:00Z',
      'amount_cents': 3600,
      'currency': 'USD',
    };
  }
  if (method == 'POST' && path == '/me/showroom/test-drives') {
    return showroomTestDriveJson();
  }
  if (method == 'GET' && path == '/me/showroom/test-drives') {
    return _page([showroomTestDriveJson()]);
  }
  if (method == 'POST' && path == '/showroom/uploads') {
    final size = (body as Map?)?['size'] as int? ?? 1;
    return {
      'id': 'u1',
      'kind': 'image',
      'upload_url': 'https://media.example.com/u1',
      'chunk_bytes': 1024,
      'size': size,
    };
  }
  if (method == 'POST' && path == '/me/showroom/sell-requests') {
    return showroomSellRequestJson();
  }
  if (method == 'GET' && path == '/me/showroom/sell-requests/5') {
    return showroomSellRequestJson();
  }
  if (method == 'GET' && path == '/me/showroom/sell-requests') {
    return _page([showroomSellRequestJson()]);
  }
  if (method == 'POST' && path == '/me/showroom/inquiries') {
    return showroomInquiryJson(id: 8);
  }
  if (method == 'GET' && path == '/me/showroom/inquiries') {
    return _page([showroomInquiryJson()]);
  }
  if (method == 'GET' && path == '/me/showroom/saved') {
    return {
      'items': [showroomCarJson(saved: true)],
    };
  }
  return null;
}
