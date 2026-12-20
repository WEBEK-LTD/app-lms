import 'package:flutter/material.dart';
import 'package:flutter/services.dart' show HapticFeedback;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/format/dates.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/providers.dart';
import '../../../core/routing/paths.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/web/web_page_screen.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../../shared/account/account_scaffold.dart';
import '../data/groups.dart';
import '../widgets/group_widgets.dart';
import 'cart_screen.dart' show isOrderReceived;

/// 289.16 My groups: the groups the customer joined, the newest first. An
/// open one shows its seats and time left (Invite friends, Leave); a
/// complete one its order at the group price with Pay until it is paid
/// (24 hours), or why there is none; one that didn't complete says nothing
/// was charged. Opened from a complete group's notification ([payGroupId]),
/// that group's payment opens by itself, once.
class MyGroupsScreen extends ConsumerStatefulWidget {
  const MyGroupsScreen({super.key, this.payGroupId});

  final int? payGroupId;

  @override
  ConsumerState<MyGroupsScreen> createState() => _MyGroupsScreenState();
}

class _MyGroupsScreenState extends ConsumerState<MyGroupsScreen> {
  /// The group whose payment page is open, or which is being left.
  int? _busy;

  /// Whether [MyGroupsScreen.payGroupId]'s payment has opened.
  bool _payOpened = false;

  Future<void> _pay(StoreGroup group) async {
    final url = group.me?.order?.payUrl;
    if (url == null || _busy != null) return;
    final l10n = context.l10n;
    setState(() => _busy = group.id);
    final paid = await context.push<bool>(
      Paths.web,
      extra: WebPageArgs(
        url: url,
        title: l10n.inAppPayTitle,
        completesOn: isOrderReceived,
      ),
    );
    if (!mounted) return;
    setState(() => _busy = null);
    if (paid == true) HapticFeedback.mediumImpact();
    showMessage(
      context,
      paid == true ? l10n.groupPaidMessage : l10n.groupNotPaidMessage,
    );
    ref.invalidate(myGroupsProvider);
  }

  Future<void> _leave(StoreGroup group) async {
    if (_busy != null) return;
    final l10n = context.l10n;
    setState(() => _busy = group.id);
    try {
      await ref.read(yallappApiProvider).leaveGroup(group.id);
      if (!mounted) return;
      HapticFeedback.selectionClick();
      showMessage(context, l10n.groupLeftMessage);
      ref.invalidate(myGroupsProvider);
    } on ApiException catch (e) {
      if (mounted) showMessage(context, e.message);
    } finally {
      if (mounted) setState(() => _busy = null);
    }
  }

  /// From a notification: the group's payment, once its list is in.
  void _openPayment(List<StoreGroup> groups) {
    final id = widget.payGroupId;
    if (id == null || _payOpened) return;
    _payOpened = true;
    final group = groups.where((g) => g.id == id).firstOrNull;
    if (group?.me?.order?.payUrl == null) return;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _pay(group!);
    });
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final async = ref.watch(myGroupsProvider);
    final groups = async.value;
    final Widget body;
    if (groups == null && async.hasError) {
      body = ErrorView(
        error: async.error!,
        onRetry: () => ref.invalidate(myGroupsProvider),
      );
    } else if (groups == null) {
      body = SkeletonList(label: l10n.myGroups);
    } else if (groups.isEmpty) {
      body = MessageView(
        key: const ValueKey('my-groups-empty'),
        icon: AppIcons.group,
        title: l10n.myGroupsEmptyTitle,
        message: l10n.myGroupsEmptyMessage,
      );
    } else {
      _openPayment(groups);
      body = RefreshIndicator(
        onRefresh: () => ref.refresh(myGroupsProvider.future),
        child: ListView.separated(
          padding: EdgeInsets.fromLTRB(20, 8, 20, endRoom(context, 24)),
          itemCount: groups.length,
          separatorBuilder: (_, _) => const SizedBox(height: 12),
          itemBuilder: (context, i) => _GroupCard(
            key: ValueKey('my-group-${groups[i].id}'),
            group: groups[i],
            busy: _busy == groups[i].id,
            onPay: () => _pay(groups[i]),
            onLeave: () => _leave(groups[i]),
            onEnded: () => ref.invalidate(myGroupsProvider),
          ),
        ),
      );
    }
    return AccountScaffold(
      title: l10n.myGroups,
      scrollable: false,
      child: body,
    );
  }
}

class _GroupCard extends ConsumerWidget {
  const _GroupCard({
    super.key,
    required this.group,
    required this.busy,
    required this.onPay,
    required this.onLeave,
    required this.onEnded,
  });

  final StoreGroup group;
  final bool busy;
  final VoidCallback onPay;
  final VoidCallback onLeave;
  final VoidCallback onEnded;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final me = group.me;
    final open = group.openAt(DateTime.now());
    final status = group.status == GroupStatus.open && !open
        ? GroupStatus.failed
        : group.status;
    final product = group.product;
    return AppCard(
      padding: const EdgeInsets.all(14),
      onTap: product == null
          ? null
          : () => context.push(Paths.product(group.productId)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              AppNetworkImage(
                url: product?.imageUrl,
                seed: group.productId,
                radius: 12,
                width: 56,
                height: 56,
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      group.name,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                        height: 1.3,
                        color: p.text,
                      ),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      [
                        l10n.groupPricePill(group.price),
                        if (me != null) l10n.quantityIs(me.quantity),
                      ].join(' · '),
                      style: TextStyle(fontSize: 13, color: p.textSecondary),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              GroupStatusPill(status: status),
            ],
          ),
          const SizedBox(height: 12),
          ...switch (status) {
            GroupStatus.open => _open(context, ref),
            GroupStatus.complete => _complete(context),
            GroupStatus.failed => [
              _Note(icon: AppIcons.info, text: l10n.groupFailedNote),
            ],
          },
        ],
      ),
    );
  }

  List<Widget> _open(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    return [
      GroupProgress(members: group.members, size: group.size),
      const SizedBox(height: 8),
      Row(
        children: [
          Expanded(
            child: Text(
              l10n.groupJoinedOf(group.members, group.size),
              style: TextStyle(
                fontSize: 13.5,
                fontWeight: FontWeight.w700,
                color: p.text,
              ),
            ),
          ),
          const SizedBox(width: 8),
          GroupTimeLeft(endsAt: group.endsAt, onEnded: onEnded),
        ],
      ),
      const SizedBox(height: 6),
      Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Flexible(
            child: TextButton.icon(
              key: const ValueKey('my-group-invite'),
              onPressed: () => shareGroupProduct(
                ref,
                productId: group.productId,
                title: group.name,
              ),
              style: TextButton.styleFrom(foregroundColor: p.text),
              icon: AppIcon(AppIcons.share, size: 18, color: p.text),
              label: Text(
                l10n.groupInvite,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
            ),
          ),
          if (group.me?.canLeave ?? false)
            Flexible(
              child: TextButton(
                key: const ValueKey('my-group-leave'),
                onPressed: busy ? null : onLeave,
                style: TextButton.styleFrom(foregroundColor: p.textSecondary),
                child: Text(
                  l10n.groupLeave,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ),
        ],
      ),
    ];
  }

  List<Widget> _complete(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final me = group.me;
    final order = me?.order;
    switch (me?.outcome) {
      case GroupOutcome.outOfStock:
        return [_Note(icon: AppIcons.info, text: l10n.groupSoldOut)];
      case GroupOutcome.unavailable:
        return [_Note(icon: AppIcons.info, text: l10n.groupUnavailable)];
      case GroupOutcome.ordered || null:
        break;
    }
    if (order == null) return const [];
    if (order.paid) {
      return [
        _Note(
          icon: AppIcons.checkCircle,
          color: p.success,
          text: l10n.groupPaid(order.number),
        ),
      ];
    }
    if (order.cancelled) {
      return [_Note(icon: AppIcons.info, text: l10n.groupOrderCancelled)];
    }
    if (order.awaitingManualPayment) {
      return [
        _Note(
          icon: AppIcons.schedule,
          text: l10n.groupAwaitingPayment(order.number),
        ),
      ];
    }
    if (order.payUrl == null) {
      return [_Note(icon: AppIcons.info, text: l10n.groupPayEnded)];
    }
    return [
      if (order.payBy case final by?) ...[
        _Note(
          icon: AppIcons.timer,
          color: p.accent,
          text: l10n.groupPayBy(whenLabel(by)),
        ),
        const SizedBox(height: 10),
      ],
      PrimaryButton(
        key: ValueKey('my-group-pay-${group.id}'),
        label: l10n.groupPay(order.total),
        icon: AppIcons.card,
        loading: busy,
        onPressed: busy ? null : onPay,
      ),
    ];
  }
}

/// A line with its icon: what happened to the group or its order.
class _Note extends StatelessWidget {
  const _Note({required this.icon, required this.text, this.color});

  final IconData icon;
  final String text;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final ink = color ?? p.textSecondary;
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.only(top: 1),
          child: AppIcon(icon, size: 18, color: ink),
        ),
        const SizedBox(width: 8),
        Expanded(
          child: Text(
            text,
            style: TextStyle(
              fontSize: 13.5,
              height: 1.4,
              fontWeight: color == null ? FontWeight.w400 : FontWeight.w700,
              color: color == null ? p.textBody : ink,
            ),
          ),
        ),
      ],
    );
  }
}
