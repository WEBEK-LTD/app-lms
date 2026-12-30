import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/web_page_models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/adaptive.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../content/content_icons.dart';
import '../studio/studio_widgets.dart';

final webPagesProvider = FutureProvider.autoDispose<List<WebPageGroup>>(
  (ref) => ref.watch(apiProvider).webPages(ref.watch(appIdProvider)),
);

final adminPagesProvider = FutureProvider.autoDispose<List<WebPageGroup>>(
  (ref) => ref.watch(staffApiProvider).adminPages(),
);

/// 315 All settings: every page of the dashboard the person's role reaches
/// (or of the admin, for Yallapp's team), found by its name.
class SitePagesScreen extends ConsumerStatefulWidget {
  const SitePagesScreen({super.key, this.team = false});

  final bool team;

  @override
  ConsumerState<SitePagesScreen> createState() => _SitePagesScreenState();
}

class _SitePagesScreenState extends ConsumerState<SitePagesScreen> {
  String _query = '';

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final provider = widget.team ? adminPagesProvider : webPagesProvider;
    final q = _query.trim().toLowerCase();
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.team ? l10n.adminPages : l10n.allSettings),
      ),
      body: RefreshIndicator(
        onRefresh: pullToRefresh(context, () => ref.refresh(provider.future)),
        child: AsyncBody(
          value: ref.watch(provider),
          onRetry: () => ref.invalidate(provider),
          builder: (all) {
            final groups = [
              for (final g in all)
                if (g.items.any((i) => i.label.toLowerCase().contains(q)))
                  WebPageGroup(g.label, [
                    for (final i in g.items)
                      if (i.label.toLowerCase().contains(q)) i,
                  ]),
            ];
            return ListView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.only(bottom: 32),
              children: [
                ReadingWidth(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Padding(
                        padding: const EdgeInsets.fromLTRB(16, 4, 16, 0),
                        child: TextField(
                          key: const ValueKey('pages-search'),
                          onChanged: (text) => setState(() => _query = text),
                          decoration: InputDecoration(
                            hintText: l10n.searchAction,
                            prefixIcon: const Icon(AppIcons.search),
                          ),
                        ),
                      ),
                      if (groups.isEmpty)
                        Padding(
                          padding: const EdgeInsets.all(48),
                          child: Text(
                            l10n.nothingFound,
                            textAlign: TextAlign.center,
                            style: TextStyle(color: context.yb.ink2),
                          ),
                        ),
                      for (final g in groups) ...[
                        if (g.label != null)
                          SectionTitle(g.label!)
                        else
                          const SizedBox(height: 16),
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 16),
                          child: Panel(
                            padding: const EdgeInsets.symmetric(vertical: 4),
                            child: Column(
                              children: [
                                for (final i in g.items) _tile(context, i),
                              ],
                            ),
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ],
            );
          },
        ),
      ),
    );
  }

  Widget _tile(BuildContext context, WebPageLink page) => ListTile(
    key: ValueKey('page-${page.path}'),
    leading: Icon(contentIcon(page.icon)),
    title: Text(page.label),
    subtitle: page.readOnly ? Text(context.l10n.viewOnly) : null,
    trailing: Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        if (page.count > 0) ...[
          CountBadge(page.count),
          const SizedBox(width: 8),
        ],
        DirectionalIcon(AppIcons.forward, size: 20, color: context.yb.ink2),
      ],
    ),
    onTap: () => context.push(
      widget.team
          ? TeamPaths.page(page.path, page.label)
          : Paths.sitePage(page.path, page.label),
    ),
  );
}
