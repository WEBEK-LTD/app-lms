import 'json.dart';
import 'store_models.dart';

/// 289.17 A shop's live shopping (`GET /store/lives`, `GET /store/lives/{id}`,
/// `POST`/`DELETE /me/lives/{id}/reminder`, docs/api/openapi.yaml). The
/// video is on YouTube or Facebook; the app shows their player in a web view
/// and the shop's products under it. A shop without lives, and an older
/// server, answer not found or none: nothing shows.

/// Scheduled until the owner goes live (its planned start may have passed:
/// then it starts soon), live from then, ended once the owner ended it or 12
/// hours after it went live, cancelled when the owner cancelled it before it
/// went live or it wasn't put live within 12 hours of its planned start.
enum ShopLiveStatus { scheduled, live, ended, cancelled }

/// Where the video is.
enum ShopLivePlatform { youtube, facebook }

/// The player's address, only YouTube's or Facebook's own over https; null
/// for anything else.
Uri? livePlayerUri(String? value) {
  final uri = Uri.tryParse(value ?? '');
  if (uri == null || uri.scheme != 'https' || uri.userInfo.isNotEmpty) {
    return null;
  }
  final host = uri.host.toLowerCase();
  final youtube = host == 'www.youtube.com' && uri.path.startsWith('/embed/');
  final facebook =
      host == 'www.facebook.com' && uri.path == '/plugins/video.php';
  return youtube || facebook ? uri : null;
}

/// The video's own page, to open outside the app: YouTube's or Facebook's
/// over https; null for anything else.
Uri? liveWatchUri(String? value) {
  final uri = Uri.tryParse(value ?? '');
  if (uri == null || uri.scheme != 'https' || uri.userInfo.isNotEmpty) {
    return null;
  }
  final host = uri.host.toLowerCase().replaceFirst(RegExp(r'^(www|m)\.'), '');
  const hosts = {'youtube.com', 'youtu.be', 'facebook.com', 'fb.watch'};
  return hosts.contains(host) ? uri : null;
}

/// `ShopLiveSummary`: a live in the shop's list.
class ShopLiveSummary {
  const ShopLiveSummary({
    required this.id,
    required this.title,
    required this.status,
    required this.startsAt,
    required this.endsAt,
    required this.platform,
    this.startedAt,
    this.coverUrl,
    this.productCount = 0,
    this.reminded = false,
  });

  factory ShopLiveSummary.fromJson(Json json) => ShopLiveSummary(
    id: reqInt(json, 'id'),
    title: optString(json, 'title') ?? '',
    status: enumFrom(
      ShopLiveStatus.values,
      json['status'],
      ShopLiveStatus.ended,
    ),
    startsAt: reqDate(json, 'starts_at'),
    startedAt: optDate(json, 'started_at'),
    endsAt: optDate(json, 'ends_at') ?? reqDate(json, 'starts_at'),
    platform: enumFrom(
      ShopLivePlatform.values,
      json['platform'],
      ShopLivePlatform.youtube,
    ),
    coverUrl: optString(json, 'cover_url'),
    productCount: intOr(json, 'product_count', 0),
    reminded: boolOr(json, 'reminded', false),
  );

  static ShopLiveSummary? tryParse(Object? value) {
    if (value is! Map) return null;
    try {
      return ShopLiveSummary.fromJson(asJson(value));
    } on Object {
      return null;
    }
  }

  final int id;
  final String title;
  final ShopLiveStatus status;

  /// When it is planned to start.
  final DateTime startsAt;

  /// When the owner went live; null before (and for a live never put live).
  final DateTime? startedAt;

  /// When it ended or was cancelled, else when it will end at the latest.
  final DateTime endsAt;
  final ShopLivePlatform platform;
  final String? coverUrl;
  final int productCount;

  /// The signed-in customer asked to be reminded when it starts.
  final bool reminded;

  /// Planned and its start passed: the owner goes live soon.
  bool startsSoon(DateTime now) =>
      status == ShopLiveStatus.scheduled && !startsAt.isAfter(now);

  /// "YouTube" or "Facebook": brand names, the same in every language.
  String get platformName =>
      platform == ShopLivePlatform.youtube ? 'YouTube' : 'Facebook';
}

/// `LiveList`: live now first, then the upcoming, then the last few ended or
/// cancelled.
class StoreLives {
  const StoreLives({this.lives = const []});

  static const none = StoreLives();

  factory StoreLives.fromJson(Json json) => StoreLives(
    lives: [
      for (final l in json['lives'] is List ? json['lives'] as List : const [])
        ?ShopLiveSummary.tryParse(l),
    ],
  );

  final List<ShopLiveSummary> lives;

  /// The live on now, if any.
  ShopLiveSummary? get current {
    for (final l in lives) {
      if (l.status == ShopLiveStatus.live) return l;
    }
    return null;
  }

  /// The next live to start, if any (never a cancelled one).
  ShopLiveSummary? get next {
    ShopLiveSummary? soonest;
    for (final l in lives) {
      if (l.status != ShopLiveStatus.scheduled) continue;
      if (soonest == null || l.startsAt.isBefore(soonest.startsAt)) soonest = l;
    }
    return soonest;
  }

  /// What a banner shows: the live on now, else the next one.
  ShopLiveSummary? get featured => current ?? next;
}

/// `Live`: one live with its player, its products and, while it is on, the
/// product the owner shows now.
class StoreLive {
  const StoreLive({
    required this.summary,
    this.embedUrl,
    this.watchUrl,
    this.signedIn = false,
    this.products = const [],
    this.pinnedProduct,
  });

  factory StoreLive.fromJson(Json json) {
    final products = [
      for (final p
          in json['products'] is List ? json['products'] as List : const [])
        if (p is Map) ProductSummary.fromJson(asJson(p)),
    ];
    final pinned = json['pinned_product'];
    return StoreLive(
      summary: ShopLiveSummary.fromJson(json),
      embedUrl: livePlayerUri(optString(json, 'embed_url')),
      watchUrl: liveWatchUri(optString(json, 'watch_url')),
      signedIn: boolOr(json, 'signed_in', false),
      products: products,
      pinnedProduct: pinned is Map
          ? ProductSummary.fromJson(asJson(pinned))
          : null,
    );
  }

  final ShopLiveSummary summary;

  /// The player to show; null when the server's address isn't YouTube's or
  /// Facebook's own (then only the link to open it).
  final Uri? embedUrl;

  /// The video's own page, to open it outside the app.
  final Uri? watchUrl;
  final bool signedIn;
  final List<ProductSummary> products;

  /// "Now showing", while it is live; null otherwise.
  final ProductSummary? pinnedProduct;

  int get id => summary.id;
  ShopLiveStatus get status => summary.status;
}
