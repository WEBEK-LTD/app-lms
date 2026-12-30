import SwiftUI
import WidgetKit

/// 315 On the watch face and in the Smart Stack: the orders waiting (round,
/// corner), with today's sales (rectangle, line). It reads `GET /watch` with
/// the watch's token from the keychain item it shares with the watch's app.

struct GlanceEntry: TimelineEntry {
  var date: Date
  var app: WidgetDay.App?
  var lang: String
}

struct GlanceProvider: TimelineProvider {
  private var lang: String { WidgetShared.read()?.lang ?? "en" }

  func placeholder(in context: Context) -> GlanceEntry {
    let sales = WidgetMoney(amount_cents: 425_000, currency: "TRY", formatted: "₺4,250")
    return GlanceEntry(date: .now, app: .init(id: "", name: "Yallapp Business", date: nil, sales: sales, orders: 12, waiting: 3), lang: lang)
  }

  func getSnapshot(in context: Context, completion: @escaping (GlanceEntry) -> Void) {
    if context.isPreview { return completion(placeholder(in: context)) }
    Task { completion(await entry()) }
  }

  func getTimeline(in context: Context, completion: @escaping (Timeline<GlanceEntry>) -> Void) {
    // About every 15 minutes; the watch's app asks for more when the iPhone hears of an order.
    Task { completion(Timeline(entries: [await entry()], policy: .after(.now.addingTimeInterval(15 * 60)))) }
  }

  private func entry() async -> GlanceEntry {
    let id = WidgetShared.read()?.app
    let day = await WidgetAPI.fetch(id)
    let signedIn = WidgetShared.read()?.token != nil
    return GlanceEntry(date: .now, app: (day ?? (signedIn ? WidgetAPI.cached(id) : nil))?.app, lang: lang)
  }
}

struct GlanceView: View {
  @Environment(\.widgetFamily) private var family
  var entry: GlanceEntry

  private func word(_ key: String) -> String { WidgetShared.word(key, entry.lang) }
  /// Western digits in every language, as the app writes them.
  private var waiting: String { entry.app.map { String($0.waiting) } ?? "–" }

  var body: some View {
    content
      .environment(\.layoutDirection, entry.lang == "ar" ? .rightToLeft : .leftToRight)
      .widgetURL(WidgetShared.link(entry.app.map { ["app_id": $0.id] } ?? [:]))
      .containerBackground(for: .widget) { Color.clear }
  }

  @ViewBuilder private var content: some View {
    switch family {
    case .accessoryInline:
      Text(verbatim: "\(word("widget.waiting")) \(waiting)")
    case .accessoryRectangular:
      VStack(alignment: .leading, spacing: 1) {
        Text(entry.app?.name ?? "Yallapp Business").font(.caption2).foregroundStyle(.secondary).lineLimit(1)
        Text(verbatim: entry.app?.sales?.formatted ?? (entry.app == nil ? "–" : "0")).font(.headline).lineLimit(1).minimumScaleFactor(0.6)
        Text(verbatim: "\(word("widget.waiting")) \(waiting)").font(.caption).widgetAccentable()
      }
      .frame(maxWidth: .infinity, alignment: .leading)
    case .accessoryCorner:
      Text(verbatim: waiting).font(.title2.weight(.semibold)).widgetAccentable().widgetLabel(word("widget.waiting"))
    default:
      ZStack {
        AccessoryWidgetBackground()
        VStack(spacing: -1) {
          Text(verbatim: waiting).font(.title3.weight(.semibold)).widgetAccentable()
          Image(systemName: "bag").font(.caption2)
        }
      }
      .accessibilityElement(children: .ignore)
      .accessibilityLabel(Text(verbatim: "\(word("widget.waitingName")): \(waiting)"))
    }
  }
}

@main
struct WatchWidget: Widget {
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: "WatchWidget", provider: GlanceProvider()) { GlanceView(entry: $0) }
      .configurationDisplayName("widget.waitingName")
      .description("widget.waitingDescription")
      .supportedFamilies([.accessoryCircular, .accessoryCorner, .accessoryRectangular, .accessoryInline])
  }
}
