import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/web_page_models.dart';
import '../../core/providers.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import 'site_page_view.dart';

/// 315 A page of the dashboard, or of the admin for Yallapp's team, inside
/// the app: signed in with this phone's own session, for what no screen here
/// has. Back goes back in the page first.
class SitePageScreen extends ConsumerStatefulWidget {
  const SitePageScreen({
    super.key,
    required this.path,
    this.title,
    this.team = false,
  });

  final String path;
  final String? title;
  final bool team;

  @override
  ConsumerState<SitePageScreen> createState() => _SitePageScreenState();
}

class _SitePageScreenState extends ConsumerState<SitePageScreen> {
  WebPageTicket? _ticket;
  Object? _error;
  double _progress = 0;
  SitePageBack? _back;

  /// Opened again by itself, once: a session that ends at once is an error.
  bool _again = false;

  @override
  void initState() {
    super.initState();
    unawaited(_open());
  }

  Future<void> _open() async {
    setState(() {
      _error = null;
      _ticket = null;
      _back = null;
      _progress = 0;
    });
    try {
      final ticket = widget.team
          ? await ref.read(staffApiProvider).openAdminPage(widget.path)
          : await ref
                .read(apiProvider)
                .openWebPage(ref.read(appIdProvider), widget.path);
      if (mounted) setState(() => _ticket = ticket);
    } on Object catch (e) {
      if (mounted) setState(() => _error = e);
    }
  }

  void _fail() {
    if (mounted) setState(() => _error = StateError('page'));
  }

  @override
  Widget build(BuildContext context) {
    final ticket = _ticket;
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (popped, _) async {
        if (popped) return;
        final went = _error == null && (await _back?.call() ?? false);
        if (!went && context.mounted) context.pop();
      },
      child: Scaffold(
        appBar: AppBar(
          title: Text(widget.title ?? ''),
          actions: [
            IconButton(
              tooltip: context.l10n.refresh,
              icon: const Icon(AppIcons.refresh),
              onPressed: _open,
            ),
            IconButton(
              key: const ValueKey('site-page-close'),
              tooltip: context.l10n.closePage,
              icon: const Icon(AppIcons.close),
              onPressed: () => context.pop(),
            ),
          ],
          bottom: PreferredSize(
            preferredSize: const Size.fromHeight(2),
            child: AnimatedOpacity(
              opacity: _progress < 1 && _error == null ? 1 : 0,
              duration: const Duration(milliseconds: 200),
              child: LinearProgressIndicator(
                minHeight: 2,
                value: _progress == 0 ? null : _progress,
              ),
            ),
          ),
        ),
        body: _error != null
            ? ErrorState(error: _error!, onRetry: _open)
            : ticket == null
            ? const LoadingState()
            : ref.watch(sitePageProvider)(
                ticket,
                SitePageEvents(
                  onProgress: (p) {
                    if (mounted) setState(() => _progress = p);
                  },
                  onEnded: () {
                    if (_again) return _fail();
                    _again = true;
                    unawaited(_open());
                  },
                  onOutside: (url) => unawaited(openLink(context, ref, url)),
                  onFailed: _fail,
                ),
                (back) => _back = back,
              ),
      ),
    );
  }
}
