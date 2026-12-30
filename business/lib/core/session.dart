import 'dart:async';

import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'api/api_exception.dart';
import 'api/models.dart';
import 'api/staff_models.dart';
import '../features/web/site_page_view.dart' show forgetSitePagesProvider;
import 'providers.dart';
import 'services/biometrics.dart';

/// 59 Who is using the app and what they may see.
sealed class SessionState {
  const SessionState();
}

class SessionLoading extends SessionState {
  const SessionLoading();
}

class SignedOut extends SessionState {
  const SignedOut({this.expired = false});

  /// The session ended on its own (signed out on another phone, password
  /// changed): the sign-in screen says so.
  final bool expired;
}

/// Signed in, waiting for fingerprint or face.
class Locked extends SessionState {
  const Locked();
}

/// Signed in, but Yallapp can't be reached to load the account.
class Unreachable extends SessionState {
  const Unreachable(this.error);
  final Object error;
}

class SignedIn extends SessionState {
  const SignedIn(this.me);
  final Me me;
}

/// 301 On the side of Yallapp's own team.
class TeamSide extends SessionState {
  const TeamSide(this.me, {this.canSwitch = false});
  final StaffMe me;

  /// They have an app of their own too, and change between the two.
  final bool canSwitch;
}

class SessionController extends Notifier<SessionState> {
  StreamSubscription<void>? _ended;
  StreamSubscription<void>? _teamEnded;
  StreamSubscription<String>? _tokenRefreshes;

  @override
  SessionState build() {
    _ended = ref
        .read(tokenManagerProvider)
        .sessionEnded
        .listen((_) => _sideEnded(team: false));
    _teamEnded = ref
        .read(teamTokenManagerProvider)
        .sessionEnded
        .listen((_) => _sideEnded(team: true));
    ref.onDispose(() {
      _ended?.cancel();
      _teamEnded?.cancel();
      _stopPush();
    });
    Future.microtask(_restore);
    return const SessionLoading();
  }

  /// 301 One side's session ended on its own: the other one, when there is
  /// one, stays; else they sign in again.
  Future<void> _sideEnded({required bool team}) async {
    final other = ref.read(
      team ? tokenManagerProvider : teamTokenManagerProvider,
    );
    final here = switch (state) {
      TeamSide() => team,
      SignedIn() => !team,
      _ => true,
    };
    if (!await other.hasSession) {
      _stopPush();
      state = const SignedOut(expired: true);
    } else if (here) {
      await load();
    } else if (state case TeamSide(:final me)) {
      state = TeamSide(me);
    }
  }

  Future<bool> get _hasTeam => ref.read(teamTokenManagerProvider).hasSession;

  /// 301 The side to open: the team's when it's the only one, or the one
  /// they were on.
  Future<bool> _onTeamSide() async {
    if (!await _hasTeam) return false;
    if (!await ref.read(tokenManagerProvider).hasSession) return true;
    return ref.read(settingsProvider).teamSide;
  }

  Future<void> _loadTeam() async {
    try {
      final me = await ref.read(staffApiProvider).me();
      _follow(me.language);
      state = TeamSide(
        me,
        canSwitch: await ref.read(tokenManagerProvider).hasSession,
      );
      unawaited(_registerPush());
    } on ApiException catch (e) {
      if (e.isUnauthorized) {
        await ref.read(teamTokenManagerProvider).clear();
        await _sideEnded(team: true);
      } else if (state is! TeamSide) {
        state = Unreachable(e);
      }
    }
  }

  /// 301 Changes between the team's side and their own app.
  Future<void> switchSide({required bool team}) async {
    if (team == (state is TeamSide)) return;
    if (team
        ? !await _hasTeam
        : !await ref.read(tokenManagerProvider).hasSession) {
      return;
    }
    await ref.read(settingsProvider).setTeamSide(team);
    // Locked: it opens on that side once it's them.
    if (state is Locked) return;
    await load();
  }

  Future<void> _restore() async {
    if (!await ref.read(tokenManagerProvider).hasSession && !await _hasTeam) {
      state = const SignedOut();
      return;
    }
    if (await _lockOn()) {
      state = const Locked();
      return;
    }
    await load();
  }

  /// 132 On once the person turned it on: a phone whose screen lock was
  /// removed since stays locked (the lock screen says to sign out and use
  /// the password), never opens without it.
  Future<bool> _lockOn() async =>
      ref.read(settingsProvider).biometricLock == true;

  /// 132 The system's prompt is up: the app leaving the screen for it isn't
  /// the person leaving the app. It counts until the app is back in front.
  bool _authenticating = false;
  bool _settling = false;

  /// Whether the app is in the middle of an unlock (or not back from it yet).
  bool get authenticating => _authenticating || _settling;

  /// The app is in front again after an unlock.
  void settled() => _settling = false;

  /// 132 Asks the phone, without changing the session (turning the lock on
  /// or off in Settings asks first).
  Future<UnlockResult> confirmWithPhone(
    String reason, {
    bool pinOnly = false,
  }) async {
    _authenticating = true;
    try {
      return await ref
          .read(biometricsProvider)
          .unlock(reason, pinOnly: pinOnly);
    } finally {
      _authenticating = false;
      // The prompt took the screen: the app comes back in front next.
      final now = WidgetsBinding.instance.lifecycleState;
      _settling = now != null && now != AppLifecycleState.resumed;
    }
  }

  /// 132 Turns the app lock on or off, after the phone said it's them.
  Future<UnlockResult> setLock(bool on, String reason) async {
    final result = await confirmWithPhone(reason);
    if (result == UnlockResult.success) {
      await ref.read(settingsProvider).setBiometricLock(on);
      await ref.read(privacyProvider).setSecure(on);
    }
    return result;
  }

  /// Loads the account (after sign-in, unlock, or to refresh it).
  Future<void> load() async {
    if (await _onTeamSide()) return _loadTeam();
    try {
      final me = await ref.read(apiProvider).me();
      _apply(me);
      // 132 The lock screen names the business before the account loads.
      unawaited(ref.read(settingsProvider).setBusinessName(me.business?.name));
      state = SignedIn(me);
      unawaited(_registerPush());
      unawaited(_configureWidget());
      unawaited(_sendLiveTokens());
    } on ApiException catch (e) {
      if (e.isUnauthorized) {
        await ref.read(tokenManagerProvider).clear();
        await _sideEnded(team: false);
      } else if (state is! SignedIn) {
        state = Unreachable(e);
      }
    }
  }

  /// Reloads the account quietly (pull to refresh, after a 403 that says
  /// the account isn't active).
  Future<void> refreshMe() async {
    if (state is! SignedIn && state is! TeamSide) return;
    await load();
  }

  /// The dashboard language the person chose follows them here, unless they
  /// picked one the dashboard hasn't on this phone (304 French, 307 more).
  void _follow(String? language) {
    final chosen = ref.read(languageProvider);
    if (language == null || language == chosen || phoneOnly(chosen)) return;
    ref.read(languageProvider.notifier).set(language);
  }

  void _apply(Me me) {
    _follow(me.user.language);
    final selected = ref.read(selectedAppProvider);
    if (selected != null && !me.apps.any((a) => a.id == selected)) {
      ref.read(selectedAppProvider.notifier).select(null);
    }
  }

  /// 70 [otp]: the authenticator app's code, for an account with two-step
  /// sign-in (asked after a `two_factor_required` answer).
  ///
  /// 132 [lockReason]: after the first sign-in on a phone that can use the
  /// lock, the phone asks once (the lock is turned on only when it's them).
  Future<void> signIn(
    String email,
    String password, {
    String? otp,
    String? lockReason,
  }) async {
    final device = await ref.read(deviceInfoProvider)();
    final result = await ref
        .read(apiProvider)
        .signIn(email: email, password: password, device: device, otp: otp);
    if (result.owner case final owner?) {
      await ref.read(tokenManagerProvider).save(owner);
      // 305 A new sign-in is a new phone to the server: it needs the
      // ringtones again, also when the one before ended without signing out.
      await ref.read(settingsProvider).setRingSettingsSent(false);
    }
    if (result.team case final team?) {
      await ref.read(teamTokenManagerProvider).save(team);
    }
    final settings = ref.read(settingsProvider);
    // The lock turns on after the first sign-in on a phone that can use it,
    // once the phone said it's them; Settings turns it off (asking again).
    if (settings.biometricLock == null &&
        lockReason != null &&
        await ref.read(biometricsProvider).available()) {
      final result = await setLock(true, lockReason);
      if (result != UnlockResult.success) {
        await settings.setBiometricLock(false);
      }
    }
    await load();
  }

  /// 132 Unlocks with a face or a fingerprint (the phone's PIN as the
  /// fallback, or [pinOnly]); the account loads only once it succeeded.
  Future<UnlockResult> unlock(String reason, {bool pinOnly = false}) async {
    if (state is! Locked) return UnlockResult.success;
    final result = await confirmWithPhone(reason, pinOnly: pinOnly);
    if (result == UnlockResult.success) await load();
    return result;
  }

  /// Locks again when the app comes back after a while in the background.
  Future<void> lockIfOn() async {
    if ((state is SignedIn || state is TeamSide) && await _lockOn()) {
      state = const Locked();
    }
  }

  Future<void> signOut() async {
    _stopPush();
    await _signOutTeam();
    if (await ref.read(tokenManagerProvider).hasSession) {
      try {
        await ref.read(apiProvider).signOut();
      } on Object {
        // Offline: the device stays listed until signed out from another one.
      }
    }
    await _forget();
  }

  Future<void> signOutEverywhere() async {
    // 207 Offline, it fails here and the phone stays signed in with its pushes.
    await ref.read(apiProvider).signOutAll();
    _stopPush();
    await _signOutTeam();
    await _forget();
  }

  Future<void> _signOutTeam() async {
    if (!await _hasTeam) return;
    try {
      await ref.read(staffApiProvider).signOut();
    } on Object {
      // Offline: the device stays listed until signed out from another one.
    }
  }

  /// 214 The home-screen widget reads with a token of its own (read-only,
  /// for its figures only, tied to this phone's sign-in): minted after
  /// signing in, and again with the language. 315 The watch's comes along.
  Future<void> _configureWidget() async {
    final widget = ref.read(homeWidgetProvider);
    try {
      final api = ref.read(apiProvider);
      final (token, watch) = await (api.widgetToken(), api.watchToken()).wait;
      if (token == null) return;
      await widget.configure(
        api: ref.read(configProvider).apiBaseUrl,
        token: token,
        watch: watch,
        lang: serverLanguage(ref.read(languageCodeProvider)),
      );
    } on Object {
      // Offline or an older server: the widget keeps what it has.
    }
  }

  StreamSubscription<void>? _liveChanges;

  /// 214 The iPhone's Live Activity tokens, for the server to start and end
  /// a new order's Live Activity; again whenever they change.
  Future<void> _sendLiveTokens() async {
    final live = ref.read(liveActivitiesProvider);
    _liveChanges ??= live.changed.listen((_) => unawaited(_sendLiveTokens()));
    final tokens = await live.tokens();
    if (tokens == null || state is! SignedIn) return;
    try {
      await ref.read(apiProvider).setLiveActivity(tokens);
    } on Object {
      // Tried again on the next start or change.
    }
  }

  Future<void> _forget() async {
    final changes = _liveChanges;
    _liveChanges = null;
    if (changes != null) unawaited(changes.cancel());
    // 214 Nothing of the shop stays on the home screen.
    unawaited(
      ref
          .read(homeWidgetProvider)
          .configure(
            api: ref.read(configProvider).apiBaseUrl,
            token: null,
            watch: null,
            lang: serverLanguage(ref.read(languageCodeProvider)),
          ),
    );
    // 315 Nor the website's session in the app's own browser.
    unawaited(ref.read(forgetSitePagesProvider)());
    await ref.read(tokenManagerProvider).clear();
    await ref.read(teamTokenManagerProvider).clear();
    await ref.read(settingsProvider).clearAccount();
    ref.read(selectedAppProvider.notifier).select(null);
    state = const SignedOut();
  }

  /// 60 This phone works on another business the person is on.
  Future<void> setBusiness(String businessId) async {
    final me = await ref.read(apiProvider).setBusiness(businessId);
    ref.read(selectedAppProvider.notifier).select(null);
    _apply(me);
    state = SignedIn(me);
  }

  Future<void> setLanguage(String? code) async {
    ref.read(languageProvider.notifier).set(code);
    // The dashboard keeps its own language when this one is only the app's.
    if (phoneOnly(code)) {
      if (state is SignedIn) unawaited(_configureWidget());
      return;
    }
    if (state case TeamSide(:final canSwitch)) {
      try {
        state = TeamSide(
          await ref.read(staffApiProvider).setLanguage(code),
          canSwitch: canSwitch,
        );
      } on ApiException {
        // Kept on this phone until next time.
      }
    }
    if (state case SignedIn()) {
      try {
        final me = await ref.read(apiProvider).setLanguage(code);
        state = SignedIn(me);
        // 214 The widget's words and amounts in the new language.
        unawaited(_configureWidget());
      } on ApiException {
        // Kept on this phone; the dashboard keeps its own until next time.
      }
    }
  }

  Future<void> _registerPush() async {
    final push = ref.read(pushServiceProvider);
    if (!push.available) return;
    final token = await push.token();
    if (token != null) {
      await _sendPushToken(token);
      // 207 And the phone's ringtones, so its pushes ring with them.
      await ref.read(ringSettingsProvider.notifier).sendToServer();
    }
    await _tokenRefreshes?.cancel();
    _tokenRefreshes = push.tokenRefreshes.listen(_sendPushToken);
  }

  /// 301 Each side this phone is signed in on gets it: its own news come
  /// whichever one is open.
  Future<void> _sendPushToken(String token) async {
    try {
      if (await ref.read(tokenManagerProvider).hasSession) {
        await ref.read(apiProvider).setPushToken(token);
      }
    } on ApiException {
      // Tried again on the next start.
    }
    try {
      if (await _hasTeam) await ref.read(staffApiProvider).setPushToken(token);
    } on ApiException {
      // Tried again on the next start.
    }
  }

  void _stopPush() {
    _tokenRefreshes?.cancel();
    _tokenRefreshes = null;
  }
}

final sessionProvider = NotifierProvider<SessionController, SessionState>(
  SessionController.new,
);

final meProvider = Provider<Me?>((ref) {
  final state = ref.watch(sessionProvider);
  return state is SignedIn ? state.me : null;
});

/// 301 On their own app: whether the team's side is there to change to.
final hasTeamSideProvider = FutureProvider<bool>((ref) async {
  if (ref.watch(sessionProvider) is! SignedIn) return false;
  return ref.read(teamTokenManagerProvider).hasSession;
});

/// 301 Who is signed in on the team's side.
final staffMeProvider = Provider<StaffMe?>((ref) {
  final state = ref.watch(sessionProvider);
  return state is TeamSide ? state.me : null;
});

/// The app the owner is looking at (the app switcher).
class SelectedAppController extends Notifier<String?> {
  @override
  String? build() => ref.watch(settingsProvider).selectedApp;

  void select(String? id) {
    state = id;
    ref.read(settingsProvider).setSelectedApp(id);
  }
}

final selectedAppProvider = NotifierProvider<SelectedAppController, String?>(
  SelectedAppController.new,
);

/// The current app: the chosen one, or the only one.
final currentAppProvider = Provider<AppSummary?>((ref) {
  final me = ref.watch(meProvider);
  if (me == null || me.apps.isEmpty) return null;
  final id = ref.watch(selectedAppProvider);
  for (final app in me.apps) {
    if (app.id == id) return app;
  }
  return me.apps.length == 1 ? me.apps.first : null;
});

/// The current app's ID, for the data providers (they're never built
/// without one: the router keeps the owner on the switcher until then).
final appIdProvider = Provider<String>(
  (ref) => ref.watch(currentAppProvider)?.id ?? '',
);
