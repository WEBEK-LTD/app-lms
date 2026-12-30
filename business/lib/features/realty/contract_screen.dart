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
import 'office_screen.dart';
import 'realty_fields.dart';
import 'realty_sheets.dart';

final realtyContractProvider = FutureProvider.autoDispose
    .family<RealtyContract, String>(
      (ref, id) =>
          ref.watch(apiProvider).realtyContract(ref.watch(appIdProvider), id),
    );

/// 310 A contract: what was agreed, what was paid and what is left, each
/// payment, the commission and the terms; and what can be done with it now
/// (sent, signed, changed, cancelled, money marked as received).
class RealtyContractScreen extends ConsumerStatefulWidget {
  const RealtyContractScreen({super.key, required this.contractId});

  final String contractId;

  @override
  ConsumerState<RealtyContractScreen> createState() =>
      _RealtyContractScreenState();
}

class _RealtyContractScreenState extends ConsumerState<RealtyContractScreen> {
  /// What the last change answered.
  RealtyContract? _now;
  bool _busy = false;

  String get contractId => widget.contractId;

  Future<void> _do(
    Future<RealtyContract> Function() change, {
    String? said,
  }) async {
    if (_busy) return;
    setState(() => _busy = true);
    try {
      final after = await change();
      if (!mounted) return;
      setState(() => _now = after);
      if (said != null) showMessage(context, said);
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _step(String step, {String? name, String? said}) => _do(
    () => ref
        .read(apiProvider)
        .stepRealtyContract(
          ref.read(appIdProvider),
          contractId,
          step,
          name: name,
        ),
    said: said,
  );

  Future<void> _sign(RealtyContract k) async {
    final name = await showFootSheet<String>(
      context,
      (_) => _SignForm(client: k.client),
    );
    if (name != null && mounted) await _step('sign', name: name);
  }

  Future<void> _cancel(RealtyContract k) async {
    final l10n = context.l10n;
    if (await confirm(
      context,
      title: l10n.realtyCancelContractTitle(isolate(k.number)),
      text: l10n.realtyNoUndo,
      action: l10n.realtyCancelContract,
      destructive: true,
    )) {
      await _step('cancel');
    }
  }

  Future<void> _edit(RealtyContract k) async {
    final after = await openForm<RealtyContract>(
      context,
      FormLoader(
        title: context.l10n.realtyEditContract,
        load: () => ref
            .read(apiProvider)
            .realtyContractForm(ref.read(appIdProvider), contractId),
        builder: (form) => RealtyTermsForm(
          terms: form,
          contractId: contractId,
          sent: k.status == 'sent',
        ),
      ),
    );
    if (after == null || !mounted) return;
    setState(() => _now = after);
    showMessage(context, context.l10n.saved);
  }

  Future<void> _pay(RealtyPayment p) async {
    final l10n = context.l10n;
    if (!await confirm(
      context,
      title: '${p.label} · ${isolate(p.amount)}',
      text: p.day,
      action: p.paid ? l10n.realtyNotGot : l10n.realtyGotIt,
      destructive: p.paid,
    )) {
      return;
    }
    await _do(
      () => ref
          .read(apiProvider)
          .markRealtyPayment(
            ref.read(appIdProvider),
            contractId,
            p.id,
            paid: !p.paid,
          ),
    );
  }

  Future<void> _refresh() async {
    final fresh = await ref.refresh(realtyContractProvider(contractId).future);
    if (mounted) setState(() => _now = fresh);
  }

  @override
  Widget build(BuildContext context) {
    final read = ref.watch(realtyContractProvider(contractId));
    final value = _now == null ? read : AsyncData(_now!);
    final k = value.value;
    return Scaffold(
      appBar: AppBar(
        title: Text(k?.number ?? ''),
        actions: [
          if (k != null)
            Padding(
              padding: const EdgeInsetsDirectional.only(end: 16),
              child: Center(
                child: Tag(
                  k.statusLabel,
                  tone: contractTone(k.status),
                  big: true,
                ),
              ),
            ),
        ],
      ),
      body: AsyncBody(
        value: value,
        onRetry: () => ref.invalidate(realtyContractProvider(contractId)),
        builder: (k) => RefreshIndicator(
          onRefresh: pullToRefresh(context, _refresh),
          child: ListView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 28),
            children: _body(k),
          ),
        ),
      ),
    );
  }

  /// What can be done with it, the likely one first.
  List<Widget> _steps(RealtyContract k) {
    final l10n = context.l10n;
    VoidCallback? unlessBusy(VoidCallback act) => _busy ? null : act;
    final buttons = [
      if (k.can.contains('send'))
        BigButton(
          label: l10n.realtySendContract,
          icon: AppIcons.send,
          busy: _busy,
          onPressed: unlessBusy(
            () => _step('send', said: l10n.realtyContractSent),
          ),
        ),
      if (k.can.contains('sign'))
        BigButton(
          label: l10n.realtySignPaper,
          icon: AppIcons.slip,
          filled: false,
          onPressed: unlessBusy(() => _sign(k)),
        ),
      if (k.can.contains('edit'))
        BigButton(
          label: l10n.realtyEditContract,
          icon: AppIcons.edit,
          filled: false,
          onPressed: unlessBusy(() => _edit(k)),
        ),
    ];
    return [
      if (k.status == 'draft' &&
          k.can.contains('sign') &&
          !k.can.contains('send'))
        Padding(
          padding: const EdgeInsets.only(top: 14),
          child: Text(
            l10n.realtyNoApp,
            style: TextStyle(fontSize: 14, height: 1.5, color: context.yb.ink2),
          ),
        ),
      for (final b in buttons)
        Padding(padding: const EdgeInsets.only(top: 10), child: b),
    ];
  }

  List<Widget> _body(RealtyContract k) {
    final l10n = context.l10n;
    final c = context.yb;
    final quiet = TextStyle(fontSize: 13, height: 1.5, color: c.ink2);
    return [
      Box(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              k.price,
              style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w700),
            ),
            const SizedBox(height: 10),
            IconLine(AppIcons.person, isolate(k.client)),
            if (k.phone != null)
              Padding(
                padding: const EdgeInsets.only(top: 6),
                child: IconLine(AppIcons.phone, '\u2066${k.phone}\u2069'),
              ),
            const SizedBox(height: 6),
            IconLine(
              AppIcons.listings,
              [k.unit, ?k.area].map(isolate).join(' · '),
            ),
            if (k.place != null)
              Padding(
                padding: const EdgeInsets.only(top: 6),
                child: IconLine(AppIcons.location, isolate(k.place!)),
              ),
            if (k.signed != null)
              Padding(
                padding: const EdgeInsets.only(top: 6),
                child: IconLine(AppIcons.slip, k.signed!),
              ),
            if (k.leadId != null)
              Padding(
                padding: const EdgeInsets.only(top: 14),
                child: Align(
                  alignment: AlignmentDirectional.centerStart,
                  child: SmallButton(
                    label: l10n.realtyClientPage,
                    onPressed: () =>
                        context.push(Paths.realtyClient(k.leadId!)),
                  ),
                ),
              ),
          ],
        ),
      ),
      ..._steps(k),
      if (k.paid != null) ...[
        const SizedBox(height: 12),
        Box(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              ExcludeSemantics(
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(5),
                  child: LinearProgressIndicator(
                    value: k.paidPercent / 100,
                    minHeight: 10,
                    backgroundColor: c.muted,
                    color: c.success,
                  ),
                ),
              ),
              const SizedBox(height: 12),
              _Line(l10n.realtyPaid, k.paid!),
              _Line(l10n.realtyLeft, k.left ?? ''),
              if (k.late != null)
                _Line(l10n.realtyLateMoney, k.late!, color: c.danger),
            ],
          ),
        ),
      ],
      SectionTitle(l10n.realtyPayments, start: 4),
      Box(
        child: Column(
          children: [
            for (final (i, p) in k.payments.indexed) ...[
              if (i > 0) Divider(height: 21, color: c.line),
              Row(
                children: [
                  Icon(
                    p.paid ? AppIcons.checkCircle : AppIcons.schedule,
                    size: 20,
                    color: p.paid
                        ? c.success
                        : p.late
                        ? c.danger
                        : c.ink2,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          p.label,
                          style: const TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        Text(
                          [
                            p.day,
                            if (p.paid) l10n.realtyPaid,
                            if (p.late) l10n.realtyLateMoney,
                          ].map(isolate).join(' · '),
                          style: p.late
                              ? quiet.copyWith(color: c.danger)
                              : quiet,
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  _AtEnd(
                    Text(
                      p.amount,
                      textAlign: TextAlign.end,
                      style: const TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ],
              ),
              if (k.can.contains('pay'))
                Align(
                  alignment: AlignmentDirectional.centerStart,
                  child: Padding(
                    padding: const EdgeInsetsDirectional.only(start: 20),
                    child: TextButton(
                      onPressed: _busy ? null : () => _pay(p),
                      child: Text(
                        p.paid ? l10n.realtyNotGot : l10n.realtyGotIt,
                        style: p.paid ? TextStyle(color: c.ink2) : null,
                      ),
                    ),
                  ),
                ),
            ],
          ],
        ),
      ),
      if (k.commission != null) ...[
        SectionTitle(l10n.realtyCommission, start: 4),
        Box(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _Line(k.commissionLine ?? '', k.commission!),
              for (final (step, label) in [
                ('commission_paid', l10n.realtyPaidToThem),
                ('commission_unpaid', l10n.realtyNotPaid),
              ])
                if (k.can.contains(step))
                  Padding(
                    padding: const EdgeInsets.only(top: 8),
                    child: SmallButton(
                      label: label,
                      quiet: true,
                      onPressed: _busy ? null : () => _step(step),
                    ),
                  ),
            ],
          ),
        ),
      ],
      if (k.terms != null) ...[
        SectionTitle(l10n.realtyTerms, start: 4),
        Box(
          child: OwnText(
            k.terms!,
            style: const TextStyle(fontSize: 14, height: 1.7),
          ),
        ),
      ],
      if (k.can.contains('cancel'))
        Padding(
          padding: const EdgeInsets.only(top: 22),
          child: BigButton(
            label: l10n.realtyCancelContract,
            danger: true,
            onPressed: _busy ? null : () => _cancel(k),
          ),
        ),
    ];
  }
}

/// Who signed on paper: the client, or someone for them.
class _SignForm extends StatefulWidget {
  const _SignForm({required this.client});

  final String client;

  @override
  State<_SignForm> createState() => _SignFormState();
}

class _SignFormState extends State<_SignForm> {
  late final _name = TextEditingController(text: widget.client);

  @override
  void dispose() {
    _name.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Column(
    mainAxisSize: MainAxisSize.min,
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      SheetTitle(context.l10n.realtySignPaper),
      Text(
        context.l10n.realtySignText,
        style: TextStyle(fontSize: 14, color: context.yb.ink2),
      ),
      const SizedBox(height: 14),
      TextField(
        controller: _name,
        maxLength: 120,
        textCapitalization: TextCapitalization.words,
        decoration: InputDecoration(
          labelText: context.l10n.realtyName,
          counterText: '',
        ),
      ),
      const SizedBox(height: 18),
      BigButton(
        label: context.l10n.confirmAction,
        onPressed: () => Navigator.pop(context, _name.text.trim()),
      ),
    ],
  );
}

class _Line extends StatelessWidget {
  const _Line(this.label, this.value, {this.color});

  final String label;
  final String value;
  final Color? color;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.symmetric(vertical: 4),
    child: Row(
      children: [
        Expanded(
          child: Text(
            label,
            style: TextStyle(fontSize: 14, color: context.yb.ink2),
          ),
        ),
        const SizedBox(width: 10),
        _AtEnd(
          Text(
            value,
            textAlign: TextAlign.end,
            style: TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w600,
              color: color,
            ),
          ),
        ),
      ],
    ),
  );
}

/// An amount at the line's end, never over half of the screen.
class _AtEnd extends StatelessWidget {
  const _AtEnd(this.child);

  final Widget child;

  @override
  Widget build(BuildContext context) => ConstrainedBox(
    constraints: BoxConstraints(
      maxWidth: MediaQuery.sizeOf(context).width * 0.5,
    ),
    child: child,
  );
}
