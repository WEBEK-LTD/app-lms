import 'dart:async';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:webview_flutter_android/webview_flutter_android.dart';

import '../../core/api/web_page_models.dart';
import '../../core/widgets/l10n.dart';

/// 315 What a page of the website tells its screen.
class SitePageEvents {
  const SitePageEvents({
    required this.onProgress,
    required this.onEnded,
    required this.onOutside,
    required this.onFailed,
  });

  /// 0 to 1.
  final ValueChanged<double> onProgress;

  /// The page's session ended: the screen opens it again.
  final VoidCallback onEnded;

  /// A link that leaves the website's own pages.
  final ValueChanged<String> onOutside;
  final VoidCallback onFailed;
}

/// Goes back inside the page; false when there is nothing to go back to.
typedef SitePageBack = Future<bool> Function();

typedef SitePageBuilder = Widget Function(
  WebPageTicket ticket,
  SitePageEvents events,
  ValueChanged<SitePageBack> onReady,
);

/// Draws a page of the website; the tests replace it.
final sitePageProvider = Provider<SitePageBuilder>(
  (ref) =>
      (ticket, events, onReady) => _SitePage(
        key: ObjectKey(ticket),
        ticket: ticket,
        events: events,
        onReady: onReady,
      ),
);

/// Forgets the website's session kept by the app's browser (signing out).
final forgetSitePagesProvider = Provider<Future<void> Function()>(
  (ref) => () async {
    try {
      await WebViewCookieManager().clearCookies();
    } on Object {
      // The session ended on the server with the phone's own.
    }
  },
);

/// Where a link of a page goes: it stays, the session ended, or another app
/// opens it.
enum SiteLink { stays, ended, outside }

SiteLink siteLinkOf(Uri origin, Uri to) {
  if (to.scheme == 'about' || to.scheme == 'blob' || to.scheme == 'data') {
    return SiteLink.stays;
  }
  if (to.scheme != origin.scheme ||
      to.host != origin.host ||
      to.port != origin.port) {
    return SiteLink.outside;
  }
  final path = to.path.replaceFirst(RegExp(r'^/(?:ar|tr)(?=/)'), '');
  if (path.startsWith('/sign-in') || path.startsWith('/api/session/ended')) {
    return SiteLink.ended;
  }
  return RegExp(r'^/(?:dashboard|studio|admin|api|pending)(?:/|$)')
          .hasMatch(path)
      ? SiteLink.stays
      : SiteLink.outside;
}

class _SitePage extends StatefulWidget {
  const _SitePage({
    super.key,
    required this.ticket,
    required this.events,
    required this.onReady,
  });

  final WebPageTicket ticket;
  final SitePageEvents events;
  final ValueChanged<SitePageBack> onReady;

  @override
  State<_SitePage> createState() => _SitePageState();
}

class _SitePageState extends State<_SitePage> {
  late final WebViewController _web;
  late final _origin = Uri.parse(widget.ticket.url);

  @override
  void initState() {
    super.initState();
    _web = WebViewController();
    unawaited(_start());
    widget.onReady(() async {
      if (!await _web.canGoBack()) return false;
      await _web.goBack();
      return true;
    });
  }

  Future<void> _start() async {
    await _web.setJavaScriptMode(JavaScriptMode.unrestricted);
    await _web.setNavigationDelegate(
      NavigationDelegate(
        onProgress: (p) => widget.events.onProgress(p / 100),
        onNavigationRequest: (request) {
          // A frame inside a page (a map, a video) isn't a link.
          if (!request.isMainFrame) return NavigationDecision.navigate;
          switch (siteLinkOf(_origin, Uri.parse(request.url))) {
            case SiteLink.stays:
              return NavigationDecision.navigate;
            case SiteLink.ended:
              widget.events.onEnded();
            case SiteLink.outside:
              widget.events.onOutside(request.url);
          }
          return NavigationDecision.prevent;
        },
        onWebResourceError: (error) {
          if (error.isForMainFrame ?? false) widget.events.onFailed();
        },
      ),
    );
    await _web.setOnJavaScriptAlertDialog((r) => _ask(r.message, alert: true));
    await _web.setOnJavaScriptConfirmDialog((r) => _ask(r.message));
    final platform = _web.platform;
    if (platform is AndroidWebViewController) {
      await platform.setOnShowFileSelector(_choose);
    }
    if (!mounted) return;
    await _web.loadRequest(
      _origin,
      headers: {WebPageTicket.header: widget.ticket.ticket},
    );
  }

  Future<bool> _ask(String message, {bool alert = false}) async {
    if (!mounted) return false;
    final ok = await showDialog<bool>(
      context: context,
      builder: (dialog) => AlertDialog(
        content: Text(message),
        actions: [
          if (!alert)
            TextButton(
              onPressed: () => Navigator.of(dialog).pop(false),
              child: Text(dialog.l10n.cancel),
            ),
          FilledButton(
            onPressed: () => Navigator.of(dialog).pop(true),
            child: Text(dialog.l10n.okAction),
          ),
        ],
      ),
    );
    return ok ?? false;
  }

  /// Android asks the app for the files of a page's form.
  Future<List<String>> _choose(FileSelectorParams params) async {
    final picker = ImagePicker();
    final files = params.mode == FileSelectorMode.openMultiple
        ? await picker.pickMultipleMedia()
        : [?await picker.pickMedia()];
    return [for (final f in files) File(f.path).uri.toString()];
  }

  @override
  Widget build(BuildContext context) => WebViewWidget(controller: _web);
}
