import 'dart:async';

import 'package:flutter/foundation.dart' show mapEquals;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/api/yallapp_api.dart';
import '../../../core/data/paged_controller.dart';
import '../../../core/routing/paths.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../data/store_providers.dart';
import '../widgets/flower_card.dart';
import '../widgets/product_widgets.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/l10n/vertical_wording.dart';
import '../widgets/quick_add.dart';
import '../widgets/shop_features.dart';

Map<ProductOrder, String> get orderLabels => {
  ProductOrder.newest: currentL10n.sortNewest,
  ProductOrder.popular: currentL10n.sortBestSelling,
  ProductOrder.rating: currentL10n.sortTopRated,
  ProductOrder.priceAsc: currentL10n.sortPriceLowHigh,
  ProductOrder.priceDesc: currentL10n.sortPriceHighLow,
  ProductOrder.title: currentL10n.sortName,
};

ProductOrder? productOrderFrom(String? wire) => switch (wire) {
  'newest' => ProductOrder.newest,
  'popular' => ProductOrder.popular,
  'rating' => ProductOrder.rating,
  'price_asc' => ProductOrder.priceAsc,
  'price_desc' => ProductOrder.priceDesc,
  'title' => ProductOrder.title,
  _ => null,
};

/// The sort sheet: the orders, the [current] one ticked; null when closed.
/// 289 A boutique's products are sorted with it too.
Future<ProductOrder?> chooseProductOrder(
  BuildContext context,
  ProductOrder current,
) {
  final p = context.palette;
  return showModalBottomSheet<ProductOrder>(
    context: context,
    backgroundColor: p.surface,
    showDragHandle: true,
    // 158 Its last choices scroll into reach on a short phone or with a
    // large font (the sheet is at most 9/16 of the screen).
    builder: (context) => SafeArea(
      child: SingleChildScrollView(
        key: const ValueKey('sort-sheet'),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            for (final entry in orderLabels.entries)
              ListTile(
                key: ValueKey('sort-${entry.key.name}'),
                title: Text(entry.value, style: TextStyle(color: p.text)),
                trailing: entry.key == current
                    ? AppIcon(AppIcons.check, color: p.text)
                    : null,
                onTap: () => Navigator.of(context).pop(entry.key),
              ),
          ],
        ),
      ),
    ),
  );
}

/// The Shop tab: search, categories, sale filter, sort and the product grid.
class ShopScreen extends ConsumerStatefulWidget {
  const ShopScreen({
    super.key,
    this.initialCategory,
    this.initialOnSale = false,
    this.initialOrder,
    this.initialFilters = const {},
  });

  /// 212 The listing filters it opens with (a Studio filter element's).
  final Map<String, String> initialFilters;

  final int? initialCategory;
  final bool initialOnSale;
  final ProductOrder? initialOrder;

  @override
  ConsumerState<ShopScreen> createState() => _ShopScreenState();
}

class _ShopScreenState extends ConsumerState<ShopScreen> {
  late ProductQuery _query;
  final _search = TextEditingController();
  final _focus = FocusNode();

  /// 158 The filters' row, back at its start when a filter changes.
  final _filtersRow = ScrollController();
  Timer? _debounce;

  @override
  void initState() {
    super.initState();
    // 147 The search opens without its keyboard: it comes up only when
    // the customer taps the field (a tab or a page around this screen
    // asked for it by itself).
    _query = _initial();
  }

  ProductQuery _initial() => ProductQuery(
    category: widget.initialCategory,
    onSale: widget.initialOnSale,
    orderBy: widget.initialOrder ?? ProductOrder.newest,
    filters: widget.initialFilters,
  );

  @override
  void didUpdateWidget(ShopScreen old) {
    super.didUpdateWidget(old);
    // Links from Home (a category, the sale list) arrive as new parameters.
    if (old.initialCategory != widget.initialCategory ||
        old.initialOnSale != widget.initialOnSale ||
        old.initialOrder != widget.initialOrder ||
        !mapEquals(old.initialFilters, widget.initialFilters)) {
      _search.clear();
      setState(() => _query = _initial());
    }
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _search.dispose();
    _focus.dispose();
    _filtersRow.dispose();
    super.dispose();
  }

  void _onSearch(String text) {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 400), () {
      if (mounted) setState(() => _query = _query.copyWith(search: text));
    });
  }

  Future<void> _chooseOrder() async {
    final chosen = await chooseProductOrder(context, _query.orderBy);
    if (chosen != null && mounted) {
      setState(() => _query = _query.copyWith(orderBy: chosen));
    }
  }

  /// Whether a filter is on (a category, On sale or words searched; 212
  /// the listing filters).
  bool get _filtered =>
      _query.category != null ||
      _query.onSale ||
      _query.filters.isNotEmpty ||
      (_query.search ?? '').trim().isNotEmpty;

  /// 212 The listing filters' sheet: sizes, colours, price and brands.
  Future<void> _chooseFilters(ShopFilters filters) async {
    final chosen = await showListingFilters(
      context,
      filters: filters,
      current: _query.filters,
    );
    if (chosen != null && mounted) _filter(_query.copyWith(filters: chosen));
  }

  /// 158 Every filter off, the order kept.
  void _clearFilters() {
    _debounce?.cancel();
    _search.clear();
    _filter(
      _query.copyWith(
        clearCategory: true,
        onSale: false,
        search: '',
        filters: const {},
      ),
    );
  }

  /// 158 A filter changed: the row goes back to its start, where the
  /// filters that are on now are.
  void _filter(ProductQuery query) {
    setState(() => _query = query);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted || !_filtersRow.hasClients) return;
      if (MediaQuery.disableAnimationsOf(context)) {
        _filtersRow.jumpTo(0);
      } else {
        _filtersRow.animateTo(
          0,
          duration: const Duration(milliseconds: 250),
          curve: Curves.easeOut,
        );
      }
    });
  }

  /// 313 The greenhouse's index: a line for each product.
  bool _index = false;

  void _submit(String text) {
    _debounce?.cancel();
    setState(() => _query = _query.copyWith(search: text));
  }

  Widget _chip({
    required Key key,
    required String label,
    required bool selected,
    required VoidCallback onTap,
  }) => shopLookOf(ref) == null
      ? PillChip(key: key, label: label, selected: selected, onTap: onTap)
      : _FlowerChip(key: key, label: label, selected: selected, onTap: onTap);

  (bool, Widget) _allChip(BuildContext context) {
    final on = _query.category == null && !_query.onSale;
    return (
      on,
      _chip(
        key: const ValueKey('shop-filter-all'),
        label: context.l10n.filterAll,
        selected: on,
        onTap: () =>
            _filter(_query.copyWith(clearCategory: true, onSale: false)),
      ),
    );
  }

  /// On sale and the categories, each with whether it is on.
  List<(bool, Widget)> _chips(
    BuildContext context,
    List<ProductCategory> categories,
  ) => [
    (
      _query.onSale,
      _chip(
        key: const ValueKey('shop-filter-sale'),
        label: context.l10n.onSale,
        selected: _query.onSale,
        onTap: () => _filter(_query.copyWith(onSale: !_query.onSale)),
      ),
    ),
    for (final c in categories)
      (
        _query.category == c.id,
        _chip(
          key: ValueKey('shop-filter-category-${c.id}'),
          label: c.name,
          selected: _query.category == c.id,
          onTap: () => _filter(
            _query.category == c.id
                ? _query.copyWith(clearCategory: true)
                : _query.copyWith(category: c.id),
          ),
        ),
      ),
  ];

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final categories = ref.watch(productCategoriesProvider).value ?? const [];
    final filters = _chips(context, categories);
    final state = ref.watch(productsProvider(_query));
    final controller = ref.read(productsProvider(_query).notifier);
    // 212 What this listing can be filtered by (none on an older server).
    final listing =
        ref
            .watch(
              shopFiltersProvider((
                category: _query.category,
                search: _query.search,
              )),
            )
            .value ??
        ShopFilters.none;
    final look = shopLookOf(ref);

    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (look != null)
              _FlowerSearch(
                controller: _search,
                focusNode: _focus,
                onChanged: _onSearch,
                onSubmitted: _submit,
                filters: _query.filterCount,
                onFilters: listing.any ? () => _chooseFilters(listing) : null,
              )
            else
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 16, 20, 10),
                child: Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _search,
                        focusNode: _focus,
                        textInputAction: TextInputAction.search,
                        onChanged: _onSearch,
                        onSubmitted: _submit,
                        decoration: InputDecoration(
                          hintText: context.words.searchProducts,
                          prefixIcon: AppIcon(
                            AppIcons.search,
                            size: 20,
                            color: p.textSecondary,
                          ),
                        ),
                      ),
                    ),
                    if (listing.any) ...[
                      const SizedBox(width: 10),
                      SquareIconButton(
                        key: const ValueKey('shop-filters-button'),
                        icon: AppIcons.filters,
                        label: _query.filterCount > 0
                            ? context.l10n.filtersActive(_query.filterCount)
                            : context.l10n.filters,
                        size: 50,
                        badge: _query.filterCount > 0,
                        radius: context.shapes.button,
                        onPressed: () => _chooseFilters(listing),
                      ),
                    ],
                    const SizedBox(width: 10),
                    SquareIconButton(
                      icon: AppIcons.sort,
                      label: context.l10n.sortBy(orderLabels[_query.orderBy]!),
                      size: 50,
                      radius: context.shapes.button,
                      onPressed: _chooseOrder,
                    ),
                  ],
                ),
              ),
            SizedBox(
              height: chipRowHeight(context),
              child: ListView(
                key: const ValueKey('shop-filters'),
                controller: _filtersRow,
                scrollDirection: Axis.horizontal,
                padding: EdgeInsets.symmetric(
                  horizontal: look == null ? 20 : 16,
                ),
                // 158 The filters that are on come first, after All, so
                // they stay in sight: "On sale" stayed on, scrolled out of
                // view, and a category then showed no products.
                children: [
                  for (final (i, chip) in [
                    _allChip(context),
                    ...filters.where((c) => c.$1),
                    ...filters.where((c) => !c.$1),
                  ].indexed) ...[if (i > 0) const SizedBox(width: 8), chip.$2],
                ],
              ),
            ),
            const SizedBox(height: 10),
            Expanded(
              child: RefreshIndicator(
                // 157 The shop's categories too, as the owner changed them.
                onRefresh: () {
                  ref.invalidate(productCategoriesProvider);
                  return controller.refresh();
                },
                child: _grid(context, state, controller),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _grid(
    BuildContext context,
    PagedState<ProductSummary> state,
    ProductsController controller,
  ) {
    final error = state.error;
    if (state.isInitialLoading) {
      return SkeletonList(
        layout: SkeletonLayout.grid,
        label: context.words.loadingProducts,
      );
    }
    if (error != null && state.items.isEmpty) {
      return ListView(
        children: [
          SizedBox(
            height: 400,
            child: ErrorView(error: error, onRetry: controller.retry),
          ),
        ],
      );
    }
    if (state.isEmpty) {
      return ListView(
        children: [
          SizedBox(
            height: 400,
            child: MessageView(
              icon: AppIcons.search,
              title: context.words.noProductsTitle,
              message: context.words.noProductsMessage,
              // 158 Nothing with these filters: take them off in one tap.
              actionLabel: _filtered ? context.l10n.clearFilters : null,
              onAction: _filtered ? _clearFilters : null,
            ),
          ),
        ],
      );
    }
    final items = state.items;
    final look = shopLookOf(ref);
    final side = look == null ? 20.0 : 16.0;
    return NotificationListener<ScrollNotification>(
      onNotification: (n) {
        if (n.metrics.extentAfter < 600) controller.loadMore();
        return false;
      },
      child: LayoutBuilder(
        builder: (context, box) {
          const gap = 12.0;
          final width = box.maxWidth - side * 2;
          final columns = (width / 220).ceil().clamp(2, 6);
          return CustomScrollView(
            slivers: [
              if (look != null)
                SliverToBoxAdapter(
                  child: _FlowerHead(
                    count: state.count,
                    order: orderLabels[_query.orderBy]!,
                    onOrder: _chooseOrder,
                    index: look.style == ShopLookStyle.glass ? _index : null,
                    onIndex: (v) => setState(() => _index = v),
                  ),
                ),
              if (_index && look?.style == ShopLookStyle.glass)
                SliverPadding(
                  padding: EdgeInsets.symmetric(horizontal: side + 2),
                  sliver: SliverList.builder(
                    key: const ValueKey('shop-index'),
                    itemCount: items.length,
                    itemBuilder: (context, i) => FlowerIndexRow(
                      product: items[i],
                      number: i + 1,
                      label: productCardLabel(items[i]),
                      onTap: () => context.push(Paths.product(items[i].id)),
                    ),
                  ),
                )
              else
                SliverPadding(
                  padding: EdgeInsets.fromLTRB(side, 4, side, 0),
                  // 193 Row by row, each row as tall as its fullest card: no
                  // empty band in a card (one fixed height for every cell, made
                  // for the fullest card, left one between name and price).
                  sliver: SliverList.builder(
                    itemCount: (items.length + columns - 1) ~/ columns,
                    itemBuilder: (context, row) => Padding(
                      padding: EdgeInsets.only(
                        top: row == 0
                            ? 0
                            : look?.style == ShopLookStyle.petal ||
                                  look?.style == ShopLookStyle.arch
                            ? 18
                            : gap,
                      ),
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
                                          Paths.product(
                                            items[row * columns + c].id,
                                          ),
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
                ),
              // 158 The next page's spinner across the grid, in its middle
              // (it was a cell of the grid, in one column).
              if (state.hasMore && error == null)
                SliverPadding(
                  padding: const EdgeInsets.symmetric(horizontal: 20),
                  sliver: SliverToBoxAdapter(
                    child: LoadingMore(label: context.l10n.loadingMoreProducts),
                  ),
                ),
              // 158 The last row clear of a tab bar over the screen.
              SliverPadding(
                padding: EdgeInsets.only(bottom: endRoom(context, 24)),
              ),
            ],
          );
        },
      ),
    );
  }
}

/// 313 The flower looks' search: one white capsule, the filters its dark end.
class _FlowerSearch extends StatelessWidget {
  const _FlowerSearch({
    required this.controller,
    required this.focusNode,
    required this.onChanged,
    required this.onSubmitted,
    required this.filters,
    required this.onFilters,
  });

  final TextEditingController controller;
  final FocusNode focusNode;
  final ValueChanged<String> onChanged;
  final ValueChanged<String> onSubmitted;

  /// How many are on.
  final int filters;

  /// Null: nothing to filter by.
  final VoidCallback? onFilters;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 10),
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: p.surface,
          borderRadius: BorderRadius.circular(99),
          border: p.isDark ? Border.all(color: p.border) : null,
          boxShadow: p.isDark
              ? null
              : const [
                  BoxShadow(
                    color: Color(0x12000000),
                    blurRadius: 20,
                    offset: Offset(0, 6),
                  ),
                ],
        ),
        child: Row(
          children: [
            Expanded(
              child: TextField(
                controller: controller,
                focusNode: focusNode,
                textInputAction: TextInputAction.search,
                onChanged: onChanged,
                onSubmitted: onSubmitted,
                decoration: InputDecoration(
                  hintText: context.words.searchProducts,
                  filled: false,
                  border: InputBorder.none,
                  enabledBorder: InputBorder.none,
                  focusedBorder: InputBorder.none,
                  contentPadding: const EdgeInsets.symmetric(vertical: 15),
                  prefixIcon: AppIcon(
                    AppIcons.search,
                    size: 20,
                    color: p.textSecondary,
                  ),
                ),
              ),
            ),
            if (onFilters != null)
              Padding(
                padding: const EdgeInsets.all(5),
                child: Material(
                  color: p.text,
                  shape: const StadiumBorder(),
                  child: InkWell(
                    key: const ValueKey('shop-filters-button'),
                    customBorder: const StadiumBorder(),
                    onTap: onFilters,
                    child: ConstrainedBox(
                      constraints: const BoxConstraints(minHeight: 44),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 16),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            AppIcon(
                              AppIcons.filters,
                              size: 17,
                              color: p.surface,
                            ),
                            const SizedBox(width: 7),
                            Text(
                              filters > 0
                                  ? '${context.l10n.filters} · $filters'
                                  : context.l10n.filters,
                              style: TextStyle(
                                fontSize: 13.5,
                                fontWeight: FontWeight.w600,
                                color: p.surface,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

/// 313 Over the products: the page's title and how many there are, the
/// order they are in, and the greenhouse's choice of cards or its index.
class _FlowerHead extends StatelessWidget {
  const _FlowerHead({
    required this.count,
    required this.order,
    required this.onOrder,
    required this.index,
    required this.onIndex,
  });

  final int count;
  final String order;
  final VoidCallback onOrder;

  /// Null: only cards.
  final bool? index;
  final ValueChanged<bool> onIndex;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    Widget view(bool on, IconData icon, String label, bool value) => Semantics(
      selected: on,
      child: IconButton(
        key: ValueKey('shop-view-${value ? 'index' : 'cards'}'),
        tooltip: label,
        onPressed: () => onIndex(value),
        style: IconButton.styleFrom(
          backgroundColor: on ? p.text : Colors.transparent,
          fixedSize: const Size.square(40),
        ),
        icon: AppIcon(icon, size: 18, color: on ? p.surface : p.textSecondary),
      ),
    );
    return Padding(
      padding: const EdgeInsets.fromLTRB(18, 8, 14, 14),
      child: Row(
        children: [
          Expanded(
            child: Text.rich(
              TextSpan(
                children: [
                  TextSpan(text: context.l10n.flowerShopTitle),
                  TextSpan(
                    text: '  $count',
                    style: TextStyle(
                      fontSize: index == null ? 15 : 13,
                      fontWeight: FontWeight.w600,
                      color: p.primary,
                    ),
                  ),
                ],
              ),
              style: TextStyle(
                fontSize: index == null ? 23 : 20,
                height: 1.3,
                fontWeight: FontWeight.w800,
                color: p.text,
              ),
            ),
          ),
          if (index case final on?)
            Container(
              margin: const EdgeInsetsDirectional.only(end: 4),
              decoration: BoxDecoration(
                color: p.surface,
                borderRadius: BorderRadius.circular(99),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  view(
                    !on,
                    AppIcons.gridView,
                    context.l10n.flowerViewCards,
                    false,
                  ),
                  view(on, AppIcons.list, context.l10n.flowerViewIndex, true),
                ],
              ),
            ),
          TextButton(
            key: const ValueKey('shop-sort'),
            onPressed: onOrder,
            style: TextButton.styleFrom(
              foregroundColor: p.text,
              padding: const EdgeInsets.symmetric(horizontal: 8),
            ),
            child: Semantics(
              label: context.l10n.sortBy(order),
              excludeSemantics: true,
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  AppIcon(AppIcons.sort, size: 16, color: p.text),
                  const SizedBox(width: 6),
                  ConstrainedBox(
                    constraints: const BoxConstraints(maxWidth: 96),
                    child: Text(
                      order,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w600,
                        color: p.text,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// 313 A filter of the flower looks: the one on in the page's ink.
class _FlowerChip extends StatelessWidget {
  const _FlowerChip({
    super.key,
    required this.label,
    required this.selected,
    required this.onTap,
  });

  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Semantics(
      button: true,
      selected: selected,
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 4),
        child: Material(
          color: selected ? p.text : p.surface.withValues(alpha: 0.7),
          shape: const StadiumBorder(),
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            onTap: onTap,
            child: ConstrainedBox(
              constraints: const BoxConstraints(minHeight: 40, minWidth: 48),
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 17),
                child: Center(
                  widthFactor: 1,
                  child: Text(
                    label,
                    style: TextStyle(
                      fontSize: 13.5,
                      fontWeight: FontWeight.w600,
                      color: selected ? p.surface : p.text,
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
