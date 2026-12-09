import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_symbols_icons/symbols.dart';
import 'package:material_ui/material_ui.dart';

import '../app.dart';
import '../core/l10n/strings.dart';
import '../core/state.dart';
import 'surfaces.dart';

/// Demo builds only (`?overlay=`): opens one of the app's dialogs, sheets or
/// toasts over the screen once it has settled, for its screenshot.
class DemoOverlay extends ConsumerStatefulWidget {
  const DemoOverlay({super.key, required this.child});
  final Widget child;

  @override
  ConsumerState<DemoOverlay> createState() => _DemoOverlayState();
}

class _DemoOverlayState extends ConsumerState<DemoOverlay> {
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    final cfg = ref.read(configProvider);
    if (cfg.demo && cfg.overlay != null) _timer = Timer(const Duration(milliseconds: 1600), () => _open(cfg.overlay!));
  }

  void _open(String which) {
    final context = rootNavigatorKey.currentContext;
    if (context == null || !mounted) return;
    final s = S.of(context);
    switch (which) {
      case 'signout':
        askToConfirm(context, icon: Symbols.logout_rounded, title: s.signOutAsk, body: s.signOutAskLine, confirm: s.signOut);
      case 'delete':
        askToConfirm(context, icon: Symbols.delete_forever_rounded, title: s.deleteAsk, body: s.deleteLine, confirm: s.deleteForever, destructive: true);
      case 'permission':
        openSheet<void>(context, (c) => NotificationsAsk(onAllow: () => Navigator.of(c).pop()));
      case 'toast':
        final overlay = rootNavigatorKey.currentState?.overlay?.context;
        if (overlay != null) showToast(overlay, s.lessonDone);
    }
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => widget.child;
}
