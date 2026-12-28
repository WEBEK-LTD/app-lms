import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/models.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/contact.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';

/// 306 What the customer chose of a line, each on a line of its own: its
/// variation's values under their names when the product still has them
/// ("Size: Deluxe", in the details drawn under the line; [named] false where
/// they aren't), else as they were ordered, then its options.
List<String> lineChoices(OrderLine line, {bool named = true}) {
  final variant = line.variant?.trim() ?? '';
  final details = named
      ? line.product?.details ?? const <({String label, String value})>[]
      : const <({String label, String value})>[];
  final said = {for (final d in details) d.value};
  final parts = variant.split(', ').where((p) => p.isNotEmpty);
  return [
    if (variant.isNotEmpty &&
        !line.name.contains(variant) &&
        !parts.every(said.contains))
      variant,
    ...line.options,
  ];
}

/// 306 A product's picture on an order; a plain square without one.
class ProductPicture extends StatelessWidget {
  const ProductPicture({super.key, required this.url, this.size = 72});

  final String? url;
  final double size;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    Widget empty() => Container(
      width: size,
      height: size,
      color: c.muted,
      child: Icon(AppIcons.image, size: size / 3, color: c.ink2),
    );
    return ClipRRect(
      borderRadius: BorderRadius.circular(12),
      child: url == null
          ? empty()
          : Image.network(
              url!,
              width: size,
              height: size,
              fit: BoxFit.cover,
              cacheWidth: (size * MediaQuery.devicePixelRatioOf(context))
                  .round(),
              excludeFromSemantics: true,
              errorBuilder: (_, _, _) => empty(),
            ),
    );
  }
}

/// 306 Everything the shop wrote about a line's product, under the line: its
/// facts each under its name, its description, its longer texts, its other
/// pictures, and its link to open or copy. Any of it can be selected.
class LineProductDetails extends ConsumerStatefulWidget {
  const LineProductDetails({super.key, required this.product});

  final LineProduct product;

  @override
  ConsumerState<LineProductDetails> createState() => _LineProductDetailsState();
}

class _LineProductDetailsState extends ConsumerState<LineProductDetails> {
  /// Rows and lines of the description shown before "Show everything".
  static const _rows = 6;
  static const _lines = 4;
  bool _all = false;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final c = context.yb;
    final theme = Theme.of(context);
    final p = widget.product;
    final description = p.description;
    final long =
        p.details.length > _rows ||
        p.info.isNotEmpty ||
        (description != null &&
            (description.length > 160 ||
                '\n'.allMatches(description).length >= _lines));
    final open = _all || !long;
    final small = theme.textTheme.bodySmall;
    return SelectionArea(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          for (final d in open ? p.details : p.details.take(_rows))
            Padding(
              padding: const EdgeInsets.only(top: 6),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    flex: 2,
                    child: Text(d.label, style: small?.copyWith(color: c.ink2)),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    flex: 3,
                    child: Text(
                      isolate(d.value),
                      style: small?.copyWith(fontWeight: FontWeight.w600),
                    ),
                  ),
                ],
              ),
            ),
          if (description != null)
            Padding(
              padding: const EdgeInsets.only(top: 10),
              child: Text(
                description,
                maxLines: open ? null : _lines,
                overflow: open ? null : TextOverflow.ellipsis,
                style: small?.copyWith(height: 1.5),
              ),
            ),
          if (open)
            for (final i in p.info) ...[
              const SizedBox(height: 12),
              Text(i.title, style: theme.textTheme.titleSmall),
              const SizedBox(height: 2),
              Text(i.text, style: small?.copyWith(height: 1.5)),
            ],
          if (p.images.length > 1)
            Padding(
              padding: const EdgeInsets.only(top: 12),
              child: SizedBox(
                height: 64,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  itemCount: p.images.length - 1,
                  separatorBuilder: (_, _) => const SizedBox(width: 8),
                  itemBuilder: (_, i) => GestureDetector(
                    onTap: () => showProductPictures(context, p.images, i + 1),
                    child: ProductPicture(url: p.images[i + 1], size: 64),
                  ),
                ),
              ),
            ),
          // A restaurant's dish has no link, and seldom more to unfold.
          if (p.url != null || long) ...[
            const SizedBox(height: 12),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                if (p.url != null) ...[
                  ActionPill(
                    icon: AppIcons.web,
                    label: l10n.openProduct,
                    onPressed: () => openLink(context, ref, p.url),
                  ),
                  ActionPill(
                    icon: AppIcons.copy,
                    label: l10n.copyLink,
                    onPressed: () => copyText(context, p.url!, l10n.linkCopied),
                  ),
                ],
                if (long)
                  ActionPill(
                    icon: _all ? AppIcons.collapse : AppIcons.expand,
                    label: _all ? l10n.showLess : l10n.showEverything,
                    onPressed: () => setState(() => _all = !_all),
                  ),
              ],
            ),
          ],
        ],
      ),
    );
  }
}

/// 306 The product's pictures, large, one after another.
Future<void> showProductPictures(
  BuildContext context,
  List<String> images,
  int first,
) => showDialog<void>(
  context: context,
  builder: (context) => Dialog.fullscreen(
    backgroundColor: Colors.black,
    child: Stack(
      children: [
        PageView(
          controller: PageController(initialPage: first),
          children: [
            for (final url in images)
              InteractiveViewer(
                child: Center(
                  child: Image.network(
                    url,
                    fit: BoxFit.contain,
                    errorBuilder: (_, _, _) => const Icon(
                      AppIcons.image,
                      size: 48,
                      color: Colors.white54,
                    ),
                  ),
                ),
              ),
          ],
        ),
        PositionedDirectional(
          top: 8,
          start: 8,
          child: SafeArea(
            child: IconButton(
              tooltip: MaterialLocalizations.of(context).closeButtonTooltip,
              color: Colors.white,
              onPressed: () => Navigator.of(context).pop(),
              icon: const Icon(AppIcons.close),
            ),
          ),
        ),
      ],
    ),
  ),
);
