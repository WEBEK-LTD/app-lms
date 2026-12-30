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
import '../../core/widgets/contact.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';
import 'content_action_sheet.dart';
import 'content_common.dart';
import 'content_photos.dart';

/// 315 An entry in full: its photos, its page on the web, everything it
/// holds, what belongs to it (a hotel's rooms) and the dashboard's buttons.
class ContentItemScreen extends ConsumerStatefulWidget {
  const ContentItemScreen({
    super.key,
    required this.kind,
    required this.id,
    this.parent,
    this.onGone,
  });

  final String kind;
  final String id;
  final String? parent;

  /// Beside its list (no way back of its own): called when it is deleted.
  final VoidCallback? onGone;

  @override
  ConsumerState<ContentItemScreen> createState() => _ContentItemScreenState();
}

class _ContentItemScreenState extends ConsumerState<ContentItemScreen> {
  ContentItem? _item;
  Object? _error;
  String? _busy;

  /// This page made the change itself and has the answer already.
  bool _mine = false;

  @override
  void initState() {
    super.initState();
    unawaited(_load());
  }

  Future<void> _load() async {
    try {
      final item = await ref
          .read(apiProvider)
          .contentItem(
            ref.read(appIdProvider),
            widget.kind,
            widget.id,
            parent: widget.parent,
          );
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
    var values = action.values;
    if (action.fields.isNotEmpty) {
      final acted = await showContentAction(
        context,
        action,
        (values) => _send(action, values),
      );
      if (acted == null || !mounted) return;
      return _done(acted);
    }
    if (action.confirm != null) {
      final ok = await confirm(
        context,
        title: action.label,
        text: action.confirm,
        action: action.label,
        destructive: action.tone == 'danger',
      );
      if (!ok || !mounted) return;
    }
    setState(() => _busy = action.id);
    try {
      final acted = await _send(action, values);
      if (mounted) _done(acted);
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _busy = null);
    }
  }

  Future<ContentActed> _send(
    ContentAction action,
    Map<String, String> values,
  ) => ref
      .read(apiProvider)
      .actOnContent(
        ref.read(appIdProvider),
        widget.kind,
        widget.id,
        action.id,
        values: values,
        parent: widget.parent,
      );

  void _done(ContentActed acted) {
    showMessage(context, acted.message ?? context.l10n.saved);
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
    setState(() => _busy = 'delete');
    try {
      await ref
          .read(apiProvider)
          .deleteContent(
            ref.read(appIdProvider),
            widget.kind,
            item.id,
            parent: widget.parent,
          );
      if (!mounted) return;
      showMessage(context, l10n.entryDeleted);
      _changed();
      _gone();
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _busy = null);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final item = _item;
    final kind = ref
        .watch(contentKindsProvider)
        .value
        ?.where((k) => k.id == widget.kind)
        .firstOrNull;
    ref.listen(contentChangesProvider, (_, _) {
      if (!_mine) unawaited(_load());
    });
    return Scaffold(
      appBar: AppBar(
        automaticallyImplyLeading: widget.onGone == null,
        title: Text(kind?.label ?? item?.title ?? ''),
        actions: [
          if (item?.canEdit ?? false)
            IconButton(
              key: const ValueKey('content-edit'),
              tooltip: l10n.edit,
              icon: const Icon(AppIcons.edit),
              onPressed: () => context.push(
                Paths.contentForm(
                  widget.kind,
                  item: widget.id,
                  parent: widget.parent,
                ),
              ),
            ),
          if (item?.canDelete ?? false)
            IconButton(
              key: const ValueKey('content-delete'),
              tooltip: l10n.delete,
              icon: const Icon(AppIcons.delete),
              onPressed: _busy != null ? null : () => _delete(item!),
            ),
        ],
      ),
      body: AnimatedSwitcher(
        duration: const Duration(milliseconds: 200),
        child: item != null
            ? RefreshIndicator(
                onRefresh: _load,
                child: _Body(
                  item: item,
                  busy: _busy,
                  onAction: _act,
                  onChild: (child) => context.push(
                    Paths.contentList(child.collection, parent: widget.id),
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
      ),
    );
  }
}

class _Body extends StatelessWidget {
  const _Body({
    required this.item,
    required this.busy,
    required this.onAction,
    required this.onChild,
  });

  final ContentItem item;
  final String? busy;
  final ValueChanged<ContentAction> onAction;
  final ValueChanged<ContentChild> onChild;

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
                        child: Text(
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
                        for (final child in item.children)
                          ListTile(
                            key: ValueKey('child-${child.collection}'),
                            title: Text(child.label),
                            trailing: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Text(
                                  context.number(child.count),
                                  style: TextStyle(fontSize: 15, color: c.ink2),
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
                ContentSectionView(section: section),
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

/// The dashboard's buttons for an entry.
class ContentButtons extends StatelessWidget {
  const ContentButtons({
    super.key,
    required this.actions,
    required this.busy,
    required this.onAction,
  });

  final List<ContentAction> actions;
  final String? busy;
  final ValueChanged<ContentAction> onAction;

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, box) {
      final half = (box.maxWidth - 10) / 2;
      return Wrap(
        spacing: 10,
        runSpacing: 10,
        children: [
          for (final a in actions)
            SizedBox(
              // The main one, or a long name, takes the line.
              width:
                  actions.length == 1 ||
                      a.tone == 'primary' ||
                      a.label.length > half / 10
                  ? box.maxWidth
                  : half,
              child: BigButton(
                key: ValueKey('act-${a.id}'),
                label: a.label,
                filled: a.tone == 'primary',
                danger: a.tone == 'danger',
                busy: busy == a.id,
                onPressed: busy != null ? null : () => onAction(a),
              ),
            ),
        ],
      );
    },
  );
}

/// A titled group of an entry's facts, text and lines.
class ContentSectionView extends StatelessWidget {
  const ContentSectionView({
    super.key,
    required this.section,
    this.padded = false,
  });

  final ContentSection section;

  /// Inside a list with its own padding.
  final bool padded;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (section.title != null)
          SectionTitle(section.title!, start: padded ? 4 : 20)
        else
          const SizedBox(height: 16),
        Padding(
          padding: EdgeInsets.symmetric(horizontal: padded ? 0 : 16),
          child: Panel(
            padding: const EdgeInsets.symmetric(vertical: 6),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                if (section.text != null)
                  Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 16,
                      vertical: 8,
                    ),
                    child: OwnText(
                      section.text!,
                      style: const TextStyle(fontSize: 15, height: 1.5),
                    ),
                  ),
                for (final fact in section.facts) FactLine(fact: fact),
                for (final (i, line) in section.lines.indexed) ...[
                  if (i > 0 || section.facts.isNotEmpty || section.text != null)
                    Divider(
                      height: 1,
                      indent: 16,
                      endIndent: 16,
                      color: c.line,
                    ),
                  _LineView(line: line),
                ],
              ],
            ),
          ),
        ),
      ],
    );
  }
}

final _pin = RegExp(
  r'^\s*(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$',
);

/// A page or a file of the dashboard needs its session: it opens in the app,
/// signed in. Null for any other address.
String? dashboardPageOf(String api, String value) {
  final url = Uri.tryParse(value);
  if (url == null || url.scheme != 'https') return null;
  if (url.host != Uri.parse(api).host) return null;
  final first = url.pathSegments.firstOrNull;
  if (first != 'dashboard' && first != 'studio') return null;
  return '${url.path}${url.hasQuery ? '?${url.query}' : ''}';
}

/// A fact, and what a touch does with it: a call, a letter, a map, a copy.
class FactLine extends ConsumerWidget {
  const FactLine({super.key, required this.fact});

  final ContentFact fact;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = context.yb;
    final l10n = context.l10n;
    final value = fact.value;
    final ltr = fact.kind != FactKind.text && fact.kind != FactKind.map;

    void copy() => copyText(context, value, l10n.valueCopied);
    String map() {
      final pin = _pin.firstMatch(value);
      final platform = Theme.of(context).platform;
      return pin == null
          ? mapsUrl(platform, query: value)
          : mapsUrl(
              platform,
              lat: double.parse(pin.group(1)!),
              lng: double.parse(pin.group(2)!),
            );
    }

    final buttons = switch (fact.kind) {
      FactKind.phone => [
        (
          AppIcons.phone,
          l10n.call,
          () => openLink(context, ref, telUrl(value)),
        ),
        (
          AppIcons.whatsapp,
          l10n.whatsappAction,
          () => openLink(context, ref, whatsappUrl(value)),
        ),
      ],
      FactKind.email => [
        (
          AppIcons.email,
          l10n.emailAction,
          () => openLink(context, ref, 'mailto:$value'),
        ),
      ],
      FactKind.link => [
        (
          AppIcons.web,
          l10n.openLinkAction,
          () {
            final page = dashboardPageOf(
              ref.read(configProvider).apiBaseUrl,
              value,
            );
            if (page == null) {
              openLink(context, ref, value);
            } else {
              context.push(Paths.sitePage(page, fact.label));
            }
          },
        ),
      ],
      FactKind.map => [
        (AppIcons.map, l10n.openInMaps, () => openLink(context, ref, map())),
      ],
      FactKind.code => [(AppIcons.copy, l10n.copyValue, copy)],
      FactKind.text => const <(IconData, String, VoidCallback)>[],
    };
    return InkWell(
      onLongPress: copy,
      onTap: buttons.isEmpty ? null : buttons.first.$3,
      child: Padding(
        padding: EdgeInsetsDirectional.fromSTEB(
          16,
          buttons.isEmpty ? 8 : 2,
          buttons.isEmpty ? 16 : 4,
          buttons.isEmpty ? 8 : 2,
        ),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    fact.label,
                    style: TextStyle(fontSize: 13, color: c.ink2),
                  ),
                  const SizedBox(height: 2),
                  ltr
                      ? Text(
                          value,
                          textDirection: TextDirection.ltr,
                          style: const TextStyle(fontSize: 15, height: 1.4),
                        )
                      : OwnText(
                          value,
                          style: const TextStyle(fontSize: 15, height: 1.4),
                        ),
                ],
              ),
            ),
            for (final (icon, label, run) in buttons)
              IconButton(tooltip: label, icon: Icon(icon), onPressed: run),
          ],
        ),
      ),
    );
  }
}

class _LineView extends StatelessWidget {
  const _LineView({required this.line});

  final ContentLine line;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (line.imageUrl != null) ...[
            ContentThumb(url: line.imageUrl, icon: '', size: 44),
            const SizedBox(width: 12),
          ],
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                OwnText(
                  line.title,
                  style: const TextStyle(fontSize: 15, height: 1.4),
                ),
                if (line.detail != null)
                  OwnText(
                    line.detail!,
                    style: TextStyle(fontSize: 13, height: 1.4, color: c.ink2),
                  ),
              ],
            ),
          ),
          if (line.amount != null) ...[
            const SizedBox(width: 12),
            Text(
              isolate(line.amount!),
              style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600),
            ),
          ],
        ],
      ),
    );
  }
}
