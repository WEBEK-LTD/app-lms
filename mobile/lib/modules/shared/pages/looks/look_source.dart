import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../../core/api/models/models.dart';
import '../../../../core/api/yallapp_api.dart';
import '../../../../core/l10n/l10n.dart';
import '../../../../core/providers.dart';
import '../../../../core/purchase/purchase_rules.dart';
import '../../../../core/routing/app_router.dart' show openLocation;
import '../../../../core/routing/paths.dart';
import '../../../../core/theme/app_theme.dart' show fontFallback;
import '../../../../core/theme/palette.dart';
import '../../../store/data/store_providers.dart';
import '../studio_page.dart' show StudioScope;
import '../studio_product.dart';
import 'look_face.dart';
import 'look_piece.dart';
import 'look_scene.dart';
import 'look_tones.dart';

/// 311 The dye the customer picked last, by its name in the shop: every
/// scene of the app stands in it (the home, the shop, the bag).
class LookDyeController extends Notifier<String?> {
  @override
  String? build() => null;

  void pick(String key) => state = key;
}

final lookDyeProvider = NotifierProvider<LookDyeController, String?>(
  LookDyeController.new,
);

/// The piece on the stage when the owner named none: of the shop's newest,
/// the first with colours of its own, else the first there is.
final lookPieceProvider = FutureProvider.autoDispose<ProductDetail?>((
  ref,
) async {
  final api = ref.watch(yallappApiProvider);
  final newest = await api.listProducts(const ProductQuery(perPage: 12));
  final first = newest.items.firstOrNull;
  if (first == null) return null;
  // Few asks: a shop whose first pieces have no colours shows one of them.
  for (final p
      in newest.items.where((p) => p.type == ProductType.variable).take(4)) {
    final detail = await ref.watch(productProvider(p.id).future);
    if (lookDyesOf(detail)) return detail;
  }
  return ref.watch(productProvider(first.id).future);
});

ProductAttribute? _dyeChoice(ProductDetail p) =>
    p.choices.where((a) => a.options.any((o) => o.swatch != null)).firstOrNull;

/// Whether the product comes in colours the shop gave a swatch.
bool lookDyesOf(ProductDetail p) => _dyeChoice(p) != null;

/// The product as the scenes draw it.
LookPiece lookPieceOf(ProductPageController c, Color brand) {
  final product = c.product;
  final dyes = _dyeChoice(product);
  final sizes = product.choices.where((a) => a != dyes).firstOrNull;
  Color of(String? hex) => hex == null
      ? brand
      : Color(int.parse('FF${hex.substring(1)}', radix: 16));
  String? photo(String slug, String value) => product.variations
      .where((v) => v.attributes[slug] == value && v.imageUrl != null)
      .firstOrNull
      ?.imageUrl;
  final own = product.summary.imageUrl ?? product.images.firstOrNull?.url;
  return LookPiece(
    id: product.id,
    name: product.name,
    price: product.choices.isEmpty || c.choicesComplete
        ? c.price.shown
        : c.lowestPrice,
    wasPrice: c.price.onSale ? c.price.shownRegular : null,
    dyes: dyes == null
        ? [
            LookDye(
              key: '',
              name: product.name,
              color: brand,
              imageUrl: own,
              inStock: product.summary.stockStatus != StockStatus.outOfStock,
            ),
          ]
        : [
            for (final o in dyes.options)
              LookDye(
                key: o.value,
                name: o.label,
                color: of(o.swatch),
                imageUrl: photo(dyes.slug, o.value) ?? own,
                inStock: !c.soldOut(dyes.slug, o.value),
              ),
          ],
    sizes: [
      if (sizes != null)
        for (final o in sizes.options)
          LookSize(
            key: o.value,
            name: o.label,
            inStock: !c.soldOut(sizes.slug, o.value),
            kg: o.weightKg,
          ),
    ],
  );
}

/// 311 A scene of a look on a Studio page (`look_scene`): drawn from the
/// product the page is open on, the one the owner named, or the shop's own;
/// nothing for a scene this app doesn't know or a shop with nothing in it.
class StudioLookScene extends ConsumerStatefulWidget {
  const StudioLookScene({
    super.key,
    required this.node,
    required this.scope,
    required this.style,
    this.topInset = 0,
  });

  final StudioNode node;
  final StudioScope scope;

  /// The element's own text style: its family is the look's display face.
  final TextStyle style;
  final double topInset;

  static const _listed = {'products', 'categories'};

  @override
  ConsumerState<StudioLookScene> createState() => _StudioLookSceneState();
}

class _StudioLookSceneState extends ConsumerState<StudioLookScene> {
  ProductPageController? _own;

  @override
  void dispose() {
    _own?.dispose();
    super.dispose();
  }

  void _changed() {
    if (mounted) setState(() {});
  }

  /// The page's own product, else a controller of this scene's.
  ProductPageController? _controller() {
    final page = ProductPageScope.of(context);
    if (page != null) return page;
    final named = widget.node.look?.productId;
    final product = named == null
        ? ref.watch(lookPieceProvider).value
        : ref.watch(productProvider(named)).value;
    if (product == null) return _own;
    if (_own?.product != product) {
      _own?.dispose();
      _own = ProductPageController(product)..addListener(_changed);
    }
    return _own;
  }

  @override
  Widget build(BuildContext context) {
    final look = widget.node.look;
    final build = look == null ? null : lookScenes[look.id];
    if (look == null || build == null) return const SizedBox.shrink();
    final c = _controller();
    if (c == null) {
      // Its place while the shop answers, so the page doesn't jump.
      final waits = !StudioLookScene._listed.contains(look.scene);
      return SizedBox(height: waits ? (look.scene == 'hero' ? 560 : 260) : 0);
    }
    final palette = context.palette;
    final piece = lookPieceOf(c, palette.primary);
    final dyes = _dyeChoice(c.product);
    final sizes = c.product.choices.where((a) => a != dyes).firstOrNull;
    // The colour chosen here, the one picked anywhere before, or the first.
    final kept = ref.watch(lookDyeProvider);
    final wanted = (dyes == null ? null : c.chosen[dyes.slug]) ?? kept;
    var dye = piece.dyes.indexWhere((d) => d.key == wanted);
    if (dye < 0) dye = piece.dyes.indexWhere((d) => d.inStock);
    if (dye < 0) dye = 0;
    // On its own page the colour on the stage is chosen: only the size is
    // left to choose.
    if (dyes != null &&
        look.scene == 'product' &&
        (c.chosen[dyes.slug] ?? '').isEmpty) {
      final shown = piece.dyes[dye].key;
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted && (c.chosen[dyes.slug] ?? '').isEmpty) {
          c.choose(dyes.slug, shown);
        }
      });
    }
    final cta = resolveProductCta(
      product: c.product.summary,
      platform: ref.watch(appEnvironmentProvider).platform,
      choicesComplete: c.choicesComplete,
      variation: c.variation,
    );
    final buyable = cta != ProductCta.notInApp && cta != ProductCta.outOfStock;
    final dark = widget.scope.dark;
    final page =
        parseHexColor(
          dark
              ? (widget.node.darkBackground ?? widget.node.background)
              : widget.node.background,
        ) ??
        (dark ? palette.background : LookTones.bone);
    final body = Theme.of(context).textTheme.bodyMedium;
    final family = body?.fontFamily ?? fontFallback.first;
    // 318.5 With the fonts that draw what the family doesn't: the words here
    // are painted, and nothing of the theme reaches them.
    final fallback = body?.fontFamilyFallback ?? fontFallback;
    return build(
      LookSceneArgs(
        scene: look.scene,
        page: page,
        dark: dark,
        face: LookFace(widget.style.fontFamily ?? family, fallback),
        textFace: LookFace(family, fallback),
        title: widget.node.text,
        button: widget.node.title,
        // The home's first screen ends where the tabs' bar begins.
        height:
            widget.node.height?.fixed ??
            (look.scene == 'hero'
                ? (MediaQuery.sizeOf(context).height -
                          // Under a header of its own, less by it.
                          (widget.topInset > 0
                              ? 0
                              : MediaQuery.viewPaddingOf(context).top + 62) -
                          math.max(MediaQuery.paddingOf(context).bottom, 92))
                      .clamp(540.0, 1100.0)
                : null),
        topInset: widget.topInset,
        imageUrls: [for (final i in widget.node.images) i.imageUrl],
        piece: piece,
        dye: dye,
        onDye: (i) {
          final key = piece.dyes[i].key;
          ref.read(lookDyeProvider.notifier).pick(key);
          if (dyes != null && c.chosen[dyes.slug] != key) {
            c.choose(dyes.slug, key);
          }
        },
        size: sizes == null ? null : c.chosen[sizes.slug],
        onSize: sizes == null ? null : (v) => c.choose(sizes.slug, v),
        onBuy: buyable ? () => _buy(c, dyes, piece.dyes[dye].key) : null,
        buyLabel: context.l10n.addToCart,
        onOpen: () => context.push(Paths.product(c.product.id)),
        items: switch (look.scene) {
          'products' => _products(),
          'categories' => _categories(),
          _ => const [],
        },
        onItem: (id) => look.scene == 'categories'
            ? openLocation(context, Paths.shopFiltered(category: id))
            : context.push(Paths.product(id)),
      ),
    );
  }

  /// Adds the piece as it stands on the stage; a choice still open (its
  /// size) is asked for first.
  Future<void> _buy(
    ProductPageController c,
    ProductAttribute? dyes,
    String shown,
  ) async {
    // The colour everybody sees is the colour that goes in the bag.
    if (dyes != null && (c.chosen[dyes.slug] ?? '').isEmpty) {
      c.choose(dyes.slug, shown);
    }
    if (!c.choicesComplete) {
      ScaffoldMessenger.maybeOf(context)
        ?..hideCurrentSnackBar()
        ..showSnackBar(
          SnackBar(
            content: Text(
              context.l10n.chooseOptions(c.missing.join(context.l10n.listAnd)),
            ),
          ),
        );
      return;
    }
    final cta = resolveProductCta(
      product: c.product.summary,
      platform: ref.read(appEnvironmentProvider).platform,
      choicesComplete: true,
      variation: c.variation,
    );
    if (cta != ProductCta.addToCart) {
      ScaffoldMessenger.maybeOf(context)
        ?..hideCurrentSnackBar()
        ..showSnackBar(SnackBar(content: Text(context.l10n.outOfStock)));
      return;
    }
    await addProductPageToCart(context, ref, c);
  }

  List<LookItem> _products() {
    final category = widget.node.look?.category;
    final state = ref.watch(
      productsProvider(ProductQuery(perPage: 12, category: category)),
    );
    return [
      for (final p in state.items.take(widget.node.look?.count ?? 8))
        LookItem(
          id: p.id,
          name: p.name,
          price: p.price.shown,
          wasPrice: p.price.onSale ? p.price.shownRegular : null,
          imageUrl: p.imageUrl,
        ),
    ];
  }

  List<LookItem> _categories() => [
    for (final c
        in (ref.watch(productCategoriesProvider).value ?? const [])
            .where((c) => c.parentId == null && c.count > 0)
            .take(widget.node.look?.count ?? 8))
      LookItem(id: c.id, name: c.name, imageUrl: c.imageUrl),
  ];
}
