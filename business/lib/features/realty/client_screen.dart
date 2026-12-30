import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/realty_models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../food/food_sheets.dart';
import '../studio/studio_widgets.dart';
import 'client_forms.dart';
import 'clients_screen.dart';
import 'realty_fields.dart';
import 'realty_sheets.dart';

final realtyClientProvider = FutureProvider.autoDispose
    .family<RealtyClientDetail, String>(
      (ref, id) =>
          ref.watch(apiProvider).realtyClient(ref.watch(appIdProvider), id),
    );

/// 310 One client: call or write and keep what was said, their stage, the
/// unit they are taking and the ones that suit them, visits, contracts and
/// everything that happened.
class RealtyClientScreen extends ConsumerStatefulWidget {
  const RealtyClientScreen({super.key, required this.clientId});

  final String clientId;

  @override
  ConsumerState<RealtyClientScreen> createState() => _RealtyClientScreenState();
}

class _RealtyClientScreenState extends ConsumerState<RealtyClientScreen> {
  /// What the last change answered: newer than what was first read.
  RealtyClientDetail? _now;
  bool _busy = false;

  Future<void> _refresh() async {
    final fresh = await ref.refresh(
      realtyClientProvider(widget.clientId).future,
    );
    if (mounted) setState(() => _now = fresh);
  }

  /// Runs a change and shows the client as it left them.
  Future<void> _do(
    Future<RealtyClientDetail> Function() change, {
    String Function(RealtyClientDetail after)? said,
  }) async {
    if (_busy) return;
    setState(() => _busy = true);
    try {
      final after = await change();
      if (!mounted) return;
      setState(() => _now = after);
      if (said != null) showMessage(context, said(after));
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _reach(RealtyClient c, String kind) async {
    final after = await reachOut(
      context,
      ref,
      id: c.id,
      name: c.name,
      phone: c.phone,
      kind: kind,
    );
    if (after != null && mounted) setState(() => _now = after);
  }

  Future<void> _move(RealtyClient c, String stage) async {
    if (stage == c.stage) return;
    final l10n = context.l10n;
    String? why;
    if (stage == 'lost') {
      why = await askLost(context, c.name);
      if (why == null) return;
    } else if (stage == 'won' &&
        !await confirm(
          context,
          title: l10n.realtyWonTitle(isolate(c.name)),
          text: l10n.realtyWonText,
          action: l10n.realtyStageWon,
        )) {
      return;
    }
    await _do(
      () => ref
          .read(apiProvider)
          .moveRealtyClient(ref.read(appIdProvider), c.id, stage, reason: why),
      said: (after) =>
          l10n.realtyMoved(isolate(c.name), after.client.stageLabel),
    );
  }

  Future<void> _edit(RealtyClient c) async {
    final l10n = context.l10n;
    final end = await openForm<ClientEnd>(
      context,
      FormLoader(
        title: l10n.realtyEditClient,
        load: () => ref
            .read(apiProvider)
            .realtyClientForm(ref.read(appIdProvider), c.id),
        builder: (form) => RealtyClientForm(id: c.id, client: form),
      ),
    );
    if (end == null || !mounted) return;
    if (end.client == null) {
      context.pop();
    } else {
      setState(() => _now = end.client);
      showMessage(context, l10n.saved);
    }
  }

  Future<void> _write(RealtyClient c) async {
    final made = await openForm<RealtyContract>(
      context,
      FormLoader(
        title: context.l10n.realtyWriteContract,
        load: () => ref
            .read(apiProvider)
            .realtyContractStart(ref.read(appIdProvider), c.id),
        builder: (form) => RealtyTermsForm(terms: form, clientId: c.id),
      ),
    );
    if (made == null || !mounted) return;
    await context.push(Paths.realtyContract(made.id));
    // It may have been sent, signed or cancelled there.
    if (mounted) await pullToRefresh(context, _refresh)();
  }

  Future<void> _unit(RealtyClient c, String? unitId) => _do(
    () => ref
        .read(apiProvider)
        .chooseRealtyUnit(ref.read(appIdProvider), c.id, unitId),
  );

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final read = ref.watch(realtyClientProvider(widget.clientId));
    final value = _now == null ? read : AsyncData(_now!);
    final client = value.value?.client;
    return Scaffold(
      appBar: AppBar(
        title: Text(client?.name ?? ''),
        actions: [
          if (client != null)
            IconButton(
              tooltip: l10n.realtyEditClient,
              icon: const Icon(AppIcons.edit),
              onPressed: () => _edit(client),
            ),
          if (client != null)
            Padding(
              padding: const EdgeInsetsDirectional.only(end: 16),
              child: Center(
                child: Tag(
                  client.stageLabel,
                  tone: realtyTone(client.stage),
                  big: true,
                ),
              ),
            ),
        ],
      ),
      bottomNavigationBar: client == null
          ? null
          : FootPanel(
              child: Row(
                children: [
                  if (client.phone != null) ...[
                    Expanded(
                      child: BigButton(
                        label: l10n.call,
                        icon: AppIcons.phone,
                        onPressed: () => _reach(client, 'call'),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: BigButton(
                        label: l10n.whatsappAction,
                        icon: AppIcons.whatsapp,
                        filled: false,
                        onPressed: () => _reach(client, 'whatsapp'),
                      ),
                    ),
                    const SizedBox(width: 6),
                    IconButton(
                      tooltip: l10n.realtyNote,
                      icon: const Icon(AppIcons.draft),
                      onPressed: () => _reach(client, 'note'),
                    ),
                  ] else
                    Expanded(
                      child: BigButton(
                        label: l10n.realtyNote,
                        icon: AppIcons.draft,
                        onPressed: () => _reach(client, 'note'),
                      ),
                    ),
                ],
              ),
            ),
      body: AsyncBody(
        value: value,
        onRetry: () => ref.invalidate(realtyClientProvider(widget.clientId)),
        builder: (d) => RefreshIndicator(
          onRefresh: pullToRefresh(context, _refresh),
          child: ListView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 28),
            children: _body(d),
          ),
        ),
      ),
    );
  }

  List<Widget> _body(RealtyClientDetail d) {
    final l10n = context.l10n;
    final c = context.yb;
    final client = d.client;
    final unit = d.unit;
    final quiet = TextStyle(fontSize: 13, color: c.ink2);
    final stages = {
      'new': l10n.realtyStageNew,
      'contacted': l10n.realtyStageContacted,
      'viewing': l10n.realtyStageViewing,
      'negotiation': l10n.realtyStageNegotiation,
      'won': l10n.realtyStageWon,
      'lost': l10n.realtyStageLost,
    };
    final agent = d.agents.where((a) => a.current).firstOrNull;
    return [
      Box(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              client.when,
              style: TextStyle(
                fontSize: 17,
                fontWeight: FontWeight.w700,
                color: client.late ? c.danger : null,
              ),
            ),
            const SizedBox(height: 4),
            Text(client.sourceLabel, style: quiet),
            if (client.phone != null)
              Padding(
                padding: const EdgeInsets.only(top: 8),
                child: SelectableText(
                  client.phone!,
                  textDirection: TextDirection.ltr,
                  style: const TextStyle(fontSize: 16),
                ),
              ),
            if (d.email != null) SelectableText(d.email!, style: quiet),
            if (d.lostReason != null)
              Padding(
                padding: const EdgeInsets.only(top: 8),
                child: OwnText(d.lostReason!),
              ),
            const SizedBox(height: 14),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final MapEntry(:key, :value) in stages.entries)
                  PickPill(
                    label: value,
                    chosen: client.stage == key,
                    onTap: () => _move(client, key),
                  ),
              ],
            ),
          ],
        ),
      ),
      if (d.visits.isNotEmpty || client.stage != 'won') ...[
        _Head(
          l10n.realtyVisits,
          action: l10n.realtyAddVisit,
          onAction: () async {
            final after = await addVisitSheet(context, d);
            if (after != null && mounted) setState(() => _now = after);
          },
        ),
        for (final v in d.visits)
          Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: RealtyVisitCard(
              visit: v,
              onChanged: () => pullToRefresh(context, _refresh)(),
            ),
          ),
      ],
      if (unit != null) ...[
        _Head(
          l10n.realtyTheirUnit,
          action: client.stage == 'won' ? null : l10n.realtyDropUnit,
          onAction: () => _unit(client, null),
        ),
        _UnitBox(unit),
        if (d.canWriteContract)
          Padding(
            padding: const EdgeInsets.only(top: 10),
            child: BigButton(
              label: l10n.realtyWriteContract,
              icon: AppIcons.contract,
              onPressed: () => _write(client),
            ),
          ),
      ],
      if (d.suits.isNotEmpty && client.stage != 'won') ...[
        _Head(l10n.realtySuits),
        for (final u in d.suits)
          Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: _UnitBox(
              u,
              action: SmallButton(
                label: l10n.realtyPick,
                onPressed: _busy ? null : () => _unit(client, u.id),
              ),
            ),
          ),
      ],
      if (d.wish.isNotEmpty) ...[
        _Head(l10n.realtyWish),
        Box(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              for (final (i, line) in d.wish.indexed)
                Padding(
                  padding: EdgeInsets.only(top: i == 0 ? 0 : 6),
                  child: OwnText(line, style: const TextStyle(fontSize: 15)),
                ),
            ],
          ),
        ),
      ],
      if (d.contracts.isNotEmpty) ...[
        _Head(l10n.realtyContracts),
        for (final k in d.contracts)
          Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: Box(
              onTap: k.id == null
                  ? null
                  : () async {
                      await context.push(Paths.realtyContract(k.id!));
                      if (mounted) await pullToRefresh(context, _refresh)();
                    },
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          k.number,
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        Text(
                          [k.unit, k.price].map(isolate).join(' · '),
                          style: quiet,
                        ),
                      ],
                    ),
                  ),
                  Tag(k.statusLabel),
                ],
              ),
            ),
          ),
      ],
      if (d.agents.isNotEmpty) ...[
        _Head(l10n.realtyAgent),
        Box(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: Text(
                  agent?.name ?? client.agent ?? '—',
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
              SmallButton(
                label: l10n.realtyGive,
                quiet: true,
                onPressed: () => _give(d),
              ),
            ],
          ),
        ),
      ],
      _Head(l10n.historyTitle),
      Box(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            for (final (i, e) in d.history.indexed) ...[
              if (i > 0) Divider(height: 25, color: c.line),
              _EventLine(e),
            ],
          ],
        ),
      ),
    ];
  }

  Future<void> _give(RealtyClientDetail d) async {
    final chosen = await showFootSheet<RealtyAgent>(
      context,
      (sheet) => Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          SheetTitle(context.l10n.realtyGive),
          Flexible(
            child: ListView(
              shrinkWrap: true,
              children: [
                for (final a in d.agents)
                  ListTile(
                    contentPadding: EdgeInsets.zero,
                    leading: Initials(initialsOf(a.name)),
                    title: Text(a.name),
                    trailing: a.current ? const Icon(AppIcons.check) : null,
                    onTap: () => Navigator.pop(sheet, a),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
    if (chosen == null || chosen.current || !mounted) return;
    await _do(
      () => ref
          .read(apiProvider)
          .giveRealtyClient(ref.read(appIdProvider), d.client.id, chosen.id),
    );
  }
}

/// A part's title with what can be added or changed in it.
class _Head extends StatelessWidget {
  const _Head(this.title, {this.action, this.onAction});

  final String title;
  final String? action;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) => Padding(
    padding: EdgeInsets.fromLTRB(4, action == null ? 22 : 12, 4, 6),
    child: Row(
      children: [
        Expanded(
          child: Semantics(
            header: true,
            child: Text(
              title,
              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
            ),
          ),
        ),
        if (action != null)
          ConstrainedBox(
            constraints: BoxConstraints(
              maxWidth: MediaQuery.sizeOf(context).width * 0.5,
            ),
            child: TextButton(onPressed: onAction, child: Text(action!)),
          ),
      ],
    ),
  );
}

class _UnitBox extends StatelessWidget {
  const _UnitBox(this.unit, {this.action});

  final RealtyUnit unit;
  final Widget? action;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final quiet = TextStyle(fontSize: 13, height: 1.4, color: c.ink2);
    return Box(
      // Its button beside it, or under it where there is no room.
      child: Wrap(
        alignment: WrapAlignment.spaceBetween,
        crossAxisAlignment: WrapCrossAlignment.center,
        spacing: 10,
        runSpacing: 10,
        children: [
          ConstrainedBox(
            constraints: BoxConstraints(
              maxWidth: action == null ? double.infinity : 230,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  unit.title,
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 2),
                Text(unit.line, style: quiet),
                if (unit.price != null)
                  Padding(
                    padding: const EdgeInsets.only(top: 4),
                    child: Text.rich(
                      TextSpan(
                        text: isolate(unit.price!),
                        style: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w600,
                        ),
                        children: [
                          if (unit.overBudget)
                            TextSpan(
                              text: '  ${context.l10n.realtyOver}',
                              style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w400,
                                color: c.warning,
                              ),
                            ),
                        ],
                      ),
                    ),
                  ),
                if (unit.says != null && action == null)
                  Padding(
                    padding: const EdgeInsets.only(top: 6),
                    child: Text(unit.says!, style: quiet),
                  ),
              ],
            ),
          ),
          ?action,
        ],
      ),
    );
  }
}

class _EventLine extends StatelessWidget {
  const _EventLine(this.event);

  final RealtyEvent event;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final e = event;
    final quiet = TextStyle(fontSize: 13, color: c.ink2);
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(
          switch (e.kind) {
            'call' => AppIcons.phone,
            'whatsapp' || 'asked' => AppIcons.whatsapp,
            'note' => AppIcons.note,
            'viewing' => AppIcons.when,
            'unit' => AppIcons.listings,
            'contract' => AppIcons.slip,
            'assigned' => AppIcons.person,
            'created' => AppIcons.newUsers,
            _ => AppIcons.history,
          },
          size: 20,
          color: c.ink2,
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                e.line,
                style: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                ),
              ),
              if (e.text != null)
                Padding(
                  padding: const EdgeInsets.only(top: 3),
                  child: OwnText(e.text!, style: const TextStyle(fontSize: 14)),
                ),
              if (e.next != null) Text(e.next!, style: quiet),
              Text([?e.by, e.when].map(isolate).join(' · '), style: quiet),
            ],
          ),
        ),
      ],
    );
  }
}
