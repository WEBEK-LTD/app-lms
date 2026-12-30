import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/models/models.dart';
import '../../../core/data/paged_controller.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../data/realty_api.dart';
import '../widgets/realty_widgets.dart';

/// 310 Finding a home: by words, for sale or rent, and in a sheet by its
/// kind, place, rooms and price.
class RealtySearchScreen extends ConsumerStatefulWidget {
  const RealtySearchScreen({super.key});

  @override
  ConsumerState<RealtySearchScreen> createState() => _RealtySearchScreenState();
}

class _RealtySearchScreenState extends ConsumerState<RealtySearchScreen> {
  RealtyQuery _query = const RealtyQuery();
  final _text = TextEditingController();
  Timer? _typing;

  @override
  void dispose() {
    _typing?.cancel();
    _text.dispose();
    super.dispose();
  }

  void _set(RealtyQuery next) => setState(() => _query = next);

  Future<void> _filter(RealtyFilters filters) async {
    final next = await showModalBottomSheet<RealtyQuery>(
      context: context,
      useRootNavigator: true,
      isScrollControlled: true,
      useSafeArea: true,
      backgroundColor: context.palette.background,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(realtyPanel)),
      ),
      builder: (_) => _FilterSheet(query: _query, filters: filters),
    );
    if (next != null && mounted) _set(next);
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final found = ref.watch(realtySearchProvider(_query));
    final filters =
        ref.watch(realtyFrontProvider).value?.filters ?? const RealtyFilters();
    final wide = MediaQuery.sizeOf(context).width >= 700;
    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: NotificationListener<ScrollNotification>(
          onNotification: (n) {
            if (n.metrics.axis == Axis.vertical &&
                n.metrics.extentAfter < 700) {
              ref.read(realtySearchProvider(_query).notifier).loadMore();
            }
            return false;
          },
          child: CustomScrollView(
            keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
            slivers: [
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(20, 16, 20, 0),
                sliver: SliverToBoxAdapter(
                  child: Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: _text,
                          textInputAction: TextInputAction.search,
                          decoration: InputDecoration(
                            hintText: l10n.realtySearchHint,
                            prefixIcon: const Padding(
                              padding: EdgeInsetsDirectional.only(
                                start: 14,
                                end: 8,
                              ),
                              child: AppIcon(AppIcons.search),
                            ),
                          ),
                          onChanged: (v) {
                            _typing?.cancel();
                            _typing = Timer(
                              const Duration(milliseconds: 350),
                              () => _set(_query.copyWith(text: v)),
                            );
                          },
                        ),
                      ),
                      const SizedBox(width: 10),
                      Badge(
                        isLabelVisible: _query.choices > 0,
                        label: Text('${_query.choices}'),
                        backgroundColor: p.primary,
                        textColor: p.onPrimary,
                        child: SquareIconButton(
                          icon: AppIcons.filters,
                          label: l10n.realtyFilters,
                          size: 56,
                          radius: 22,
                          bordered: false,
                          background: p.surface,
                          onPressed: () => _filter(filters),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              if (filters.sale && filters.rent)
                SliverPadding(
                  padding: const EdgeInsets.only(top: 14),
                  sliver: SliverToBoxAdapter(
                    child: ChipRow(
                      children: [
                        for (final (value, label) in [
                          (null, l10n.realtyAny),
                          ('sale', l10n.realtyForSale),
                          ('rent', l10n.realtyForRent),
                        ])
                          CalmChip(
                            label: label,
                            selected: _query.purpose == value,
                            onTap: () =>
                                _set(_query.copyWith(purpose: () => value)),
                          ),
                      ],
                    ),
                  ),
                ),
              ..._results(context, found, wide),
              SliverToBoxAdapter(child: SizedBox(height: endRoom(context, 24))),
            ],
          ),
        ),
      ),
    );
  }

  List<Widget> _results(
    BuildContext context,
    PagedState<RealtyUnit> found,
    bool wide,
  ) {
    final l10n = context.l10n;
    if (found.isInitialLoading) {
      return const [
        SliverFillRemaining(hasScrollBody: false, child: LoadingView()),
      ];
    }
    if (found.error != null && found.items.isEmpty) {
      return [
        SliverFillRemaining(
          hasScrollBody: false,
          child: ErrorView(
            error: found.error!,
            onRetry: () =>
                ref.read(realtySearchProvider(_query).notifier).refresh(),
          ),
        ),
      ];
    }
    if (found.items.isEmpty) {
      return [
        SliverFillRemaining(
          hasScrollBody: false,
          child: MessageView(
            icon: AppIcons.search,
            title: l10n.realtyNothing,
            message: l10n.realtyNothingText,
            actionLabel: l10n.realtyClear,
            onAction: () {
              _text.clear();
              _set(const RealtyQuery());
            },
          ),
        ),
      ];
    }
    return [
      SliverPadding(
        padding: const EdgeInsets.fromLTRB(20, 18, 20, 0),
        sliver: wide
            ? SliverGrid.builder(
                gridDelegate: SliverGridDelegateWithMaxCrossAxisExtent(
                  maxCrossAxisExtent: 380,
                  // The picture, and the words as large as the phone writes them.
                  mainAxisExtent:
                      240 + MediaQuery.textScalerOf(context).scale(210),
                  mainAxisSpacing: 16,
                  crossAxisSpacing: 16,
                ),
                itemCount: found.items.length,
                itemBuilder: (_, i) => UnitCard(unit: found.items[i]),
              )
            : SliverList.separated(
                itemCount: found.items.length,
                separatorBuilder: (_, _) => const SizedBox(height: 16),
                itemBuilder: (_, i) => UnitCard(unit: found.items[i]),
              ),
      ),
      if (found.loading) const SliverToBoxAdapter(child: LoadingMore()),
    ];
  }
}

class _FilterSheet extends ConsumerStatefulWidget {
  const _FilterSheet({required this.query, required this.filters});

  final RealtyQuery query;
  final RealtyFilters filters;

  @override
  ConsumerState<_FilterSheet> createState() => _FilterSheetState();
}

class _FilterSheetState extends ConsumerState<_FilterSheet> {
  late RealtyQuery _q = widget.query;

  /// A price a person would say, at or over [cents]: 5,400,000 → 5,500,000.
  static int _round(double cents) {
    var step = 100;
    while (step * 100 <= cents) {
      step *= 10;
    }
    return (cents / (step * 5)).ceil() * step * 5;
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final f = widget.filters;
    final currency = ref.watch(realtyConfigProvider).currency;
    final total = ref.watch(realtySearchProvider(_q));
    final prices = {
      if (f.minPrice != null && f.maxPrice != null && f.maxPrice! > f.minPrice!)
        for (final t in [0.15, 0.3, 0.5, 0.75])
          _round(f.minPrice! + (f.maxPrice! - f.minPrice!) * t),
    };

    Widget choices<T>(
      String title,
      T? chosen,
      Iterable<(T, String)> options,
      void Function(T? value) pick,
    ) => Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(22, 22, 22, 10),
          child: Text(
            title,
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w700,
              color: p.text,
            ),
          ),
        ),
        ChipRow(
          padding: 22,
          children: [
            CalmChip(
              label: l10n.realtyAny,
              selected: chosen == null,
              onTap: () => setState(() => pick(null)),
            ),
            for (final (value, label) in options)
              CalmChip(
                label: label,
                selected: chosen == value,
                onTap: () => setState(() => pick(value)),
              ),
          ],
        ),
      ],
    );

    return SingleChildScrollView(
      padding: EdgeInsets.only(
        bottom: 22 + MediaQuery.paddingOf(context).bottom,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(22, 20, 14, 0),
            child: Row(
              children: [
                Expanded(
                  child: Text(
                    l10n.realtyFilters,
                    style: TextStyle(
                      fontSize: 26,
                      fontWeight: FontWeight.w700,
                      color: p.text,
                    ),
                  ),
                ),
                TextButton(
                  onPressed: () => setState(
                    () => _q = RealtyQuery(text: _q.text, purpose: _q.purpose),
                  ),
                  child: Text(l10n.realtyClear),
                ),
              ],
            ),
          ),
          if (prices.isNotEmpty)
            choices<int>(l10n.realtyBudget, _q.maxPrice, [
              for (final c in prices)
                (c, l10n.realtyUpTo(realtyMoney(l10n, c, currency))),
            ], (v) => _q = _q.copyWith(maxPrice: () => v)),
          if (f.bedrooms > 1)
            choices<int>(l10n.realtyBedroomsLabel, _q.bedrooms, [
              for (var n = 1; n <= f.bedrooms && n <= 6; n++)
                (n, l10n.realtyAtLeast(n)),
            ], (v) => _q = _q.copyWith(bedrooms: () => v)),
          if (f.types.length > 1)
            choices<String>(l10n.realtyKind, _q.type, [
              for (final t in f.types) (t, t),
            ], (v) => _q = _q.copyWith(type: () => v)),
          if (f.cities.length > 1)
            choices<String>(l10n.realtyLocation, _q.city, [
              for (final c in f.cities) (c, c),
            ], (v) => _q = _q.copyWith(city: () => v)),
          const SizedBox(height: 22),
          ChipRow(
            padding: 22,
            children: [
              for (final (sort, label) in [
                (RealtySort.newest, l10n.sortNewest),
                (RealtySort.priceLow, l10n.sortPriceLowHigh),
                (RealtySort.priceHigh, l10n.sortPriceHighLow),
                (RealtySort.area, l10n.realtySortArea),
              ])
                CalmChip(
                  label: label,
                  selected: _q.sort == sort,
                  onTap: () => setState(() => _q = _q.copyWith(sort: sort)),
                ),
            ],
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(22, 26, 22, 0),
            child: PrimaryButton(
              label: l10n.realtyShowHomes(total.count),
              loading: total.isInitialLoading,
              onPressed: () => Navigator.pop(context, _q),
            ),
          ),
        ],
      ),
    );
  }
}
