import AVFoundation
import Flutter
import Network
import PDFKit
import UIKit

@main
@objc class AppDelegate: FlutterAppDelegate, FlutterImplicitEngineDelegate {
  private var screenSecurity: ScreenSecurity?
  private var pdfPages: PdfPages?
  private var privateFiles: PrivateFiles?
  private var mediaPermission: MediaPermission?
  private var dataSaver: DataSaver?
  private var payReturn: PayReturn?

  override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
  ) -> Bool {
    return super.application(application, didFinishLaunchingWithOptions: launchOptions)
  }

  func didInitializeImplicitFlutterEngine(_ engineBridge: FlutterImplicitEngineBridge) {
    GeneratedPluginRegistrant.register(with: engineBridge.pluginRegistry)
    if let registrar = engineBridge.pluginRegistry.registrar(forPlugin: "YallappScreenSecurity") {
      screenSecurity = ScreenSecurity(messenger: registrar.messenger())
      // 53 Course PDFs in the app's own viewer; saved lessons out of backups.
      pdfPages = PdfPages(messenger: registrar.messenger())
      privateFiles = PrivateFiles(messenger: registrar.messenger())
      // 124.9 The camera and microphone for a page in the app that asks.
      mediaPermission = MediaPermission(messenger: registrar.messenger())
      // 129.4 Low Data Mode, for Studio's video banners.
      dataSaver = DataSaver(messenger: registrar.messenger())
      // 170 Back from the payment page in the browser sheet.
      let back = PayReturn(messenger: registrar.messenger())
      registrar.addSceneDelegate(back)
      payReturn = back
    }
  }
}

/// 170 The payment page, in the browser sheet over the app
/// (SFSafariViewController), sends the customer back with the app's own
/// address (`yallapp-<app id>://app/pay-return?order=<id>&result=<…>`,
/// CFBundleURLTypes from YallappBuild.xcconfig). While the app runs, the link
/// goes to the payment screen on `yallapp/pay_return` (`returned`), which
/// closes the sheet and asks the platform how the payment stands; it isn't
/// handed to the router, which would replace the screens open. Started by
/// the link, the app gets it through the router instead (Flutter's deep
/// linking at connection), which opens Orders.
final class PayReturn: NSObject, FlutterSceneLifeCycleDelegate {
  private let channel: FlutterMethodChannel

  init(messenger: FlutterBinaryMessenger) {
    channel = FlutterMethodChannel(name: "yallapp/pay_return", binaryMessenger: messenger)
    super.init()
  }

  static func isReturn(_ url: URL) -> Bool {
    guard let scheme = url.scheme?.lowercased(), scheme.hasPrefix("yallapp-") else { return false }
    return url.host == "app" && url.path == "/pay-return"
  }

  func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) -> Bool {
    guard let link = URLContexts.map(\.url).first(where: PayReturn.isReturn) else { return false }
    channel.invokeMethod("returned", arguments: link.absoluteString)
    return true
  }
}

/// Screen protection on iOS (53: course content or the whole app, as the
/// owner chose; lib/core/services/screen_security.dart). iOS doesn't let
/// apps block screenshots or recording, so the app does what it can:
///
/// - `setSecure`: draws the app's window inside a secure text field's layer.
///   iOS leaves secure text fields out of screenshots, recordings and
///   mirrored screens, so protected screens come out blank there. This
///   relies on how UIKit draws password fields, which Apple doesn't
///   document: it's set up once, only when the field has the layer it needs,
///   and a future iOS may stop honouring it. The capture cover below and the
///   app switcher blur don't depend on it.
/// - While protection is on, the app switcher's picture is blurred.
/// - Event channel `yallapp/screen_capture`: `true` or `false` whenever the
///   screen starts or stops being recorded or mirrored (the Flutter side
///   covers protected screens and pauses the video).
/// - Event channel `yallapp/screenshots`: one event per screenshot, so the
///   app can say protected content can't be captured.
final class ScreenSecurity: NSObject, FlutterStreamHandler {
  private let methods: FlutterMethodChannel
  private let events: FlutterEventChannel
  private let shots: FlutterEventChannel
  private let screenshots = ScreenshotEvents()
  private var sink: FlutterEventSink?
  private var observer: NSObjectProtocol?
  private var lifecycle: [NSObjectProtocol] = []
  private var secure = false
  private var secureField: UITextField?
  private var blur: UIView?

  init(messenger: FlutterBinaryMessenger) {
    methods = FlutterMethodChannel(name: "yallapp/screen_security", binaryMessenger: messenger)
    events = FlutterEventChannel(name: "yallapp/screen_capture", binaryMessenger: messenger)
    shots = FlutterEventChannel(name: "yallapp/screenshots", binaryMessenger: messenger)
    super.init()
    methods.setMethodCallHandler { [weak self] call, result in
      switch call.method {
      case "setSecure":
        let enabled = (call.arguments as? [String: Any])?["enabled"] as? Bool ?? false
        self?.setSecure(enabled)
        result(nil)
      case "isCaptured":
        result(self?.isCaptured ?? false)
      default:
        result(FlutterMethodNotImplemented)
      }
    }
    events.setStreamHandler(self)
    shots.setStreamHandler(screenshots)
    let center = NotificationCenter.default
    // The app switcher takes its picture as the app leaves the screen.
    lifecycle = [
      center.addObserver(forName: UIScene.willDeactivateNotification, object: nil, queue: .main) { [weak self] _ in
        self?.coverForSwitcher()
      },
      center.addObserver(forName: UIApplication.willResignActiveNotification, object: nil, queue: .main) { [weak self] _ in
        self?.coverForSwitcher()
      },
      center.addObserver(forName: UIScene.didActivateNotification, object: nil, queue: .main) { [weak self] _ in
        self?.uncover()
      },
      center.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in
        self?.uncover()
      },
    ]
  }

  deinit {
    lifecycle.forEach { NotificationCenter.default.removeObserver($0) }
  }

  private var window: UIWindow? {
    let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
    let windows = scenes.flatMap { $0.windows }
    return windows.first { $0.isKeyWindow } ?? windows.first
  }

  private var isCaptured: Bool {
    let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
    if let scene = scenes.first {
      return scene.screen.isCaptured
    }
    return false
  }

  private func setSecure(_ enabled: Bool) {
    secure = enabled
    if enabled, let window = window {
      attachSecureLayer(to: window)
    }
    secureField?.isSecureTextEntry = enabled
    // Toggling the field can rebuild its layers; the app must never be left
    // outside the window (a black screen).
    if let window = window { verifySecureLayer(in: window) }
    if !enabled {
      uncover()
    }
  }

  /// The window layer's place before it moved, to put it back.
  private var homeLayer: CALayer?
  private var canvasLayer: CALayer?
  private var homeOrigin: CGPoint = .zero
  /// The trick didn't hold on this iOS: no more tries this run (the capture
  /// cover, the screenshot notice and the switcher blur still work).
  private var unsupported = false

  /// Moves the window's layer into a secure text field's drawing layer, once.
  /// 263 The field covers the whole window (the drawing layer sits where the
  /// field is: a field of no size in the middle drew the app off its place
  /// or not at all, a black screen when a lesson opened), the drawing layer
  /// is found by its kind rather than its position (UIKit reorders them
  /// between versions), and when anything doesn't fit, the window stays as
  /// it is.
  private func attachSecureLayer(to window: UIWindow) {
    if secureField != nil || unsupported {
      return
    }
    guard let superlayer = window.layer.superlayer else {
      unsupported = true
      return
    }
    let field = UITextField()
    field.isSecureTextEntry = true
    field.isUserInteractionEnabled = false
    field.backgroundColor = .clear
    field.frame = window.bounds
    field.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    window.addSubview(field)
    field.layoutIfNeeded()
    guard let canvas = Self.drawingLayer(of: field) else {
      field.removeFromSuperview()
      unsupported = true
      return
    }
    homeOrigin = window.layer.frame.origin
    superlayer.addSublayer(field.layer)
    canvas.addSublayer(window.layer)
    homeLayer = superlayer
    canvasLayer = canvas
    secureField = field
    // Checked again once UIKit has laid it out and drawn it.
    DispatchQueue.main.async { [weak self, weak window] in
      guard let self = self, let window = window else { return }
      self.verifySecureLayer(in: window)
    }
  }

  /// The secure field's drawing layer: the one a canvas view draws (its
  /// class name has "Canvas"); else, as before, the last (iOS 17 and later)
  /// or the first.
  private static func drawingLayer(of field: UITextField) -> CALayer? {
    let layers = field.layer.sublayers ?? []
    if let canvas = layers.first(where: { layer in
      guard let delegate = layer.delegate else { return false }
      return String(describing: type(of: delegate)).contains("Canvas")
    }) {
      return canvas
    }
    if #available(iOS 17.0, *) {
      return layers.last
    }
    return layers.first
  }

  /// Puts the window back where it was when the trick no longer holds: the
  /// window's layer outside the field's drawing layer, drawn somewhere else
  /// than before, cut to a smaller layer, or under a hidden one.
  private func verifySecureLayer(in window: UIWindow) {
    guard let field = secureField, let canvas = canvasLayer, let home = homeLayer else { return }
    let drawnAt: CGPoint = canvas.convert(window.layer.frame.origin, to: home)
    let size: CGSize = window.layer.bounds.size
    let inPlace: Bool = window.layer.superlayer === canvas && canvas.superlayer === field.layer && field.layer.superlayer === home
    let dx: CGFloat = abs(drawnAt.x - homeOrigin.x)
    let dy: CGFloat = abs(drawnAt.y - homeOrigin.y)
    let samePlace: Bool = dx < 1 && dy < 1
    let canvasFits: Bool = !canvas.masksToBounds || (canvas.bounds.width >= size.width && canvas.bounds.height >= size.height)
    let fieldFits: Bool = !field.layer.masksToBounds || (field.layer.bounds.width >= size.width && field.layer.bounds.height >= size.height)
    let canvasShown: Bool = !canvas.isHidden && canvas.opacity > 0.01
    let fieldShown: Bool = !field.layer.isHidden && field.layer.opacity > 0.01
    let holds: Bool = inPlace && samePlace && canvasFits && fieldFits && canvasShown && fieldShown
    if holds {
      return
    }
    home.addSublayer(window.layer)
    window.layer.frame.origin = homeOrigin
    field.layer.removeFromSuperlayer()
    field.removeFromSuperview()
    secureField = nil
    canvasLayer = nil
    homeLayer = nil
    unsupported = true
  }

  private func coverForSwitcher() {
    guard secure, blur == nil, let window = window else { return }
    let view = UIVisualEffectView(effect: UIBlurEffect(style: .systemMaterial))
    view.frame = window.bounds
    view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    window.addSubview(view)
    blur = view
  }

  private func uncover() {
    blur?.removeFromSuperview()
    blur = nil
  }

  func onListen(withArguments arguments: Any?, eventSink events: @escaping FlutterEventSink) -> FlutterError? {
    sink = events
    events(isCaptured)
    observer = NotificationCenter.default.addObserver(
      forName: UIScreen.capturedDidChangeNotification,
      object: nil,
      queue: .main
    ) { [weak self] _ in
      guard let self = self else { return }
      self.sink?(self.isCaptured)
    }
    return nil
  }

  func onCancel(withArguments arguments: Any?) -> FlutterError? {
    if let observer = observer {
      NotificationCenter.default.removeObserver(observer)
    }
    observer = nil
    sink = nil
    return nil
  }
}

/// 53 One event per screenshot (`UIApplication.userDidTakeScreenshotNotification`).
final class ScreenshotEvents: NSObject, FlutterStreamHandler {
  private var observer: NSObjectProtocol?

  func onListen(withArguments arguments: Any?, eventSink events: @escaping FlutterEventSink) -> FlutterError? {
    observer = NotificationCenter.default.addObserver(
      forName: UIApplication.userDidTakeScreenshotNotification,
      object: nil,
      queue: .main
    ) { _ in
      events(true)
    }
    return nil
  }

  func onCancel(withArguments arguments: Any?) -> FlutterError? {
    if let observer = observer {
      NotificationCenter.default.removeObserver(observer)
    }
    observer = nil
    return nil
  }
}

/// 53 Course PDFs drawn page by page with PDFKit for the app's own viewer
/// (lib/core/services/pdf_pages.dart). The document stays in memory: never
/// written to a file, and nothing offers to share, save or print it.
///
/// Methods on `yallapp/pdf`: `open` {bytes} -> {id, pages}, `render`
/// {id, page, width} -> PNG bytes, `close` {id}.
final class PdfPages {
  private let channel: FlutterMethodChannel
  private let queue = DispatchQueue(label: "yallapp.pdf")
  private var documents: [Int: PDFDocument] = [:]
  private var nextId = 1

  init(messenger: FlutterBinaryMessenger) {
    channel = FlutterMethodChannel(name: "yallapp/pdf", binaryMessenger: messenger)
    channel.setMethodCallHandler { [weak self] call, result in
      guard let self = self else { return result(nil) }
      let args = call.arguments as? [String: Any] ?? [:]
      switch call.method {
      case "open":
        guard let data = (args["bytes"] as? FlutterStandardTypedData)?.data else { return result(nil) }
        self.queue.async {
          var opened: [String: Int]? = nil
          if let document = PDFDocument(data: data), !document.isLocked, document.pageCount > 0 {
            let id = self.nextId
            self.nextId += 1
            self.documents[id] = document
            opened = ["id": id, "pages": document.pageCount]
          }
          DispatchQueue.main.async { result(opened) }
        }
      case "render":
        let id = args["id"] as? Int ?? 0
        let index = args["page"] as? Int ?? 0
        let width = min(max(args["width"] as? Int ?? 1080, 100), 4000)
        self.queue.async {
          var png: FlutterStandardTypedData? = nil
          if let page = self.documents[id]?.page(at: index) {
            let box = page.bounds(for: .mediaBox)
            let height = box.width > 0 ? CGFloat(width) * box.height / box.width : CGFloat(width)
            let image = page.thumbnail(of: CGSize(width: CGFloat(width), height: height), for: .mediaBox)
            if let data = image.pngData() {
              png = FlutterStandardTypedData(bytes: data)
            }
          }
          DispatchQueue.main.async { result(png) }
        }
      case "close":
        let id = args["id"] as? Int ?? 0
        self.queue.async {
          self.documents.removeValue(forKey: id)
          DispatchQueue.main.async { result(nil) }
        }
      default:
        result(FlutterMethodNotImplemented)
      }
    }
  }
}

/// 53 Saved lessons stay on this phone (lib/modules/lms/downloads/):
/// `excludeFromBackup` {path} keeps a folder out of iCloud and computer
/// backups; `protect` {path} gives a file complete data protection, so it
/// can't be read while the phone is locked.
final class PrivateFiles {
  private let channel: FlutterMethodChannel

  init(messenger: FlutterBinaryMessenger) {
    channel = FlutterMethodChannel(name: "yallapp/private_files", binaryMessenger: messenger)
    channel.setMethodCallHandler { call, result in
      guard let path = (call.arguments as? [String: Any])?["path"] as? String else { return result(false) }
      switch call.method {
      case "excludeFromBackup":
        var url = URL(fileURLWithPath: path, isDirectory: true)
        var values = URLResourceValues()
        values.isExcludedFromBackup = true
        result((try? url.setResourceValues(values)) != nil)
      case "protect":
        let done = (try? FileManager.default.setAttributes(
          [.protectionKey: FileProtectionType.complete], ofItemAtPath: path)) != nil
        result(done)
      default:
        result(FlutterMethodNotImplemented)
      }
    }
  }
}

/// 124.9 A page in the app (a video call, an identity check) asked for the
/// camera or the microphone: iOS asks the person the first time (the usage
/// texts in Info.plist), and the answer says whether the app may use all
/// that was asked (lib/core/web/media_permission.dart).
final class MediaPermission {
  private let channel: FlutterMethodChannel

  init(messenger: FlutterBinaryMessenger) {
    channel = FlutterMethodChannel(name: "yallapp/media_permission", binaryMessenger: messenger)
    channel.setMethodCallHandler { call, result in
      guard call.method == "request" else { return result(FlutterMethodNotImplemented) }
      let args = call.arguments as? [String: Any]
      var wanted: [AVMediaType] = []
      if args?["camera"] as? Bool == true { wanted.append(.video) }
      if args?["microphone"] as? Bool == true { wanted.append(.audio) }
      guard !wanted.isEmpty else { return result(false) }
      MediaPermission.ask(wanted) { granted in
        DispatchQueue.main.async { result(granted) }
      }
    }
  }

  private static func ask(_ types: [AVMediaType], done: @escaping (Bool) -> Void) {
    guard let type = types.first else { return done(true) }
    switch AVCaptureDevice.authorizationStatus(for: type) {
    case .authorized:
      ask(Array(types.dropFirst()), done: done)
    case .notDetermined:
      AVCaptureDevice.requestAccess(for: type) { granted in
        if granted {
          ask(Array(types.dropFirst()), done: done)
        } else {
          done(false)
        }
      }
    default:
      done(false)
    }
  }
}

/// 129.4 Whether Low Data Mode is on for the network the phone uses
/// (lib/core/services/data_saver.dart): a Studio video banner does not play
/// by itself then. The path is watched from launch, so the answer is ready.
final class DataSaver {
  private let channel: FlutterMethodChannel
  private let monitor = NWPathMonitor()
  private var constrained = false

  init(messenger: FlutterBinaryMessenger) {
    channel = FlutterMethodChannel(name: "yallapp/data_saver", binaryMessenger: messenger)
    monitor.pathUpdateHandler = { [weak self] path in
      DispatchQueue.main.async { self?.constrained = path.isConstrained }
    }
    monitor.start(queue: DispatchQueue(label: "yallapp.data_saver"))
    channel.setMethodCallHandler { [weak self] call, result in
      guard call.method == "enabled" else { return result(FlutterMethodNotImplemented) }
      result(self?.constrained ?? false)
    }
  }

  deinit { monitor.cancel() }
}
