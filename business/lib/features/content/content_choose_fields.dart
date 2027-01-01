import 'dart:async';
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/content_models.dart';
import '../../core/providers.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/contact.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';
import 'content_common.dart';
import 'content_draft.dart';
import 'content_fields.dart';

/// 326 A file for a form (a CSV, a PDF, a key), sent as soon as it is chosen.
class ContentFileField extends ConsumerWidget {
  const ContentFileField({super.key, required this.draft, required this.field});

  final ContentDraft draft;
  final ContentField field;

  Future<void> _choose(BuildContext context, WidgetRef ref) async {
    FocusScope.of(context).unfocus();
    final l10n = context.l10n;
    final String name;
    final chosen = await ref.read(fileDeskProvider).choose(field.accept);
    if (chosen == null || !context.mounted) return;
    name = chosen.name;
    final ending = name.toLowerCase();
    if (field.accept.isNotEmpty &&
        !field.accept.any((e) => ending.endsWith(e.toLowerCase()))) {
      return showMessage(context, l10n.fileEndings(field.accept.join(', ')));
    }
    final most = field.max ?? 25;
    if (chosen.bytes.length > most * 1024 * 1024) {
      return showMessage(context, l10n.fileTooLarge(context.number(most)));
    }
    final file = DraftFile(name, chosen.bytes.length);
    draft.files[field.name] = file;
    draft.touch();
    try {
      final id = await ref
          .read(contentSourceProvider)
          .uploadFile(name, chosen.bytes);
      draft.values.values[field.name] = id;
    } on Object catch (e) {
      file.failed = true;
      if (context.mounted) showError(context, e);
    }
    file.uploading = false;
    if (ref.context.mounted) draft.touch();
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = context.yb;
    final l10n = context.l10n;
    final file = draft.files[field.name];
    final wrong = draft.errorOf(field.name);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Panel(
          padding: EdgeInsets.zero,
          child: ListTile(
            key: ValueKey('file-${field.name}'),
            leading: file?.uploading ?? false
                ? const SizedBox.square(
                    dimension: 24,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                : Icon(
                    file == null
                        ? AppIcons.attach
                        : file.failed
                        ? AppIcons.error
                        : AppIcons.check,
                    color: file?.failed ?? false ? c.danger : null,
                  ),
            title: Text(fieldLabel(field)),
            subtitle: Text(
              file == null
                  ? field.hint ??
                        (field.accept.isEmpty
                            ? l10n.chooseFile
                            : field.accept.join(', '))
                  : isolate(file.name),
            ),
            trailing: file == null || file.uploading
                ? null
                : IconButton(
                    tooltip: l10n.clearValue,
                    icon: const Icon(AppIcons.close),
                    onPressed: () {
                      draft.files.remove(field.name);
                      draft.values.values[field.name] = '';
                      draft.touch();
                    },
                  ),
            onTap: file?.uploading ?? false
                ? null
                : () => unawaited(_choose(context, ref)),
          ),
        ),
        if (wrong != null)
          Padding(
            padding: const EdgeInsets.fromLTRB(4, 6, 4, 0),
            child: Text(
              wrong,
              style: TextStyle(fontSize: 12, height: 1.4, color: c.danger),
            ),
          ),
      ],
    );
  }
}

/// 326 One entry of another kind (a client, an app), searched for.
class ContentFindField extends StatefulWidget {
  const ContentFindField({
    super.key,
    required this.field,
    required this.value,
    required this.error,
    required this.onChanged,
  });

  final ContentField field;
  final String value;
  final String? error;
  final ValueChanged<String> onChanged;

  @override
  State<ContentFindField> createState() => _ContentFindFieldState();
}

class _ContentFindFieldState extends State<ContentFindField> {
  late final _names = {for (final o in widget.field.options) o.value: o.label};

  @override
  Widget build(BuildContext context) => ContentChosen(
    field: widget.field,
    text: widget.value.isEmpty ? '' : _names[widget.value] ?? widget.value,
    error: widget.error,
    icon: AppIcons.search,
    onTap: () async {
      final row = await showContentFinder(context, widget.field);
      if (row == null) return;
      _names[row.id] = row.title;
      widget.onChanged(row.id);
    },
    onClear: widget.field.required ? null : () => widget.onChanged(''),
  );
}

/// 326 Several of them, or of a list of options: each on a chip.
class ContentManyField extends StatefulWidget {
  const ContentManyField({
    super.key,
    required this.field,
    required this.value,
    required this.error,
    required this.onChanged,
  });

  final ContentField field;

  /// A JSON list of IDs.
  final String value;
  final String? error;
  final ValueChanged<String> onChanged;

  @override
  State<ContentManyField> createState() => _ContentManyFieldState();
}

class _ContentManyFieldState extends State<ContentManyField> {
  late final _names = {for (final o in widget.field.options) o.value: o.label};

  List<String> get _ids {
    try {
      final list = jsonDecode(widget.value.isEmpty ? '[]' : widget.value);
      return [for (final v in list is List ? list : const []) '$v'];
    } on FormatException {
      return const [];
    }
  }

  void _set(List<String> ids) => widget.onChanged(jsonEncode(ids));

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final f = widget.field;
    final ids = _ids;
    final wrong = widget.error;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(4, 0, 4, 8),
          child: Text(
            fieldLabel(f),
            style: TextStyle(fontSize: 14, color: c.ink2),
          ),
        ),
        Wrap(
          spacing: 8,
          runSpacing: 4,
          children: [
            if (f.from == null)
              for (final o in f.options)
                FilterChip(
                  key: ValueKey('many-${o.value}'),
                  label: Text(
                    o.label,
                    style: ids.contains(o.value)
                        ? TextStyle(color: c.onInk)
                        : null,
                  ),
                  selected: ids.contains(o.value),
                  onSelected: (on) => _set(
                    on
                        ? [...ids, o.value]
                        : [
                            for (final id in ids)
                              if (id != o.value) id,
                          ],
                  ),
                )
            else ...[
              for (final id in ids)
                InputChip(
                  key: ValueKey('many-$id'),
                  label: Text(_names[id] ?? id),
                  onDeleted: () => _set([
                    for (final other in ids)
                      if (other != id) other,
                  ]),
                ),
              ActionPill(
                key: ValueKey('many-add-${f.name}'),
                icon: AppIcons.add,
                label: context.l10n.addRow,
                onPressed: () async {
                  final row = await showContentFinder(context, f);
                  if (row == null || ids.contains(row.id)) return;
                  _names[row.id] = row.title;
                  _set([...ids, row.id]);
                },
              ),
            ],
          ],
        ),
        if (wrong != null || f.hint != null)
          Padding(
            padding: const EdgeInsets.fromLTRB(4, 6, 4, 0),
            child: Text(
              wrong ?? f.hint!,
              style: TextStyle(
                fontSize: 12,
                height: 1.4,
                color: wrong != null ? c.danger : c.ink2,
              ),
            ),
          ),
      ],
    );
  }
}

/// Finds an entry of the kind a field names.
Future<ContentRow?> showContentFinder(
  BuildContext context,
  ContentField field,
) => showModalBottomSheet<ContentRow>(
  context: context,
  showDragHandle: true,
  isScrollControlled: true,
  useSafeArea: true,
  constraints: const BoxConstraints(maxWidth: 560),
  builder: (_) => _Finder(title: field.label, from: field.from!),
);

class _Finder extends ConsumerStatefulWidget {
  const _Finder({required this.title, required this.from});

  final String title;
  final ContentTo from;

  @override
  ConsumerState<_Finder> createState() => _FinderState();
}

class _FinderState extends ConsumerState<_Finder> {
  ContentPage? _page;
  Object? _error;
  Timer? _typing;
  int _asked = 0;

  @override
  void initState() {
    super.initState();
    unawaited(_find(''));
  }

  @override
  void dispose() {
    _typing?.cancel();
    super.dispose();
  }

  Future<void> _find(String text) async {
    final asked = ++_asked;
    try {
      final page = await ref
          .read(contentSourceProvider)
          .list(
            widget.from.kind,
            search: text.trim(),
            filter: widget.from.filter,
            parent: widget.from.parent,
            picks: widget.from.picks,
          );
      if (mounted && asked == _asked) {
        setState(() {
          _page = page;
          _error = null;
        });
      }
    } on Object catch (e) {
      if (mounted && asked == _asked) setState(() => _error = e);
    }
  }

  @override
  Widget build(BuildContext context) {
    final page = _page;
    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
      child: SizedBox(
        height: MediaQuery.sizeOf(context).height * 0.75,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 8),
              child: Text(
                widget.title,
                style: Theme.of(context).textTheme.titleLarge,
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
              child: TextField(
                key: const ValueKey('finder-search'),
                onChanged: (text) {
                  _typing?.cancel();
                  _typing = Timer(
                    const Duration(milliseconds: 350),
                    () => unawaited(_find(text)),
                  );
                },
                decoration: InputDecoration(
                  hintText: context.l10n.searchAction,
                  prefixIcon: const Icon(AppIcons.search),
                ),
              ),
            ),
            Expanded(
              child: _error != null
                  ? ErrorState(
                      error: _error!,
                      onRetry: () => unawaited(_find('')),
                    )
                  : page == null
                  ? const LoadingState()
                  : page.items.isEmpty
                  ? EmptyState(title: context.l10n.nothingFound)
                  : ListView.builder(
                      padding: const EdgeInsets.only(bottom: 16),
                      itemCount: page.items.length,
                      itemBuilder: (context, i) {
                        final row = page.items[i];
                        final more = [
                          ?row.subtitle,
                          ...row.meta,
                        ].map(isolate).join(' · ');
                        return ListTile(
                          key: ValueKey('found-${row.id}'),
                          title: Text(isolate(row.title)),
                          subtitle: more.isEmpty
                              ? null
                              : Text(
                                  more,
                                  maxLines: 2,
                                  overflow: TextOverflow.ellipsis,
                                ),
                          trailing: row.status == null
                              ? null
                              : Tag(
                                  row.status!.label,
                                  tone: contentTone(row.status!.tone),
                                ),
                          onTap: () => Navigator.of(context).pop(row),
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
