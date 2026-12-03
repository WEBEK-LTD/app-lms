import 'package:flutter/material.dart';

import '../theme/palette.dart';

/// 135.10 The day's rates come from ExchangeRate-API's open access endpoint,
/// whose terms ask for its attribution where the rates are used: the cart's
/// price in the customer's currency and Settings › Currency. Its own words, in
/// English in every language (as on the dashboard and the payment page).
/// 242 Plain text: the app opens no website the owner didn't set.
const ratesAttributionText = 'Rates By Exchange Rate API';

class RatesAttribution extends StatelessWidget {
  const RatesAttribution({
    super.key,
    this.alignment = AlignmentDirectional.centerEnd,
  });

  final AlignmentGeometry alignment;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Align(
      alignment: alignment,
      child: Padding(
        key: const Key('rates-attribution'),
        padding: const EdgeInsets.symmetric(horizontal: 2, vertical: 6),
        child: Text(
          ratesAttributionText,
          textDirection: TextDirection.ltr,
          style: TextStyle(fontSize: 12, color: p.textSecondary),
        ),
      ),
    );
  }
}
