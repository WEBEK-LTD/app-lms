import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/content_models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/adaptive.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';
import 'content_common.dart';
import 'content_icons.dart';
import 'content_item_screen.dart';

/// 315 The entries of one kind: searched, filtered, put in order, added to.
/// On a wide screen the chosen one opens beside the list.
class ContentListScreen extends ConsumerStatefulWidget {
  const ContentListScreen({super.key, required this.kind, this.parent});

  final String kind;

  /// The entry they belong to (a hotel's rooms).
  final String? parent;

  @override
  ConsumerState<ContentListScreen> createState() => _ContentListScreenState();
}

class _ContentListScreenState extends ConsumerState<ContentListScreen> {
  final _rows = <ContentRow>[];
  final _search = TextEditingController();
  ContentPage? _last;
  Object? _error;
  String? _filter;
  String _query = '';
  Timer? _typing;
  bool _loading = true;
  bool _more = false;
  bool _searching = false;
  bool _ordering = false;
  bool _moving = false;
  String? _open;

  /// Answers to an older question are dropped.
  int _asked = 0;

  @override
  void initState() {
    super.initState();
    unawaited(_load());
  }

  @override
  void dispose() {
    _typing?.cancel();
    _search.dispose();
    super.dispose();
  }

  String get _icon =>
      ref
          .read(contentKindsProvider)
          .value
          ?.where((k) => k.id == widget.kind)
          .firstOrNull
          ?.icon ??
      '';

  Future<ContentPage> _page(int page) => ref
      .read(apiProvider)
      .contentList(
        ref.read(appIdProvider),
        widget.kind,
        page: page,
        filter: _filter,
        search: _query,
        parent: widget.parent,
      );

  /// Reads from the start, as many pages as were on screen.
  Future<void> _load({bool keep = false}) async {
    final asked = ++_asked;
    final pages = keep ? (_last?.page ?? 1) : 1;
    setState(() {
      _error = null;
      if (!keep || _last == null) _loading = true;
    });
    try {
      final rows = <ContentRow>[];
      late ContentPage last;
      for (var n = 1; n <= pages; n++) {
        last = await _page(n);
        rows.addAll(last.items);
        if (!last.hasMore) break;
      }
      if (!mounted || asked != _asked) return;
      setState(() {
        _rows
          ..clear()
          ..addAll(rows);
        _last = last;
        _loading = false;
        if (!last.canMove) _ordering = false;
      });
    } on Object catch (e) {
      if (!mounted || asked != _asked) return;
      setState(() {
        _loading = false;
        if (_last == null || !keep) _error = e;
      });
      if (keep && _last != null) showError(context, e);
    }
  }

  Future<void> _loadMore() async {
    final last = _last;
    if (last == null || !last.hasMore || _more) return;
    final asked = _asked;
    setState(() => _more = true);
    try {
      final page = await _page(last.page + 1);
      if (!mounted || asked != _asked) return;
      setState(() {
        _rows.addAll(page.items);
        _last = page;
      });
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _more = false);
    }
  }

  void _setQuery(String text) {
    _typing?.cancel();
    _typing = Timer(const Duration(milliseconds: 350), () {
      if (!mounted || text.trim() == _query) return;
      _query = text.trim();
      unawaited(_load());
    });
  }

  Future<void> _move(ContentRow row, {required bool up}) async {
    if (_moving) return;
    final i = _rows.indexOf(row);
    final to = up ? i - 1 : i + 1;
    if (to < 0 || to >= _rows.length) return;
    setState(() {
      _moving = true;
      _rows
        ..removeAt(i)
        ..insert(to, row);
    });
    try {
      await ref
          .read(apiProvider)
          .moveContent(
            ref.read(appIdProvider),
            widget.kind,
            row.id,
            up: up,
            parent: widget.parent,
          );
    } on Object catch (e) {
      if (mounted) {
        showError(context, e);
        await _load(keep: true);
      }
    } finally {
      if (mounted) setState(() => _moving = false);
    }
  }

  void _openRow(ContentRow row, bool wide) {
    if (wide) {
      setState(() => _open = row.id);
    } else {
      unawaited(
        context.push(
          Paths.contentItem(widget.kind, row.id, parent: widget.parent),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final last = _last;
    ref.watch(contentKindsProvider);
    ref.listen(contentChangesProvider, (_, _) => _load(keep: true));
    final add = last?.addLabel;
    return TwoPanes(
      list: (wide) => Scaffold(
        appBar: AppBar(
          title: Text(last?.label ?? ''),
          actions: [
            if (last?.canSearch ?? false)
              IconButton(
                key: const ValueKey('content-search'),
                tooltip: l10n.searchAction,
                icon: const Icon(AppIcons.search),
                onPressed: () => setState(() => _searching = true),
              ),
            if (last?.canMove ?? false)
              IconButton(
                key: const ValueKey('content-order'),
                tooltip: _ordering ? l10n.orderDone : l10n.changeOrder,
                icon: Icon(_ordering ? AppIcons.check : AppIcons.order),
                onPressed: () => setState(() => _ordering = !_ordering),
              ),
          ],
        ),
        floatingActionButton: add == null
            ? null
            : FloatingActionButton.extended(
                key: const ValueKey('content-add'),
                heroTag: 'content-add-${widget.kind}-${widget.parent}',
                onPressed: () => context.push(
                  Paths.contentForm(widget.kind, parent: widget.parent),
                ),
                icon: const Icon(AppIcons.add),
                label: Text(add),
              ),
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (_searching)
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 10),
                child: TextField(
                  key: const ValueKey('content-search-field'),
                  controller: _search,
                  autofocus: true,
                  textInputAction: TextInputAction.search,
                  onChanged: _setQuery,
                  decoration: InputDecoration(
                    hintText: l10n.searchAction,
                    prefixIcon: const Icon(AppIcons.search),
                    suffixIcon: IconButton(
                      tooltip: l10n.closeSearch,
                      icon: const Icon(AppIcons.close),
                      onPressed: () {
                        _search.clear();
                        _setQuery('');
                        setState(() => _searching = false);
                      },
                    ),
                  ),
                ),
              ),
            if (last != null && last.filters.isNotEmpty)
              _Filters(
                filters: last.filters,
                selected: _filter,
                onSelected: (value) {
                  _filter = value;
                  unawaited(_load());
                },
              ),
            Expanded(
              child: AnimatedSwitcher(
                duration: const Duration(milliseconds: 200),
                child: _body(wide),
              ),
            ),
          ],
        ),
      ),
      detail: _open == null
          ? null
          : ContentItemScreen(
              key: ValueKey('open-$_open'),
              kind: widget.kind,
              id: _open!,
              parent: widget.parent,
              onGone: () => setState(() => _open = null),
            ),
      empty: EmptyState(icon: contentIcon(_icon), title: l10n.chooseFromList),
    );
  }

  Widget _body(bool wide) {
    final last = _last;
    if (_loading) return const LoadingState();
    if (_error != null) return ErrorState(error: _error!, onRetry: _load);
    if (_rows.isEmpty) {
      final asked = _query.isNotEmpty || _filter != null;
      return RefreshIndicator(
        onRefresh: () => _load(keep: true),
        child: EmptyState(
          icon: contentIcon(_icon),
          title: asked ? context.l10n.nothingFound : context.l10n.nothingYet,
          text: asked ? null : last?.empty,
        ),
      );
    }
    final hasMore = last?.hasMore ?? false;
    return RefreshIndicator(
      onRefresh: () => _load(keep: true),
      child: ListView.separated(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 96),
        itemCount: _rows.length + (hasMore ? 1 : 0),
        separatorBuilder: (_, _) => const SizedBox(height: 10),
        itemBuilder: (context, i) {
          if (i == _rows.length) {
            return LoadMore(onPressed: _loadMore, busy: _more);
          }
          final row = _rows[i];
          return ContentRowTile(
            key: ValueKey('row-${row.id}'),
            row: row,
            icon: _icon,
            selected: wide && row.id == _open,
            onTap: () => _openRow(row, wide),
            trailing: _ordering
                ? Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      IconButton(
                        key: ValueKey('up-${row.id}'),
                        tooltip: context.l10n.moveUp,
                        icon: const Icon(AppIcons.collapse),
                        onPressed: i == 0 || _moving
                            ? null
                            : () => _move(row, up: true),
                      ),
                      IconButton(
                        key: ValueKey('down-${row.id}'),
                        tooltip: context.l10n.moveDown,
                        icon: const Icon(AppIcons.expand),
                        onPressed: i == _rows.length - 1 || _moving
                            ? null
                            : () => _move(row, up: false),
                      ),
                    ],
                  )
                : null,
          );
        },
      ),
    );
  }
}

class _Filters extends StatelessWidget {
  const _Filters({
    required this.filters,
    required this.selected,
    required this.onSelected,
  });

  final List<ContentFilter> filters;
  final String? selected;
  final ValueChanged<String?> onSelected;

  @override
  Widget build(BuildContext context) {
    final at = filters.indexWhere((f) => f.value == selected);
    return FilterTabs(
      labels: [
        context.l10n.filterAll,
        for (final f in filters)
          (f.count ?? 0) > 0
              ? '${f.label} (${context.number(f.count!)})'
              : f.label,
      ],
      selected: at + 1,
      onSelected: (i) => onSelected(i == 0 ? null : filters[i - 1].value),
    );
  }
}

/// An entry in its list: its photo, name, facts and state.
class ContentRowTile extends StatelessWidget {
  const ContentRowTile({
    super.key,
    required this.row,
    required this.icon,
    required this.onTap,
    this.trailing,
    this.selected = false,
  });

  final ContentRow row;
  final String icon;
  final VoidCallback onTap;
  final Widget? trailing;
  final bool selected;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final status = row.status;
    return Semantics(
      button: true,
      selected: selected,
      child: Box(
        radius: 16,
        padding: const EdgeInsets.all(12),
        border: selected ? BorderSide(color: c.ink, width: 1.5) : null,
        onTap: onTap,
        child: Row(
          children: [
            ContentThumb(url: row.imageUrl, icon: icon),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      if (row.waiting) ...[
                        Semantics(
                          label: context.l10n.waitingForYou,
                          child: Container(
                            width: 8,
                            height: 8,
                            decoration: BoxDecoration(
                              color: c.accent,
                              shape: BoxShape.circle,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                      ],
                      Expanded(
                        child: Text(
                          isolate(row.title),
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.w600,
                            height: 1.3,
                          ),
                        ),
                      ),
                    ],
                  ),
                  if (row.subtitle != null)
                    Padding(
                      padding: const EdgeInsets.only(top: 2),
                      child: Text(
                        row.subtitle!,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 14,
                          height: 1.35,
                          color: c.ink2,
                        ),
                      ),
                    ),
                  if (status != null || row.meta.isNotEmpty)
                    Padding(
                      padding: const EdgeInsets.only(top: 6),
                      child: Wrap(
                        spacing: 8,
                        runSpacing: 4,
                        crossAxisAlignment: WrapCrossAlignment.center,
                        children: [
                          if (status != null)
                            Tag(status.label, tone: contentTone(status.tone)),
                          for (final m in row.meta)
                            Text(
                              isolate(m),
                              style: TextStyle(fontSize: 13, color: c.ink2),
                            ),
                        ],
                      ),
                    ),
                ],
              ),
            ),
            trailing ??
                DirectionalIcon(AppIcons.forward, size: 20, color: c.ink2),
          ],
        ),
      ),
    );
  }
}
