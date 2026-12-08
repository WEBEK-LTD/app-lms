import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/models/models.dart';
import '../../../core/api/yallapp_api.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../data/lms_providers.dart';
import '../../../core/data/paged_controller.dart';
import '../navigation.dart';
import '../widgets/bundle_cards.dart';
import '../../../core/l10n/l10n.dart';
import '../widgets/designed_course_card.dart';
import '../../../core/gate/app_gate.dart';
import 'explore_parts.dart';
import 'sheet_catalog.dart';

String orderLabel(CourseOrder order) => switch (order) {
  CourseOrder.newest => currentL10n.sortNewest,
  CourseOrder.popular => currentL10n.sortPopular,
  CourseOrder.title => currentL10n.sortAtoZ,
  CourseOrder.rating => currentL10n.sortTopRated,
};

/// The course catalog with search, price filters, sorting and categories
/// (design: Courses).
class CoursesScreen extends ConsumerStatefulWidget {
  const CoursesScreen({
    super.key,
    this.initialCategory,
    this.initialSearch,
    this.initialOrder,
  });

  final int? initialCategory;
  final String? initialSearch;
  final CourseOrder? initialOrder;

  @override
  ConsumerState<CoursesScreen> createState() => _CoursesScreenState();
}

class _CoursesScreenState extends ConsumerState<CoursesScreen> {
  late final TextEditingController _search;
  final _searchFocus = FocusNode();
  final _scroll = ScrollController();
  Timer? _debounce;
  late CourseQuery _query;

  @override
  void initState() {
    super.initState();
    _search = TextEditingController(text: widget.initialSearch ?? '');
    _query = CourseQuery(
      search: widget.initialSearch,
      category: widget.initialCategory,
      orderBy: widget.initialOrder ?? CourseOrder.newest,
    );
    // 147 The keyboard comes up only when the student taps the search.
    _scroll.addListener(_onScroll);
  }

  @override
  void didUpdateWidget(CoursesScreen old) {
    super.didUpdateWidget(old);
    if (old.initialCategory != widget.initialCategory ||
        old.initialOrder != widget.initialOrder) {
      setState(() {
        _query = _query.copyWith(
          category: widget.initialCategory,
          clearCategory: widget.initialCategory == null,
          orderBy: widget.initialOrder ?? _query.orderBy,
        );
      });
    }
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _search.dispose();
    _searchFocus.dispose();
    _scroll.dispose();
    super.dispose();
  }

  void _onScroll() {
    if (_scroll.position.extentAfter < 600) {
      ref.read(coursesProvider(_query).notifier).loadMore();
    }
  }

  void _onSearchChanged(String value) {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 400), () {
      if (!mounted) return;
      setState(
        () => _query = CourseQuery(
          search: value.trim(),
          category: _query.category,
          price: _query.price,
          orderBy: _query.orderBy,
        ),
      );
    });
  }

  void _setPrice(PriceFilter price) =>
      setState(() => _query = _query.copyWith(price: price));

  Future<void> _openFilters() async {
    final result = await showModalBottomSheet<CourseQuery>(
      context: context,
      isScrollControlled: true,
      builder: (context) => _FilterSheet(query: _query),
    );
    if (result != null) setState(() => _query = result);
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final state = ref.watch(coursesProvider(_query));
    final categories = ref.watch(categoriesProvider).value ?? const [];
    final category = categories
        .where((c) => c.id == _query.category)
        .firstOrNull;

    // 123 The premium academy's Explore: a large title, the search with
    // the filters in it, the subjects as icons, and chips in ink.
    final gate = ref.watch(appGateProvider);
    final explore =
        gate is GateReady &&
        (gate.config.screens?.has(ScreenLookKey.catalog) ?? false);
    // 258 B The contact sheet (Bedo Pro's Courses).
    final sheet =
        gate is GateReady &&
        (gate.config.screens?.has(ScreenLookKey.catalogSheet) ?? false);
    if (sheet) {
      return _sheet(
        context,
        state,
        categories.where((c) => c.count > 0).take(3).toList(),
      );
    }
    if (explore) {
      return Scaffold(
        body: SafeArea(
          bottom: false,
          child: RefreshIndicator(
            onRefresh: () =>
                ref.read(coursesProvider(_query).notifier).refresh(),
            child: CustomScrollView(
              controller: _scroll,
              slivers: [
                SliverPadding(
                  padding: const EdgeInsets.fromLTRB(18, 14, 18, 14),
                  sliver: SliverList.list(
                    children: [
                      ExploreTitle(
                        title: category?.name ?? exploreTitle(ref, context),
                      ),
                      const SizedBox(height: 14),
                      ExploreSearch(
                        controller: _search,
                        focusNode: _searchFocus,
                        onChanged: _onSearchChanged,
                        onFilters: _openFilters,
                      ),
                      if (categories.isNotEmpty) ...[
                        const SizedBox(height: 18),
                        ExploreSubjects(
                          categories: categories,
                          selected: _query.category,
                          onTap: (id) => setState(
                            () => _query = _query.copyWith(
                              category: id,
                              clearCategory: id == null,
                            ),
                          ),
                        ),
                      ],
                      const SizedBox(height: 16),
                      ExploreChips(
                        query: _query,
                        onChanged: (q) => setState(() => _query = q),
                      ),
                    ],
                  ),
                ),
                ..._results(context, state),
              ],
            ),
          ),
        ),
      );
    }
    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: RefreshIndicator(
          onRefresh: () => ref.read(coursesProvider(_query).notifier).refresh(),
          child: CustomScrollView(
            controller: _scroll,
            slivers: [
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(20, 24, 20, 0),
                sliver: SliverList.list(
                  children: [
                    Semantics(
                      header: true,
                      child: Text(
                        category?.name ?? context.l10n.allCourses,
                        style: Theme.of(context).textTheme.headlineSmall,
                      ),
                    ),
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        Expanded(
                          child: TextField(
                            controller: _search,
                            focusNode: _searchFocus,
                            textInputAction: TextInputAction.search,
                            onChanged: _onSearchChanged,
                            onSubmitted: (v) {
                              _debounce?.cancel();
                              _onSearchChanged(v);
                            },
                            decoration: InputDecoration(
                              hintText: context.l10n.searchCoursesHint,
                              prefixIcon: AppIcon(
                                AppIcons.search,
                                size: 20,
                                color: p.textSecondary,
                              ),
                              contentPadding: const EdgeInsets.symmetric(
                                vertical: 14,
                              ),
                              enabledBorder: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(14),
                                borderSide: BorderSide(color: p.border),
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        SquareIconButton(
                          icon: AppIcons.filters,
                          label: context.l10n.filtersAndSorting,
                          size: 50,
                          radius: 14,
                          onPressed: _openFilters,
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    SizedBox(
                      height: chipRowHeight(context),
                      child: ListView(
                        scrollDirection: Axis.horizontal,
                        children: [
                          for (final price in PriceFilter.values) ...[
                            PillChip(
                              label: switch (price) {
                                PriceFilter.all => context.l10n.filterAll,
                                PriceFilter.free => context.l10n.free,
                                PriceFilter.paid => context.l10n.paid,
                              },
                              selected: _query.price == price,
                              onTap: () => _setPrice(price),
                            ),
                            const SizedBox(width: 8),
                          ],
                          PillChip(
                            label: orderLabel(_query.orderBy),
                            selected: false,
                            onTap: _openFilters,
                          ),
                          if (category != null) ...[
                            const SizedBox(width: 8),
                            PillChip(
                              label: context.l10n.removeFilter(category.name),
                              selected: true,
                              onTap: () => setState(
                                () => _query = _query.copyWith(
                                  clearCategory: true,
                                ),
                              ),
                            ),
                          ],
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),
                    // 113.1 The academy's bundles, above the unfiltered list.
                    if ((_query.search?.isEmpty ?? true) &&
                        _query.category == null &&
                        _query.price != PriceFilter.free)
                      const BundlesRow(),
                  ],
                ),
              ),
              ..._results(context, state),
            ],
          ),
        ),
      ),
    );
  }

  /// 258 B The contact sheet: the search line, the categories on a
  /// switch, the first course wide and the others as postcards.
  Widget _sheet(
    BuildContext context,
    PagedState<CourseSummary> s,
    List<Category> tags,
  ) {
    final items = s.items;
    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: RefreshIndicator(
          onRefresh: () => ref.read(coursesProvider(_query).notifier).refresh(),
          child: CustomScrollView(
            controller: _scroll,
            slivers: [
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(20, 20, 20, 20),
                sliver: SliverList.list(
                  children: [
                    SheetSearch(
                      controller: _search,
                      focusNode: _searchFocus,
                      onChanged: _onSearchChanged,
                    ),
                    if (tags.isNotEmpty) ...[
                      const SizedBox(height: 16),
                      SheetSwitch(
                        categories: tags,
                        selected: _query.category,
                        onChanged: (id) => setState(
                          () => _query = _query.copyWith(
                            category: id,
                            clearCategory: id == null,
                          ),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
              if (items.isEmpty)
                ..._results(context, s)
              else ...[
                SliverPadding(
                  padding: const EdgeInsets.symmetric(horizontal: 20),
                  sliver: SliverToBoxAdapter(
                    child: SheetLead(
                      course: items.first,
                      onTap: () => openCourse(context, items.first.id),
                    ),
                  ),
                ),
                SliverPadding(
                  padding: EdgeInsets.fromLTRB(
                    20,
                    28,
                    20,
                    endRoom(context, 44),
                  ),
                  sliver: SliverToBoxAdapter(
                    child: SheetColumns(
                      courses: items.skip(1).toList(),
                      tags: tags,
                      onTap: (c) => openCourse(context, c.id),
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  List<Widget> _results(BuildContext context, PagedState<CourseSummary> s) {
    final items = s.items;
    final notifier = ref.read(coursesProvider(_query).notifier);
    if (s.isInitialLoading) {
      return const [
        SliverToBoxAdapter(child: SkeletonList(padding: EdgeInsets.zero)),
      ];
    }
    if (s.error != null && items.isEmpty) {
      return [
        SliverFillRemaining(
          hasScrollBody: false,
          child: ErrorView(error: s.error!, onRetry: notifier.retry),
        ),
      ];
    }
    if (items.isEmpty) {
      final filtered =
          (_query.search?.isNotEmpty ?? false) ||
          _query.category != null ||
          _query.price != PriceFilter.all;
      return [
        SliverFillRemaining(
          hasScrollBody: false,
          child: MessageView(
            icon: AppIcons.search,
            title: context.l10n.noCoursesFound,
            message: filtered
                ? context.l10n.noCoursesFoundFiltered
                : context.l10n.noCoursesPublished,
            actionLabel: filtered ? context.l10n.clearFilters : null,
            onAction: filtered
                ? () {
                    _search.clear();
                    setState(() => _query = const CourseQuery());
                  }
                : null,
          ),
        ),
      ];
    }
    return [
      SliverPadding(
        // 158 Its end, and the next page's spinner, clear of a tab bar over
        // the screen.
        padding: EdgeInsets.fromLTRB(20, 0, 20, endRoom(context, 24)),
        sliver: SliverList.separated(
          itemCount: items.length + 1,
          separatorBuilder: (_, _) => const SizedBox(height: 12),
          itemBuilder: (context, i) {
            if (i < items.length) {
              return DesignedCourseCard(
                course: items[i],
                onTap: () => openCourse(context, items[i].id),
              );
            }
            if (s.error != null) {
              return Center(
                child: TextButton(
                  onPressed: notifier.retry,
                  child: Text(context.l10n.loadMoreFailed),
                ),
              );
            }
            if (s.hasMore) {
              return Padding(
                padding: EdgeInsets.all(16),
                child: LoadingView(label: context.l10n.loadingMoreCourses),
              );
            }
            return const SizedBox.shrink();
          },
        ),
      ),
    ];
  }
}

class _FilterSheet extends ConsumerStatefulWidget {
  const _FilterSheet({required this.query});

  final CourseQuery query;

  @override
  ConsumerState<_FilterSheet> createState() => _FilterSheetState();
}

class _FilterSheetState extends ConsumerState<_FilterSheet> {
  late CourseOrder _order = widget.query.orderBy;
  late int? _category = widget.query.category;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final categories = ref.watch(categoriesProvider);
    Widget heading(String text) => Padding(
      padding: const EdgeInsets.fromLTRB(0, 8, 0, 10),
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

    return SafeArea(
      child: ConstrainedBox(
        constraints: BoxConstraints(
          maxHeight: MediaQuery.sizeOf(context).height * 0.8,
        ),
        child: ListView(
          shrinkWrap: true,
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
          children: [
            heading(context.l10n.sortByTitle),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final order in CourseOrder.values)
                  PillChip(
                    label: orderLabel(order),
                    selected: _order == order,
                    onTap: () => setState(() => _order = order),
                  ),
              ],
            ),
            const SizedBox(height: 12),
            heading(context.l10n.category),
            switch (categories) {
              AsyncData(:final value) => Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  PillChip(
                    label: context.l10n.filterAll,
                    selected: _category == null,
                    onTap: () => setState(() => _category = null),
                  ),
                  for (final c in value)
                    PillChip(
                      label: c.name,
                      selected: _category == c.id,
                      onTap: () => setState(() => _category = c.id),
                    ),
                ],
              ),
              AsyncError() => Text(
                context.l10n.categoriesFailed,
                style: TextStyle(color: p.textSecondary),
              ),
              _ => const LoadingView(),
            },
            const SizedBox(height: 24),
            PrimaryButton(
              label: context.l10n.showCourses,
              onPressed: () => Navigator.of(context).pop(
                CourseQuery(
                  search: widget.query.search,
                  price: widget.query.price,
                  orderBy: _order,
                  category: _category,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
