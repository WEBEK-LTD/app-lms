import Foundation
import Security

#if canImport(ActivityKit) && os(iOS)
import ActivityKit
#endif

/// 214 What the app and its widget extension (ShopWidget) share, compiled
/// into both targets; 315 and into the watch's app and its widget (WatchApp,
/// WatchWidget), where the keychain item is the watch's own.
///
/// The widget's settings (the Owner API's address, the widget's own
/// read-only token and the app's language) are one keychain item in the
/// access group both targets have (`keychain-access-groups` in their
/// entitlements; `YBKeychainGroup` in their Info.plist).
///
/// 275 With the App Group (`group.tr.com.yallapp.business`, `YBAppGroup` in
/// both Info.plists; the release build adds the entitlement once both App
/// IDs have the group: build/fastlane/Fastfile `business_ipa`), the app also
/// keeps the latest figures of `GET /widget` in the group's UserDefaults, so
/// the widgets show them at once; they still read the network with the
/// token to refresh. Without it (a build before the group, or a phone that
/// can't open it), each side keeps its own figures, as in 214.
enum WidgetShared {
  static let service = "tr.com.yallapp.business.widget"
  static let account = "config"

  /// 275 The App Group's ID (the owner's, in the Apple developer account).
  static var appGroup: String {
    let group = Bundle.main.object(forInfoDictionaryKey: "YBAppGroup") as? String
    guard let group, !group.isEmpty, !group.contains("$(") else { return "group.tr.com.yallapp.business" }
    return group
  }

  /// 275 The group's defaults, only when this build is entitled to the group
  /// (`UserDefaults(suiteName:)` alone would quietly keep them in the app's
  /// own container).
  static var groupDefaults: UserDefaults? {
    guard FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: appGroup) != nil else {
      return nil
    }
    return UserDefaults(suiteName: appGroup)
  }

  /// Where the widgets' figures are kept: the App Group's, else this side's own.
  static var store: UserDefaults { groupDefaults ?? .standard }

  /// The app's URL scheme: the widget and the Live Activity open the app
  /// with the push data it reads (`yallappbusiness://push?kind=…&order_id=…`).
  static let scheme = "yallappbusiness"

  struct Config: Codable, Equatable {
    var api: String
    var token: String?
    var lang: String
    /// 315 On the watch: the app chosen there, for its widget too.
    var app: String?
  }

  static var accessGroup: String? {
    let group = Bundle.main.object(forInfoDictionaryKey: "YBKeychainGroup") as? String
    guard let group, !group.isEmpty, !group.contains("$(") else { return nil }
    return group
  }

  private static func query() -> [String: Any] {
    var q: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: service,
      kSecAttrAccount as String: account,
    ]
    if let group = accessGroup { q[kSecAttrAccessGroup as String] = group }
    return q
  }

  /// The settings: the keychain item, else (275) what the app left in the
  /// App Group without the token (the widgets then show the app's figures).
  static func read() -> Config? {
    if let config = readKeychain() { return config }
    guard let shared = groupDefaults, let api = shared.string(forKey: "config_api") else { return nil }
    return Config(api: api, token: nil, lang: shared.string(forKey: "config_lang") ?? "en")
  }

  /// 275 Signed in, as the app last said in the App Group (false without it).
  static var signedInByApp: Bool { groupDefaults?.bool(forKey: "signed_in") ?? false }

  private static func readKeychain() -> Config? {
    var q = query()
    q[kSecReturnData as String] = true
    q[kSecMatchLimit as String] = kSecMatchLimitOne
    var out: CFTypeRef?
    guard SecItemCopyMatching(q as CFDictionary, &out) == errSecSuccess, let data = out as? Data else {
      return nil
    }
    return try? JSONDecoder().decode(Config.self, from: data)
  }

  static func write(_ config: Config) {
    // 275 The address, the language and whether signed in (never the token) in the App Group too.
    if let shared = groupDefaults {
      shared.set(config.api, forKey: "config_api")
      shared.set(config.lang, forKey: "config_lang")
      shared.set(config.token != nil, forKey: "signed_in")
    }
    guard let data = try? JSONEncoder().encode(config) else { return }
    let q = query()
    // Readable by the widget while the phone is locked, after its first unlock.
    let attributes: [String: Any] = [
      kSecValueData as String: data,
      kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly,
    ]
    if SecItemUpdate(q as CFDictionary, attributes as CFDictionary) == errSecItemNotFound {
      var add = q
      add.merge(attributes) { _, new in new }
      SecItemAdd(add as CFDictionary, nil)
    }
  }

  /// A link the app opens as if a push with [data] was tapped.
  static func link(_ data: [String: String]) -> URL {
    var c = URLComponents()
    c.scheme = scheme
    c.host = "push"
    c.queryItems = data.sorted { $0.key < $1.key }.map { URLQueryItem(name: $0.key, value: $0.value) }
    return c.url ?? URL(string: "\(scheme)://push")!
  }

  /// The push data of a link from [link], or nil for another URL.
  static func data(of url: URL) -> [String: String]? {
    guard url.scheme == scheme, url.host == "push",
      let items = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems
    else { return nil }
    var out: [String: String] = [:]
    for item in items { if let v = item.value { out[item.name] = v } }
    return out
  }

  /// Digits as the app writes them: Western in every language.
  @available(iOS 16.0, *)
  static func locale(_ lang: String) -> Locale {
    var c = Locale.Components(languageCode: Locale.LanguageCode(lang))
    c.numberingSystem = Locale.NumberingSystem("latn")
    return Locale(components: c)
  }

  /// The extension's words in the app's language (not only the phone's).
  static func word(_ key: String, _ lang: String, bundle: Bundle = .main) -> String {
    if let path = bundle.path(forResource: lang, ofType: "lproj"), let b = Bundle(path: path) {
      return b.localizedString(forKey: key, value: nil, table: nil)
    }
    return bundle.localizedString(forKey: key, value: nil, table: nil)
  }
}

// MARK: - 275 The figures (`GET /widget`), read by the app and the widgets

struct WidgetShop: Codable, Hashable {
  var id: String
  var name: String
}

struct WidgetMoney: Codable, Hashable {
  var amount_cents: Int
  var currency: String
  var formatted: String
}

struct WidgetDay: Codable {
  /// 275 One of the latest orders (the app's own or the website's; 275.8 the
  /// Studio's: `food`, `market`, `delivery`, `ride`).
  struct Order: Codable, Hashable {
    var id: Int
    var source: String
    var number: String
    var customer: String?
    var total: WidgetMoney
    var status: String
    var status_label: String
    var waiting: Bool
    var created_at: String

    var isWebsite: Bool { source == "website" }
    /// The shop's order numbers read after "#"; the Studio's references as they are (F-1012).
    var shownNumber: String { (source == "app" || isWebsite) ? "#\(number)" : number }

    /// The push data that opens it in the app on its own screen (as its "new order" push does).
    func link(_ appId: String) -> [String: String] {
      let key: String
      switch source {
      case "website": key = "site_order_id"
      case "food": key = "food_order_id"
      case "market": key = "market_order_id"
      case "delivery": key = "shipment_id"
      case "ride": key = "ride_id"
      default: key = "order_id"
      }
      return ["app_id": appId, key: String(id)]
    }
  }
  /// 275 The last 7 days' sales, today last.
  struct Week: Codable {
    struct Day: Codable, Hashable {
      var date: String
      var amount_cents: Int
    }
    var currency: String?
    var total: WidgetMoney?
    var days: [Day]
  }
  /// 275.9 Website orders in another currency converted at the platform's
  /// daily rates: which amounts have them, and the source's words to show.
  struct Converted: Codable {
    var sales: Bool
    var week: Bool
    var attribution: String
    var rates_date: String?
  }
  struct App: Codable {
    var id: String
    var name: String
    var date: String?
    var sales: WidgetMoney?
    var orders: Int
    var waiting: Int
    // 275 Missing from servers before 275.
    var recent: [Order]?
    var week: Week?
    // 275.9 Asked with `rates=1`; null when nothing was converted.
    var converted: Converted?
  }
  var apps: [WidgetShop]
  var app: App?
  var updated_at: String?

  /// When the server read these figures.
  var updatedAt: Date? {
    guard let updated_at else { return nil }
    let f = ISO8601DateFormatter()
    f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
    return f.date(from: updated_at) ?? ISO8601DateFormatter().date(from: updated_at)
  }
}

enum WidgetAPI {
  private static var defaults: UserDefaults { WidgetShared.store }
  /// A read this recent is used again: the widgets of one shop reload together.
  private static let fresh: TimeInterval = 5

  /// 315 The watch reads the same figures, with more of the latest orders, at
  /// a path and with a token of its own.
  #if os(watchOS)
  static let path = "/watch"
  #else
  static let path = "/widget"
  #endif

  static func cached(_ appId: String?) -> WidgetDay? {
    guard let data = defaults.data(forKey: "cache_\(appId ?? "default")") else { return nil }
    return try? JSONDecoder().decode(WidgetDay.self, from: data)
  }

  static func clearCache() {
    for key in defaults.dictionaryRepresentation().keys where key.hasPrefix("cache_") {
      defaults.removeObject(forKey: key)
    }
  }

  /// Read anew next time (a new order's push, the app asking).
  static func expire() {
    for key in defaults.dictionaryRepresentation().keys where key.hasPrefix("cache_at_") {
      defaults.removeObject(forKey: key)
    }
  }

  static func keep(_ data: Data, _ key: String) {
    defaults.set(data, forKey: "cache_\(key)")
    defaults.set(Date().timeIntervalSince1970, forKey: "cache_at_\(key)")
  }

  /// nil: signed out (no token, or the server said so) or offline. With
  /// [config] (the app's own, as it hands it over), else the shared one.
  static func fetch(_ appId: String?, config given: WidgetShared.Config? = nil) async -> WidgetDay? {
    let key = appId ?? "default"
    let at = defaults.double(forKey: "cache_at_\(key)")
    if at > 0, Date().timeIntervalSince1970 - at < fresh, let day = cached(appId) { return day }
    guard let config = given ?? WidgetShared.read(), let token = config.token,
      var c = URLComponents(string: config.api + path)
    else {
      // The app's figures stay while it says it is signed in (275: its token in the keychain unread here).
      if !WidgetShared.signedInByApp { clearCache() }
      return nil
    }
    // 275.9 The widgets show the rates' source under converted money: they may have it.
    c.queryItems = [URLQueryItem(name: "rates", value: "1")] + (appId.map { [URLQueryItem(name: "app_id", value: $0)] } ?? [])
    guard let url = c.url else { return nil }
    var request = URLRequest(url: url, timeoutInterval: 10)
    request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
    request.setValue("application/json", forHTTPHeaderField: "Accept")
    request.setValue(config.lang, forHTTPHeaderField: "Accept-Language")
    do {
      let (data, response) = try await URLSession.shared.data(for: request)
      let status = (response as? HTTPURLResponse)?.statusCode ?? 0
      if status == 401 {
        clearCache()
        return nil
      }
      guard status == 200, let day = try? JSONDecoder().decode(WidgetDay.self, from: data) else {
        return nil
      }
      keep(data, key)
      // The first app's figures are also that app's own.
      if appId == nil, let id = day.app?.id { keep(data, id) }
      return day
    } catch {
      return nil
    }
  }

  /// 275 The app, signed in: every shop's figures into the App Group (at
  /// most 6), so the widgets show them at once. Nothing without the group:
  /// the widgets read for themselves then.
  static func snapshot(_ config: WidgetShared.Config) async {
    guard WidgetShared.groupDefaults != nil, config.token != nil else { return }
    expire()
    guard let first = await fetch(nil, config: config) else { return }
    for shop in first.apps.prefix(6) where shop.id != first.app?.id {
      _ = await fetch(shop.id, config: config)
    }
  }
}

#if canImport(ActivityKit) && os(iOS)
/// 214 A new order on the lock screen and the Dynamic Island until it is
/// accepted or opened. The field names are the push's `attributes` and
/// `content-state` keys (lib/owner/live-activity.ts); times in seconds since
/// 1970.
@available(iOS 16.1, *)
struct OrderActivityAttributes: ActivityAttributes {
  struct ContentState: Codable, Hashable {
    /// False once accepted elsewhere (the activity then ends).
    var waiting: Bool
  }

  var appId: String
  /// new_order, new_food_order or new_market_order.
  var kind: String
  var orderId: String
  /// "1042", "F-1047".
  var number: String
  /// The customer's first name ("" when unknown).
  var customer: String
  /// The total as the shop writes it ("₺250.00").
  var total: String
  var placedAt: Double
  var lang: String

  /// The push data that opens this order in the app.
  var pushData: [String: String] {
    let idKey: String
    switch kind {
    case "new_food_order": idKey = "food_order_id"
    case "new_market_order": idKey = "market_order_id"
    default: idKey = "order_id"
    }
    return ["type": "owner", "kind": kind, "app_id": appId, idKey: orderId]
  }
}
#endif
