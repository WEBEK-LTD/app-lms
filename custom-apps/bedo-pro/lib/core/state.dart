import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'data/demo_repository.dart';
export 'data/demo_repository.dart' show DemoMode;
import 'data/live_repository.dart';
import 'data/models.dart';
import 'data/repository.dart';
import '../generated/build_config.g.dart';

/// How this build runs. The site and its Yallapp plugin API come from the
/// app's build config (lib/generated/build_config.g.dart, written by the
/// build pipeline from the client's dashboard). `--dart-define`s:
/// `BEDO_DEMO=true` answers from the app's own fixtures; `BEDO_SITE` points a
/// development build at another site (its `/wp-json/yallapp/v1`).
class AppConfig {
  const AppConfig({
    required this.demo,
    required this.siteUrl,
    this.apiBase,
    this.demoSignedIn = true,
    this.locale,
    this.themeMode,
    this.start,
    this.mode = DemoMode.normal,
    this.overlay,
  });

  final bool demo;
  final String siteUrl;

  /// The Yallapp plugin's API, when the build config set one (else the site's `/wp-json/yallapp/v1`).
  final String? apiBase;

  String get apiUrl => apiBase ?? '$siteUrl/wp-json/yallapp/v1';

  /// Demo only: start signed out, in a language, an appearance, on a page
  /// (the web build reads them from its address: `?signed=out&lang=ar&theme=dark&at=/courses`).
  final bool demoSignedIn;
  final Locale? locale;
  final ThemeMode? themeMode;
  final String? start;

  /// Demo only: every list loading, offline or empty (`?state=`), and a dialog, sheet or toast open (`?overlay=`).
  final DemoMode mode;
  final String? overlay;

  static AppConfig fromEnvironment({Map<String, String> query = const {}}) {
    const demo = bool.fromEnvironment('BEDO_DEMO');
    const override = String.fromEnvironment('BEDO_SITE');
    const site = override == '' ? builtSiteUrl : override;
    const api = override == '' ? builtApiUrl : null;
    if (!demo) return const AppConfig(demo: false, siteUrl: site, apiBase: api);
    return AppConfig(
      demo: true,
      siteUrl: site,
      apiBase: api,
      demoSignedIn: query['signed'] != 'out',
      locale: query['lang'] == 'ar' ? const Locale('ar') : (query['lang'] == 'en' ? const Locale('en') : null),
      themeMode: switch (query['theme']) {
        'dark' => ThemeMode.dark,
        'light' => ThemeMode.light,
        _ => null,
      },
      start: query['at'],
      mode: DemoMode.values.firstWhere((m) => m.name == query['state'], orElse: () => DemoMode.normal),
      overlay: query['overlay'],
    );
  }
}

/// Riverpod's retry policy: none (each screen has its own Try again and pull to refresh).
Duration? noRetry(int retryCount, Object error) => null;

final configProvider = Provider<AppConfig>((ref) => const AppConfig(demo: true, siteUrl: builtSiteUrl, apiBase: builtApiUrl));

final prefsProvider = Provider<SharedPreferences?>((ref) => null);

// ——— Language and appearance ———

class Settings {
  const Settings({required this.locale, required this.themeMode, this.reminders = true, this.liveAlerts = true});
  final Locale locale;
  final ThemeMode themeMode;
  final bool reminders;
  final bool liveAlerts;

  Settings copyWith({Locale? locale, ThemeMode? themeMode, bool? reminders, bool? liveAlerts}) => Settings(
    locale: locale ?? this.locale,
    themeMode: themeMode ?? this.themeMode,
    reminders: reminders ?? this.reminders,
    liveAlerts: liveAlerts ?? this.liveAlerts,
  );
}

class SettingsController extends Notifier<Settings> {
  @override
  Settings build() {
    final cfg = ref.watch(configProvider);
    final prefs = ref.watch(prefsProvider);
    final lang = cfg.locale?.languageCode ?? prefs?.getString('bedo.lang');
    final theme = cfg.themeMode ?? ThemeMode.values.firstWhere((m) => m.name == prefs?.getString('bedo.theme'), orElse: () => ThemeMode.system);
    return Settings(
      locale: Locale(lang ?? _deviceLanguage()),
      themeMode: theme,
      reminders: prefs?.getBool('bedo.reminders') ?? true,
      liveAlerts: prefs?.getBool('bedo.live') ?? true,
    );
  }

  static String _deviceLanguage() => WidgetsBinding.instance.platformDispatcher.locale.languageCode == 'ar' ? 'ar' : 'en';

  void setLocale(Locale l) {
    state = state.copyWith(locale: l);
    ref.read(prefsProvider)?.setString('bedo.lang', l.languageCode);
  }

  void setTheme(ThemeMode m) {
    state = state.copyWith(themeMode: m);
    ref.read(prefsProvider)?.setString('bedo.theme', m.name);
  }

  void setReminders(bool v) {
    state = state.copyWith(reminders: v);
    ref.read(prefsProvider)?.setBool('bedo.reminders', v);
  }

  void setLiveAlerts(bool v) {
    state = state.copyWith(liveAlerts: v);
    ref.read(prefsProvider)?.setBool('bedo.live', v);
  }
}

final settingsProvider = NotifierProvider<SettingsController, Settings>(SettingsController.new);

// ——— Data ———

final repositoryProvider = Provider<Repository>((ref) {
  final cfg = ref.watch(configProvider);
  bool arabic() => ref.read(settingsProvider).locale.languageCode == 'ar';
  if (cfg.demo) return DemoRepository(signedIn: cfg.demoSignedIn, arabic: arabic, latency: const Duration(milliseconds: 450), mode: cfg.mode);
  return LiveRepository(
    siteUrl: cfg.siteUrl,
    apiUrl: cfg.apiUrl,
    language: () => ref.read(settingsProvider).locale.languageCode,
    onExpired: () => ref.read(sessionProvider.notifier).expired(),
  );
});

// ——— The student ———

class Session {
  const Session({this.student, this.ready = false, this.expired = false});
  final Student? student;

  /// The kept session stopped working (the app shows why and asks to sign in again).
  final bool expired;

  /// Whether the kept session has been read (the launch screen waits for it).
  final bool ready;
  bool get signedIn => student != null;
}

class SessionController extends Notifier<Session> {
  @override
  Session build() {
    final repo = ref.watch(repositoryProvider);
    repo.restore().then((s) => state = Session(student: s, ready: true), onError: (_) => state = const Session(ready: true));
    return const Session();
  }

  Future<void> signIn(String email, String password) async {
    final student = await ref.read(repositoryProvider).signIn(email, password);
    state = Session(student: student, ready: true);
    ref.invalidate(myCoursesProvider);
    ref.invalidate(nextLiveProvider);
    ref.invalidate(noticesProvider);
  }

  void expired() {
    if (state.signedIn) state = const Session(ready: true, expired: true);
  }

  /// After signing in another way (a new account, a new password, a code).
  void signedIn(Student s) {
    state = Session(student: s, ready: true);
    ref.invalidate(myCoursesProvider);
    ref.invalidate(nextLiveProvider);
    ref.invalidate(noticesProvider);
  }

  void renamed(Student s) => state = Session(student: s, ready: true);

  Future<void> deleteAccount() async {
    await ref.read(repositoryProvider).deleteAccount();
    state = const Session(ready: true);
  }

  Future<void> signOut() async {
    await ref.read(repositoryProvider).signOut();
    state = const Session(ready: true);
    ref.invalidate(myCoursesProvider);
    ref.invalidate(nextLiveProvider);
    ref.invalidate(noticesProvider);
  }
}

final sessionProvider = NotifierProvider<SessionController, Session>(SessionController.new);

/// The academy's texts come back in the app's language: each list is asked again when it changes.
void _inLanguage(Ref ref) => ref.watch(settingsProvider.select((s) => s.locale.languageCode));

final coursesProvider = FutureProvider.family<List<Course>, (Pathway?, String)>((ref, q) {
  _inLanguage(ref);
  return ref.watch(repositoryProvider).courses(pathway: q.$1, search: q.$2);
});
final courseProvider = FutureProvider.family<Course, int>((ref, id) {
  _inLanguage(ref);
  return ref.watch(repositoryProvider).course(id);
});
final curriculumProvider = FutureProvider.family<List<Topic>, int>((ref, id) {
  _inLanguage(ref);
  return ref.watch(repositoryProvider).curriculum(id);
});
final myCoursesProvider = FutureProvider.family<List<MyCourse>, bool>((ref, completed) {
  _inLanguage(ref);
  if (!ref.watch(sessionProvider.select((s) => s.signedIn))) return Future.value(const []);
  return ref.watch(repositoryProvider).myCourses(completed: completed);
});
final lessonProvider = FutureProvider.family<Lesson, int>((ref, id) {
  _inLanguage(ref);
  return ref.watch(repositoryProvider).lesson(id);
});
final nextLiveProvider = FutureProvider<LiveSession?>((ref) {
  _inLanguage(ref);
  if (!ref.watch(sessionProvider.select((s) => s.signedIn))) return Future.value(null);
  return ref.watch(repositoryProvider).nextLive();
});
final noticesProvider = FutureProvider<List<Notice>>((ref) {
  _inLanguage(ref);
  if (!ref.watch(sessionProvider.select((s) => s.signedIn))) return Future.value(const []);
  return ref.watch(repositoryProvider).notifications();
});

final certificatesProvider = FutureProvider<List<Certificate>>((ref) {
  _inLanguage(ref);
  if (!ref.watch(sessionProvider.select((s) => s.signedIn))) return Future.value(const []);
  return ref.watch(repositoryProvider).certificates();
});
final devicesProvider = FutureProvider<List<DeviceInfo>>((ref) {
  if (!ref.watch(sessionProvider.select((s) => s.signedIn))) return Future.value(const []);
  return ref.watch(repositoryProvider).devices();
});

/// Searches typed lately, kept on the phone (newest first, at most six).
class RecentSearches extends Notifier<List<String>> {
  @override
  List<String> build() => ref.watch(prefsProvider)?.getStringList('bedo.recent') ?? const [];

  void add(String q) {
    final v = q.trim();
    if (v.isEmpty) return;
    state = [v, ...state.where((x) => x.toLowerCase() != v.toLowerCase())].take(6).toList();
    ref.read(prefsProvider)?.setStringList('bedo.recent', state);
  }
}

final recentSearchesProvider = NotifierProvider<RecentSearches, List<String>>(RecentSearches.new);
