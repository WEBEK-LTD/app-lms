import 'package:flutter/material.dart';
import 'package:flutter/services.dart' show SystemUiOverlayStyle;
import 'package:material_symbols_icons/symbols.dart';

import '../../../../../core/theme/app_theme.dart' show overlayStyleOn;
import '../dye_bath.dart';
import '../look_face.dart';
import '../look_piece.dart';
import '../look_scene.dart';
import '../look_tones.dart';

/// 311 The scenes of the look Sabgha (صبغة): the shop is a dye bath.
final Map<String, LookSceneBuilder> sabghaScenes = {
  'hero': (a) => _Bath(a, hero: true),
  'shop': (a) => _Bath(a, line: 0.64, height: 218 + 84),
  'cart': (a) => _Bath(a, line: 0.68, height: 206 + 84, beads: false),
  'product': (a) => _Bath(a, height: 410 + 60, piece: true, line: 0.76),
  'products': _Strips.new,
  'categories': _Wells.new,
};

/// The dye bath as a page's top: the home's with the sizes and the button
/// on its near edge, the shop's and the bag's low with their own word, the
/// product page's a tank with the piece in it.
class _Bath extends StatelessWidget {
  const _Bath(
    this.a, {
    this.hero = false,
    this.piece = false,
    this.line = 0.585,
    this.height,
    this.beads = true,
  });

  final LookSceneArgs a;
  final bool hero;
  final bool piece;
  final double line;
  final double? height;
  final bool beads;

  @override
  Widget build(BuildContext context) {
    final p = a.piece;
    if (p == null || p.dyes.isEmpty) return const SizedBox.shrink();
    final dye = a.dye.clamp(0, p.dyes.length - 1);
    final tones = LookTones.of(p.dyes[dye].color);
    final screen = MediaQuery.sizeOf(context).height;
    final own = height == null ? null : height! + a.topInset;
    // The home's torn edge hangs under its first screen.
    final tall = hero
        ? (a.height ?? (screen - 92).clamp(560.0, 1100.0)) + 84
        : a.height ?? own!;
    final bath = DyeBath(
      dyes: p.dyes,
      selected: dye,
      onSelect: (i) => a.onDye?.call(i),
      height: tall,
      page: a.page,
      face: a.face,
      word: hero || piece ? null : (a.title ?? '').trim(),
      line: line,
      eye: piece ? .5 : .33,
      tail: piece ? 60 : 84,
      top: a.topInset + (hero ? 46 : 4),
      garment: hero || piece,
      letters: !piece,
      beads: beads,
      child: hero ? _Edge(a, tones) : null,
    );
    // The phone's clock lies on the wall, whatever the page's own colour is.
    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: overlayStyleOn(tones.wall),
      child: bath,
    );
  }
}

/// What floats on the home's bath: its headline, the sizes, the button.
class _Edge extends StatelessWidget {
  const _Edge(this.a, this.tones);

  final LookSceneArgs a;
  final LookTones tones;

  @override
  Widget build(BuildContext context) {
    final p = a.piece!;
    final word = tones.word;
    return Padding(
      padding: EdgeInsets.fromLTRB(16, a.topInset + 4, 16, 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if ((a.title ?? '').trim().isNotEmpty)
            Text(
              a.title!.trim(),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontFamily: a.face.family,
                fontFamilyFallback: a.face.fallback,
                fontSize: 21,
                height: 1.35,
                fontWeight: FontWeight.w700,
                color: word,
              ),
            ),
          _Link(label: p.name, color: word, face: a.textFace, onTap: a.onOpen),
          const Spacer(),
          if (p.sizes.isNotEmpty)
            LookSizes(
              sizes: p.sizes,
              chosen: a.size,
              onChoose: a.onSize,
              color: word,
              onColor: tones.off,
              face: a.textFace,
            ),
          if (a.onBuy != null) ...[
            const SizedBox(height: 12),
            Material(
              color: word,
              shape: const StadiumBorder(),
              clipBehavior: Clip.antiAlias,
              child: InkWell(
                key: const ValueKey('look-buy'),
                onTap: a.onBuy,
                child: SizedBox(
                  height: 54,
                  width: double.infinity,
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Flexible(
                        child: Text(
                          (a.button ?? '').trim().isEmpty
                              ? a.buyLabel
                              : a.button!.trim(),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            fontFamily: a.textFace.family,
                            fontFamilyFallback: a.textFace.fallback,
                            fontSize: 16.5,
                            fontWeight: FontWeight.w600,
                            color: tones.off,
                          ),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Text(
                        p.price,
                        style: TextStyle(
                          fontFamily: a.textFace.family,
                          fontFamilyFallback: a.textFace.fallback,
                          fontSize: 16.5,
                          fontWeight: FontWeight.w700,
                          color: tones.off,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

class _Link extends StatelessWidget {
  const _Link({
    required this.label,
    required this.color,
    required this.face,
    this.onTap,
  });

  final String label;
  final Color color;
  final LookFace face;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    child: GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: onTap,
      child: ConstrainedBox(
        constraints: const BoxConstraints(minHeight: 32),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Flexible(
              child: Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontFamily: face.family,
                  fontFamilyFallback: face.fallback,
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                  color: color,
                ),
              ),
            ),
            const SizedBox(width: 6),
            Icon(Symbols.arrow_forward_rounded, size: 17, color: color),
          ],
        ),
      ),
    ),
  );
}

/// The sizes in one line, the chosen one on a pill of its own colour.
class LookSizes extends StatelessWidget {
  const LookSizes({
    super.key,
    required this.sizes,
    required this.chosen,
    required this.onChoose,
    required this.color,
    required this.onColor,
    required this.face,
  });

  final List<LookSize> sizes;
  final String? chosen;
  final ValueChanged<String>? onChoose;
  final Color color;
  final Color onColor;
  final LookFace face;

  @override
  Widget build(BuildContext context) => Row(
    children: [
      for (final s in sizes)
        Expanded(
          child: Semantics(
            button: true,
            selected: s.key == chosen,
            enabled: s.inStock,
            child: GestureDetector(
              key: ValueKey('look-size-${s.key}'),
              behavior: HitTestBehavior.opaque,
              onTap: s.inStock ? () => onChoose?.call(s.key) : null,
              child: SizedBox(
                height: 44,
                child: Center(
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 220),
                    height: 38,
                    constraints: const BoxConstraints(minWidth: 44),
                    padding: const EdgeInsets.symmetric(horizontal: 8),
                    alignment: Alignment.center,
                    decoration: ShapeDecoration(
                      shape: const StadiumBorder(),
                      color: s.key == chosen
                          ? color
                          : color.withValues(alpha: 0),
                    ),
                    child: FittedBox(
                      child: Text(
                        s.name,
                        maxLines: 1,
                        style: TextStyle(
                          fontFamily: face.family,
                          fontFamilyFallback: face.fallback,
                          fontSize: 16.5,
                          fontWeight: FontWeight.w600,
                          color: (s.key == chosen ? onColor : color).withValues(
                            alpha: s.inStock ? 1 : .55,
                          ),
                          decoration: s.inStock
                              ? null
                              : TextDecoration.lineThrough,
                          decorationColor: color,
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
    ],
  );
}

/// The new pieces as tall strips of dye, side by side: the shop's photos,
/// each standing in its own dye.
class _Strips extends StatelessWidget {
  const _Strips(this.a);

  final LookSceneArgs a;

  @override
  Widget build(BuildContext context) {
    if (a.items.isEmpty) return const SizedBox.shrink();
    final dyes = a.piece?.dyes ?? const <LookDye>[];
    final width = MediaQuery.sizeOf(context).width;
    return SizedBox(
      height: a.height ?? 520,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        padding: EdgeInsets.zero,
        itemCount: a.items.length,
        separatorBuilder: (_, _) => const SizedBox(width: 1),
        itemBuilder: (context, i) {
          final item = a.items[i];
          final dye = dyes.isEmpty
              ? LookTones.ink
              : dyes[(i * 3 + 1) % dyes.length].color;
          return LookPhotoColor(
            url: item.imageUrl,
            builder: (context, own) =>
                _strip(item, LookTones.of(own ?? dye), width),
          );
        },
      ),
    );
  }

  /// One piece in its own dye.
  Widget _strip(LookItem item, LookTones t, double width) => Semantics(
    button: true,
    child: GestureDetector(
      key: ValueKey('look-item-${item.id}'),
      onTap: () => a.onItem?.call(item.id),
      child: Container(
        width: width * .8,
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [t.wall, t.shallow, t.deep],
            stops: const [0, .7, 1],
          ),
        ),
        child: Stack(
          children: [
            PositionedDirectional(
              start: 0,
              end: 0,
              top: 104,
              bottom: 26,
              child: item.imageUrl == null
                  ? const SizedBox.shrink()
                  : LookPhoto(item.imageUrl!),
            ),
            PositionedDirectional(
              start: 18,
              end: 18,
              top: 24,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    item.name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontFamily: a.face.family,
                      fontFamilyFallback: a.face.fallback,
                      fontSize: 30,
                      height: 1.35,
                      fontWeight: FontWeight.w700,
                      color: t.word,
                    ),
                  ),
                  Row(
                    children: [
                      Text(
                        item.price ?? '',
                        style: TextStyle(
                          fontFamily: a.textFace.family,
                          fontFamilyFallback: a.textFace.fallback,
                          fontSize: 17,
                          fontWeight: FontWeight.w700,
                          color: t.word,
                        ),
                      ),
                      if (item.wasPrice != null) ...[
                        const SizedBox(width: 10),
                        Text(
                          item.wasPrice!,
                          style: TextStyle(
                            fontFamily: a.textFace.family,
                            fontFamilyFallback: a.textFace.fallback,
                            fontSize: 14,
                            color: t.word.withValues(alpha: .75),
                            decoration: TextDecoration.lineThrough,
                            decorationColor: t.word,
                          ),
                        ),
                      ],
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    ),
  );
}

/// The categories as round wells seen from above, each full of a dye with
/// its piece lying in it.
class _Wells extends StatelessWidget {
  const _Wells(this.a);

  final LookSceneArgs a;

  @override
  Widget build(BuildContext context) {
    if (a.items.isEmpty) return const SizedBox.shrink();
    final dyes = a.piece?.dyes ?? const <LookDye>[];
    final width = MediaQuery.sizeOf(context).width;
    final size = (width - 16 * 2 - 14) / 2;
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: Wrap(
        spacing: 14,
        runSpacing: 22,
        children: [
          for (final (i, item) in a.items.indexed)
            _well(
              context,
              item,
              dyes.isEmpty
                  ? LookTones.ink
                  : dyes[(i * 3 + 2) % dyes.length].color,
              size,
            ),
        ],
      ),
    );
  }

  Widget _well(BuildContext context, LookItem item, Color dye, double size) {
    final t = LookTones.of(dye);
    final ink = a.dark ? LookTones.bone : LookTones.ink;
    return Semantics(
      button: true,
      child: GestureDetector(
        key: ValueKey('look-item-${item.id}'),
        onTap: () => a.onItem?.call(item.id),
        child: SizedBox(
          width: size,
          child: Column(
            children: [
              Container(
                width: size,
                height: size,
                clipBehavior: Clip.antiAlias,
                foregroundDecoration: BoxDecoration(
                  shape: BoxShape.circle,
                  border: Border.all(
                    color: t.lit.withValues(alpha: .9),
                    width: 1.5,
                  ),
                ),
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  gradient: RadialGradient(
                    center: const Alignment(-.3, -.4),
                    radius: .95,
                    colors: [t.lit, t.wall, t.deep],
                    stops: const [0, .55, 1],
                  ),
                ),
                padding: EdgeInsets.all(size * .13),
                child: item.imageUrl == null ? null : LookPhoto(item.imageUrl!),
              ),
              const SizedBox(height: 10),
              Text(
                item.name,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontFamily: a.face.family,
                  fontFamilyFallback: a.face.fallback,
                  fontSize: 21,
                  fontWeight: FontWeight.w700,
                  height: 1.35,
                  color: ink,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
