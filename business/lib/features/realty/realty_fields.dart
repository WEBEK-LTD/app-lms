import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart' show DateFormat;

import '../../core/api/api_exception.dart';
import '../../core/api/json.dart';
import '../../core/api/realty_models.dart';
import '../../core/providers.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/digits.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../food/food_sheets.dart';
import '../studio/studio_widgets.dart';
import 'office_screen.dart';
import 'realty_sheets.dart';

/// 310.9 What the office's forms are made of: a page with its fields and
/// Save under them, that sends only what was changed and shows what the
/// server says under each field.

/// Opens a form over the whole screen; answers what it saved, or null.
Future<T?> openForm<T>(BuildContext context, Widget form) => Navigator.of(
  context,
  rootNavigator: true,
).push<T>(MaterialPageRoute(builder: (_) => form));

/// A form whose values are read first.
class FormLoader extends StatefulWidget {
  const FormLoader({
    super.key,
    required this.title,
    required this.load,
    required this.builder,
  });

  final String title;
  final Future<RealtyForm> Function() load;
  final Widget Function(RealtyForm form) builder;

  @override
  State<FormLoader> createState() => _FormLoaderState();
}

class _FormLoaderState extends State<FormLoader> {
  AsyncValue<RealtyForm> _value = const AsyncLoading();

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final value = await AsyncValue.guard(widget.load);
    if (mounted) setState(() => _value = value);
  }

  @override
  Widget build(BuildContext context) => _value.hasValue
      ? widget.builder(_value.requireValue)
      : Scaffold(
          appBar: AppBar(title: Text(widget.title)),
          body: AsyncBody(
            value: _value,
            onRetry: () {
              setState(() => _value = const AsyncLoading());
              _load();
            },
            builder: (_) => const SizedBox.shrink(),
          ),
        );
}

/// A form's texts, what changed in them, and what was wrong.
mixin FormWork<W extends ConsumerStatefulWidget> on ConsumerState<W> {
  final _texts = <String, TextEditingController>{};
  final _first = <String, String>{};
  final _places = <String, GlobalKey>{};
  Map<String, String> errors = const {};
  bool busy = false;

  /// Photos still on their way: Save waits for them.
  bool sending = false;

  /// Something that isn't a text was changed.
  bool touched = false;

  /// Starts the texts of [keys] with [from]'s, named [under] in the errors.
  void start(RealtyForm? from, Iterable<String> keys, {String under = ''}) {
    for (final key in keys) {
      final text = from?.text(key) ?? '';
      _first['$under$key'] = text;
      _texts['$under$key'] = TextEditingController(text: text);
    }
  }

  @override
  void dispose() {
    for (final c in _texts.values) {
      c.dispose();
    }
    super.dispose();
  }

  String text(String key) => _texts[key]!.text.trim();
  void write(String key, String value) =>
      setState(() => _texts[key]!.text = value);
  bool changed(String key) => text(key) != _first[key]!.trim();
  bool get dirty => touched || _texts.keys.any(changed);

  /// Those of [keys] that were changed, by the server's names.
  Json changes(Iterable<String> keys, {String under = ''}) => {
    for (final key in keys)
      if (changed('$under$key')) key: text('$under$key'),
  };

  void touch(VoidCallback change) => setState(() {
    change();
    touched = true;
  });

  /// Saves, and closes the form with the answer.
  Future<void> save<T>(Future<T> Function() change) async {
    if (busy) return;
    setState(() {
      busy = true;
      errors = const {};
    });
    try {
      final after = await change();
      if (!mounted) return;
      Navigator.pop(context, after);
    } on Object catch (e) {
      if (!mounted) return;
      final error = unwrapError(e);
      setState(() {
        busy = false;
        errors = error is ApiException ? error.fieldErrors : const {};
      });
      showError(context, e);
      final place = [
        for (final key in errors.keys) ?_places[key]?.currentContext,
      ].firstOrNull;
      if (place != null && place.mounted) {
        await Scrollable.ensureVisible(
          place,
          alignment: 0.2,
          duration: const Duration(milliseconds: 250),
        );
      }
    }
  }

  Widget field(
    String key,
    String label, {
    String? hint,
    bool number = false,
    int lines = 1,
    bool ltr = false,
    TextInputType? keyboard,
    Widget? after,
  }) => Padding(
    key: _places[key] ??= GlobalKey(),
    padding: const EdgeInsets.only(bottom: 14),
    child: TextField(
      key: ValueKey('field-$key'),
      controller: _texts[key],
      minLines: lines,
      maxLines: lines == 1 ? 1 : 10,
      keyboardType:
          keyboard ??
          (number
              ? const TextInputType.numberWithOptions(decimal: true)
              : lines > 1
              ? TextInputType.multiline
              : null),
      textDirection: ltr ? TextDirection.ltr : null,
      textCapitalization: number || ltr
          ? TextCapitalization.none
          : TextCapitalization.sentences,
      onChanged: (_) => setState(() {
        if (errors.containsKey(key)) errors = {...errors}..remove(key);
      }),
      decoration: InputDecoration(
        labelText: label,
        alignLabelWithHint: lines > 1,
        helperText: hint,
        helperMaxLines: 4,
        errorText: errors[key],
        errorMaxLines: 3,
        suffixIcon: after,
      ),
    ),
  );

  /// What was wrong with something that isn't a text.
  Widget wrong(String key) => errors[key] == null
      ? const SizedBox.shrink()
      : Padding(
          padding: const EdgeInsets.only(top: 6),
          child: Text(
            errors[key]!,
            style: TextStyle(fontSize: 13, color: context.yb.danger),
          ),
        );

  /// The page around the fields.
  Widget page({
    required String title,
    required List<Widget> children,
    required VoidCallback onSave,
    String? saveLabel,
  }) => PopScope(
    canPop: !dirty && !busy && !sending,
    onPopInvokedWithResult: (done, _) async {
      if (done || busy) return;
      final l10n = context.l10n;
      if (await confirm(
            context,
            title: l10n.realtyLeaveTitle,
            action: l10n.realtyLeave,
          ) &&
          mounted) {
        Navigator.pop(context);
      }
    },
    child: Scaffold(
      appBar: AppBar(title: Text(title)),
      body: SingleChildScrollView(
        keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: children,
        ),
      ),
      bottomNavigationBar: Padding(
        // Over the keyboard, so Save is there while they write.
        padding: EdgeInsets.only(
          bottom: MediaQuery.viewInsetsOf(context).bottom,
        ),
        child: FootPanel(
          child: BigButton(
            label: saveLabel ?? context.l10n.save,
            busy: busy,
            onPressed: busy || sending ? null : onSave,
          ),
        ),
      ),
    ),
  );
}

/// Two short fields side by side, or under each other with large text.
class SideBySide extends StatelessWidget {
  const SideBySide(this.start, this.end, {super.key});

  final Widget start;
  final Widget end;

  @override
  Widget build(BuildContext context) =>
      MediaQuery.textScalerOf(context).scale(10) > 13 ||
          MediaQuery.sizeOf(context).width < 340
      ? Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [start, end],
        )
      : Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(child: start),
            const SizedBox(width: 12),
            Expanded(child: end),
          ],
        );
}

/// One of a few, under its question.
class Pills<T> extends StatelessWidget {
  const Pills({
    super.key,
    required this.options,
    required this.value,
    required this.onChanged,
    this.label,
  });

  final String? label;
  final Map<T, String> options;
  final T? value;
  final ValueChanged<T> onChanged;

  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      if (label != null) SheetTitle(label!, small: true),
      Wrap(
        spacing: 8,
        runSpacing: 8,
        children: [
          for (final MapEntry(:key, value: name) in options.entries)
            PickPill(
              label: name,
              chosen: value == key,
              onTap: () => onChanged(key),
            ),
        ],
      ),
    ],
  );
}

Map<int, String> everyOptions(BuildContext context) => {
  1: context.l10n.realtyMonth1,
  3: context.l10n.realtyQuarter,
  6: context.l10n.realtyMonths6,
  12: context.l10n.realtyMonths12,
};

String areaUnitOf(BuildContext context, RealtyForm form) {
  final ar = context.lang == 'ar';
  return form.text('area_unit') == 'ft2'
      ? (ar ? 'قدم²' : 'ft²')
      : (ar ? 'م²' : 'm²');
}

/// "June 2028" of `2028-06`.
String monthOf(BuildContext context, String month) {
  final at = DateTime.tryParse('$month-01');
  return at == null
      ? month
      : latinDigits(
          DateFormat(
            datePattern('MMMM y', context.lang),
            context.lang,
          ).format(at),
        );
}

String isoDay(DateTime d) =>
    '${d.year}-${'${d.month}'.padLeft(2, '0')}-${'${d.day}'.padLeft(2, '0')}';

/// Photos: added from the phone (sent at once), the first one the cover. A
/// press on one makes it the cover or takes it away.
class PhotosField extends ConsumerStatefulWidget {
  const PhotosField({
    super.key,
    required this.photos,
    required this.onChanged,
    required this.onSending,
  });

  static const most = 24;

  final List<RealtyPicture> photos;
  final ValueChanged<List<RealtyPicture>> onChanged;
  final ValueChanged<bool> onSending;

  @override
  ConsumerState<PhotosField> createState() => _PhotosFieldState();
}

class _PhotosFieldState extends ConsumerState<PhotosField> {
  int _sending = 0;

  Future<void> _add() async {
    final room = PhotosField.most - widget.photos.length;
    if (room <= 0) return;
    List<List<int>> chosen;
    try {
      chosen = await ref
          .read(mediaPickerProvider)
          .photos(camera: false, max: room);
    } on Object catch (e) {
      if (mounted) showError(context, e);
      return;
    }
    chosen = chosen.take(room).toList();
    if (chosen.isEmpty || !mounted) return;
    setState(() => _sending = chosen.length);
    widget.onSending(true);
    final photos = [...widget.photos];
    try {
      for (final bytes in chosen) {
        photos.add(
          await ref
              .read(apiProvider)
              .addRealtyPhoto(ref.read(appIdProvider), bytes),
        );
        if (!mounted) return;
        widget.onChanged([...photos]);
        setState(() => _sending--);
      }
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) {
        setState(() => _sending = 0);
        widget.onSending(false);
      }
    }
  }

  Future<void> _open(int i) async {
    final l10n = context.l10n;
    final cover = await showFootSheet<bool>(
      context,
      (sheet) => Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          RealtyPhoto(widget.photos[i].url, height: 180),
          const SizedBox(height: 14),
          if (i > 0) ...[
            BigButton(
              label: l10n.realtyMakeCover,
              icon: AppIcons.star,
              onPressed: () => Navigator.pop(sheet, true),
            ),
            const SizedBox(height: 10),
          ],
          BigButton(
            label: l10n.realtyRemove,
            icon: AppIcons.delete,
            danger: true,
            onPressed: () => Navigator.pop(sheet, false),
          ),
        ],
      ),
    );
    if (cover == null || !mounted) return;
    final photos = [...widget.photos];
    final photo = photos.removeAt(i);
    if (cover) photos.insert(0, photo);
    widget.onChanged(photos);
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final c = context.yb;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SheetTitle(l10n.realtyPhotos, small: true),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final (i, p) in widget.photos.indexed)
              Semantics(
                button: true,
                label: l10n.photoNumber(i + 1),
                child: InkWell(
                  borderRadius: BorderRadius.circular(14),
                  onTap: _sending > 0 ? null : () => _open(i),
                  child: Stack(
                    children: [
                      RealtyPhoto(p.url, width: 96, height: 96),
                      if (i == 0)
                        PositionedDirectional(
                          start: 6,
                          bottom: 6,
                          child: Tag(l10n.realtyCover),
                        ),
                    ],
                  ),
                ),
              ),
            if (widget.photos.length < PhotosField.most)
              Semantics(
                button: true,
                label: l10n.realtyAddPhotos,
                child: InkWell(
                  borderRadius: BorderRadius.circular(14),
                  onTap: _sending > 0 ? null : _add,
                  child: Container(
                    width: 96,
                    height: 96,
                    decoration: BoxDecoration(
                      color: c.muted,
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Center(
                      child: _sending > 0
                          ? const SizedBox.square(
                              dimension: 22,
                              child: CircularProgressIndicator(strokeWidth: 2),
                            )
                          : Icon(AppIcons.gallery, color: c.ink),
                    ),
                  ),
                ),
              ),
          ],
        ),
        Padding(
          padding: const EdgeInsets.only(top: 8, bottom: 18),
          child: Text(
            _sending > 0
                ? l10n.realtySendingPhotos(_sending)
                : l10n.realtyAddPhotos,
            style: TextStyle(fontSize: 13, color: c.ink2),
          ),
        ),
      ],
    );
  }
}

/// On or off, with what it does.
class OnOff extends StatelessWidget {
  const OnOff({
    super.key,
    required this.label,
    required this.value,
    required this.onChanged,
    this.text,
  });

  final String label;
  final String? text;
  final bool value;
  final ValueChanged<bool>? onChanged;

  @override
  Widget build(BuildContext context) => SwitchListTile(
    contentPadding: EdgeInsets.zero,
    title: Text(
      label,
      style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600),
    ),
    subtitle: text == null
        ? null
        : Text(text!, style: TextStyle(fontSize: 13, color: context.yb.ink2)),
    value: value,
    onChanged: onChanged,
  );
}

/// The same error with its fields named as the form names them.
Object renamedErrors(Object e, String Function(String field) name) {
  final error = unwrapError(e);
  return error is! ApiException
      ? e
      : ApiException(
          code: error.code,
          message: error.message,
          statusCode: error.statusCode,
          fieldErrors: {
            for (final MapEntry(:key, :value) in error.fieldErrors.entries)
              name(key): value,
          },
          retryAfterSeconds: error.retryAfterSeconds,
        );
}
