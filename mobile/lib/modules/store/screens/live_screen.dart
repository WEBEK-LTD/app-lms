import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/app_environment.dart';
import '../../../core/format/dates.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/providers.dart';
import '../../../core/routing/paths.dart';
import '../../../core/services/external_links.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/web/web_view.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../../lms/lesson/embeds/embed_frame.dart' show embedWrapperHtml;
import '../data/lives.dart';
import '../widgets/live_widgets.dart';
import '../widgets/product_widgets.dart' show ProductPriceLabel;
import '../widgets/quick_add.dart';

/// 289.17 A shop's live: the video from YouTube or Facebook in a web view,
/// the product the owner shows now large under it with Add to cart, and the
/// live's products in a strip, each opening its page or going in the cart.
/// Before it starts: its cover, the time left and "Remind me" (once its
/// planned start passed, that it starts soon: it starts when the owner goes
/// live). After it ended: that it ended, its products still there. Cancelled:
/// that it was, and its products only. The screen reads the live again about
/// every 10 seconds while it's open (no sockets).
class LiveScreen extends ConsumerStatefulWidget {
  const LiveScreen({super.key, required this.id});

  final int id;

  /// How often the open screen reads the live again.
  static const refreshEvery = Duration(seconds: 10);

  @override
  ConsumerState<LiveScreen> createState() => _LiveScreenState();
}

class _LiveScreenState extends ConsumerState<LiveScreen> {
  Timer? _poll;
  bool _busy = false;

  /// The customer's answer to "Remind me" on this visit, until the server's
  /// next read says the same.
  bool? _reminded;

  @override
  void initState() {
    super.initState();
    _poll = Timer.periodic(LiveScreen.refreshEvery, (_) {
      if (!mounted) return;
      final live = ref.read(storeLiveProvider(widget.id)).value;
      // An ended or cancelled live stays so.
      if (live?.status == ShopLiveStatus.ended ||
          live?.status == ShopLiveStatus.cancelled) {
        return;
      }
      ref.invalidate(storeLiveProvider(widget.id));
    });
  }

  @override
  void dispose() {
    _poll?.cancel();
    super.dispose();
  }

  Future<void> _remind(StoreLive live, {required bool on}) async {
    if (_busy) return;
    setState(() => _busy = true);
    try {
      final reminded = await ref
          .read(yallappApiProvider)
          .setLiveReminder(live.id, on: on);
      if (mounted) setState(() => _reminded = reminded);
    } on Object catch (error) {
      if (mounted) showMessage(context, friendlyError(error));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
    ref.invalidate(storeLiveProvider(widget.id));
    ref.invalidate(storeLivesProvider);
  }

  void _signIn() => context.push(
    Uri(
      path: Paths.signIn,
      queryParameters: {'from': Paths.shopLive(widget.id)},
    ).toString(),
  );

  void _openOutside(Uri url) =>
      ref.read(openExternalProvider)(url.toString()).ignore();

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final p = context.palette;
    final async = ref.watch(storeLiveProvider(widget.id));
    final live = async.value;
    final Widget body;
    if (live == null && async.hasError) {
      final error = unwrapError(async.error!);
      body = error is ApiException && error.statusCode == 404
          ? MessageView(
              key: const ValueKey('live-missing'),
              icon: AppIcons.live,
              title: l10n.shopLiveMissingTitle,
              message: l10n.shopLiveMissingMessage,
            )
          : ErrorView(
              error: async.error!,
              onRetry: () => ref.invalidate(storeLiveProvider(widget.id)),
            );
    } else if (live == null) {
      body = SkeletonDetail(label: l10n.shopLiveTitle, imageHeight: 220);
    } else {
      body = _body(context, live);
    }
    final title = live?.summary.title.trim();
    return Scaffold(
      backgroundColor: p.background,
      body: SafeArea(
        bottom: false,
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 12, 20, 12),
              child: Row(
                children: [
                  if (Navigator.of(context).canPop()) ...[
                    const AppBackButton(),
                    const SizedBox(width: 12),
                  ],
                  Expanded(
                    child: Semantics(
                      header: true,
                      child: Text(
                        title == null || title.isEmpty
                            ? l10n.shopLiveTitle
                            : title,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: Theme.of(context).textTheme.titleLarge,
                      ),
                    ),
                  ),
                  if (live?.status == ShopLiveStatus.live) ...[
                    const SizedBox(width: 10),
                    const LiveNowBadge(),
                  ],
                ],
              ),
            ),
            Expanded(child: body),
          ],
        ),
      ),
    );
  }

  Widget _body(BuildContext context, StoreLive live) {
    final l10n = context.l10n;
    final p = context.palette;
    // A cancelled live has no video to open.
    final watch = live.status == ShopLiveStatus.cancelled
        ? null
        : live.watchUrl;
    final openOn = watch == null
        ? null
        : Align(
            alignment: AlignmentDirectional.centerStart,
            child: TextButton.icon(
              key: const ValueKey('live-open-outside'),
              onPressed: () => _openOutside(watch),
              icon: AppIcon(AppIcons.openInNew, size: 18, color: p.text),
              label: Text(
                l10n.shopLiveOpenOn(live.summary.platformName),
                style: TextStyle(fontWeight: FontWeight.w700, color: p.text),
              ),
            ),
          );
    final products = live.products;
    final children = <Widget>[
      switch (live.status) {
        ShopLiveStatus.live => _video(context, live),
        ShopLiveStatus.scheduled => _cover(context, live),
        ShopLiveStatus.ended => _closed(
          context,
          key: 'live-ended',
          title: l10n.shopLiveEndedTitle,
          message: l10n.shopLiveEndedMessage,
        ),
        ShopLiveStatus.cancelled => _closed(
          context,
          key: 'live-cancelled',
          title: l10n.shopLiveCancelledTitle,
          message: l10n.shopLiveCancelledMessage,
        ),
      },
      if (openOn != null)
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
          child: openOn,
        ),
      if (live.status == ShopLiveStatus.live)
        // The product shown now, sliding in as the owner changes it.
        AnimatedSwitcher(
          duration: MediaQuery.disableAnimationsOf(context)
              ? Duration.zero
              : const Duration(milliseconds: 320),
          switchInCurve: Curves.easeOutCubic,
          switchOutCurve: Curves.easeInCubic,
          transitionBuilder: (child, animation) => FadeTransition(
            opacity: animation,
            child: SizeTransition(
              sizeFactor: animation,
              alignment: AlignmentDirectional.topStart,
              child: child,
            ),
          ),
          child: live.pinnedProduct == null
              ? const SizedBox(key: ValueKey('no-pin'), width: double.infinity)
              : Padding(
                  key: ValueKey('pin-${live.pinnedProduct!.id}'),
                  padding: const EdgeInsets.fromLTRB(20, 8, 20, 8),
                  child: _PinnedProduct(product: live.pinnedProduct!),
                ),
        ),
      if (live.status == ShopLiveStatus.scheduled)
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 12, 20, 8),
          child: _upcoming(context, live),
        ),
      if (products.isNotEmpty) ...[
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 20, 20, 10),
          child: Semantics(
            header: true,
            child: Text(
              l10n.shopLiveProducts,
              style: TextStyle(
                fontSize: 17,
                fontWeight: FontWeight.w800,
                color: p.text,
              ),
            ),
          ),
        ),
        _ProductStrip(products: products, pinned: live.pinnedProduct?.id),
      ],
      const SizedBox(height: 32),
    ];
    return RefreshIndicator(
      onRefresh: () => ref.refresh(storeLiveProvider(widget.id).future),
      child: ListView(
        key: const ValueKey('live-body'),
        padding: EdgeInsets.zero,
        children: children,
      ),
    );
  }

  Widget _video(BuildContext context, StoreLive live) {
    final player = live.embedUrl;
    return AspectRatio(
      aspectRatio: 16 / 9,
      child: ColoredBox(
        color: Colors.black,
        child: Stack(
          fit: StackFit.expand,
          children: [
            if (player != null)
              Semantics(
                label: context.l10n.shopLiveVideoSemantics(live.summary.title),
                child: LivePlayer(
                  // A new player only for another video: the 10-second reads
                  // leave the one playing alone.
                  key: ValueKey(player.toString()),
                  embedUrl: player,
                ),
              )
            else
              _coverPicture(context, live),
            const PositionedDirectional(
              top: 10,
              start: 10,
              child: IgnorePointer(child: LiveNowBadge(onVideo: true)),
            ),
          ],
        ),
      ),
    );
  }

  Widget _coverPicture(BuildContext context, StoreLive live) {
    final p = context.palette;
    final cover = live.summary.coverUrl;
    return cover != null
        ? AppNetworkImage(
            url: cover,
            seed: live.id,
            placeholderIcon: AppIcons.live,
          )
        : ColoredBox(
            color: p.surfaceMuted,
            child: Center(
              child: AppIcon(AppIcons.live, size: 44, color: p.textSecondary),
            ),
          );
  }

  Widget _cover(BuildContext context, StoreLive live) => AspectRatio(
    key: const ValueKey('live-cover'),
    aspectRatio: 16 / 9,
    child: Stack(
      fit: StackFit.expand,
      children: [
        ExcludeSemantics(child: _coverPicture(context, live)),
        PositionedDirectional(
          start: 12,
          bottom: 12,
          child: DecoratedBox(
            decoration: BoxDecoration(
              color: Colors.black.withValues(alpha: 0.62),
              borderRadius: BorderRadius.circular(999),
            ),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const AppIcon(
                    AppIcons.schedule,
                    size: 16,
                    color: Colors.white,
                  ),
                  const SizedBox(width: 6),
                  Text(
                    live.summary.startsSoon(DateTime.now())
                        ? context.l10n.shopLiveStartingSoon
                        : context.l10n.shopLiveStartsAt(
                            whenLabel(live.summary.startsAt),
                          ),
                    style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                      color: Colors.white,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ],
    ),
  );

  Widget _upcoming(BuildContext context, StoreLive live) {
    final l10n = context.l10n;
    final p = context.palette;
    final reminded = _reminded ?? live.summary.reminded;
    final Widget action;
    if (!live.signedIn) {
      action = PrimaryButton(
        key: const ValueKey('live-remind-sign-in'),
        label: l10n.shopLiveRemindSignIn,
        icon: AppIcons.notifications,
        onPressed: _signIn,
      );
    } else if (reminded) {
      action = Column(
        key: const ValueKey('live-reminded'),
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              AppIcon(AppIcons.checkCircle, size: 20, color: p.success),
              const SizedBox(width: 8),
              Flexible(
                child: Text(
                  l10n.shopLiveReminded,
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w800,
                    color: p.text,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            l10n.shopLiveRemindedHint,
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 13.5, color: p.textSecondary),
          ),
          const SizedBox(height: 6),
          Center(
            child: TextButton(
              key: const ValueKey('live-remind-off'),
              onPressed: _busy ? null : () => _remind(live, on: false),
              child: Text(l10n.shopLiveRemindOff),
            ),
          ),
        ],
      );
    } else {
      action = PrimaryButton(
        key: const ValueKey('live-remind'),
        label: l10n.shopLiveRemindMe,
        icon: AppIcons.notifications,
        loading: _busy,
        onPressed: _busy ? null : () => _remind(live, on: true),
      );
    }
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // Once its planned start passed, the countdown says it starts soon.
        if (!live.summary.startsSoon(DateTime.now())) ...[
          Text(
            l10n.shopLiveStartsIn,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 13.5,
              fontWeight: FontWeight.w700,
              color: p.textSecondary,
            ),
          ),
          const SizedBox(height: 10),
        ],
        LiveCountdown(startsAt: live.summary.startsAt),
        const SizedBox(height: 18),
        AnimatedSwitcher(
          duration: MediaQuery.disableAnimationsOf(context)
              ? Duration.zero
              : const Duration(milliseconds: 240),
          child: action,
        ),
      ],
    );
  }

  /// An ended or cancelled live: what happened, over its products.
  Widget _closed(
    BuildContext context, {
    required String key,
    required String title,
    required String message,
  }) {
    final p = context.palette;
    return Padding(
      key: ValueKey(key),
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 0),
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: p.surface,
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: p.border),
        ),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 24),
          child: Column(
            children: [
              AppIcon(AppIcons.live, size: 36, color: p.textSecondary),
              const SizedBox(height: 10),
              Semantics(
                header: true,
                child: Text(
                  title,
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w800,
                    color: p.text,
                  ),
                ),
              ),
              const SizedBox(height: 4),
              Text(
                message,
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 14, color: p.textSecondary),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// 289.17 The live's video: YouTube's or Facebook's player in a web view,
/// with the app's site as its referrer (as a lesson's embedded video). A
/// link that leaves the player (the video's page) opens outside the app.
/// The app preview (a browser) shows it in a frame; the link under the video
/// opens it there too.
class LivePlayer extends ConsumerStatefulWidget {
  const LivePlayer({super.key, required this.embedUrl});

  final Uri embedUrl;

  @override
  ConsumerState<LivePlayer> createState() => _LivePlayerState();
}

class _LivePlayerState extends ConsumerState<LivePlayer> {
  late final Widget _view = ref.read(webViewBuilderProvider)(
    WebViewRequest(
      html: embedWrapperHtml(src: widget.embedUrl.toString(), measure: false),
      baseUrl: '${livePlayerBase(ref.read(appEnvironmentProvider))}/',
      scrollable: false,
      openLinksOutside: true,
      browserFrame: true,
      debugLabel: 'shop-live',
    ),
  );

  @override
  Widget build(BuildContext context) => _view;
}

/// The address the player's page is loaded at: the app's site, else
/// Yallapp's server the app talks to.
String livePlayerBase(AppEnvironment env) {
  for (final candidate in [env.siteUrl, env.build.apiBaseUrl ?? '']) {
    final uri = Uri.tryParse(candidate.trim());
    if (uri != null && uri.scheme == 'https' && uri.host.isNotEmpty) {
      return uri.origin;
    }
  }
  return 'https://yallapp.com.tr';
}

/// The product shown now: its picture, name and price, and Add to cart.
class _PinnedProduct extends StatelessWidget {
  const _PinnedProduct({required this.product});

  final ProductSummary product;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    return Material(
      key: const ValueKey('live-pinned'),
      color: p.surface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(18),
        side: BorderSide(color: p.border),
      ),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () => context.push(Paths.product(product.id)),
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              ClipRRect(
                borderRadius: BorderRadius.circular(14),
                child: SizedBox.square(
                  dimension: 112,
                  child: AppNetworkImage(
                    url: product.imageUrl,
                    seed: product.id,
                    placeholderIcon: AppIcons.shop,
                  ),
                ),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const LiveDot(),
                        const SizedBox(width: 6),
                        Flexible(
                          child: Text(
                            l10n.shopLiveNowShowing,
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w800,
                              color: liveRed(context),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      product.name,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 17,
                        fontWeight: FontWeight.w800,
                        height: 1.3,
                        color: p.text,
                      ),
                    ),
                    const SizedBox(height: 6),
                    ProductPriceLabel(product.price, size: 16),
                    const SizedBox(height: 10),
                    QuickAddButton(productId: product.id, summary: product),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// The live's products in a row: each opens its page, or goes in the cart.
class _ProductStrip extends StatelessWidget {
  const _ProductStrip({required this.products, this.pinned});

  final List<ProductSummary> products;
  final int? pinned;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    // The picture, then two lines of name, the price and Add to cart, which
    // all grow with the phone's text size.
    final grow = MediaQuery.textScalerOf(context).scale(16) - 16;
    final height = 290 + grow * 4;
    return SizedBox(
      height: height,
      child: ListView.separated(
        key: const ValueKey('live-products'),
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 20),
        itemCount: products.length,
        separatorBuilder: (_, _) => const SizedBox(width: 12),
        itemBuilder: (context, i) {
          final product = products[i];
          final shown = product.id == pinned;
          return SizedBox(
            width: 150,
            child: Material(
              key: ValueKey('live-product-${product.id}'),
              color: p.surface,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(16),
                side: BorderSide(
                  color: shown ? liveRed(context) : p.border,
                  width: shown ? 1.5 : 1,
                ),
              ),
              clipBehavior: Clip.antiAlias,
              child: InkWell(
                onTap: () => context.push(Paths.product(product.id)),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    AspectRatio(
                      aspectRatio: 1,
                      child: AppNetworkImage(
                        url: product.imageUrl,
                        seed: product.id,
                        placeholderIcon: AppIcons.shop,
                      ),
                    ),
                    Expanded(
                      child: Padding(
                        padding: const EdgeInsets.fromLTRB(10, 8, 10, 10),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              product.name,
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                fontSize: 13.5,
                                fontWeight: FontWeight.w600,
                                height: 1.3,
                                color: p.text,
                              ),
                            ),
                            const SizedBox(height: 4),
                            ProductPriceLabel(product.price, size: 13.5),
                            const Spacer(),
                            QuickAddButton(
                              productId: product.id,
                              summary: product,
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}
