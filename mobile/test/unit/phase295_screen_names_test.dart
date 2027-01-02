import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:yallapp/core/routing/app_module.dart';
import 'package:yallapp/core/services/analytics.dart';
import 'package:yallapp/modules/bookings/bookings_routes.dart';
import 'package:yallapp/modules/car_showroom/car_showroom_routes.dart';
import 'package:yallapp/modules/community/community_routes.dart';
import 'package:yallapp/modules/delivery/delivery_routes.dart';
import 'package:yallapp/modules/donations/donations_routes.dart';
import 'package:yallapp/modules/events/events_routes.dart';
import 'package:yallapp/modules/food/food_routes.dart';
import 'package:yallapp/modules/lms/lms_routes.dart';
import 'package:yallapp/modules/news/news_routes.dart';
import 'package:yallapp/modules/real_estate/real_estate_routes.dart';
import 'package:yallapp/modules/home_services/home_services_routes.dart';
import 'package:yallapp/modules/realty/realty_routes.dart';
import 'package:yallapp/modules/rides/rides_routes.dart';
import 'package:yallapp/modules/school/school_routes.dart';
import 'package:yallapp/modules/shared/shared_routes.dart';
import 'package:yallapp/modules/store/store_routes.dart';
import 'package:yallapp/modules/travel/travel_routes.dart';

/// 295.18 The usage statistics name the screens people open. Every screen an
/// app of any type has, by the word it is reported with ([screenKindOf]): the
/// platform names each in English, Arabic and Turkish
/// (`src/lib/analytics/screens.ts`, checked by
/// `tests/unit/phase295-screen-names.test.ts` against the same file).
void main() {
  test('every screen of every app type is in the platform\'s list', () {
    final modules = <AppModule>[
      lmsModule,
      storeModule,
      bookingsModule,
      realEstateModule,
      realtyModule,
      hsModule,
      newsModule,
      eventsModule,
      donationsModule,
      deliveryModule,
      foodModule,
      ridesModule,
      schoolModule,
      travelModule,
      communityModule,
      showroomModule,
    ];
    final kinds = <String>{};
    void walk(List<RouteBase> routes, String above) {
      for (final route in routes) {
        var at = above;
        if (route is GoRoute) {
          at = route.path.startsWith('/') ? route.path : '$above/${route.path}';
          final kind = screenKindOf(
            at
                .replaceAll(RegExp(r':(slug|code)'), 'a1')
                .replaceAll(RegExp(r':\w+'), '1'),
          );
          if (kind != null) kinds.add(kind);
        }
        walk(route.routes, at);
      }
    }

    for (final module in modules) {
      walk(tabbedRoutes(module: module, tabs: module.defaultTabs(null)), '');
    }
    final list = kinds.toList()..sort();
    final file = File('test/support/screen_kinds.json');
    final now = '${const JsonEncoder.withIndent('  ').convert(list)}\n';
    if (Platform.environment['YALLAPP_WRITE_SCREEN_KINDS'] == '1') {
      file.writeAsStringSync(now);
    }
    expect(
      file.existsSync() ? file.readAsStringSync() : '',
      now,
      reason:
          'A screen was added or its address changed: write the list again '
          '(YALLAPP_WRITE_SCREEN_KINDS=1) and name it in screens.ts.',
    );
  });
}
