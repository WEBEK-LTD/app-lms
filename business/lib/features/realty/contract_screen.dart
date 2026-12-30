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
import '../studio/studio_widgets.dart';
import 'office_screen.dart';

final realtyContractProvider = FutureProvider.autoDispose
    .family<RealtyContract, String>(
      (ref, id) =>
          ref.watch(apiProvider).realtyContract(ref.watch(appIdProvider), id),
    );

/// 310 A contract, to read: what was agreed, what was paid and what is left,
/// each payment, the commission and the terms.
class RealtyContractScreen extends ConsumerWidget {
  const RealtyContractScreen({super.key, required this.contractId});

  final String contractId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final value = ref.watch(realtyContractProvider(contractId));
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
          onRefresh: pullToRefresh(
            context,
            () => ref.refresh(realtyContractProvider(contractId).future),
          ),
          child: ListView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 28),
            children: _body(context, ref, k),
          ),
        ),
      ),
    );
  }

  List<Widget> _body(BuildContext context, WidgetRef ref, RealtyContract k) {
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
            ],
          ],
        ),
      ),
      if (k.commission != null) ...[
        SectionTitle(l10n.realtyCommission, start: 4),
        Box(child: _Line(k.commissionLine ?? '', k.commission!)),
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
    ];
  }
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
