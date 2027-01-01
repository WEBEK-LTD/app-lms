import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart' show DateFormat;

import '../../core/api/content_models.dart';
import '../../core/providers.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/contact.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/rich_blocks.dart';
import '../../core/widgets/states.dart';
import '../staff/mail_thread_screen.dart' show mailPageProvider;
import '../studio/studio_widgets.dart';
import 'content_chart.dart';
import 'content_common.dart';
import 'content_photos.dart';
import 'content_runner.dart';

/// Opens a file the server gives with the section it is in.
typedef OpenFile = Future<void> Function(String file, String name);

/// A titled group of an entry's facts, text and lines; 326 its numbers, a
/// chart, a table, an email, and buttons of its own.
class ContentSectionView extends ConsumerWidget {
  const ContentSectionView({
    super.key,
    required this.section,
    this.padded = false,
    this.busy,
    this.onAction,
    this.onFile,
  });

  final ContentSection section;

  /// Inside a list with its own padding.
  final bool padded;
  final String? busy;
  final ValueChanged<ContentAction>? onAction;
  final OpenFile? onFile;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = context.yb;
    final s = section;
    final side = padded ? 0.0 : 16.0;
    final note =
        s.tone != null &&
        s.text != null &&
        s.facts.isEmpty &&
        s.lines.isEmpty &&
        s.chart == null &&
        s.table == null;
    final panel = <Widget>[
      if (s.text != null && !note)
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          child: OwnText(
            s.text!,
            style: TextStyle(
              fontSize: 15,
              height: 1.5,
              color: s.tone == null
                  ? null
                  : toneColors(context, contentTone(s.tone!)).$2,
            ),
          ),
        ),
      if (s.chart != null) ContentChartView(chart: s.chart!),
      for (final fact in s.facts) FactLine(fact: fact, onFile: onFile),
      for (final (i, line) in s.lines.indexed) ...[
        if (i > 0 || s.facts.isNotEmpty || (s.text != null && !note))
          Divider(height: 1, indent: 16, endIndent: 16, color: c.line),
        _LineView(line: line),
      ],
      if (s.table != null) _TableView(table: s.table!),
      if (s.html != null)
        ListTile(
          key: const ValueKey('content-html'),
          leading: const Icon(AppIcons.email),
          title: Text(context.l10n.seeEmail),
          trailing: DirectionalIcon(AppIcons.forward, size: 20, color: c.ink2),
          onTap: () => Navigator.of(context, rootNavigator: true).push(
            MaterialPageRoute<void>(
              fullscreenDialog: true,
              builder: (_) => _EmailPage(title: s.title ?? '', html: s.html!),
            ),
          ),
        ),
    ];
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (s.title != null)
          SectionTitle(s.title!, start: padded ? 4 : 20)
        else
          const SizedBox(height: 16),
        if (note)
          Padding(
            padding: EdgeInsets.fromLTRB(side, 0, side, 10),
            child: ContentNote(text: s.text!, tone: contentTone(s.tone!)),
          ),
        if (s.tiles.isNotEmpty)
          Padding(
            padding: EdgeInsets.fromLTRB(side, 0, side, panel.isEmpty ? 0 : 10),
            child: _Tiles(tiles: s.tiles),
          ),
        if (s.imageUrls.isNotEmpty)
          Padding(
            padding: EdgeInsets.fromLTRB(side, 0, side, 10),
            child: ContentPhotos(urls: s.imageUrls),
          ),
        if (s.rich.isNotEmpty)
          Padding(
            padding: EdgeInsets.symmetric(horizontal: padded ? 4 : 20),
            child: RichBlocks(
              blocks: s.rich,
              onLink: (href) => openAnyLink(context, ref, href),
            ),
          ),
        if (panel.isNotEmpty)
          Padding(
            padding: EdgeInsets.symmetric(horizontal: side),
            child: Panel(
              padding: const EdgeInsets.symmetric(vertical: 6),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: panel,
              ),
            ),
          ),
        if (s.actions.isNotEmpty && onAction != null)
          Padding(
            padding: EdgeInsets.fromLTRB(side, 10, side, 0),
            child: ContentButtons(
              actions: s.actions,
              busy: busy,
              onAction: onAction!,
            ),
          ),
      ],
    );
  }
}

/// 326 Something to know, in its colour.
class ContentNote extends StatelessWidget {
  const ContentNote({super.key, required this.text, required this.tone});

  final String text;
  final Tone tone;

  @override
  Widget build(BuildContext context) {
    final (bg, fg) = toneColors(context, tone);
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(16),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(
            switch (tone) {
              Tone.good => AppIcons.check,
              Tone.warn || Tone.bad => AppIcons.error,
              _ => AppIcons.info,
            },
            size: 22,
            color: fg,
          ),
          const SizedBox(width: 10),
          Expanded(
            child: OwnText(
              text,
              style: TextStyle(fontSize: 15, height: 1.45, color: fg),
            ),
          ),
        ],
      ),
    );
  }
}

class _Tiles extends ConsumerWidget {
  const _Tiles({required this.tiles});

  final List<ContentTile> tiles;

  @override
  Widget build(BuildContext context, WidgetRef ref) => LayoutBuilder(
    builder: (context, box) {
      final large = MediaQuery.textScalerOf(context).scale(10) > 13;
      final perRow = large || tiles.length == 1
          ? 1
          : (box.maxWidth / 170).floor().clamp(2, 4);
      const gap = 10.0;
      final width = (box.maxWidth - gap * (perRow - 1)) / perRow;
      // Tiles of a line are as tall as its tallest.
      return Column(
        children: [
          for (var i = 0; i < tiles.length; i += perRow)
            Padding(
              padding: EdgeInsets.only(top: i == 0 ? 0 : gap),
              child: IntrinsicHeight(
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    for (final (j, t)
                        in tiles.skip(i).take(perRow).indexed) ...[
                      if (j > 0) const SizedBox(width: gap),
                      SizedBox(width: width, child: _tile(context, ref, t)),
                    ],
                  ],
                ),
              ),
            ),
        ],
      );
    },
  );

  Widget _tile(BuildContext context, WidgetRef ref, ContentTile t) {
    final c = context.yb;
    final colour = t.tone == null
        ? null
        : toneColors(context, contentTone(t.tone!)).$2;
    return MergeSemantics(
      child: Box(
        radius: 16,
        padding: const EdgeInsets.fromLTRB(14, 12, 14, 12),
        onTap: t.to == null
            ? null
            : () => unawaited(openContent(context, ref, t.to!)),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              t.label,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(fontSize: 13, height: 1.3, color: c.ink2),
            ),
            const SizedBox(height: 4),
            FittedBox(
              fit: BoxFit.scaleDown,
              alignment: AlignmentDirectional.centerStart,
              child: Text(
                isolate(t.value),
                style: TextStyle(
                  fontSize: 22,
                  height: 1.25,
                  fontWeight: FontWeight.w700,
                  color: t.change == null ? colour : null,
                ),
              ),
            ),
            if (t.change != null)
              Text(
                isolate(t.change!),
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                  color: colour ?? c.ink2,
                ),
              ),
            if (t.detail != null)
              Text(
                t.detail!,
                maxLines: 3,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(fontSize: 13, height: 1.35, color: c.ink2),
              ),
          ],
        ),
      ),
    );
  }
}

/// Each line of a table as a card on a phone: its name, then each column
/// beside its own. Wide screens show it as the table it is.
class _TableView extends ConsumerWidget {
  const _TableView({required this.table});

  final ContentTable table;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = context.yb;
    final columns = table.columns;
    return LayoutBuilder(
      builder: (context, box) {
        final wide = columns.length < 3 || box.maxWidth >= columns.length * 120;
        final head = TextStyle(
          fontSize: 13,
          fontWeight: FontWeight.w600,
          color: c.ink2,
        );
        Widget touch(ContentTo? to, Widget child) => to == null
            ? child
            : InkWell(
                onTap: () => unawaited(openContent(context, ref, to)),
                child: child,
              );
        final divider = Divider(
          height: 1,
          indent: 16,
          endIndent: 16,
          color: c.line,
        );
        Widget cell(int i, String text, TextStyle style) => Expanded(
          flex: i == 0 ? 2 : 1,
          child: Padding(
            padding: const EdgeInsetsDirectional.only(end: 8),
            child: Text(
              isolate(text),
              textAlign: i > 0 && columns[i].number
                  ? TextAlign.end
                  : TextAlign.start,
              style: style,
            ),
          ),
        );
        if (wide) {
          return Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 8, 8, 8),
                child: Row(
                  children: [
                    for (final (i, x) in columns.indexed)
                      cell(i, x.label, head),
                  ],
                ),
              ),
              for (final row in table.rows) ...[
                divider,
                touch(
                  row.to,
                  Padding(
                    padding: const EdgeInsets.fromLTRB(16, 10, 8, 10),
                    child: Row(
                      children: [
                        for (final (i, _) in columns.indexed)
                          cell(
                            i,
                            i < row.cells.length ? row.cells[i] : '',
                            TextStyle(
                              fontSize: 14,
                              height: 1.35,
                              fontWeight: i == 0 ? FontWeight.w600 : null,
                              color: i == 0 && row.tone != null
                                  ? toneColors(
                                      context,
                                      contentTone(row.tone!),
                                    ).$2
                                  : null,
                            ),
                          ),
                      ],
                    ),
                  ),
                ),
              ],
            ],
          );
        }
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            for (final (n, row) in table.rows.indexed) ...[
              if (n > 0) divider,
              touch(
                row.to,
                Padding(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 10,
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              isolate(row.cells.firstOrNull ?? ''),
                              style: TextStyle(
                                fontSize: 15,
                                height: 1.4,
                                fontWeight: FontWeight.w600,
                                color: row.tone == null
                                    ? null
                                    : toneColors(
                                        context,
                                        contentTone(row.tone!),
                                      ).$2,
                              ),
                            ),
                          ),
                          if (row.to != null)
                            DirectionalIcon(
                              AppIcons.forward,
                              size: 18,
                              color: c.ink2,
                            ),
                        ],
                      ),
                      const SizedBox(height: 2),
                      Wrap(
                        spacing: 14,
                        runSpacing: 2,
                        children: [
                          for (var i = 1; i < columns.length; i++)
                            if (i < row.cells.length && row.cells[i].isNotEmpty)
                              Text.rich(
                                TextSpan(
                                  text: '${columns[i].label}: ',
                                  style: TextStyle(
                                    fontSize: 13,
                                    height: 1.45,
                                    color: c.ink2,
                                  ),
                                  children: [
                                    TextSpan(
                                      text: isolate(row.cells[i]),
                                      style: TextStyle(
                                        fontWeight: FontWeight.w600,
                                        color: c.ink,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ],
        );
      },
    );
  }
}

/// An email as its reader gets it: nothing in it runs, its links open
/// outside the app.
class _EmailPage extends ConsumerWidget {
  const _EmailPage({required this.title, required this.html});

  final String title;
  final String html;

  @override
  Widget build(BuildContext context, WidgetRef ref) => Scaffold(
    appBar: AppBar(title: Text(title)),
    body: ref.watch(mailPageProvider)(
      html,
      (url) => openLink(context, ref, url),
    ),
  );
}

final _pin = RegExp(
  r'^\s*(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$',
);

/// A fact, and what a touch does with it: a call, a letter, a map, a copy,
/// 326 another page of the app, a file.
class FactLine extends ConsumerStatefulWidget {
  const FactLine({super.key, required this.fact, this.onFile});

  final ContentFact fact;
  final OpenFile? onFile;

  @override
  ConsumerState<FactLine> createState() => _FactLineState();
}

class _FactLineState extends ConsumerState<FactLine> {
  bool _opening = false;

  Future<void> _openFile() async {
    final open = widget.onFile;
    if (open == null || _opening) return;
    setState(() => _opening = true);
    try {
      await open(widget.fact.file!, widget.fact.value);
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _opening = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final l10n = context.l10n;
    final fact = widget.fact;
    final value = fact.value;
    final ltr = !const {
      FactKind.text,
      FactKind.map,
      FactKind.file,
    }.contains(fact.kind);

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

    final to = fact.to;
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
          () => openPage(context, ref, value),
        ),
      ],
      FactKind.map => [
        (AppIcons.map, l10n.openInMaps, () => openLink(context, ref, map())),
      ],
      FactKind.code => [(AppIcons.copy, l10n.copyValue, copy)],
      FactKind.file => [(AppIcons.download, l10n.openLinkAction, _openFile)],
      FactKind.text => const <(IconData, String, VoidCallback)>[],
    };
    final touched = to != null
        ? () => unawaited(openContent(context, ref, to))
        : buttons.isEmpty
        ? null
        : buttons.first.$3;
    final plain = buttons.isEmpty && to == null;
    final style = TextStyle(
      fontSize: 15,
      height: 1.4,
      color: fact.tone == null
          ? null
          : toneColors(context, contentTone(fact.tone!)).$2,
      fontWeight: fact.tone == null ? null : FontWeight.w600,
    );
    return InkWell(
      onLongPress: copy,
      onTap: touched,
      child: Padding(
        padding: EdgeInsetsDirectional.fromSTEB(
          16,
          plain || buttons.isEmpty ? 8 : 2,
          plain ? 16 : 4,
          plain || buttons.isEmpty ? 8 : 2,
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
                  ltr && fact.shown == null
                      ? Text(
                          value,
                          textDirection: TextDirection.ltr,
                          style: style,
                        )
                      : PartsText(fact.shown ?? value, style: style),
                ],
              ),
            ),
            if (_opening)
              const Padding(
                padding: EdgeInsets.all(14),
                child: SizedBox.square(
                  dimension: 20,
                  child: CircularProgressIndicator(strokeWidth: 2),
                ),
              )
            else
              for (final (icon, label, run) in buttons)
                IconButton(tooltip: label, icon: Icon(icon), onPressed: run),
            if (to != null)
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
    );
  }
}

class _LineView extends ConsumerWidget {
  const _LineView({required this.line});

  final ContentLine line;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = context.yb;
    final to = line.to;
    final status = line.status;
    return InkWell(
      onTap: to == null ? null : () => unawaited(openContent(context, ref, to)),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
        child: Row(
          crossAxisAlignment: to == null
              ? CrossAxisAlignment.start
              : CrossAxisAlignment.center,
          children: [
            if (line.imageUrl != null) ...[
              ContentThumb(url: line.imageUrl, icon: '', size: 44),
              const SizedBox(width: 12),
            ],
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  PartsText(
                    line.title,
                    style: const TextStyle(fontSize: 15, height: 1.4),
                  ),
                  if (line.detail != null)
                    PartsText(
                      line.detail!,
                      style: TextStyle(
                        fontSize: 13,
                        height: 1.4,
                        color: c.ink2,
                      ),
                    ),
                  if (status != null)
                    Padding(
                      padding: const EdgeInsets.only(top: 6),
                      child: Tag(status.label, tone: contentTone(status.tone)),
                    ),
                ],
              ),
            ),
            if (line.amount != null) ...[
              const SizedBox(width: 12),
              Text(
                isolate(line.amount!),
                style: const TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
            if (to != null) ...[
              const SizedBox(width: 8),
              DirectionalIcon(AppIcons.forward, size: 20, color: c.ink2),
            ],
          ],
        ),
      ),
    );
  }
}

/// 326 The choices above a list or a page (a period, a kind, a day), side by
/// side; one chosen asks for the page again.
class ContentPicks extends StatelessWidget {
  const ContentPicks({
    super.key,
    required this.picks,
    required this.onChanged,
    this.padding = const EdgeInsets.fromLTRB(16, 4, 16, 8),
  });

  final List<ContentPick> picks;
  final void Function(String name, String value) onChanged;
  final EdgeInsets padding;

  Future<void> _pick(BuildContext context, ContentPick p) async {
    if (p.date) {
      final now = DateTime.now();
      final day = await showDatePicker(
        context: context,
        initialDate: DateTime.tryParse(p.value) ?? now,
        firstDate: DateTime(2020),
        lastDate: DateTime(now.year + 5, 12, 31),
        helpText: p.label,
      );
      if (day != null) onChanged(p.name, DateFormat('yyyy-MM-dd').format(day));
      return;
    }
    final value = await showContentOptions(
      context,
      title: p.label,
      options: p.options,
      value: p.value,
    );
    if (value != null && value != p.value) onChanged(p.name, value);
  }

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      padding: padding,
      child: Row(
        children: [
          for (final (i, p) in picks.indexed)
            Padding(
              padding: EdgeInsetsDirectional.only(start: i == 0 ? 0 : 8),
              child: Semantics(
                button: true,
                child: Material(
                  color: c.surface,
                  shape: StadiumBorder(side: BorderSide(color: c.line)),
                  clipBehavior: Clip.antiAlias,
                  child: InkWell(
                    key: ValueKey('pick-${p.name}'),
                    onTap: () => unawaited(_pick(context, p)),
                    child: Padding(
                      padding: const EdgeInsetsDirectional.fromSTEB(
                        14,
                        10,
                        10,
                        10,
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text(
                            '${p.label}: ',
                            style: TextStyle(fontSize: 14, color: c.ink2),
                          ),
                          Text(
                            _said(context, p),
                            style: const TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                          const SizedBox(width: 4),
                          Icon(AppIcons.expand, size: 18, color: c.ink2),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }

  String _said(BuildContext context, ContentPick p) {
    if (p.date) {
      final day = DateTime.tryParse(p.value);
      return day == null ? '—' : DateFormat.yMMMd(context.lang).format(day);
    }
    return p.options.where((o) => o.value == p.value).firstOrNull?.label ??
        p.value;
  }
}

/// One of several, in a sheet; searched when there are many.
Future<String?> showContentOptions(
  BuildContext context, {
  required String title,
  required List<ContentOption> options,
  required String value,
}) => showModalBottomSheet<String>(
  context: context,
  showDragHandle: true,
  isScrollControlled: true,
  useSafeArea: true,
  constraints: const BoxConstraints(maxWidth: 560),
  builder: (_) => _Options(title: title, options: options, value: value),
);

class _Options extends StatefulWidget {
  const _Options({
    required this.title,
    required this.options,
    required this.value,
  });

  final String title;
  final List<ContentOption> options;
  final String value;

  @override
  State<_Options> createState() => _OptionsState();
}

class _OptionsState extends State<_Options> {
  String _query = '';

  @override
  Widget build(BuildContext context) {
    final all = widget.options;
    final q = _query.trim().toLowerCase();
    final shown = q.isEmpty
        ? all
        : all.where((o) => o.label.toLowerCase().contains(q)).toList();
    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
      child: ConstrainedBox(
        constraints: BoxConstraints(
          maxHeight: MediaQuery.sizeOf(context).height * 0.75,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 8),
              child: Text(
                widget.title,
                style: Theme.of(context).textTheme.titleLarge,
              ),
            ),
            if (all.length > 12)
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
                child: TextField(
                  onChanged: (text) => setState(() => _query = text),
                  decoration: InputDecoration(
                    hintText: context.l10n.searchAction,
                    prefixIcon: const Icon(AppIcons.search),
                  ),
                ),
              ),
            Flexible(
              child: ListView.builder(
                shrinkWrap: true,
                padding: const EdgeInsets.only(bottom: 16),
                itemCount: shown.length,
                itemBuilder: (context, i) {
                  final o = shown[i];
                  return ListTile(
                    key: ValueKey('option-${o.value}'),
                    title: Text(o.label),
                    selected: o.value == widget.value,
                    trailing: o.value == widget.value
                        ? const Icon(AppIcons.check)
                        : null,
                    onTap: () => Navigator.of(context).pop(o.value),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// 326 Reads a file of an entry (or of its whole kind) and opens it on the
/// phone.
OpenFile contentFileOpener(
  BuildContext context,
  WidgetRef ref,
  String kind, {
  String? id,
  String? parent,
  Map<String, String> picks = const {},
}) => (file, name) async {
  final bytes = await contentSource(
    context,
    ref,
  ).file(kind, file, id: id, parent: parent, picks: picks);
  await ref.read(fileDeskProvider).open(name, bytes);
};
