import 'package:flutter/material.dart';

import '../api/models.dart';
import 'states.dart';

/// 59 A list loaded a page at a time, with pull to refresh, "Load more",
/// and the loading, error and empty states. Give it a new key to start over
/// (another filter, after a change).
class PagedList<T> extends StatefulWidget {
  const PagedList({
    super.key,
    required this.load,
    required this.itemBuilder,
    required this.empty,
    this.header,
    this.footer,
    this.padding = const EdgeInsets.fromLTRB(16, 12, 16, 24),
    this.spacing = 10,
    this.filter,
    this.beforeReload,
  });

  /// 301 What the list shows: another one starts it over, in place of a new
  /// key (for a list whose state is reached from outside).
  final String? filter;

  /// 301 Done before a pull to refresh loads again.
  final Future<void> Function()? beforeReload;

  final Future<Paged<T>> Function(int page) load;
  final Widget Function(BuildContext context, T item) itemBuilder;
  final Widget empty;

  /// Shown above the items once the first page is in (totals, a count).
  final Widget? header;

  /// 125 Shown under the items (a note about the list).
  final Widget? footer;
  final EdgeInsets padding;
  final double spacing;

  @override
  State<PagedList<T>> createState() => PagedListState<T>();
}

class PagedListState<T> extends State<PagedList<T>> {
  final _items = <T>[];
  Paged<T>? _last;
  Object? _error;
  bool _loading = true;
  bool _more = false;

  @override
  void initState() {
    super.initState();
    reload();
  }

  @override
  void didUpdateWidget(PagedList<T> oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.filter == widget.filter) return;
    _items.clear();
    _last = null;
    reload();
  }

  /// The filter changed while a page was loading: that page isn't its.
  Future<void> reload() async {
    final filter = widget.filter;
    setState(() {
      _error = null;
      if (_last == null) _loading = true;
    });
    try {
      final page = await widget.load(1);
      if (!mounted || filter != widget.filter) return;
      setState(() {
        _items
          ..clear()
          ..addAll(page.items);
        _last = page;
        _loading = false;
      });
    } on Object catch (e) {
      if (!mounted || filter != widget.filter) return;
      setState(() {
        _loading = false;
        if (_last == null) {
          _error = e;
        } else {
          showError(context, e);
        }
      });
    }
  }

  Future<void> _loadMore() async {
    final last = _last;
    if (last == null || !last.hasMore || _more) return;
    final filter = widget.filter;
    setState(() => _more = true);
    try {
      final page = await widget.load(last.page + 1);
      if (!mounted || filter != widget.filter) return;
      setState(() {
        _items.addAll(page.items);
        _last = page;
      });
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _more = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final Widget body;
    if (_loading) {
      body = const LoadingState();
    } else if (_error != null) {
      body = ErrorState(error: _error!, onRetry: reload);
    } else if (_items.isEmpty) {
      body = ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        children: [
          ?widget.header,
          SizedBox(height: 360, child: widget.empty),
        ],
      );
    } else {
      final hasMore = _last?.hasMore ?? false;
      final header = widget.header;
      final footer = widget.footer;
      final count =
          _items.length +
          (header == null ? 0 : 1) +
          (hasMore ? 1 : 0) +
          (footer == null ? 0 : 1);
      body = ListView.builder(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: widget.padding,
        itemCount: count,
        itemBuilder: (context, i) {
          if (header != null) {
            if (i == 0) return header;
            i -= 1;
          }
          if (i == _items.length) {
            if (hasMore) return LoadMore(onPressed: _loadMore, busy: _more);
            return footer!;
          }
          if (i > _items.length) return footer!;
          return Padding(
            padding: EdgeInsets.only(bottom: widget.spacing),
            child: widget.itemBuilder(context, _items[i]),
          );
        },
      );
    }
    return RefreshIndicator(
      onRefresh: () async {
        await widget.beforeReload?.call();
        if (mounted) await reload();
      },
      child: body,
    );
  }
}
