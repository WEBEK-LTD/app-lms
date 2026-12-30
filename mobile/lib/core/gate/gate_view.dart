import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../api/api_exception.dart';
import '../api/models/models.dart';
import '../app_environment.dart';
import '../auth/auth_controller.dart';
import '../preview/preview.dart';
import '../providers.dart';
import '../../modules/courier_hub/data/courier_hub.dart'
    show courierHubLinkProvider;
import '../../modules/shared/shared_routes.dart' show rootNavigatorKey;
import '../services/external_links.dart';
import '../services/version_check.dart';
import '../launch/launch_screen.dart';
import '../launch/launch_store.dart';
import '../storage/local_settings.dart';
import '../theme/app_icons.dart';
import '../theme/palette.dart';
import '../widgets/buttons.dart';
import '../widgets/common.dart';
import 'app_gate.dart';
import 'owner_contact.dart';
import '../l10n/l10n.dart';
import '../l10n/vertical_wording.dart';

/// Shows the app only when `/config` says it may run; otherwise a
/// full-screen state (start-up, maintenance, update required, a paused app,
/// or a connection problem).
class GateView extends ConsumerWidget {
  const GateView({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final gate = ref.watch(appGateProvider);
    final auth = ref.watch(authControllerProvider);
    final retry = ref.read(appGateProvider.notifier).load;
    final env = ref.watch(appEnvironmentProvider);
    final name = env.build.appName;

    final l10n = context.l10n;
    final Widget screen = switch (gate) {
      GateReady() when auth is AuthChecking => const SplashView(),
      GateReady(:final recommended) when recommended != null =>
        UpdateRecommended(
          policy: recommended,
          onUpdate: () => openExternal(recommended.storeUrl ?? storeUrl(env)),
          child: child,
        ),
      GateReady() => child,
      GateLoading() => const SplashView(),
      GateMaintenance(:final message) => _StateScreen(
        icon: AppIcons.maintenance,
        title: l10n.maintenanceTitle,
        message: (message == null || message.trim().isEmpty)
            ? l10n.maintenanceMessage(name)
            : message,
        actionLabel: l10n.tryAgain,
        onAction: retry,
      ),
      GateUpdateRequired(storeUrl: final link) => _StateScreen(
        icon: AppIcons.update,
        title: l10n.updateRequiredTitle,
        message: context.words.updateRequiredMessage(name),
        actionLabel: l10n.updateNow,
        onAction: () => openExternal(link ?? storeUrl(env)),
      ),
      GatePaused(:final contact, :final trial) => _PausedScreen(
        contact: resolveOwnerContact(ref, contact),
        trial: _saysTrial(env, ref) ? trial : null,
        onRetry: retry,
      ),
      GateFailed(:final error) => _StateScreen(
        icon: AppIcons.offline,
        title: l10n.connectionTitle,
        message: _previewBlocked(env, error)
            ? l10n.previewApiBlocked(env.preview!.platformUrl)
            : friendlyError(error),
        actionLabel: l10n.tryAgain,
        onAction: retry,
      ),
    };
    return screen;
  }
}

/// 17 In the app preview, a site or API that answers the installed app but
/// not the browser most likely doesn't allow requests from the platform's
/// address (browsers then report no connection at all).
bool _previewBlocked(AppEnvironment env, Object error) {
  final preview = env.preview;
  if (preview == null || preview.contentSource == PreviewContentSource.hosted) {
    return false;
  }
  final e = unwrapError(error);
  return e is ApiException && e.code == ApiException.networkError;
}

/// 320 Whether this install may say that the app's free trial is over: an
/// Android app put on the phone from its file, all a trial gives. People who
/// have an app from a store, or a company in Yallapp Courier, never read of
/// plans or payment, and an iPhone app has no such links (Apple's rules).
bool _saysTrial(AppEnvironment env, WidgetRef ref) =>
    env.isAndroid &&
    (env.installStore == null || env.installStore == 'other') &&
    ref.watch(courierHubLinkProvider) == null;

class _StateScreen extends StatelessWidget {
  const _StateScreen({
    required this.icon,
    required this.title,
    required this.message,
    required this.actionLabel,
    required this.onAction,
  });

  final IconData icon;
  final String title;
  final String message;
  final String actionLabel;
  final VoidCallback onAction;

  @override
  Widget build(BuildContext context) => Scaffold(
    body: SafeArea(
      child: MessageView(
        icon: icon,
        title: title,
        message: message,
        actionLabel: actionLabel,
        onAction: onAction,
      ),
    ),
  );
}

/// Step 13.5: the app is paused. Its owner can bring it back: "Contact {App}"
/// (WhatsApp first, else email) and "Try again". 68 Someone signed in can
/// still delete their account here: the API answers `DELETE /me` (and the
/// session's renewal) while the app is paused. The screen sits above the
/// app's navigator, so it asks and answers in place rather than in a dialog.
/// 320 With [trial], it says that the free trial is over, and its main button
/// opens the page the owner chooses a plan on, in the phone's browser.
class _PausedScreen extends ConsumerStatefulWidget {
  const _PausedScreen({
    required this.contact,
    required this.onRetry,
    this.trial,
  });

  final OwnerContact contact;
  final TrialEnded? trial;
  final VoidCallback onRetry;

  @override
  ConsumerState<_PausedScreen> createState() => _PausedScreenState();
}

class _PausedScreenState extends ConsumerState<_PausedScreen> {
  bool _confirming = false;
  bool _busy = false;
  String? _result;

  Future<void> _delete() async {
    setState(() => _busy = true);
    String result;
    try {
      await ref.read(authControllerProvider.notifier).deleteAccount();
      result = mounted ? context.l10n.accountDeleted : '';
    } on ApiException catch (e) {
      result = e.message;
    }
    if (!mounted) return;
    setState(() {
      _busy = false;
      _confirming = false;
      _result = result;
    });
  }

  void _choosePlan(TrialEnded trial) {
    ref.read(appGateProvider.notifier).planOpened = true;
    unawaited(ref.read(openExternalProvider)(trial.planUrl));
  }

  Widget? _footer(BuildContext context) {
    final l10n = context.l10n;
    final p = context.palette;
    final signedIn = ref.watch(authControllerProvider).isSignedIn;
    final note = _result == null
        ? null
        : Text(
            _result!,
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 14, color: p.textSecondary),
          );
    if (!signedIn) return note;
    if (!_confirming) {
      return Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          ?note,
          TextButton(
            onPressed: () => setState(() {
              _confirming = true;
              _result = null;
            }),
            style: TextButton.styleFrom(foregroundColor: p.danger),
            child: Text(l10n.deleteAccount),
          ),
        ],
      );
    }
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Semantics(
          header: true,
          child: Text(
            l10n.deleteAccountTitle,
            textAlign: TextAlign.center,
            style: TextStyle(fontWeight: FontWeight.w700, color: p.text),
          ),
        ),
        const SizedBox(height: 6),
        Text(
          context.words.deleteAccountMessage,
          textAlign: TextAlign.center,
          style: TextStyle(fontSize: 14, color: p.textSecondary),
        ),
        const SizedBox(height: 8),
        Wrap(
          alignment: WrapAlignment.center,
          spacing: 8,
          children: [
            TextButton(
              onPressed: _busy
                  ? null
                  : () => setState(() => _confirming = false),
              child: Text(l10n.cancel),
            ),
            TextButton(
              onPressed: _busy ? null : _delete,
              style: TextButton.styleFrom(foregroundColor: p.danger),
              child: Text(l10n.deleteAccount),
            ),
          ],
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final name = widget.contact.name;
    final trial = widget.trial;
    return Scaffold(
      body: SafeArea(
        child: OwnerMessageView(
          icon: trial == null ? AppIcons.paused : AppIcons.schedule,
          title: trial == null
              ? l10n.appPausedTitle(name)
              : l10n.trialEndedTitle,
          message: trial == null
              ? l10n.appPausedMessage(name)
              : l10n.trialEndedMessage(name),
          contact: widget.contact,
          primary: trial == null
              ? null
              : PrimaryButton(
                  label: l10n.trialEndedChoose,
                  icon: AppIcons.openInNew,
                  onPressed: () => _choosePlan(trial),
                ),
          secondaryLabel: l10n.tryAgain,
          onSecondary: widget.onRetry,
          footer: _footer(context),
        ),
      ),
    );
  }
}

/// The start-up screen. 124.15 The launch screen its owner chose in Yallapp
/// Studio, as the last `/config` brought it (kept on the phone); until there
/// is one, the Signature look with the build's name, logo and colours on its
/// splash colour.
class SplashView extends ConsumerWidget {
  const SplashView({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final build = ref.watch(appEnvironmentProvider).build;
    KeptLaunch? kept;
    try {
      kept = LaunchStore.read(ref.read(sharedPreferencesProvider));
    } on Object {
      kept = null;
    }
    final splash = Color(build.splashColor);
    final look =
        kept?.look ??
        LaunchLook(
          background: LaunchBackground(
            type: LaunchBackgroundType.color,
            color:
                '#${(splash.toARGB32() & 0xFFFFFF).toRadixString(16).padLeft(6, '0')}',
          ),
        );
    return LaunchScreen(
      look: look,
      appName: build.appName,
      shortName: build.shortName,
      main: kept?.main ?? Color(build.primaryColor),
      second: kept?.second,
      logoUrl: kept?.logoUrl ?? build.logoUrl,
      iconUrl: build.iconUrl,
    );
  }
}

/// 89.1 Asks once per recommended version to update; "Not now" goes on and
/// isn't asked again until the owner recommends a newer one.
class UpdateRecommended extends ConsumerStatefulWidget {
  const UpdateRecommended({
    super.key,
    required this.policy,
    required this.onUpdate,
    required this.child,
  });

  final VersionPolicy policy;
  final VoidCallback onUpdate;
  final Widget child;

  @override
  ConsumerState<UpdateRecommended> createState() => _UpdateRecommendedState();
}

class _UpdateRecommendedState extends ConsumerState<UpdateRecommended> {
  bool _asked = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_asked) return;
    _asked = true;
    final prefs = ref.read(sharedPreferencesProvider);
    final version = widget.policy.recommendedVersion ?? '';
    if (prefs.getString(updateDismissedKey) == version) return;
    WidgetsBinding.instance.addPostFrameCallback((_) => _ask(version));
  }

  Future<void> _ask(String version) async {
    // The gate sits above the app's navigator: the dialog opens on it.
    final navigator = rootNavigatorKey.currentContext;
    if (!mounted || navigator == null) return;
    final name = ref.read(appEnvironmentProvider).build.appName;
    final l10n = navigator.l10n;
    final update = await showDialog<bool>(
      context: navigator,
      builder: (context) => AlertDialog(
        title: Text(l10n.updateRecommendedTitle),
        content: Text(l10n.updateRecommendedMessage(name)),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(false),
            child: Text(l10n.notNow),
          ),
          FilledButton(
            onPressed: () => Navigator.of(context).pop(true),
            child: Text(l10n.updateNow),
          ),
        ],
      ),
    );
    if (update == true) {
      widget.onUpdate();
    } else {
      await ref
          .read(sharedPreferencesProvider)
          .setString(updateDismissedKey, version);
    }
  }

  @override
  Widget build(BuildContext context) => widget.child;
}
