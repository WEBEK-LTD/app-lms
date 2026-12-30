import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/realty_models.dart';
import '../../core/providers.dart';
import '../../core/session.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/digits.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';
import 'realty_fields.dart';
import 'realty_sheets.dart';

/// What a client's form ended with: them as they are now, or null when they
/// were deleted.
typedef ClientEnd = ({RealtyClientDetail? client});

/// 310.9 A client's details and what they look for.
class RealtyClientForm extends ConsumerStatefulWidget {
  const RealtyClientForm({super.key, required this.id, required this.client});

  final String id;
  final RealtyForm client;

  @override
  ConsumerState<RealtyClientForm> createState() => _RealtyClientFormState();
}

class _RealtyClientFormState extends ConsumerState<RealtyClientForm>
    with FormWork {
  static const _own = ['name', 'phone', 'email'];
  static const _wishTexts = [
    'budget_min',
    'budget_max',
    'bedrooms',
    'area_min',
    'city',
    'note',
  ];
  late final _wish = widget.client.part('wish');
  late String _purpose = _wish?.text('purpose') ?? '';
  late String _source = widget.client.text('source');

  @override
  void initState() {
    super.initState();
    start(widget.client, _own);
    start(_wish, _wishTexts);
  }

  void _save() => save<ClientEnd>(() async {
    final wish = {
      ...changes(_wishTexts),
      if (_purpose != (_wish?.text('purpose') ?? '')) 'purpose': _purpose,
    };
    return (
      client: await ref.read(apiProvider).saveRealtyClient(
        ref.read(appIdProvider),
        widget.id,
        {
          ...changes(_own),
          if (_source != widget.client.text('source')) 'source': _source,
          if (wish.isNotEmpty) 'wish': wish,
        },
      ),
    );
  });

  Future<void> _delete() async {
    final l10n = context.l10n;
    if (!await confirm(
      context,
      title: l10n.realtyDeleteTitle(isolate(widget.client.text('name'))),
      text: l10n.realtyDeleteClientText,
      action: l10n.realtyDelete,
      destructive: true,
    )) {
      return;
    }
    await save<ClientEnd>(() async {
      await ref
          .read(apiProvider)
          .deleteRealtyClient(ref.read(appIdProvider), widget.id);
      return (client: null);
    });
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final currency = widget.client.text('currency');
    return page(
      title: l10n.realtyEditClient,
      onSave: _save,
      children: [
        field('name', l10n.realtyName),
        field(
          'phone',
          l10n.realtyPhone,
          ltr: true,
          keyboard: TextInputType.phone,
        ),
        field(
          'email',
          l10n.realtyEmail,
          ltr: true,
          keyboard: TextInputType.emailAddress,
        ),
        Pills<String>(
          label: l10n.realtyFrom,
          options: clientSources(context),
          value: _source,
          onChanged: (v) => touch(() => _source = v),
        ),
        const SizedBox(height: 12),
        SheetTitle(l10n.realtyWish),
        Pills<String>(
          label: l10n.realtyWants,
          options: {'sale': l10n.realtyBuy, 'rent': l10n.realtyRent},
          value: _purpose,
          // Pressed again: not known.
          onChanged: (v) => touch(() => _purpose = _purpose == v ? '' : v),
        ),
        const SizedBox(height: 18),
        field('budget_min', l10n.realtyBudgetFrom(currency), number: true),
        field('budget_max', l10n.realtyBudgetTo(currency), number: true),
        field('bedrooms', l10n.realtyBedroomsLeast, number: true),
        field(
          'area_min',
          l10n.realtyAreaLeast(areaUnitOf(context, widget.client)),
          number: true,
        ),
        field('city', l10n.realtyCity),
        field('note', l10n.realtyAnythingElse, lines: 3),
        if (widget.client.on('can_delete'))
          BigButton(
            label: l10n.realtyDeleteClient,
            danger: true,
            onPressed: busy ? null : _delete,
          ),
      ],
    );
  }
}

/// A contract's terms: a new one for [clientId]'s unit, or [contractId]'s
/// changed before it is signed.
class RealtyTermsForm extends ConsumerStatefulWidget {
  const RealtyTermsForm({
    super.key,
    required this.terms,
    this.clientId,
    this.contractId,
    this.sent = false,
  });

  final RealtyForm terms;
  final String? clientId;
  final String? contractId;

  /// The client has it: changed, it has to be sent again.
  final bool sent;

  @override
  ConsumerState<RealtyTermsForm> createState() => _RealtyTermsFormState();
}

class _RealtyTermsFormState extends ConsumerState<RealtyTermsForm>
    with FormWork {
  static const _keys = [
    'price',
    'down',
    'years',
    'commission_percent',
    'terms',
  ];
  late int _every = widget.terms.count('every');
  late String _starts = widget.terms.text('starts_on');

  @override
  void initState() {
    super.initState();
    start(widget.terms, _keys);
  }

  void _save() => save<RealtyContract>(() {
    final api = ref.read(apiProvider);
    final appId = ref.read(appIdProvider);
    final terms = {
      ...changes(_keys),
      if (_every != widget.terms.count('every')) 'every': _every,
      if (_starts != widget.terms.text('starts_on')) 'starts_on': _starts,
    };
    return widget.contractId == null
        ? api.writeRealtyContract(appId, widget.clientId!, terms)
        : api.rewriteRealtyContract(appId, widget.contractId!, terms);
  });

  Future<void> _pickDay() async {
    final now = DateTime.now();
    final from = DateTime.tryParse(_starts) ?? now;
    final at = await showDatePicker(
      context: context,
      firstDate: DateTime(now.year - 5),
      lastDate: DateTime(now.year + 10, 12, 31),
      initialDate: from,
    );
    if (at != null && mounted) touch(() => _starts = isoDay(at));
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final currency = widget.terms.text('currency');
    final day = DateTime.tryParse(_starts);
    return page(
      title: widget.contractId == null
          ? l10n.realtyWriteContract
          : l10n.realtyEditContract,
      onSave: _save,
      children: [
        Padding(
          padding: const EdgeInsets.only(bottom: 16),
          child: Text(
            widget.sent ? l10n.realtyEditSent : l10n.realtyContractHelp,
            style: TextStyle(fontSize: 14, height: 1.5, color: context.yb.ink2),
          ),
        ),
        field('price', l10n.realtyAgreedPrice(currency), number: true),
        field('down', l10n.realtyDown(currency), number: true),
        field(
          'years',
          l10n.realtyYears,
          number: true,
          hint: l10n.realtyYearsHint,
        ),
        Pills<int>(
          label: l10n.realtyEvery,
          options: everyOptions(context),
          value: _every,
          onChanged: (v) => touch(() => _every = v),
        ),
        SheetTitle(l10n.realtyStarts, small: true),
        Align(
          alignment: AlignmentDirectional.centerStart,
          child: PickPill(
            label: day == null ? _starts : latinDigits(context.date(day)),
            chosen: true,
            onTap: _pickDay,
          ),
        ),
        wrong('starts_on'),
        const SizedBox(height: 18),
        field('commission_percent', l10n.realtyCommissionPercent, number: true),
        field('terms', l10n.realtyTerms, lines: 5),
      ],
    );
  }
}
