import 'package:flutter/foundation.dart';

import '../../core/api/content_models.dart';

/// 315 What is being typed into an entry's form.
class ContentDraft extends ChangeNotifier {
  ContentDraft(this.form)
    : _root = DraftValues({...form.values}, form.fields),
      _rows = {
        for (final f in form.fields)
          if (f.kind == FieldKind.rows)
            f.name: [
              for (final row in form.rows[f.name] ?? const [])
                DraftValues({...row}, f.fields),
            ],
      },
      _pictures = {
        for (final f in form.fields)
          if (f.kind == FieldKind.pictures)
            f.name: [
              for (final p in form.pictures[f.name] ?? const <ContentPicture>[])
                DraftPicture(kept: p.id, url: p.url),
            ],
      };

  final ContentForm form;
  final DraftValues _root;
  final Map<String, List<DraftValues>> _rows;
  final Map<String, List<DraftPicture>> _pictures;

  /// 326 The file chosen for each `file` field; its ID is the field's value.
  final files = <String, DraftFile>{};
  Map<String, String> _errors = const {};
  bool _dirty = false;

  DraftValues get values => _root;
  List<DraftValues> rows(String field) => _rows[field] ?? const [];
  List<DraftPicture> pictures(String field) => _pictures[field] ?? const [];

  /// Something was changed and isn't saved.
  bool get dirty => _dirty;
  bool get uploading =>
      files.values.any((f) => f.uploading) ||
      _pictures.values.any((list) => list.any((p) => p.uploading));
  bool get failedPicture =>
      files.values.any((f) => f.failed) ||
      _pictures.values.any((list) => list.any((p) => p.failed));

  void touch() {
    _dirty = true;
    notifyListeners();
  }

  void saved() => _dirty = false;

  void set(DraftValues where, String name, String value) {
    if (where.values[name] == value) return;
    where.values[name] = value;
    touch();
  }

  void addRow(ContentField field) {
    _rows[field.name]!.add(DraftValues({}, field.fields));
    touch();
  }

  void removeRow(String field, DraftValues row) {
    _rows[field]!.remove(row);
    touch();
  }

  void moveRow(String field, int from, int to) {
    final rows = _rows[field]!;
    if (to < 0 || to >= rows.length) return;
    rows.insert(to, rows.removeAt(from));
    touch();
  }

  void addPicture(String field, DraftPicture picture) {
    _pictures[field]!.add(picture);
    touch();
  }

  void removePicture(String field, DraftPicture picture) {
    _pictures[field]!.remove(picture);
    touch();
  }

  /// [picture] becomes the first one (the cover).
  void firstPicture(String field, DraftPicture picture) {
    _pictures[field]!
      ..remove(picture)
      ..insert(0, picture);
    touch();
  }

  void setErrors(Map<String, String> errors) {
    _errors = errors;
    notifyListeners();
  }

  String? errorOf(String name) => _errors[name];

  /// The server names a row's field `rows.2.name` or `rows_2_name`.
  String? rowError(String field, int index, String name) =>
      _errors['$field.$index.$name'] ??
      _errors['${field}_${index}_$name'] ??
      _errors['${name}_$index'];

  Set<String> get _shown => {
    for (final f in form.fields)
      if (f.shownFor(_root.values)) ...[
        f.name,
        ...f.names,
        for (var i = 0; i < rows(f.name).length; i++)
          for (final inner in f.fields)
            for (final name in inner.names) ...[
              '${f.name}.$i.$name',
              '${f.name}_${i}_$name',
              '${name}_$i',
            ],
      ],
  };

  /// At least one error is shown beside its field.
  bool get showsErrors => _errors.keys.any(_shown.contains);

  /// What went wrong with something this form doesn't show.
  List<String> get otherErrors {
    final shown = _shown;
    return [
      for (final e in _errors.entries)
        if (!shown.contains(e.key)) e.value,
    ];
  }

  /// The first field of the form with an error.
  String? get firstWrong => form.fields
      .where(
        (f) =>
            f.shownFor(_root.values) &&
                [
                  f.name,
                  ...f.names,
                ].any((n) => _errors.keys.any((k) => k == n)) ||
            (f.kind == FieldKind.rows &&
                _errors.keys.any((k) => k.startsWith(f.name))),
      )
      .map((f) => f.name)
      .firstOrNull;

  ContentInput input() => ContentInput(
    mark: form.mark,
    values: _root.sent,
    rows: {
      for (final e in _rows.entries) e.key: [for (final r in e.value) r.sent],
    },
    pictures: {
      for (final e in _pictures.entries)
        e.key: (
          kept: [for (final p in e.value) ?p.kept],
          added: [for (final p in e.value) ?p.upload],
        ),
    },
  );
}

/// The form's own values, or a row's.
class DraftValues {
  DraftValues(this.values, this.fields);

  final Map<String, String> values;
  final List<ContentField> fields;

  String operator [](String name) => values[name] ?? '';

  Map<String, String> get sent => {
    for (final f in fields)
      for (final name in f.names) name: values[name] ?? '',
    // A row that was there keeps its ID.
    'id': ?values['id'],
  };
}

class DraftPicture {
  DraftPicture({this.kept, this.url, this.bytes, this.uploading = false});

  /// The entry's own picture.
  final String? kept;
  final String? url;

  /// A new one: what was chosen, then its ID on the server.
  final Uint8List? bytes;
  String? upload;
  bool uploading;
  bool failed = false;
}

class DraftFile {
  DraftFile(this.name, this.size);

  final String name;
  final int size;
  bool uploading = true;
  bool failed = false;
}
