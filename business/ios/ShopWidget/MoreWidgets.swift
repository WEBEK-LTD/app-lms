import SwiftUI
import WidgetKit

/// 275 The other widgets, from the same read of `GET /widget` as Today
/// (ShopProvider): Latest orders (medium and large; 275.8 the Studio's orders
/// too, each opening its own screen), This week (medium) and
/// Waiting (small, and the Lock Screen's circular, rectangular and inline
/// accessories). In the app's language, right to left in Arabic, Western
/// digits, light and dark.

// MARK: - Latest orders

struct LatestOrdersView: View {
  @Environment(\.widgetFamily) private var family
  @Environment(\.colorScheme) private var scheme
  var entry: ShopEntry

  var body: some View {
    content.widgetFrame(entry.lang, link: entry.link())
  }

  private var rows: Int { family == .systemLarge ? 6 : 3 }

  @ViewBuilder private var content: some View {
    if let app = entry.day?.app {
      VStack(alignment: .leading, spacing: 0) {
        HStack(alignment: .firstTextBaseline) {
          Text(entry.word("widget.latest.name")).font(.subheadline.weight(.semibold)).foregroundStyle(Palette.ink(scheme))
          Spacer(minLength: 8)
          Text(app.name).font(.caption).foregroundStyle(Palette.muted(scheme)).lineLimit(1)
        }
        .padding(.bottom, 4)
        let orders = Array((app.recent ?? []).prefix(rows))
        if orders.isEmpty {
          Spacer(minLength: 0)
          Text(entry.word(entry.stale ? "widget.offline" : "widget.noOrders"))
            .font(.footnote)
            .foregroundStyle(Palette.muted(scheme))
          Spacer(minLength: 0)
        } else {
          // 275.8 Each kind marked when they're mixed (the website's always).
          let mixed = Set((app.recent ?? []).map(\.source)).count > 1
          ForEach(Array(orders.enumerated()), id: \.offset) { index, order in
            if index > 0 { Rectangle().fill(Palette.line(scheme)).frame(height: 1) }
            Link(destination: WidgetShared.link(order.link(app.id))) { row(order, mixed: mixed) }
          }
          Spacer(minLength: 0)
          if entry.stale {
            Text(entry.word("widget.offline")).font(.caption2).foregroundStyle(Palette.muted(scheme)).lineLimit(1)
          }
        }
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    } else {
      WidgetEmpty(entry: entry)
    }
  }

  private func row(_ order: WidgetDay.Order, mixed: Bool) -> some View {
    HStack(alignment: .center, spacing: 10) {
      VStack(alignment: .leading, spacing: 2) {
        HStack(spacing: 6) {
          if order.waiting {
            Circle().fill(Palette.accent(scheme)).frame(width: 6, height: 6)
          }
          Text(verbatim: order.shownNumber).font(.footnote.weight(.semibold)).foregroundStyle(Palette.ink(scheme))
          if let name = order.customer, !name.isEmpty {
            Text(verbatim: name).font(.footnote).foregroundStyle(Palette.muted(scheme)).lineLimit(1)
          }
        }
        HStack(spacing: 6) {
          Text(verbatim: order.status_label).font(.caption2).foregroundStyle(Palette.muted(scheme)).lineLimit(1)
          if let key = KindMark.wordKey(order.source), order.isWebsite || mixed { KindMark(key: key, lang: entry.lang) }
        }
      }
      Spacer(minLength: 6)
      Text(verbatim: order.total.formatted)
        .font(.footnote.weight(.semibold))
        .foregroundStyle(Palette.ink(scheme))
        .lineLimit(1)
    }
    .padding(.vertical, family == .systemLarge ? 7 : 5)
  }
}

/// The Website mark (275.8 and Food, Marketplace, Shipment, Ride): a hairline outline, no fill.
struct KindMark: View {
  @Environment(\.colorScheme) private var scheme
  var key: String
  var lang: String

  /// The word of an order's `source`; none for the app's own orders.
  static func wordKey(_ source: String) -> String? {
    switch source {
    case "website": return "widget.website"
    case "food": return "widget.kind.food"
    case "market": return "widget.kind.market"
    case "delivery": return "widget.kind.delivery"
    case "ride": return "widget.kind.ride"
    default: return nil
    }
  }

  var body: some View {
    Text(WidgetShared.word(key, lang))
      .font(.system(size: 10, weight: .medium))
      .foregroundStyle(Palette.muted(scheme))
      .padding(.horizontal, 5)
      .padding(.vertical, 1)
      .overlay(RoundedRectangle(cornerRadius: 5).stroke(Palette.line(scheme), lineWidth: 1))
  }
}

struct LatestOrdersWidget: Widget {
  var body: some WidgetConfiguration {
    AppIntentConfiguration(kind: "LatestOrdersWidget", intent: ChooseShopIntent.self, provider: ShopProvider()) {
      LatestOrdersView(entry: $0)
    }
    .configurationDisplayName("widget.latest.name")
    .description("widget.latest.description")
    .supportedFamilies([.systemMedium, .systemLarge])
  }
}

// MARK: - This week

struct WeekView: View {
  @Environment(\.colorScheme) private var scheme
  var entry: ShopEntry

  var body: some View {
    content.widgetFrame(entry.lang, link: entry.link("today"))
  }

  @ViewBuilder private var content: some View {
    if let app = entry.day?.app {
      let days = app.week?.days ?? []
      let top = max(days.map(\.amount_cents).max() ?? 0, 1)
      VStack(alignment: .leading, spacing: 0) {
        HStack(alignment: .firstTextBaseline) {
          Text(entry.word("widget.week.name")).font(.subheadline.weight(.semibold)).foregroundStyle(Palette.ink(scheme))
          Spacer(minLength: 8)
          Text(app.name).font(.caption).foregroundStyle(Palette.muted(scheme)).lineLimit(1)
        }
        Text(verbatim: app.week?.total?.formatted ?? "—")
          .font(.title2.weight(.semibold))
          .foregroundStyle(Palette.ink(scheme))
          .minimumScaleFactor(0.6)
          .lineLimit(1)
          .padding(.top, 4)
        Text(entry.stale ? entry.word("widget.offline") : entry.word("widget.week.total"))
          .font(.caption2)
          .foregroundStyle(Palette.muted(scheme))
        // 275.9 Converted money in the total: the rates' source under it.
        if let converted = app.converted, converted.week { RatesSource(text: converted.attribution) }
        // Oldest first, today last: on the left in Arabic, as the direction reads.
        HStack(alignment: .bottom, spacing: 0) {
          ForEach(Array(days.enumerated()), id: \.offset) { index, day in
            VStack(spacing: 4) {
              GeometryReader { box in
                let share = CGFloat(day.amount_cents) / CGFloat(top)
                let height = day.amount_cents > 0 ? max(4, box.size.height * share) : 2
                VStack(spacing: 0) {
                  Spacer(minLength: 0)
                  RoundedRectangle(cornerRadius: day.amount_cents > 0 ? 3 : 1)
                    .fill(index == days.count - 1 ? Palette.accent(scheme) : (day.amount_cents > 0 ? Palette.bar(scheme) : Palette.line(scheme)))
                    .frame(width: 12, height: height)
                }
                .frame(maxWidth: .infinity)
              }
              Text(verbatim: Self.weekday(day.date, entry.lang))
                .font(.system(size: 10))
                .foregroundStyle(Palette.muted(scheme))
            }
            .frame(maxWidth: .infinity)
          }
        }
        .padding(.top, 8)
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    } else {
      WidgetEmpty(entry: entry)
    }
  }

  /// The day's narrowest name in the app's language.
  static func weekday(_ date: String, _ lang: String) -> String {
    let parse = DateFormatter()
    parse.locale = Locale(identifier: "en_US_POSIX")
    parse.timeZone = TimeZone(identifier: "UTC")
    parse.dateFormat = "yyyy-MM-dd"
    guard let day = parse.date(from: date) else { return "" }
    let f = DateFormatter()
    f.locale = WidgetShared.locale(lang)
    f.timeZone = TimeZone(identifier: "UTC")
    f.dateFormat = "EEEEE"
    return f.string(from: day)
  }
}

struct WeekWidget: Widget {
  var body: some WidgetConfiguration {
    AppIntentConfiguration(kind: "WeekWidget", intent: ChooseShopIntent.self, provider: ShopProvider()) {
      WeekView(entry: $0)
    }
    .configurationDisplayName("widget.week.name")
    .description("widget.week.description")
    .supportedFamilies([.systemMedium])
  }
}

// MARK: - Waiting (Home Screen small, and the Lock Screen)

struct WaitingView: View {
  @Environment(\.widgetFamily) private var family
  @Environment(\.colorScheme) private var scheme
  var entry: ShopEntry

  private var waiting: Int? { entry.day?.app?.waiting }
  private var count: String { waiting.map { String($0) } ?? "—" }

  var body: some View {
    content.widgetFrame(entry.lang, link: entry.link(), card: family == .systemSmall)
  }

  @ViewBuilder private var content: some View {
    switch family {
    case .accessoryCircular:
      ZStack {
        AccessoryWidgetBackground()
        VStack(spacing: 0) {
          Text(verbatim: count).font(.title2.weight(.semibold)).minimumScaleFactor(0.5).lineLimit(1)
          Text(entry.word("widget.waiting")).font(.system(size: 9)).lineLimit(1).minimumScaleFactor(0.7)
        }
        .padding(4)
      }
      .widgetAccentable()
    case .accessoryRectangular:
      VStack(alignment: .leading, spacing: 0) {
        Text(verbatim: count).font(.title2.weight(.semibold)).widgetAccentable()
        Text(entry.word("widget.waiting")).font(.caption).lineLimit(1)
        if let name = entry.day?.app?.name {
          Text(verbatim: name).font(.caption2).foregroundStyle(.secondary).lineLimit(1)
        }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
    case .accessoryInline:
      Text(verbatim: "\(count) · \(entry.word("widget.waiting"))")
    default:
      VStack(alignment: .leading, spacing: 2) {
        Text(entry.day?.app?.name ?? "Yallapp Business").font(.caption.weight(.medium)).foregroundStyle(Palette.muted(scheme)).lineLimit(1)
        Spacer(minLength: 0)
        Text(verbatim: count)
          .font(.system(size: 44, weight: .semibold))
          .foregroundStyle((waiting ?? 0) > 0 ? Palette.accent(scheme) : Palette.ink(scheme))
          .minimumScaleFactor(0.5)
          .lineLimit(1)
        Text(entry.word(entry.day == nil && !entry.signedIn ? "widget.signIn" : "widget.waiting"))
          .font(.caption)
          .foregroundStyle(Palette.muted(scheme))
          .lineLimit(2)
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }
  }
}

struct WaitingWidget: Widget {
  var body: some WidgetConfiguration {
    AppIntentConfiguration(kind: "WaitingWidget", intent: ChooseShopIntent.self, provider: ShopProvider()) {
      WaitingView(entry: $0)
    }
    .configurationDisplayName("widget.waitingName")
    .description("widget.waitingDescription")
    .supportedFamilies([.systemSmall, .accessoryCircular, .accessoryRectangular, .accessoryInline])
  }
}
