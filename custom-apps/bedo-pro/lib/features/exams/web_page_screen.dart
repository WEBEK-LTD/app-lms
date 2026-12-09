import 'package:flutter/foundation.dart';
import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_symbols_icons/symbols.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:webview_flutter/webview_flutter.dart';

import '../../core/l10n/strings.dart';
import '../../core/motion.dart';
import '../../core/state.dart';
import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/kit.dart';
import '../welcome/sign_in_screen.dart';
import 'exams_screen.dart';

/// One of the exam pages inside the app: the app's own bar over it (its
/// name, the site's name, reload, close) and a red line while it loads.
/// The academy's own pages open signed in, with the site's header and
/// footer hidden. Links to the academy's sites stay inside; any other
/// address opens in the phone's browser (no open web browsing in the app).
class WebPageScreen extends ConsumerStatefulWidget {
  const WebPageScreen({super.key, required this.which});
  final ExamPage which;

  /// The sites the app's own pages may move between.
  static bool staysInside(Uri uri) {
    if (uri.scheme == 'about' || uri.scheme == 'data' || uri.scheme == 'blob') return true;
    if (uri.scheme != 'https') return false;
    final host = uri.host.toLowerCase();
    bool on(String site) => host == site || host.endsWith('.$site');
    return on(Uri.parse(ExamPage.site).host.replaceFirst('www.', '')) || on(Uri.parse(ExamPage.verification.path).host);
  }

  static bool get canShowPages =>
      !kIsWeb && (defaultTargetPlatform == TargetPlatform.android || defaultTargetPlatform == TargetPlatform.iOS) && WebViewPlatform.instance != null;

  @override
  ConsumerState<WebPageScreen> createState() => _WebPageScreenState();
}

class _WebPageScreenState extends ConsumerState<WebPageScreen> {
  WebViewController? _web;
  double _progress = 0;
  bool _failed = false;

  static const _hideChrome =
      "(function(){var s=document.createElement('style');"
      "s.textContent='header,footer,#masthead,#colophon,.site-header,.site-footer,.elementor-location-header,.elementor-location-footer{display:none!important}';"
      "document.head.appendChild(s);})();";

  @override
  void initState() {
    super.initState();
    if (WebPageScreen.canShowPages) _open();
  }

  Future<void> _open() async {
    final page = widget.which;
    final address = Uri.parse(page.url(arabic: ref.read(settingsProvider).locale.languageCode == 'ar'));
    final uri = page.ownSite ? await ref.read(repositoryProvider).signedInPage(address) : address;
    final c = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setNavigationDelegate(
        NavigationDelegate(
          onNavigationRequest: (request) {
            // Embedded frames (a lecture's video player) load as the page asks.
            if (!request.isMainFrame) return NavigationDecision.navigate;
            final uri = Uri.tryParse(request.url);
            if (uri == null || WebPageScreen.staysInside(uri)) return NavigationDecision.navigate;
            if (uri.scheme == 'https' || uri.scheme == 'http' || uri.scheme == 'mailto' || uri.scheme == 'tel') {
              launchUrl(uri, mode: LaunchMode.externalApplication);
            }
            return NavigationDecision.prevent;
          },
          onProgress: (p) => mounted ? setState(() => _progress = p / 100) : null,
          onPageFinished: (_) {
            if (page.ownSite) _web?.runJavaScript(_hideChrome);
          },
          onWebResourceError: (e) {
            if (e.isForMainFrame ?? true) setState(() => _failed = true);
          },
        ),
      )
      ..loadRequest(uri);
    if (mounted) setState(() => _web = c);
  }

  void _reload() {
    Haptics.tap();
    setState(() => _failed = false);
    _web?.reload();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    final top = MediaQuery.paddingOf(context).top;
    final host = Uri.parse(widget.which.url(arabic: context.type.arabic)).host.replaceFirst('www.', '');
    final loading = _progress > 0 && _progress < 1;
    return Scaffold(
      body: Column(
        children: [
          Container(
            padding: EdgeInsets.fromLTRB(Space.l, top + Space.s, Space.l, Space.m),
            decoration: BoxDecoration(
              color: p.surface,
              border: Border(bottom: BorderSide(color: p.line)),
            ),
            child: Row(
              children: [
                RoundIcon(icon: Symbols.close_rounded, semantics: s.close, onTap: () => context.pop()),
                const SizedBox(width: Space.m),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        widget.which.title(s),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: t.heading.copyWith(color: p.ink),
                      ),
                      const SizedBox(height: 2),
                      Row(
                        children: [
                          Glyph(Symbols.lock_rounded, size: 13, color: p.skyText, fill: true),
                          const SizedBox(width: 4),
                          Flexible(
                            child: Text(
                              host,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: t.small.copyWith(color: p.muted, fontSize: 12),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                RoundIcon(icon: Symbols.refresh_rounded, semantics: s.reload, onTap: _reload),
              ],
            ),
          ),
          AnimatedOpacity(
            opacity: loading ? 1 : 0,
            duration: Motion.quick,
            child: ProgressLine(value: _progress, height: 2, track: Colors.transparent),
          ),
          Expanded(
            child: _failed
                ? Center(
                    child: StateView(icon: Symbols.wifi_off_rounded, title: s.pageNotLoaded, line: s.offline, action: s.tryAgain, onAction: _reload),
                  )
                : (_web != null ? WebViewWidget(controller: _web!) : (WebPageScreen.canShowPages ? const _Loading() : _OffPhone(page: widget.which))),
          ),
        ],
      ),
    );
  }
}

class _Loading extends StatelessWidget {
  const _Loading();

  @override
  Widget build(BuildContext context) => const Padding(
    padding: EdgeInsets.all(Space.gutter),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Skeleton(width: 180, height: 26),
        SizedBox(height: 16),
        Skeleton(height: 14),
        SizedBox(height: 10),
        Skeleton(width: 260, height: 14),
        SizedBox(height: 28),
        Skeleton(height: 180, radius: Corner.card),
      ],
    ),
  );
}

/// Where the page can't open in a web view (the web build that makes the
/// screenshots): what the student would see open here on a phone.
class _OffPhone extends StatelessWidget {
  const _OffPhone({required this.page});
  final ExamPage page;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    return ListView(
      padding: const EdgeInsets.all(Space.gutter),
      children: [
        Container(
          padding: const EdgeInsets.all(Space.xl + 2),
          decoration: BoxDecoration(color: p.navyBlock, borderRadius: BorderRadius.circular(Corner.panel)),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Crest(size: 48),
              const SizedBox(height: Space.xl),
              Text(page.title(s), style: t.headline.copyWith(color: Colors.white)),
              const SizedBox(height: Space.s),
              Text(page.line(s), style: t.body.copyWith(color: Brand.mist)),
            ],
          ),
        ),
        const SizedBox(height: Space.xl),
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Glyph(Symbols.smartphone_rounded, size: 20, color: p.skyText),
            const SizedBox(width: Space.m),
            Expanded(
              child: Text(s.webOnPhone, style: t.small.copyWith(color: p.muted, fontSize: 14)),
            ),
          ],
        ),
        if (page.ownSite) ...[
          const SizedBox(height: Space.m),
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Glyph(Symbols.lock_rounded, size: 20, color: p.skyText, fill: true),
              const SizedBox(width: Space.m),
              Expanded(
                child: Text(s.webSignedIn, style: t.small.copyWith(color: p.muted, fontSize: 14)),
              ),
            ],
          ),
        ],
      ],
    );
  }
}
