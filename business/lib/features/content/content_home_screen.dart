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
/// the settings, for the person's role. Tiles side by side on a wide screen.
class ContentHomeScreen extends ConsumerWidget {
  const ContentHomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final value = ref.watch(contentKindsProvider);
    return Scaffold(
      appBar: AppBar(title: Text(l10n.manageTitle)),
      body: RefreshIndicator(
        onRefresh: pullToRefresh(
          context,
          () => ref.refresh(contentKindsProvider.future),
        ),
        child: AsyncBody(
          value: value,
          onRetry: () => ref.invalidate(contentKindsProvider),
          builder: (kinds) => kinds.isEmpty
              ? EmptyState(title: l10n.manageEmpty)
              : ListView(
                  padding: const EdgeInsets.only(bottom: 32),
                  children: [
                    for (final group in ContentGroup.values)
                      ..._group(context, kinds, group),
                  ],
                ),
        ),
      ),
    );
  }

  List<Widget> _group(
    BuildContext context,
    List<ContentKind> all,
    ContentGroup group,
  ) {
    final l10n = context.l10n;
    final kinds = all.where((k) => k.group == group).toList();
    if (kinds.isEmpty) return const [];
    return [
      SectionTitle(switch (group) {
        ContentGroup.content => l10n.manageContent,
        ContentGroup.requests => l10n.manageRequests,
        ContentGroup.settings => l10n.settings,
      }),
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

class ContentKindTile extends StatelessWidget {
  const ContentKindTile({super.key, required this.kind});

  final ContentKind kind;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    return Semantics(
      button: true,
      child: Box(
        key: ValueKey('kind-${kind.id}'),
        radius: 16,
        padding: const EdgeInsetsDirectional.fromSTEB(14, 10, 6, 10),
        onTap: () => context.push(
          kind.single
              ? Paths.contentSettings(kind.id)
              : Paths.contentList(kind.id),
        ),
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
                child: Text(
                  kind.label,
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
              if (kind.canAdd)
                IconButton(
                  key: ValueKey('kind-add-${kind.id}'),
                  tooltip: context.l10n.addNew,
                  icon: Icon(AppIcons.add, color: c.ink2),
                  onPressed: () => context.push(Paths.contentForm(kind.id)),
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
