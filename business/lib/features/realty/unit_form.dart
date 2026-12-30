import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/json.dart';
import '../../core/api/realty_models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';
import 'realty_fields.dart';

/// 310.9 A unit of a project, or a property by itself: a new one, or [unit]
/// changed. Answers true when something was saved or deleted.
class RealtyUnitForm extends ConsumerStatefulWidget {
  const RealtyUnitForm({
    super.key,
    this.unit,
    this.id,
    this.project,
    this.clientId,
    required this.currency,
    required this.areaUnit,
  });

  final RealtyForm? unit;
  final String? id;

  /// Null: a property by itself.
  final String? project;

  /// Whose it is, when that client is theirs to see.
  final String? clientId;
  final String currency;
  final String areaUnit;

  @override
  ConsumerState<RealtyUnitForm> createState() => _RealtyUnitFormState();
}

class _RealtyUnitFormState extends ConsumerState<RealtyUnitForm> with FormWork {
  static const _keys = [
    'code',
    'title',
    'type',
    'price',
    'area',
    'bedrooms',
    'bathrooms',
    'floor',
    'city',
    'address',
    'description',
    'note',
  ];
  final _picked = <String>{};
  late String _purpose = widget.unit?.text('purpose') ?? 'sale';
  late bool _active = widget.unit?.on('active') ?? true;
  late bool _held = widget.unit?.on('held') ?? false;
  late var _photos = widget.unit?.photos ?? const <RealtyPicture>[];

  bool get _taken =>
      const {'reserved', 'sold'}.contains(widget.unit?.text('status'));

  @override
  void initState() {
    super.initState();
    start(widget.unit, _keys);
    // One on each line.
    start(
      RealtyForm({'features': widget.unit?.lines('features').join('\n') ?? ''}),
      ['features'],
    );
  }

  void _pick(String key, VoidCallback change) => touch(() {
    change();
    _picked.add(key);
  });

  Json get _changes => {
    ...changes(_keys),
    if (changed('features')) 'features': text('features').split('\n'),
    if (_picked.contains('purpose')) 'purpose': _purpose,
    if (_picked.contains('active')) 'active': _active,
    if (_picked.contains('held')) 'held': _held,
    if (_picked.contains('photos')) 'photos': [for (final p in _photos) p.id],
    if (widget.id == null && widget.project != null)
      'project_id': int.tryParse(widget.project!),
  };

  void _save() => save<bool>(() async {
    await ref
        .read(apiProvider)
        .saveRealtyUnit(ref.read(appIdProvider), widget.id, _changes);
    return true;
  });

  Future<void> _delete() async {
    final l10n = context.l10n;
    if (!await confirm(
      context,
      title: l10n.realtyDeleteTitle(isolate(widget.unit!.text('code'))),
      text: l10n.realtyNoUndo,
      action: l10n.realtyDelete,
      destructive: true,
    )) {
      return;
    }
    await save<bool>(() async {
      await ref
          .read(apiProvider)
          .deleteRealtyUnit(ref.read(appIdProvider), widget.id!);
      return true;
    });
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final alone = widget.project == null;
    return page(
      title: widget.unit == null
          ? (alone ? l10n.realtyAddProperty : l10n.realtyAddUnit)
          : text('code'),
      onSave: _save,
      children: [
        if (widget.clientId != null)
          Padding(
            padding: const EdgeInsets.only(bottom: 16),
            child: Align(
              alignment: AlignmentDirectional.centerStart,
              child: SmallButton(
                label: l10n.realtyClientPage,
                quiet: true,
                onPressed: () {
                  final router = GoRouter.of(context);
                  Navigator.pop(context);
                  router.push(Paths.realtyClient(widget.clientId!));
                },
              ),
            ),
          ),
        if (alone) field('title', l10n.realtyTitle),
        SideBySide(
          field('code', alone ? l10n.realtyReference : l10n.realtyUnitCode),
          field('floor', l10n.realtyFloor, number: true),
        ),
        field(
          'price',
          l10n.realtyPrice(widget.currency),
          number: true,
          hint: l10n.realtyAskPrice,
        ),
        field('area', l10n.realtyArea(widget.areaUnit), number: true),
        SideBySide(
          field('bedrooms', l10n.realtyBedrooms, number: true),
          field('bathrooms', l10n.realtyBathrooms, number: true),
        ),
        if (!alone)
          Padding(
            padding: const EdgeInsets.only(bottom: 14),
            child: Text(
              l10n.realtyFromModel,
              style: Theme.of(context).textTheme.bodySmall,
            ),
          ),
        Pills<String>(
          options: {'sale': l10n.realtyForSale, 'rent': l10n.realtyForRent},
          value: _purpose,
          onChanged: (v) => _pick('purpose', () => _purpose = v),
        ),
        const SizedBox(height: 18),
        PhotosField(
          photos: _photos,
          onSending: (on) => setState(() => sending = on),
          onChanged: (photos) => _pick('photos', () => _photos = photos),
        ),
        if (alone) ...[
          field('type', l10n.realtyType),
          field('city', l10n.realtyCity),
          field('address', l10n.realtyAddress),
          field(
            'features',
            l10n.realtyFeatures,
            lines: 3,
            hint: l10n.realtyFeaturesHint,
          ),
        ],
        field('description', l10n.realtyAbout, lines: 3),
        field(
          'note',
          l10n.realtyOfficeNote,
          lines: 2,
          hint: l10n.realtyOfficeNoteHint,
        ),
        OnOff(
          label: l10n.realtyInApp,
          value: _active,
          onChanged: (v) => _pick('active', () => _active = v),
        ),
        if (!_taken)
          OnOff(
            label: l10n.realtyHoldUnit,
            value: _held,
            onChanged: (v) => _pick('held', () => _held = v),
          ),
        if (widget.id != null && !_taken) ...[
          const SizedBox(height: 16),
          BigButton(
            label: l10n.realtyDelete,
            danger: true,
            onPressed: busy ? null : _delete,
          ),
        ],
      ],
    );
  }
}
