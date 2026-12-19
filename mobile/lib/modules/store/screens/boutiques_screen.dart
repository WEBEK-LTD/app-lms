import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/api/yallapp_api.dart';
import '../../../core/data/paged_controller.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/routing/paths.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../../shared/account/account_scaffold.dart';
import '../data/store_providers.dart';
import '../widgets/boutique_widgets.dart';
import '../widgets/product_widgets.dart';
import '../widgets/quick_add.dart';
import '../widgets/shop_features.dart';
import 'shop_screen.dart' show chooseProductOrder, orderLabels;

/// 289 The store's boutiques: a card each (its cover, logo, name, area,
/// rating and products), in the owner's order.
class BoutiquesScreen extends ConsumerWidget {
  const BoutiquesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final vendors = ref.watch(storeVendorsProvider);
    Widget scrollable(Widget child) =>
        ListView(children: [SizedBox(height: 420, child: child)]);
    final Widget body = switch (vendors) {
      AsyncData(:final value) when value.isEmpty => scrollable(
        MessageView(
          icon: AppIcons.shop,
          title: l10n.boutiquesEmptyTitle,
          message: l10n.boutiquesEmptyMessage,
        ),
      ),
      AsyncData(:final value) => LayoutBuilder(
        builder: (context, box) {
          const gap = 12.0;
          // A column on a phone; two or three on a tablet.
          final columns = ((box.maxWidth - 40) / 360).ceil().clamp(1, 3);
          final rows = (value.length + columns - 1) ~/ columns;
          return ListView.builder(
            key: const ValueKey('boutiques-list'),
            padding: EdgeInsets.fromLTRB(20, 8, 20, endRoom(context, 20)),
            itemCount: rows,
            itemBuilder: (context, row) => Padding(
              padding: EdgeInsets.only(top: row == 0 ? 0 : gap),
              child: IntrinsicHeight(
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    for (var c = 0; c < columns; c++) ...[
                      if (c > 0) const SizedBox(width: gap),
                      Expanded(
                        child: row * columns + c < value.length
                            ? BoutiqueCard(
                                vendor: value[row * columns + c],
                                coverHeight: 140,
                              )
                            : const SizedBox.shrink(),
                      ),
                    ],
                  ],
                ),
              ),
            ),
          );
        },
      ),
      AsyncError(:final error) => scrollable(
        ErrorView(
          error: error,
          onRetry: () => ref.invalidate(storeVendorsProvider),
        ),
      ),
      _ => SkeletonList(label: l10n.boutiquesLoading),
    };
    return AccountScaffold(
      title: l10n.boutiquesTitle,
      scrollable: false,
      child: RefreshIndicator(
        onRefresh: () => ref.refresh(storeVendorsProvider.future),
        child: body,
      ),
    );
  }
}

/// 289 A boutique: its cover, logo, name, area, rating, what it says about
/// itself and its products, sorted and filtered as the shop's.
class BoutiqueScreen extends ConsumerStatefulWidget {
  const BoutiqueScreen({super.key, required this.vendorId});

  final int vendorId;

  @override
  ConsumerState<BoutiqueScreen> createState() => _BoutiqueScreenState();
}

class _BoutiqueScreenState extends ConsumerState<BoutiqueScreen> {
  late ProductQuery _query = ProductQuery(vendor: widget.vendorId);

  @override
  void didUpdateWidget(BoutiqueScreen old) {
    super.didUpdateWidget(old);
    if (old.vendorId != widget.vendorId) {
      _query = ProductQuery(vendor: widget.vendorId);
    }
  }

  Future<void> _chooseOrder() async {
    final chosen = await chooseProductOrder(context, _query.orderBy);
    if (chosen != null && mounted) {
      setState(() => _query = _query.copyWith(orderBy: chosen));
    }
  }

  Future<void> _chooseFilters(ShopFilters filters) async {
    final chosen = await showListingFilters(
      context,
      filters: filters,
      current: _query.filters,
    );
    if (chosen != null && mounted) {
      setState(() => _query = _query.copyWith(filters: chosen));
    }
  }

  Future<void> _refresh() {
    ref.invalidate(storeVendorProvider(widget.vendorId));
    return ref.read(productsProvider(_query).notifier).refresh();
  }

  @override
  Widget build(BuildContext context) {
    final vendor = ref.watch(storeVendorProvider(widget.vendorId));
    return switch (vendor) {
      AsyncData(:final value) => _page(context, value),
      AsyncError(:final error) => Scaffold(
        appBar: AppBar(leading: const AppBarBackButton()),
        body: ErrorView(
          error: error,
          onRetry: () => ref.invalidate(storeVendorProvider(widget.vendorId)),
        ),
      ),
      _ => Scaffold(
        appBar: AppBar(leading: const AppBarBackButton()),
        body: SkeletonDetail(label: context.l10n.boutiquesLoading),
      ),
    };
  }

  Widget _page(BuildContext context, StoreVendor vendor) {
    final p = context.palette;
    final l10n = context.l10n;
    final state = ref.watch(productsProvider(_query));
    final controller = ref.read(productsProvider(_query).notifier);
    // 289 The boutique's own listing filters (none on an older server).
    final listing =
        ref.watch(boutiqueFiltersProvider(widget.vendorId)).value ??
        ShopFilters.none;
    const logo = 76.0;
    final cover = vendor.coverUrl != null ? 200.0 : 120.0;
    return Scaffold(
      backgroundColor: p.background,
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: NotificationListener<ScrollNotification>(
          onNotification: (n) {
            if (n.metrics.extentAfter < 600) controller.loadMore();
            return false;
          },
          child: CustomScrollView(
            key: ValueKey('boutique-${vendor.id}'),
            slivers: [
              SliverAppBar(
                pinned: true,
                expandedHeight: cover,
                backgroundColor: p.surface,
                leading: const AppBarBackButton(),
                flexibleSpace: FlexibleSpaceBar(
                  background: Stack(
                    fit: StackFit.expand,
                    children: [
                      AppNetworkImage(
                        url: vendor.coverUrl,
                        seed: vendor.id,
                        placeholderIcon: AppIcons.shop,
                      ),
                      const HeroScrim(),
                    ],
                  ),
                ),
              ),
              SliverPadding(
                padding: readablePadding(context, top: 16),
                sliver: SliverToBoxAdapter(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.center,
                        children: [
                          BoutiqueLogo(
                            name: vendor.name,
                            url: vendor.logoUrl,
                            size: logo,
                            ring: 3,
                          ),
                          const SizedBox(width: 14),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Semantics(
                                  header: true,
                                  child: Text(
                                    vendor.name,
                                    key: const ValueKey('boutique-name'),
                                    style: TextStyle(
                                      fontSize: 22,
                                      fontWeight: FontWeight.w800,
                                      height: 1.25,
                                      color: p.text,
                                    ),
                                  ),
                                ),
                                if (vendor.area != null) ...[
                                  const SizedBox(height: 4),
                                  Row(
                                    children: [
                                      AppIcon(
                                        AppIcons.location,
                                        size: 16,
                                        color: p.textSecondary,
                                      ),
                                      const SizedBox(width: 4),
                                      Expanded(
                                        child: Text(
                                          vendor.area!,
                                          style: TextStyle(
                                            fontSize: 13,
                                            color: p.textSecondary,
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                ],
                                const SizedBox(height: 6),
                                Wrap(
                                  spacing: 12,
                                  runSpacing: 4,
                                  crossAxisAlignment: WrapCrossAlignment.center,
                                  children: [
                                    // 289 No gap before the count without a rating.
                                    if (vendor.rating != null &&
                                        vendor.ratingCount > 0)
                                      BoutiqueRating(vendor: vendor),
                                    Text(
                                      l10n.boutiqueProductCount(
                                        vendor.productCount,
                                      ),
                                      key: const ValueKey(
                                        'boutique-product-count',
                                      ),
                                      style: TextStyle(
                                        fontSize: 13,
                                        color: p.textSecondary,
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                      if (vendor.description != null) ...[
                        const SizedBox(height: 14),
                        Text(
                          vendor.description!,
                          key: const ValueKey('boutique-description'),
                          style: TextStyle(
                            fontSize: 14,
                            height: 1.5,
                            color: p.textBody,
                          ),
                        ),
                      ],
                      const SizedBox(height: 16),
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              l10n.sortBy(orderLabels[_query.orderBy]!),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w600,
                                color: p.textSecondary,
                              ),
                            ),
                          ),
                          if (listing.any) ...[
                            SquareIconButton(
                              key: const ValueKey('boutique-filters-button'),
                              icon: AppIcons.filters,
                              label: _query.filterCount > 0
                                  ? l10n.filtersActive(_query.filterCount)
                                  : l10n.filters,
                              size: 44,
                              badge: _query.filterCount > 0,
                              radius: context.shapes.button,
                              onPressed: () => _chooseFilters(listing),
                            ),
                            const SizedBox(width: 8),
                          ],
                          SquareIconButton(
                            key: const ValueKey('boutique-sort-button'),
                            icon: AppIcons.sort,
                            label: l10n.sortBy(orderLabels[_query.orderBy]!),
                            size: 44,
                            radius: context.shapes.button,
                            onPressed: _chooseOrder,
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                    ],
                  ),
                ),
              ),
              ..._products(context, state, controller),
              SliverPadding(
                padding: EdgeInsets.only(bottom: endRoom(context, 24)),
              ),
            ],
          ),
        ),
      ),
    );
  }

  List<Widget> _products(
    BuildContext context,
    PagedState<ProductSummary> state,
    ProductsController controller,
  ) {
    final l10n = context.l10n;
    final error = state.error;
    if (state.isInitialLoading) {
      return [
        SliverToBoxAdapter(
          child: SizedBox(
            height: 420,
            child: SkeletonList(
              layout: SkeletonLayout.grid,
              label: l10n.loadingProducts,
            ),
          ),
        ),
      ];
    }
    if (error != null && state.items.isEmpty) {
      return [
        SliverToBoxAdapter(
          child: SizedBox(
            height: 320,
            child: ErrorView(error: error, onRetry: controller.retry),
          ),
        ),
      ];
    }
    if (state.isEmpty) {
      final filtered = _query.filters.isNotEmpty;
      return [
        SliverToBoxAdapter(
          child: SizedBox(
            height: 320,
            child: MessageView(
              icon: AppIcons.bag,
              title: l10n.boutiqueNoProductsTitle,
              message: l10n.boutiqueNoProductsMessage,
              actionLabel: filtered ? l10n.clearFilters : null,
              onAction: filtered
                  ? () => setState(
                      () => _query = _query.copyWith(filters: const {}),
                    )
                  : null,
            ),
          ),
        ),
      ];
    }
    final items = state.items;
    return [
      SliverLayoutBuilder(
        builder: (context, box) {
          const gap = 12.0;
          final columns = ((box.crossAxisExtent - 40) / 220).ceil().clamp(2, 6);
          return SliverPadding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            // Row by row, each row as tall as its fullest card (as the
            // shop's grid).
            sliver: SliverList.builder(
              itemCount: (items.length + columns - 1) ~/ columns,
              itemBuilder: (context, row) => Padding(
                padding: EdgeInsets.only(top: row == 0 ? 0 : gap),
                child: IntrinsicHeight(
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      for (var c = 0; c < columns; c++) ...[
                        if (c > 0) const SizedBox(width: gap),
                        Expanded(
                          child: row * columns + c < items.length
                              ? ProductCard(
                                  product: items[row * columns + c],
                                  fill: true,
                                  quickAdd: quickAddShown(ref),
                                  onTap: () => context.push(
                                    Paths.product(items[row * columns + c].id),
                                  ),
                                )
                              : const SizedBox.shrink(),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
            ),
          );
        },
      ),
      if (state.hasMore && error == null)
        SliverPadding(
          padding: const EdgeInsets.symmetric(horizontal: 20),
          sliver: SliverToBoxAdapter(
            child: LoadingMore(label: l10n.loadingMoreProducts),
          ),
        ),
    ];
  }
}
