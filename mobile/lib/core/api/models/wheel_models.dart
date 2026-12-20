import 'json.dart';
import 'money_models.dart';

/// 289.15 The shop's spin wheel (`GET /store/wheel`, `POST /me/wheel/spin`,
/// docs/api/openapi.yaml): its slices without their chances, and a
/// customer's spin with the code they won. A shop without one, and an older
/// server, answer not found: nothing shows.

/// What a slice gives.
enum WheelPrizeKind { percent, amount, none }

/// How often a customer may spin: once ever, once every 24 hours or once
/// every 7 days.
enum WheelFrequency { once, day, week }

/// `WheelPrize`: a share or an amount off (with the code's minimum order),
/// or no prize this time. Amounts in the customer's currency when the
/// server sent it.
class WheelPrize {
  const WheelPrize({
    required this.kind,
    this.percentOff,
    this.amountOff,
    this.minOrder,
  });

  static const none = WheelPrize(kind: WheelPrizeKind.none);

  static WheelPrize fromJson(Object? value) {
    if (value is! Map) return none;
    final json = asJson(value);
    final kind = enumFrom(
      WheelPrizeKind.values,
      json['kind'],
      WheelPrizeKind.none,
    );
    if (kind == WheelPrizeKind.none) return none;
    return WheelPrize(
      kind: kind,
      percentOff: optInt(json, 'percent_off'),
      amountOff: customerText(json, 'amount_off_formatted'),
      minOrder: customerText(json, 'min_order_formatted'),
    );
  }

  final WheelPrizeKind kind;
  final int? percentOff;

  /// "₺50".
  final String? amountOff;

  /// "₺300": the code is for orders of it or more; null for any order.
  final String? minOrder;

  bool get isPrize => kind != WheelPrizeKind.none;
}

/// One slice, in its place around the wheel.
class WheelSlice {
  const WheelSlice({required this.label, required this.prize});

  static WheelSlice? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    return WheelSlice(
      label: optString(json, 'label') ?? '',
      prize: WheelPrize.fromJson(json['prize']),
    );
  }

  final String label;
  final WheelPrize prize;
}

/// `WheelSpin` (and `WheelSpinResult`): where the wheel stopped, the prize
/// and the customer's own code for it.
class WheelSpin {
  const WheelSpin({
    required this.sliceIndex,
    required this.label,
    required this.prize,
    this.code,
    this.expiresAt,
    this.createdAt,
    this.nextSpinAt,
  });

  factory WheelSpin.fromJson(Json json) => WheelSpin(
    sliceIndex: optInt(json, 'slice_index') ?? 0,
    label: optString(json, 'label') ?? '',
    prize: WheelPrize.fromJson(json['prize']),
    code: optString(json, 'code'),
    expiresAt: optDate(json, 'expires_at'),
    createdAt: optDate(json, 'created_at'),
    nextSpinAt: optDate(json, 'next_spin_at'),
  );

  static WheelSpin? tryParse(Object? value) =>
      value is Map ? WheelSpin.fromJson(asJson(value)) : null;

  final int sliceIndex;
  final String label;
  final WheelPrize prize;

  /// The code to use in the cart, for one order; null for no prize.
  final String? code;
  final DateTime? expiresAt;
  final DateTime? createdAt;

  /// After a spin: when the customer can spin again (null: never, once).
  final DateTime? nextSpinAt;

  bool get won => code != null && code!.isNotEmpty;

  /// Its code no longer works (by its date; the cart says if it's used).
  bool expired(DateTime now) => expiresAt != null && expiresAt!.isBefore(now);
}

/// `Wheel`: the shop's wheel as the customer sees it.
class StoreWheel {
  const StoreWheel({
    required this.open,
    this.slices = const [],
    this.frequency,
    this.codeDays,
    this.signedIn = false,
    this.canSpin = false,
    this.nextSpinAt,
    this.lastSpin,
  });

  static const closed = StoreWheel(open: false);

  factory StoreWheel.fromJson(Json json) {
    final slices = [
      for (final s
          in json['slices'] is List ? json['slices'] as List : const [])
        ?WheelSlice.tryParse(s),
    ];
    return StoreWheel(
      // Fewer than two slices isn't a wheel to turn.
      open: boolOr(json, 'open', false) && slices.length >= 2,
      slices: slices,
      frequency: enumOrNull(WheelFrequency.values, json['frequency']),
      codeDays: optInt(json, 'code_days'),
      signedIn: boolOr(json, 'signed_in', false),
      canSpin: boolOr(json, 'can_spin', false),
      nextSpinAt: optDate(json, 'next_spin_at'),
      lastSpin: WheelSpin.tryParse(json['last_spin']),
    );
  }

  final bool open;
  final List<WheelSlice> slices;
  final WheelFrequency? frequency;
  final int? codeDays;
  final bool signedIn;

  /// The signed-in customer can spin now.
  final bool canSpin;

  /// When they can again; null: now, never (once), or not signed in.
  final DateTime? nextSpinAt;
  final WheelSpin? lastSpin;
}
