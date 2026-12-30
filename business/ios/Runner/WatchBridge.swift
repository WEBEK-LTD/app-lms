import Foundation
import WatchConnectivity

/// 315 The iPhone's side of Yallapp Business on the Apple Watch (WatchApp):
/// one state, the latest, that the watch gets when it wakes. It carries the
/// Owner API's address, the watch's own token (an empty one is signed out)
/// and the app's language, from the widget's channel (WidgetBridge). A new
/// time in it says there's something new: a new order, or one answered here.
/// Without a watch, or before its app is installed, nothing is sent; it is
/// when the app is.
final class WatchBridge: NSObject, WCSessionDelegate {
  static let shared = WatchBridge()
  private var state: [String: Any]?

  func start() {
    guard WCSession.isSupported() else { return }
    WCSession.default.delegate = self
    WCSession.default.activate()
  }

  func configure(api: String, token: String?, lang: String) {
    DispatchQueue.main.async {
      self.state = ["api": api, "token": token ?? "", "lang": lang]
      self.sendNow()
    }
  }

  func refresh() { send() }

  private func send() { DispatchQueue.main.async { self.sendNow() } }

  private func sendNow() {
    guard WCSession.isSupported() else { return }
    let session = WCSession.default
    guard session.activationState == .activated, session.isPaired, session.isWatchAppInstalled else { return }
    // Woken by a push before the app said who is signed in: what the watch has, with a new time.
    let known = state ?? session.applicationContext
    guard known["api"] != nil else { return }
    try? session.updateApplicationContext(known.merging(["at": Date().timeIntervalSince1970]) { _, new in new })
  }

  func session(_ session: WCSession, activationDidCompleteWith activationState: WCSessionActivationState, error: Error?) { send() }
  func sessionDidBecomeInactive(_ session: WCSession) {}
  // Another watch: the wire is opened to it.
  func sessionDidDeactivate(_ session: WCSession) { session.activate() }
  // The watch's app was just installed.
  func sessionWatchStateDidChange(_ session: WCSession) { send() }
}
