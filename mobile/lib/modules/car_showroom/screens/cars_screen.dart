import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/models/models.dart';
import '../../../core/data/paged_controller.dart';
import '../../../core/format/digits.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../data/showroom_providers.dart';
import '../widgets/showroom_widgets.dart';

/// 260 The showroom's cars: the search words, new, used or for rent, the
/// filters, the order and the cars, loading more as the person scrolls.
/// With [rentOnly], the Rent tab: the cars for rent alone.
class ShowroomCarsScreen extends ConsumerStatefulWidget {
  const ShowroomCarsScreen({
    super.key,
    this.rentOnly = false,
    this.listing,
    this.condition,
  });

  final bool rentOnly;

  /// Where the list starts (a Studio button's `?listing=rent`).
  final ShowroomListing? listing;
  final ShowroomCondition? condition;

  @override
  ConsumerState<ShowroomCarsScreen> createState() => _ShowroomCarsScreenState();
}

class _ShowroomCarsScreenState extends ConsumerState<ShowroomCarsScreen> {
  late ShowroomQuery _query = ShowroomQuery(
    listing: widget.rentOnly ? ShowroomListing.rent : widget.listing,
    condition: widget.rentOnly ? null : widget.condition,
  );
  final _search = TextEditingController();
  Timer? _debounce;

  @override
  void dispose() {
    _debounce?.cancel();
    _search.dispose();
    super.dispose();
  }

  void _onSearch(String text) {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 400), () {
      if (mounted) setState(() => _query = _query.copyWith(search: text));
    });
  }

  Future<void> _chooseSort(List<ShowroomSort> sorts) async {
    final p = context.palette;
    final l10n = context.l10n;
    final chosen = await showModalBottomSheet<ShowroomSort>(
      context: context,
      backgroundColor: p.surface,
      showDragHandle: true,
      builder: (context) => SafeArea(
        child: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              for (final sort in sorts)
                ListTile(
                  title: Text(
                    showroomSortLabel(l10n, sort),
                    style: TextStyle(color: p.text),
                  ),
                  trailing: sort == _query.sort
                      ? AppIcon(AppIcons.check, color: p.text)
                      : null,
                  onTap: () => Navigator.of(context).pop(sort),
                ),
            ],
          ),
        ),
      ),
    );
    if (chosen != null && mounted) {
      setState(() => _query = _query.copyWith(sort: chosen));
    }
  }

  Future<void> _openFilters(ShowroomFilters filters) async {
    final chosen = await showModalBottomSheet<ShowroomQuery>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      backgroundColor: context.palette.surface,
      builder: (context) =>
          ShowroomFiltersSheet(filters: filters, query: _query),
    );
    if (chosen != null && mounted) setState(() => _query = chosen);
  }

  /// All, new, used or for rent.
  void _choose(ShowroomListing? listing, ShowroomCondition? condition) =>
      setState(
        () => _query = _query.copyWith(
          listing: listing,
          clearListing: listing == null,
          condition: condition,
          clearCondition: condition == null,
        ),
      );

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final listing = widget.rentOnly ? ShowroomListing.rent : null;
    final filters = ref.watch(showroomFiltersProvider(listing)).value;
    final state = ref.watch(showroomCarsProvider(_query));
    final controller = ref.read(showroomCarsProvider(_query).notifier);
    final count = _query.filterCount;
    final title = widget.rentOnly
        ? l10n.showroomRentTitle
        : ref.watch(appConfigProvider).site.name;

    Widget chip(
      String label,
      ShowroomListing? listing,
      ShowroomCondition? condition,
    ) => Padding(
      padding: const EdgeInsetsDirectional.only(end: 8),
      child: PillChip(
        label: label,
        selected:
            _query.listing == listing &&
            (listing == ShowroomListing.rent || _query.condition == condition),
        onTap: () => _choose(listing, condition),
      ),
    );

    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ShowroomHeader(title: title),
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 10),
              child: Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _search,
                      textInputAction: TextInputAction.search,
                      onChanged: _onSearch,
                      onSubmitted: (text) {
                        _debounce?.cancel();
                        setState(() => _query = _query.copyWith(search: text));
                      },
                      decoration: InputDecoration(
                        hintText: l10n.showroomSearchHint,
                        prefixIcon: AppIcon(
                          AppIcons.search,
                          size: 20,
                          color: p.textSecondary,
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Badge(
                    isLabelVisible: count > 0,
                    label: Text('$count'),
                    backgroundColor: p.accent,
                    textColor: p.onAccent,
                    child: SquareIconButton(
                      icon: AppIcons.filters,
                      label: count > 0
                          ? l10n.filtersActive(count)
                          : l10n.filters,
                      size: 50,
                      radius: context.shapes.button,
                      onPressed: filters == null
                          ? null
                          : () => _openFilters(filters),
                    ),
                  ),
                  const SizedBox(width: 8),
                  SquareIconButton(
                    icon: AppIcons.sort,
                    label: l10n.sortBy(showroomSortLabel(l10n, _query.sort)),
                    size: 50,
                    radius: context.shapes.button,
                    onPressed: () =>
                        _chooseSort(filters?.sorts ?? ShowroomSort.values),
                  ),
                ],
              ),
            ),
            if (!widget.rentOnly)
              SizedBox(
                height: chipRowHeight(context),
                child: ListView(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(horizontal: 20),
                  children: [
                    chip(l10n.filterAll, null, null),
                    if (filters == null || filters.newCount > 0)
                      chip(
                        l10n.showroomNew,
                        ShowroomListing.sale,
                        ShowroomCondition.brandNew,
                      ),
                    if (filters == null || filters.usedCount > 0)
                      chip(
                        l10n.showroomUsed,
                        ShowroomListing.sale,
                        ShowroomCondition.used,
                      ),
                    if (filters == null || filters.rentCount > 0)
                      chip(l10n.showroomForRent, ShowroomListing.rent, null),
                  ],
                ),
              ),
            const SizedBox(height: 10),
            Expanded(
              child: RefreshIndicator(
                onRefresh: () async {
                  ref.invalidate(showroomFiltersProvider(listing));
                  await controller.refresh();
                },
                child: _results(context, state, controller),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _results(
    BuildContext context,
    PagedState<ShowroomCar> state,
    ShowroomCarsController controller,
  ) {
    final l10n = context.l10n;
    final error = state.error;
    if (state.isInitialLoading) {
      return LoadingView(label: l10n.showroomLoadingCars);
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
              icon: ShowroomIcons.car,
              title: l10n.showroomNoCarsTitle,
              message: l10n.showroomNoCarsMessage,
            ),
          ),
        ],
      );
    }
    return ShowroomCarGrid(
      // 158 Its end, and the next page's spinner, clear of a tab bar over
      // the screen.
      padding: showroomListPadding(context),
      cars: state.items,
      loadingMore: state.hasMore && error == null,
      onNearEnd: controller.loadMore,
    );
  }
}

/// The filter sheet: make and model, body, fuel, gearbox, years, price and
/// mileage. Pops with the new search, or nothing when dismissed.
class ShowroomFiltersSheet extends ConsumerStatefulWidget {
  const ShowroomFiltersSheet({
    super.key,
    required this.filters,
    required this.query,
  });

  final ShowroomFilters filters;
  final ShowroomQuery query;

  @override
  ConsumerState<ShowroomFiltersSheet> createState() =>
      _ShowroomFiltersSheetState();
}

class _ShowroomFiltersSheetState extends ConsumerState<ShowroomFiltersSheet> {
  late final Set<String> _makes = {...widget.query.makes};
  late String? _model = widget.query.model;
  late final Set<String> _bodies = {...widget.query.bodies};
  late final Set<String> _fuels = {...widget.query.fuels};
  late String? _transmission = widget.query.transmission;
  late final _yearMin = TextEditingController(
    text: widget.query.yearMin?.toString() ?? '',
  );
  late final _yearMax = TextEditingController(
    text: widget.query.yearMax?.toString() ?? '',
  );
  late final _priceMin = TextEditingController(
    text: _units(widget.query.priceMin),
  );
  late final _priceMax = TextEditingController(
    text: _units(widget.query.priceMax),
  );
  late final _mileage = TextEditingController(
    text: widget.query.mileageMax?.toString() ?? '',
  );

  static String _units(int? cents) =>
      cents == null ? '' : (cents / 100).round().toString();

  static int? _int(TextEditingController c) {
    final value = parseTypedNumber(c.text);
    return value == null || value < 0 ? null : value.round();
  }

  static int? _cents(TextEditingController c) {
    final value = parseTypedNumber(c.text);
    return value == null || value < 0 ? null : (value * 100).round();
  }

  @override
  void dispose() {
    for (final c in [_yearMin, _yearMax, _priceMin, _priceMax, _mileage]) {
      c.dispose();
    }
    super.dispose();
  }

  void _reset() => setState(() {
    _makes.clear();
    _model = null;
    _bodies.clear();
    _fuels.clear();
    _transmission = null;
    for (final c in [_yearMin, _yearMax, _priceMin, _priceMax, _mileage]) {
      c.clear();
    }
  });

  void _apply() => Navigator.of(context).pop(
    widget.query.withFilters(
      makes: _makes.toList(),
      model: _makes.length == 1 ? _model : null,
      bodies: _bodies.toList(),
      fuels: _fuels.toList(),
      transmission: _transmission,
      yearMin: _int(_yearMin),
      yearMax: _int(_yearMax),
      priceMin: _cents(_priceMin),
      priceMax: _cents(_priceMax),
      mileageMax: _int(_mileage),
    ),
  );

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final f = widget.filters;
    final currency = ref.watch(showroomConfigProvider).currency;
    final rent = widget.query.listing == ShowroomListing.rent;
    final make = _makes.length == 1
        ? f.makes.where((m) => m.name == _makes.first).firstOrNull
        : null;

    Widget heading(String text) => Padding(
      padding: const EdgeInsets.only(top: 18, bottom: 10),
      child: Semantics(
        header: true,
        child: Text(
          text,
          style: TextStyle(
            fontSize: 15,
            fontWeight: FontWeight.w700,
            color: p.text,
          ),
        ),
      ),
    );

    Widget many(
      List<ShowroomCount> values,
      Set<String> chosen,
      String Function(String id) label,
    ) => Wrap(
      spacing: 8,
      runSpacing: 8,
      children: [
        for (final value in values)
          PillChip(
            label: label(value.id),
            selected: chosen.contains(value.id),
            onTap: () => setState(
              () => chosen.contains(value.id)
                  ? chosen.remove(value.id)
                  : chosen.add(value.id),
            ),
          ),
      ],
    );

    Widget range(
      TextEditingController min,
      TextEditingController max, {
      String? minHint,
      String? maxHint,
      String? suffix,
    }) {
      const keyboard = TextInputType.number;
      final formatters = [const TypedNumberFormatter()];
      return Row(
        children: [
          Expanded(
            child: TextField(
              controller: min,
              keyboardType: keyboard,
              inputFormatters: formatters,
              decoration: InputDecoration(
                labelText: l10n.minimum,
                hintText: minHint,
                suffixText: suffix,
              ),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: TextField(
              controller: max,
              keyboardType: keyboard,
              inputFormatters: formatters,
              decoration: InputDecoration(
                labelText: l10n.maximum,
                hintText: maxHint,
                suffixText: suffix,
              ),
            ),
          ),
        ],
      );
    }

    final money = rent ? f.daily : f.price;
    return SafeArea(
      child: Padding(
        padding: EdgeInsets.only(
          bottom: MediaQuery.viewInsetsOf(context).bottom,
        ),
        child: ConstrainedBox(
          constraints: BoxConstraints(
            maxHeight: MediaQuery.sizeOf(context).height * 0.85,
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                child: Row(
                  children: [
                    Expanded(
                      child: Text(
                        l10n.filters,
                        style: TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.w700,
                          color: p.text,
                        ),
                      ),
                    ),
                    TextButton(
                      onPressed: _reset,
                      style: TextButton.styleFrom(foregroundColor: p.link),
                      child: Text(l10n.reset),
                    ),
                  ],
                ),
              ),
              Flexible(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 0, 20, 16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      if (f.makes.isNotEmpty) ...[
                        heading(l10n.showroomMake),
                        many(
                          [
                            for (final m in f.makes)
                              ShowroomCount(id: m.name, count: m.count),
                          ],
                          _makes,
                          (id) => id,
                        ),
                      ],
                      if (make != null && make.models.length > 1) ...[
                        heading(l10n.showroomModel),
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: [
                            PillChip(
                              label: l10n.filterAny,
                              selected: _model == null,
                              onTap: () => setState(() => _model = null),
                            ),
                            for (final model in make.models)
                              PillChip(
                                label: model.id,
                                selected: _model == model.id,
                                onTap: () => setState(() => _model = model.id),
                              ),
                          ],
                        ),
                      ],
                      if (f.bodies.isNotEmpty) ...[
                        heading(l10n.showroomBody),
                        many(
                          f.bodies,
                          _bodies,
                          (id) => showroomBodyLabel(l10n, id),
                        ),
                      ],
                      if (f.fuels.isNotEmpty) ...[
                        heading(l10n.showroomFuel),
                        many(
                          f.fuels,
                          _fuels,
                          (id) => showroomFuelLabel(l10n, id),
                        ),
                      ],
                      if (f.transmissions.length > 1) ...[
                        heading(l10n.showroomTransmission),
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: [
                            for (final value in [
                              null,
                              for (final t in f.transmissions) t.id,
                            ])
                              PillChip(
                                label: value == null
                                    ? l10n.filterAny
                                    : showroomTransmissionLabel(l10n, value),
                                selected: _transmission == value,
                                onTap: () =>
                                    setState(() => _transmission = value),
                              ),
                          ],
                        ),
                      ],
                      heading(l10n.showroomYear),
                      range(
                        _yearMin,
                        _yearMax,
                        minHint: f.years?.min.toString(),
                        maxHint: f.years?.max.toString(),
                      ),
                      heading(
                        rent ? l10n.showroomDailyRange : l10n.priceRange,
                      ),
                      range(
                        _priceMin,
                        _priceMax,
                        minHint: _units(money?.min),
                        maxHint: _units(money?.max),
                        suffix: currency,
                      ),
                      if (!rent) ...[
                        heading(l10n.showroomMileageUpTo),
                        TextField(
                          controller: _mileage,
                          keyboardType: TextInputType.number,
                          inputFormatters: const [TypedNumberFormatter()],
                          decoration: InputDecoration(
                            labelText: l10n.maximum,
                            hintText: f.mileageMax?.toString(),
                            suffixText: l10n.showroomKmUnit,
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
                child: PrimaryButton(
                  label: l10n.showResults,
                  onPressed: _apply,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
