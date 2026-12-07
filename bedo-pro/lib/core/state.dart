import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'data/demo_repository.dart';
import 'data/live_repository.dart';
import 'data/models.dart';
import 'data/repository.dart';

/// How this build runs, from `--dart-define`s:
/// `BEDO_DEMO=true` answers from the app's own fixtures; `BEDO_SITE` is the
/// academy's site (default https://australiandentalacademy.com).
class AppConfig {
  const AppConfig({required this.demo, required this.siteUrl, this.demoSignedIn = true, this.locale, this.themeMode, this.start});

  final bool demo;
  final String siteUrl;

  /// Demo only: start signed out, in a language, an appearance, on a page
  /// (the web build reads them from its address: `?signed=out&lang=ar&theme=dark&at=/courses`).
  final bool demoSignedIn;
  final Locale? locale;
  final ThemeMode? themeMode;
  final String? start;

  static AppConfig fromEnvironment({Map<String, String> query = const {}}) {
    const demo = bool.fromEnvironment('BEDO_DEMO');
    const site = String.fromEnvironment('BEDO_SITE', defaultValue: 'https://australiandentalacademy.com');
    if (!demo) return const AppConfig(demo: false, siteUrl: site);
    return AppConfig(
      demo: true,
      siteUrl: site,
      demoSignedIn: query['signed'] != 'out',
      locale: query['lang'] == 'ar' ? const Locale('ar') : (query['lang'] == 'en' ? const Locale('en') : null),
      themeMode: switch (query['theme']) {
        'dark' => ThemeMode.dark,
        'light' => ThemeMode.light,
        _ => null,
      },
      start: query['at'],
    );
  }
}

final configProvider = Provider<AppConfig>((ref) => const AppConfig(demo: true, siteUrl: 'https://australiandentalacademy.com'));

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
  if (cfg.demo) return DemoRepository(signedIn: cfg.demoSignedIn, arabic: arabic, latency: const Duration(milliseconds: 450));
  return LiveRepository(siteUrl: cfg.siteUrl, language: () => ref.read(settingsProvider).locale.languageCode);
});

// ——— The student ———

class Session {
  const Session({this.student, this.ready = false});
  final Student? student;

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
