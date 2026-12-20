import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/routing/paths.dart';
import '../../../core/theme/palette.dart';
import '../../store/data/store_providers.dart';
import '../../store/widgets/boutique_widgets.dart';

/// 289 The `boutiques` element on a store's home page: its boutiques as
/// cards in a rail or a grid, or their logos in a row, each opening the
/// boutique, and "See all" opening their list. Nothing while the store has
/// none (an app without boutiques, an older server); an app before it
/// skips the element.
class StudioBoutiquesView extends ConsumerWidget {
  const StudioBoutiquesView({
    super.key,
    required this.options,
    this.title,
    this.color,
  });

  final StudioBoutiques options;

  /// The element's own title (its text); null: [StudioBoutiques.title],
  /// else the app's "Boutiques".
  final String? title;
  final Color? color;

  /// Whether it shows: a store with boutiques.
  static bool shows(WidgetRef ref) =>
      ref.watch(appConfigProvider).store != null &&
      ref.watch(hasStoreVendorsProvider);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final all = ref.watch(storeVendorsProvider).value ?? const [];
    if (all.isEmpty) return const SizedBox.shrink();
    final vendors = all.take(options.count).toList();
    final p = context.palette;
    final ink = color ?? p.text;
    final given = (title ?? options.title ?? '').trim();
    final heading = given.isEmpty ? context.l10n.boutiquesTitle : given;
    return Column(
      key: const ValueKey('studio-boutiques'),
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Row(
          children: [
            Expanded(
              child: Semantics(
                header: true,
                child: Text(
                  heading,
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w800,
                    color: ink,
                  ),
                ),
              ),
            ),
            TextButton(
              key: const ValueKey('studio-boutiques-all'),
              onPressed: () => context.push(Paths.boutiques),
              child: Text(context.l10n.seeAll),
            ),
          ],
        ),
        const SizedBox(height: 4),
        switch (options.style) {
          StudioBoutiquesStyle.rail => _Rail(vendors: vendors, color: color),
          StudioBoutiquesStyle.grid => _Grid(vendors: vendors, color: color),
          StudioBoutiquesStyle.logos => _Logos(vendors: vendors, color: color),
        },
      ],
    );
  }
}

class _Rail extends StatelessWidget {
  const _Rail({required this.vendors, this.color});

  final List<StoreVendor> vendors;
  final Color? color;

  @override
  Widget build(BuildContext context) => SingleChildScrollView(
    key: const ValueKey('studio-boutiques-rail'),
    scrollDirection: Axis.horizontal,
    // As tall as its fullest card, at the phone's text size (at most 20).
    child: IntrinsicHeight(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          for (final (i, v) in vendors.indexed) ...[
            if (i > 0) const SizedBox(width: 12),
            BoutiqueCard(vendor: v, width: 240, coverHeight: 110, color: color),
          ],
        ],
      ),
    ),
  );
}

class _Grid extends StatelessWidget {
  const _Grid({required this.vendors, this.color});

  final List<StoreVendor> vendors;
  final Color? color;

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, box) {
      const gap = 12.0;
      final columns = (box.maxWidth / 200).floor().clamp(2, 4);
      return Column(
        key: const ValueKey('studio-boutiques-grid'),
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          for (var i = 0; i < vendors.length; i += columns) ...[
            if (i > 0) const SizedBox(height: gap),
            IntrinsicHeight(
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  for (var c = 0; c < columns; c++) ...[
                    if (c > 0) const SizedBox(width: gap),
                    Expanded(
                      child: i + c < vendors.length
                          ? BoutiqueCard(
                              vendor: vendors[i + c],
                              coverHeight: 90,
                              color: color,
                            )
                          : const SizedBox.shrink(),
                    ),
                  ],
                ],
              ),
            ),
          ],
        ],
      );
    },
  );
}

class _Logos extends StatelessWidget {
  const _Logos({required this.vendors, this.color});

  final List<StoreVendor> vendors;
  final Color? color;

  @override
  Widget build(BuildContext context) => SingleChildScrollView(
    key: const ValueKey('studio-boutiques-logos'),
    scrollDirection: Axis.horizontal,
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        for (final (i, v) in vendors.indexed) ...[
          if (i > 0) const SizedBox(width: 8),
          BoutiqueLogoTile(vendor: v, color: color),
        ],
      ],
    ),
  );
}
