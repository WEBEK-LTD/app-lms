import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/format/dates.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../data/hs_providers.dart';
import '../hs_paths.dart';
import '../widgets/hs_widgets.dart';
import 'work_screen.dart';

/// The pages of the work under its map: only for someone who works here.
class _Behind extends ConsumerWidget {
  const _Behind({required this.builder});

  final WidgetBuilder builder;

  @override
  Widget build(BuildContext context, WidgetRef ref) =>
      ref.watch(hsMeProvider).value?.me?.active ?? false
      ? Builder(builder: builder)
      : const HsWorkScreen();
}

/// 331 A professional's jobs: what is under way or has its day, then what
/// they did.
class HsJobsScreen extends ConsumerWidget {
  const HsJobsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) => _Behind(
    builder: (context) => Consumer(
      builder: (context, ref, _) {
        final p = context.palette;
        final l10n = context.l10n;
        final loaded = ref.watch(hsJobsProvider);
        final jobs = loaded.value;
        // The soonest first.
        final next = [
          ...?jobs?.jobs,
        ]..sort((a, b) => (a.at ?? a.createdAt).compareTo(b.at ?? b.createdAt));
        return Scaffold(
          body: jobs == null
              ? loaded.hasError
                    ? ErrorView(
                        error: loaded.error!,
                        onRetry: () => ref.invalidate(hsJobsProvider),
                      )
                    : const SafeArea(child: SkeletonList())
              : RefreshIndicator(
                  onRefresh: () => ref.refresh(hsJobsProvider.future),
                  child: ListView(
                    physics: const AlwaysScrollableScrollPhysics(),
                    padding: EdgeInsets.fromLTRB(
                      16,
                      MediaQuery.paddingOf(context).top + 16,
                      16,
                      endRoom(context, 24),
                    ),
                    children: [
                      Text(l10n.hsJobsTitle, style: hsBig(context, 32)),
                      const SizedBox(height: 14),
                      for (final job in next)
                        Padding(
                          padding: const EdgeInsets.only(bottom: 8),
                          child: HsJobBar(job: job),
                        ),
                      if (next.isEmpty)
                        Text(
                          l10n.hsNoJobs,
                          style: TextStyle(
                            fontSize: 17,
                            height: 1.5,
                            color: p.textSecondary,
                          ),
                        ),
                      if (jobs.past.isNotEmpty) ...[
                        Padding(
                          padding: const EdgeInsets.fromLTRB(4, 26, 4, 10),
                          child: Text(
                            l10n.hsPastJobs,
                            style: hsBig(context, 21),
                          ),
                        ),
                        for (final job in jobs.past)
                          HsPress(
                            onTap: () => context.push(HsPaths.job(job.id)),
                            child: Padding(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 4,
                                vertical: 11,
                              ),
                              child: Row(
                                children: [
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          job.problem,
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                          style: TextStyle(
                                            fontSize: 17,
                                            fontWeight: FontWeight.w700,
                                            color: context.hsInk,
                                          ),
                                        ),
                                        Text(
                                          [
                                            ?job.customer,
                                            shortDayLabel(
                                              (job.at ?? job.createdAt)
                                                  .toLocal(),
                                            ),
                                            if (job.status != HsStatus.done)
                                              l10n.hsCancelled,
                                          ].join(' · '),
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                          style: TextStyle(
                                            fontSize: 14.5,
                                            color: p.textSecondary,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                  const SizedBox(width: 12),
                                  if (job.status == HsStatus.done &&
                                      job.yours != null)
                                    Text(
                                      job.yours!.formatted,
                                      style: hsBig(context, 19),
                                    ),
                                ],
                              ),
                            ),
                          ),
                      ],
                    ],
                  ),
                ),
        );
      },
    ),
  );
}

/// 331 What a professional earned, and what is between them and the company.
class HsEarningsScreen extends StatelessWidget {
  const HsEarningsScreen({super.key});

  @override
  Widget build(BuildContext context) => _Behind(
    builder: (context) => Consumer(
      builder: (context, ref, _) {
        final p = context.palette;
        final l10n = context.l10n;
        final loaded = ref.watch(hsEarningsProvider);
        final it = loaded.value;
        final quiet = TextStyle(
          fontSize: 15.5,
          height: 1.45,
          color: p.textSecondary,
        );
        Widget sum(String label, HsEarned e) => Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(label, style: quiet),
              FittedBox(
                fit: BoxFit.scaleDown,
                child: Text(e.earned.formatted, style: hsBig(context, 20)),
              ),
              Text('${e.jobs} ${l10n.hsJobs(e.jobs)}', style: quiet),
            ],
          ),
        );
        return Scaffold(
          body: it == null
              ? loaded.hasError
                    ? ErrorView(
                        error: loaded.error!,
                        onRetry: () => ref.invalidate(hsEarningsProvider),
                      )
                    : const LoadingView()
              : RefreshIndicator(
                  onRefresh: () => ref.refresh(hsEarningsProvider.future),
                  child: ListView(
                    physics: const AlwaysScrollableScrollPhysics(),
                    padding: EdgeInsets.fromLTRB(
                      16,
                      MediaQuery.paddingOf(context).top + 16,
                      16,
                      endRoom(context, 24),
                    ),
                    children: [
                      Text(l10n.hsEarnings, style: hsBig(context, 32)),
                      const SizedBox(height: 14),
                      Container(
                        padding: const EdgeInsets.all(22),
                        decoration: BoxDecoration(
                          color: Colors.black,
                          borderRadius: BorderRadius.circular(hsSheet),
                          border: p.isDark
                              ? Border.all(color: const Color(0xFF2C2C2E))
                              : null,
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              it.owes ? l10n.hsYouOwe : l10n.hsOwedToYou,
                              style: const TextStyle(
                                fontSize: 16,
                                color: Color(0xFFAEAEB2),
                              ),
                            ),
                            FittedBox(
                              fit: BoxFit.scaleDown,
                              child: Text(
                                it.balance.formatted.replaceAll(
                                  RegExp('\u200e?[-−]'),
                                  '',
                                ),
                                style: hsBig(context, 56, Colors.white),
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              it.owes ? l10n.hsYouOweText : l10n.hsOwedText,
                              style: const TextStyle(
                                fontSize: 15.5,
                                height: 1.45,
                                color: Color(0xFFAEAEB2),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 10),
                      Container(
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          color: context.hsGrey,
                          borderRadius: BorderRadius.circular(hsCard),
                        ),
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            sum(l10n.hsToday, it.today),
                            const SizedBox(width: 10),
                            sum(l10n.hsWeek, it.week),
                            const SizedBox(width: 10),
                            sum(l10n.hsMonth, it.month),
                          ],
                        ),
                      ),
                      const SizedBox(height: 18),
                      for (final row in it.rows)
                        Padding(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 4,
                            vertical: 10,
                          ),
                          child: Row(
                            children: [
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      row.note ??
                                          switch (row.kind) {
                                            HsMoneyKind.job =>
                                              row.amount.amount < 0
                                                  ? l10n.hsRowShare
                                                  : l10n.hsRowJob,
                                            HsMoneyKind.payout =>
                                              row.amount.amount < 0
                                                  ? l10n.hsRowPaid
                                                  : l10n.hsRowGiven,
                                            HsMoneyKind.adjust =>
                                              l10n.hsRowOther,
                                          },
                                      style: TextStyle(
                                        fontSize: 16.5,
                                        fontWeight: FontWeight.w600,
                                        color: context.hsInk,
                                      ),
                                    ),
                                    Text(dayAndTime(row.at), style: quiet),
                                  ],
                                ),
                              ),
                              const SizedBox(width: 12),
                              Text(
                                row.amount.formatted,
                                style: hsBig(context, 18),
                              ),
                            ],
                          ),
                        ),
                      if (it.rows.isNotEmpty) const SizedBox(height: 4),
                    ],
                  ),
                ),
        );
      },
    ),
  );
}
