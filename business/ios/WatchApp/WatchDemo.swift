#if DEBUG
import Foundation

/// 315 A made-up shop for the pictures the Mobile workflow takes of the watch
/// (`-YBDemo today`, `-YBDemo order`, `-YBLang ar`): debug builds only.
struct WatchDemo {
  var screen: String
  var lang: String

  static let current: WatchDemo? = {
    let given = UserDefaults.standard
    guard let screen = given.string(forKey: "YBDemo") else { return nil }
    return WatchDemo(screen: screen, lang: given.string(forKey: "YBLang") ?? "en")
  }()

  private var ar: Bool { lang == "ar" }
  private func money(_ cents: Int, _ text: String) -> WidgetMoney { .init(amount_cents: cents, currency: "TRY", formatted: text) }

  private func row(_ id: Int, _ source: String, _ number: String, _ who: String, _ total: String, _ status: String, _ waiting: Bool) -> WidgetDay.Order {
    .init(id: id, source: source, number: number, customer: who, total: money(100, total), status: "processing", status_label: status, waiting: waiting, created_at: "2026-12-30T10:00:00Z")
  }

  var day: WidgetDay {
    let days = [3, 5, 4, 6, 2, 7, 5].map { WidgetDay.Week.Day(date: "2026-12-30", amount_cents: $0 * 100_000) }
    return WidgetDay(
      apps: [.init(id: "a", name: ar ? "متجر كايا" : "Kaya"), .init(id: "b", name: "Kaya Café")],
      app: .init(
        id: "a", name: ar ? "متجر كايا" : "Kaya", date: "2026-12-30", sales: money(425_000, "₺4,250"), orders: 12, waiting: 3,
        recent: [
          row(1042, "app", "1042", ar ? "منى" : "Mona", "₺250", ar ? "مدفوع" : "Paid", true),
          row(12, "food", "F-1012", ar ? "عمر" : "Omar", "₺480", ar ? "جديد" : "New", true),
          row(7, "website", "2210", ar ? "سارة" : "Sara", "₺1,120", ar ? "مكتمل" : "Completed", false),
        ],
        week: .init(currency: "TRY", total: money(2_100_000, "₺21,000"), days: days)),
      updated_at: "2026-12-30T10:05:00Z")
  }

  var order: WatchOrder {
    WatchOrder(
      id: 12, source: "food", number: "F-1012", status_label: ar ? "جديد" : "New",
      lines: [
        .init(quantity: 2, name: ar ? "كشري" : "Koshari", note: ar ? "كبير، بدون بصل" : "Large, No onions", total: "₺300"),
        .init(quantity: 1, name: ar ? "ليموناضة" : "Lemonade", note: nil, total: "₺180"),
      ],
      customer: ar ? "عمر حسن" : "Omar Hassan", phone: "+201001112222", address: ar ? "12 شارع التحرير، الدقي" : "12 Tahrir St, Dokki",
      note: nil, total: money(48_000, "₺480"), payment: ar ? "نقدًا" : "Cash",
      actions: [.init(id: "accept", label: ar ? "قبول" : "Accept", minutes: [10, 20, 30])])
  }
}
#endif
