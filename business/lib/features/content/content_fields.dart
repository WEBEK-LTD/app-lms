import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart' show DateFormat;

import '../../core/api/content_models.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/contact.dart';
import '../../core/widgets/digits.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import 'content_draft.dart';
import 'content_picture_field.dart';

/// 315 The fields of a form the server describes, in its sections; those
/// that depend on another appear when it has the right value.
class ContentFields extends StatelessWidget {
  const ContentFields({
    super.key,
    required this.draft,
    this.enabled = true,
    this.keys,
  });

  final ContentDraft draft;
  final bool enabled;

  /// Where each field is, to bring a wrong one into view.
  final Map<String, GlobalKey>? keys;

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: draft,
    builder: (context, _) {
      final c = context.yb;
      final sections = <(String?, List<ContentField>)>[];
      for (final f in draft.form.fields) {
        if (sections.isEmpty || f.section != null) {
          sections.add((f.section, []));
        }
        sections.last.$2.add(f);
      }
      return IgnorePointer(
        ignoring: !enabled,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            for (final (title, fields) in sections)
              if (fields.any((f) => f.shownFor(draft.values.values)))
                Padding(
                  key: ValueKey('section-${fields.first.name}'),
                  padding: const EdgeInsets.only(bottom: 20),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      if (title != null)
                        Padding(
                          padding: const EdgeInsets.fromLTRB(4, 8, 4, 12),
                          child: Semantics(
                            header: true,
                            child: Text(
                              title,
                              style: Theme.of(context).textTheme.titleMedium,
                            ),
                          ),
                        ),
                      for (final f in fields)
                        AnimatedSize(
                          duration: const Duration(milliseconds: 180),
                          alignment: Alignment.topCenter,
                          child: f.shownFor(draft.values.values)
                              ? Padding(
                                  key: keys?.putIfAbsent(f.name, GlobalKey.new),
                                  padding: const EdgeInsets.only(bottom: 14),
                                  child: _field(f),
                                )
                              : const SizedBox(width: double.infinity),
                        ),
                    ],
                  ),
                ),
            if (sections.isEmpty)
              Text(context.l10n.nothingYet, style: TextStyle(color: c.ink2)),
          ],
        ),
      );
    },
  );

  Widget _field(ContentField f) => switch (f.kind) {
    FieldKind.pictures => ContentPictureField(draft: draft, field: f),
    FieldKind.rows => _RowsField(draft: draft, field: f),
    _ => ContentFieldInput(
      key: ValueKey('field-${f.name}'),
      draft: draft,
      where: draft.values,
      field: f,
      error: draft.errorOf,
    ),
  };
}

String fieldLabel(ContentField f) => [
  f.label,
  if (f.unit != null) '(${isolate(f.unit!)})',
  if (f.required) '*',
].join(' ');

/// One field that keeps a text: typed, chosen or switched.
class ContentFieldInput extends StatelessWidget {
  const ContentFieldInput({
    super.key,
    required this.draft,
    required this.where,
    required this.field,
    required this.error,
  });

  final ContentDraft draft;

  /// The form's values, or a row's.
  final DraftValues where;
  final ContentField field;
  final String? Function(String name) error;

  @override
  Widget build(BuildContext context) {
    final f = field;
    void set(String value) => draft.set(where, f.name, value);
    return switch (f.kind) {
      FieldKind.toggle => _Toggle(
        field: f,
        value: where[f.name] == 'on',
        error: error(f.name),
        onChanged: (on) => set(on ? 'on' : ''),
      ),
      FieldKind.checks => _Checks(
        draft: draft,
        where: where,
        field: f,
        error: error,
      ),
      FieldKind.select => _Select(
        field: f,
        value: where[f.name],
        error: error(f.name),
        onChanged: set,
      ),
      FieldKind.date || FieldKind.time || FieldKind.datetime => _Moment(
        field: f,
        value: where[f.name],
        error: error(f.name),
        onChanged: set,
      ),
      FieldKind.colour => _Colour(
        field: f,
        value: where[f.name],
        error: error(f.name),
        onChanged: set,
      ),
      FieldKind.place => _Place(
        draft: draft,
        where: where,
        field: f,
        error: error,
      ),
      _ => _Typed(
        field: f,
        value: where[f.name],
        error: error(f.name),
        onChanged: set,
      ),
    };
  }
}

/// A field typed on the keyboard. It keeps its own text; [value] is what it
/// starts with.
class _Typed extends StatefulWidget {
  const _Typed({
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
  State<_Typed> createState() => _TypedState();
}

class _TypedState extends State<_Typed> {
  late final _text = TextEditingController(text: widget.value);

  @override
  void dispose() {
    _text.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final f = widget.field;
    final long = f.kind == FieldKind.long;
    final number =
        f.kind == FieldKind.whole ||
        f.kind == FieldKind.decimal ||
        f.kind == FieldKind.money;
    final ltr =
        number ||
        f.kind == FieldKind.url ||
        f.kind == FieldKind.phone ||
        f.kind == FieldKind.email;
    final max = f.max;
    final counted = long && max != null && max <= 5000;
    return TextField(
      controller: _text,
      onChanged: (text) => widget.onChanged(
        number || f.kind == FieldKind.phone ? latinDigits(text) : text,
      ),
      keyboardType: switch (f.kind) {
        FieldKind.long => TextInputType.multiline,
        FieldKind.whole => const TextInputType.numberWithOptions(signed: true),
        FieldKind.decimal || FieldKind.money =>
          const TextInputType.numberWithOptions(decimal: true, signed: true),
        FieldKind.url => TextInputType.url,
        FieldKind.phone => TextInputType.phone,
        FieldKind.email => TextInputType.emailAddress,
        _ => TextInputType.text,
      },
      autocorrect: !ltr,
      textCapitalization: ltr
          ? TextCapitalization.none
          : TextCapitalization.sentences,
      textDirection: ltr ? TextDirection.ltr : null,
      minLines: long ? 3 : 1,
      maxLines: long ? 14 : 1,
      maxLength: counted ? max : null,
      inputFormatters: counted || max == null
          ? null
          : [LengthLimitingTextInputFormatter(max)],
      textInputAction: long ? TextInputAction.newline : TextInputAction.next,
      decoration: InputDecoration(
        labelText: fieldLabel(f),
        alignLabelWithHint: long,
        helperText: f.hint,
        helperMaxLines: 5,
        errorText: widget.error,
        errorMaxLines: 4,
      ),
    );
  }
}

class _Toggle extends StatelessWidget {
  const _Toggle({
    required this.field,
    required this.value,
    required this.error,
    required this.onChanged,
  });

  final ContentField field;
  final bool value;
  final String? error;
  final ValueChanged<bool> onChanged;

  @override
  Widget build(BuildContext context) => Panel(
    padding: EdgeInsets.zero,
    child: SwitchListTile(
      value: value,
      onChanged: onChanged,
      title: Text(field.label),
      subtitle: error != null
          ? Text(error!, style: TextStyle(color: context.yb.danger))
          : field.hint == null
          ? null
          : Text(field.hint!),
    ),
  );
}

/// A field that opens something to choose from: it looks like the typed ones.
class _Chosen extends StatelessWidget {
  const _Chosen({
    required this.field,
    required this.text,
    required this.error,
    required this.icon,
    required this.onTap,
    this.onClear,
  });

  final ContentField field;
  final String text;
  final String? error;
  final IconData icon;
  final VoidCallback onTap;
  final VoidCallback? onClear;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    child: InkWell(
      borderRadius: BorderRadius.circular(14),
      onTap: () {
        FocusScope.of(context).unfocus();
        onTap();
      },
      child: InputDecorator(
        isEmpty: text.isEmpty,
        decoration: InputDecoration(
          labelText: fieldLabel(field),
          helperText: field.hint,
          helperMaxLines: 5,
          errorText: error,
          errorMaxLines: 4,
          suffixIcon: onClear != null && text.isNotEmpty
              ? IconButton(
                  tooltip: context.l10n.clearValue,
                  icon: const Icon(AppIcons.close),
                  onPressed: onClear,
                )
              : Icon(icon),
        ),
        child: text.isEmpty
            ? null
            : Text(text, style: Theme.of(context).textTheme.bodyLarge),
      ),
    ),
  );
}

class _Select extends StatelessWidget {
  const _Select({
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
  Widget build(BuildContext context) {
    final chosen = field.options.where((o) => o.value == value).firstOrNull;
    return _Chosen(
      field: field,
      text: chosen?.label ?? value,
      error: error,
      icon: AppIcons.expand,
      onTap: () async {
        final picked = await showModalBottomSheet<String>(
          context: context,
          showDragHandle: true,
          isScrollControlled: true,
          useSafeArea: true,
          constraints: const BoxConstraints(maxWidth: 560),
          builder: (_) => _Options(field: field, value: value),
        );
        if (picked != null) onChanged(picked);
      },
    );
  }
}

class _Options extends StatefulWidget {
  const _Options({required this.field, required this.value});

  final ContentField field;
  final String value;

  @override
  State<_Options> createState() => _OptionsState();
}

class _OptionsState extends State<_Options> {
  String _query = '';

  @override
  Widget build(BuildContext context) {
    final all = widget.field.options;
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
                widget.field.label,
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
              child: ListView(
                shrinkWrap: true,
                padding: const EdgeInsets.only(bottom: 16),
                children: [
                  for (final o in shown)
                    ListTile(
                      key: ValueKey('option-${o.value}'),
                      title: Text(o.label),
                      selected: o.value == widget.value,
                      trailing: o.value == widget.value
                          ? const Icon(AppIcons.check)
                          : null,
                      onTap: () => Navigator.of(context).pop(o.value),
                    ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _Checks extends StatelessWidget {
  const _Checks({
    required this.draft,
    required this.where,
    required this.field,
    required this.error,
  });

  final ContentDraft draft;
  final DraftValues where;
  final ContentField field;
  final String? Function(String name) error;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final wrong =
        error(field.name) ??
        field.options.map((o) => error(o.value)).nonNulls.firstOrNull;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(4, 0, 4, 8),
          child: Text(
            fieldLabel(field),
            style: TextStyle(fontSize: 14, color: c.ink2),
          ),
        ),
        Wrap(
          spacing: 8,
          runSpacing: 4,
          children: [
            for (final o in field.options)
              FilterChip(
                key: ValueKey('check-${o.value}'),
                label: Text(
                  o.label,
                  style: where[o.value] == 'on'
                      ? TextStyle(color: c.onInk)
                      : null,
                ),
                selected: where[o.value] == 'on',
                onSelected: (on) => draft.set(where, o.value, on ? 'on' : ''),
              ),
          ],
        ),
        if (wrong != null || field.hint != null)
          Padding(
            padding: const EdgeInsets.fromLTRB(4, 6, 4, 0),
            child: Text(
              wrong ?? field.hint!,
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

String _two(int n) => n.toString().padLeft(2, '0');
String _day(DateTime d) =>
    '${d.year.toString().padLeft(4, '0')}-${_two(d.month)}-${_two(d.day)}';

/// A day, a time, or both, as the dashboard's form writes them
/// (2026-12-30, 18:30, 2026-12-30T18:30).
class _Moment extends StatelessWidget {
  const _Moment({
    required this.field,
    required this.value,
    required this.error,
    required this.onChanged,
  });

  final ContentField field;
  final String value;
  final String? error;
  final ValueChanged<String> onChanged;

  static TimeOfDay? _time(String text) {
    final m = RegExp(r'^(\d{1,2}):(\d{2})').firstMatch(text);
    if (m == null) return null;
    final hour = int.parse(m.group(1)!);
    return hour > 23
        ? null
        : TimeOfDay(hour: hour, minute: int.parse(m.group(2)!));
  }

  String _shown(BuildContext context) {
    if (value.isEmpty || field.kind == FieldKind.time) return value;
    final at = DateTime.tryParse(value);
    if (at == null) return value;
    final day = DateFormat.yMMMEd(context.lang).format(at);
    return field.kind == FieldKind.date
        ? day
        : '$day, ${_two(at.hour)}:${_two(at.minute)}';
  }

  Future<void> _pick(BuildContext context) async {
    final now = DateTime.now();
    final at = DateTime.tryParse(value);
    String? day;
    if (field.kind != FieldKind.time) {
      final picked = await showDatePicker(
        context: context,
        initialDate: at ?? now,
        firstDate: DateTime(1900),
        lastDate: DateTime(now.year + 30, 12, 31),
        helpText: field.label,
      );
      if (picked == null || !context.mounted) return;
      day = _day(picked);
      if (field.kind == FieldKind.date) return onChanged(day);
    }
    final time = await showTimePicker(
      context: context,
      initialTime: field.kind == FieldKind.time
          ? _time(value) ?? const TimeOfDay(hour: 9, minute: 0)
          : at == null
          ? const TimeOfDay(hour: 9, minute: 0)
          : TimeOfDay.fromDateTime(at),
      helpText: field.label,
    );
    if (time == null) return;
    final text = '${_two(time.hour)}:${_two(time.minute)}';
    onChanged(day == null ? text : '${day}T$text');
  }

  @override
  Widget build(BuildContext context) => _Chosen(
    field: field,
    text: _shown(context),
    error: error,
    icon: field.kind == FieldKind.time ? AppIcons.schedule : AppIcons.when,
    onTap: () => unawaited(_pick(context)),
    onClear: field.required ? null : () => onChanged(''),
  );
}

Color? _colourOf(String text) {
  final m = RegExp(r'^#?([0-9a-fA-F]{6})$').firstMatch(text.trim());
  return m == null
      ? null
      : Color(0xFF000000 | int.parse(m.group(1)!, radix: 16));
}

class _Colour extends StatelessWidget {
  const _Colour({
    required this.field,
    required this.value,
    required this.error,
    required this.onChanged,
  });

  final ContentField field;
  final String value;
  final String? error;
  final ValueChanged<String> onChanged;

  static const _some = [
    '#0E0D24', '#FFFFFF', '#FF5A1F', '#B42318', '#D97706', '#CA8A04', //
    '#1F7A4D', '#0F766E', '#0369A1', '#34336B', '#7C3AED', '#BE185D',
  ];

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _Typed(
          // A colour touched below is written in the box.
          key: ValueKey(_some.contains(value) ? value : 'typed'),
          field: field,
          value: value,
          error: error,
          onChanged: onChanged,
        ),
        const SizedBox(height: 10),
        Wrap(
          spacing: 10,
          runSpacing: 10,
          children: [
            for (final hex in _some)
              Semantics(
                button: true,
                selected: value.toUpperCase() == hex,
                label: hex,
                child: InkResponse(
                  onTap: () => onChanged(hex),
                  child: Container(
                    width: 36,
                    height: 36,
                    decoration: BoxDecoration(
                      color: _colourOf(hex),
                      shape: BoxShape.circle,
                      border: Border.all(
                        color: value.toUpperCase() == hex ? c.ink : c.line,
                        width: value.toUpperCase() == hex ? 3 : 1,
                      ),
                    ),
                  ),
                ),
              ),
            if (_colourOf(value) case final Color own
                when !_some.contains(value.toUpperCase()))
              Container(
                width: 36,
                height: 36,
                decoration: BoxDecoration(
                  color: own,
                  shape: BoxShape.circle,
                  border: Border.all(color: c.ink, width: 3),
                ),
              ),
          ],
        ),
      ],
    );
  }
}

/// A place in what somebody pasted: "30.04, 31.23", or a Google Maps or
/// Apple Maps link that has it.
(String, String)? placeIn(String text) {
  final t = latinDigits(text);
  const n = r'(-?\d{1,3}(?:\.\d+)?)';
  for (final pattern in [
    RegExp('!3d$n!4d$n'),
    RegExp('@$n,$n'),
    RegExp(
      '(?:q|ll|query|center|coordinate|destination)=(?:loc:)?$n(?:,|%2C)$n',
    ),
    RegExp('^\\s*$n\\s*[,;\\s]\\s*$n\\s*\$'),
  ]) {
    final m = pattern.firstMatch(t);
    if (m == null) continue;
    final lat = double.parse(m.group(1)!);
    final lng = double.parse(m.group(2)!);
    if (lat.abs() <= 90 && lng.abs() <= 180) return (m.group(1)!, m.group(2)!);
  }
  return null;
}

/// Where it is: its point on the map, pasted from the phone's maps.
class _Place extends ConsumerStatefulWidget {
  const _Place({
    required this.draft,
    required this.where,
    required this.field,
    required this.error,
  });

  final ContentDraft draft;
  final DraftValues where;
  final ContentField field;
  final String? Function(String name) error;

  @override
  ConsumerState<_Place> createState() => _PlaceState();
}

class _PlaceState extends ConsumerState<_Place> {
  late final _text = TextEditingController(text: _saved);
  bool _wrong = false;

  String get _lat => widget.where[widget.field.latName];
  String get _lng => widget.where[widget.field.lngName];
  String get _saved => _lat.isEmpty || _lng.isEmpty ? '' : '$_lat, $_lng';

  @override
  void dispose() {
    _text.dispose();
    super.dispose();
  }

  void _set(String text) {
    final place = placeIn(text);
    final f = widget.field;
    setState(() => _wrong = text.trim().isNotEmpty && place == null);
    widget.draft
      ..set(widget.where, f.latName, place?.$1 ?? '')
      ..set(widget.where, f.lngName, place?.$2 ?? '');
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final f = widget.field;
    final error =
        widget.error(f.latName) ??
        widget.error(f.lngName) ??
        widget.error(f.name) ??
        (_wrong ? l10n.placeNotRead : null);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        TextField(
          controller: _text,
          onChanged: _set,
          textDirection: TextDirection.ltr,
          keyboardType: TextInputType.url,
          autocorrect: false,
          decoration: InputDecoration(
            labelText: fieldLabel(f),
            helperText: f.hint ?? l10n.placeHint,
            helperMaxLines: 5,
            errorText: error,
            errorMaxLines: 4,
            prefixIcon: const Icon(AppIcons.location),
          ),
        ),
        const SizedBox(height: 8),
        ActionPill(
          icon: AppIcons.map,
          label: _saved.isEmpty ? l10n.openMaps : l10n.seeOnMap,
          onPressed: () => openLink(
            context,
            ref,
            mapsUrl(
              Theme.of(context).platform,
              query: _saved.isEmpty ? '' : null,
              lat: double.tryParse(_lat),
              lng: double.tryParse(_lng),
            ),
          ),
        ),
      ],
    );
  }
}

/// Several of the same thing inside an entry (sizes, questions, steps).
class _RowsField extends StatelessWidget {
  const _RowsField({required this.draft, required this.field});

  final ContentDraft draft;
  final ContentField field;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final l10n = context.l10n;
    final rows = draft.rows(field.name);
    final wrong = draft.errorOf(field.name);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(4, 0, 4, 8),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                fieldLabel(field),
                style: const TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w600,
                ),
              ),
              if (field.hint != null)
                Text(
                  field.hint!,
                  style: TextStyle(fontSize: 13, height: 1.4, color: c.ink2),
                ),
              if (wrong != null)
                Text(
                  wrong,
                  style: TextStyle(fontSize: 13, height: 1.4, color: c.danger),
                ),
            ],
          ),
        ),
        for (final (i, row) in rows.indexed)
          Padding(
            key: ObjectKey(row),
            padding: const EdgeInsets.only(bottom: 10),
            child: Panel(
              padding: const EdgeInsetsDirectional.fromSTEB(12, 4, 4, 0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          context.number(i + 1),
                          style: TextStyle(
                            fontWeight: FontWeight.w700,
                            color: c.ink2,
                          ),
                        ),
                      ),
                      if (rows.length > 1) ...[
                        IconButton(
                          tooltip: l10n.moveUp,
                          icon: const Icon(AppIcons.collapse),
                          onPressed: i == 0
                              ? null
                              : () => draft.moveRow(field.name, i, i - 1),
                        ),
                        IconButton(
                          tooltip: l10n.moveDown,
                          icon: const Icon(AppIcons.expand),
                          onPressed: i == rows.length - 1
                              ? null
                              : () => draft.moveRow(field.name, i, i + 1),
                        ),
                      ],
                      IconButton(
                        key: ValueKey('remove-${field.name}-$i'),
                        tooltip: l10n.removeRow,
                        icon: const Icon(AppIcons.close),
                        onPressed: () => draft.removeRow(field.name, row),
                      ),
                    ],
                  ),
                  for (final f in field.fields)
                    if (f.shownFor(row.values))
                      Padding(
                        padding: const EdgeInsetsDirectional.only(
                          end: 8,
                          bottom: 12,
                        ),
                        child: ContentFieldInput(
                          key: ValueKey('field-${field.name}-$i-${f.name}'),
                          draft: draft,
                          where: row,
                          field: f,
                          error: (name) => draft.rowError(field.name, i, name),
                        ),
                      ),
                ],
              ),
            ),
          ),
        if (field.max == null || rows.length < field.max!)
          Align(
            alignment: AlignmentDirectional.centerStart,
            child: ActionPill(
              key: ValueKey('add-${field.name}'),
              icon: AppIcons.add,
              label: l10n.addRow,
              onPressed: () => draft.addRow(field),
            ),
          ),
      ],
    );
  }
}
