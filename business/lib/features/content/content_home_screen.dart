import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/content_models.dart';
import '../../core/routing/paths.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';
import 'content_common.dart';
import 'content_icons.dart';

/// 315 Manage: every kind of entry the app holds, what customers send, and
/// the settings, for the person's role. 326 Found by name, in the server's
/// groups; the team's side is the whole admin. Tiles side by side on a wide
/// screen.
class ContentHomeScreen extends ConsumerStatefulWidget {
  const ContentHomeScreen({super.key, this.title, this.settings});

  /// Null: "Manage".
  final String? title;

  /// 326 An owner's menu in two: what the app holds and its type's settings
  /// (false), or the rest of its settings (true). Null: all of it.
  final bool? settings;

  /// What the app holds, and the settings of its type.
  static const _held = {'', 'content', 'requests', 'settings'};

  @override
  ConsumerState<ContentHomeScreen> createState() => _ContentHomeScreenState();
}

class _ContentHomeScreenState extends ConsumerState<ContentHomeScreen> {
  String _query = '';

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final q = _query.trim().toLowerCase();
    final app = ContentScope.of(context);
    final menus = ref.watch(contentMenus(app));
    final client = menus.value?.app;
    return Scaffold(
      appBar: AppBar(
        title: client == null
            ? Text(widget.title ?? l10n.manageTitle)
            : Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(isolate(client.name)),
                  Text(
                    isolate(client.client),
                    style: TextStyle(fontSize: 13, color: context.yb.ink2),
                  ),
                ],
              ),
      ),
      body: RefreshIndicator(
        onRefresh: pullToRefresh(
          context,
          () => ref.refresh(contentMenus(app).future),
        ),
        child: AsyncBody(
          value: menus,
          onRetry: () => ref.invalidate(contentMenus(app)),
          builder: (all) {
            final menu = ContentMenu(
              groups: all.groups,
              kinds: [
                for (final k in all.kinds)
                  if (widget.settings == null ||
                      ContentHomeScreen._held.contains(k.groupId) !=
                          widget.settings)
                    k,
              ],
            );
            if (menu.kinds.isEmpty) return EmptyState(title: l10n.manageEmpty);
            final shown = [
              for (final k in menu.kinds)
                if (k.label.toLowerCase().contains(q)) k,
            ];
            return ListView(
              padding: const EdgeInsets.only(bottom: 32),
              children: [
                if (menu.kinds.length > 8)
                  Padding(
                    padding: const EdgeInsets.fromLTRB(16, 4, 16, 4),
                    child: TextField(
                      key: const ValueKey('kinds-search'),
                      onChanged: (text) => setState(() => _query = text),
                      decoration: InputDecoration(
                        hintText: l10n.searchAction,
                        prefixIcon: const Icon(AppIcons.search),
                      ),
                    ),
                  ),
                if (shown.isEmpty)
                  Padding(
                    padding: const EdgeInsets.all(48),
                    child: Text(
                      l10n.nothingFound,
                      textAlign: TextAlign.center,
                      style: TextStyle(color: context.yb.ink2),
                    ),
                  ),
                if (menu.groups.isEmpty)
                  for (final group in ContentGroup.values)
                    ..._group(switch (group) {
                      ContentGroup.content => l10n.manageContent,
                      ContentGroup.requests => l10n.manageRequests,
                      ContentGroup.settings => l10n.settings,
                    }, shown.where((k) => k.group == group))
                else
                  for (final group in menu.groups)
                    ..._group(
                      group.label.isNotEmpty
                          ? group.label
                          : switch (group.id) {
                              'content' => l10n.manageContent,
                              'requests' => l10n.manageRequests,
                              _ => l10n.settings,
                            },
                      shown.where((k) => k.groupId == group.id),
                    ),
              ],
            );
          },
        ),
      ),
    );
  }

  List<Widget> _group(String label, Iterable<ContentKind> kinds) {
    if (kinds.isEmpty) return const [];
    return [
      SectionTitle(label),
      Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16),
        child: LayoutBuilder(
          builder: (context, box) {
            final columns = (box.maxWidth / 300).floor().clamp(1, 4);
            const gap = 10.0;
            final width = (box.maxWidth - gap * (columns - 1)) / columns;
            return Wrap(
              spacing: gap,
              runSpacing: gap,
              children: [
                for (final k in kinds)
                  SizedBox(
                    width: width,
                    child: ContentKindTile(kind: k),
                  ),
              ],
            );
          },
        ),
      ),
    ];
  }
}

class ContentKindTile extends ConsumerWidget {
  const ContentKindTile({super.key, required this.kind});

  final ContentKind kind;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = context.yb;
    return Semantics(
      button: true,
      child: Box(
        key: ValueKey('kind-${kind.id}'),
        radius: 16,
        padding: const EdgeInsetsDirectional.fromSTEB(14, 10, 6, 10),
        onTap: () => unawaited(openContent(context, ref, kind.to)),
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 44),
          child: Row(
            children: [
              Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(
                  color: c.muted,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Icon(contentIcon(kind.icon), color: c.accentText),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      kind.label,
                      style: const TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    if (kind.readOnly)
                      Text(
                        context.l10n.viewOnly,
                        style: TextStyle(fontSize: 13, color: c.ink2),
                      ),
                  ],
                ),
              ),
              if (kind.count > 0) CountBadge(kind.count),
              if (kind.canAdd)
                IconButton(
                  key: ValueKey('kind-add-${kind.id}'),
                  tooltip: context.l10n.addNew,
                  icon: Icon(AppIcons.add, color: c.ink2),
                  onPressed: () => context.push(
                    Paths.contentFormOf(
                      kind.id,
                      root: contentRoot(context, ref),
                    ),
                  ),
                )
              else
                Padding(
                  padding: const EdgeInsets.all(12),
                  child: DirectionalIcon(
                    AppIcons.forward,
                    size: 20,
                    color: c.ink2,
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
