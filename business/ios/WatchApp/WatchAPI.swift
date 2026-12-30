import Foundation

/* 315 What the watch reads and does (docs/api/owner.yaml, `/watch…`). The day
   is the widgets' own shape (Shared/WidgetShared.swift). */

enum WatchTrouble: Error, Equatable {
  /// The iPhone signs in again.
  case signedOut
  /// The server said no, in the person's words.
  case refused(code: String, message: String)
  case offline
}

struct WatchOrder: Codable {
  struct Line: Codable, Hashable {
    var quantity: Double
    var name: String
    var note: String?
    var total: String?

    var count: String { quantity == quantity.rounded() ? String(Int(quantity)) : String(quantity) }
  }
  /// Its next step; accepting a food order asks its `minutes`.
  struct Action: Codable, Hashable, Identifiable {
    var id: String
    var label: String
    var minutes: [Int]?
  }

  var id: Int
  var source: String
  var number: String?
  var status_label: String
  var lines: [Line]
  var customer: String?
  var phone: String?
  var address: String?
  var note: String?
  var total: WidgetMoney
  var payment: String?
  var actions: [Action]

  var shownNumber: String? {
    number.map { source == "app" || source == "website" ? "#\($0)" : $0 }
  }
}

enum WatchAPI {
  private struct Refusal: Codable {
    var code: String?
    var message: String?
  }

  static func day(_ config: WidgetShared.Config, _ appId: String?) async -> Result<WidgetDay, WatchTrouble> {
    var query = [URLQueryItem(name: "rates", value: "1")]
    if let appId { query.append(URLQueryItem(name: "app_id", value: appId)) }
    let answer = await call(config, "GET", "/watch", query)
    guard case .success(let data) = answer else { return answer.flatMap { _ in .failure(.offline) } }
    guard let day = try? JSONDecoder().decode(WidgetDay.self, from: data) else { return .failure(.offline) }
    WidgetAPI.keep(data, appId ?? "default")
    return .success(day)
  }

  static func order(_ config: WidgetShared.Config, app: String, source: String, id: Int) async -> Result<WatchOrder, WatchTrouble> {
    await order(call(config, "GET", "/watch/orders/\(source)/\(id)", [URLQueryItem(name: "app_id", value: app)]))
  }

  static func move(_ config: WidgetShared.Config, app: String, source: String, id: Int, action: String, minutes: Int?) async -> Result<WatchOrder, WatchTrouble> {
    var body: [String: Any] = ["action": action]
    if let minutes { body["minutes"] = minutes }
    return await order(call(config, "POST", "/watch/orders/\(source)/\(id)", [URLQueryItem(name: "app_id", value: app)], body))
  }

  private static func order(_ answer: Result<Data, WatchTrouble>) -> Result<WatchOrder, WatchTrouble> {
    answer.flatMap { data in
      (try? JSONDecoder().decode(WatchOrder.self, from: data)).map { .success($0) } ?? .failure(.offline)
    }
  }

  private static func call(
    _ config: WidgetShared.Config, _ method: String, _ path: String, _ query: [URLQueryItem], _ body: [String: Any]? = nil
  ) async -> Result<Data, WatchTrouble> {
    guard let token = config.token else { return .failure(.signedOut) }
    guard var parts = URLComponents(string: config.api + path) else { return .failure(.offline) }
    parts.queryItems = query
    guard let url = parts.url else { return .failure(.offline) }
    var request = URLRequest(url: url, timeoutInterval: 20)
    request.httpMethod = method
    request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
    request.setValue("application/json", forHTTPHeaderField: "Accept")
    request.setValue(config.lang, forHTTPHeaderField: "Accept-Language")
    if let body {
      request.setValue("application/json", forHTTPHeaderField: "Content-Type")
      request.httpBody = try? JSONSerialization.data(withJSONObject: body)
    }
    guard let (data, response) = try? await URLSession.shared.data(for: request), let status = (response as? HTTPURLResponse)?.statusCode else {
      return .failure(.offline)
    }
    switch status {
    case 200: return .success(data)
    case 401: return .failure(.signedOut)
    case 400..<500:
      let said = try? JSONDecoder().decode(Refusal.self, from: data)
      return .failure(.refused(code: said?.code ?? "", message: said?.message ?? ""))
    default: return .failure(.offline)
    }
  }
}
