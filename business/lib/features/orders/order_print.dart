import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/models.dart';
import '../../core/providers.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import 'order_text.dart' show cardText;

/// 306 The order page's Print: the order's own sheet (a page designed for
/// paper, made by the server: the logo, when, who, each product with its
/// picture, the money, the card's message), or the gift card alone when it
/// has a message. Opens the phone's print window.
class OrderPrintButton extends ConsumerStatefulWidget {
  const OrderPrintButton({super.key, required this.order});

  final Order order;

  @override
  ConsumerState<OrderPrintButton> createState() => _OrderPrintButtonState();
}

class _OrderPrintButtonState extends ConsumerState<OrderPrintButton> {
  bool _busy = false;

  Future<void> _print({bool card = false}) async {
    final order = widget.order;
    setState(() => _busy = true);
    try {
      final pdf = await ref
          .read(apiProvider)
          .orderPdf(
            ref.read(appIdProvider),
            order.id,
            website: order.website != null,
            card: card,
          );
      await ref
          .read(pdfPrinterProvider)
          .printPdf(
            pdf,
            name: '${card ? 'card' : 'order'}-${order.number}',
            card: card,
          );
    } on PlatformException {
      if (mounted) showMessage(context, context.l10n.printUnavailable);
    } on MissingPluginException {
      if (mounted) showMessage(context, context.l10n.printUnavailable);
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    if (_busy) {
      return const Padding(
        padding: EdgeInsets.all(14),
        child: SizedBox.square(
          dimension: 20,
          child: CircularProgressIndicator(strokeWidth: 2),
        ),
      );
    }
    if (cardText(widget.order) == null) {
      return IconButton(
        key: const ValueKey('order-print'),
        tooltip: l10n.printOrder,
        icon: const Icon(AppIcons.print),
        onPressed: _print,
      );
    }
    return PopupMenuButton<bool>(
      key: const ValueKey('order-print'),
      tooltip: l10n.printOrder,
      icon: const Icon(AppIcons.print),
      onSelected: (card) => _print(card: card),
      itemBuilder: (_) => [
        PopupMenuItem(
          value: false,
          child: ListTile(
            leading: const Icon(AppIcons.print),
            title: Text(l10n.printOrder),
          ),
        ),
        PopupMenuItem(
          value: true,
          child: ListTile(
            leading: const Icon(AppIcons.gift),
            title: Text(l10n.printCard),
          ),
        ),
      ],
    );
  }
}
