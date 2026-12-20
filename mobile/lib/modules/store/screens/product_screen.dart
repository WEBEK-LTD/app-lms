import 'package:flutter/material.dart';
import 'package:flutter/services.dart' show SystemUiOverlayStyle;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/format/money.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/providers.dart';
import '../../../core/purchase/purchase_rules.dart';
import '../../../core/routing/app_router.dart' show openLocation;
import '../../../core/routing/paths.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/app_theme.dart' show overlayStyleOn;
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../../lms/courses/community_widgets.dart' show StarRow;
import '../../lms/lesson/content/html_content.dart';
import '../../shared/pages/page_actions.dart' show openShop;
import '../../shared/pages/recently_viewed.dart';
import '../data/cart_controller.dart';
import '../data/store_providers.dart';
import '../../../core/widgets/offer_widgets.dart';
import '../../../core/widgets/sale_widgets.dart';
import '../widgets/addon_widgets.dart';
import '../widgets/boutique_widgets.dart';
import '../widgets/gift_checkout.dart' show ownedTitle;
// 289.16
import '../widgets/group_widgets.dart';
import '../widgets/option_sheet.dart';
import '../widgets/product_widgets.dart';
import '../widgets/shop_features.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/services/share_links.dart';
import '../../../core/l10n/vertical_wording.dart';
import '../../../core/config/build_config_data.dart';
import '../../../core/format/text_case.dart';
import '../widgets/product_details.dart';
import '../widgets/quick_add.dart';
import '../widgets/tech_widgets.dart';
import '../../shared/pages/studio_size_chart.dart' show showSizeGuide;
// 228 The shop's Studio product page.
import '../../shared/pages/page_providers.dart' show pageProvider;
import '../../shared/pages/studio_page.dart' show StudioPageView;
import '../../shared/pages/studio_product.dart';

/// A product: images, price, options, quantity and Add to cart.
class ProductScreen extends ConsumerWidget {
  const ProductScreen({
    super.key,
    required this.productId,
    this.orShop = false,
  });

  final int productId;

  /// 152 Opened from a Studio element the owner linked to this product (a
  /// bouquet's size, "Choose this bouquet"): when the shop no longer has it,
  /// the shop opens instead of "not found".
  final bool orShop;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final product = ref.watch(productProvider(productId));
    return switch (product) {
      // 228 The shop's own product page from Studio, when it has one.
      AsyncData(:final value) => _ProductOrPage(product: value),
      AsyncError(:final error) when orShop && _gone(error) => const _ToShop(),
      AsyncError(:final error) => Scaffold(
        appBar: AppBar(leading: const AppBarBackButton()),
        body: ErrorView(
          error: error,
          onRetry: () => ref.invalidate(productProvider(productId)),
        ),
      ),
      _ => Scaffold(
        appBar: AppBar(leading: const AppBarBackButton()),
        body: SkeletonDetail(label: context.l10n.loadingProduct),
      ),
    };
  }
}

/// 228 The slug of the shop's product page: the Studio page drawn for the
/// product screen (`PageSummary.screen` `product`); null without one.
final productPageSlugProvider = Provider<String?>(
  (ref) => ref
      .watch(navigationProvider)
      ?.pages
      .where((p) => p.screen == 'product')
      .firstOrNull
      ?.slug,
);

/// 228 The product on the shop's Studio product page, bound to it; without
/// one (every app before it, and a shop that has none), when it is empty
/// or can't be loaded, the app's own product screen as before.
class _ProductOrPage extends ConsumerWidget {
  const _ProductOrPage({required this.product});

  final ProductDetail product;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final slug = ref.watch(productPageSlugProvider);
    if (slug == null) return _ProductView(product: product);
    return switch (ref.watch(pageProvider(slug))) {
      AsyncData(:final value)
          when value.studio != null && value.studio!.body.children.isNotEmpty =>
        ProductStudioPage(product: product, page: value.studio!, slug: slug),
      AsyncLoading() => Scaffold(
        appBar: AppBar(leading: const AppBarBackButton()),
        body: SkeletonDetail(label: context.l10n.loadingProduct),
      ),
      _ => _ProductView(product: product),
    };
  }
}

/// 228 A product drawn on the shop's Studio product page: its elements
/// share what the customer chooses ([ProductPageController]).
class ProductStudioPage extends ConsumerStatefulWidget {
  const ProductStudioPage({
    super.key,
    required this.product,
    required this.page,
    required this.slug,
  });

  final ProductDetail product;
  final StudioPage page;
  final String slug;

  @override
  ConsumerState<ProductStudioPage> createState() => _ProductStudioPageState();
}

class _ProductStudioPageState extends ConsumerState<ProductStudioPage> {
  late ProductPageController _controller = _controllerFor(widget);

  static ProductPageController _controllerFor(ProductStudioPage w) =>
      ProductPageController(w.product, sizeHeadline: _headsWithSize(w.page));

  /// 228.8 Whether the page shows the product's size as its headline.
  static bool _headsWithSize(StudioPage page) {
    bool has(StudioNode n) =>
        (!n.hidden &&
            n.type == StudioNodeType.productSpecs &&
            n.productPart.look == 'dimensions') ||
        n.children.any(has);
    return has(page.body);
  }

  @override
  void initState() {
    super.initState();
    // 112.4 Kept on the phone for the home page's "seen lately".
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) {
        ref
            .read(recentlyViewedProvider.notifier)
            .opened(widget.product.summary);
      }
    });
  }

  @override
  void didUpdateWidget(ProductStudioPage old) {
    super.didUpdateWidget(old);
    if (old.product != widget.product || old.page != widget.page) {
      _controller.dispose();
      _controller = _controllerFor(widget);
    }
  }

  /// Whether the photos at the page's top have scrolled away under the
  /// status bar, and the top band shows.
  final _scrolledPast = ValueNotifier(false);

  @override
  void dispose() {
    _controller.dispose();
    _scrolledPast.dispose();
    super.dispose();
  }

  /// How far the page scrolls before the top band shows, on a page without
  /// a header (whose back button lies over it): past the photos it starts
  /// with full bleed under the status bar (the gallery's pager), else (228.8)
  /// as soon as it scrolls; null with a header of its own.
  double? _bandAfter(double width, double top, double bar) {
    if (widget.page.header != null) return null;
    final photos = _bleedingPhotos(width);
    return photos == null ? 8 : photos - top - bar;
  }

  /// The height of the photos the page starts with, when it starts with
  /// them full bleed under the status bar (a page without a header whose
  /// first element is the gallery's pager); null otherwise.
  double? _bleedingPhotos(double width) {
    final page = widget.page;
    if (page.header != null) return null;
    final first = page.body.children
        .where((n) => n.pin == StudioPin.none && !n.hidden)
        .firstOrNull;
    if (first == null ||
        first.type != StudioNodeType.productGallery ||
        (first.productPart.look ?? 'pager') != 'pager' ||
        first.margin != null) {
      return null;
    }
    final ratio = first.aspectRatio ?? 1;
    return ratio > 0 ? width / ratio : null;
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final media = MediaQuery.of(context);
    final top = media.padding.top;
    final dark = Theme.of(context).brightness == Brightness.dark;
    final background =
        parseHexColor(
          dark
              ? (widget.page.darkBackground ?? widget.page.background)
              : widget.page.background,
        ) ??
        p.background;
    const bar = 64.0;
    final after = _bandAfter(media.size.width, top, bar);
    Widget view = StudioPageView(
      page: widget.page,
      pageSlug: widget.slug,
      pushed: true,
    );
    // 228 Once the photos have scrolled away, a band in the page's colour
    // under the status bar holds the back button, the product's name and
    // its heart: the page never scrolls under the bar's clock or the
    // buttons.
    // 228.8 Elsewhere, once the page scrolls under the back button.
    if (after != null) {
      view = NotificationListener<ScrollNotification>(
        onNotification: (n) {
          if (n.depth == 0 && n.metrics.axis == Axis.vertical) {
            _scrolledPast.value = n.metrics.pixels > after;
          }
          return false;
        },
        child: Stack(
          children: [
            Positioned.fill(child: view),
            PositionedDirectional(
              top: 0,
              start: 0,
              end: 0,
              child: ValueListenableBuilder<bool>(
                valueListenable: _scrolledPast,
                builder: (context, shown, _) => IgnorePointer(
                  ignoring: !shown,
                  child: AnimatedOpacity(
                    key: const ValueKey('product-page-top-band'),
                    opacity: shown ? 1 : 0,
                    duration: const Duration(milliseconds: 180),
                    child: AnnotatedRegion<SystemUiOverlayStyle>(
                      value: shown
                          ? overlayStyleOn(background)
                          : SystemUiOverlayStyle.light,
                      child: _TopBand(
                        product: widget.product,
                        background: background,
                        line: p.border,
                        top: top,
                        height: bar,
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
      );
    }
    return Scaffold(
      backgroundColor: p.surface,
      body: ProductPageScope(controller: _controller, child: view),
    );
  }
}

/// 228 The product page's top band once its photos have scrolled away: the
/// back button, the product's name and its heart, on the page's colour.
class _TopBand extends StatelessWidget {
  const _TopBand({
    required this.product,
    required this.background,
    required this.line,
    required this.top,
    required this.height,
  });

  final ProductDetail product;
  final Color background;
  final Color line;
  final double top;
  final double height;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return DecoratedBox(
      decoration: BoxDecoration(
        color: background,
        border: Border(bottom: BorderSide(color: line)),
      ),
      child: Padding(
        padding: EdgeInsets.only(top: top),
        child: SizedBox(
          height: height,
          child: Row(
            children: [
              const SizedBox(width: 16),
              const AppBackButton(),
              const SizedBox(width: 12),
              Expanded(
                child: Text(
                  product.name,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w700,
                    color: p.text,
                  ),
                ),
              ),
              const SizedBox(width: 12),
              WishlistHeart(productId: product.id, tile: true),
              const SizedBox(width: 16),
            ],
          ),
        ),
      ),
    );
  }
}

/// 152 Whether [error] says the shop has no such product (anymore).
bool _gone(Object error) =>
    error is ApiException &&
    (error.statusCode == 404 || error.code == 'not_found');

/// 152 A linked product the shop no longer has: the shop opens in its place.
class _ToShop extends ConsumerStatefulWidget {
  const _ToShop();

  @override
  ConsumerState<_ToShop> createState() => _ToShopState();
}

class _ToShopState extends ConsumerState<_ToShop> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) openShop(context, ref, instead: true);
    });
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(leading: const AppBarBackButton()),
    body: SkeletonDetail(label: context.l10n.loadingProduct),
  );
}

class _ProductView extends ConsumerStatefulWidget {
  const _ProductView({required this.product});

  final ProductDetail product;

  @override
  ConsumerState<_ProductView> createState() => _ProductViewState();
}

class _ProductViewState extends ConsumerState<_ProductView> {
  final Map<String, String> _chosen = {};
  int _quantity = 1;
  int _image = 0;

  /// 131 The gift add-ons chosen to go with it ("Add a little more").
  final Set<int> _addons = {};

  /// 211 The matching accessories ticked to go in with it.
  final Set<int> _accessories = {};

  ProductDetail get _product => widget.product;

  @override
  void initState() {
    super.initState();
    // 131 The variation the shop chose for when the page opens (a bouquet's
    // Deluxe), when the product offers it.
    for (final a in _product.choices) {
      final value = _product.defaultAttributes[a.slug];
      if (value != null && a.options.any((o) => o.value == value)) {
        _chosen[a.slug] = value;
      }
    }
    // 112.4 Kept on the phone for the home page's "seen lately".
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) {
        ref.read(recentlyViewedProvider.notifier).opened(_product.summary);
      }
    });
  }

  /// 208 Whether no variation with [value] for [slug] (and the other
  /// choices made) is left to buy: a size gone in the colour chosen.
  bool _soldOut(String slug, String value) {
    final variations = _product.variations;
    if (variations.isEmpty) return false;
    final chosen = {
      for (final e in _chosen.entries)
        if (e.key != slug) e.key: e.value,
      slug: value,
    };
    final matching = variations.where((v) => v.matches(chosen));
    return matching.isNotEmpty &&
        matching.every((v) => v.stockStatus == StockStatus.outOfStock);
  }

  bool get _choicesComplete =>
      _product.choices.every((a) => (_chosen[a.slug] ?? '').isNotEmpty);

  ProductVariation? get _variation {
    if (_product.summary.type != ProductType.variable || !_choicesComplete) {
      return null;
    }
    return _product.variations.where((v) => v.matches(_chosen)).firstOrNull;
  }

  int? get _maxQuantity => _variation?.maxQuantity ?? _product.maxQuantity;

  void _choose(String slug, String value) => setState(() {
    if (_chosen[slug] == value) {
      _chosen.remove(slug);
    } else {
      _chosen[slug] = value;
    }
    final max = _maxQuantity;
    if (max != null && _quantity > max) _quantity = max < 1 ? 1 : max;
  });

  /// 26 A product with option groups: the option sheet first, then the cart.
  Future<void> _chooseOptions() async {
    final price = _variation?.price ?? _product.summary.price;
    final choice = await showOptionSheet(
      context,
      product: _product,
      price: price,
      maxQuantity: _maxQuantity ?? CartController.maxQuantity,
    );
    if (choice == null || !mounted) return;
    final unit =
        centsOf(price.amount) +
        choice.options.fold<int>(0, (sum, o) => sum + o.priceDeltaCents);
    final added = ref
        .read(cartProvider.notifier)
        .add(
          CartItem(
            productId: _product.id,
            variationId: _variation?.id,
            quantity: choice.quantity,
            name: _product.name,
            options: [for (final o in choice.options) o.id],
            optionNames: [for (final o in choice.options) o.name],
            imageUrl: _variation?.imageUrl ?? _product.summary.imageUrl,
            price: formatMoney(unit, price.currency),
            // 161 And in the customer's currency, converted as the server does.
            shownPrice: switch (price.display) {
              final d? => customerPrice(
                formatMoney(unit, price.currency),
                formatMoney(convertCents(unit, d.rate, d.currency), d.currency),
              ),
              null => null,
            },
            shownCurrency: price.display?.currency,
            maxQuantity: _maxQuantity,
          ),
        );
    _added(added);
  }

  void _added(bool added) {
    // 131 The add-ons chosen go in as lines linked to this one.
    if (added && _addons.isNotEmpty) {
      final cart = ref.read(cartProvider.notifier);
      for (final a in AddonPicker.offered(_product.addons)) {
        if (!_addons.contains(a.id)) continue;
        cart.toggleAddon(
          CartItem(
            productId: a.id,
            quantity: 1,
            name: a.name,
            imageUrl: a.imageUrl,
            price: a.sale?.shopNowFormatted ?? a.price.formatted,
            // 161 And in the customer's currency.
            shownPrice: a.sale?.nowFormatted ?? a.price.shown,
            shownCurrency: a.price.display?.currency,
          ),
          _product.id,
          true,
        );
      }
      setState(_addons.clear);
    }
    final messenger = ScaffoldMessenger.maybeOf(context);
    messenger
      ?..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(
          content: Text(
            added ? context.l10n.addedToCart : context.l10n.cartFull,
          ),
          // 197 Goes away by itself like any message: with its View cart it stayed until closed.
          persist: false,
          action: added
              ? SnackBarAction(
                  label: context.l10n.viewCart,
                  onPressed: () => openLocation(context, Paths.cart),
                )
              : null,
        ),
      );
  }

  /// 211 The product with the accessories ticked ("Goes with it").
  void _addWithAccessories() {
    _addToCart();
    final cart = ref.read(cartProvider.notifier);
    for (final a in AccessoriesPicker.offered(_product.accessories)) {
      if (!_accessories.contains(a.id)) continue;
      cart.add(
        CartItem(
          productId: a.id,
          quantity: 1,
          name: a.name,
          imageUrl: a.imageUrl,
          price: a.sale?.shopNowFormatted ?? a.price.formatted,
          shownPrice: a.sale?.nowFormatted ?? a.price.shown,
          shownCurrency: a.price.display?.currency,
        ),
      );
    }
    setState(_accessories.clear);
  }

  void _addToCart() {
    if (_product.optionGroups.isNotEmpty) {
      _chooseOptions();
      return;
    }
    final variation = _variation;
    final options = [
      for (final a in _product.choices)
        if (_chosen[a.slug] != null) a.labelOf(_chosen[a.slug]!),
    ];
    final added = ref
        .read(cartProvider.notifier)
        .add(
          CartItem(
            productId: _product.id,
            variationId: variation?.id,
            quantity: _quantity,
            name: options.isEmpty
                ? _product.name
                : '${_product.name} – ${options.join(', ')}',
            // Only options the variation leaves as "any" are sent.
            attributes: {
              if (variation != null)
                for (final e in variation.attributes.entries)
                  if (e.value.isEmpty && _chosen[e.key] != null)
                    e.key: _chosen[e.key]!,
            },
            imageUrl: variation?.imageUrl ?? _product.summary.imageUrl,
            price: (variation?.price ?? _product.summary.price).formatted,
            // 161 And in the customer's currency.
            shownPrice: (variation?.price ?? _product.summary.price).shown,
            shownCurrency:
                (variation?.price ?? _product.summary.price).display?.currency,
            maxQuantity: _maxQuantity,
          ),
        );
    _added(added);
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final product = _product;
    final variation = _variation;
    final platform = ref.watch(appEnvironmentProvider).platform;
    final reviews = ref.watch(appConfigProvider).store?.reviews ?? false;
    // 131.25 The premium gift look (Studio › Screens).
    final giftLook =
        ref.watch(appConfigProvider).screens?.checkout?.look ==
        CheckoutLookName.gift;
    final cta = resolveProductCta(
      product: product.summary,
      platform: platform,
      choicesComplete: _choicesComplete,
      variation: variation,
    );
    final price = variation?.price ?? product.summary.price;
    final stock = variation?.stockStatus ?? product.summary.stockStatus;
    // 110 A restaurant's dish isn't "In stock"; only "Out of stock" is news.
    final showStock =
        stock != StockStatus.inStock ||
        ref.watch(appVerticalProvider) != AppVertical.restaurant;
    final images = [
      if (variation?.imageUrl != null) variation!.imageUrl!,
      for (final i in product.images) i.url,
      if (product.images.isEmpty && product.summary.imageUrl != null)
        product.summary.imageUrl!,
    ];
    final max = _maxQuantity;
    final count = ref.watch(cartCountProvider);
    // 208 The shop's size chart and its exchanges (a clothes shop's).
    final store = ref.watch(appConfigProvider).store;
    final sizeChart = store?.sizeChart;
    final returns = store?.returns;

    return Scaffold(
      backgroundColor: p.surface,
      body: CustomScrollView(
        slivers: [
          SliverAppBar(
            pinned: true,
            expandedHeight: _imageHeight(MediaQuery.sizeOf(context)),
            backgroundColor: p.surface,
            leading: const AppBarBackButton(),
            actions: [
              // 212 The wishlist's heart, a tile like the share and cart buttons.
              WishlistHeart(productId: product.id, tile: true),
              // 46 A link that opens the product in the app.
              ShareLinkButton(
                kind: 'product',
                id: product.id,
                title: product.name,
              ),
              Padding(
                padding: const EdgeInsetsDirectional.only(end: 18),
                child: SquareIconButton(
                  icon: AppIcons.cart,
                  label: count > 0
                      ? context.l10n.cartWithItems(count)
                      : context.l10n.tabCart,
                  badge: count > 0,
                  onPressed: () => openLocation(context, Paths.cart),
                ),
              ),
            ],
            flexibleSpace: FlexibleSpaceBar(
              background: Stack(
                fit: StackFit.expand,
                children: [
                  _Gallery(
                    images: images,
                    seed: product.id,
                    index: _image,
                    onChanged: (i) => setState(() => _image = i),
                  ),
                  const HeroScrim(),
                ],
              ),
            ),
          ),
          SliverPadding(
            padding: readablePadding(context, top: 18, bottom: 24),
            sliver: SliverList.list(
              children: [
                Semantics(
                  header: true,
                  child: Text(
                    product.name,
                    style: TextStyle(
                      fontSize: 22,
                      fontWeight: FontWeight.w800,
                      height: 1.3,
                      color: p.text,
                    ),
                  ),
                ),
                // 289 The boutique it is from, opening the boutique.
                if (product.summary.vendor case final vendor?) ...[
                  const SizedBox(height: 10),
                  ProductBoutiqueChip(vendor: vendor),
                ],
                const SizedBox(height: 8),
                ProductPriceLabel(price, size: 20),
                // 289.14 Its "Buy X, get Y" offer: the cart applies it by
                // itself.
                if (product.summary.offer case final offer?) ...[
                  const SizedBox(height: 10),
                  Align(
                    key: const ValueKey('product-offer'),
                    alignment: AlignmentDirectional.centerStart,
                    child: OfferBadge(offer: offer, large: true),
                  ),
                ],
                // 289.16 Its group deal: the group price, the open group's
                // seats and time left, Join or Leave, Invite friends.
                if (product.summary.groupDeal case final deal?) ...[
                  const SizedBox(height: 14),
                  ProductGroupDealBlock(
                    key: ValueKey('product-group-${deal.id}'),
                    productId: product.id,
                    productName: product.name,
                    deal: deal,
                  ),
                ],
                // 131 Its sale: the share off, the countdown to its end and
                // what's left at this price.
                // A flash sale (an end or a number of units): its own block.
                if (product.summary.sale case final sale?
                    when sale.liveAt(DateTime.now()) &&
                        (sale.endsAt != null || sale.remaining != null)) ...[
                  const SizedBox(height: 12),
                  ProductFlashSale(
                    sale: sale,
                    // A product with sizes: the chosen size's price, as
                    // the top of the page shows it (one without: the
                    // sale's own, its only price).
                    price: product.summary.type == ProductType.variable
                        ? price
                        : null,
                    // 131.25 The look's colour by day and by night.
                    color: parseHexColor(
                      ref
                          .watch(appConfigProvider)
                          .screens
                          ?.checkout
                          ?.accentFor(dark: p.isDark),
                    ),
                  ),
                ] else if (product.summary.sale case final sale?
                    when sale.liveAt(DateTime.now())) ...[
                  const SizedBox(height: 8),
                  Wrap(
                    key: const ValueKey('product-sale'),
                    spacing: 10,
                    runSpacing: 8,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      SaleChip(percentOff: sale.percentOff),
                      if (sale.endsAt != null)
                        SaleCountdown(endsAt: sale.endsAt!),
                    ],
                  ),
                  if (sale.remaining != null && sale.total != null) ...[
                    const SizedBox(height: 8),
                    SaleStockBar(
                      remaining: sale.remaining!,
                      total: sale.total!,
                    ),
                  ],
                ],
                const SizedBox(height: 8),
                if (product.summary.rating != null &&
                    product.summary.ratingCount > 0)
                  Wrap(
                    crossAxisAlignment: WrapCrossAlignment.center,
                    spacing: 6,
                    children: [
                      StarRow(rating: product.summary.rating!, size: 16),
                      if (reviews)
                        TextButton(
                          onPressed: () =>
                              context.push(Paths.productReviews(product.id)),
                          child: Text(
                            context.l10n.reviewCount(
                              product.summary.ratingCount,
                            ),
                          ),
                        )
                      else
                        Text(
                          context.l10n.ratingCount(product.summary.ratingCount),
                          style: TextStyle(
                            fontSize: 13,
                            color: p.textSecondary,
                          ),
                        ),
                    ],
                  ),
                if (showStock)
                  Text(
                    stockLabel(stock),
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: stock == StockStatus.outOfStock
                          ? p.danger
                          : p.success,
                    ),
                  ),
                // 208 The shop's exchanges and returns, under the price.
                if (returns != null && returns.enabled && returns.days > 0) ...[
                  const SizedBox(height: 10),
                  Row(
                    key: const ValueKey('product-exchange'),
                    children: [
                      AppIcon(
                        AppIcons.exchange,
                        size: 18,
                        color: p.textSecondary,
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          context.l10n.exchangeWithin(returns.days),
                          style: TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                            color: p.textSecondary,
                          ),
                        ),
                      ),
                    ],
                  ),
                ],
                // 209 The ages it is for, its promises and its expiry.
                if (ProductBadges.shows(product)) ...[
                  const SizedBox(height: 12),
                  ProductBadges(product: product),
                ],
                // 210 Its size in cm and the days it takes to make.
                for (final (key, title, line, icon) in [
                  (
                    'product-dimensions',
                    context.l10n.productDimensions,
                    product.dimensions,
                    AppIcons.sizeGuide,
                  ),
                  (
                    'product-make-days',
                    context.l10n.productMadeToOrder,
                    product.makeDays,
                    AppIcons.schedule,
                  ),
                ])
                  if (line != null) ...[
                    const SizedBox(height: 12),
                    Container(
                      key: ValueKey(key),
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: p.surfaceMuted,
                        borderRadius: BorderRadius.circular(14),
                      ),
                      child: Row(
                        children: [
                          AppIcon(icon, size: 20, color: p.text),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  title,
                                  style: TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w600,
                                    color: p.textSecondary,
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  line,
                                  style: TextStyle(
                                    fontSize: 14,
                                    fontWeight: FontWeight.w700,
                                    color: p.text,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                // 210 211 Installments coming soon (an electronics, mobiles,
                // computers or furniture shop): a tag, never a way to pay.
                if (store?.installmentsSoon ?? false) ...[
                  const SizedBox(height: 10),
                  const Align(
                    key: ValueKey('product-installments-soon'),
                    alignment: AlignmentDirectional.centerStart,
                    child: InstallmentsSoonTag(),
                  ),
                ],
                // 211 A product with specs can be compared with others.
                if (product.specs.isNotEmpty) ...[
                  const SizedBox(height: 12),
                  CompareButtons(productId: product.id),
                ],
                if (product.shortDescriptionHtml != null) ...[
                  const SizedBox(height: 12),
                  HtmlContent(html: product.shortDescriptionHtml!),
                ],
                for (final attribute in product.choices) ...[
                  const SizedBox(height: 18),
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          attribute.name,
                          style: TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.w700,
                            color: p.text,
                          ),
                        ),
                      ),
                      // 208 The size guide beside the sizes the chart has.
                      if (sizeChart != null &&
                          sizeChart.fits(attribute.options.map((o) => o.value)))
                        TextButton.icon(
                          key: const ValueKey('product-size-guide'),
                          onPressed: () => showSizeGuide(context, sizeChart),
                          icon: const AppIcon(AppIcons.sizeGuide, size: 18),
                          label: Text(context.l10n.sizeGuide),
                        ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  // 131.25 In the premium gift look, a choice of two or
                  // three (a bouquet's sizes) as equal cards in one row.
                  if (giftLook &&
                      attribute.options.length >= 2 &&
                      attribute.options.length <= 3)
                    ChoiceCards(
                      options: [
                        for (final o in attribute.options) (o.value, o.label),
                      ],
                      chosen: _chosen[attribute.slug],
                      onTap: (value) => _choose(attribute.slug, value),
                    )
                  // 209 A choice whose options have colours (a shade): swatches.
                  else if (attribute.options.any((o) => o.swatch != null))
                    Wrap(
                      key: ValueKey('product-swatches-${attribute.slug}'),
                      spacing: 6,
                      runSpacing: 6,
                      children: [
                        for (final option in attribute.options)
                          SwatchChip(
                            option: option,
                            selected: _chosen[attribute.slug] == option.value,
                            soldOut: _soldOut(attribute.slug, option.value),
                            onTap: () => _choose(attribute.slug, option.value),
                          ),
                      ],
                    )
                  else
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        for (final option in attribute.options)
                          // 208 A size or colour with none left in the
                          // other choices made shows so, and can't be chosen.
                          if (_soldOut(attribute.slug, option.value))
                            Semantics(
                              label: context.l10n.optionSoldOut(option.label),
                              excludeSemantics: true,
                              child: Opacity(
                                key: ValueKey(
                                  'option-sold-out-${option.value}',
                                ),
                                opacity: 0.4,
                                child: IgnorePointer(
                                  child: PillChip(
                                    label: option.label,
                                    selected: false,
                                    onTap: () {},
                                  ),
                                ),
                              ),
                            )
                          else
                            PillChip(
                              label: option.label,
                              selected: _chosen[attribute.slug] == option.value,
                              onTap: () =>
                                  _choose(attribute.slug, option.value),
                            ),
                      ],
                    ),
                ],
                if (product.optionGroups.isNotEmpty) ...[
                  const SizedBox(height: 14),
                  _OptionGroupsSummary(groups: product.optionGroups),
                ],
                if (cta == ProductCta.addToCart &&
                    product.optionGroups.isEmpty) ...[
                  const SizedBox(height: 18),
                  _QuantityStepper(
                    quantity: _quantity,
                    max: max,
                    onChanged: (q) => setState(() => _quantity = q),
                  ),
                ],
                // 131 "Add a little more": the gift add-ons offered with it.
                if (AddonPicker.offered(product.addons).isNotEmpty) ...[
                  const SizedBox(height: 20),
                  Builder(
                    builder: (context) {
                      final config = ref.watch(appConfigProvider);
                      final look = config.screens?.checkout;
                      return AddonPicker(
                        addons: product.addons,
                        selected: _addons,
                        look: look,
                        title: ownedTitle(
                          context,
                          SectionTitle.addons,
                          look: look,
                          store: config.store,
                        ),
                        onChanged: (a, on) => setState(() {
                          if (on) {
                            _addons.add(a.id);
                          } else {
                            _addons.remove(a.id);
                          }
                        }),
                      );
                    },
                  ),
                ],
                // 211 Matching accessories, ticked to go in with it.
                if (AccessoriesPicker.offered(product.accessories)
                    .isNotEmpty) ...[
                  const SizedBox(height: 24),
                  AccessoriesPicker(
                    accessories: AccessoriesPicker.offered(product.accessories),
                    selected: _accessories,
                    onChanged: (a, on) => setState(() {
                      if (on) {
                        _accessories.add(a.id);
                      } else {
                        _accessories.remove(a.id);
                      }
                    }),
                    onAdd:
                        cta == ProductCta.addToCart &&
                            product.optionGroups.isEmpty
                        ? _addWithAccessories
                        : null,
                  ),
                ],
                // 211 Its specifications.
                if (product.specs.isNotEmpty) ...[
                  const SizedBox(height: 24),
                  ProductSpecsSection(specs: product.specs),
                ],
                if (product.descriptionHtml.trim().isNotEmpty) ...[
                  const SizedBox(height: 24),
                  SectionHeader(title: context.l10n.description),
                  const SizedBox(height: 8),
                  HtmlContent(html: product.descriptionHtml),
                ],
                // 209 Its parts in its own words (ingredients, how to use it,
                // safety, materials, care), then its facts.
                if (product.info.isNotEmpty) ...[
                  const SizedBox(height: 20),
                  ProductInfoSections(product: product),
                ],
                if (product.facts.isNotEmpty) ...[
                  const SizedBox(height: 24),
                  SectionHeader(title: context.l10n.productDetailsTitle),
                  const SizedBox(height: 4),
                  ProductFacts(facts: product.facts),
                ],
                // 212 Its reviews: the bars, the customers' photos, the first
                // ones and the customer's own.
                if (product.reviewsPreview case final preview?) ...[
                  const SizedBox(height: 24),
                  ProductReviewsSection(
                    productId: product.id,
                    preview: preview,
                  ),
                ],
                // 208 Complete the look: a piece of each of the shop's other
                // main categories.
                if (product.completeLook.isNotEmpty) ...[
                  const SizedBox(height: 24),
                  SectionHeader(title: context.l10n.completeTheLook),
                  const SizedBox(height: 10),
                  SizedBox(
                    key: const ValueKey('product-complete-look'),
                    height:
                        160 +
                        productCardTextHeight(
                          context,
                          twoPrices: customerPricesShown(ref),
                        ) +
                        (quickAddShown(ref) ? quickAddHeight(context) : 0),
                    child: ListView.separated(
                      scrollDirection: Axis.horizontal,
                      itemCount: product.completeLook.length,
                      separatorBuilder: (_, _) => const SizedBox(width: 12),
                      itemBuilder: (context, i) {
                        final piece = product.completeLook[i];
                        return Align(
                          alignment: Alignment.topCenter,
                          child: ProductCard(
                            product: piece,
                            width: 160,
                            quickAdd: quickAddShown(ref),
                            onTap: () => context.push(Paths.product(piece.id)),
                          ),
                        );
                      },
                    ),
                  ),
                ],
                if (product.related.isNotEmpty) ...[
                  const SizedBox(height: 24),
                  SectionHeader(title: context.l10n.youMayAlsoLike),
                  const SizedBox(height: 10),
                  SizedBox(
                    height:
                        160 +
                        productCardTextHeight(
                          context,
                          twoPrices: customerPricesShown(ref),
                        ) +
                        // 193 Add to cart under each card.
                        (quickAddShown(ref) ? quickAddHeight(context) : 0),
                    child: ListView.separated(
                      scrollDirection: Axis.horizontal,
                      itemCount: product.related.length,
                      separatorBuilder: (_, _) => const SizedBox(width: 12),
                      itemBuilder: (context, i) {
                        final related = product.related[i];
                        return Align(
                          alignment: Alignment.topCenter,
                          child: ProductCard(
                            product: related,
                            width: 160,
                            quickAdd: quickAddShown(ref),
                            onTap: () =>
                                context.push(Paths.product(related.id)),
                          ),
                        );
                      },
                    ),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
      bottomNavigationBar: BottomActionBar(
        child: switch (cta) {
          ProductCta.addToCart => PrimaryButton(
            label: context.l10n.addToCart,
            icon: AppIcons.cart,
            onPressed: _addToCart,
          ),
          ProductCta.chooseOptions => PrimaryButton(
            label: context.l10n.chooseOptions(_missing(product)),
            onPressed: null,
          ),
          // 212 Out of stock in the choice made, or altogether: Notify me
          // when it's back, where the shop offers it.
          ProductCta.unavailableOption
              when store?.backInStock == true &&
                  product.backInStock != null &&
                  variation != null =>
            BackInStockButton(
              productId: product.id,
              variationId: variation.id,
              waiting: product.backInStock!.waitsFor(variation.id),
            ),
          ProductCta.unavailableOption => PrimaryButton(
            label: context.l10n.notAvailableInOptions,
            onPressed: null,
          ),
          ProductCta.outOfStock
              when store?.backInStock == true && product.backInStock != null =>
            BackInStockButton(
              productId: product.id,
              variationId: variation?.id,
              waiting: product.backInStock!.waitsFor(variation?.id),
            ),
          ProductCta.outOfStock => PrimaryButton(
            label: context.l10n.outOfStock,
            onPressed: null,
          ),
          ProductCta.notInApp => Text(
            // 176.11 A shop not yet able to be paid in the app (a café
            // with no card gateway nor its own method) isn't open for
            // orders; digital goods on iOS stay not sold in the app.
            !(product.summary.digital && platform == DevicePlatform.ios) &&
                    ref.watch(appConfigProvider).store?.orderingOpen == false
                ? context.l10n.orderingNotOpen
                : context.l10n.notSoldInApp,
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 14, color: p.textSecondary),
          ),
        },
      ),
    );
  }

  /// Square on phones, at most half the screen on wide or short ones.
  static double _imageHeight(Size screen) {
    final half = screen.height / 2;
    return screen.width < half ? screen.width : half;
  }

  String _missing(ProductDetail product) {
    final missing = [
      for (final a in product.choices)
        if ((_chosen[a.slug] ?? '').isEmpty) a.name,
    ];
    // 131 A shop's own attribute names go into the sentence only when they
    // are in the app's script (an English "Size" never into an Arabic
    // sentence): otherwise the app's own word for options.
    if (missing.isEmpty || !missing.every(fitsLanguage(context))) {
      return context.l10n.optionsLower;
    }
    return missing
        .map((n) => n.toLowerCaseIn(context))
        .join(context.l10n.listAnd);
  }
}

class _Gallery extends StatelessWidget {
  const _Gallery({
    required this.images,
    required this.seed,
    required this.index,
    required this.onChanged,
  });

  final List<String> images;
  final int seed;
  final int index;
  final ValueChanged<int> onChanged;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    if (images.length <= 1) {
      return AppNetworkImage(
        url: images.firstOrNull,
        seed: seed,
        placeholderIcon: AppIcons.shop,
        semanticLabel: context.l10n.productPhoto,
      );
    }
    return Stack(
      fit: StackFit.expand,
      children: [
        PageView.builder(
          itemCount: images.length,
          onPageChanged: onChanged,
          itemBuilder: (context, i) => AppNetworkImage(
            url: images[i],
            seed: seed,
            semanticLabel: context.l10n.productPhotoOf(i + 1, images.length),
          ),
        ),
        Positioned(
          bottom: 12,
          left: 0,
          right: 0,
          child: ExcludeSemantics(
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                for (var i = 0; i < images.length; i++)
                  Container(
                    width: i == index ? 18 : 6,
                    height: 6,
                    margin: const EdgeInsets.symmetric(horizontal: 3),
                    decoration: BoxDecoration(
                      color: i == index ? p.primary : p.surface,
                      borderRadius: BorderRadius.circular(3),
                    ),
                  ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

/// 26 The dish's option groups, before the option sheet opens.
class _OptionGroupsSummary extends StatelessWidget {
  const _OptionGroupsSummary({required this.groups});

  final List<OptionGroup> groups;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Wrap(
      spacing: 8,
      runSpacing: 8,
      children: [
        for (final g in groups)
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
            decoration: BoxDecoration(
              color: p.surfaceMuted,
              borderRadius: BorderRadius.circular(20),
            ),
            child: Text(
              '${g.name} · ${g.required ? context.l10n.optionsRequired : context.l10n.optionsOptional}',
              style: TextStyle(fontSize: 13, color: p.textSecondary),
            ),
          ),
      ],
    );
  }
}

class _QuantityStepper extends StatelessWidget {
  const _QuantityStepper({
    required this.quantity,
    required this.onChanged,
    this.max,
  });

  final int quantity;
  final int? max;
  final ValueChanged<int> onChanged;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final limit = max ?? CartController.maxQuantity;
    return Row(
      children: [
        Text(
          context.l10n.quantity,
          style: TextStyle(
            fontSize: 15,
            fontWeight: FontWeight.w700,
            color: p.text,
          ),
        ),
        const Spacer(),
        QuantityControl(quantity: quantity, onChanged: onChanged, max: limit),
      ],
    );
  }
}
