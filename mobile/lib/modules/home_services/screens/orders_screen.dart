import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/format/dates.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../../real_estate/widgets/listing_widgets.dart' show SignInPrompt;
import '../data/hs_providers.dart';
import '../hs_paths.dart';
import '../widgets/hs_widgets.dart';

String hsStatusWords(AppLocalizations l10n, HsOrder order) {
  final name = order.pro?.name.split(' ').first ?? '';
  return switch (order.status) {
    HsStatus.open => l10n.hsWaitingPrices,
    HsStatus.chosen => l10n.hsChosen(name),
    HsStatus.onTheWay => l10n.hsOnTheWay(name),
    HsStatus.arrived => l10n.hsArrived(name),
    HsStatus.working => l10n.hsWorking(name),
    HsStatus.done => l10n.hsDone,
    HsStatus.cancelled => l10n.hsCancelled,
    HsStatus.expired => l10n.hsExpired,
  };
}

/// 331 Everything the person asked for: what is under way first, then what
/// is over, with its warranty.
class HsOrdersScreen extends ConsumerWidget {
  const HsOrdersScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final signedIn = ref.watch(
      authControllerProvider.select((s) => s.isSignedIn),
    );
    if (!signedIn) {
      return Scaffold(
        body: SafeArea(
          child: SignInPrompt(
            icon: HsIcons.requests,
            title: l10n.hsTabOrders,
            message: l10n.hsOrdersEmpty,
            from: HsPaths.orders,
          ),
        ),
      );
    }
    final orders = ref.watch(hsOrdersProvider);
    final Widget body;
    if (orders.isInitialLoading) {
      body = const SkeletonList();
    } else if (orders.error != null && orders.items.isEmpty) {
      body = ErrorView(
        error: orders.error!,
        onRetry: () => ref.invalidate(hsOrdersProvider),
      );
    } else if (orders.isEmpty) {
      body = MessageView(
        icon: HsIcons.requests,
        title: l10n.hsTabOrders,
        message: l10n.hsOrdersEmpty,
        actionLabel: l10n.hsTabHome,
        onAction: () => context.go(HsPaths.home),
      );
    } else {
      body = NotificationListener<ScrollNotification>(
        onNotification: (n) {
          if (n.metrics.extentAfter < 400 &&
              orders.hasMore &&
              !orders.loading) {
            ref.read(hsOrdersProvider.notifier).loadMore();
          }
          return false;
        },
        child: ListView.builder(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: EdgeInsets.fromLTRB(16, 8, 16, endRoom(context, 24)),
          itemCount: orders.items.length + 1 + (orders.hasMore ? 1 : 0),
          itemBuilder: (context, i) {
            if (i == 0) {
              return Padding(
                padding: const EdgeInsets.fromLTRB(4, 8, 4, 10),
                child: Text(l10n.hsTabOrders, style: hsBig(context, 32)),
              );
            }
            if (i > orders.items.length) return const LoadingMore();
            return _OrderCard(order: orders.items[i - 1]);
          },
        ),
      );
    }
    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: RefreshIndicator(
          onRefresh: () => ref.read(hsOrdersProvider.notifier).refresh(),
          child: body,
        ),
      ),
    );
  }
}

class _OrderCard extends ConsumerWidget {
  const _OrderCard({required this.order});

  final HsOrder order;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final live = order.status.live;
    final ink = live ? Colors.white : context.hsInk;
    final quiet = live ? const Color(0xFFAEAEB2) : p.textSecondary;
    final pro = order.pro;
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: HsPress(
        onTap: () async {
          await context.push(HsPaths.order(order.id));
          ref.invalidate(hsOrdersProvider);
        },
        child: Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: live ? Colors.black : context.hsGrey,
            borderRadius: BorderRadius.circular(hsCard),
            border: live && p.isDark
                ? Border.all(color: const Color(0xFF2C2C2E))
                : null,
          ),
          child: Row(
            children: [
              if (pro != null)
                HsFace.of(pro, size: 64, radius: 22)
              else
                AppNetworkImage(
                  url: order.service?.image,
                  seed: order.service?.id ?? 0,
                  width: 64,
                  height: 64,
                  radius: 22,
                  placeholderIcon: HsIcons.tools,
                ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      order.problem,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 18,
                        height: 1.35,
                        fontWeight: FontWeight.w700,
                        color: ink,
                      ),
                    ),
                    Text(
                      hsStatusWords(l10n, order),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 15,
                        height: 1.4,
                        fontWeight: FontWeight.w600,
                        color: live ? Colors.white : context.hsInk,
                      ),
                    ),
                    Text(
                      [
                        ?order.service?.name,
                        shortDayLabel((order.at ?? order.createdAt).toLocal()),
                      ].join(' · '),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 14.5,
                        height: 1.4,
                        color: quiet,
                      ),
                    ),
                  ],
                ),
              ),
              if (order.status == HsStatus.open) ...[
                const SizedBox(width: 12),
                Text(
                  '${order.offers.length}',
                  style: hsBig(context, 30, Colors.white),
                ),
              ] else if (order.price case final price?) ...[
                const SizedBox(width: 12),
                Text(price.formatted, style: hsBig(context, 18, ink)),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
