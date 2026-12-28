// 302 The courier's days as the app reads them.
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';

void main() {
  final summary = CourierSummary.fromJson({
    'currency': 'EGP',
    'today': '2026-03-01',
    'days': [
      {
        'date': '2026-03-01',
        'delivered': 4,
        'distance_km': 3.6,
        'collected': '82.50',
      },
      {
        'date': '2026-02-27',
        'delivered': 1,
        'distance_km': 1.2,
        'collected': '10.00',
      },
      {
        'date': '2026-02-10',
        'delivered': 2,
        'distance_km': 8,
        'collected': '40.00',
      },
    ],
  });

  test('today, the week and the month add up', () {
    expect(summary.total(1).delivered, 4);
    expect(summary.total(7).delivered, 5);
    expect(summary.total(7).collected, 92.5);
    expect(summary.total(30).delivered, 7);
    expect(summary.total(30).distanceKm, closeTo(12.8, 0.001));
  });

  test('days without a delivery are there as zeros, oldest first', () {
    final week = summary.lastDays(7);
    expect(week.map((d) => d.delivered), [0, 0, 0, 0, 1, 0, 4]);
    expect(week.first.date, DateTime.utc(2026, 2, 23));
    expect(week.last.date, summary.today);
  });

  test('a courier with no deliveries yet has zeros', () {
    final none = CourierSummary.fromJson({
      'currency': 'TRY',
      'today': '2026-03-01',
      'days': <Object>[],
    });
    expect(none.total(30).delivered, 0);
    expect(none.lastDays(7), hasLength(7));
  });
}
