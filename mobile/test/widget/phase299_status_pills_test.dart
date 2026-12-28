import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/l10n/l10n.dart';
import 'package:yallapp/core/theme/app_theme.dart';
import 'package:yallapp/modules/delivery/widgets/delivery_widgets.dart';
import 'package:yallapp/modules/food/widgets/food_widgets.dart';
import 'package:yallapp/modules/rides/widgets/ride_widgets.dart';

import '../support/fixtures.dart';

/// 299.15 In the lists, a status stands at the card's end, not from its
/// middle on, and has the room its words need ("Courier on the way to
/// pickup" was cut beside a short reference).
void main() {
  Widget list(Locale locale, List<Widget> children) => MaterialApp(
    locale: locale,
    theme: buildAppTheme(
      primary: const Color(0xFF123B5D),
      brightness: Brightness.light,
      template: AppTemplate.classic,
      fontFamily: 'Bricolage Grotesque',
    ),
    localizationsDelegates: AppLocalizations.localizationsDelegates,
    supportedLocales: AppLocalizations.supportedLocales,
    home: Scaffold(body: ListView(children: children)),
  );

  final tiles = <String, (Widget, Type)>{
    'shipment': (
      ShipmentTile(
        shipment: Shipment.fromJson(shipmentJson(status: 'delivered')),
        onTap: () {},
      ),
      ShipmentStatusChip,
    ),
    'job': (
      JobTile(
        job: CourierJob.fromJson(courierJobJson(status: 'delivered')),
        onTap: () {},
      ),
      ShipmentStatusChip,
    ),
    'food order': (
      FoodOrderTile(
        order: FoodOrder.fromJson(foodOrderJson(status: 'delivered')),
        onTap: () {},
      ),
      FoodStatusChip,
    ),
    'restaurant order': (
      RestaurantOrderTile(
        order: RestaurantOrder.fromJson(deskOrderJson(status: 'delivered')),
        onTap: () {},
      ),
      FoodStatusChip,
    ),
    'ride': (
      RideTile(
        ride: Ride.fromJson(rideJson(status: 'completed')),
        onTap: () {},
      ),
      RideStatusChip,
    ),
    'driver ride': (
      DriverRideTile(
        ride: DriverRide.fromJson(driverRideJson(status: 'completed')),
        onTap: () {},
      ),
      RideStatusChip,
    ),
  };

  for (final locale in const [Locale('en'), Locale('ar')]) {
    testWidgets('299.15 a status stands at its card\'s end ($locale)', (
      tester,
    ) async {
      tester.view.physicalSize = const Size(360, 1200);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.reset);
      for (final MapEntry(key: name, value: (tile, chip)) in tiles.entries) {
        await tester.pumpWidget(list(locale, [tile]));
        await tester.pumpAndSettle();
        // The pill itself: its coloured box, not the room it has.
        final pill = tester.getRect(
          find
              .descendant(
                of: find.byType(chip),
                matching: find.byType(DecoratedBox),
              )
              .first,
        );
        final end = locale.languageCode == 'ar' ? pill.left : 360 - pill.right;
        expect(end, 16, reason: '$name in $locale');
      }
      expect(tester.takeException(), isNull);
    });
  }
}
