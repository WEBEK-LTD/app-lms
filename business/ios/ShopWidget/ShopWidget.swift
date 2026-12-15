import AppIntents
import SwiftUI
import WidgetKit

/// 214 The home-screen widget (small and medium): the shop's sales today in
/// its currency, its orders today and the new orders waiting; tapped, the
/// app opens on that shop's orders. It reads `GET /widget` of the Owner API
/// with the widget's own read-only token (kept by the app in the shared
/// keychain item, WidgetShared), every 15 minutes or so and whenever the app
/// asks (a new order, an order accepted, the app opened).

// MARK: - The data
//
// WidgetDay and WidgetAPI (`GET /widget`, its figures kept in the App Group
// or the extension's own defaults) are in Shared/WidgetShared.swift: 275 the
// app reads them too, for the widgets to show at once.

// MARK: - Which shop (asked when the account has several)

struct ShopEntity: AppEntity {
  static var typeDisplayRepresentation: TypeDisplayRepresentation = "widget.shop"
  static var defaultQuery = ShopQuery()

  var id: String
  var name: String

  var displayRepresentation: DisplayRepresentation { DisplayRepresentation(title: "\(name)") }
}

struct ShopQuery: EntityQuery {
  private func shops() async -> [ShopEntity] {
    let day = await WidgetAPI.fetch(nil) ?? WidgetAPI.cached(nil)
    return (day?.apps ?? []).map { ShopEntity(id: $0.id, name: $0.name) }
  }

  func entities(for identifiers: [String]) async throws -> [ShopEntity] {
    await shops().filter { identifiers.contains($0.id) }
  }

  func suggestedEntities() async throws -> [ShopEntity] { await shops() }

  func defaultResult() async -> ShopEntity? { await shops().first }
}

struct ChooseShopIntent: WidgetConfigurationIntent {
  static var title: LocalizedStringResource = "widget.choose"
  static var description = IntentDescription("widget.description")

  @Parameter(title: "widget.shop")
  var shop: ShopEntity?
}

// MARK: - The timeline (every widget's: one read gives them all their figures)

struct ShopEntry: TimelineEntry {
  var date: Date
  var day: WidgetDay?
  var signedIn: Bool
  /// The figures are the last ones: this read failed.
  var stale: Bool
  var lang: String
}

struct ShopProvider: AppIntentTimelineProvider {
  private var lang: String { WidgetShared.read()?.lang ?? "en" }

  func placeholder(in context: Context) -> ShopEntry {
    let days = (0..<7).map { WidgetDay.Week.Day(date: "", amount_cents: [3, 5, 4, 6, 2, 7, 5][$0] * 10000) }
    return ShopEntry(
      date: .now,
      day: WidgetDay(
        apps: [],
        app: .init(
          id: "", name: "Yallapp Business", date: nil,
          sales: .init(amount_cents: 0, currency: "TRY", formatted: "₺0.00"), orders: 0, waiting: 0,
          recent: [],
          week: .init(currency: "TRY", total: .init(amount_cents: 320000, currency: "TRY", formatted: "₺3,200.00"), days: days)),
        updated_at: nil),
      signedIn: true, stale: false, lang: lang)
  }

  func snapshot(for configuration: ChooseShopIntent, in context: Context) async -> ShopEntry {
    if context.isPreview { return placeholder(in: context) }
    return await entry(for: configuration)
  }

  func timeline(for configuration: ChooseShopIntent, in context: Context) async -> Timeline<ShopEntry> {
    let entry = await entry(for: configuration)
    // About every 15 minutes; the app asks for more on a new order.
    return Timeline(entries: [entry], policy: .after(.now.addingTimeInterval(15 * 60)))
  }

  private func entry(for configuration: ChooseShopIntent) async -> ShopEntry {
    let appId = configuration.shop?.id
    // Signed in: the widget's token, or (275) the app said so in the App Group.
    let signedIn = WidgetShared.read()?.token != nil || WidgetShared.signedInByApp
    let fresh = await WidgetAPI.fetch(appId)
    let shown = fresh ?? (signedIn ? WidgetAPI.cached(appId) : nil)
    return ShopEntry(
      date: shown?.updatedAt ?? .now, day: shown,
      signedIn: WidgetShared.read()?.token != nil || WidgetShared.signedInByApp,
      // The app's own recent figures (275, the App Group) aren't stale.
      stale: fresh == nil && shown != nil && (shown?.updatedAt ?? .distantPast) < .now.addingTimeInterval(-20 * 60),
      lang: lang)
  }
}

// MARK: - The look (Business's: Ivory and Midnight, the Ember accent; no gradients)

enum Palette {
  private static func rgb(_ hex: UInt32) -> Color {
    Color(
      red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255,
      blue: Double(hex & 0xFF) / 255)
  }

  static func background(_ s: ColorScheme) -> Color { s == .dark ? rgb(0x1B1A36) : rgb(0xFFFFFF) }
  static func ink(_ s: ColorScheme) -> Color { s == .dark ? rgb(0xF4EFE6) : rgb(0x0E0D24) }
  static func muted(_ s: ColorScheme) -> Color { s == .dark ? rgb(0xB9B6CC) : rgb(0x5C5A73) }
  static func accent(_ s: ColorScheme) -> Color { s == .dark ? rgb(0xFF7A47) : rgb(0xE8572A) }
  static func line(_ s: ColorScheme) -> Color { s == .dark ? rgb(0x34325A) : rgb(0xE6E2DA) }
  static func bar(_ s: ColorScheme) -> Color { s == .dark ? rgb(0x4A4870) : rgb(0xC9C5D6) }
}

/// The widgets' frame: the app's language and direction, Western digits,
/// the card's colour, and where a tap goes.
struct WidgetFrame: ViewModifier {
  @Environment(\.colorScheme) private var scheme
  var lang: String
  var link: URL
  /// Lock Screen accessories keep the system's own background.
  var card = true

  func body(content: Content) -> some View {
    content
      .environment(\.layoutDirection, lang == "ar" ? .rightToLeft : .leftToRight)
      .environment(\.locale, WidgetShared.locale(lang))
      .widgetURL(link)
      .containerBackground(for: .widget) {
        if card { Palette.background(scheme) } else { Color.clear }
      }
  }
}

extension View {
  func widgetFrame(_ lang: String, link: URL, card: Bool = true) -> some View {
    modifier(WidgetFrame(lang: lang, link: link, card: card))
  }
}

extension ShopEntry {
  func word(_ key: String) -> String { WidgetShared.word(key, lang) }

  /// The app opened on [widget]'s screen of this shop ("orders", 275 "today").
  func link(_ widget: String = "orders") -> URL {
    var data = ["widget": widget]
    if let id = day?.app?.id { data["app_id"] = id }
    return WidgetShared.link(data)
  }

  /// "Updated 14:05", or that this read failed.
  var footer: String {
    stale ? word("widget.offline") : String(format: word("widget.updated"), Self.time.string(from: date))
  }

  static let time: DateFormatter = {
    let f = DateFormatter()
    f.locale = Locale(identifier: "en_US_POSIX")
    f.dateFormat = "HH:mm"
    return f
  }()
}

/// Signed out, or nothing read yet.
struct WidgetEmpty: View {
  @Environment(\.colorScheme) private var scheme
  var entry: ShopEntry

  var body: some View {
    VStack(alignment: .leading, spacing: 6) {
      Text(verbatim: "Yallapp Business").font(.caption.weight(.semibold)).foregroundStyle(Palette.ink(scheme))
      Spacer(minLength: 0)
      Text(entry.word(entry.signedIn ? "widget.offline" : "widget.signIn"))
        .font(.footnote)
        .foregroundStyle(Palette.muted(scheme))
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
  }
}

// MARK: - Today (214; 275 the website's orders counted in by the server)

struct ShopWidgetView: View {
  @Environment(\.widgetFamily) private var family
  @Environment(\.colorScheme) private var scheme
  var entry: ShopEntry

  var body: some View {
    content.widgetFrame(entry.lang, link: entry.link())
  }

  @ViewBuilder private var content: some View {
    if let app = entry.day?.app {
      if family == .systemSmall { small(app) } else { medium(app) }
    } else {
      WidgetEmpty(entry: entry)
    }
  }

  private func small(_ app: WidgetDay.App) -> some View {
    VStack(alignment: .leading, spacing: 0) {
      Text(app.name).font(.caption.weight(.medium)).foregroundStyle(Palette.muted(scheme)).lineLimit(1)
      Spacer(minLength: 4)
      Text(entry.word("widget.sales")).font(.caption2).foregroundStyle(Palette.muted(scheme)).lineLimit(1)
      sales(app, .title3)
      Spacer(minLength: 6)
      HStack(alignment: .firstTextBaseline, spacing: 14) {
        figure(entry.word("widget.orders"), app.orders, accent: false)
        figure(entry.word("widget.waiting"), app.waiting, accent: app.waiting > 0)
      }
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
  }

  private func medium(_ app: WidgetDay.App) -> some View {
    HStack(spacing: 16) {
      VStack(alignment: .leading, spacing: 0) {
        Text(app.name).font(.caption.weight(.medium)).foregroundStyle(Palette.muted(scheme)).lineLimit(1)
        Spacer(minLength: 4)
        Text(entry.word("widget.sales")).font(.caption2).foregroundStyle(Palette.muted(scheme)).lineLimit(1)
        sales(app, .title)
        Spacer(minLength: 4)
        Text(entry.footer).font(.caption2).foregroundStyle(Palette.muted(scheme)).lineLimit(1)
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
      Rectangle().fill(Palette.line(scheme)).frame(width: 1)
      VStack(alignment: .leading, spacing: 12) {
        figure(entry.word("widget.orders"), app.orders, accent: false)
        figure(entry.word("widget.waiting"), app.waiting, accent: app.waiting > 0)
      }
      .frame(maxWidth: .infinity, alignment: .leading)
    }
  }

  private func sales(_ app: WidgetDay.App, _ font: Font) -> some View {
    VStack(alignment: .leading, spacing: 1) {
      Text(verbatim: app.sales?.formatted ?? "0")
        .font(font.weight(.semibold))
        .foregroundStyle(Palette.ink(scheme))
        .minimumScaleFactor(0.6)
        .lineLimit(1)
      // 275.9 "≈ ₺1,200": converted at the day's rates, their source under it.
      if let converted = app.converted, converted.sales { RatesSource(text: converted.attribution) }
    }
  }

  private func figure(_ label: String, _ value: Int, accent: Bool) -> some View {
    VStack(alignment: .leading, spacing: 1) {
      // Western digits in every language, as the app writes them.
      Text(verbatim: String(value))
        .font(.headline.weight(.semibold))
        .foregroundStyle(accent ? Palette.accent(scheme) : Palette.ink(scheme))
      Text(label).font(.caption2).foregroundStyle(Palette.muted(scheme)).lineLimit(1)
    }
  }
}

/// 275.9 The rates' source under an amount with converted money, in its own
/// words (English in every language, as its terms ask).
struct RatesSource: View {
  @Environment(\.colorScheme) private var scheme
  var text: String

  var body: some View {
    Text(verbatim: text)
      .font(.system(size: 9))
      .foregroundStyle(Palette.muted(scheme))
      .lineLimit(2)
      .minimumScaleFactor(0.8)
  }
}

struct ShopWidget: Widget {
  var body: some WidgetConfiguration {
    AppIntentConfiguration(kind: "ShopWidget", intent: ChooseShopIntent.self, provider: ShopProvider()) {
      ShopWidgetView(entry: $0)
    }
    .configurationDisplayName("widget.name")
    .description("widget.description")
    .supportedFamilies([.systemSmall, .systemMedium])
  }
}

@main
struct YallappWidgets: WidgetBundle {
  var body: some Widget {
    ShopWidget()
    LatestOrdersWidget()
    WeekWidget()
    WaitingWidget()
    OrderLiveActivity()
  }
}
