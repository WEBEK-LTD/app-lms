import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';

import '../../core/api/models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';
import 'boutiques_screen.dart';

/// 289 A boutique's month ("2026-12"; null: this month, the server's), as
/// the Owner API counts it.
final boutiqueStatementProvider = FutureProvider.autoDispose
    .family<BoutiqueStatement, (int, String?)>(
      (ref, key) => ref
          .watch(apiProvider)
          .boutiqueStatement(ref.watch(appIdProvider), key.$1, month: key.$2),
    );

/// "December 2026" in the person's language.
String monthName(BuildContext context, String key) {
  final month = monthOf(key);
  return month == null ? key : DateFormat.yMMMM(context.lang).format(month);
}

/// 289 One boutique: who it is (its cover, logo, area, state, your share,
/// its products, staff and phone) and its monthly statement: a month of
/// the last twelve, the totals and each order's part exactly as the server
/// counts them (the app adds nothing up). Edit opens its form.
class BoutiqueScreen extends ConsumerStatefulWidget {
  const BoutiqueScreen({super.key, required this.boutiqueId});

  final int boutiqueId;

  @override
  ConsumerState<BoutiqueScreen> createState() => _BoutiqueScreenState();
}

class _BoutiqueScreenState extends ConsumerState<BoutiqueScreen> {
  /// The month chosen; null: this month, as the server counts it.
  String? _month;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final value = ref.watch(boutiquesProvider);
    final id = widget.boutiqueId;
    final boutique = value.value?.where((b) => b.id == id).firstOrNull;
    final statement = ref.watch(boutiqueStatementProvider((id, _month)));
    // This month is the server's until another one is chosen.
    final shown =
        _month ?? statement.value?.month ?? monthKey(DateTime.now().toUtc());
    return Scaffold(
      appBar: AppBar(
        title: Text(boutique?.name ?? l10n.boutiquesTitle),
        actions: [
          if (boutique != null)
            IconButton(
              key: const ValueKey('boutique-edit'),
              tooltip: l10n.boutiqueEdit,
              icon: const Icon(AppIcons.edit),
              onPressed: () => context.push(Paths.editBoutique(id)),
            ),
        ],
      ),
      body: AsyncBody(
        value: value,
        onRetry: () => ref.invalidate(boutiquesProvider),
        builder: (items) {
          final b = items.where((b) => b.id == id).firstOrNull;
          if (b == null) {
            return EmptyState(icon: AppIcons.store, title: l10n.errorNotFound);
          }
          return RefreshIndicator(
            onRefresh: pullToRefresh(context, () {
              ref.invalidate(boutiqueStatementProvider((id, _month)));
              return ref.refresh(boutiquesProvider.future);
            }),
            child: ListView(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
              children: [
                _Header(boutique: b),
                _Heading(l10n.boutiqueStatement),
                Padding(
                  padding: const EdgeInsets.fromLTRB(4, 0, 4, 12),
                  child: Text(
                    l10n.boutiqueStatementHint,
                    style: TextStyle(
                      fontSize: 13,
                      height: 1.4,
                      color: context.yb.ink2,
                    ),
                  ),
                ),
                _MonthPicker(
                  month: shown,
                  onChanged: (m) => setState(() => _month = m),
                ),
                const SizedBox(height: 12),
                _Statement(
                  value: statement,
                  onRetry: () =>
                      ref.invalidate(boutiqueStatementProvider((id, _month))),
                ),
                const SizedBox(height: 20),
                _Note(l10n.boutiqueStaffNote),
              ],
            ),
          );
        },
      ),
    );
  }
}

class _Header extends ConsumerWidget {
  const _Header({required this.boutique});

  final Boutique boutique;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final c = context.yb;
    final b = boutique;
    final (label, tone) = boutiqueState(context, b);
    return Box(
      padding: EdgeInsets.zero,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (b.coverUrl != null)
            AspectRatio(
              aspectRatio: 2.4,
              child: Image.network(
                b.coverUrl!,
                fit: BoxFit.cover,
                excludeFromSemantics: true,
                errorBuilder: (_, _, _) => ColoredBox(color: c.muted),
              ),
            ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    BoutiqueLogo(boutique: b, size: 56),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            b.name,
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          if (b.area != null)
                            Text(
                              b.area!,
                              style: TextStyle(fontSize: 13, color: c.ink2),
                            ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    Tag(label, tone: tone),
                  ],
                ),
                if (b.description != null) ...[
                  const SizedBox(height: 12),
                  Text(
                    b.description!,
                    style: const TextStyle(fontSize: 14, height: 1.45),
                  ),
                ],
                const SizedBox(height: 14),
                Divider(height: 1, color: c.line),
                const SizedBox(height: 12),
                IconLine(AppIcons.sales, boutiqueShareLine(context, b)),
                const SizedBox(height: 6),
                IconLine(
                  AppIcons.products,
                  '${l10n.boutiqueProducts(b.products)} · '
                  '${l10n.boutiqueStaff(b.staff)}',
                ),
                if (b.phone != null) ...[
                  const SizedBox(height: 6),
                  Row(
                    children: [
                      Expanded(
                        child: IconLine(AppIcons.phone, isolate(b.phone!)),
                      ),
                      const SizedBox(width: 8),
                      SmallButton(
                        label: l10n.call,
                        icon: AppIcons.phone,
                        quiet: true,
                        onPressed: () => callNumber(context, ref, b.phone),
                      ),
                    ],
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// The month shown, with the one before and after it; tapped, the last
/// twelve months to choose from (as the dashboard offers them).
class _MonthPicker extends StatelessWidget {
  const _MonthPicker({required this.month, required this.onChanged});

  final String month;
  final ValueChanged<String> onChanged;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final c = context.yb;
    final months = statementMonths(DateTime.now());
    final at = monthOf(month) ?? monthOf(months.first)!;
    final previous = monthKey(DateTime.utc(at.year, at.month - 1));
    final next = monthKey(DateTime.utc(at.year, at.month + 1));
    // "2026-12" sorts as text.
    final hasPrevious = previous.compareTo(months.last) >= 0;
    final hasNext = next.compareTo(months.first) <= 0;
    return Box(
      padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 4),
      radius: 16,
      child: Row(
        children: [
          IconButton(
            key: const ValueKey('month-previous'),
            tooltip: l10n.boutiqueMonthPrevious,
            onPressed: hasPrevious ? () => onChanged(previous) : null,
            icon: const DirectionalIcon(AppIcons.previous),
          ),
          Expanded(
            child: TextButton(
              key: const ValueKey('month-choose'),
              onPressed: () async {
                final chosen = await showModalBottomSheet<String>(
                  context: context,
                  showDragHandle: true,
                  isScrollControlled: true,
                  builder: (context) => _Months(months: months, month: month),
                );
                if (chosen != null) onChanged(chosen);
              },
              style: TextButton.styleFrom(foregroundColor: c.ink),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Flexible(
                    child: Text(
                      monthName(context, month),
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                  const SizedBox(width: 4),
                  Icon(AppIcons.expand, size: 20, color: c.ink2),
                ],
              ),
            ),
          ),
          IconButton(
            key: const ValueKey('month-next'),
            tooltip: l10n.boutiqueMonthNext,
            onPressed: hasNext ? () => onChanged(next) : null,
            icon: const DirectionalIcon(AppIcons.forward),
          ),
        ],
      ),
    );
  }
}

class _Months extends StatelessWidget {
  const _Months({required this.months, required this.month});

  final List<String> months;
  final String month;

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: ConstrainedBox(
        constraints: BoxConstraints(
          maxHeight: MediaQuery.sizeOf(context).height * 0.7,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 8),
              child: Text(
                context.l10n.boutiqueMonthChoose,
                style: Theme.of(context).textTheme.titleMedium,
              ),
            ),
            Flexible(
              child: ListView(
                shrinkWrap: true,
                children: [
                  for (final m in months)
                    ListTile(
                      key: ValueKey('month-$m'),
                      title: Text(monthName(context, m)),
                      selected: m == month,
                      trailing: m == month ? const Icon(AppIcons.check) : null,
                      onTap: () => Navigator.pop(context, m),
                    ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// The totals and each order's part, as the server sent them.
class _Statement extends StatelessWidget {
  const _Statement({required this.value, required this.onRetry});

  final AsyncValue<BoutiqueStatement> value;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final c = context.yb;
    return value.when(
      skipLoadingOnRefresh: true,
      skipLoadingOnReload: true,
      loading: () => const LoadingState(),
      // In a list, so not the full-screen error.
      error: (error, _) => Box(
        child: Row(
          children: [
            Expanded(
              child: Text(
                errorMessage(context, error),
                style: TextStyle(fontSize: 14, color: c.ink2),
              ),
            ),
            const SizedBox(width: 8),
            TextButton(onPressed: onRetry, child: Text(l10n.tryAgain)),
          ],
        ),
      ),
      data: (s) => Column(
        key: ValueKey('statement-${s.month}'),
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          _Pair(
            CountTile(value: context.number(s.orders), label: l10n.orders),
            CountTile(
              value: isolate(s.sales.formatted),
              label: l10n.boutiqueSales,
            ),
          ),
          const SizedBox(height: 8),
          _Pair(
            CountTile(
              value: isolate(s.commission.formatted),
              label: l10n.boutiqueCommission,
            ),
            CountTile(
              value: isolate(s.net.formatted),
              label: l10n.boutiqueNet,
              tone: Tone.good,
            ),
          ),
          const SizedBox(height: 12),
          if (s.items.isEmpty)
            Box(
              child: Text(
                l10n.boutiqueNoOrders,
                style: TextStyle(fontSize: 14, color: c.ink2),
              ),
            )
          else
            Box(
              padding: EdgeInsets.zero,
              child: Column(
                children: [
                  for (final (i, line) in s.items.indexed) ...[
                    if (i > 0) Divider(height: 1, color: c.line),
                    _Line(line: line),
                  ],
                ],
              ),
            ),
        ],
      ),
    );
  }
}

class _Pair extends StatelessWidget {
  const _Pair(this.first, this.second);

  final Widget first;
  final Widget second;

  @override
  Widget build(BuildContext context) => IntrinsicHeight(
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Expanded(child: first),
        const SizedBox(width: 8),
        Expanded(child: second),
      ],
    ),
  );
}

/// An order's part: when it was paid, its sales and your commission, and
/// what you owe the boutique; tapped, the order (for those who see orders).
class _Line extends ConsumerWidget {
  const _Line({required this.line});

  final BoutiqueStatementLine line;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = context.yb;
    final orders = ref.watch(currentAppProvider)?.features.orders ?? false;
    return MergeSemantics(
      child: InkWell(
        key: ValueKey('statement-line-${line.orderId}'),
        onTap: orders ? () => context.push(Paths.order(line.orderId)) : null,
        child: Padding(
          padding: const EdgeInsetsDirectional.fromSTEB(16, 12, 12, 12),
          // The amounts keep at least three fifths of the line (large
          // text, long currencies).
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                flex: 3,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      context.dateTime(line.paidAt),
                      style: const TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      context.l10n.boutiqueLineAmounts(
                        isolate(line.sales.formatted),
                        isolate(line.commission.formatted),
                      ),
                      style: TextStyle(fontSize: 13, color: c.ink2),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              Flexible(
                flex: 2,
                child: Text(
                  isolate(line.net.formatted),
                  textAlign: TextAlign.end,
                  style: const TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
              if (orders) ...[
                const SizedBox(width: 4),
                DirectionalIcon(AppIcons.forward, size: 20, color: c.ink2),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class _Heading extends StatelessWidget {
  const _Heading(this.text);

  final String text;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsetsDirectional.fromSTEB(4, 24, 4, 6),
    child: Semantics(
      header: true,
      child: Text(text, style: Theme.of(context).textTheme.titleMedium),
    ),
  );
}

/// A quiet note with a hairline (what stays on the dashboard).
class _Note extends StatelessWidget {
  const _Note(this.text);

  final String text;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: c.line),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(AppIcons.info, size: 20, color: c.ink2),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              text,
              style: TextStyle(fontSize: 13, height: 1.4, color: c.ink2),
            ),
          ),
        ],
      ),
    );
  }
}
