import 'package:flutter/material.dart';

import '../../core/api/studio_models.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/l10n.dart';
import 'line_product.dart';

/// 306 An item of a restaurant's or a marketplace's order, with its picture
/// and what the menu or the shop says of it, as a shop's order draws its
/// products (order_screen.dart). An order from an
/// older server, and one deleted since, keep the line of text.
class FoodLineRow extends StatelessWidget {
  const FoodLineRow({super.key, required this.line});

  final FoodLine line;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    const style = TextStyle(fontSize: 14);
    final l = line;
    final dish = l.product;
    final picture = l.imageUrl;
    final drawn = picture != null || dish != null;
    return Padding(
      padding: EdgeInsets.only(top: drawn ? 4 : 0, bottom: drawn ? 14 : 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (drawn) ...[
                GestureDetector(
                  key: const ValueKey('dish-picture'),
                  onTap: picture == null
                      ? null
                      : () => showProductPictures(context, [picture], 0),
                  child: ProductPicture(url: picture),
                ),
                const SizedBox(width: 12),
              ],
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text.rich(
                      TextSpan(
                        style: style,
                        children: [
                          TextSpan(
                            text: '${context.number(l.quantity)} ×',
                            style: const TextStyle(fontWeight: FontWeight.w700),
                          ),
                          TextSpan(text: ' ${l.name}'),
                        ],
                      ),
                    ),
                    if (l.options.isNotEmpty)
                      Padding(
                        padding: const EdgeInsets.only(top: 4),
                        child: Text(
                          l.options.join(' · '),
                          style: TextStyle(fontSize: 13, color: c.ink2),
                        ),
                      ),
                  ],
                ),
              ),
              const SizedBox(width: 10),
              Text(l.total.formatted, style: style),
            ],
          ),
          if (dish != null) LineProductDetails(product: dish),
        ],
      ),
    );
  }
}
