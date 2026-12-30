import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';

import '../../core/api/staff_models.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import 'staff_data.dart';
import 'staff_words.dart';

/// 301 The team's first screen: what was paid, who joined, what waits, and
/// the latest news. The same counts as the admin's Overview.
class StaffHomeScreen extends ConsumerWidget {
  const StaffHomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final me = ref.watch(staffMeProvider);
    if (me == null) return const SizedBox.shrink();
    final home = ref.watch(staffHomeProvider);
    final first = me.name.trim().split(RegExp(r'\s+')).first;
    return Scaffold(
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(l10n.tmHello(isolate(first))),
            Text(
              '${l10n.tmTeam} · ${staffRole(context, me.role)}',
              style: Theme.of(context).textTheme.bodySmall,
            ),
          ],
        ),
      ),
      body: RefreshIndicator(
        onRefresh: pullToRefresh(
          context,
          () => ref.refresh(staffHomeProvider.future),
        ),
        child: AsyncBody(
          value: home,
          onRetry: () => ref.invalidate(staffHomeProvider),
          builder: (h) => _Home(h),
        ),
      ),
    );
  }
}

class _Home extends ConsumerWidget {
  const _Home(this.home);

  final StaffHome home;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final text = Theme.of(context).textTheme;
    final c = context.yb;
    final waiting = [
      for (final e in home.waiting.entries)
        if (e.value > 0) e,
    ];
    final website = ref.watch(staffMeProvider)?.website;
    // What the phone has a screen for; the rest opens on the website.
    final paths = {
      'clients': TeamPaths.clientGroup('waiting'),
      'alerts': TeamPaths.alerts,
      'publishing': TeamPaths.publishing,
      'calls': TeamPaths.calls,
      'failed_builds': TeamPaths.builds('failed'),
      // 315 Who signed and who didn't; the rest is the admin's own page,
      // inside the app.
      'contracts': TeamPaths.contracts,
      for (final (key, page) in const [
        ('deletions', '/admin/account-deletion'),
        ('deleted_apps', '/admin/deleted-apps'),
        ('market_reviews', '/admin/market'),
        ('addon_tasks', '/admin/addons'),
        ('payouts', '/admin/market/payouts'),
      ])
        key: TeamPaths.page(page, waitingItem(context, key).label),
    };
    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
      children: [
        Panel(
          onTap: () => context.push(TeamPaths.payments),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(l10n.tmPaidToday, style: text.labelMedium),
              const SizedBox(height: 6),
              Text(
                home.paidToday.isEmpty
                    ? l10n.tmPaidNothing
                    : amountsText(context, home.paidToday),
                style: text.headlineMedium,
              ),
              if (home.paidMonth.isNotEmpty) ...[
                const SizedBox(height: 4),
                Text(
                  l10n.tmMonthTotal(amountsText(context, home.paidMonth)),
                  style: text.bodySmall?.copyWith(color: c.ink2),
                ),
              ],
              if (home.trend.any((m) => m.cents > 0)) ...[
                const SizedBox(height: 16),
                MonthBars(home.trend, currency: home.trendCurrency!),
              ],
            ],
          ),
        ),
        const SizedBox(height: 12),
        IntrinsicHeight(
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Expanded(
                child: _Number(
                  label: l10n.tmNewToday,
                  value: home.clientsToday,
                  note: l10n.tmThisWeek(context.number(home.clientsWeek)),
                  onTap: () => context.go(TeamPaths.clients),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: _Number(
                  label: l10n.tmBuildsWeek,
                  value:
                      home.buildsReady + home.buildsFailed + home.buildsRunning,
                  note: home.buildsFailed == 0
                      ? l10n.tmBuildsAllGood
                      : l10n.tmBuildsFailedCount(
                          context.number(home.buildsFailed),
                        ),
                  bad: home.buildsFailed > 0,
                  onTap: () => context.push(TeamPaths.builds()),
                ),
              ),
            ],
          ),
        ),
        _Title(l10n.tmWaiting),
        Panel(
          padding: const EdgeInsets.symmetric(vertical: 4),
          child: waiting.isEmpty
              ? ListTile(
                  leading: Icon(AppIcons.checkCircle, color: c.success),
                  title: Text(l10n.tmNothingWaits),
                )
              : Column(
                  children: [
                    for (final e in waiting)
                      Builder(
                        builder: (context) {
                          final item = waitingItem(context, e.key);
                          final path = paths[e.key];
                          return StaffRow(
                            leading: RoundIcon(item.icon),
                            title: item.label,
                            subtitle: path == null ? l10n.tmOnWebsite : null,
                            trailing: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                StatusChip(
                                  context.number(e.value),
                                  tone: Tone.accent,
                                ),
                                const SizedBox(width: 4),
                                DirectionalIcon(
                                  path == null
                                      ? AppIcons.web
                                      : AppIcons.forward,
                                  size: 20,
                                ),
                              ],
                            ),
                            onTap: () => path == null
                                ? openLink(context, ref, website)
                                : TeamPaths.tabs.contains(Uri.parse(path).path)
                                ? context.go(path)
                                : context.push(path),
                          );
                        },
                      ),
                  ],
                ),
        ),
        if (home.feed.isNotEmpty) ...[
          _Title(l10n.tmLatest),
          Panel(
            padding: const EdgeInsets.symmetric(vertical: 4),
            child: Column(children: [for (final n in home.feed) _News(n)]),
          ),
        ],
      ],
    );
  }
}

class _Title extends StatelessWidget {
  const _Title(this.text);
  final String text;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.fromLTRB(4, 24, 4, 10),
    child: Semantics(
      header: true,
      child: Text(text, style: Theme.of(context).textTheme.titleMedium),
    ),
  );
}

class _Number extends StatelessWidget {
  const _Number({
    required this.label,
    required this.value,
    required this.note,
    required this.onTap,
    this.bad = false,
  });

  final String label;
  final int value;
  final String note;
  final bool bad;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    final c = context.yb;
    return Panel(
      onTap: onTap,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: text.labelMedium),
          const SizedBox(height: 6),
          Text(context.number(value), style: text.headlineMedium),
          const SizedBox(height: 4),
          Text(
            note,
            style: text.bodySmall?.copyWith(color: bad ? c.danger : c.ink2),
          ),
        ],
      ),
    );
  }
}

class _News extends StatelessWidget {
  const _News(this.news);
  final StaffNews news;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final c = context.yb;
    final (icon, label) = switch (news.kind) {
      'client' => (AppIcons.newUsers, l10n.tmNews_client),
      'payment' => (AppIcons.sales, l10n.tmNews_payment),
      'build_ready' => (AppIcons.checkCircle, l10n.tmNews_build_ready),
      _ => (AppIcons.error, l10n.tmNews_build_failed),
    };
    final build = news.kind.startsWith('build');
    return StaffRow(
      leading: RoundIcon(
        icon,
        color: news.kind == 'build_failed' ? c.danger : null,
        background: news.kind == 'build_failed' ? c.dangerBg : null,
      ),
      title: isolate(news.title),
      subtitle: [
        label,
        if (news.detail != null && news.detail != news.title)
          isolate(news.detail!),
        context.ago(news.at),
      ].join(' · '),
      trailing: news.amount == null
          ? null
          : Text(
              amountText(context, news.amount!),
              style: Theme.of(context).textTheme.titleSmall,
            ),
      onTap: () => context.push(
        build
            ? TeamPaths.builds(news.kind == 'build_failed' ? 'failed' : 'ready')
            : TeamPaths.client(news.id),
      ),
    );
  }
}

/// The last 12 months as bars, this month in Ember; they rise as the screen
/// opens, unless the phone asks for less motion.
class MonthBars extends StatelessWidget {
  const MonthBars(this.months, {super.key, required this.currency});

  final List<({String month, int cents})> months;
  final String currency;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final l10n = context.l10n;
    final text = Theme.of(context).textTheme;
    final most = months.fold(1, (m, x) => max(m, x.cents));
    String name(String month) =>
        DateFormat.MMM(context.lang).format(DateTime.parse('$month-01'));
    final still = MediaQuery.disableAnimationsOf(context);
    return Semantics(
      container: true,
      label: [
        l10n.tmLastMonths(currency),
        for (final m in months)
          '${name(m.month)}: ${amountText(context, StaffAmount(m.cents, currency))}',
      ].join('. '),
      child: ExcludeSemantics(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            SizedBox(
              height: 72,
              child: TweenAnimationBuilder<double>(
                tween: Tween(begin: still ? 1 : 0, end: 1),
                duration: still
                    ? Duration.zero
                    : const Duration(milliseconds: 600),
                curve: Curves.easeOutCubic,
                builder: (context, t, _) => Row(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    for (final (i, m) in months.indexed)
                      Expanded(
                        child: Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 2.5),
                          child: Container(
                            height: max(3, 72 * m.cents / most * t),
                            decoration: BoxDecoration(
                              color: i == months.length - 1
                                  ? c.accent
                                  : c.outline,
                              borderRadius: const BorderRadius.vertical(
                                top: Radius.circular(4),
                              ),
                            ),
                          ),
                        ),
                      ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 6),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(name(months.first.month), style: text.bodySmall),
                Text(name(months.last.month), style: text.bodySmall),
              ],
            ),
            const SizedBox(height: 4),
            Text(
              l10n.tmLastMonths(currency),
              style: text.bodySmall?.copyWith(color: c.ink2),
            ),
          ],
        ),
      ),
    );
  }
}
