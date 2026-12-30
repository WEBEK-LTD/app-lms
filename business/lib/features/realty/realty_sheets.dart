import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/realty_models.dart';
import '../../core/providers.dart';
import '../../core/session.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/contact.dart';
import '../../core/widgets/digits.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../food/food_sheets.dart';
import '../studio/studio_widgets.dart';

/// 310 The sheets of a real estate office's agent: what was said right after
/// a call, a visit agreed on the phone, and someone new who called.

/// One of a few choices: a pill of 44 points, filled when it is chosen.
class PickPill extends StatelessWidget {
  const PickPill({
    super.key,
    required this.label,
    required this.chosen,
    required this.onTap,
  });

  final String label;
  final bool chosen;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    return Semantics(
      selected: chosen,
      button: true,
      child: Material(
        color: chosen ? c.ink : Colors.transparent,
        shape: StadiumBorder(
          side: chosen ? BorderSide.none : BorderSide(color: c.line),
        ),
        child: InkWell(
          customBorder: const StadiumBorder(),
          onTap: onTap,
          child: Container(
            constraints: const BoxConstraints(minHeight: 44),
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Center(
              widthFactor: 1,
              heightFactor: 1,
              child: Text(
                label,
                style: TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                  color: chosen ? c.onInk : c.ink,
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class SheetTitle extends StatelessWidget {
  const SheetTitle(this.text, {super.key, this.small = false});

  final String text;

  /// A question inside the sheet.
  final bool small;

  @override
  Widget build(BuildContext context) => Padding(
    padding: EdgeInsets.only(top: small ? 18 : 0, bottom: 10),
    child: Semantics(
      header: true,
      child: Text(
        text,
        style: TextStyle(
          fontSize: small ? 14 : 17,
          fontWeight: FontWeight.w700,
        ),
      ),
    ),
  );
}

/// A sheet that scrolls when the keyboard is open or the text is large.
Future<T?> _sheet<T>(BuildContext context, Widget child) => showFootSheet<T>(
  context,
  (context) => ConstrainedBox(
    constraints: BoxConstraints(
      maxHeight:
          (MediaQuery.sizeOf(context).height -
              MediaQuery.viewInsetsOf(context).bottom) *
          0.8,
    ),
    child: SingleChildScrollView(child: child),
  ),
);

/// Calls or writes to a client, then asks what was said: the sheet waits
/// here for when they are back from the call.
Future<RealtyClientDetail?> reachOut(
  BuildContext context,
  WidgetRef ref, {
  required String id,
  required String name,
  required String? phone,
  required String kind,
}) async {
  if (phone != null && kind != 'note') {
    await openLink(
      context,
      ref,
      kind == 'call' ? telUrl(phone) : whatsappUrl(phone),
    );
    if (!context.mounted) return null;
  }
  final after = await _sheet<RealtyClientDetail>(
    context,
    _ContactForm(id: id, name: name, kind: kind),
  );
  if (after != null && context.mounted) {
    showMessage(context, context.l10n.realtyKept);
  }
  return after;
}

class _ContactForm extends ConsumerStatefulWidget {
  const _ContactForm({
    required this.id,
    required this.name,
    required this.kind,
  });

  final String id;
  final String name;
  final String kind;

  @override
  ConsumerState<_ContactForm> createState() => _ContactFormState();
}

class _ContactFormState extends ConsumerState<_ContactForm> {
  final _text = TextEditingController();
  String? _result;

  /// Which of the times below is chosen; 4 is their own.
  int? _next;
  DateTime? _at;
  bool _busy = false;

  @override
  void dispose() {
    _text.dispose();
    super.dispose();
  }

  void _pick(int i, DateTime at) => setState(() {
    final again = _next == i;
    _next = again ? null : i;
    _at = again ? null : at;
  });

  /// In some days, at eleven in the morning.
  DateTime _days(int days) {
    final now = DateTime.now();
    return DateTime(now.year, now.month, now.day + days, 11);
  }

  Future<void> _save() async {
    setState(() => _busy = true);
    try {
      final after = await ref
          .read(apiProvider)
          .logRealtyContact(
            ref.read(appIdProvider),
            widget.id,
            kind: widget.kind,
            result: _result,
            text: _text.text,
            nextAt: _at,
          );
      if (mounted) Navigator.pop(context, after);
    } on Object catch (e) {
      if (!mounted) return;
      setState(() => _busy = false);
      showError(context, e);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final note = widget.kind == 'note';
    final results = {
      'interested': l10n.realtyInterested,
      'thinking': l10n.realtyThinking,
      'no_answer': l10n.realtyNoAnswer,
      'not_interested': l10n.realtyNotInterested,
    };
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SheetTitle(
          note
              ? l10n.realtyNote
              : '${l10n.realtySaid} · ${isolate(widget.name)}',
        ),
        if (!note) ...[
          SheetTitle(l10n.realtyHow, small: true),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (final MapEntry(:key, :value) in results.entries)
                PickPill(
                  label: value,
                  chosen: _result == key,
                  onTap: () =>
                      setState(() => _result = _result == key ? null : key),
                ),
            ],
          ),
          const SizedBox(height: 18),
        ],
        TextField(
          controller: _text,
          minLines: 2,
          maxLines: 5,
          maxLength: 4000,
          textCapitalization: TextCapitalization.sentences,
          onChanged: (_) => setState(() {}),
          decoration: InputDecoration(
            labelText: l10n.realtyWhatSaid,
            counterText: '',
          ),
        ),
        SheetTitle(l10n.realtyNext, small: true),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            PickPill(
              label: l10n.realtyInHour,
              chosen: _next == 0,
              onTap: () =>
                  _pick(0, DateTime.now().add(const Duration(hours: 1))),
            ),
            PickPill(
              label: l10n.realtyTomorrow,
              chosen: _next == 1,
              onTap: () => _pick(1, _days(1)),
            ),
            PickPill(
              label: l10n.realtyIn3Days,
              chosen: _next == 2,
              onTap: () => _pick(2, _days(3)),
            ),
            PickPill(
              label: l10n.realtyInWeek,
              chosen: _next == 3,
              onTap: () => _pick(3, _days(7)),
            ),
            PickPill(
              label: l10n.realtyPickTime,
              chosen: _next == 4,
              onTap: () async {
                final at = await pickMoment(context, _at);
                if (at != null && mounted) {
                  setState(() {
                    _next = 4;
                    _at = at;
                  });
                }
              },
            ),
          ],
        ),
        if (_at != null)
          Padding(
            padding: const EdgeInsets.only(top: 10),
            child: Text(
              latinDigits(context.dateTime(_at!)),
              style: TextStyle(fontSize: 14, color: context.yb.ink2),
            ),
          ),
        const SizedBox(height: 18),
        BigButton(
          label: l10n.save,
          busy: _busy,
          // A note says something, or when to talk next.
          onPressed: _busy || (note && _text.text.trim().isEmpty && _at == null)
              ? null
              : _save,
        ),
      ],
    );
  }
}

/// A day, then its time.
Future<DateTime?> pickMoment(BuildContext context, DateTime? from) async {
  final now = DateTime.now();
  final day = await showDatePicker(
    context: context,
    firstDate: DateTime(now.year, now.month, now.day),
    lastDate: now.add(const Duration(days: 365)),
    initialDate: from ?? DateTime(now.year, now.month, now.day + 1),
  );
  if (day == null || !context.mounted) return null;
  final time = await showTimePicker(
    context: context,
    initialTime: from == null
        ? const TimeOfDay(hour: 11, minute: 0)
        : TimeOfDay.fromDateTime(from),
  );
  return time == null
      ? null
      : DateTime(day.year, day.month, day.day, time.hour, time.minute);
}

/// A visit agreed with the client: where, and when.
Future<RealtyClientDetail?> addVisitSheet(
  BuildContext context,
  RealtyClientDetail client,
) => _sheet<RealtyClientDetail>(context, _VisitForm(client: client));

class _VisitForm extends ConsumerStatefulWidget {
  const _VisitForm({required this.client});

  final RealtyClientDetail client;

  @override
  ConsumerState<_VisitForm> createState() => _VisitFormState();
}

class _VisitFormState extends ConsumerState<_VisitForm> {
  late RealtyPlace? _place = widget.client.places.firstOrNull;
  DateTime? _at;
  bool _busy = false;

  Future<void> _save() async {
    setState(() => _busy = true);
    try {
      final after = await ref
          .read(apiProvider)
          .addRealtyVisit(
            ref.read(appIdProvider),
            widget.client.client.id,
            at: _at!,
            place: _place!,
          );
      if (!mounted) return;
      showMessage(context, context.l10n.realtyVisitSaved);
      Navigator.pop(context, after);
    } on Object catch (e) {
      if (!mounted) return;
      setState(() => _busy = false);
      showError(context, e);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SheetTitle(
          '${l10n.realtyAddVisit} · ${isolate(widget.client.client.name)}',
        ),
        SheetTitle(l10n.realtyVisitWhat, small: true),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final p in widget.client.places)
              PickPill(
                label: p.label,
                chosen: identical(p, _place),
                onTap: () => setState(() => _place = p),
              ),
          ],
        ),
        SheetTitle(l10n.realtyVisitWhen, small: true),
        Align(
          alignment: AlignmentDirectional.centerStart,
          child: PickPill(
            label: _at == null
                ? l10n.chooseTime
                : latinDigits(context.dateTime(_at!)),
            chosen: _at != null,
            onTap: () async {
              final at = await pickMoment(context, _at);
              if (at != null && mounted) setState(() => _at = at);
            },
          ),
        ),
        const SizedBox(height: 18),
        BigButton(
          label: l10n.realtyVisitSave,
          busy: _busy,
          onPressed: _busy || _at == null || _place == null ? null : _save,
        ),
      ],
    );
  }
}

/// Where a client came from, as someone on the phone can say it.
Map<String, String> clientSources(BuildContext context) => {
  'phone': context.l10n.realtyFromPhone,
  'walk_in': context.l10n.realtyFromWalkIn,
  'whatsapp': context.l10n.whatsappAction,
  'referral': context.l10n.realtyFromReferral,
  'ad': context.l10n.realtyFromAd,
  'other': context.l10n.realtyFromOther,
};

/// Someone who called or walked in.
Future<RealtyClientDetail?> addClientSheet(BuildContext context) =>
    _sheet<RealtyClientDetail>(context, const _ClientForm());

class _ClientForm extends ConsumerStatefulWidget {
  const _ClientForm();

  @override
  ConsumerState<_ClientForm> createState() => _ClientFormState();
}

class _ClientFormState extends ConsumerState<_ClientForm> {
  final _name = TextEditingController();
  final _phone = TextEditingController();
  final _note = TextEditingController();
  String _source = 'phone';
  Map<String, String> _errors = const {};
  bool _busy = false;

  @override
  void dispose() {
    for (final c in [_name, _phone, _note]) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> _save() async {
    setState(() {
      _busy = true;
      _errors = const {};
    });
    try {
      final made = await ref
          .read(apiProvider)
          .addRealtyClient(
            ref.read(appIdProvider),
            name: _name.text.trim(),
            phone: _phone.text.trim(),
            source: _source,
            note: _note.text,
          );
      if (!mounted) return;
      showMessage(context, context.l10n.realtyAdded(made.client.name));
      Navigator.pop(context, made);
    } on Object catch (e) {
      if (!mounted) return;
      final error = unwrapError(e);
      final fields = error is ApiException
          ? error.fieldErrors
          : const <String, String>{};
      setState(() {
        _busy = false;
        _errors = fields;
      });
      if (!fields.keys.any(const {'name', 'phone'}.contains)) {
        showError(context, e);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final sources = clientSources(context);
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SheetTitle(l10n.realtyAdd),
        const SizedBox(height: 6),
        TextField(
          controller: _name,
          textCapitalization: TextCapitalization.words,
          textInputAction: TextInputAction.next,
          onChanged: (_) => setState(() {}),
          decoration: InputDecoration(
            labelText: l10n.realtyName,
            errorText: _errors['name'],
          ),
        ),
        const SizedBox(height: 12),
        TextField(
          controller: _phone,
          keyboardType: TextInputType.phone,
          textDirection: TextDirection.ltr,
          onChanged: (_) => setState(() {}),
          decoration: InputDecoration(
            labelText: l10n.realtyPhone,
            errorText: _errors['phone'],
          ),
        ),
        SheetTitle(l10n.realtyFrom, small: true),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final MapEntry(:key, :value) in sources.entries)
              PickPill(
                label: value,
                chosen: _source == key,
                onTap: () => setState(() => _source = key),
              ),
          ],
        ),
        const SizedBox(height: 18),
        TextField(
          controller: _note,
          minLines: 2,
          maxLines: 4,
          maxLength: 2000,
          textCapitalization: TextCapitalization.sentences,
          decoration: InputDecoration(
            labelText: l10n.realtyAsks,
            counterText: '',
          ),
        ),
        const SizedBox(height: 18),
        BigButton(
          label: l10n.realtyAdd,
          busy: _busy,
          onPressed:
              _busy || _name.text.trim().isEmpty || _phone.text.trim().isEmpty
              ? null
              : _save,
        ),
      ],
    );
  }
}

/// Marks a client as gone, with why (the office learns from it).
Future<String?> askLost(BuildContext context, String name) =>
    _sheet<String>(context, _LostForm(name: name));

class _LostForm extends StatefulWidget {
  const _LostForm({required this.name});

  final String name;

  @override
  State<_LostForm> createState() => _LostFormState();
}

class _LostFormState extends State<_LostForm> {
  final _why = TextEditingController();

  @override
  void dispose() {
    _why.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Column(
    mainAxisSize: MainAxisSize.min,
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      SheetTitle(context.l10n.realtyLostTitle(isolate(widget.name))),
      const SizedBox(height: 6),
      TextField(
        controller: _why,
        minLines: 1,
        maxLines: 3,
        maxLength: 500,
        textCapitalization: TextCapitalization.sentences,
        decoration: InputDecoration(
          labelText: context.l10n.realtyLostWhy,
          counterText: '',
        ),
      ),
      const SizedBox(height: 18),
      BigButton(
        label: context.l10n.confirmAction,
        danger: true,
        onPressed: () => Navigator.pop(context, _why.text.trim()),
      ),
    ],
  );
}
