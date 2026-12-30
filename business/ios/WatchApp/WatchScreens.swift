import SwiftUI
import WatchKit

/* 315 The watch's screens: Business's Midnight on the watch's black, Ember for
   what waits for you. The same as the Wear OS app's (business/wear). */

enum Look {
  private static func rgb(_ hex: UInt32) -> Color {
    Color(red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255, blue: Double(hex & 0xFF) / 255)
  }
  static let ivory = rgb(0xF4EFE6)
  static let soft = rgb(0xB9B6CC)
  static let ember = rgb(0xFF7A47)
  static let emberSoft = rgb(0x3A1D14)
  static let midnight = rgb(0x1B1A36)
  static let edge = rgb(0x4A4870)
  static let night = rgb(0x0E0D24)
}

struct OrderPlace: Hashable {
  var source: String
  var id: Int
}

struct RootView: View {
  @EnvironmentObject var model: WatchModel
  @State private var path = NavigationPath()

  var body: some View {
    NavigationStack(path: $path) {
      Group {
        if !model.signedIn {
          Notice(symbol: "iphone", text: model.word("watch.signIn"))
        } else {
          TodayView()
        }
      }
      .environment(\.layoutDirection, model.direction)
      .navigationDestination(for: OrderPlace.self) { OrderView(place: $0).environment(\.layoutDirection, model.direction) }
      .navigationDestination(for: String.self) { _ in
        AppsView { path = NavigationPath() }.environment(\.layoutDirection, model.direction)
      }
    }
    .onChange(of: model.signedIn) { _, _ in path = NavigationPath() }
    #if DEBUG
    .onAppear {
      if WatchDemo.current?.screen == "order" { path.append(OrderPlace(source: "food", id: 12)) }
    }
    #endif
  }
}

/// One thing to say, with what to do about it.
struct Notice: View {
  @EnvironmentObject var model: WatchModel
  var symbol: String
  var text: String
  var retry: (() -> Void)?

  var body: some View {
    ScrollView {
      VStack(spacing: 10) {
        Image(systemName: symbol).font(.title2).foregroundStyle(Look.ember).accessibilityHidden(true)
        Text(text).font(.footnote).multilineTextAlignment(.center).foregroundStyle(Look.ivory)
        if let retry { Button(model.word("watch.retry"), action: retry) }
      }
      .frame(maxWidth: .infinity)
      .padding(.top, 8)
    }
  }
}

extension WatchModel {
  func said(_ why: WatchTrouble) -> String {
    if case .refused(let code, let message) = why {
      if code == "contract_required" { return word("watch.contract") }
      if !message.isEmpty { return message }
    }
    return word("watch.offline")
  }
}

struct TodayView: View {
  @EnvironmentObject var model: WatchModel

  var body: some View {
    // The server closed the door (the contract's week is over, the account stopped): it's all there is to see.
    if case .refused(_, _)? = model.trouble {
      Notice(symbol: "doc.text", text: model.said(model.trouble!), retry: { model.read() })
    } else if let day = model.day {
      if let app = day.app { today(day, app) } else { Notice(symbol: "storefront", text: model.word("widget.noOrders"), retry: { model.read() }) }
    } else if let why = model.trouble {
      Notice(symbol: "wifi.slash", text: model.said(why), retry: { model.read() })
    } else {
      ProgressView()
    }
  }

  private func today(_ day: WidgetDay, _ app: WidgetDay.App) -> some View {
    ScrollView {
      VStack(spacing: 8) {
        VStack(spacing: 0) {
          Text(app.name).font(.footnote.weight(.medium)).foregroundStyle(Look.soft).lineLimit(1)
          Text(model.word("widget.sales")).font(.caption2).foregroundStyle(Look.soft)
          Money(app.sales?.formatted ?? "0", .title.weight(.semibold))
          if let converted = app.converted, converted.sales { Text(converted.attribution).font(.system(size: 9)).foregroundStyle(Look.soft).lineLimit(1) }
        }
        HStack(spacing: 6) {
          Figure(label: model.word("watch.orders"), value: app.orders, strong: false)
          Figure(label: model.word("widget.waiting"), value: app.waiting, strong: app.waiting > 0)
        }
        if let week = app.week, week.days.contains(where: { $0.amount_cents > 0 }) { WeekView(week: week) }
        Text(model.word("widget.latest.name")).font(.headline).frame(maxWidth: .infinity, alignment: .leading).padding(.top, 6)
        if (app.recent ?? []).isEmpty { Text(model.word("widget.noOrders")).font(.footnote).foregroundStyle(Look.soft) }
        ForEach(app.recent ?? [], id: \.self) { order in
          NavigationLink(value: OrderPlace(source: order.source, id: order.id)) { OrderRow(order: order) }
            .buttonStyle(.plain)
        }
        if day.apps.count > 1 {
          NavigationLink(value: "apps") { Label(model.word("watch.apps"), systemImage: "storefront").frame(maxWidth: .infinity, alignment: .leading) }
        }
        Button(action: { model.read() }) {
          HStack {
            Label(model.word("watch.refresh"), systemImage: "arrow.clockwise")
            Spacer(minLength: 0)
            if model.reading { ProgressView().frame(width: 18, height: 18) }
          }
        }
        if let at = day.updatedAt {
          Text(model.trouble == nil ? String(format: model.word("widget.updated"), Self.clock.string(from: at)) : "\(model.word("watch.notUpdated")) · \(Self.clock.string(from: at))")
            .font(.caption2)
            .foregroundStyle(Look.soft)
        }
      }
    }
  }

  /// Western digits in every language, as the app writes them.
  private static let clock: DateFormatter = {
    let f = DateFormatter()
    f.locale = Locale(identifier: "en_US_POSIX")
    f.dateFormat = "HH:mm"
    return f
  }()
}

/// An amount as the server writes it: left to right in Arabic too.
struct Money: View {
  var text: String
  var font: Font

  init(_ text: String, _ font: Font) {
    self.text = text
    self.font = font
  }

  var body: some View {
    Text(verbatim: text).font(font).foregroundStyle(Look.ivory).lineLimit(1).minimumScaleFactor(0.6).environment(\.layoutDirection, .leftToRight)
  }
}

private struct Figure: View {
  var label: String
  var value: Int
  var strong: Bool

  var body: some View {
    VStack(spacing: 0) {
      Text(verbatim: String(value)).font(.title3.weight(.semibold)).foregroundStyle(strong ? Look.ember : Look.ivory)
      Text(label).font(.caption2).foregroundStyle(Look.soft).lineLimit(1).minimumScaleFactor(0.7)
    }
    .frame(maxWidth: .infinity)
    .padding(.vertical, 6)
    .background(strong ? Look.emberSoft : Look.midnight, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    .accessibilityElement(children: .combine)
  }
}

/// The last 7 days' sales, today last; the bars grow once when they come in.
private struct WeekView: View {
  @EnvironmentObject var model: WatchModel
  @Environment(\.accessibilityReduceMotion) private var still
  @State var grown = false
  var week: WidgetDay.Week

  var body: some View {
    let top = Double(max(week.days.map(\.amount_cents).max() ?? 1, 1))
    VStack(spacing: 6) {
      HStack {
        Text(model.word("widget.week.total")).font(.caption2).foregroundStyle(Look.soft)
        Spacer(minLength: 4)
        if let total = week.total { Money(total.formatted, .caption2) }
      }
      HStack(alignment: .bottom, spacing: 4) {
        ForEach(Array(week.days.enumerated()), id: \.offset) { i, day in
          RoundedRectangle(cornerRadius: 2.5, style: .continuous)
            .fill(i == week.days.count - 1 ? Look.ember : Look.edge)
            .frame(maxWidth: .infinity)
            .frame(height: grown || still ? max(2, 30 * Double(day.amount_cents) / top) : 2)
        }
      }
      .frame(height: 30, alignment: .bottom)
      .accessibilityHidden(true)
    }
    .padding(10)
    .background(Look.midnight, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    .onAppear { withAnimation(.easeOut(duration: 0.5)) { grown = true } }
  }
}

private struct OrderRow: View {
  @EnvironmentObject var model: WatchModel
  var order: WidgetDay.Order

  private var kind: String? {
    switch order.source {
    case "website": return model.word("widget.website")
    case "food", "market", "delivery", "ride": return model.word("widget.kind.\(order.source)")
    default: return nil
    }
  }

  var body: some View {
    VStack(alignment: .leading, spacing: 2) {
      HStack(spacing: 5) {
        if order.waiting { Circle().fill(Look.ember).frame(width: 6, height: 6).accessibilityHidden(true) }
        Money(order.shownNumber, .footnote.weight(.semibold))
        Spacer(minLength: 4)
        Money(order.total.formatted, .footnote.weight(.semibold))
      }
      Text([order.customer, kind, order.status_label].compactMap { $0 }.joined(separator: " · "))
        .font(.caption2)
        .foregroundStyle(Look.soft)
        .lineLimit(2)
        .frame(maxWidth: .infinity, alignment: .leading)
    }
    .padding(10)
    .background(Look.midnight, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    .contentShape(Rectangle())
    .accessibilityElement(children: .combine)
  }
}

struct AppsView: View {
  @EnvironmentObject var model: WatchModel
  var done: () -> Void

  var body: some View {
    List(model.day?.apps ?? [], id: \.id) { app in
      Button {
        model.choose(app.id)
        done()
      } label: {
        HStack {
          Text(app.name)
          Spacer(minLength: 4)
          if app.id == model.day?.app?.id { Image(systemName: "checkmark").foregroundStyle(Look.ember) }
        }
      }
    }
    .navigationTitle(model.word("watch.apps"))
  }
}

struct OrderView: View {
  @EnvironmentObject var model: WatchModel
  @Environment(\.openURL) private var openURL
  var place: OrderPlace

  @State var order: WatchOrder?
  @State var trouble: WatchTrouble?
  /// The step being done; "" while it reads.
  @State var moving: String?
  /// Accepting a food order asks how long it takes first.
  @State var asking: WatchOrder.Action?

  var body: some View {
    Group {
      if let order {
        whole(order)
      } else if let trouble, moving == nil {
        Notice(symbol: "wifi.slash", text: model.said(trouble)) { run(nil, nil) }
      } else {
        ProgressView()
      }
    }
    .onAppear { if order == nil { run(nil, nil) } }
    .onChange(of: model.news) { _, _ in run(nil, nil) }
  }

  private func run(_ action: WatchOrder.Action?, _ minutes: Int?) {
    #if DEBUG
    if let demo = WatchDemo.current {
      order = demo.order
      return
    }
    #endif
    guard moving == nil, let config = model.config, let app = model.day?.app?.id else { return }
    moving = action?.id ?? ""
    Task {
      let answer: Result<WatchOrder, WatchTrouble>
      if let action {
        answer = await WatchAPI.move(config, app: app, source: place.source, id: place.id, action: action.id, minutes: minutes)
      } else {
        answer = await WatchAPI.order(config, app: app, source: place.source, id: place.id)
      }
      moving = nil
      switch answer {
      case .success(let now):
        order = now
        trouble = nil
        if action != nil {
          WKInterfaceDevice.current().play(.success)
          model.read()
        }
      case .failure(.signedOut): model.signedOut()
      case .failure(let why):
        trouble = why
        if action != nil { WKInterfaceDevice.current().play(.failure) }
      }
    }
  }

  private func whole(_ order: WatchOrder) -> some View {
    ScrollView {
      VStack(spacing: 8) {
        VStack(spacing: 0) {
          if let number = order.shownNumber { Text(verbatim: number).font(.footnote).foregroundStyle(Look.soft) }
          Money(order.total.formatted, .title2.weight(.semibold))
          Text([order.status_label, order.payment].compactMap { $0 }.joined(separator: " · ")).font(.caption2).foregroundStyle(Look.soft).multilineTextAlignment(.center)
        }
        if let asking {
          Text(model.word("watch.howLong")).font(.headline)
          ForEach(asking.minutes ?? [], id: \.self) { minutes in
            Button(String(format: model.word("watch.minutes"), String(minutes))) {
              self.asking = nil
              run(asking, minutes)
            }
            .buttonStyle(.borderedProminent)
            .foregroundStyle(Look.night)
          }
        } else {
          ForEach(order.actions) { action in step(action, first: action == order.actions.first) }
          if let trouble { Text(model.said(trouble)).font(.caption2).foregroundStyle(Look.ember).multilineTextAlignment(.center) }
        }
        if !order.lines.isEmpty { lines(order.lines) }
        fact("watch.customer", order.customer)
        fact("watch.address", order.address)
        fact("watch.note", order.note)
        if let url = order.phone.flatMap(Self.dial) {
          Button { openURL(url) } label: {
            Label(model.word("watch.call"), systemImage: "phone").frame(maxWidth: .infinity, alignment: .leading)
          }
        }
      }
    }
  }

  private func step(_ action: WatchOrder.Action, first: Bool) -> some View {
    Button {
      if (action.minutes ?? []).isEmpty { run(action, nil) } else { asking = action }
    } label: {
      HStack {
        if moving == action.id { ProgressView().frame(width: 18, height: 18) } else { Image(systemName: "checkmark").accessibilityHidden(true) }
        Text(action.label).lineLimit(2).frame(maxWidth: .infinity, alignment: .leading)
      }
      .foregroundStyle(first ? Look.night : Look.ivory)
    }
    .tint(first ? Look.ember : Look.edge)
    .buttonStyle(.borderedProminent)
    .disabled(moving != nil && moving != "")
  }

  private func lines(_ lines: [WatchOrder.Line]) -> some View {
    VStack(alignment: .leading, spacing: 8) {
      ForEach(Array(lines.enumerated()), id: \.offset) { _, line in
        VStack(alignment: .leading, spacing: 1) {
          HStack(alignment: .firstTextBaseline, spacing: 5) {
            Text(verbatim: "\(line.count) ×").foregroundStyle(Look.ember)
            Text(line.name).foregroundStyle(Look.ivory).frame(maxWidth: .infinity, alignment: .leading)
          }
          .font(.footnote)
          if let note = line.note { Text(note).font(.caption2).foregroundStyle(Look.soft) }
          if let total = line.total { Text(verbatim: total).font(.caption2).foregroundStyle(Look.soft) }
        }
      }
    }
    .padding(10)
    .background(Look.midnight, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
  }

  @ViewBuilder private func fact(_ label: String, _ value: String?) -> some View {
    if let value {
      VStack(alignment: .leading, spacing: 0) {
        Text(model.word(label)).font(.caption2).foregroundStyle(Look.soft)
        Text(value).font(.footnote).foregroundStyle(Look.ivory)
      }
      .frame(maxWidth: .infinity, alignment: .leading)
      .padding(.horizontal, 10)
    }
  }

  /// The watch's own phone call.
  private static func dial(_ phone: String) -> URL? {
    let number = phone.filter { $0.isASCII && ($0.isNumber || $0 == "+") }
    return number.isEmpty ? nil : URL(string: "tel:\(number)")
  }
}
