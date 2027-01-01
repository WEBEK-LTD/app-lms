import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/contract_models.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/adaptive.dart';
import '../../core/widgets/contact.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../content/content_common.dart';
import '../more/more_screen.dart' show showBusinessSwitcher;
import '../studio/studio_widgets.dart';
import 'contract_data.dart';

/// "3 days left", "Last day", or that the week is over.
String contractDaysText(BuildContext context, DateTime dueAt) {
  final left = dueAt.difference(DateTime.now());
  if (left.isNegative) return context.l10n.contractOverdue;
  return context.l10n.tmDaysLeft((left.inHours / 24).ceil());
}

/// 315 The contract with Yallapp: its words, and signing it. Within its week
/// it can wait; after it, the app opens only here ([blocking]). Signed, it
/// lists the signed copies.
class ContractScreen extends ConsumerWidget {
  const ContractScreen({super.key, this.blocking = false});

  final bool blocking;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final value = ref.watch(contractProvider);
    final contract = value.value?.toSign;
    return Scaffold(
      appBar: AppBar(
        automaticallyImplyLeading: !blocking,
        title: Text(l10n.contractTitle),
      ),
      bottomNavigationBar: contract == null
          ? null
          : Material(
              color: context.yb.background,
              child: SafeArea(
                minimum: const EdgeInsets.fromLTRB(16, 8, 16, 12),
                child: ReadingWidth(
                  child: Row(
                    children: [
                      if (!blocking) ...[
                        Expanded(
                          child: BigButton(
                            key: const ValueKey('contract-later'),
                            label: l10n.contractLater,
                            filled: false,
                            onPressed: () => context.pop(),
                          ),
                        ),
                        const SizedBox(width: 10),
                      ],
                      Expanded(
                        flex: 2,
                        child: BigButton(
                          key: const ValueKey('contract-sign'),
                          label: l10n.contractAgree,
                          onPressed: () => context.push(Paths.contractSign),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
      // Nothing known and no answer: try again, not "no contract".
      body: value.hasError && contract == null && !value.isLoading
          ? ErrorState(
              error: value.error!,
              onRetry: () => ref.invalidate(contractProvider),
            )
          : AsyncBody(
              value: value,
              onRetry: () => ref.invalidate(contractProvider),
              builder: (state) => ListView(
                padding: const EdgeInsets.fromLTRB(16, 4, 16, 32),
                children: [
                  ReadingWidth(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        if (contract != null) ...[
                          _Notice(contract: contract, blocking: blocking),
                          const SizedBox(height: 12),
                          ContractWords(contract: contract),
                        ] else if (state.signed.isEmpty)
                          SizedBox(
                            height: 360,
                            child: EmptyState(
                              icon: AppIcons.contract,
                              title: l10n.contractNone,
                            ),
                          ),
                        if (state.signed.isNotEmpty) ...[
                          SectionTitle(l10n.contractSigned, start: 4),
                          for (final s in state.signed)
                            Padding(
                              padding: const EdgeInsets.only(bottom: 10),
                              child: _Signed(signed: s),
                            ),
                        ],
                        if (blocking) const _WaysOut(),
                      ],
                    ),
                  ),
                ],
              ),
            ),
    );
  }
}

class _Notice extends StatelessWidget {
  const _Notice({required this.contract, required this.blocking});

  final ContractToSign contract;
  final bool blocking;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    return Panel(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Tag(
            contractDaysText(context, contract.dueAt),
            tone: blocking ? Tone.bad : Tone.warn,
            big: true,
          ),
          const SizedBox(height: 10),
          Text(
            blocking ? l10n.contractBlockedText : l10n.contractWeekText,
            style: const TextStyle(fontSize: 15, height: 1.5),
          ),
        ],
      ),
    );
  }
}

/// The contract's own words, in its own language and direction.
class ContractWords extends StatelessWidget {
  const ContractWords({super.key, required this.contract});

  final ContractToSign contract;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final theme = Theme.of(context).textTheme;
    return Directionality(
      textDirection: contract.language == 'ar'
          ? TextDirection.rtl
          : TextDirection.ltr,
      child: Panel(
        child: SelectionArea(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(contract.title, style: theme.titleLarge),
              const SizedBox(height: 4),
              Text(
                '${contract.number} · ${contract.version}',
                style: TextStyle(fontSize: 13, color: c.ink2),
              ),
              const SizedBox(height: 12),
              Text(
                '${contract.yallapp}\n${contract.client}',
                style: const TextStyle(
                  fontSize: 15,
                  height: 1.6,
                  fontWeight: FontWeight.w600,
                ),
              ),
              const Divider(height: 28),
              for (final (kind, text) in contract.blocks)
                Padding(
                  padding: EdgeInsets.only(
                    top: kind == ContractBlockKind.heading ? 16 : 0,
                    bottom: 8,
                  ),
                  child: switch (kind) {
                    ContractBlockKind.heading => Text(
                      text,
                      style: theme.titleMedium,
                    ),
                    ContractBlockKind.point => Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('•', style: TextStyle(color: c.ink2, height: 1.6)),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Text(
                            text,
                            style: const TextStyle(fontSize: 15, height: 1.6),
                          ),
                        ),
                      ],
                    ),
                    ContractBlockKind.paragraph => Text(
                      text,
                      style: const TextStyle(fontSize: 15, height: 1.6),
                    ),
                  },
                ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Signed extends ConsumerWidget {
  const _Signed({required this.signed});

  final SignedContract signed;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = context.yb;
    return Panel(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            signed.title,
            style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 2),
          Text(
            '${signed.number} · ${isolate(signed.signer)} · ${context.date(signed.signedAt)}',
            style: TextStyle(fontSize: 13, height: 1.4, color: c.ink2),
          ),
          const SizedBox(height: 10),
          ActionPill(
            icon: AppIcons.download,
            label: context.l10n.contractOpenCopy,
            onPressed: () =>
                openFileAt(context, ref, signed.pdfUrl, '${signed.number}.pdf'),
          ),
        ],
      ),
    );
  }
}

/// The week is over: help, another business, or signing out stay in reach.
class _WaysOut extends ConsumerWidget {
  const _WaysOut();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final me = ref.watch(meProvider);
    return Padding(
      padding: const EdgeInsets.only(top: 16),
      child: Wrap(
        spacing: 8,
        runSpacing: 8,
        children: [
          if (me?.links.supportWhatsapp != null)
            ActionPill(
              icon: AppIcons.whatsapp,
              label: l10n.helpWhatsapp,
              onPressed: () =>
                  openLink(context, ref, me!.links.supportWhatsapp),
            ),
          if ((me?.businesses.length ?? 0) > 1)
            ActionPill(
              icon: AppIcons.business,
              label: l10n.switchBusiness,
              onPressed: () => showBusinessSwitcher(context, ref),
            ),
          ActionPill(
            icon: AppIcons.signOut,
            label: l10n.signOut,
            onPressed: () => ref.read(sessionProvider.notifier).signOut(),
          ),
        ],
      ),
    );
  }
}

/// Today's reminder while the contract waits within its week.
class ContractCard extends ConsumerWidget {
  const ContractCard({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final contract = ref.watch(contractProvider).value?.toSign;
    if (contract == null) return const SizedBox.shrink();
    // Opened by itself once each time the app starts; then it can wait.
    if (!ref.watch(contractShownProvider)) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!context.mounted || ref.read(contractShownProvider)) return;
        ref.read(contractShownProvider.notifier).done();
        context.push(Paths.contract);
      });
    }
    final c = context.yb;
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
      child: Panel(
        key: const ValueKey('contract-card'),
        onTap: () => context.push(Paths.contract),
        child: Row(
          children: [
            Icon(AppIcons.contract, color: c.accentText),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    context.l10n.contractCard,
                    style: const TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  Text(
                    contractDaysText(context, contract.dueAt),
                    style: TextStyle(fontSize: 13, color: c.ink2),
                  ),
                ],
              ),
            ),
            DirectionalIcon(AppIcons.forward, color: c.ink2),
          ],
        ),
      ),
    );
  }
}
