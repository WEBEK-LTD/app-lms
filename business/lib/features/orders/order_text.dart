import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/models.dart';
import '../../core/theme/icons.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import 'line_product.dart';
import 'order_screen.dart' show signerOf;

/// 306 A gift card's words as they are written on it: the message, then who
/// signs it (no one for a gift sent anonymously). Null without a message.
String? cardText(Order order) {
  final d = order.delivery;
  final message = d?.giftMessage;
  if (d == null || message == null) return null;
  final signer = d.anonymous ? null : signerOf(d.signedBy, order.buyerName);
  return [message.trim(), ?signer].join('\n');
}

/// 207 An order as text, to send to a courier, a colleague or a printer
/// app: its number, each item with what was chosen, its code and its link
/// (306), the card's words, the total, who ordered and where it goes.
String orderText(BuildContext context, Order order) {
  final l10n = context.l10n;
  final comma = context.lang == 'ar' ? '، ' : ', ';
  final to = order.deliverTo;
  final c = order.customer;
  final name = to?.name ?? order.buyerName;
  final phone = to?.phone ?? c?.phone;
  final address = [
    to?.address ?? c?.address,
    to?.city ?? c?.city,
  ].whereType<String>().where((t) => t.trim().isNotEmpty).join(comma);
  return [
    l10n.orderTextTitle(order.label),
    for (final line in order.lines) ...[
      [
        '${line.quantity} × ${line.name}',
        if (lineChoices(line, named: false) case final chosen
            when chosen.isNotEmpty)
          '(${chosen.join(comma)})',
      ].join(' '),
      if (line.product case final product?) ...[
        for (final d in product.details)
          if (d.value == product.sku) '  ${d.label}: ${d.value}',
        if (product.url case final url?) '  $url',
      ],
    ],
    if (cardText(order) case final card?) l10n.orderTextCard(card),
    l10n.orderTextTotal(order.total.formatted),
    if (name != null && name.trim().isNotEmpty) l10n.orderTextName(name),
    if (phone != null && phone.trim().isNotEmpty) l10n.orderTextPhone(phone),
    if (address.isNotEmpty) l10n.orderTextAddress(address),
    if (to?.notes case final notes? when notes.trim().isNotEmpty)
      l10n.orderTextNotes(notes),
  ].join('\n');
}

/// 207 The order page's Share: copy the details, or send them on WhatsApp
/// to whoever the owner picks there.
class OrderShareButton extends ConsumerWidget {
  const OrderShareButton({super.key, required this.order});

  final Order order;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    return PopupMenuButton<String>(
      key: const ValueKey('order-share'),
      tooltip: l10n.shareOrder,
      icon: const Icon(AppIcons.share),
      onSelected: (choice) async {
        final text = orderText(context, order);
        if (choice == 'copy') {
          await Clipboard.setData(ClipboardData(text: text));
          if (context.mounted) showMessage(context, l10n.orderCopied);
        } else {
          await openLink(
            context,
            ref,
            'https://wa.me/?text=${Uri.encodeComponent(text)}',
          );
        }
      },
      itemBuilder: (_) => [
        PopupMenuItem(
          value: 'copy',
          child: ListTile(
            leading: const Icon(AppIcons.copy),
            title: Text(l10n.copyOrder),
          ),
        ),
        PopupMenuItem(
          value: 'whatsapp',
          child: ListTile(
            leading: const Icon(AppIcons.whatsapp),
            title: Text(l10n.sendOrderWhatsapp),
          ),
        ),
      ],
    );
  }
}
