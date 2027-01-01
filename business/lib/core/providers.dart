import 'dart:async';
import 'dart:convert';

import 'dart:ui' show PlatformDispatcher;

import 'package:flutter/foundation.dart' show mapEquals;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'api/api_exception.dart';
import 'api/fake_owner_api.dart';
import 'api/fake_staff_api.dart';
import 'api/http_owner_api.dart';
import 'api/models.dart';
import 'api/owner_api.dart';
import 'api/staff_api.dart';
import 'auth/token_manager.dart';
import 'auth/token_store.dart';
import 'config.dart';
import 'services/biometrics.dart';
import 'services/file_desk.dart';
import 'services/chime.dart';
import 'services/device.dart';
import 'services/home_widget.dart';
import 'services/links.dart';
import 'services/live_activity.dart';
import 'services/media_picker.dart';
import 'services/print.dart';
import 'services/privacy.dart';
import 'services/push.dart';
import 'services/ringtones.dart';
import 'services/screen_wake.dart';
import 'services/settings.dart';
import 'session.dart';
import 'theme/pharaonic.dart' show AppTheme;

/// 59 The app's wiring. `main.dart` overrides the first ones with the real
/// services; the widget tests with fakes.

final configProvider = Provider<AppConfig>(
  (ref) => AppConfig.fromEnvironment(),
);

final sharedPreferencesProvider = Provider<SharedPreferences>(
  (ref) => throw UnimplementedError('Overridden in main()'),
);

final settingsProvider = Provider<LocalSettings>(
  (ref) => LocalSettings(ref.watch(sharedPreferencesProvider)),
);

final tokenStoreProvider = Provider<TokenStore>((ref) => SecureTokenStore());

final biometricsProvider = Provider<Biometrics>((ref) => LocalBiometrics());

/// 132 Hidden in the app switcher while the lock is on.
final privacyProvider = Provider<PrivacyGuard>(
  (ref) => const PlatformPrivacyGuard(),
);

/// 306 The phone's print window; the tests replace it.
final pdfPrinterProvider = Provider<PdfPrinter>(
  (ref) => const PlatformPdfPrinter(),
);

final pushServiceProvider = Provider<PushService>(
  (ref) => const NoPushService(),
);

final openExternalProvider = Provider<OpenExternal>((ref) => openExternal);

final chimeProvider = Provider<Chime>(
  (ref) => AssetChime(
    ref.watch(ringerProvider),
    () => ref.read(ringSettingsProvider),
  ),
);

/// 207 The ringtones: the native side (Android shows its pushes itself),
/// the in-app ringer, and the choices.
final ringNativeProvider = Provider<RingNative>((ref) => const NoRingNative());

final ringerProvider = Provider<Ringer>((ref) => AssetRinger());

/// 214 The home-screen widget (Android's AppWidget, iOS's WidgetKit).
final homeWidgetProvider = Provider<HomeWidget>((ref) => const NoHomeWidget());

/// 214 A new order's Live Activity (iPhones).
final liveActivitiesProvider = Provider<LiveActivities>(
  (ref) => const NoLiveActivities(),
);

/// 214 A new order was accepted (or moved on, or refused) in the app: its
/// ongoing notification goes and the home-screen widget reads again.
void orderAnswered(WidgetRef ref, Map<String, String> data) {
  unawaited(ref.read(ringNativeProvider).orderDone(data));
  unawaited(ref.read(homeWidgetProvider).refresh());
}

class RingSettingsController extends Notifier<RingSettings> {
  Map<String, String> _words = const {};

  @override
  RingSettings build() => ref.watch(settingsProvider).ringSettings;

  /// Saves a change on this phone, hands it to Android, and sends it to
  /// the server (tried again at the next start when that fails).
  Future<void> set(RingSettings next) async {
    final before = state;
    state = next;
    // The in-app volume is this phone's alone: nothing to send for it.
    final same = jsonEncode(before.toApiJson()) == jsonEncode(next.toApiJson());
    await ref.read(settingsProvider).setRingSettings(next, sent: same);
    await ref.read(ringNativeProvider).configure(next, _words);
    if (!same) await sendToServer();
  }

  /// The words of Android's channels and actions, in the app's language.
  Future<void> setWords(Map<String, String> words) async {
    if (mapEquals(words, _words)) return;
    _words = words;
    await ref.read(ringNativeProvider).configure(state, words);
  }

  Future<void>? _sending;

  /// Sends the choices unless the server has them: after sign-in, after each
  /// change, and when the app comes back in front. 305 One at a time, so
  /// that of two sounds tapped quickly the last one stays on the server.
  Future<void> sendToServer() =>
      _sending ??= _send().whenComplete(() => _sending = null);

  Future<void> _send() async {
    final settings = ref.read(settingsProvider);
    if (settings.ringSettingsSent) return;
    // 305 Whichever side is open: their own app's orders come to this phone
    // on the team's side too.
    if (!await ref.read(tokenManagerProvider).hasSession) return;
    try {
      final zone = await ref.read(ringNativeProvider).timeZone();
      RingSettings sent;
      do {
        sent = state;
        await ref
            .read(apiProvider)
            .setPushSounds(sent.toApiJson(timeZone: zone));
        // Changed meanwhile: that one goes too.
        if (identical(sent, state)) await settings.setRingSettingsSent(true);
      } while (!identical(sent, state));
    } on Object {
      // Tried again when the app is next in front, or at its next start.
    }
  }
}

final ringSettingsProvider =
    NotifierProvider<RingSettingsController, RingSettings>(
      RingSettingsController.new,
    );

/// 61 Kitchen mode keeps the screen on.
final screenWakeProvider = Provider<ScreenWake>((ref) => WakelockScreenWake());

/// 326 Files chosen for a form and files opened.
final fileDeskProvider = Provider<FileDesk>((ref) => PhoneFileDesk());

final mediaPickerProvider = Provider<MediaPicker>(
  (ref) => ImagePickerMediaPicker(),
);

final deviceInfoProvider = Provider<Future<DeviceInfo> Function()>(
  (ref) => loadDeviceInfo,
);

final appVersionProvider = FutureProvider<String>((ref) => loadAppVersion());

/// The demo's in-memory API (also what the tests use).
final fakeApiProvider = Provider<FakeOwnerApi>((ref) => FakeOwnerApi());

final Provider<TokenManager> tokenManagerProvider = Provider<TokenManager>((
  ref,
) {
  final manager = TokenManager(
    store: ref.watch(tokenStoreProvider),
    refresh: (token) => ref.read(apiProvider).refresh(token),
  );
  ref.onDispose(manager.dispose);
  return manager;
});

final Provider<OwnerApi> apiProvider = Provider<OwnerApi>((ref) {
  final config = ref.watch(configProvider);
  if (config.demo) return ref.watch(fakeApiProvider);
  return HttpOwnerApi(
    baseUrl: config.apiBaseUrl,
    language: () => ref.read(languageCodeProvider),
    tokens: ref.watch(tokenManagerProvider),
    // A data call answered 403 account_pending or account_suspended: load
    // the account again, which shows its state.
    onAccountBlocked: (_) => ref.read(sessionProvider.notifier).refreshMe(),
  );
});

/// 301 The side of Yallapp's own team: tokens of its own, and a client that
/// sends only those.
final teamTokenStoreProvider = Provider<TokenStore>(
  (ref) => SecureTokenStore.team(),
);

final Provider<TokenManager> teamTokenManagerProvider = Provider<TokenManager>((
  ref,
) {
  final manager = TokenManager(
    store: ref.watch(teamTokenStoreProvider),
    refresh: (token) => ref.read(staffApiProvider).refresh(token),
  );
  ref.onDispose(manager.dispose);
  return manager;
});

final fakeStaffApiProvider = Provider<FakeStaffApi>((ref) => FakeStaffApi());

final Provider<StaffApi> staffApiProvider = Provider<StaffApi>((ref) {
  final config = ref.watch(configProvider);
  if (config.demo) return ref.watch(fakeStaffApiProvider);
  return HttpStaffApi(
    HttpOwnerApi(
      baseUrl: config.apiBaseUrl,
      language: () => ref.read(languageCodeProvider),
      tokens: ref.watch(teamTokenManagerProvider),
    ),
  );
});

final uploadTransportProvider = Provider<UploadTransport>((ref) {
  final config = ref.watch(configProvider);
  if (config.demo) return ref.watch(fakeApiProvider).transport;
  return HttpUploadTransport();
});

const supportedLanguages = [
  'en',
  'ar',
  'tr',
  'fr',
  'de',
  'es',
  'hi',
  'ur',
  'ru',
  'uk',
  'zh',
  'ko',
  'ja',
];

/// Each language in its own words, as the pickers list them.
const languageNames = {
  'en': 'English',
  'ar': 'العربية',
  'tr': 'Türkçe',
  'fr': 'Français',
  'de': 'Deutsch',
  'es': 'Español',
  'hi': 'हिन्दी',
  'ur': 'اردو',
  'ru': 'Русский',
  'uk': 'Українська',
  'zh': '中文',
  'ko': '한국어',
  'ja': '日本語',
};

/// The languages of Yallapp's dashboard and server.
const serverLanguages = ['en', 'ar', 'tr'];

/// A language of this app that Yallapp's dashboard doesn't have.
bool phoneOnly(String? code) => code != null && !serverLanguages.contains(code);

/// The language of what Yallapp's server and the home-screen widget write.
String serverLanguage(String code) => phoneOnly(code) ? 'en' : code;

/// The language picked in Settings (or on the sign-in screen); null follows
/// the phone.
class LanguageController extends Notifier<String?> {
  @override
  String? build() => ref.watch(settingsProvider).language;

  void set(String? code) {
    state = supportedLanguages.contains(code) ? code : null;
    ref.read(settingsProvider).setLanguage(state);
  }
}

final languageProvider = NotifierProvider<LanguageController, String?>(
  LanguageController.new,
);

/// 61 Light or dark: the phone's setting unless chosen in Settings ›
/// Appearance (kept on this phone).
class ThemeModeController extends Notifier<ThemeMode> {
  @override
  ThemeMode build() => switch (ref.watch(settingsProvider).theme) {
    'light' => ThemeMode.light,
    'dark' => ThemeMode.dark,
    _ => ThemeMode.system,
  };

  void set(ThemeMode mode) {
    state = mode;
    ref.read(settingsProvider).setTheme(switch (mode) {
      ThemeMode.light => 'light',
      ThemeMode.dark => 'dark',
      ThemeMode.system => null,
    });
  }
}

final themeModeProvider = NotifierProvider<ThemeModeController, ThemeMode>(
  ThemeModeController.new,
);

/// 215 The app's theme: the default look unless Pharaonic is chosen in
/// Settings › Appearance (kept on this phone).
class AppThemeController extends Notifier<AppTheme> {
  @override
  AppTheme build() => AppTheme.parse(ref.watch(settingsProvider).appTheme);

  void set(AppTheme theme) {
    state = theme;
    ref
        .read(settingsProvider)
        .setAppTheme(theme == AppTheme.standard ? null : theme.name);
  }
}

final appThemeProvider = NotifierProvider<AppThemeController, AppTheme>(
  AppThemeController.new,
);

/// The language the app shows: the choice, else the phone's when it's one
/// of ours, else English.
final languageCodeProvider = Provider<String>((ref) {
  final chosen = ref.watch(languageProvider);
  if (chosen != null) return chosen;
  final device = PlatformDispatcher.instance.locale.languageCode;
  return supportedLanguages.contains(device) ? device : 'en';
});

final localeProvider = Provider<Locale>(
  (ref) => Locale(ref.watch(languageCodeProvider)),
);

/// Shows errors as text the owner can act on.
String errorText(Object error, String Function(String code) local) {
  final e = unwrapError(error);
  if (e is ApiException) {
    if (e.message.isNotEmpty && !e.isOffline) return e.message;
    return local(e.code);
  }
  return local(ApiException.serverError);
}
