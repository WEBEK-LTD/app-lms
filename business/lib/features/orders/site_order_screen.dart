import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/models.dart';
import '../../core/providers.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/adaptive.dart';
import '../../core/widgets/contact.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../food/food_sheets.dart' show FootPanel;
import '../studio/studio_widgets.dart' show IconLine;
import 'order_screen.dart' show IconText, OrderLines, OrderPayment;
import 'order_print.dart';
import 'order_actions.dart' show OrderActions, orderStatusLabel, orderTone;
import 'order_text.dart';

final siteOrderProvider = FutureProvider.autoDispose.family<Order, int>(
  (ref, id) => ref.watch(apiProvider).siteOrder(ref.watch(appIdProvider), id),
);

/// 272 One of the website's WooCommerce orders: its status as WordPress
/// words it, who ordered and where it goes, the items and the payment;
/// Open in Website to change it there. 272.8 Its status changes here too
/// (processing, on hold, completed, cancelled) when the site's plugin does
/// it, with the app's own orders' buttons; refunds stay in WordPress.
class SiteOrderScreen extends ConsumerStatefulWidget {
  const SiteOrderScreen({super.key, required this.orderId});

  final int orderId;

  @override
  ConsumerState<SiteOrderScreen> createState() => _SiteOrderScreenState();
}

class _SiteOrderScreenState extends ConsumerState<SiteOrderScreen> {
  @override
  void initState() {
    super.initState();
    // Opened: the new order's notification goes.
    ref.read(ringNativeProvider).orderDone({
      'site_order_id': '${widget.orderId}',
      'kind': 'new_site_order',
    });
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final order = ref.watch(siteOrderProvider(widget.orderId));
    final loaded = order.value;
    final editUrl = loaded?.website?.editUrl;
    final next = loaded?.nextStatuses ?? const <String>[];
    return Scaffold(
      appBar: AppBar(
        title: Text(
          loaded == null
              ? l10n.order
              : l10n.websiteOrderTitle(isolate(loaded.label)),
        ),
        actions: [
          if (loaded != null) ...[
            OrderPrintButton(order: loaded),
            OrderShareButton(order: loaded),
          ],
        ],
      ),
      bottomNavigationBar: editUrl == null && next.isEmpty
          ? null
          : FootPanel(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // 272.8 Its next statuses, as the app's own orders'; then
                  // read again, the list too when going back.
                  if (next.isNotEmpty)
                    OrderActions(
                      key: const ValueKey('site-order-actions'),
                      order: loaded!,
                      onChanged: (_) {
                        ref.invalidate(siteOrderProvider(widget.orderId));
                        detailChanged(context);
                      },
                    ),
                  if (next.isNotEmpty && editUrl != null)
                    const SizedBox(height: 10),
                  if (editUrl != null)
                    next.isEmpty
                        ? FilledButton.icon(
                            key: const ValueKey('open-in-wordpress'),
                            style: FilledButton.styleFrom(
                              minimumSize: const Size(64, 52),
                            ),
                            icon: const Icon(AppIcons.web),
                            label: Text(l10n.openInWordPress),
                            onPressed: () => openLink(context, ref, editUrl),
                          )
                        : OutlinedButton.icon(
                            key: const ValueKey('open-in-wordpress'),
                            style: OutlinedButton.styleFrom(
                              minimumSize: const Size(64, 48),
                            ),
                            icon: const Icon(AppIcons.web),
                            label: Text(l10n.openInWordPress),
                            onPressed: () => openLink(context, ref, editUrl),
                          ),
                ],
              ),
            ),
      body: RefreshIndicator(
        onRefresh: pullToRefresh(
          context,
          () => ref.refresh(siteOrderProvider(widget.orderId).future),
        ),
        child: AsyncBody(
          value: order,
          onRetry: () => ref.invalidate(siteOrderProvider(widget.orderId)),
          builder: (order) => _SiteOrderBody(order: order),
        ),
      ),
    );
  }
}

class _SiteOrderBody extends StatelessWidget {
  const _SiteOrderBody({required this.order});

  final Order order;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final c = context.yb;
    final customer = order.customer;
    final site = order.website;
    final address = [
      customer?.address,
      customer?.city,
    ].whereType<String>().join(', ');
    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
      children: [
        Panel(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Wrap(
                spacing: 8,
                runSpacing: 6,
                children: [
                  const WebsiteChip(),
                  StatusChip(
                    orderStatusLabel(context, order),
                    tone: StatusChip.toneOf(orderTone(order)),
                  ),
                  if (websiteStatusLabel(order) case final label?)
                    StatusChip(isolate(label)),
                  if (site?.viaApp ?? false)
                    StatusChip(l10n.websiteOrderInApp, tone: Tone.accent),
                ],
              ),
              const SizedBox(height: 10),
              Text(
                l10n.placedAt(context.dateTime(order.createdAt)),
                style: theme.textTheme.bodySmall,
              ),
              if (order.paidAt != null)
                Text(
                  l10n.paidAt(context.dateTime(order.paidAt!)),
                  style: theme.textTheme.bodySmall,
                ),
              const SizedBox(height: 8),
              Text(
                order.nextStatuses.isEmpty
                    ? l10n.websiteOrderHelp
                    : l10n.websiteOrderHelpStatus,
                style: theme.textTheme.bodySmall?.copyWith(color: c.ink2),
              ),
            ],
          ),
        ),
        if (customer != null) ...[
          SectionTitle(l10n.customer),
          Panel(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                PersonCard(
                  name: customer.name,
                  phone: customer.phone,
                  email: customer.email,
                  address: address,
                ),
                if (address.isNotEmpty) ...[
                  const SizedBox(height: 12),
                  IconLine(AppIcons.location, address),
                ],
              ],
            ),
          ),
        ],
        if (order.lines.isNotEmpty) ...[
          SectionTitle(l10n.items),
          Panel(child: OrderLines(order: order)),
        ],
        SectionTitle(l10n.paymentLabel),
        Panel(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (site?.paymentMethod != null) ...[
                IconText(
                  AppIcons.sales,
                  l10n.websitePaymentMethod(isolate(site!.paymentMethod!)),
                ),
                const SizedBox(height: 8),
              ],
              OrderPayment(order: order),
            ],
          ),
        ),
      ],
    );
  }
}

/// 272 "Website": an order of the app's website, on its card and page.
class WebsiteChip extends StatelessWidget {
  const WebsiteChip({super.key});

  @override
  Widget build(BuildContext context) => StatusChip(
    context.l10n.websiteOrderBadge,
    key: const ValueKey('website-chip'),
    tone: Tone.info,
  );
}

/// 272 WooCommerce's own status when Yallapp's tabs don't name it (On hold,
/// a shipping plugin's Shipped…), as the site words it; null otherwise.
String? websiteStatusLabel(Order order) {
  final site = order.website;
  if (site == null || order.statusLabel == null) return null;
  const named = {'processing', 'completed', 'cancelled', 'refunded'};
  return named.contains(site.status) ? null : order.statusLabel;
}
