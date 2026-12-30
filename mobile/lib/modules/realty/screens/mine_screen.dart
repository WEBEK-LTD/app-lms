import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/format/dates.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../data/realty_api.dart';
import '../realty_paths.dart';
import '../widgets/realty_widgets.dart';
import 'visit_screen.dart' show clock;

/// 310 A person's own: their contract with what is paid and what comes
/// next, and their visits.
class RealtyMineScreen extends ConsumerWidget {
  const RealtyMineScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final mine = ref.watch(realtyMineProvider);
    return Scaffold(
      body: switch (mine) {
        AsyncData(value: null) => MessageView(
          icon: RealtyIcons.key,
          title: l10n.realtyMineEmpty,
          message: l10n.realtySignInText,
          actionLabel: l10n.signIn,
          onAction: () => realtySignIn(context, RealtyPaths.mine),
        ),
        AsyncData(:final value?)
            when value.contracts.isEmpty && value.visits.isEmpty =>
          MessageView(
            icon: RealtyIcons.key,
            title: l10n.realtyMineEmpty,
            actionLabel: l10n.realtyTabHome,
            onAction: () => context.go(RealtyPaths.home),
          ),
        AsyncData(:final value?) => ClockVeil(
          after: 8,
          child: RefreshIndicator(
            onRefresh: () => ref.refresh(realtyMineProvider.future),
            child: ListView(
              padding: EdgeInsets.fromLTRB(
                20,
                MediaQuery.paddingOf(context).top + 20,
                20,
                endRoom(context, 28),
              ),
              children: [
                Text(
                  l10n.realtyTabMine,
                  style: TextStyle(
                    fontSize: 32,
                    fontWeight: FontWeight.w700,
                    color: p.text,
                  ),
                ),
                const SizedBox(height: 16),
                for (final (i, c) in value.contracts.indexed)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 16),
                    child: RiseIn(
                      order: i,
                      child: _ContractCard(contract: c),
                    ),
                  ),
                if (value.visits.isNotEmpty) ...[
                  RealtyHeading(
                    l10n.realtyVisits,
                    top: value.contracts.isEmpty ? 4 : 14,
                  ),
                  for (final v in value.visits) _VisitCard(visit: v),
                ],
              ],
            ),
          ),
        ),
        AsyncError(:final error) => ErrorView(
          error: error,
          onRetry: () => ref.invalidate(realtyMineProvider),
        ),
        _ => const LoadingView(),
      },
    );
  }
}

class _ContractCard extends ConsumerWidget {
  const _ContractCard({required this.contract});

  final RealtyContract contract;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final currency = ref.watch(realtyConfigProvider).currency;
    final c = contract;
    void open() => context.push(RealtyPaths.contract(c.id));
    return Material(
      color: p.surface,
      borderRadius: BorderRadius.circular(realtyPanel),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: open,
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                [c.project, l10n.realtyContract(c.number)].nonNulls.join(' · '),
                style: TextStyle(fontSize: 15, color: p.textSecondary),
              ),
              Text(
                contractHome(l10n, c),
                style: TextStyle(
                  fontSize: 28,
                  height: 1.2,
                  fontWeight: FontWeight.w700,
                  color: p.text,
                ),
              ),
              const SizedBox(height: 18),
              if (c.signed) ...[
                PaidBar(contract: c),
                if (c.nextAmount != null && c.nextOn != null) ...[
                  const SizedBox(height: 16),
                  Text(
                    l10n.realtyNextPayment(
                      realtyMoney(l10n, c.nextAmount!, currency),
                      _day(c.nextOn!),
                    ),
                    style: TextStyle(
                      fontSize: 16,
                      height: 1.4,
                      fontWeight: FontWeight.w700,
                      color: c.late > 0 ? p.danger : p.text,
                    ),
                  ),
                ],
              ] else
                PrimaryButton(label: l10n.realtyContractRead, onPressed: open),
            ],
          ),
        ),
      ),
    );
  }
}

/// "Home 701" for a project's; a property's own name.
String contractHome(AppLocalizations l10n, RealtyContract c) =>
    c.project == null ? c.unit : l10n.realtyUnit(c.unit);

String _day(String iso) {
  final day = parseIsoDate(iso);
  return day == null ? iso : shortDate(day);
}

/// How much of the price is paid.
class PaidBar extends ConsumerWidget {
  const PaidBar({super.key, required this.contract});

  final RealtyContract contract;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final currency = ref.watch(realtyConfigProvider).currency;
    final part = contract.price == 0 ? 0.0 : contract.paid / contract.price;
    Widget amount(String label, int cents, CrossAxisAlignment side) => Column(
      crossAxisAlignment: side,
      children: [
        Text(label, style: TextStyle(fontSize: 14, color: p.textSecondary)),
        Text(
          realtyMoney(l10n, cents, currency),
          style: TextStyle(
            fontSize: 17,
            fontWeight: FontWeight.w700,
            color: p.text,
          ),
        ),
      ],
    );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        TweenAnimationBuilder<double>(
          tween: Tween(begin: 0, end: part.clamp(0, 1)),
          duration: MediaQuery.disableAnimationsOf(context)
              ? Duration.zero
              : const Duration(milliseconds: 900),
          curve: Curves.easeOutCubic,
          builder: (context, v, _) => ClipRRect(
            borderRadius: BorderRadius.circular(8),
            child: LinearProgressIndicator(
              value: v,
              minHeight: 12,
              color: p.primary,
              backgroundColor: p.accentSoft,
              semanticsLabel: l10n.realtyPaid,
              semanticsValue: '${(part * 100).round()}%',
            ),
          ),
        ),
        const SizedBox(height: 12),
        Wrap(
          alignment: WrapAlignment.spaceBetween,
          spacing: 16,
          runSpacing: 8,
          children: [
            amount(l10n.realtyPaid, contract.paid, CrossAxisAlignment.start),
            amount(l10n.realtyLeft, contract.left, CrossAxisAlignment.end),
          ],
        ),
      ],
    );
  }
}

class _VisitCard extends ConsumerWidget {
  const _VisitCard({required this.visit});

  final RealtyVisit visit;

  Future<void> _cancel(BuildContext context, WidgetRef ref) async {
    final l10n = context.l10n;
    final sure = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(l10n.realtyCancelVisitSure),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: Text(l10n.keepIt),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            child: Text(l10n.realtyCancelVisit),
          ),
        ],
      ),
    );
    if (sure != true) return;
    try {
      await ref.read(realtyApiProvider).cancelVisit(visit.id);
    } on ApiException catch (e) {
      if (context.mounted) showMessage(context, e.message);
    }
    ref.invalidate(realtyMineProvider);
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final v = visit;
    final label = switch (v.status) {
      RealtyVisitStatus.requested => l10n.realtyVisitRequested,
      RealtyVisitStatus.confirmed => l10n.realtyVisitConfirmed,
      RealtyVisitStatus.done => l10n.realtyVisitDone,
      RealtyVisitStatus.missed => l10n.realtyVisitMissed,
      RealtyVisitStatus.cancelled => l10n.realtyVisitCancelled,
    };
    final to = v.unitId != null
        ? RealtyPaths.unit(v.unitId!)
        : v.projectId != null
        ? RealtyPaths.project(v.projectId!)
        : null;
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Material(
        color: p.surface,
        borderRadius: BorderRadius.circular(realtyCard),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: to == null ? null : () => context.push(to),
          child: Padding(
            padding: const EdgeInsets.all(18),
            child: Row(
              children: [
                Container(
                  width: 66,
                  padding: const EdgeInsets.symmetric(vertical: 10),
                  decoration: BoxDecoration(
                    color: v.canCancel ? p.accentSoft : p.surfaceMuted,
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Column(
                    children: [
                      Text(
                        '${v.at.day}',
                        style: TextStyle(
                          fontSize: 25,
                          height: 1.1,
                          fontWeight: FontWeight.w700,
                          color: v.canCancel ? p.primary : p.text,
                        ),
                      ),
                      Text(
                        shortMonth(v.at),
                        style: TextStyle(
                          fontSize: 14,
                          color: v.canCancel ? p.primary : p.textSecondary,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        v.what.isEmpty ? l10n.realtyVisits : v.what,
                        style: TextStyle(
                          fontSize: 17,
                          height: 1.3,
                          fontWeight: FontWeight.w700,
                          color: p.text,
                        ),
                      ),
                      Text(
                        '${clock(v.at)} · $label',
                        style: TextStyle(
                          fontSize: 15,
                          color: v.status == RealtyVisitStatus.confirmed
                              ? p.success
                              : p.textSecondary,
                        ),
                      ),
                    ],
                  ),
                ),
                if (v.canCancel)
                  IconButton(
                    tooltip: l10n.realtyCancelVisit,
                    onPressed: () => _cancel(context, ref),
                    icon: AppIcon(AppIcons.close, color: p.textSecondary),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// A contract: read whole, agreed to by name, then its payments.
class RealtyContractScreen extends ConsumerStatefulWidget {
  const RealtyContractScreen({super.key, required this.id});

  final int id;

  @override
  ConsumerState<RealtyContractScreen> createState() =>
      _RealtyContractScreenState();
}

class _RealtyContractScreenState extends ConsumerState<RealtyContractScreen> {
  bool _agree = false;
  bool _busy = false;
  final _name = TextEditingController();

  @override
  void initState() {
    super.initState();
    _name.addListener(() => setState(() {}));
  }

  @override
  void dispose() {
    _name.dispose();
    super.dispose();
  }

  Future<void> _sign() async {
    setState(() => _busy = true);
    try {
      await ref.read(realtyApiProvider).sign(widget.id, _name.text.trim());
      HapticFeedback.mediumImpact();
      if (mounted) showMessage(context, context.l10n.realtySignedDone);
    } on ApiException catch (e) {
      if (mounted) showMessage(context, e.message);
    } finally {
      ref.invalidate(realtyMineProvider);
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final mine = ref.watch(realtyMineProvider);
    final contract = mine.value?.contracts
        .where((c) => c.id == widget.id)
        .firstOrNull;
    return Scaffold(
      appBar: AppBar(leading: appBarBack(context)),
      body: contract != null
          ? _body(context, contract)
          : mine.hasError
          ? ErrorView(
              error: mine.error!,
              onRetry: () => ref.invalidate(realtyMineProvider),
            )
          : mine.isLoading
          ? const LoadingView()
          : MessageView(icon: RealtyIcons.contract, title: l10n.realtyNothing),
    );
  }

  Widget _body(BuildContext context, RealtyContract c) {
    final p = context.palette;
    final l10n = context.l10n;
    final config = ref.watch(realtyConfigProvider);
    String money(int cents) => realtyMoney(l10n, cents, config.currency);
    Widget line(String label, String value) => Padding(
      padding: const EdgeInsets.symmetric(vertical: 9),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            flex: 2,
            child: Text(
              label,
              style: TextStyle(fontSize: 15.5, color: p.textSecondary),
            ),
          ),
          Expanded(
            flex: 3,
            child: Text(
              value,
              textAlign: TextAlign.end,
              style: TextStyle(
                fontSize: 15.5,
                height: 1.4,
                fontWeight: FontWeight.w700,
                color: p.text,
              ),
            ),
          ),
        ],
      ),
    );
    Widget card(Widget child) => Container(
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(
        color: p.surface,
        borderRadius: BorderRadius.circular(realtyCard),
      ),
      child: child,
    );
    final ready = _agree && _name.text.trim().length >= 3;
    return ListView(
      padding: readablePadding(context, top: 4, bottom: 36),
      children: [
        Text(
          l10n.realtyContract(c.number),
          style: TextStyle(fontSize: 16, color: p.textSecondary),
        ),
        Text(
          [contractHome(l10n, c), c.project].nonNulls.join(' · '),
          style: TextStyle(
            fontSize: 28,
            height: 1.25,
            fontWeight: FontWeight.w700,
            color: p.text,
          ),
        ),
        const SizedBox(height: 18),
        if (c.signed) ...[
          card(PaidBar(contract: c)),
          const SizedBox(height: 14),
        ],
        card(
          Column(
            children: [
              line(l10n.realtyFullName, c.clientName),
              if (c.place != null) line(l10n.realtyLocation, c.place!),
              if (c.area != null)
                line(
                  l10n.realtyAreaLabel,
                  realtyAreaText(l10n, config, c.area!),
                ),
              line(l10n.realtyPriceLabel, money(c.price)),
            ],
          ),
        ),
        RealtyHeading(l10n.realtyPayments),
        card(
          Column(
            children: [
              for (final pay in c.payments)
                Padding(
                  padding: const EdgeInsets.symmetric(vertical: 9),
                  child: Row(
                    children: [
                      AppIcon(
                        pay.paid ? AppIcons.checkCircle : AppIcons.schedule,
                        filled: pay.paid,
                        color: pay.paid
                            ? p.success
                            : pay.late
                            ? p.danger
                            : p.textTertiary,
                        semanticLabel: pay.paid
                            ? l10n.realtyPaid
                            : pay.late
                            ? l10n.realtyLate
                            : null,
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              pay.seq == 0
                                  ? l10n.realtyDown
                                  : l10n.realtyInstalmentN('${pay.seq}'),
                              style: TextStyle(fontSize: 16, color: p.text),
                            ),
                            Text(
                              [
                                _day(pay.dueOn),
                                if (pay.late) l10n.realtyLate,
                              ].join(' · '),
                              style: TextStyle(
                                fontSize: 14,
                                color: pay.late ? p.danger : p.textSecondary,
                              ),
                            ),
                          ],
                        ),
                      ),
                      Text(
                        money(pay.amount),
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w700,
                          color: p.text,
                        ),
                      ),
                    ],
                  ),
                ),
            ],
          ),
        ),
        if (c.terms != null) ...[
          RealtyHeading(l10n.realtyTerms),
          card(
            SelectableText(
              c.terms!,
              style: TextStyle(fontSize: 16, height: 1.75, color: p.textBody),
            ),
          ),
        ],
        const SizedBox(height: 22),
        if (c.signed)
          Text(
            c.signedName != null && c.signedAt != null
                ? l10n.realtySigned(c.signedName!, shortDate(c.signedAt!))
                : '',
            style: TextStyle(fontSize: 15, color: p.textSecondary),
          )
        else
          card(
            Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Material(
                  type: MaterialType.transparency,
                  child: CheckboxListTile(
                    contentPadding: EdgeInsets.zero,
                    controlAffinity: ListTileControlAffinity.leading,
                    value: _agree,
                    onChanged: (v) => setState(() => _agree = v ?? false),
                    title: Text(
                      l10n.realtyAgree,
                      style: TextStyle(
                        fontSize: 16,
                        height: 1.4,
                        color: p.text,
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: _name,
                  maxLength: 120,
                  textCapitalization: TextCapitalization.words,
                  decoration: InputDecoration(
                    labelText: l10n.realtyFullName,
                    counterText: '',
                  ),
                ),
                const SizedBox(height: 16),
                PrimaryButton(
                  label: l10n.realtySign,
                  loading: _busy,
                  onPressed: ready ? _sign : null,
                ),
              ],
            ),
          ),
      ],
    );
  }
}
