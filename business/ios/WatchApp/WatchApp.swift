import SwiftUI
import WatchConnectivity
import WidgetKit

/// 315 Yallapp Business on the Apple Watch: today, the latest orders, and an
/// order's next step. The iPhone (Runner/WatchBridge.swift) hands it the
/// Owner API's address, the watch's own token (it opens the API's `/watch`
/// paths only, and stops with the iPhone's sign-in) and the app's language;
/// the watch keeps them in its keychain (WidgetShared) and reads for itself.
@main
struct WatchApp: App {
  @StateObject private var model = WatchModel()
  @Environment(\.scenePhase) private var phase

  var body: some Scene {
    WindowGroup {
      RootView()
        .environmentObject(model)
        .environment(\.locale, WidgetShared.locale(model.lang))
        .tint(Look.ember)
        // From the watch face: the shop it shows.
        .onOpenURL { url in
          if let id = WidgetShared.data(of: url)?["app_id"] { model.choose(id) }
        }
    }
    .onChange(of: phase) { _, now in
      if now == .active { model.read() }
    }
  }
}

@MainActor
final class WatchModel: ObservableObject {
  @Published private(set) var config: WidgetShared.Config?
  @Published private(set) var day: WidgetDay?
  @Published private(set) var trouble: WatchTrouble?
  @Published private(set) var reading = false
  @Published private(set) var appId: String?
  /// Changes when the iPhone says there's something new: an open order reads again.
  @Published private(set) var news = 0

  private let link = PhoneLink()

  init() {
    #if DEBUG
    if let demo = WatchDemo.current {
      config = .init(api: "", token: "demo", lang: demo.lang)
      day = demo.day
      return
    }
    #endif
    config = WidgetShared.read()
    appId = config?.app
    if signedIn { day = WidgetAPI.cached(appId) }
    link.received = { [weak self] context in
      Task { @MainActor in self?.take(context) }
    }
    link.start()
  }

  var lang: String { config?.lang ?? Locale.current.language.languageCode?.identifier ?? "en" }
  /// The app's language's, for what the screens draw: the bar with the time
  /// and Back is the watch's, and keeps its own.
  var direction: LayoutDirection { lang == "ar" ? .rightToLeft : .leftToRight }
  var signedIn: Bool { config?.token != nil }

  func word(_ key: String) -> String { WidgetShared.word(key, lang) }

  /// What the iPhone last said. An empty token is signed out.
  private func take(_ context: [String: Any]) {
    guard let api = context["api"] as? String, api.hasPrefix("https://"), let lang = context["lang"] as? String else { return }
    let token = (context["token"] as? String).flatMap { $0.isEmpty ? nil : $0 }
    let other = token == nil || api != config?.api
    let next = WidgetShared.Config(api: api, token: token, lang: lang, app: other ? nil : config?.app)
    if next != config {
      WidgetShared.write(next)
      if other { forget() }
      config = next
    }
    news += 1
    WidgetAPI.expire()
    read()
    WidgetCenter.shared.reloadAllTimelines()
  }

  /// Nothing of the shop stays on the watch.
  private func forget() {
    WidgetAPI.clearCache()
    appId = nil
    day = nil
    trouble = nil
  }

  /// The server said the token is over: signed out until the iPhone signs in again.
  func signedOut() {
    guard var now = config else { return }
    now.token = nil
    now.app = nil
    WidgetShared.write(now)
    forget()
    config = now
    WidgetCenter.shared.reloadAllTimelines()
  }

  func choose(_ id: String) {
    guard id != appId, var now = config else { return }
    now.app = id
    WidgetShared.write(now)
    config = now
    appId = id
    day = WidgetAPI.cached(id) ?? day
    reading = false
    read()
  }

  func read() {
    guard let config, signedIn, !reading, !config.api.isEmpty else { return }
    reading = true
    let id = appId
    Task {
      let answer = await WatchAPI.day(config, id)
      reading = false
      guard id == appId else { return read() }
      switch answer {
      case .success(let day):
        self.day = day
        trouble = nil
        WidgetCenter.shared.reloadAllTimelines()
      case .failure(.signedOut): signedOut()
      case .failure(let why): trouble = why
      }
    }
  }
}

/// The iPhone's side of the wire (Runner/WatchBridge.swift): one state, the latest.
final class PhoneLink: NSObject, WCSessionDelegate {
  var received: (([String: Any]) -> Void)?

  func start() {
    guard WCSession.isSupported() else { return }
    WCSession.default.delegate = self
    WCSession.default.activate()
  }

  func session(_ session: WCSession, activationDidCompleteWith state: WCSessionActivationState, error: Error?) {
    // What it said while the watch's app wasn't running.
    if state == .activated, !session.receivedApplicationContext.isEmpty { received?(session.receivedApplicationContext) }
  }

  func session(_ session: WCSession, didReceiveApplicationContext applicationContext: [String: Any]) {
    received?(applicationContext)
  }
}
