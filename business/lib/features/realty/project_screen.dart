import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/json.dart';
import '../../core/api/realty_models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/digits.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';
import 'office_screen.dart';
import 'realty_fields.dart';
import 'realty_sheets.dart';

final realtyProjectProvider = FutureProvider.autoDispose
    .family<RealtyForm, String>(
      (ref, id) =>
          ref.watch(apiProvider).realtyProject(ref.watch(appIdProvider), id),
    );

/// 310.9 A project, to change: whether the app shows it, its details and
/// photos, prices, models and units. Each opens on its own and is saved on
/// its own.
class RealtyProjectScreen extends ConsumerStatefulWidget {
  const RealtyProjectScreen({super.key, required this.projectId});

  final String projectId;

  @override
  ConsumerState<RealtyProjectScreen> createState() =>
      _RealtyProjectScreenState();
}

class _RealtyProjectScreenState extends ConsumerState<RealtyProjectScreen> {
  /// What the last change answered.
  RealtyForm? _now;
  bool _busy = false;

  void _keep(RealtyForm? after) {
    if (after == null || !mounted) return;
    setState(() => _now = after);
    ref.invalidate(realtyProjectsProvider);
  }

  Future<void> _open(Widget form) async {
    final after = await openForm<RealtyForm>(context, form);
    if (after == null || !mounted) return;
    _keep(after);
    showMessage(context, context.l10n.saved);
  }

  Future<void> _show(bool shown) async {
    setState(() => _busy = true);
    try {
      _keep(
        await ref
            .read(apiProvider)
            .showRealtyProject(
              ref.read(appIdProvider),
              widget.projectId,
              shown: shown,
            ),
      );
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _delete(String name) async {
    final l10n = context.l10n;
    if (!await confirm(
          context,
          title: l10n.realtyDeleteTitle(isolate(name)),
          text: l10n.realtyDeleteProjectText,
          action: l10n.realtyDelete,
          destructive: true,
        ) ||
        !mounted) {
      return;
    }
    setState(() => _busy = true);
    try {
      await ref
          .read(apiProvider)
          .deleteRealtyProject(ref.read(appIdProvider), widget.projectId);
      if (!mounted) return;
      ref.invalidate(realtyProjectsProvider);
      context.pop();
    } on Object catch (e) {
      if (!mounted) return;
      setState(() => _busy = false);
      showError(context, e);
    }
  }

  @override
  Widget build(BuildContext context) {
    final provider = realtyProjectProvider(widget.projectId);
    final read = ref.watch(provider);
    final value = _now == null ? read : AsyncData(_now!);
    return Scaffold(
      appBar: AppBar(title: Text(value.value?.text('name') ?? '')),
      body: AsyncBody(
        value: value,
        onRetry: () => ref.invalidate(provider),
        builder: (p) => ListView(
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 28),
          children: _body(p),
        ),
      ),
    );
  }

  List<Widget> _body(RealtyForm p) {
    final l10n = context.l10n;
    final id = widget.projectId;
    final name = p.text('name');
    final price = p.part('price')?.text('per_metre');
    final plan = p.part('plan');
    final models = p.parts('models');
    String joined(List<String> parts) => [
      for (final part in parts)
        if (part.isNotEmpty) isolate(part),
    ].join(' · ');
    return [
      Box(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            RealtyPhoto(p.photos.firstOrNull?.url, height: 160),
            OnOff(
              label: l10n.realtyInApp,
              text: l10n.realtyInAppText,
              value: p.text('status') == 'published',
              onChanged: _busy ? null : _show,
            ),
          ],
        ),
      ),
      const SizedBox(height: 12),
      _Part(
        icon: AppIcons.draft,
        title: l10n.realtyDetails,
        line: joined([
          p.text('city'),
          if (p.text('handover').isNotEmpty)
            '${l10n.realtyHandover}: ${monthOf(context, p.text('handover'))}',
          '${l10n.realtyPhotos}: ${p.photos.length}',
        ]),
        onTap: () => _open(RealtyProjectForm(project: p, id: id)),
      ),
      _Part(
        icon: AppIcons.sales,
        title: l10n.realtyPrices,
        line: joined([
          if (price != null)
            '$price ${p.text('currency')} / ${areaUnitOf(context, p)}',
          if (plan == null)
            l10n.realtyCash
          else
            '${l10n.realtyInstalments}: ${plan.text('down_percent')}%',
        ]),
        onTap: () => _open(RealtyPricesForm(project: p, id: id)),
      ),
      _Part(
        icon: AppIcons.catalog,
        title: l10n.realtyModels,
        line: joined([for (final m in models) m.text('name')]),
        onTap: () => _open(RealtyModelsForm(project: p, id: id)),
      ),
      _Part(
        icon: AppIcons.listings,
        title: '${l10n.realtyUnits}: ${p.count('units')}',
        line: p.count('units') == 0 ? l10n.realtyMakeText : null,
        onTap: () => p.count('units') == 0
            ? _open(RealtyLayoutForm(project: p, id: id))
            : context.push(Paths.realtyUnits(id, name)),
      ),
      if (p.count('units') > 0)
        Align(
          alignment: AlignmentDirectional.centerStart,
          child: TextButton(
            onPressed: () => _open(RealtyLayoutForm(project: p, id: id)),
            child: Text(l10n.realtyRemake),
          ),
        ),
      const SizedBox(height: 12),
      BigButton(
        label: l10n.realtyDeleteProject,
        danger: true,
        onPressed: _busy ? null : () => _delete(name),
      ),
    ];
  }
}

/// A part of the project, that opens to be changed.
class _Part extends StatelessWidget {
  const _Part({
    required this.icon,
    required this.title,
    required this.onTap,
    this.line,
  });

  final IconData icon;
  final String title;
  final String? line;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Box(
        onTap: onTap,
        child: Row(
          children: [
            Icon(icon, color: c.ink2),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  if (line != null && line!.isNotEmpty)
                    Text(
                      line!,
                      style: TextStyle(
                        fontSize: 13,
                        height: 1.4,
                        color: c.ink2,
                      ),
                    ),
                ],
              ),
            ),
            const SizedBox(width: 8),
            DirectionalIcon(AppIcons.forward, color: c.ink2),
          ],
        ),
      ),
    );
  }
}

/// A project's details and photos; a new one when [project] is null.
class RealtyProjectForm extends ConsumerStatefulWidget {
  const RealtyProjectForm({super.key, this.project, this.id});

  final RealtyForm? project;
  final String? id;

  @override
  ConsumerState<RealtyProjectForm> createState() => _RealtyProjectFormState();
}

class _RealtyProjectFormState extends ConsumerState<RealtyProjectForm>
    with FormWork {
  static const _keys = ['name', 'city', 'address', 'description'];
  late var _photos = widget.project?.photos ?? const <RealtyPicture>[];
  late var _handover = widget.project?.text('handover') ?? '';
  bool _newPhotos = false;
  bool _newHandover = false;

  @override
  void initState() {
    super.initState();
    start(widget.project, _keys);
    // One on each line.
    start(
      RealtyForm({
        'features': widget.project?.lines('features').join('\n') ?? '',
      }),
      ['features'],
    );
  }

  Future<void> _pickMonth() async {
    final now = DateTime.now();
    final at = await showDatePicker(
      context: context,
      firstDate: DateTime(now.year),
      lastDate: DateTime(now.year + 15, 12, 31),
      initialDate: DateTime.tryParse('$_handover-01')?.isBefore(now) ?? true
          ? now
          : DateTime.parse('$_handover-01'),
      initialDatePickerMode: DatePickerMode.year,
    );
    if (at == null || !mounted) return;
    touch(() {
      _handover = isoDay(at).substring(0, 7);
      _newHandover = true;
    });
  }

  void _save() => save<RealtyForm>(
    () => ref.read(apiProvider).saveRealtyProject(
      ref.read(appIdProvider),
      widget.id,
      {
        ...changes(_keys),
        if (changed('features')) 'features': text('features').split('\n'),
        if (_newHandover) 'handover': _handover,
        if (_newPhotos) 'photos': [for (final p in _photos) p.id],
      },
    ),
  );

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    return page(
      title: widget.id == null ? l10n.realtyAddProject : l10n.realtyDetails,
      onSave: _save,
      children: [
        PhotosField(
          photos: _photos,
          onSending: (on) => setState(() => sending = on),
          onChanged: (photos) => touch(() {
            _photos = photos;
            _newPhotos = true;
          }),
        ),
        field('name', l10n.realtyProjectName),
        field('city', l10n.realtyCity),
        field('address', l10n.realtyAddress),
        SheetTitle(l10n.realtyHandover, small: true),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            PickPill(
              label: l10n.realtyReadyNow,
              chosen: _handover.isEmpty,
              onTap: () => touch(() {
                _handover = '';
                _newHandover = true;
              }),
            ),
            PickPill(
              label: _handover.isEmpty
                  ? l10n.realtyPickMonth
                  : monthOf(context, _handover),
              chosen: _handover.isNotEmpty,
              onTap: _pickMonth,
            ),
          ],
        ),
        wrong('handover'),
        const SizedBox(height: 18),
        field('description', l10n.realtyAbout, lines: 4),
        field(
          'features',
          l10n.realtyFeatures,
          lines: 3,
          hint: l10n.realtyFeaturesHint,
        ),
      ],
    );
  }
}

/// What a metre costs, how much each floor adds, and how it is paid.
class RealtyPricesForm extends ConsumerStatefulWidget {
  const RealtyPricesForm({super.key, required this.project, required this.id});

  final RealtyForm project;
  final String id;

  @override
  ConsumerState<RealtyPricesForm> createState() => _RealtyPricesFormState();
}

class _RealtyPricesFormState extends ConsumerState<RealtyPricesForm>
    with FormWork {
  static const _price = ['per_metre', 'floor_percent'];
  static const _plan = ['down_percent', 'years'];
  late final _had = widget.project.part('plan');
  late bool _instalments = _had != null;
  late int _every = _had?.count('every') ?? 3;

  @override
  void initState() {
    super.initState();
    start(widget.project.part('price'), _price, under: 'price.');
    start(_had, _plan, under: 'plan.');
  }

  void _save() => save<RealtyForm>(
    () => ref.read(apiProvider).saveRealtyProject(
      ref.read(appIdProvider),
      widget.id,
      {
        'price': text('price.per_metre').isEmpty
            ? null
            : {
                'per_metre': text('price.per_metre'),
                'floor_percent': text('price.floor_percent').isEmpty
                    ? '0'
                    : text('price.floor_percent'),
              },
        'plan': _instalments
            ? {for (final key in _plan) key: text('plan.$key'), 'every': _every}
            : null,
      },
    ),
  );

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final currency = widget.project.text('currency');
    return page(
      title: l10n.realtyPrices,
      onSave: _save,
      children: [
        field(
          'price.per_metre',
          widget.project.text('area_unit') == 'ft2'
              ? l10n.realtyPerFoot(currency)
              : l10n.realtyPerMetre(currency),
          number: true,
          hint: l10n.realtyPriceHelp,
        ),
        field('price.floor_percent', l10n.realtyFloorPercent, number: true),
        Pills<bool>(
          options: {true: l10n.realtyInstalments, false: l10n.realtyCash},
          value: _instalments,
          onChanged: (v) => touch(() => _instalments = v),
        ),
        const SizedBox(height: 18),
        if (_instalments) ...[
          SideBySide(
            field('plan.down_percent', l10n.realtyDownPercent, number: true),
            field('plan.years', l10n.realtyYears, number: true),
          ),
          Pills<int>(
            label: l10n.realtyEvery,
            options: everyOptions(context),
            value: _every,
            onChanged: (v) => touch(() => _every = v),
          ),
        ],
      ],
    );
  }
}

/// The homes that repeat in the project. All are saved together.
class RealtyModelsForm extends ConsumerStatefulWidget {
  const RealtyModelsForm({super.key, required this.project, required this.id});

  final RealtyForm project;
  final String id;

  @override
  ConsumerState<RealtyModelsForm> createState() => _RealtyModelsFormState();
}

class _Model {
  _Model(this.key, this.id, this.photos);

  /// Of its texts: kept when others are taken away.
  final int key;
  final int? id;
  List<RealtyPicture> photos;
}

class _RealtyModelsFormState extends ConsumerState<RealtyModelsForm>
    with FormWork {
  static const _keys = ['name', 'area', 'bedrooms', 'bathrooms'];
  static const _most = 40;
  final _models = <_Model>[];
  int _made = 0;

  @override
  void initState() {
    super.initState();
    for (final m in widget.project.parts('models')) {
      _put(m, m.count('id'), m.photos);
    }
  }

  void _put(RealtyForm from, int? id, List<RealtyPicture> photos) {
    start(from, _keys, under: '${_made++}:');
    _models.add(_Model(_made - 1, id, photos));
  }

  void _add() => touch(() {
    final letter = String.fromCharCode(65 + _models.length % 26);
    _put(RealtyForm({'name': letter}), null, const []);
  });

  void _save() => save<RealtyForm>(() async {
    try {
      return await ref.read(apiProvider).saveRealtyModels(
        ref.read(appIdProvider),
        widget.id,
        [
          for (final m in _models)
            {
              'id': m.id,
              for (final key in _keys) key: text('${m.key}:$key'),
              'photos': [for (final p in m.photos) p.id],
            },
        ],
      );
    } on Object catch (e) {
      // `1.area` is the second one's.
      throw renamedErrors(e, (field) {
        final [at, ...rest] = field.split('.');
        final i = int.tryParse(at);
        return i == null || i >= _models.length
            ? field
            : '${_models[i].key}:${rest.join('.')}';
      });
    }
  });

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final area = l10n.realtyArea(areaUnitOf(context, widget.project));
    return page(
      title: l10n.realtyModels,
      onSave: _save,
      children: [
        Text(
          l10n.realtyModelsHelp,
          style: TextStyle(fontSize: 14, height: 1.5, color: context.yb.ink2),
        ),
        const SizedBox(height: 14),
        for (final m in _models)
          Padding(
            key: ValueKey('model-${m.key}'),
            padding: const EdgeInsets.only(bottom: 12),
            child: Box(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  field(
                    '${m.key}:name',
                    l10n.realtyName,
                    after: IconButton(
                      tooltip: l10n.realtyRemove,
                      icon: const Icon(AppIcons.delete),
                      onPressed: () => touch(() => _models.remove(m)),
                    ),
                  ),
                  field('${m.key}:area', area, number: true),
                  SideBySide(
                    field(
                      '${m.key}:bedrooms',
                      l10n.realtyBedrooms,
                      number: true,
                    ),
                    field(
                      '${m.key}:bathrooms',
                      l10n.realtyBathrooms,
                      number: true,
                    ),
                  ),
                  PhotosField(
                    photos: m.photos,
                    onSending: (on) => setState(() => sending = on),
                    onChanged: (photos) => touch(() => m.photos = photos),
                  ),
                ],
              ),
            ),
          ),
        if (_models.length < _most)
          SmallButton(
            label: l10n.realtyAddModel,
            icon: AppIcons.add,
            onPressed: _add,
          ),
      ],
    );
  }
}

/// Every unit of the project made at once: its buildings, their floors, and
/// the homes on each.
class RealtyLayoutForm extends ConsumerStatefulWidget {
  const RealtyLayoutForm({super.key, required this.project, required this.id});

  final RealtyForm project;
  final String id;

  @override
  ConsumerState<RealtyLayoutForm> createState() => _RealtyLayoutFormState();
}

class _RealtyLayoutFormState extends ConsumerState<RealtyLayoutForm>
    with FormWork {
  static const _keys = ['name', 'floors'];
  final _buildings = <int>[];
  int _made = 0;
  bool _named = false;
  late final _slots = [...widget.project.slots];
  late bool _ground =
      widget.project.count('units') > 0 &&
      widget.project.count('first_floor') == 0;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_named) return;
    _named = true;
    final had = widget.project.parts('buildings');
    if (had.isEmpty) {
      _put(RealtyForm({'name': _name(0), 'floors': '5'}));
    } else {
      had.forEach(_put);
    }
    if (_slots.isEmpty) {
      final model = widget.project.parts('models').isEmpty ? null : 0;
      _slots.addAll([model, model]);
    }
  }

  String _name(int i) =>
      context.l10n.realtyBuildingN(String.fromCharCode(65 + i % 26));

  void _put(RealtyForm from) {
    start(from, _keys, under: '$_made:');
    _buildings.add(_made++);
  }

  int get _count {
    var floors = 0;
    for (final b in _buildings) {
      floors += int.tryParse(latinDigits(text('$b:floors'))) ?? 0;
    }
    return floors * _slots.length;
  }

  Future<void> _save() async {
    final l10n = context.l10n;
    if (widget.project.count('units') > 0 &&
        !await confirm(
          context,
          title: l10n.realtyRemake,
          text: l10n.realtyRemakeText,
          action: l10n.realtyRemake,
          destructive: true,
        )) {
      return;
    }
    await save<RealtyForm>(() async {
      final Json layout = {
        'buildings': [
          for (final b in _buildings)
            {
              'name': text('$b:name'),
              'floors': int.tryParse(latinDigits(text('$b:floors'))) ?? 0,
            },
        ],
        'slots': _slots,
        'first_floor': _ground ? 0 : 1,
      };
      try {
        return await ref
            .read(apiProvider)
            .makeRealtyUnits(ref.read(appIdProvider), widget.id, layout);
      } on Object catch (e) {
        // `buildings.0.name` is the first one's.
        throw renamedErrors(e, (field) {
          final parts = field.split('.');
          final i = parts.length == 3 ? int.tryParse(parts[1]) : null;
          return i == null || parts[0] != 'buildings' || i >= _buildings.length
              ? field
              : '${_buildings[i]}:${parts[2]}';
        });
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final c = context.yb;
    final again = widget.project.count('units') > 0;
    final title = again ? l10n.realtyRemake : l10n.realtyMakeUnits;
    final quiet = TextStyle(fontSize: 14, height: 1.5, color: c.ink2);
    if (widget.project.count('taken') > 0) {
      return Scaffold(
        appBar: AppBar(title: Text(title)),
        body: Padding(
          padding: const EdgeInsets.all(20),
          child: Text(l10n.realtyRemakeTaken, style: quiet),
        ),
      );
    }
    final models = widget.project.parts('models');
    return page(
      title: title,
      saveLabel: l10n.realtyWillMake(_count),
      onSave: _save,
      children: [
        Text(l10n.realtyMakeText, style: quiet),
        SheetTitle(l10n.realtyBuildings, small: true),
        for (final b in _buildings)
          Row(
            key: ValueKey('building-$b'),
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(flex: 3, child: field('$b:name', l10n.realtyName)),
              const SizedBox(width: 10),
              Expanded(
                flex: 2,
                child: field('$b:floors', l10n.realtyFloors, number: true),
              ),
              if (_buildings.length > 1)
                IconButton(
                  tooltip: l10n.realtyRemove,
                  icon: const Icon(AppIcons.close),
                  onPressed: () => touch(() => _buildings.remove(b)),
                ),
            ],
          ),
        Align(
          alignment: AlignmentDirectional.centerStart,
          child: SmallButton(
            label: l10n.realtyAddBuilding,
            icon: AppIcons.add,
            quiet: true,
            onPressed: _buildings.length >= 60
                ? null
                : () => touch(
                    () => _put(
                      RealtyForm({
                        'name': _name(_buildings.length),
                        'floors': text('${_buildings.last}:floors'),
                      }),
                    ),
                  ),
          ),
        ),
        OnOff(
          label: l10n.realtyGroundHomes,
          value: _ground,
          onChanged: (v) => touch(() => _ground = v),
        ),
        SheetTitle(l10n.realtyPerFloor, small: true),
        for (final (i, slot) in _slots.indexed)
          Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: Row(
              children: [
                Expanded(
                  child: DropdownButtonFormField<int?>(
                    key: ValueKey('slot-$i-${_slots.length}'),
                    initialValue: slot,
                    isExpanded: true,
                    decoration: InputDecoration(
                      labelText: l10n.realtyHomeN('${i + 1}'),
                    ),
                    items: [
                      DropdownMenuItem(child: Text(l10n.realtyNoModel)),
                      for (final (at, m) in models.indexed)
                        DropdownMenuItem(
                          value: at,
                          child: Text(
                            [
                              m.text('name'),
                              if (m.text('area').isNotEmpty)
                                '${m.text('area')} ${areaUnitOf(context, widget.project)}',
                            ].map(isolate).join(' · '),
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                    ],
                    onChanged: (v) => touch(() => _slots[i] = v),
                  ),
                ),
                if (_slots.length > 1)
                  IconButton(
                    tooltip: l10n.realtyRemove,
                    icon: const Icon(AppIcons.close),
                    onPressed: () => touch(() => _slots.removeAt(i)),
                  ),
              ],
            ),
          ),
        Align(
          alignment: AlignmentDirectional.centerStart,
          child: SmallButton(
            label: l10n.realtyAddHome,
            icon: AppIcons.add,
            quiet: true,
            onPressed: _slots.length >= 40
                ? null
                : () => touch(() => _slots.add(_slots.last)),
          ),
        ),
      ],
    );
  }
}
