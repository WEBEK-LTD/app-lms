import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/content_models.dart';
import '../../core/routing/paths.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/adaptive.dart';
import '../../core/widgets/contact.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';
import 'content_blocks.dart';
import 'content_common.dart';
import 'content_icons.dart';
import 'content_photos.dart';
import 'content_runner.dart';

/// 315 An entry in full: its photos, its page on the web, everything it
/// holds, what belongs to it (a hotel's rooms) and the dashboard's buttons.
class ContentItemScreen extends ConsumerStatefulWidget {
  const ContentItemScreen({
    super.key,
    required this.kind,
    required this.id,
    this.parent,
    this.picks = const {},
    this.onGone,
  });

  final String kind;
  final String id;
  final String? parent;

  /// 326 Chosen on the page before it (a period).
  final Map<String, String> picks;

  /// Beside its list (no way back of its own): called when it is deleted.
  final VoidCallback? onGone;

  @override
  ConsumerState<ContentItemScreen> createState() => _ContentItemScreenState();
}

class _ContentItemScreenState extends ConsumerState<ContentItemScreen>
    with ContentRunner {
  @override
  OpenFile get files => contentFileOpener(
    context,
    ref,
    widget.kind,
    id: widget.id,
    parent: widget.parent,
    picks: _picks,
  );

  ContentItem? _item;
  Object? _error;
  late Map<String, String> _picks = {...widget.picks};

  /// Another choice was made: the page stays while it reads.
  bool _reading = false;

  /// This page made the change itself and has the answer already.
  bool _mine = false;

  @override
  void initState() {
    super.initState();
    unawaited(_load());
  }

  Future<void> _load() async {
    try {
      final item = await contentSource(
        context,
        ref,
      ).item(widget.kind, widget.id, parent: widget.parent, picks: _picks);
      if (mounted) {
        setState(() {
          _item = item;
          _error = null;
        });
      }
    } on Object catch (e) {
      if (!mounted) return;
      if (_item == null) {
        setState(() => _error = e);
      } else {
        showError(context, e);
      }
    }
  }

  void _changed() {
    _mine = true;
    ref.read(contentChangesProvider.notifier).add();
    _mine = false;
  }

  void _gone() {
    final onGone = widget.onGone;
    if (onGone != null) {
      onGone();
    } else if (context.canPop()) {
      context.pop();
    }
  }

  Future<void> _act(ContentAction action) async {
    final acted = await press(
      action,
      (input) => contentSource(context, ref).act(
        widget.kind,
        action.id,
        id: widget.id,
        input: input,
        parent: widget.parent,
        picks: _picks,
      ),
    );
    if (acted != null && mounted) _done(acted);
  }

  void _done(ContentActed acted) {
    if (acted.item != null) setState(() => _item = acted.item);
    _changed();
    if (acted.item == null) _gone();
  }

  Future<void> _delete(ContentItem item) async {
    final l10n = context.l10n;
    final ok = await confirm(
      context,
      title: l10n.deleteEntryTitle(isolate(item.title)),
      text: item.deleteText ?? l10n.deleteEntryText,
      action: l10n.delete,
      destructive: true,
    );
    if (!ok || !mounted) return;
    setState(() => busy = 'delete');
    try {
      await contentSource(
        context,
        ref,
      ).delete(widget.kind, item.id, parent: widget.parent);
      if (!mounted) return;
      showMessage(context, l10n.entryDeleted);
      _changed();
      _gone();
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => busy = null);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final item = _item;
    final kind = ref
        .watch(contentKindsOf(ContentScope.of(context)))
        .value
        ?.where((k) => k.id == widget.kind)
        .firstOrNull;
    ref.listen(contentChangesProvider, (_, _) {
      if (!_mine) unawaited(_load());
    });
    return Scaffold(
      appBar: AppBar(
        automaticallyImplyLeading: widget.onGone == null,
        title: Text(item?.label ?? kind?.label ?? item?.title ?? ''),
        actions: [
          if (item?.canEdit ?? false)
            IconButton(
              key: const ValueKey('content-edit'),
              tooltip: l10n.edit,
              icon: const Icon(AppIcons.edit),
              onPressed: () => context.push(
                Paths.contentFormOf(
                  widget.kind,
                  item: widget.id,
                  parent: widget.parent,
                  root: contentRoot(context, ref),
                ),
              ),
            ),
          if (item?.canDelete ?? false)
            IconButton(
              key: const ValueKey('content-delete'),
              tooltip: l10n.delete,
              icon: const Icon(AppIcons.delete),
              onPressed: busy != null ? null : () => _delete(item!),
            ),
        ],
      ),
      body: Stack(
        children: [
          Positioned.fill(child: _shown(item)),
          if (_reading)
            const Positioned(
              top: 0,
              left: 0,
              right: 0,
              child: LinearProgressIndicator(minHeight: 2),
            ),
        ],
      ),
    );
  }

  Widget _shown(ContentItem? item) => AnimatedSwitcher(
    duration: const Duration(milliseconds: 200),
    child: item != null
        ? RefreshIndicator(
            onRefresh: _load,
            child: _Body(
              item: item,
              busy: busy,
              onAction: _act,
              onPick: _pick,
              onFile: files,
              onChild: (child) => unawaited(
                openContent(
                  context,
                  ref,
                  child.to ?? ContentTo(child.collection, parent: widget.id),
                ),
              ),
            ),
          )
        : _error != null
        ? ErrorState(
            error: _error!,
            onRetry: () {
              setState(() => _error = null);
              unawaited(_load());
            },
          )
        : const LoadingState(),
  );

  Future<void> _pick(String name, String value) async {
    final item = _item;
    setState(() {
      _picks = {
        for (final p in item?.picks ?? const <ContentPick>[]) p.name: p.value,
        name: value,
      };
      _reading = true;
    });
    await _load();
    if (mounted) setState(() => _reading = false);
  }
}

class _Body extends StatelessWidget {
  const _Body({
    required this.item,
    required this.busy,
    required this.onAction,
    required this.onChild,
    required this.onPick,
    required this.onFile,
  });

  final ContentItem item;
  final String? busy;
  final ValueChanged<ContentAction> onAction;
  final ValueChanged<ContentChild> onChild;
  final void Function(String name, String value) onPick;
  final OpenFile onFile;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final status = item.status;
    return ListView(
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.only(bottom: 40),
      children: [
        ReadingWidth(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (item.picks.isNotEmpty)
                ContentPicks(picks: item.picks, onChanged: onPick),
              if (item.imageUrls.isNotEmpty)
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 4, 16, 16),
                  child: ContentPhotos(urls: item.imageUrls),
                ),
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 4, 20, 0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (status != null) ...[
                      Tag(
                        status.label,
                        tone: contentTone(status.tone),
                        big: true,
                      ),
                      const SizedBox(height: 10),
                    ],
                    SelectableText(
                      item.title,
                      style: Theme.of(context).textTheme.titleLarge,
                    ),
                    if (item.subtitle != null)
                      Padding(
                        padding: const EdgeInsets.only(top: 4),
                        child: PartsText(
                          item.subtitle!,
                          style: TextStyle(
                            fontSize: 16,
                            height: 1.4,
                            color: c.ink2,
                          ),
                        ),
                      ),
                  ],
                ),
              ),
              if (item.link != null)
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
                  child: _LinkCard(link: item.link!),
                ),
              if (item.actions.isNotEmpty)
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
                  child: ContentButtons(
                    actions: item.actions,
                    busy: busy,
                    onAction: onAction,
                  ),
                ),
              if (item.children.isNotEmpty)
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
                  child: Panel(
                    padding: const EdgeInsets.symmetric(vertical: 4),
                    child: Column(
                      children: [
                        for (final (i, child) in item.children.indexed)
                          ListTile(
                            // The same kind may be there twice, with other choices.
                            key: ValueKey(
                              item.children.indexWhere(
                                        (x) => x.collection == child.collection,
                                      ) ==
                                      i
                                  ? 'child-${child.collection}'
                                  : 'child-${child.collection}-$i',
                            ),
                            leading: child.icon == null
                                ? null
                                : Icon(contentIcon(child.icon!)),
                            title: Text(child.label),
                            subtitle: child.detail == null
                                ? null
                                : PartsText(child.detail!),
                            trailing: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                if (child.count != null)
                                  Text(
                                    context.number(child.count!),
                                    style: TextStyle(
                                      fontSize: 15,
                                      color: c.ink2,
                                    ),
                                  ),
                                const SizedBox(width: 6),
                                DirectionalIcon(
                                  AppIcons.forward,
                                  size: 20,
                                  color: c.ink2,
                                ),
                              ],
                            ),
                            onTap: () => onChild(child),
                          ),
                      ],
                    ),
                  ),
                ),
              for (final section in item.sections)
                ContentSectionView(
                  section: section,
                  busy: busy,
                  onAction: onAction,
                  onFile: onFile,
                ),
            ],
          ),
        ),
      ],
    );
  }
}

/// Its page on the web: open it, or copy it to send.
class _LinkCard extends ConsumerWidget {
  const _LinkCard({required this.link});

  final String link;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = context.yb;
    final l10n = context.l10n;
    return Panel(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(l10n.webLink, style: TextStyle(fontSize: 13, color: c.ink2)),
          const SizedBox(height: 2),
          Text(
            link,
            textDirection: TextDirection.ltr,
            style: const TextStyle(fontSize: 14, height: 1.4),
          ),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              ActionPill(
                icon: AppIcons.web,
                label: l10n.openLinkAction,
                onPressed: () => openLink(context, ref, link),
              ),
              ActionPill(
                icon: AppIcons.copy,
                label: l10n.copyLink,
                onPressed: () => copyText(context, link, l10n.linkCopied),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
