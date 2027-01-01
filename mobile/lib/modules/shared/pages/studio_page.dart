import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart' show RenderFlex, RenderProxyBox;
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/format/bidi.dart';
import '../../../core/format/dates.dart';
import '../../../core/format/leading.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/providers.dart';
import '../../../core/routing/paths.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/theme/fonts/remote_fonts.dart';
import '../../../core/theme/palette.dart';
import '../../../core/theme/symbol_names.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../../../core/widgets/star_text.dart';
import '../../../core/widgets/studio_screen_scope.dart';
import '../../lms/home/learning_cards.dart';
import '../../rides/data/rides_providers.dart' show ActiveRideFollower;
import '../../school/widgets/studio_school.dart';
import '../../market/widgets/market_sections.dart';
import '../account/order_journey.dart' show isJourneyHeading, orderJourneyShows;
import 'app_header.dart';
import 'content_blocks.dart' show pageClockProvider;
import 'page_actions.dart';
import 'page_blocks.dart';
// 129.11–129.20 Studio's premium elements and card styles.
import 'premium/studio_premium.dart';
import 'recently_viewed.dart';
import 'side_menu.dart';
import '../../../core/widgets/sale_widgets.dart';
import 'studio_coupon_looks.dart';
import 'studio_flash_sale.dart';
import 'studio_flower_cut.dart';
import 'studio_covers.dart';
import 'studio_live.dart';
import 'studio_live_status.dart';
// 130 The live cards' premium looks.
import 'studio_live_looks.dart';
// 129 Premium motion & media: the slider's looks, stories, a ticker, a video
// or parallax banner, a gallery, before and after, entrances on first show.
import 'looks/look_source.dart';
import 'studio_before_after.dart';
import 'studio_gallery.dart';
import 'studio_gift_sentence.dart';
import 'studio_marquee.dart';
import 'studio_media_covers.dart';
import 'studio_motion.dart';
import 'studio_scrim.dart';
import 'studio_tap_label.dart';
import 'studio_segments.dart';
import 'studio_stories.dart';
// 130.20 The premium headers (premium chrome).
import '../../../core/widgets/premium_chrome.dart';
import 'premium/studio_premium_header.dart';
import '../../../core/format/text_case.dart';
import '../account/sign_out.dart' show AccountPageEnd;
import '../../store/data/cart_controller.dart' show cartCountProvider;
import '../../store/widgets/quick_add.dart';
// 208 The category menu and the size chart.
import 'studio_category_menu.dart';
import 'studio_shop_helpers.dart';
import 'studio_showcase.dart';
import 'studio_size_chart.dart';
// 228 The product page's elements.
import 'studio_product.dart';
import 'studio_delivery_slots.dart';
// 211 The electronics shops' elements.
import 'studio_tech.dart';
import 'studio_listing_filters.dart';
import 'studio_boutiques.dart';
// 289.15
import '../../store/widgets/wheel_widgets.dart';
// 289.17
import '../../store/widgets/live_widgets.dart';

/// 103R A page designed in Yallapp Studio, drawn from its tree of elements:
/// rows, columns, layers, grids and sliders sized to fill, hug or a fixed
/// size, so the page fits every phone and tablet; light or dark; lists and
/// categories from the app's data; motion unless the phone reduces it.
/// Elements pinned to the top or bottom stay while the page scrolls. A page
/// opened on top of the tabs keeps a back button.
class StudioPageView extends ConsumerWidget {
  const StudioPageView({
    super.key,
    required this.page,
    required this.pageSlug,
    this.pushed = false,
    this.screen,
    this.accountEnd = false,
  });

  final StudioPage page;
  final String pageSlug;
  final bool pushed;

  /// 167 The page stands for the Account (its tab) without the app's
  /// account screen in it: without a Sign out element of its own, the app
  /// adds Sign out and Delete account at its end, in its colours.
  final bool accountEnd;

  /// 120 The app's own screen the page is drawn around (`StudioPage.screen`):
  /// the header stays over it and the elements scroll away with it.
  final Widget? screen;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final hosted = screen;
    if (hosted != null) return _aroundScreen(context, hosted);
    final p = context.palette;
    final dark = Theme.of(context).brightness == Brightness.dark;
    final top = MediaQuery.paddingOf(context).top;
    final bottomInset = MediaQuery.paddingOf(context).bottom;
    final background =
        parseHexColor(
          dark ? (page.darkBackground ?? page.background) : page.background,
        ) ??
        p.background;
    final header = page.header;
    final overlay = header?.type == StudioHeaderType.transparent;
    // Elements pinned at the top or bottom of the page's own column.
    final body = page.bodyFor(MediaQuery.sizeOf(context).shortestSide);
    // 128 A page without a header that starts with a cover (a photo hero, a
    // map) has it under the status bar, its elements below the bar.
    final first = header == null
        ? body.children.where((n) => n.pin == StudioPin.none).firstOrNull
        : null;
    final bleed =
        first != null &&
            (first.type == StudioNodeType.photoHero ||
                first.type == StudioNodeType.mapHeader ||
                // 228 The product page's photos as a full-bleed pager.
                _isPagerGallery(first) ||
                // 311 A look's scene at the page's top.
                _isLookTop(first)) &&
            first.margin == null
        ? first
        : null;
    // 128.10 Under a transparent header, a page starting with a cover (a
    // photo hero, a map, a photo with a scrim) has it under the status bar
    // and the app's name over it; any other page as before: its elements
    // below the bar, the buttons alone.
    final overCover = overlay && studioStartsWithCover(body);
    // 311 A look's scene under a transparent header keeps what is read
    // clear of the header too.
    final lookTop = overCover ? _lookTopOf(body) : null;
    final scope = StudioScope(
      pageSlug: pageSlug,
      dark: dark,
      bleedId: bleed?.id ?? lookTop?.id,
      topInset: lookTop != null
          ? top + _lookHeader
          : bleed == null
          ? 0
          : top,
    );
    bool pinned(StudioNode n) => n.pin != StudioPin.none;
    final pinnedTop = [
      for (final n in body.children)
        if (n.pin == StudioPin.top) n,
    ];
    final pinnedBottom = [
      for (final n in body.children)
        if (n.pin == StudioPin.bottom) n,
    ];
    final scrolling = pinnedTop.isEmpty && pinnedBottom.isEmpty
        ? body
        : _withChildren(body, [
            for (final n in body.children)
              if (!pinned(n)) n,
          ]);
    // 167 The Account as a Studio page of its own: Sign out at its end.
    final end = accountEnd && !studioHasSignOut(page.body);
    // ——— 130.20 A premium header: it folds as the page scrolls under it. ———
    if (header != null && header.style != null) {
      final glass = header.style == StudioHeaderStyle.glass;
      // Elements pinned at the top stay under the header (the glass bar
      // then sits over them, not over the page).
      final under = glass && pinnedTop.isEmpty;
      // 158 Its end above what covers the screen's foot (a bar over the
      // page, the phone's own bar) and above what is pinned there.
      Widget list(double foot) => ListView(
        key: ValueKey('studio-$pageSlug'),
        padding: EdgeInsets.only(
          top: under ? StudioPremiumHeader.openHeightOf(header, top) : 0,
          bottom: endRoom(context, 16) + foot,
        ),
        children: [
          StudioNodeView(node: scrolling, scope: scope, parent: null),
          if (end) AccountPageEnd(background: background),
        ],
      );
      return ColoredBox(
        color: background,
        child: StudioUnderFoot(
          foot: pinnedBottom.isEmpty
              ? null
              : _pinnedColumn(pinnedBottom, scope),
          lift: bottomInset,
          builder: (context, foot) => ChromeFoldingHeader(
            overlay: under,
            builder: (context, offset) => StudioPremiumHeader(
              header: header,
              dark: dark,
              top: top,
              page: background,
              back: pushed,
              offset: offset,
            ),
            child: MediaQuery.removePadding(
              context: context,
              removeTop: true,
              child: pinnedTop.isEmpty
                  ? list(foot)
                  : Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        _pinnedColumn(pinnedTop, scope),
                        Expanded(child: list(foot)),
                      ],
                    ),
            ),
          ),
        ),
      );
    }
    // ——— end 130.20 ———
    Widget list(double foot) => ListView(
      key: ValueKey('studio-$pageSlug'),
      padding: EdgeInsets.only(
        // 128 A cover first on a page without a header reaches under the
        // status bar; 128.10 under a transparent header, a cover first does.
        top: header == null
            ? (bleed == null ? top : 0)
            : overlay && !overCover
            ? top
            : 0,
        // 128.10 Over a bar the page goes on under (glass, float), its end
        // above the bar; 158 on a page over the tabs, above the phone's
        // home indicator or navigation bar; and above what is pinned at
        // the foot (a call to action), however tall it is.
        bottom: endRoom(context, 16) + foot,
      ),
      children: [
        if (header != null && !overlay)
          StudioHeaderView(header: header, top: top, scope: scope),
        StudioNodeView(node: scrolling, scope: scope, parent: null),
        if (end) AccountPageEnd(background: background),
      ],
    );
    final view = ColoredBox(
      color: background,
      child: Stack(
        children: [
          // 110 Without a header, nothing scrolls under the status bar.
          Positioned.fill(
            child: StudioUnderFoot(
              foot: pinnedBottom.isEmpty
                  ? null
                  : _pinnedColumn(pinnedBottom, scope),
              lift: bottomInset,
              builder: (context, foot) => header == null && bleed == null
                  ? StatusBarBackdrop(color: background, child: list(foot))
                  // 299.17 By the page's own colour, not the app's light or
                  // dark; a photo under the bar asks for light icons itself.
                  : StatusBarOn(color: background, child: list(foot)),
            ),
          ),
          if (overlay)
            PositionedDirectional(
              top: 0,
              start: 0,
              end: 0,
              // 128.11 Over a cover, once the page scrolls under it, the
              // header takes the page's background, so the app's name never
              // lies over the cover's own words.
              child: Builder(
                builder: (context) => StudioHeaderView(
                  header: header!,
                  top: top,
                  scope: scope,
                  overCover: overCover,
                  scrolledUnder: overCover && _ScrolledUnder.of(context),
                  pageBackground: overCover ? background : null,
                ),
              ),
            ),
          if (pinnedTop.isNotEmpty)
            PositionedDirectional(
              top: overlay || header == null ? top : top,
              start: 0,
              end: 0,
              child: _pinnedColumn(pinnedTop, scope),
            ),
          if (pushed)
            PositionedDirectional(
              top: top + 8,
              start: 16,
              child: const AppBackButton(),
            ),
        ],
      ),
    );
    return _ScrolledUnder(child: view);
  }

  /// 120 The page around the app's screen: its header (or the status bar's
  /// strip) and the elements pinned to the top stay; the other elements
  /// scroll away over the screen, which fills the rest. Under a header the
  /// screen's own title isn't shown.
  Widget _aroundScreen(BuildContext context, Widget hosted) {
    // 167 Over the account, a Sign out element is the account's own, which
    // it draws last, in its look: never a second one over it.
    final whole = page.bodyFor(MediaQuery.sizeOf(context).shortestSide);
    final body = page.screen == 'account' && studioHasSignOut(whole)
        ? _withChildren(whole, [
            for (final n in whole.children)
              if (n.action?.type != PageActionType.signOut) n,
          ])
        : whole;
    // Nothing over it yet: the screen as it is (the account's own top).
    if (page.header == null && body.children.isEmpty) return hosted;
    final p = context.palette;
    final dark = Theme.of(context).brightness == Brightness.dark;
    final top = MediaQuery.paddingOf(context).top;
    final background =
        parseHexColor(
          dark ? (page.darkBackground ?? page.background) : page.background,
        ) ??
        p.background;
    final header = page.header;
    // 311 A look's scene over the screen (the shop's, the bag's top), under
    // the status bar and a transparent header, or without a header.
    final lookTop =
        header == null ||
            (header.type == StudioHeaderType.transparent &&
                header.style == null)
        ? _lookTopOf(body)
        : null;
    final scope = StudioScope(
      pageSlug: pageSlug,
      dark: dark,
      bleedId: lookTop?.id,
      topInset: lookTop == null ? 0 : top + (header == null ? 0 : _lookHeader),
    );

    final pinnedTop = [
      for (final n in body.children)
        if (n.pin == StudioPin.top) n,
    ];
    final pinnedBottom = [
      for (final n in body.children)
        if (n.pin == StudioPin.bottom) n,
    ];
    final over = _withChildren(body, [
      for (final n in body.children)
        if (n.pin == StudioPin.none) n,
    ]);
    // 158 Read where it is, under the room made for the page's foot.
    final screen = Builder(
      builder: (context) => MediaQuery.removePadding(
        context: context,
        removeTop: true,
        child: StudioScreenScope(
          hidesTitle: header != null,
          named: (lookTop?.text ?? '').trim().isNotEmpty,
          child: hosted,
        ),
      ),
    );
    final Widget rest = over.children.isEmpty
        ? screen
        : NestedScrollView(
            key: ValueKey('studio-screen-$pageSlug'),
            headerSliverBuilder: (context, _) => [
              SliverToBoxAdapter(
                child: StudioNodeView(node: over, scope: scope, parent: null),
              ),
            ],
            body: screen,
          );
    // The header (or the status bar's strip), the elements pinned at the
    // top, and the screen under them; 130.20 a premium header folds as the
    // screen under it scrolls.
    final Widget screenColumn = header != null && header.style != null
        ? ChromeFoldingHeader(
            builder: (context, offset) => StudioPremiumHeader(
              header: header,
              dark: dark,
              top: top,
              page: background,
              back: pushed,
              offset: offset,
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                if (pinnedTop.isNotEmpty) _pinnedColumn(pinnedTop, scope),
                Expanded(child: rest),
              ],
            ),
          )
        : Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // 311 The scene has its place, the header lies over it.
              if (lookTop == null)
                StatusBarOn(
                  color: background,
                  child: header != null
                      ? StudioHeaderView(
                          header: header,
                          top: top,
                          scope: scope,
                          back: pushed && header.type == StudioHeaderType.title,
                        )
                      : SizedBox(height: top),
                ),
              if (pinnedTop.isNotEmpty) _pinnedColumn(pinnedTop, scope),
              Expanded(child: rest),
            ],
          );
    final view = ColoredBox(
      color: background,
      child: Stack(
        children: [
          Positioned.fill(
            // 158 What is pinned at the page's foot lies over the screen:
            // the screen's lists end above it (their end room, 158, reads
            // it with the bar's from MediaQuery's bottom padding).
            child: StudioUnderFoot(
              foot: pinnedBottom.isEmpty
                  ? null
                  : _pinnedColumn(pinnedBottom, scope),
              lift: MediaQuery.paddingOf(context).bottom,
              builder: (context, foot) {
                final media = MediaQuery.of(context);
                return MediaQuery(
                  data: media.copyWith(
                    padding: media.padding.copyWith(
                      bottom: media.padding.bottom + foot,
                    ),
                  ),
                  child: screenColumn,
                );
              },
            ),
          ),
          if (lookTop != null)
            PositionedDirectional(
              top: 0,
              start: 0,
              end: 0,
              child: Builder(
                builder: (context) {
                  final under = _ScrolledUnder.of(context);
                  return header == null
                      ? AnimatedContainer(
                          duration: const Duration(milliseconds: 180),
                          height: top,
                          color: background.withValues(alpha: under ? 1 : 0),
                        )
                      : StudioHeaderView(
                          header: header,
                          top: top,
                          scope: scope,
                          overCover: true,
                          scrolledUnder: under,
                          pageBackground: background,
                        );
                },
              ),
            ),
          // The title header has its own; without a header the screen has
          // (130.20 a premium header has its round one).
          if (pushed &&
              header != null &&
              header.style == null &&
              header.type != StudioHeaderType.title)
            PositionedDirectional(
              top: top + 8,
              start: 16,
              child: const AppBackButton(),
            ),
        ],
      ),
    );
    // 124.7 Opened on top of the tabs, the page is over the screen's own
    // Scaffold, not in one: its header's words need the app's text style.
    final shown = lookTop == null ? view : _ScrolledUnder(child: view);
    return pushed
        ? Material(type: MaterialType.transparency, child: shown)
        : shown;
  }

  Widget _pinnedColumn(List<StudioNode> nodes, StudioScope scope) => Column(
    mainAxisSize: MainAxisSize.min,
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      for (final n in nodes)
        StudioNodeView(node: n, scope: scope, parent: null),
    ],
  );
}

/// 167 Whether [node] or anything in it is a Sign out element.
bool studioHasSignOut(StudioNode node) =>
    node.action?.type == PageActionType.signOut ||
    node.children.any(studioHasSignOut);

StudioNode _withChildren(StudioNode node, List<StudioNode> children) =>
    StudioNode(
      id: node.id,
      type: node.type,
      children: children,
      width: node.width,
      height: node.height,
      minHeight: node.minHeight,
      padding: node.padding,
      margin: node.margin,
      gap: node.gap,
      align: node.align,
      cross: node.cross,
      background: node.background,
      darkBackground: node.darkBackground,
      color: node.color,
      darkColor: node.darkColor,
      gradient: node.gradient,
      imageBackgroundUrl: node.imageBackgroundUrl,
      radius: node.radius,
      corners: node.corners,
      overlay: node.overlay,
      scrim: node.scrim,
      font: node.font,
    );

/// What every element of a page shares: the page (a form sends its answers
/// with it), light or dark, and inside a list's card the entry it shows.
class StudioScope {
  const StudioScope({
    required this.pageSlug,
    required this.dark,
    this.entry,
    this.uppercase = false,
    this.bleedId,
    this.topInset = 0,
    this.inCover = false,
    this.inListRow = false,
  });

  final String pageSlug;
  final bool dark;
  final PageItem? entry;

  /// 107.2 Texts in capitals, as the element holding them asked.
  final bool uppercase;

  /// 128 The cover at the top of a page without a header, reaching under
  /// the status bar ([topInset] high).
  final String? bleedId;
  final double topInset;

  /// 128.10 Inside a cover (a photo hero, a map header): a colour over an
  /// element without a picture is its see-through background there.
  final bool inCover;

  /// 163 In the card of a list's entry, one under another (its height
  /// free): an entry's name cut to one line may take a second first.
  final bool inListRow;

  StudioScope withEntry(PageItem entry, {bool inListRow = false}) =>
      StudioScope(
        pageSlug: pageSlug,
        dark: dark,
        entry: entry,
        uppercase: uppercase,
        bleedId: bleedId,
        topInset: topInset,
        inCover: inCover,
        inListRow: inListRow,
      );

  StudioScope inCapitals() => StudioScope(
    pageSlug: pageSlug,
    dark: dark,
    entry: entry,
    uppercase: true,
    bleedId: bleedId,
    topInset: topInset,
    inCover: inCover,
    inListRow: inListRow,
  );

  /// 128.10 What a cover holds.
  StudioScope insideCover() => StudioScope(
    pageSlug: pageSlug,
    dark: dark,
    entry: entry,
    uppercase: uppercase,
    bleedId: bleedId,
    topInset: topInset,
    inCover: true,
    inListRow: inListRow,
  );
}

/// 128.10 Whether a page's first element (of those not pinned) is a cover:
/// a photo hero, a map header, 130 a video hero, a parallax banner, or a
/// picture with a scrim (Studio's canvas:
/// components/studio/view.tsx `startsWithCover`). Under a transparent
/// header only such a page reaches under the status bar with the app's
/// name over it; older pages, which have none of these, look as before.
bool studioStartsWithCover(StudioNode body) {
  final first = body.children
      .where((n) => n.pin == StudioPin.none && !n.hidden)
      .firstOrNull;
  if (first == null) return false;
  return first.type == StudioNodeType.photoHero ||
      first.type == StudioNodeType.mapHeader ||
      // 130 And 129's video hero and parallax banner, covers too.
      first.type == StudioNodeType.videoHero ||
      first.type == StudioNodeType.parallaxBanner ||
      // 228 And the product page's photos as a full-bleed pager.
      _isPagerGallery(first) ||
      _isLookTop(first) ||
      first.scrim != null;
}

/// 311 The height of a transparent header over a look's scene.
const _lookHeader = 60.0;

/// 311 The look's scene a page starts with, if it starts with one.
StudioNode? _lookTopOf(StudioNode body) {
  final first = body.children
      .where((n) => n.pin == StudioPin.none && !n.hidden)
      .firstOrNull;
  return first != null && _isLookTop(first) ? first : null;
}

/// 311 A look's scene that is a page's top (not its lists).
bool _isLookTop(StudioNode node) =>
    node.type == StudioNodeType.lookScene &&
    const {'hero', 'shop', 'cart', 'product'}.contains(node.look?.scene);

/// 228 A product page's photos drawn as a full-bleed pager (its first look).
bool _isPagerGallery(StudioNode node) =>
    node.type == StudioNodeType.productGallery &&
    (node.productPart.look ?? 'pager') == 'pager';

/// 128.11 Whether the page's own list has scrolled (its elements now go
/// under a transparent header), for the header over a cover to take the
/// page's background. Only the page's list counts: a slider or a row that
/// scrolls sideways inside it doesn't.
/// 158 A page with what is pinned at its foot ([foot], a call to action)
/// lying over it, [lift] above the screen's bottom (over the tabs' bar or
/// the phone's own): the page is built knowing how tall the foot is, so its
/// list leaves that much more room after its end and its last element
/// scrolls clear of it (it stayed under a sticky "Send flowers"). Without
/// a foot, the page alone.
class StudioUnderFoot extends StatelessWidget {
  const StudioUnderFoot({
    super.key,
    required this.foot,
    required this.lift,
    required this.builder,
  });

  final Widget? foot;
  final double lift;

  /// The page, for the foot's height (0 without one).
  final Widget Function(BuildContext context, double foot) builder;

  @override
  Widget build(BuildContext context) {
    final foot = this.foot;
    if (foot == null) return builder(context, 0);
    return CustomMultiChildLayout(
      delegate: _FootLayout(lift),
      children: [
        LayoutId(
          id: _FootSlot.page,
          // Built while laid out, with the foot measured (as Scaffold
          // gives its body the height of its bottom bar).
          child: LayoutBuilder(
            builder: (context, box) =>
                builder(context, box is _FootConstraints ? box.foot : 0),
          ),
        ),
        LayoutId(id: _FootSlot.foot, child: foot),
      ],
    );
  }
}

enum _FootSlot { page, foot }

/// The page's size, and how tall the foot over it is.
class _FootConstraints extends BoxConstraints {
  _FootConstraints(Size size, this.foot)
    : super(
        minWidth: size.width,
        maxWidth: size.width,
        minHeight: size.height,
        maxHeight: size.height,
      );

  final double foot;

  @override
  bool operator ==(Object other) =>
      other is _FootConstraints && other.foot == foot && super == other;

  @override
  int get hashCode => Object.hash(super.hashCode, foot);
}

class _FootLayout extends MultiChildLayoutDelegate {
  _FootLayout(this.lift);

  final double lift;

  @override
  void performLayout(Size size) {
    final foot = layoutChild(
      _FootSlot.foot,
      BoxConstraints(
        minWidth: size.width,
        maxWidth: size.width,
        maxHeight: size.height,
      ),
    );
    positionChild(_FootSlot.foot, Offset(0, size.height - lift - foot.height));
    layoutChild(_FootSlot.page, _FootConstraints(size, foot.height));
    positionChild(_FootSlot.page, Offset.zero);
  }

  @override
  bool shouldRelayout(_FootLayout old) => old.lift != lift;
}

class _ScrolledUnder extends StatefulWidget {
  const _ScrolledUnder({required this.child});

  final Widget child;

  /// Whether the page around [context] has scrolled under its header.
  static bool of(BuildContext context) =>
      context
          .dependOnInheritedWidgetOfExactType<_ScrolledUnderScope>()
          ?.notifier
          ?.value ??
      false;

  @override
  State<_ScrolledUnder> createState() => _ScrolledUnderState();
}

class _ScrolledUnderState extends State<_ScrolledUnder> {
  final _under = ValueNotifier(false);

  @override
  void dispose() {
    _under.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return NotificationListener<ScrollNotification>(
      onNotification: (n) {
        if (n.depth == 0 && n.metrics.axis == Axis.vertical) {
          _under.value = n.metrics.pixels > studioScrolledUnderAt;
        }
        return false;
      },
      child: _ScrolledUnderScope(notifier: _under, child: widget.child),
    );
  }
}

class _ScrolledUnderScope extends InheritedNotifier<ValueNotifier<bool>> {
  const _ScrolledUnderScope({required super.notifier, required super.child});
}

/// 128.11 How far the page scrolls before a transparent header over a cover
/// takes the page's background (components/studio/view.tsx the same).
const double studioScrolledUnderAt = 8;

// ----------------------------------------------------------------- Header

/// 103R The bar at the top of a Studio page: the logo in the middle, the
/// title and a search field, the logo and its buttons, or the buttons alone
/// over the page's first element.
class StudioHeaderView extends ConsumerWidget {
  const StudioHeaderView({
    super.key,
    required this.header,
    required this.top,
    required this.scope,
    this.back = false,
    this.overCover = false,
    this.scrolledUnder = false,
    this.pageBackground,
  });

  final StudioHeader header;
  final double top;
  final StudioScope scope;

  /// 128.10 A transparent header over a cover shows the app's name (or
  /// logo) too; over anything else, its buttons alone, as before.
  final bool overCover;

  /// 128.11 The page has scrolled under this transparent header over a
  /// cover: it fades in [pageBackground] behind it, the status bar's too,
  /// with its name and buttons in the colour that reads on it.
  final bool scrolledUnder;
  final Color? pageBackground;

  /// 120.4 Over a screen opened on top of the tabs: a back button first.
  final bool back;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final under = pageBackground;
    if (header.type != StudioHeaderType.transparent ||
        !overCover ||
        under == null) {
      return _header(context, ref, 0);
    }
    // 299.17 Over the cover, the clock and battery as the header's own words,
    // which the owner chose to read on it: light, unless those are dark.
    final overPhoto = (_ownColor ?? Colors.white).computeLuminance() > 0.18
        ? Colors.black
        : Colors.white;
    // 128.11 Faded in as the page goes under it (at once with reduced
    // motion), the status bar's icons for what is behind them.
    return TweenAnimationBuilder<double>(
      tween: Tween(end: scrolledUnder ? 1 : 0),
      duration: MediaQuery.disableAnimationsOf(context)
          ? Duration.zero
          : const Duration(milliseconds: 180),
      builder: (context, t, _) {
        return Stack(
          fit: StackFit.passthrough,
          children: [
            Positioned.fill(
              // Behind the header, never in the way of a tap on the cover.
              child: IgnorePointer(
                child: StatusBarOn(
                  color: t < 0.5 ? overPhoto : under,
                  child: ColoredBox(
                    key: const ValueKey('studio-header-scrolled-under'),
                    color: under.withValues(alpha: under.a * t),
                  ),
                ),
              ),
            ),
            _header(context, ref, t),
          ],
        );
      },
    );
  }

  Color? get _ownColor => parseHexColor(
    scope.dark ? (header.darkColor ?? header.color) : header.color,
  );

  Widget _header(BuildContext context, WidgetRef ref, double under) {
    final p = context.palette;
    final build = ref.watch(appEnvironmentProvider).build;
    final config = ref.watch(appConfigProvider);
    final transparent = header.type == StudioHeaderType.transparent;
    // 123 The greeting sits on the page itself unless it has its own colours.
    final greeting = header.type == StudioHeaderType.greeting;
    final background = transparent || (greeting && header.background == null)
        ? Colors.transparent
        : parseHexColor(
                scope.dark
                    ? (header.darkBackground ?? header.background)
                    : header.background,
              ) ??
              p.primary;
    final own =
        _ownColor ??
        (transparent
            ? Colors.white
            : greeting
            ? p.text
            : p.onPrimary);
    // 128.11 On the page's background once the page is under it: the
    // colour that reads on that background.
    final onPage = pageBackground == null
        ? own
        : ThemeData.estimateBrightnessForColor(pageBackground!) ==
              Brightness.dark
        ? Colors.white
        : ThemeData.estimateBrightnessForColor(p.text) == Brightness.dark
        ? p.text
        : const Color(0xFF15131A);
    final color = under == 0 ? own : Color.lerp(own, onPage, under)!;
    final title = header.title ?? build.appName;
    final logo =
        header.logoUrl ??
        config.appearance?.logoUrl ??
        config.branding.logoUrl ??
        build.logoUrl;
    // 208 A menu that opens a page of the app (the category menu's), full
    // screen; else the side menu, as before.
    final menuPage = headerMenuPage(header);
    final menu = !header.buttons.contains(StudioHeaderButton.menu)
        ? null
        : menuPage != null
        ? IconButton(
            key: const ValueKey('studio-header-menu-page'),
            tooltip: context.l10n.sideMenuOpen,
            onPressed: () => openHeaderMenuPage(context, ref, menuPage),
            icon: AppIcon(AppIcons.sideMenu, color: color),
          )
        : sideMenuEntries(ref).isNotEmpty
        ? IconTheme(
            data: IconThemeData(color: color),
            child: SideMenuButton(onDark: !transparent),
          )
        : null;
    final buttons = [
      for (final b in header.buttons)
        if (_iconOf(b) case final icon? when headerIconOpens(ref, icon))
          greeting
              ? Padding(
                  padding: const EdgeInsetsDirectional.only(start: 8),
                  child: _GreetingButton(icon: icon, color: color),
                )
              : _StudioHeaderButton(icon: icon, color: color),
    ];
    final mark = logo != null
        ? ConstrainedBox(
            key: const ValueKey('studio-header-logo'),
            constraints: const BoxConstraints(maxWidth: 140, maxHeight: 32),
            child: AppNetworkImage(
              url: logo,
              height: 32,
              fit: BoxFit.contain,
              semanticLabel: build.appName,
              clearPlaceholder: true,
            ),
          )
        : Text(
            title,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(
              fontSize: 17,
              fontWeight: FontWeight.w800,
              color: color,
            ),
          );
    final heading = Semantics(
      header: true,
      child: Text(
        title,
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
        style: TextStyle(
          fontSize: 17,
          fontWeight: FontWeight.w800,
          color: color,
        ),
      ),
    );
    final end = Row(mainAxisSize: MainAxisSize.min, children: buttons);
    final Widget bar = switch (header.type) {
      StudioHeaderType.logoCenter => SizedBox(
        height: 44,
        child: NavigationToolbar(
          leading: menu,
          middle: mark,
          trailing: buttons.isEmpty ? null : end,
          middleSpacing: 8,
        ),
      ),
      StudioHeaderType.titleSearch => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              ?menu,
              Expanded(child: heading),
              if (buttons.isNotEmpty) end,
            ],
          ),
          if (headerIconOpens(ref, HeaderIcon.search)) ...[
            const SizedBox(height: 10),
            _StudioSearchField(color: color),
          ],
        ],
      ),
      // 120 The page's title and its buttons.
      StudioHeaderType.title => SizedBox(
        height: 44,
        child: Row(
          children: [
            if (back)
              AppBackButton(
                key: const ValueKey('studio-header-back'),
                onPressed: () =>
                    context.canPop() ? context.pop() : context.go(Paths.home),
              ),
            ?menu,
            if (menu != null)
              const SizedBox(width: 4)
            else
              const SizedBox(width: 8),
            Expanded(child: heading),
            if (buttons.isNotEmpty) end,
          ],
        ),
      ),
      // 123 Today's date over a greeting with the person's first name.
      StudioHeaderType.greeting => Row(
        children: [
          Expanded(
            child: _Greeting(title: title, color: color),
          ),
          if (buttons.isNotEmpty) end,
        ],
      ),
      StudioHeaderType.logoActions || StudioHeaderType.transparent => SizedBox(
        height: 44,
        child: Row(
          children: [
            ?menu,
            if (menu != null) const SizedBox(width: 4),
            Expanded(
              child: Align(
                alignment: AlignmentDirectional.centerStart,
                // 128.10 Over a cover, the app's name too, as the canvas
                // draws it; over anything else nothing, as before.
                child: transparent && !overCover
                    ? const SizedBox.shrink()
                    : mark,
              ),
            ),
            if (buttons.isNotEmpty) end,
          ],
        ),
      ),
    };
    return Padding(
      key: ValueKey(
        'studio-header-${switch (header.type) {
          StudioHeaderType.logoCenter => 'logo_center',
          StudioHeaderType.titleSearch => 'title_search',
          StudioHeaderType.logoActions => 'logo_actions',
          StudioHeaderType.transparent => 'transparent',
          StudioHeaderType.title => 'title',
          StudioHeaderType.greeting => 'greeting',
        }}',
      ),
      padding: EdgeInsets.fromLTRB(10, top + 8, 10, 4),
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: background,
          borderRadius: BorderRadius.circular(16),
        ),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
          child: IconTheme(
            data: IconThemeData(color: color),
            child: bar,
          ),
        ),
      ),
    );
  }

  static HeaderIcon? _iconOf(StudioHeaderButton b) => switch (b) {
    StudioHeaderButton.menu || StudioHeaderButton.language => null,
    StudioHeaderButton.search => HeaderIcon.search,
    StudioHeaderButton.cart => HeaderIcon.cart,
    StudioHeaderButton.notifications => HeaderIcon.notifications,
    StudioHeaderButton.chat => HeaderIcon.chat,
    StudioHeaderButton.account => HeaderIcon.account,
  };
}

/// 123 Today's date over "Good morning, Sara" (after noon "Good evening");
/// signed out, the header's title (else the app's name) under the date.
class _Greeting extends ConsumerWidget {
  const _Greeting({required this.title, required this.color});

  final String title;
  final Color color;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final now = ref.watch(pageClockProvider)();
    final auth = ref.watch(authControllerProvider);
    final name = auth is SignedIn
        ? (auth.user?.name ?? '').trim().split(RegExp(r'\s+')).first
        : '';
    final morning = now.hour < 12;
    final hello = auth is! SignedIn
        ? title
        : name.isEmpty
        ? (morning
              ? l10n.studioGreetingMorningAlone
              : l10n.studioGreetingEveningAlone)
        : (morning
              ? l10n.studioGreetingMorning(name)
              : l10n.studioGreetingEvening(name));
    return Column(
      key: const ValueKey('studio-greeting'),
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        Text(
          dayLabel(now),
          style: TextStyle(fontSize: 13, color: color.withValues(alpha: 0.7)),
        ),
        Semantics(
          header: true,
          // A long name makes the line smaller, never cut off.
          child: FittedBox(
            fit: BoxFit.scaleDown,
            alignment: AlignmentDirectional.centerStart,
            child: Text(
              hello,
              maxLines: 1,
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.w800,
                letterSpacing: -0.48,
                color: color,
              ),
            ),
          ),
        ),
      ],
    );
  }
}

/// 128.8 A card's rating: the element's own text (the "·" after the
/// teacher), a star drawn as an icon, which every font shows, and the
/// rating with one decimal, in the text's own style.
class _StudioRating extends StatelessWidget {
  const _StudioRating({required this.mark, required this.rating});

  final String? mark;
  final double rating;

  @override
  Widget build(BuildContext context) {
    final style = DefaultTextStyle.of(context).style;
    final value = rating.toStringAsFixed(1);
    final own = mark?.trim() ?? '';
    return Semantics(
      label: context.l10n.itemRating(value),
      excludeSemantics: true,
      child: Text.rich(
        TextSpan(
          children: [
            if (own.isNotEmpty) TextSpan(text: '$own '),
            WidgetSpan(
              alignment: PlaceholderAlignment.middle,
              child: Icon(
                Symbols.star_rounded,
                key: const ValueKey('studio-rating-star'),
                fill: 1,
                size: (style.fontSize ?? 12) + 1,
                color: style.color,
              ),
            ),
            TextSpan(text: ' $value'),
          ],
        ),
        maxLines: 1,
      ),
    );
  }
}

/// 123 A header button of the greeting: a small frosted square; 128.8 a
/// round button on the page's card colour, as approved.
class _GreetingButton extends StatelessWidget {
  const _GreetingButton({required this.icon, required this.color});

  final HeaderIcon icon;
  final Color color;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Container(
      width: 40,
      height: 40,
      decoration: BoxDecoration(
        color: p.surface,
        shape: BoxShape.circle,
        border: Border.all(color: p.divider),
      ),
      child: Center(
        child: _StudioHeaderButton(icon: icon, color: color),
      ),
    );
  }
}

class _StudioHeaderButton extends ConsumerWidget {
  const _StudioHeaderButton({required this.icon, required this.color});

  final HeaderIcon icon;
  final Color color;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    return IconButton(
      key: ValueKey('studio-header-${icon.name}'),
      tooltip: switch (icon) {
        HeaderIcon.search => l10n.headerSearch,
        HeaderIcon.cart => l10n.tabCart,
        HeaderIcon.notifications => l10n.notifications,
        HeaderIcon.chat => l10n.tabChat,
        HeaderIcon.account => l10n.tabAccount,
      },
      onPressed: () => openHeaderIcon(context, ref, icon),
      // App audit: the icons the Studio editor draws in the header (the
      // cart a bag, the account a person in a circle).
      icon: AppIcon(switch (icon) {
        HeaderIcon.search => AppIcons.search,
        HeaderIcon.cart => AppIcons.bag,
        HeaderIcon.notifications => AppIcons.notifications,
        HeaderIcon.chat => AppIcons.chat,
        HeaderIcon.account => AppIcons.accountCircle,
      }, color: color),
    );
  }
}

class _StudioSearchField extends ConsumerWidget {
  const _StudioSearchField({required this.color});

  final Color color;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final label = context.l10n.headerSearch;
    return Semantics(
      button: true,
      label: label,
      excludeSemantics: true,
      child: Material(
        color: color.withValues(alpha: 0.14),
        borderRadius: BorderRadius.circular(12),
        child: InkWell(
          key: const ValueKey('studio-header-search-field'),
          borderRadius: BorderRadius.circular(12),
          onTap: () => openHeaderIcon(context, ref, HeaderIcon.search),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
            child: Row(
              children: [
                AppIcon(AppIcons.search, size: 20, color: color),
                const SizedBox(width: 8),
                Text(label, style: TextStyle(color: color)),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

// --------------------------------------------------------------- Elements

/// 103R One element and what it holds. [parent] is the layout it sits in
/// (null for the page's own element): sizes along a row or column fill or
/// hug within it.
class StudioNodeView extends ConsumerWidget {
  const StudioNodeView({
    super.key,
    required this.node,
    required this.scope,
    required this.parent,
  });

  final StudioNode node;
  final StudioScope scope;
  final StudioNode? parent;

  /// False for an element this phone or this person doesn't see.
  /// The children shown: 164 a list's title only while its list is.
  static List<StudioNode> shownChildren(
    List<StudioNode> children,
    WidgetRef ref,
  ) {
    final shown = [
      for (final child in children)
        if (shows(child, ref, siblings: children)) child,
    ];
    final ids = {for (final child in shown) child.id};
    return [
      for (final child in shown)
        if (child.heads == null || ids.contains(child.heads)) child,
    ];
  }

  /// 180.18 A signed-out element beside a signed-in live one (Safra's
  /// question over its cover, beside the next trip's ticket) stands in for it
  /// while it has nothing to show: a signed-in person without a trip saw an
  /// empty cover.
  static bool _standsIn(
    StudioNode node,
    List<StudioNode>? siblings,
    WidgetRef ref,
  ) =>
      node.visibility == StudioVisibility.signedOut &&
      siblings != null &&
      siblings.any(
        (s) =>
            s.type == StudioNodeType.tracking &&
            s.visibility == StudioVisibility.signedIn &&
            !studioLiveShows(s, ref),
      );

  static bool shows(
    StudioNode node,
    WidgetRef ref, {
    List<StudioNode>? siblings,
    bool page = false,
  }) {
    // 107.2 Hidden by the owner (the servers leave these out already).
    if (node.hidden) return false;
    final platforms = node.platforms;
    if (platforms != null) {
      final ios = defaultTargetPlatform == TargetPlatform.iOS;
      if (!platforms.contains(
        ios ? StudioPlatform.ios : StudioPlatform.android,
      )) {
        return false;
      }
    }
    // 167 A Sign out element is for a signed-in person only.
    if (node.action?.type == PageActionType.signOut &&
        ref.watch(authControllerProvider) is! SignedIn) {
      return false;
    }
    if (node.visibility != StudioVisibility.everyone) {
      final signedIn = ref.watch(authControllerProvider) is SignedIn;
      if (signedIn != (node.visibility == StudioVisibility.signedIn) &&
          !(signedIn && _standsIn(node, siblings, ref))) {
        return false;
      }
    }
    // 178 A row or column holding only what shows the person's own (their
    // ride, the taxis near them, their order) while there is none of it:
    // nothing, not an empty card (Masar's frosted "On the way" over the
    // map, signed in without a ride).
    if (_emptyOfLive(node, ref, page: page)) return false;
    return switch (node.type) {
      // 112.4 What this person opened lately, once there is something.
      StudioNodeType.items when node.recent =>
        node.source == ItemSource.products &&
            ref.watch(recentlyViewedProvider).isNotEmpty,
      StudioNodeType.coupon => (node.code ?? '').isNotEmpty,
      // 131 A flash sale while it is on and has products on sale.
      StudioNodeType.flashSale => StudioFlashSale.shows(node, DateTime.now()),
      // 129 Premium motion & media, with something to show.
      StudioNodeType.stories => node.slides.isNotEmpty,
      StudioNodeType.marquee =>
        (node.text ?? '').trim().isNotEmpty || node.images.isNotEmpty,
      StudioNodeType.gallery => node.images.isNotEmpty,
      StudioNodeType.beforeAfter => node.images.length >= 2,
      StudioNodeType.segments => StudioSegments.shows(node, ref),
      // 123 A student's card, signed in and with something to show.
      StudioNodeType.learning =>
        node.learning != null && learningCardShows(node.learning!, ref),
      // 128 The person's order, while one is on its way.
      StudioNodeType.liveStatus => switch (node.liveStatus) {
        StudioLiveSource.foodOrder =>
          ref.watch(liveFoodOrderProvider).value != null,
        StudioLiveSource.marketOrder =>
          ref.watch(liveMarketOrderProvider).value != null,
        null => false,
      },
      // 171 The journey of the person's order, once there is one.
      StudioNodeType.timeline when node.premium?.followsLatestOrder ?? false =>
        orderJourneyShows(ref),
      // 128 The person's shipment, ride or the taxis near them, once there is one.
      StudioNodeType.tracking => studioLiveShows(node, ref),
      // 128 A part of the family's school day, with something to show.
      StudioNodeType.school =>
        node.school != null && studioSchoolShows(node.school!, ref),
      StudioNodeType.items =>
        node.card != null || node.showcase != null
            ? node.items.isNotEmpty
            : PageBlockView.shows(_itemsBlock(node), ref),
      // 208 The category menu: the shop's main categories, sent with it.
      StudioNodeType.categories
          when node.categoriesStyle == CategoriesStyle.rows =>
        node.categories.isNotEmpty,
      StudioNodeType.categories => PageBlockView.shows(
        _categoriesBlock(node),
        ref,
      ),
      // 208 The shop's size chart, when it has one.
      StudioNodeType.sizeChart => StudioSizeChart.shows(ref),
      // 209 A size finder with a chart to read, swatches, a quiz to take.
      StudioNodeType.sizeFinder => StudioSizeFinder.shows(ref),
      StudioNodeType.swatches => StudioSwatches.shows(node),
      StudioNodeType.quiz => StudioQuiz.shows(node),
      // 210 The shop's delivery days, when it has them on.
      StudioNodeType.deliverySlots => StudioDeliverySlotsView.shows(ref),
      // 313 The gift sentence, its card and its bar, in a shop.
      StudioNodeType.giftSentence => StudioGiftSentenceView.shows(node, ref),
      // 211 The tech elements, once they have something to show.
      StudioNodeType.specTable ||
      StudioNodeType.compare ||
      StudioNodeType.specFilter ||
      StudioNodeType.tradeIn ||
      StudioNodeType.pcBuilder => studioTechShows(node, ref),
      // 212 A store's listing filters.
      StudioNodeType.listingFilters => StudioListingFilters.shows(ref),
      // 289 A store's boutiques, once it has some.
      StudioNodeType.boutiques => StudioBoutiquesView.shows(ref),
      // 289.15 The shop's spin wheel, while it's open.
      StudioNodeType.spinWheel => StudioWheelBanner.shows(ref),
      // 289.17 The shop's live shopping, while a live is on or planned.
      StudioNodeType.liveShopping => StudioLiveBanner.shows(ref),
      StudioNodeType.form =>
        node.form != null && PageBlockView.shows(node.form!, ref),
      StudioNodeType.search => PageBlockView.shows(_searchBlock(node, ''), ref),
      // 228 A product page's element, only with something of the product's to
      // show. 318.5 Here too, so that its box and the space before it know.
      final type when studioProductTypes.contains(type) => studioProductShows(
        ref.context,
        ref,
        node,
      ),
      _ => true,
    };
  }

  /// 178 What shows the person's own, or a list of the source's, and so
  /// nothing while there is none.
  static const _live = {
    StudioNodeType.tracking,
    StudioNodeType.liveStatus,
    StudioNodeType.learning,
    StudioNodeType.school,
    StudioNodeType.segments,
    StudioNodeType.items,
    StudioNodeType.categories,
    StudioNodeType.coupon,
    // 289
    StudioNodeType.boutiques,
    // 289.15
    StudioNodeType.spinWheel,
    // 289.17
    StudioNodeType.liveShopping,
  };

  /// 178 A row or column whose every child is live ([_live], a product
  /// page's element, or a row or column of them) and shows nothing now.
  /// 318.5 The words beside a product page's element that shows nothing go
  /// with it when they are its one companion ("Specifications" over no
  /// table), as the servers' rule is for a list's title (`heads`, 164), and
  /// not in the page itself ([page]).
  static bool _emptyOfLive(
    StudioNode node,
    WidgetRef ref, {
    required bool page,
  }) {
    if (node.type != StudioNodeType.row && node.type != StudioNodeType.column) {
      return false;
    }
    final children = node.children;
    if (children.isEmpty) return false;
    final pair =
        !page &&
        children.length == 2 &&
        children.any((c) => studioProductTypes.contains(c.type));
    for (final child in children) {
      if (pair && _wordsOnly(child)) continue;
      final live =
          _live.contains(child.type) ||
          studioProductTypes.contains(child.type) ||
          ((child.type == StudioNodeType.row ||
                  child.type == StudioNodeType.column) &&
              child.children.isNotEmpty);
      if (!live || shows(child, ref)) return false;
    }
    return true;
  }

  /// Words, an icon or a line that do nothing when pressed, and the rows and
  /// columns of them.
  static bool _wordsOnly(StudioNode node) =>
      node.action == null &&
      switch (node.type) {
        StudioNodeType.text ||
        StudioNodeType.icon ||
        StudioNodeType.divider ||
        StudioNodeType.spacer => true,
        StudioNodeType.row || StudioNodeType.column =>
          node.children.isNotEmpty && node.children.every(_wordsOnly),
        _ => false,
      };

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    if (!shows(node, ref, siblings: parent?.children, page: parent == null)) {
      return const SizedBox.shrink();
    }
    // 123 A text bound to what the entry hasn't (a course without a badge)
    // leaves no empty pill.
    if (scope.entry != null &&
        node.bind != null &&
        node.bind != StudioBind.image &&
        (_ownText() ?? '').trim().isEmpty) {
      return const SizedBox.shrink();
    }
    final dark = scope.dark;
    final color = parseHexColor(
      dark ? (node.darkColor ?? node.color) : node.color,
    );
    final background = parseHexColor(
      dark ? (node.darkBackground ?? node.background) : node.background,
    );
    final radius = _radiusOf(node).resolve(Directionality.of(context));
    final rounded = node.radius > 0 || node.corners != null;
    final overlay = _overlayOf(node);
    // 128 A cover draws its own height, space inside, colours and corners.
    // 129.4 and 129.7 The video and parallax banners too.
    final banner =
        node.type == StudioNodeType.videoHero ||
        node.type == StudioNodeType.parallaxBanner;
    final cover =
        banner ||
        node.type == StudioNodeType.photoHero ||
        node.type == StudioNodeType.mapHeader;
    Widget child = banner
        ? StudioMediaCover(node: node, scope: scope)
        : cover
        ? StudioCoverView(
            node: node,
            scope: scope,
            topInset: scope.bleedId == node.id ? scope.topInset : 0,
          )
        : _content(context, ref, color);
    // 129.16 / 129.20 A profile card and a call-to-action bar draw their own
    // space inside, background and button.
    // 313 And the gift sentence.
    final own =
        premiumDrawsItself(node.type) ||
        node.type == StudioNodeType.giftSentence;
    final padding = cover || own ? null : _insets(node.padding);
    if (padding != null) child = Padding(padding: padding, child: child);
    final border = parseHexColor(
      dark ? (node.darkBorderColor ?? node.borderColor) : node.borderColor,
    );
    final gradient = node.gradient;
    // 128 A colour over an element without a picture is its see-through
    // background (a frosted button over a photo); 128.10 only inside a
    // cover, so older pages draw such a colour as before (not at all).
    final seeThrough =
        scope.inCover &&
            background == null &&
            gradient == null &&
            node.imageBackgroundUrl == null
        ? overlay
        : null;
    final decorated =
        !cover &&
        !own &&
        (background != null ||
            seeThrough != null ||
            gradient != null ||
            node.imageBackgroundUrl != null ||
            node.shadow != StudioShadow.none ||
            (border != null && node.borderWidth > 0));
    if (node.imageBackgroundUrl case final url?) {
      // 112.4 What lies on the picture fills it when the element's size is
      // set (a slide), so its own alignment holds.
      child = Stack(
        fit: StackFit.passthrough,
        children: [
          Positioned.fill(
            // 129.1 Growing slowly in a slider's open slide (Ken Burns).
            child: StudioKenBurns.wrap(
              context,
              AppNetworkImage(url: url, seed: node.id.hashCode),
            ),
          ),
          if (overlay != null)
            Positioned.fill(
              child: ColoredBox(
                key: ValueKey('studio-overlay-${node.id}'),
                color: overlay,
              ),
            ),
          // 128 The shade for the words on it.
          if (node.scrim case final scrim?) studioScrimLayer(node, scrim),
          child,
        ],
      );
    }
    if (decorated) {
      child = DecoratedBox(
        decoration: BoxDecoration(
          color: gradient == null ? (background ?? seeThrough) : null,
          gradient: gradient == null ? null : _linear(gradient, background),
          borderRadius: radius,
          border: border != null && node.borderWidth > 0
              ? Border.all(color: border, width: node.borderWidth)
              : null,
          boxShadow: _shadow(node.shadow, dark: dark),
        ),
        position: DecorationPosition.background,
        child: child,
      );
    }
    // 129.18 A layout's premium card style: glass, a gradient border, a glow
    // inside, soft shadows.
    if (node.surface case final surface? when node.holdsChildren) {
      child = PremiumSurface(
        surface: surface,
        radius: radius,
        dark: dark,
        child: child,
      );
    }
    // 128.8 A student's card on a photo draws its photo and scrim to its
    // edges: rounded with the element.
    if (rounded &&
        (node.imageBackgroundUrl != null ||
            node.type == StudioNodeType.image ||
            node.learningStyle == StudioLearningStyle.photo ||
            // 258 The panel's photo to its rounded edges too.
            node.learningStyle == StudioLearningStyle.panel)) {
      child = ClipRRect(borderRadius: radius, child: child);
    }
    if (!cover) child = _sized(child);
    // The text's colour and font for what this element holds.
    if (color != null || node.font != null) {
      child = DefaultTextStyle.merge(
        style: _textStyle(ref, color),
        child: IconTheme.merge(
          data: IconThemeData(color: color),
          child: color == null ? child : _StudioInk(color: color, child: child),
        ),
      );
    }
    final action =
        (node.type == StudioNodeType.button || node.action != null) &&
            node.type != StudioNodeType.ctaBar &&
            // 209 Their action is their button's.
            node.type != StudioNodeType.sizeFinder &&
            node.type != StudioNodeType.swatches &&
            node.type != StudioNodeType.quiz
        ? node.action
        : null;
    final press = node.motion?.press ?? StudioPress.none;
    if (action != null && canOpenAction(ref, action)) {
      child = _Pressable(
        press: press,
        radius: radius,
        // 159 Without words of its own (a round search or bag), the owner's
        // name for it or what it opens, in the app's language.
        label:
            (node.type == StudioNodeType.button ? null : node.text) ??
            studioTapLabel(context, ref, node, action),
        onTap: () => runPageAction(context, ref, action),
        child: child,
      );
    } else if (scope.entry != null && parent == null) {
      // The card of a list's entry opens the entry.
      final entryAction = scope.entry!.tapAction;
      if (entryAction != null && canOpenAction(ref, entryAction)) {
        child = _Pressable(
          press: press,
          radius: radius,
          label: scope.entry!.title,
          onTap: () => runPageAction(context, ref, entryAction),
          child: child,
        );
      }
    }
    if (node.opacity < 1) child = Opacity(opacity: node.opacity, child: child);
    final motion = node.motion;
    if (motion != null &&
        motion.moves &&
        !MediaQuery.disableAnimationsOf(context)) {
      child = _Moving(motion: motion, child: child);
    }
    // 129.1 A photo growing slowly again and again.
    if (node.kenBurns && node.type != StudioNodeType.slider) {
      child = StudioKenBurnsLoop(on: true, child: child);
    }
    // 107.2 Turned, with what it holds.
    if (node.rotation != 0) {
      child = Transform.rotate(
        key: ValueKey('studio-turned-${node.id}'),
        angle: node.rotation * math.pi / 180,
        child: child,
      );
    }
    final margin = _insets(node.margin);
    if (margin != null) child = Padding(padding: margin, child: child);
    return KeyedSubtree(key: ValueKey('studio-node-${node.id}'), child: child);
  }

  /// A fixed width or height, a minimum height and a shape's ratio.
  Widget _sized(Widget child) {
    // 112.4 A slider's height or shape is its slides'; its dots go under them.
    final slider = node.type == StudioNodeType.slider;
    final w = node.width?.fixed;
    final h = slider ? null : node.height?.fixed;
    if (node.minHeight case final min? when min > 0) {
      child = ConstrainedBox(
        constraints: BoxConstraints(minHeight: min),
        child: child,
      );
    }
    if (h != null && studioGrowsToFit(node)) {
      // 178 A card of words at a fixed height (Masar's car classes, Lamha's)
      // as designed, taller only when a larger text size needs it: before,
      // its words ran past its foot at 1.3.
      child = _AtLeastHeight(
        height: h,
        child: w == null ? child : SizedBox(width: w, child: child),
      );
    } else if (w != null || h != null) {
      child = SizedBox(width: w, height: h, child: child);
    } else if (node.aspectRatio case final ratio?
        when ratio > 0 &&
            !slider &&
            // 228 The product page's photos keep their own shape.
            node.type != StudioNodeType.productGallery) {
      child = AspectRatio(aspectRatio: ratio, child: child);
    }
    return child;
  }

  TextStyle _textStyle(WidgetRef ref, Color? color) {
    final font = node.font;
    final family = font?.family;
    final usable =
        family != null &&
        (bundledFonts.contains(family) ||
            ref.watch(remoteFontsProvider).contains(family));
    final size = font?.size;
    return TextStyle(
      color: color,
      fontFamily: usable ? family : null,
      fontSize: size,
      fontWeight: _weight(font?.weight),
      fontStyle: font?.italic == true ? FontStyle.italic : null,
      decoration: _decoration(font),
      height: font?.lineHeight,
      letterSpacing: font?.letterSpacing,
      // 163 Never tighter than its script's letters need.
    ).roomFor(_ownText());
  }

  /// The text shown: the entry's for an element bound to it in a card; in
  /// capitals when it or what holds it asks (107.2).
  String? _text(BuildContext context) {
    final text = _ownText();
    // 169 In the language's own capitals (Turkish İ).
    return text != null && (scope.uppercase || node.font?.uppercase == true)
        ? text.toUpperCaseIn(context)
        : text;
  }

  String? _ownText() => studioOwnText(node, scope);

  /// 295.10 Whether the page gives it a box: a background, a picture or a
  /// border of its own.
  bool get _boxed =>
      (scope.dark ? node.darkBackground ?? node.background : node.background) !=
          null ||
      node.gradient != null ||
      node.imageBackgroundUrl != null ||
      (node.borderColor != null && node.borderWidth > 0);

  Widget _content(BuildContext context, WidgetRef ref, Color? color) {
    final p = context.palette;
    final align = switch (node.textAlign) {
      StudioTextAlign.start => TextAlign.start,
      StudioTextAlign.center => TextAlign.center,
      StudioTextAlign.end => TextAlign.end,
    };
    switch (node.type) {
      case StudioNodeType.row ||
          StudioNodeType.column ||
          StudioNodeType.stack ||
          StudioNodeType.grid:
        return _layout(context, ref);
      case StudioNodeType.slider:
        return _StudioSlider(node: node, scope: scope);
      case StudioNodeType.accordion || StudioNodeType.tabs:
        // 107.3 Questions that open one at a time, or one tab at a time.
        final kids = [
          for (final child in node.children)
            if (shows(child, ref)) child,
        ];
        if (kids.isEmpty) return const SizedBox.shrink();
        final inner = node.font?.uppercase == true ? scope.inCapitals() : scope;
        return node.type == StudioNodeType.accordion
            ? _StudioAccordion(node: node, kids: kids, scope: inner)
            : _StudioTabs(node: node, kids: kids, scope: inner);
      case StudioNodeType.countdown:
        final ends = node.endsAt;
        if (ends == null) return const SizedBox.shrink();
        return _StudioCountdown(
          node: node,
          endsAt: ends,
          endedText: _text(context),
          align: align,
        );
      case StudioNodeType.bullets:
        final lines = [
          for (final line in (_text(context) ?? '').split('\n'))
            if (line.trim().isNotEmpty) line.trim(),
        ];
        if (lines.isEmpty) return const SizedBox.shrink();
        final gap = node.gap > 0 ? node.gap : 8.0;
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            for (final (i, line) in lines.indexed) ...[
              if (i > 0) SizedBox(height: gap),
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  AppIcon(
                    node.icon == null
                        ? AppIcons.checkCircle
                        : symbolByName(node.icon),
                    // App audit: the size chosen in the editor, 24 too.
                    size: node.givenIconSize ?? 20,
                    color: color ?? p.primary,
                  ),
                  const SizedBox(width: 8),
                  Expanded(child: Text(line, textAlign: align)),
                ],
              ),
            ],
          ],
        );
      case StudioNodeType.spacer:
        return SizedBox(
          height: node.height?.fixed ?? 24,
          width: node.width?.fixed,
        );
      case StudioNodeType.text:
        if (scope.entry?.rating case final rating?
            when node.bind == StudioBind.rating) {
          return _StudioRating(mark: node.text, rating: rating);
        }
        final text = _text(context);
        if (text == null || text.isEmpty) return const SizedBox.shrink();
        // 163 A product's name in a list's row takes a second line before
        // it is cut (Kech Flora's price list: "Blush Ga…" at 390 points).
        final lines =
            scope.inListRow &&
                node.bind == StudioBind.title &&
                node.maxLines == 1
            ? 2
            : node.maxLines;
        // 177 One word on one line at a display size (Zad's poster's "15%")
        // shrinks to its room at a larger text size instead of being cut to "1…".
        if (lines == 1 &&
            (node.font?.size ?? 0) >= 32 &&
            !text.trim().contains(RegExp(r'\s'))) {
          return FittedBox(
            fit: BoxFit.scaleDown,
            alignment: switch (align) {
              TextAlign.center => Alignment.center,
              TextAlign.end ||
              TextAlign.right => AlignmentDirectional.centerEnd,
              _ => AlignmentDirectional.centerStart,
            },
            child: StarText(text, textAlign: align, maxLines: 1),
          );
        }
        // 128 A rating's ★ (a restaurant's badge) as the star icon.
        return StarText(
          text,
          textAlign: align,
          maxLines: lines,
          overflow: lines == null ? null : TextOverflow.ellipsis,
        );
      case StudioNodeType.button:
        final label = _text(context) ?? '';
        final icon = node.icon == null
            ? null
            : AppIcon(
                symbolByName(node.icon),
                // App audit: the size chosen in the editor (up to its 96), 20
                // without one, as the editor draws it.
                size: node.givenIconSize ?? 20,
                color: color ?? p.onPrimary,
              );
        // App audit: the words at the start or the end when the owner
        // chose so; in the middle otherwise.
        final at = switch (node.givenTextAlign) {
          StudioTextAlign.start => AlignmentDirectional.centerStart,
          StudioTextAlign.end => AlignmentDirectional.centerEnd,
          _ => AlignmentDirectional.center,
        };
        final background = parseHexColor(
          scope.dark
              ? (node.darkBackground ?? node.background)
              : node.background,
        );
        final row = Row(
          mainAxisSize: MainAxisSize.min,
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            if (icon != null && node.iconAtStart) ...[
              icon,
              const SizedBox(width: 8),
            ],
            Flexible(
              child: Text(
                label,
                textAlign: node.givenTextAlign == null
                    ? TextAlign.center
                    : align,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  // App audit: the weight chosen in the editor; bold without one.
                  fontWeight: node.font?.weight == null
                      ? FontWeight.w700
                      : null,
                  color: color ?? (background == null ? p.onPrimary : null),
                ),
              ),
            ),
            if (icon != null && !node.iconAtStart) ...[
              const SizedBox(width: 8),
              icon,
            ],
          ],
        );
        // Without its own colours, the app's main colour.
        if (background == null && node.gradient == null) {
          return DecoratedBox(
            decoration: BoxDecoration(
              color: p.primary,
              borderRadius: BorderRadius.circular(
                node.radius > 0 ? node.radius : 12,
              ),
            ),
            child: Padding(
              padding: node.padding == null
                  ? const EdgeInsets.symmetric(horizontal: 20, vertical: 12)
                  : EdgeInsets.zero,
              child: Align(
                alignment: at,
                widthFactor: 1,
                heightFactor: 1,
                child: row,
              ),
            ),
          );
        }
        return Align(
          alignment: at,
          widthFactor: 1,
          heightFactor: 1,
          child: Padding(
            padding: node.padding == null
                ? const EdgeInsets.symmetric(horizontal: 20, vertical: 12)
                : EdgeInsets.zero,
            child: row,
          ),
        );
      case StudioNodeType.image:
        final entry = scope.entry;
        final url = entry != null && node.bind == StudioBind.image
            ? entry.imageUrl
            : node.imageUrl;
        // 313 The bouquet without its plain backdrop, on the element's colour.
        if (node.cutout) {
          final flower = FlowerPicture(
            url: url,
            padding: const EdgeInsets.all(10),
          );
          return node.height?.fixed == null && node.aspectRatio == null
              ? AspectRatio(aspectRatio: 1, child: flower)
              : flower;
        }
        // 129.1 Growing slowly in a slider's open slide (Ken Burns).
        // 130.61 In black and white with `tone` mono.
        final image = StudioKenBurns.wrap(
          context,
          studioToned(
            node,
            AppNetworkImage(
              url: url,
              seed: node.id.hashCode,
              fit: node.contain ? BoxFit.contain : BoxFit.cover,
              width: double.infinity,
              height: node.height?.fixed,
              clearPlaceholder: node.contain,
            ),
          ),
        );
        final overlay = _overlayOf(node);
        final scrim = node.scrim;
        final shown = overlay == null && scrim == null
            ? image
            : Stack(
                fit: StackFit.passthrough,
                children: [
                  image,
                  if (overlay != null)
                    Positioned.fill(
                      child: ColoredBox(
                        key: ValueKey('studio-overlay-${node.id}'),
                        color: overlay,
                      ),
                    ),
                  // 128 The shade for the words on it.
                  if (scrim != null) studioScrimLayer(node, scrim),
                ],
              );
        if (node.height?.fixed == null && node.aspectRatio == null) {
          return AspectRatio(aspectRatio: 16 / 9, child: shown);
        }
        return shown;
      case StudioNodeType.icon:
        // 128 Without its own colour, the colour of what holds it (the
        // dark ink of a white "Now" pill, by night too).
        // 313 The cart's count in place of its bag, once it has some.
        if (node.cartCount) {
          final count = ref.watch(cartCountProvider);
          if (count > 0) {
            return Text(
              count > 99 ? '99+' : '$count',
              textScaler: TextScaler.noScaling,
              style: TextStyle(
                fontSize: node.iconSize * 0.8,
                height: 1.2,
                fontWeight: FontWeight.w700,
                color: color ?? _StudioInk.of(context) ?? p.text,
              ),
            );
          }
        }
        final symbol = symbolByName(node.icon);
        final glyph = AppIcon(
          symbol,
          size: node.iconSize,
          color: color ?? _StudioInk.of(context) ?? p.text,
        );
        // 258 Turned round right to left when the owner asks, unless it
        // already turns itself.
        return node.mirror &&
                Directionality.of(context) == TextDirection.rtl &&
                !AppIcon.turnsRightToLeft(symbol)
            ? Transform.flip(flipX: true, child: glyph)
            : glyph;
      case StudioNodeType.items:
        // 112.4 What this person opened lately comes from this phone.
        final entries = node.recent
            ? ref.watch(recentlyViewedProvider).take(30).toList()
            : node.items;
        // 313 Shown off on a stage, or as a flower to turn.
        if (node.showcase != null) {
          return StudioShowcaseView(
            node: node,
            scope: scope,
            title: node.title,
            style: _textStyle(ref, color),
            color: color,
          );
        }
        if (node.card == null) {
          final block = PageBlockView(
            block: _itemsBlock(node, entries),
            pageSlug: scope.pageSlug,
          );
          // 131 How the cards show a product's sale.
          final badge = node.commerce?.saleBadge;
          return badge == null
              ? block
              : SaleBadgeScope(badge: badge, child: block);
        }
        return _CustomCards(node: node, scope: scope, entries: entries);
      case StudioNodeType.learning:
        return StudioLearningCard(
          section: node.learning!,
          color: color,
          title: node.title,
          dark: scope.dark,
          style: node.learningStyle,
          days: node.learningDays,
          ownPicture: node.imageBackgroundUrl != null,
          plate: parseHexColor(
            scope.dark
                ? (node.darkBackground ?? node.background)
                : node.background,
          ),
          // 258 The panel's button words and colours.
          button: node.text,
          accent: parseHexColor(
            scope.dark
                ? (node.learningDarkAccent ?? node.learningAccent)
                : node.learningAccent,
          ),
          tint: parseHexColor(
            scope.dark
                ? (node.learningDarkTint ?? node.learningTint)
                : node.learningTint,
          ),
          idle: parseHexColor(
            scope.dark
                ? (node.learningDarkIdle ?? node.learningIdle)
                : node.learningIdle,
          ),
        );
      case StudioNodeType.liveStatus:
        final source = node.liveStatus;
        // 130 In one of the live cards' premium looks.
        if (node.liveLook case final look? when source != null) {
          final facts = watchLiveLookOrder(context, ref, source);
          if (facts == null) return const SizedBox.shrink();
          return StudioLiveLookCard(
            node: node,
            style: look,
            facts: facts,
            color: color,
          );
        }
        final order = source == null
            ? null
            : watchLiveOrder(context, ref, source);
        if (order == null) return const SizedBox.shrink();
        return StudioLiveStatusCard(node: node, order: order, color: color);
      // 128 The covers are drawn whole by StudioCoverView (build), the live
      // elements from the person's own shipment, ride, taxis and name.
      case StudioNodeType.photoHero || StudioNodeType.mapHeader:
        return const SizedBox.shrink();
      case StudioNodeType.tracking:
        // 178 The person's ride follows its stages while it is on screen.
        return node.tracking?.kind == StudioTrackingKind.ride
            ? ActiveRideFollower(child: StudioTrackingView(node: node))
            : StudioTrackingView(node: node);
      case StudioNodeType.greeting:
        return StudioGreetingView(node: node);
      case StudioNodeType.school:
        return StudioSchoolPart(
          section: node.school!,
          color: color,
          text: _text(context),
          dark: scope.dark,
        );
      case StudioNodeType.market:
        final market = node.market;
        if (market == null) return const SizedBox.shrink();
        return MarketSectionView(node: node, market: market, color: color);
      // 129 Premium motion & media.
      case StudioNodeType.stories:
        return StudioStoriesRow(node: node, scope: scope);
      case StudioNodeType.marquee:
        return StudioMarquee(node: node, color: color);
      case StudioNodeType.gallery:
        return StudioGallery(node: node);
      case StudioNodeType.beforeAfter:
        return StudioBeforeAfter(node: node);
      case StudioNodeType.segments:
        return StudioSegments(node: node, color: color);
      // Drawn by [StudioMediaCover] in [build].
      case StudioNodeType.videoHero || StudioNodeType.parallaxBanner:
        return const SizedBox.shrink();
      case StudioNodeType.coupon:
        // 131 A ticket or glass, and the shop's coupon it shows.
        final commerce = node.commerce;
        if (commerce != null && commerce.couponLook != CouponLook.classic) {
          return StudioCouponLook(
            code: node.code ?? '',
            look: commerce.couponLook,
            color: color ?? p.primary,
            radius: node.radius > 0 ? node.radius : 16,
            offer: commerce.couponOffer,
          );
        }
        return _StudioCoupon(
          code: node.code ?? '',
          color: color ?? p.primary,
          radius: node.radius > 0 ? node.radius : 12,
        );
      // 131 The flash sale: was and now, the countdown and the stock bar.
      case StudioNodeType.flashSale:
        return StudioFlashSale(node: node, title: _text(context), color: color);
      case StudioNodeType.categories
          when node.categoriesStyle == CategoriesStyle.rows:
        // 208 The category menu: every main category a row of cards.
        return StudioCategoryMenuView(node: node, color: color);
      case StudioNodeType.categories:
        return PageBlockView(
          block: _categoriesBlock(node),
          pageSlug: scope.pageSlug,
        );
      case StudioNodeType.sizeChart:
        // 208 The shop's size chart.
        return StudioSizeChart(title: _text(context), color: color);
      // 209 The size finder, the swatches and the quiz.
      case StudioNodeType.sizeFinder:
        return StudioSizeFinder(
          node: node,
          title: _text(context),
          color: color,
        );
      case StudioNodeType.swatches:
        return StudioSwatches(node: node, title: _text(context), color: color);
      case StudioNodeType.quiz:
        return StudioQuiz(node: node, title: _text(context), color: color);
      case StudioNodeType.deliverySlots:
        // 210 The shop's next delivery days and times, kept for the checkout.
        return StudioDeliverySlotsView(
          node: node,
          color: color,
          accent: parseHexColor(
            scope.dark
                ? (node.darkBorderColor ?? node.borderColor)
                : node.borderColor,
          ),
        );
      case StudioNodeType.giftSentence:
        // 313 Who the flowers are for, what they say, where and when.
        return StudioGiftSentenceView(
          node: node,
          style: _textStyle(ref, color),
          color: color,
          accent: parseHexColor(
            scope.dark
                ? (node.darkBorderColor ?? node.borderColor)
                : node.borderColor,
          ),
          surface: parseHexColor(
            scope.dark
                ? (node.darkBackground ?? node.background)
                : node.background,
          ),
        );
      case StudioNodeType.specTable:
      case StudioNodeType.compare:
      case StudioNodeType.specFilter:
      case StudioNodeType.tradeIn:
      case StudioNodeType.pcBuilder:
        // 211 An electronics shop's parts.
        return StudioTechView(
          node: node,
          title: _text(context),
          color: color,
          boxed: _boxed,
        );
      case StudioNodeType.listingFilters:
        // 212 The shop's listing filters.
        return StudioListingFilters(title: _text(context), color: color);
      case StudioNodeType.boutiques:
        // 289 The store's boutiques.
        return StudioBoutiquesView(
          options: node.boutiques ?? const StudioBoutiques(),
          title: _text(context),
          color: color,
        );
      case StudioNodeType.spinWheel:
        // 289.15 The shop's spin wheel's banner.
        return StudioWheelBanner(title: _text(context), color: color);
      case StudioNodeType.lookScene:
        // 311 Under a header lying over it, its top is the header's too.
        return StudioLookScene(
          node: node,
          scope: scope,
          style: _textStyle(ref, color),
          topInset: scope.bleedId == node.id ? scope.topInset : 0,
        );
      case StudioNodeType.liveShopping:
        // 289.17 The shop's live shopping's banner.
        return StudioLiveBanner(title: _text(context), color: color);
      case StudioNodeType.productGallery ||
          StudioNodeType.productTitle ||
          StudioNodeType.productPrice ||
          StudioNodeType.productVariants ||
          StudioNodeType.productQuantity ||
          StudioNodeType.productBuy ||
          StudioNodeType.productDescription ||
          StudioNodeType.productSpecs ||
          StudioNodeType.productReviews ||
          StudioNodeType.productRelated ||
          StudioNodeType.productDelivery:
        // 228 The product page's elements, bound to the product open.
        return StudioProductView(
          node: node,
          scope: scope,
          style: _textStyle(ref, color),
          color: color,
        );
      case StudioNodeType.video:
        final url = node.videoUrl;
        if (url == null) return const SizedBox.shrink();
        return PageBlockView(
          block: VideoBlock(id: node.id, url: url),
          pageSlug: scope.pageSlug,
        );
      case StudioNodeType.form:
        return PageBlockView(block: node.form!, pageSlug: scope.pageSlug);
      case StudioNodeType.map:
        final place = node.map;
        if (place == null) return const SizedBox.shrink();
        return PageBlockView(
          block: MapBlock(
            id: node.id,
            latitude: place.lat,
            longitude: place.lng,
            name: place.label,
          ),
          pageSlug: scope.pageSlug,
        );
      case StudioNodeType.ratings:
        return _Ratings(node: node, color: color, align: node.textAlign);
      case StudioNodeType.search:
        return PageBlockView(
          block: _searchBlock(node, node.text ?? context.l10n.headerSearch),
          pageSlug: scope.pageSlug,
        );
      case StudioNodeType.divider:
        return Divider(
          height: math.max(1, node.borderWidth),
          thickness: math.max(1, node.borderWidth),
          color: color ?? parseHexColor(node.borderColor) ?? p.divider,
        );
      // 129.11–129.20 The premium elements (premium/studio_premium.dart); a
      // profile card's own elements under the person, as a column.
      case StudioNodeType.testimonials ||
          StudioNodeType.pricing ||
          StudioNodeType.stats ||
          StudioNodeType.progress ||
          StudioNodeType.timeline ||
          StudioNodeType.bento ||
          StudioNodeType.badgeText ||
          StudioNodeType.ctaBar ||
          StudioNodeType.profileCard:
        final inner = node.type == StudioNodeType.profileCard
            ? StudioNode(
                id: '${node.id}-inner',
                type: StudioNodeType.column,
                children: node.children,
                gap: node.gap,
                align: node.align,
                cross: node.cross,
              )
            : null;
        return studioPremiumContent(
              node,
              dark: scope.dark,
              front: inner == null || inner.children.isEmpty
                  ? null
                  : StudioNodeView(node: inner, scope: scope, parent: node),
            ) ??
            const SizedBox.shrink();
    }
  }

  /// Rows, columns, layers and grids.
  Widget _layout(BuildContext context, WidgetRef ref) {
    final all = node.children;
    // 164 A list's heading goes with a list not shown (shownChildren).
    final kids = shownChildren([
      for (final (i, child) in all.indexed)
        // 171 The heading of a journey without an order goes with it.
        if (!(isJourneyHeading(child, all.elementAtOrNull(i + 1)) &&
            !shows(all[i + 1], ref)))
          child,
    ], ref);
    if (kids.isEmpty) return const SizedBox.shrink();
    final inner = node.font?.uppercase == true ? scope.inCapitals() : scope;
    Widget view(StudioNode child) =>
        StudioNodeView(node: child, scope: inner, parent: node);
    switch (node.type) {
      case StudioNodeType.stack:
        return Stack(
          alignment: _stackAlign(node.cross),
          children: [
            for (final (i, child) in kids.indexed)
              // 112.4 A spot on a picture: its own point at the same share
              // of it sits at its place.
              if (child.place case final place?)
                Positioned.fill(
                  child: Align(
                    key: ValueKey('studio-place-${child.id}'),
                    alignment: AlignmentDirectional(
                      place.x / 50 - 1,
                      place.y / 50 - 1,
                    ),
                    child: view(child),
                  ),
                )
              else if (i > 0 &&
                  child.width?.fill != false &&
                  child.height?.fill == true)
                Positioned.fill(child: view(child))
              else
                Align(
                  alignment: _stackAlign(child.selfAlign ?? node.cross),
                  widthFactor: 1,
                  heightFactor: 1,
                  child: view(child),
                ),
          ],
        );
      case StudioNodeType.grid:
        final columns = node.columns;
        final rows = <Widget>[];
        for (var i = 0; i < kids.length; i += columns) {
          final cells = kids.sublist(i, math.min(i + columns, kids.length));
          rows.add(
            IntrinsicHeight(
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  for (var c = 0; c < columns; c++) ...[
                    if (c > 0) SizedBox(width: node.gap),
                    Expanded(
                      child: c < cells.length
                          ? view(cells[c])
                          : const SizedBox.shrink(),
                    ),
                  ],
                ],
              ),
            ),
          );
        }
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            for (final (i, row) in rows.indexed) ...[
              if (i > 0) SizedBox(height: node.gap),
              row,
            ],
          ],
        );
      case StudioNodeType.row when node.scroll:
        // 107.2 Scrolls sideways: each child keeps its own width.
        final tall =
            node.cross == StudioCross.stretch ||
            kids.any((k) => k.height?.fill == true);
        final strip = Row(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: tall
              ? CrossAxisAlignment.stretch
              : _cross(node.cross),
          children: _spaced([
            for (final child in kids)
              _selfAlign(child, view(child), Axis.vertical, tall),
          ], horizontal: true),
        );
        return SingleChildScrollView(
          key: ValueKey('studio-scroll-${node.id}'),
          scrollDirection: Axis.horizontal,
          child: tall && node.height?.fixed == null
              ? IntrinsicHeight(child: strip)
              : strip,
        );
      // 179 A row of buttons only (a hero's "Meet the teachers" and
      // "Browse courses"): as designed when they fit; at a larger text, or
      // on a narrow phone, the last ones go to a second line instead of
      // running past the screen (studioButtonsWrap).
      case StudioNodeType.row when studioButtonsWrap(node, kids):
        return Wrap(
          key: ValueKey('studio-buttons-${node.id}'),
          spacing: node.gap,
          runSpacing: node.gap > 0 ? node.gap : 8,
          alignment: switch (node.align) {
            StudioAlign.center => WrapAlignment.center,
            StudioAlign.end => WrapAlignment.end,
            _ => WrapAlignment.start,
          },
          crossAxisAlignment: switch (node.cross) {
            StudioCross.start => WrapCrossAlignment.start,
            StudioCross.end => WrapCrossAlignment.end,
            _ => WrapCrossAlignment.center,
          },
          children: [for (final child in kids) view(child)],
        );
      case StudioNodeType.row:
        final stretch =
            node.cross == StudioCross.stretch ||
            kids.any((k) => k.height?.fill == true);
        // 163 Of the texts that show something here: a card's was-price
        // with no sale draws nothing, and can't give way for its price.
        final givesWay = studioTextGivingWay([
          for (final k in kids)
            if (!_boundEmpty(k)) k,
        ]);
        // 179 Beside what fills the row, a text (a card's price) is never
        // wider than the row: as it is when it fits, scaled down to the
        // row's width at a larger text (studioCappedText).
        final fills = kids.any((k) => k.width?.fill == true);
        final gaps =
            node.gap > 0 &&
                node.align != StudioAlign.between &&
                node.align != StudioAlign.around
            ? node.gap * (kids.length - 1)
            : 0.0;
        // 299.15 Hugging, as wide as what it holds, as Studio's canvas draws
        // it (Lamha's fares in the middle under their class, Velours' small
        // labels); 150 in a layer it still spans it.
        final hugs =
            node.width?.hug == true && parent?.type != StudioNodeType.stack;
        final row = Row(
          mainAxisSize: hugs ? MainAxisSize.min : MainAxisSize.max,
          mainAxisAlignment: _main(node.align),
          crossAxisAlignment: stretch
              ? CrossAxisAlignment.stretch
              : _cross(node.cross),
          children: _spaced([
            for (final child in kids)
              if (child.width?.fill == true)
                Expanded(
                  child: _selfAlign(child, view(child), Axis.vertical, stretch),
                )
              // 128.8 In a row where nothing fills, a text cut to its lines
              // gives way to what follows it (a teacher's name before the
              // rating), never overflowing; 128.10 only the row's one such
              // text (studioTextGivingWay).
              else if (identical(child, givesWay))
                Flexible(
                  child: _selfAlign(child, view(child), Axis.vertical, stretch),
                )
              else if (fills && studioCappedText(child))
                _RowCap(
                  reserve: gaps,
                  child: FittedBox(
                    fit: BoxFit.scaleDown,
                    alignment: AlignmentDirectional.centerStart,
                    child: _selfAlign(
                      child,
                      view(child),
                      Axis.vertical,
                      stretch,
                    ),
                  ),
                )
              else
                _selfAlign(child, view(child), Axis.vertical, stretch),
          ], horizontal: true),
        );
        // Stretching to the tallest needs the row's height first.
        final laid = stretch && node.height?.fixed == null
            ? IntrinsicHeight(child: row)
            : givesWay == null && studioScalesToFit(node, hugs: hugs)
            // 178 A row of words at its own width (a fare's "from ₺" and
            // its number) smaller when a larger text size would run it past
            // its card, as designed whenever it fits.
            ? FittedBox(
                key: ValueKey('studio-fit-${node.id}'),
                fit: BoxFit.scaleDown,
                alignment: AlignmentDirectional.centerStart,
                child: row,
              )
            : row;
        // 128.10 In a row of unbounded width (one inside another row) the
        // text has no room to give way in: the row at its own width there.
        return givesWay == null ? laid : _BoundedWidth(child: laid);
      default:
        // A column; its height is set when it's fixed, so children can fill it.
        final bounded = node.height?.fixed != null;
        final column = Column(
          mainAxisSize: bounded ? MainAxisSize.max : MainAxisSize.min,
          mainAxisAlignment: _main(node.align),
          crossAxisAlignment: _cross(node.cross),
          children: _spaced([
            for (final child in kids)
              if (bounded && child.height?.fill == true)
                Expanded(child: _selfAlign(child, view(child), Axis.horizontal))
              else
                _selfAlign(child, view(child), Axis.horizontal),
          ], horizontal: false),
        );
        // 174.3 Stretching its elements across needs a width: in a row (or
        // anything else of unbounded width) a column left on Auto or Hug is
        // as wide as what it holds, as Studio's canvas draws it (a flex
        // item's own width). Without this a double-clicked corner, which
        // puts a column back on Auto, made the whole row disappear in the
        // app (Leqaa's "Collections" heading and its "Shop all").
        return node.cross == StudioCross.stretch
            ? _BoundedWidth(child: column)
            : column;
    }
  }

  /// Whether [child] is a text bound to what this card's entry hasn't (it
  /// draws nothing).
  bool _boundEmpty(StudioNode child) =>
      scope.entry != null &&
      child.type == StudioNodeType.text &&
      child.bind != null &&
      child.bind != StudioBind.image &&
      (studioOwnText(child, scope) ?? '').trim().isEmpty;

  /// An element across its parent: its own alignment, else hugging its
  /// content when its size across says so.
  Widget _selfAlign(
    StudioNode child,
    Widget view,
    Axis across, [
    bool stretch = true,
  ]) {
    final size = across == Axis.horizontal ? child.width : child.height;
    final self = child.selfAlign;
    if (self == null && (size == null || size.fill)) return view;
    // 299.15 One of a fixed height stands as its row says, as on Studio's
    // canvas: aligned by itself it took all the height there was (Sofra's
    // round buttons over the photo, and the address fell into the title).
    if (self == null && !stretch && size?.fixed != null) return view;
    if (self == StudioCross.stretch) return view;
    final at = self ?? StudioCross.start;
    return Align(
      alignment: across == Axis.horizontal
          ? switch (at) {
              StudioCross.center => AlignmentDirectional.center,
              StudioCross.end => AlignmentDirectional.centerEnd,
              _ => AlignmentDirectional.centerStart,
            }
          : switch (at) {
              StudioCross.center => Alignment.center,
              StudioCross.end => Alignment.bottomCenter,
              _ => Alignment.topCenter,
            },
      widthFactor: across == Axis.vertical ? 1 : null,
      heightFactor: across == Axis.horizontal ? 1 : null,
      child: view,
    );
  }

  List<Widget> _spaced(List<Widget> children, {required bool horizontal}) {
    if (node.gap <= 0 ||
        node.align == StudioAlign.between ||
        node.align == StudioAlign.around) {
      return children;
    }
    return [
      for (final (i, child) in children.indexed) ...[
        if (i > 0)
          SizedBox(
            width: horizontal ? node.gap : null,
            height: horizontal ? null : node.gap,
          ),
        child,
      ],
    ];
  }
}

ItemsBlock _itemsBlock(StudioNode node, [List<PageItem>? entries]) =>
    ItemsBlock(
      id: node.id,
      // 112.4 A list's own title (what was seen lately), hidden with it.
      title: node.title,
      source: node.source,
      layout: node.layout,
      items: entries ?? node.items,
    );

CategoriesBlock _categoriesBlock(StudioNode node) => CategoriesBlock(
  id: node.id,
  source: node.source,
  categories: node.categories,
  style: node.categoriesStyle,
  columns: node.columns,
);

SearchBlock _searchBlock(StudioNode node, String placeholder) =>
    SearchBlock(id: node.id, source: node.source, placeholder: placeholder);

EdgeInsetsDirectional? _insets(StudioSides? s) {
  if (s == null) return null;
  if (s.top == 0 && s.end == 0 && s.bottom == 0 && s.start == 0) return null;
  return EdgeInsetsDirectional.fromSTEB(s.start, s.top, s.end, s.bottom);
}

LinearGradient _linear(StudioGradient g, Color? fallback) {
  final from = parseHexColor(g.from) ?? fallback ?? Colors.transparent;
  final to = parseHexColor(g.to) ?? from;
  // CSS angles: 0 points up, 90 to the right, 180 down.
  final radians = (g.angle - 90) * math.pi / 180;
  final dx = math.cos(radians);
  final dy = math.sin(radians);
  return LinearGradient(
    begin: Alignment(-dx, -dy),
    end: Alignment(dx, dy),
    colors: [from, to],
  );
}

/// 107.2 Each corner on its own, else [StudioNode.radius] for all four.
BorderRadiusGeometry _radiusOf(StudioNode node) {
  final k = node.corners;
  if (k == null) return BorderRadius.circular(node.radius);
  return BorderRadiusDirectional.only(
    topStart: Radius.circular(k.topStart),
    topEnd: Radius.circular(k.topEnd),
    bottomEnd: Radius.circular(k.bottomEnd),
    bottomStart: Radius.circular(k.bottomStart),
  );
}

/// 107.2 The colour over the element's picture, with its strength.
Color? _overlayOf(StudioNode node) {
  final o = node.overlay;
  if (o == null || o.opacity <= 0) return null;
  return parseHexColor(o.color)?.withValues(alpha: o.opacity);
}

/// Underlined, struck through (107.2), both or neither.
TextDecoration? _decoration(StudioFont? font) {
  final lines = [
    if (font?.underline == true) TextDecoration.underline,
    if (font?.strike == true) TextDecoration.lineThrough,
  ];
  return lines.isEmpty ? null : TextDecoration.combine(lines);
}

List<BoxShadow>? _shadow(
  StudioShadow shadow, {
  bool dark = false,
}) => switch (shadow) {
  StudioShadow.none => null,
  StudioShadow.light => const [
    BoxShadow(color: Color(0x1A0E0D24), blurRadius: 6, offset: Offset(0, 2)),
  ],
  StudioShadow.medium => const [
    BoxShadow(color: Color(0x380E0D24), blurRadius: 14, offset: Offset(0, 6)),
  ],
  StudioShadow.strong => const [
    BoxShadow(color: Color(0x4D0E0D24), blurRadius: 30, offset: Offset(0, 14)),
  ],
  // 258 Wide and very light, by day only (Bedo Pro's cards).
  StudioShadow.soft =>
    dark
        ? null
        : const [
            BoxShadow(
              color: Color(0x1A0A2A47),
              blurRadius: 24,
              offset: Offset(0, 10),
              spreadRadius: -12,
            ),
          ],
};

FontWeight? _weight(int? weight) => switch (weight) {
  null => null,
  >= 900 => FontWeight.w900,
  >= 800 => FontWeight.w800,
  >= 700 => FontWeight.w700,
  >= 600 => FontWeight.w600,
  >= 500 => FontWeight.w500,
  >= 400 => FontWeight.w400,
  _ => FontWeight.w300,
};

MainAxisAlignment _main(StudioAlign align) => switch (align) {
  StudioAlign.start => MainAxisAlignment.start,
  StudioAlign.center => MainAxisAlignment.center,
  StudioAlign.end => MainAxisAlignment.end,
  StudioAlign.between => MainAxisAlignment.spaceBetween,
  StudioAlign.around => MainAxisAlignment.spaceAround,
};

CrossAxisAlignment _cross(StudioCross cross) => switch (cross) {
  StudioCross.start => CrossAxisAlignment.start,
  StudioCross.center => CrossAxisAlignment.center,
  StudioCross.end => CrossAxisAlignment.end,
  StudioCross.stretch => CrossAxisAlignment.stretch,
};

AlignmentDirectional _stackAlign(StudioCross cross) => switch (cross) {
  StudioCross.start => AlignmentDirectional.topStart,
  StudioCross.center => AlignmentDirectional.center,
  StudioCross.end => AlignmentDirectional.bottomEnd,
  StudioCross.stretch => AlignmentDirectional.topStart,
};

/// The text [node] shows in [scope]: the entry's for an element bound to
/// it in a card, else its own.
String? studioOwnText(StudioNode node, StudioScope scope) {
  final entry = scope.entry;
  if (entry != null && node.bind != null) {
    return switch (node.bind!) {
      StudioBind.title => entry.title,
      // 227 A product's spec line, each value in its own direction.
      StudioBind.subtitle => switch (entry.subtitle) {
        final line? => specLine(line),
        null => null,
      },
      // 131 A product on sale: its sale price. 161 In the customer's
      // currency when the server sent it (a range's both ends, "From").
      StudioBind.price => entry.shownPrice,
      StudioBind.badge => entry.badge,
      StudioBind.image => null,
      // 128.8 Drawn with its star by [_StudioRating]; none, nothing.
      StudioBind.rating => entry.rating?.toStringAsFixed(1),
      // 131 The share off and the price before it; nothing when not on sale.
      StudioBind.sale => switch (entry.sale) {
        // 161 Its number and percent the right way round in Arabic.
        final sale? => percentText(currentL10n.saleOff(sale.percentOff)),
        null => '',
      },
      StudioBind.wasPrice => entry.sale?.wasFormatted ?? '',
      // 258 B Its category's name; "Enrolled" when the student is.
      StudioBind.tag => entry.tag ?? '',
      StudioBind.enrolled => entry.enrolled ? currentL10n.enrolled : '',
      StudioBind.line => entry.line ?? '',
      // 289.14 Its offer in the app's language; nothing without one.
      StudioBind.offer => switch (entry.offer) {
        final offer? =>
          offer.free
              ? currentL10n.offerBuyGetFree(offer.buy, offer.getCount)
              : percentText(
                  currentL10n.offerBuyGetPercent(
                    offer.buy,
                    offer.getCount,
                    offer.percent,
                  ),
                ),
        null => '',
      },
      // 289.16 Its group price ("Group price ₺350"); nothing without one.
      StudioBind.groupPrice => switch (entry.groupDeal) {
        final deal? => currentL10n.groupPricePill(deal.price),
        null => '',
      },
    };
  }
  return node.text;
}

/// 128.10 The one text in a row that gives way to what follows it: the
/// row's only text cut to its lines without a width of its own, when
/// nothing in the row fills it (Studio's canvas: components/studio/
/// view.tsx `textGivingWay`). None such, none does and the row is as
/// before. 163 With two or more, the last gives way (a price's was-price
/// after it, on a card of a fixed width): before, none did and the row ran
/// past the card at a larger text size. As before whenever the row fits.
/// 179 Whether a row is drawn as a row of buttons that may wrap: two or
/// more buttons and nothing else, none filling the row or set to its own
/// place across it, laid from its start, middle or end (a row spreading
/// them apart stays a row, and one stretching them too, unless each has
/// its own height, which stretching doesn't change).
bool studioButtonsWrap(StudioNode row, List<StudioNode> kids) =>
    kids.length >= 2 &&
    !row.scroll &&
    (row.cross != StudioCross.stretch ||
        kids.every((k) => k.height?.fixed != null)) &&
    (row.align == StudioAlign.start ||
        row.align == StudioAlign.center ||
        row.align == StudioAlign.end) &&
    kids.every(
      (k) =>
          k.type == StudioNodeType.button &&
          k.width?.fill != true &&
          k.height?.fill != true &&
          k.selfAlign == null &&
          k.place == null,
    );

StudioNode? studioTextGivingWay(List<StudioNode> kids) {
  if (kids.any((k) => k.width?.fill == true)) return null;
  final texts = [
    for (final k in kids)
      if (k.type == StudioNodeType.text &&
          k.maxLines != null &&
          k.width?.fixed == null)
        k,
  ];
  return texts.lastOrNull;
}

/// 179 Whether [child], in a row where another child fills, is a text
/// kept at most as wide as the row ([_RowCap]): a text of its own width
/// (a card's price beside its title), not one with a set width.
bool studioCappedText(StudioNode child) =>
    child.type == StudioNodeType.text &&
    child.width?.fill != true &&
    child.width?.fixed == null;

/// 179 A row's child at most as wide as the row, less [reserve] (its
/// gaps): a row lays out what doesn't fill at any width, so a long price
/// at a large text ran past the card's label. As it is whenever it fits.
class _RowCap extends SingleChildRenderObjectWidget {
  const _RowCap({required this.reserve, required Widget super.child});

  final double reserve;

  @override
  RenderObject createRenderObject(BuildContext context) =>
      _RenderRowCap(reserve);

  @override
  void updateRenderObject(BuildContext context, _RenderRowCap renderObject) =>
      renderObject.reserve = reserve;
}

class _RenderRowCap extends RenderProxyBox {
  _RenderRowCap(this._reserve);

  double _reserve;
  set reserve(double value) {
    if (value == _reserve) return;
    _reserve = value;
    markNeedsLayout();
  }

  BoxConstraints _inner(BoxConstraints constraints) {
    final row = parent;
    if (row is! RenderFlex ||
        row.direction != Axis.horizontal ||
        !row.constraints.hasBoundedWidth) {
      return constraints;
    }
    final cap = math.max(0.0, row.constraints.maxWidth - _reserve);
    if (cap >= constraints.maxWidth) return constraints;
    return BoxConstraints(
      minWidth: math.min(constraints.minWidth, cap),
      maxWidth: cap,
      minHeight: constraints.minHeight,
      maxHeight: constraints.maxHeight,
    );
  }

  @override
  Size computeDryLayout(covariant BoxConstraints constraints) {
    final child = this.child;
    if (child == null) return constraints.smallest;
    return child.getDryLayout(_inner(constraints));
  }

  @override
  void performLayout() {
    final child = this.child;
    if (child == null) {
      size = constraints.smallest;
      return;
    }
    child.layout(_inner(constraints), parentUsesSize: true);
    size = constraints.constrain(child.size);
  }
}

/// 128.10 What it holds at its own width when the width around it is
/// unbounded (a row inside another row), so a [Flexible] in it has a bound;
/// within a bounded width, as given. Unlike a LayoutBuilder it answers its
/// intrinsic sizes (a row in a grid's or a card's IntrinsicHeight).
class _BoundedWidth extends SingleChildRenderObjectWidget {
  const _BoundedWidth({required Widget super.child});

  @override
  RenderObject createRenderObject(BuildContext context) =>
      _RenderBoundedWidth();
}

class _RenderBoundedWidth extends RenderProxyBox {
  BoxConstraints _inner(BoxConstraints constraints) {
    if (constraints.hasBoundedWidth || child == null) return constraints;
    final natural = child!.getMaxIntrinsicWidth(constraints.maxHeight);
    return constraints.copyWith(
      maxWidth: math.max(natural, constraints.minWidth),
    );
  }

  @override
  Size computeDryLayout(covariant BoxConstraints constraints) {
    final child = this.child;
    if (child == null) return constraints.smallest;
    return constraints.constrain(child.getDryLayout(_inner(constraints)));
  }

  @override
  void performLayout() {
    final child = this.child;
    if (child == null) {
      size = constraints.smallest;
      return;
    }
    child.layout(_inner(constraints), parentUsesSize: true);
    size = constraints.constrain(child.size);
  }
}

// ------------------------------------------------------------ Lists, stars

/// A list whose card the owner designed: the card for each entry, its
/// bound elements filled from the entry; a tap opens the entry.
class _CustomCards extends ConsumerWidget {
  const _CustomCards({
    required this.node,
    required this.scope,
    required this.entries,
  });

  final StudioNode node;
  final StudioScope scope;

  /// The list's entries (112.4 or what this person opened lately).
  final List<PageItem> entries;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final card = node.card!;
    Widget cardOf(PageItem entry) => StudioNodeView(
      key: ValueKey('studio-card-${node.id}-${entry.id}'),
      node: card,
      scope: scope.withEntry(entry, inListRow: node.layout == ItemsLayout.list),
      parent: null,
    );
    // 193 Leqaa's shops: Add to cart under each product's card.
    final quick = quickAddShown(ref);
    Widget withAdd(PageItem entry, {bool fill = false}) {
      final id = quick && !node.noAdd && entry.source == ItemSource.products
          ? int.tryParse(entry.id)
          : null;
      if (id == null) return cardOf(entry);
      // 313 A round + beside the row.
      if (node.compactAdd && node.layout == ItemsLayout.list) {
        return Row(
          children: [
            Expanded(child: cardOf(entry)),
            const SizedBox(width: 10),
            QuickAddButton(productId: id, compact: true),
          ],
        );
      }
      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: fill ? MainAxisSize.max : MainAxisSize.min,
        children: [
          fill ? Expanded(child: cardOf(entry)) : cardOf(entry),
          const SizedBox(height: 8),
          QuickAddButton(productId: id),
        ],
      );
    }

    final gap = node.gap > 0 ? node.gap : 10.0;
    switch (node.layout) {
      case ItemsLayout.list:
        return Column(
          // 313 Its own height, so one placed in a stack sits at its place.
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            for (final (i, entry) in entries.indexed) ...[
              if (i > 0) SizedBox(height: gap),
              withAdd(entry),
            ],
          ],
        );
      case ItemsLayout.carousel:
        final width = card.width?.fixed ?? 160;
        return SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              for (final (i, entry) in entries.indexed) ...[
                if (i > 0) SizedBox(width: gap),
                SizedBox(width: width, child: withAdd(entry)),
              ],
            ],
          ),
        );
      case ItemsLayout.grid:
        final columns = node.columns;
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            for (var i = 0; i < entries.length; i += columns) ...[
              if (i > 0) SizedBox(height: gap),
              IntrinsicHeight(
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    for (var c = 0; c < columns; c++) ...[
                      if (c > 0) SizedBox(width: gap),
                      Expanded(
                        child: i + c < entries.length
                            ? withAdd(entries[i + c], fill: true)
                            : const SizedBox.shrink(),
                      ),
                    ],
                  ],
                ),
              ),
            ],
          ],
        );
    }
  }
}

class _Ratings extends StatelessWidget {
  const _Ratings({
    required this.node,
    required this.color,
    required this.align,
  });

  final StudioNode node;
  final Color? color;
  final StudioTextAlign align;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final rating = (node.rating ?? 5).clamp(0, 5).toDouble();
    final size = node.font?.size ?? 16;
    final stars = [
      for (var i = 1; i <= 5; i++)
        AppIcon(
          AppIcons.star,
          size: size + 2,
          filled: rating >= i - 0.25,
          color: rating >= i - 0.75 ? p.star : p.textTertiary,
        ),
    ];
    final text = node.text;
    return Semantics(
      label: [context.l10n.ratingOutOfFive(rating.round()), ?text].join(', '),
      excludeSemantics: true,
      child: Row(
        mainAxisAlignment: switch (align) {
          StudioTextAlign.start => MainAxisAlignment.start,
          StudioTextAlign.center => MainAxisAlignment.center,
          StudioTextAlign.end => MainAxisAlignment.end,
        },
        children: [
          ...stars,
          if (text != null && text.isNotEmpty) ...[
            const SizedBox(width: 6),
            Flexible(
              child: Text(
                text,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(color: color, fontSize: size),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

// ------------------------------------------------------------------ Slider

/// Its elements side by side, swiped; one or more at a time, going on by
/// itself when the owner chose so, and where it is shown (112.4): dots
/// under it, a line per slide over its bottom (the open one filling while
/// it waits) or "2 / 5" over its corner. Its height is its own, or (112.4)
/// from its width and shape.
class _StudioSlider extends ConsumerStatefulWidget {
  const _StudioSlider({required this.node, required this.scope});

  final StudioNode node;
  final StudioScope scope;

  @override
  ConsumerState<_StudioSlider> createState() => _StudioSliderState();
}

/// Whether [node] or what it holds shows words (a text or a button).
bool _hasWords(StudioNode node) =>
    node.type == StudioNodeType.text ||
    node.type == StudioNodeType.button ||
    node.children.any(_hasWords);

class _StudioSliderState extends ConsumerState<_StudioSlider>
    with SingleTickerProviderStateMixin {
  late final PageController _controller = PageController(
    viewportFraction: 1 / widget.node.perView,
  );
  Timer? _timer;
  int _page = 0;

  /// Counts the slides' turns, so the open slide's line starts again.
  int _turn = 0;

  /// 177.17 The text size the slider was last drawn at on the screen.
  double? _textScale;

  /// 129.1 The open slide's photo growing slowly (Ken Burns), started again
  /// on each slide.
  late final AnimationController? _zoom = widget.node.kenBurns
      ? AnimationController(
          vsync: this,
          duration: Duration(
            milliseconds: widget.node.autoplay
                ? widget.node.intervalMs + 600
                : 8000,
          ),
        )
      : null;

  @override
  void initState() {
    super.initState();
    _wait();
    _zoomAgain();
  }

  void _zoomAgain() {
    final zoom = _zoom;
    if (zoom == null) return;
    zoom.value = 0;
    if (widget.node.autoplay) {
      zoom.forward();
    } else {
      zoom.repeat(reverse: true);
    }
  }

  /// The next slide after the owner's seconds; a swipe starts them again.
  void _wait() {
    _timer?.cancel();
    if (!widget.node.autoplay) return;
    _timer = Timer.periodic(
      Duration(milliseconds: widget.node.intervalMs),
      (_) => _next(),
    );
  }

  bool get _moving =>
      widget.node.autoplay && !MediaQuery.disableAnimationsOf(context);

  void _next() {
    if (!mounted || !_controller.hasClients) return;
    if (MediaQuery.disableAnimationsOf(context)) return;
    // 129.1 Still while it is off the screen.
    if (!studioOnScreen(context)) return;
    final count = _kids.length;
    if (count < 2) return;
    final next = (_page + 1) % count;
    _controller.animateToPage(
      next,
      duration: const Duration(milliseconds: 450),
      curve: Curves.easeOutCubic,
    );
  }

  List<StudioNode> get _kids => [
    for (final child in widget.node.children)
      if (StudioNodeView.shows(child, ref)) child,
  ];

  @override
  void dispose() {
    _timer?.cancel();
    _controller.dispose();
    _zoom?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final kids = _kids;
    if (kids.isEmpty) return const SizedBox.shrink();
    final node = widget.node;
    final shown = node.dots && kids.length > 1 ? node.indicator : null;
    // 177.17 Off the screen (a page under another, a tab not shown) the
    // slider keeps the text size it was last drawn at, so it is laid out as
    // it was, and takes the new one when it is back: resized there (the text
    // size changed with Leqaa's Home under Settings) it left the list it is
    // in with a semantics node without a place, and the frame threw (181's
    // flings, look B).
    final onScreen = TickerMode.valuesOf(context).enabled;
    final live = MediaQuery.textScalerOf(context);
    final held = _textScale;
    // The system's text size is read when it's used, so what is kept is
    // its factor, not the scaler.
    final drawnScaler = onScreen || held == null
        ? live
        : TextScaler.linear(held);
    if (onScreen || held == null) _textScale = live.scale(1);
    final slider = LayoutBuilder(
      builder: (context, constraints) {
        final ratio = node.aspectRatio;
        final drawn =
            node.height?.fixed ??
            (ratio != null && ratio > 0 && constraints.maxWidth.isFinite
                ? constraints.maxWidth / ratio
                : 180.0);
        // 177 Slides with words grow with a larger text size, as a photo
        // cover does (163.2): an Arabic slide ran 22 points past its
        // slider at 1.3. Pictures alone keep the height drawn.
        final grow = drawnScaler.scale(1);
        // Never past the room a fixed parent gives (Leqaa's hero is a
        // slider in a 520-point stack).
        final room = constraints.maxHeight.isFinite
            ? math.max(drawn, constraints.maxHeight)
            : double.infinity;
        final height = grow > 1 && kids.any(_hasWords)
            ? math.min(drawn * grow, room)
            : drawn;
        final pages = PageView.builder(
          controller: _controller,
          padEnds: false,
          itemCount: kids.length,
          onPageChanged: (i) => setState(() {
            _page = i;
            _turn++;
            _wait();
            _zoomAgain();
          }),
          itemBuilder: (context, i) => Padding(
            padding: EdgeInsetsDirectional.only(
              end: i < kids.length - 1 ? node.gap : 0,
            ),
            // 129.1 The open slide's photo zooms slowly.
            child: StudioKenBurns(
              zoom: i == _page ? _zoom : null,
              child: StudioNodeView(
                node: kids[i],
                scope: widget.scope,
                parent: node,
              ),
            ),
          ),
        );
        return Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            SizedBox(
              height: height,
              child: _counted(switch (shown) {
                StudioIndicator.progress => Stack(
                  children: [
                    Positioned.fill(child: pages),
                    // 129.1 At the top or the foot, as far from it as set.
                    PositionedDirectional(
                      start: 16,
                      end: 16 + node.gap,
                      top: node.indicatorTop ? node.indicatorInset : null,
                      bottom: node.indicatorTop ? null : node.indicatorInset,
                      child: SliderLines(
                        key: ValueKey('studio-lines-${node.id}'),
                        count: kids.length,
                        page: _page,
                        turn: _turn,
                        wait: _moving
                            ? Duration(milliseconds: node.intervalMs)
                            : null,
                        fill:
                            parseHexColor(node.indicatorColor) ?? Colors.white,
                      ),
                    ),
                  ],
                ),
                // 129.1 The dots in a frosted pill over the slides' foot.
                StudioIndicator.pill => Stack(
                  children: [
                    Positioned.fill(child: pages),
                    PositionedDirectional(
                      start: 0,
                      end: node.gap,
                      top: node.indicatorTop ? node.indicatorInset : null,
                      bottom: node.indicatorTop ? null : node.indicatorInset,
                      child: Center(
                        child: StudioSliderPill(
                          key: ValueKey('studio-pill-${node.id}'),
                          count: kids.length,
                          page: _page,
                          color: parseHexColor(node.indicatorColor),
                        ),
                      ),
                    ),
                  ],
                ),
                StudioIndicator.count => Stack(
                  children: [
                    Positioned.fill(child: pages),
                    PositionedDirectional(
                      top: 10,
                      end: 10 + node.gap,
                      child: SliderCount(
                        key: ValueKey('studio-count-${node.id}'),
                        page: _page,
                        count: kids.length,
                      ),
                    ),
                  ],
                ),
                _ => pages,
              }, kids.length),
            ),
            if (shown == StudioIndicator.dots) ...[
              const SizedBox(height: 8),
              _SliderDots(count: kids.length, page: _page),
            ],
          ],
        );
      },
    );
    // Always under its own text size, so the tree keeps its shape.
    return MediaQuery(
      data: MediaQuery.of(context).copyWith(textScaler: drawnScaler),
      child: slider,
    );
  }
}

extension on _StudioSliderState {
  /// 129.1 "1/3" or "01/03" at the end side beside the indicator.
  Widget _counted(Widget slides, int count) {
    final node = widget.node;
    final padded = node.slideCount;
    if (padded == null || count < 2) return slides;
    String n(int i) => padded ? '$i'.padLeft(2, '0') : '$i';
    final at = node.indicatorInset + 18;
    return Stack(
      children: [
        Positioned.fill(child: slides),
        PositionedDirectional(
          end: 16 + node.gap,
          top: node.indicatorTop ? at : null,
          bottom: node.indicatorTop ? null : at,
          child: ExcludeSemantics(
            child: Text(
              '${n(_page + 1)}/${n(count)}',
              key: ValueKey('studio-slide-count-${node.id}'),
              textDirection: TextDirection.ltr,
              style: TextStyle(
                color: parseHexColor(node.indicatorColor) ?? Colors.white,
                fontSize: 12,
                fontWeight: FontWeight.w700,
                letterSpacing: 1,
                fontFeatures: const [FontFeature.tabularFigures()],
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _SliderDots extends StatelessWidget {
  const _SliderDots({required this.count, required this.page});

  final int count;
  final int page;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return ExcludeSemantics(
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          for (var i = 0; i < count; i++)
            AnimatedContainer(
              duration: const Duration(milliseconds: 200),
              margin: const EdgeInsets.symmetric(horizontal: 3),
              width: i == page ? 16 : 6,
              height: 6,
              decoration: BoxDecoration(
                color: i == page ? p.primary : p.border,
                borderRadius: BorderRadius.circular(3),
              ),
            ),
        ],
      ),
    );
  }
}

/// 112.4 A line per slide over the slides: the ones seen full, the open one
/// filling while it waits (full when the slider doesn't move by itself).
class SliderLines extends StatelessWidget {
  const SliderLines({
    super.key,
    required this.count,
    required this.page,
    required this.turn,
    required this.wait,
    this.fill = const Color(0xFFFFFFFF),
  });

  final int count;
  final int page;
  final int turn;
  final Duration? wait;

  /// 129.1 The open and seen slides' lines; missing, white.
  final Color fill;

  @override
  Widget build(BuildContext context) {
    Widget line(double filled) => ClipRRect(
      borderRadius: BorderRadius.circular(2),
      child: SizedBox(
        height: 3,
        child: Stack(
          fit: StackFit.expand,
          children: [
            const ColoredBox(color: Color(0x73FFFFFF)),
            FractionallySizedBox(
              alignment: AlignmentDirectional.centerStart,
              widthFactor: filled,
              child: ColoredBox(color: fill),
            ),
          ],
        ),
      ),
    );
    return ExcludeSemantics(
      child: Row(
        children: [
          for (var i = 0; i < count; i++) ...[
            if (i > 0) const SizedBox(width: 4),
            Expanded(
              child: i == page && wait != null
                  ? TweenAnimationBuilder<double>(
                      key: ValueKey('turn-$turn'),
                      tween: Tween(begin: 0, end: 1),
                      duration: wait!,
                      builder: (context, value, _) => line(value),
                    )
                  : line(i <= page ? 1 : 0),
            ),
          ],
        ],
      ),
    );
  }
}

/// 112.4 "2 / 5" over the slides' corner.
class SliderCount extends StatelessWidget {
  const SliderCount({super.key, required this.page, required this.count});

  final int page;
  final int count;

  @override
  Widget build(BuildContext context) => DecoratedBox(
    decoration: BoxDecoration(
      color: const Color(0x8C0E0D24),
      borderRadius: BorderRadius.circular(999),
    ),
    child: Padding(
      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3),
      child: Text(
        '${page + 1} / $count',
        textDirection: TextDirection.ltr,
        style: const TextStyle(
          color: Colors.white,
          fontSize: 12,
          fontWeight: FontWeight.w700,
          fontFeatures: [FontFeature.tabularFigures()],
        ),
      ),
    ),
  );
}

// ------------------------------------------------------------------ Coupon

/// 112.4 A code in a dashed frame; a tap copies it.
class _StudioCoupon extends StatelessWidget {
  const _StudioCoupon({
    required this.code,
    required this.color,
    required this.radius,
  });

  final String code;
  final Color color;
  final double radius;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final onColor = inkOn(color);
    return Semantics(
      button: true,
      label: '${l10n.copyCode}, $code',
      excludeSemantics: true,
      child: Material(
        type: MaterialType.transparency,
        child: InkWell(
          key: const ValueKey('studio-coupon'),
          borderRadius: BorderRadius.circular(radius),
          onTap: () async {
            await Clipboard.setData(ClipboardData(text: code));
            if (context.mounted) showMessage(context, l10n.codeCopied);
          },
          child: CustomPaint(
            painter: _DashedFrame(color: color, radius: radius),
            child: Padding(
              padding: const EdgeInsetsDirectional.fromSTEB(14, 6, 6, 6),
              child: Row(
                children: [
                  Expanded(
                    child: Text(
                      code,
                      textDirection: TextDirection.ltr,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        color: besideInk(color, context.palette.text),
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                        letterSpacing: 2,
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  DecoratedBox(
                    decoration: BoxDecoration(
                      color: color,
                      borderRadius: BorderRadius.circular(
                        math.max(4, radius - 4),
                      ),
                    ),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 8,
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          AppIcon(AppIcons.copy, size: 16, color: onColor),
                          const SizedBox(width: 4),
                          Text(
                            l10n.copy,
                            style: TextStyle(
                              color: onColor,
                              fontSize: 13,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _DashedFrame extends CustomPainter {
  const _DashedFrame({required this.color, required this.radius});

  final Color color;
  final double radius;

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5;
    final frame = Path()
      ..addRRect(
        RRect.fromRectAndRadius(
          (Offset.zero & size).deflate(0.75),
          Radius.circular(radius),
        ),
      );
    for (final metric in frame.computeMetrics()) {
      for (var at = 0.0; at < metric.length; at += 9) {
        canvas.drawPath(metric.extractPath(at, at + 5), paint);
      }
    }
  }

  @override
  bool shouldRepaint(_DashedFrame old) =>
      old.color != color || old.radius != radius;
}

// ------------------------------------------------------------------ Motion

/// A tappable element; shrinks or bounces while pressed when the owner
/// chose so.
class _Pressable extends StatefulWidget {
  const _Pressable({
    required this.press,
    required this.radius,
    required this.label,
    required this.onTap,
    required this.child,
  });

  final StudioPress press;
  final BorderRadius radius;
  final String? label;
  final VoidCallback onTap;
  final Widget child;

  @override
  State<_Pressable> createState() => _PressableState();
}

class _PressableState extends State<_Pressable> {
  bool _down = false;

  @override
  Widget build(BuildContext context) {
    final still =
        widget.press == StudioPress.none ||
        MediaQuery.disableAnimationsOf(context);
    final scale = !_down || still
        ? 1.0
        : widget.press == StudioPress.shrink
        ? 0.95
        : 0.9;
    return Semantics(
      // 159 Its own node, so its words (or its label) aren't merged into the
      // page around it: a screen reader says "Search, button", not "button".
      container: true,
      button: true,
      label: widget.label,
      child: AnimatedScale(
        scale: scale,
        duration: Duration(
          milliseconds: widget.press == StudioPress.bounce ? 160 : 100,
        ),
        curve: widget.press == StudioPress.bounce
            ? Curves.elasticOut
            : Curves.easeOut,
        child: Material(
          type: MaterialType.transparency,
          child: InkWell(
            borderRadius: widget.radius,
            onTap: widget.onTap,
            onHighlightChanged: (down) => setState(() => _down = down),
            child: widget.child,
          ),
        ),
      ),
    );
  }
}

/// How an element comes in when the page shows, and moves again and again.
class _Moving extends StatefulWidget {
  const _Moving({required this.motion, required this.child});

  final StudioMotion motion;
  final Widget child;

  @override
  State<_Moving> createState() => _MovingState();
}

class _MovingState extends State<_Moving> with TickerProviderStateMixin {
  late final AnimationController _enter = AnimationController(
    vsync: this,
    duration: Duration(milliseconds: widget.motion.durationMs),
    value: widget.motion.enter == StudioEnter.none ? 1 : 0,
  );
  late final AnimationController _loop = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1400),
  );
  Timer? _delay;

  @override
  void initState() {
    super.initState();
    if (widget.motion.loop != StudioLoop.none) _loop.repeat();
  }

  /// 129.8 The entrance plays once, when the element first comes onto the
  /// screen (as the page scrolls to it), after its wait.
  void _shown() {
    if (widget.motion.enter == StudioEnter.none || _delay != null) return;
    _delay = Timer(Duration(milliseconds: widget.motion.delayMs), () {
      if (mounted) _enter.forward();
    });
  }

  @override
  void dispose() {
    _delay?.cancel();
    _enter.dispose();
    _loop.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final rtl = Directionality.of(context) == TextDirection.rtl;
    final moving = AnimatedBuilder(
      animation: Listenable.merge([_enter, _loop]),
      child: widget.child,
      builder: (context, child) {
        final t = Curves.easeOutCubic.transform(_enter.value);
        var dx = 0.0;
        var dy = 0.0;
        var scale = 1.0;
        var opacity = 1.0;
        switch (widget.motion.enter) {
          case StudioEnter.none:
            break;
          case StudioEnter.fade:
            opacity = t;
          case StudioEnter.slideUp:
            opacity = t;
            dy = 24 * (1 - t);
          case StudioEnter.slideDown:
            opacity = t;
            dy = -24 * (1 - t);
          case StudioEnter.slideStart:
            opacity = t;
            dx = (rtl ? 24 : -24) * (1 - t);
          case StudioEnter.slideEnd:
            opacity = t;
            dx = (rtl ? -24 : 24) * (1 - t);
          case StudioEnter.zoom:
            opacity = t;
            scale = 0.85 + 0.15 * t;
        }
        final wave = math.sin(_loop.value * 2 * math.pi);
        switch (widget.motion.loop) {
          case StudioLoop.none:
            break;
          case StudioLoop.pulse:
            scale *= 1 + 0.04 * wave;
          case StudioLoop.float:
            dy += -6 * (wave + 1) / 2;
          case StudioLoop.shake:
            // A short shake, then still for the rest of the loop.
            dx += _loop.value < 0.3
                ? 4 * math.sin(_loop.value / 0.3 * 6 * math.pi)
                : 0;
        }
        return Opacity(
          opacity: opacity.clamp(0, 1),
          child: Transform.translate(
            offset: Offset(dx, dy),
            child: Transform.scale(scale: scale, child: child),
          ),
        );
      },
    );
    if (widget.motion.enter == StudioEnter.none) return moving;
    return StudioFirstShown(onShown: _shown, child: moving);
  }
}

/// 107.3 Questions that open one at a time: each child's `title` is its
/// question, the child its answer.
class _StudioAccordion extends StatefulWidget {
  const _StudioAccordion({
    required this.node,
    required this.kids,
    required this.scope,
  });

  final StudioNode node;
  final List<StudioNode> kids;
  final StudioScope scope;

  @override
  State<_StudioAccordion> createState() => _StudioAccordionState();
}

class _StudioAccordionState extends State<_StudioAccordion> {
  int? _open;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final still = MediaQuery.disableAnimationsOf(context);
    final gap = widget.node.gap;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        for (final (i, child) in widget.kids.indexed) ...[
          if (i > 0 && gap > 0) SizedBox(height: gap),
          DecoratedBox(
            decoration: BoxDecoration(
              border: Border(
                bottom: BorderSide(color: p.divider.withValues(alpha: 0.6)),
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Semantics(
                  button: true,
                  expanded: _open == i,
                  child: InkWell(
                    key: ValueKey('studio-question-${child.id}'),
                    onTap: () => setState(() => _open = _open == i ? null : i),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(vertical: 12),
                      child: Row(
                        children: [
                          Expanded(
                            child: Text(
                              _titleIn(context, child, widget.scope, i),
                              style: const TextStyle(
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ),
                          AnimatedRotation(
                            turns: _open == i ? 0.5 : 0,
                            duration: still
                                ? Duration.zero
                                : const Duration(milliseconds: 200),
                            child: const AppIcon(AppIcons.expand, size: 22),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
                AnimatedSize(
                  duration: still
                      ? Duration.zero
                      : const Duration(milliseconds: 200),
                  alignment: AlignmentDirectional.topStart,
                  child: _open == i
                      ? StudioNodeView(
                          node: child,
                          scope: widget.scope,
                          parent: widget.node,
                        )
                      : const SizedBox(width: double.infinity),
                ),
              ],
            ),
          ),
        ],
      ],
    );
  }
}

/// 107.3 One child at a time under a bar of their `title`s.
class _StudioTabs extends StatefulWidget {
  const _StudioTabs({
    required this.node,
    required this.kids,
    required this.scope,
  });

  final StudioNode node;
  final List<StudioNode> kids;
  final StudioScope scope;

  @override
  State<_StudioTabs> createState() => _StudioTabsState();
}

class _StudioTabsState extends State<_StudioTabs> {
  int _shown = 0;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final shown = _shown.clamp(0, widget.kids.length - 1);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: [
              for (final (i, child) in widget.kids.indexed) ...[
                if (i > 0) const SizedBox(width: 6),
                Semantics(
                  selected: i == shown,
                  button: true,
                  child: Material(
                    color: i == shown
                        ? p.primary
                        : p.text.withValues(alpha: 0.08),
                    borderRadius: BorderRadius.circular(999),
                    child: InkWell(
                      key: ValueKey('studio-tab-${child.id}'),
                      borderRadius: BorderRadius.circular(999),
                      onTap: () => setState(() => _shown = i),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 7,
                        ),
                        child: Text(
                          _titleIn(context, child, widget.scope, i),
                          style: TextStyle(
                            fontSize: 13,
                            fontWeight: i == shown
                                ? FontWeight.w700
                                : FontWeight.w400,
                            color: i == shown ? p.onPrimary : null,
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
        SizedBox(height: widget.node.gap > 0 ? widget.node.gap : 10),
        KeyedSubtree(
          key: ValueKey('studio-tab-panel-${widget.kids[shown].id}'),
          child: StudioNodeView(
            node: widget.kids[shown],
            scope: widget.scope,
            parent: widget.node,
          ),
        ),
      ],
    );
  }
}

/// A child's question or tab name; its place when it has none.
String _titleIn(
  BuildContext context,
  StudioNode child,
  StudioScope scope,
  int i,
) {
  final title = child.title?.trim() ?? '';
  final shown = title.isEmpty ? '${i + 1}' : title;
  return scope.uppercase ? shown.toUpperCaseIn(context) : shown;
}

/// 107.3 Days, hours, minutes and seconds left; the owner's text once the
/// time is up, or nothing.
class _StudioCountdown extends ConsumerStatefulWidget {
  const _StudioCountdown({
    required this.node,
    required this.endsAt,
    required this.endedText,
    required this.align,
  });

  final StudioNode node;
  final DateTime endsAt;
  final String? endedText;
  final TextAlign align;

  @override
  ConsumerState<_StudioCountdown> createState() => _StudioCountdownState();
}

class _StudioCountdownState extends ConsumerState<_StudioCountdown> {
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted) setState(() {});
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final left = widget.endsAt.difference(ref.watch(pageClockProvider)());
    if (left.isNegative || left == Duration.zero) {
      _timer?.cancel();
      final text = widget.endedText?.trim() ?? '';
      if (text.isEmpty) return const SizedBox.shrink();
      return Text(
        text,
        key: ValueKey('studio-countdown-ended-${widget.node.id}'),
        textAlign: widget.align,
      );
    }
    final units = [
      (left.inDays, l10n.countdownDays),
      (left.inHours % 24, l10n.countdownHours),
      (left.inMinutes % 60, l10n.countdownMinutes),
      (left.inSeconds % 60, l10n.countdownSeconds),
    ];
    final ink =
        DefaultTextStyle.of(context).style.color ?? context.palette.text;
    return Semantics(
      label: units.map((u) => '${u.$1} ${u.$2}').join(', '),
      excludeSemantics: true,
      child: Row(
        key: ValueKey('studio-countdown-${widget.node.id}'),
        // Days on the left in every language, like a clock.
        textDirection: TextDirection.ltr,
        children: [
          for (final (i, u) in units.indexed) ...[
            if (i > 0) const SizedBox(width: 8),
            Expanded(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  color: ink.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Padding(
                  padding: const EdgeInsets.symmetric(
                    vertical: 8,
                    horizontal: 4,
                  ),
                  child: Column(
                    children: [
                      FittedBox(
                        fit: BoxFit.scaleDown,
                        child: Text(
                          u.$1.toString().padLeft(2, '0'),
                          style: const TextStyle(
                            fontSize: 24,
                            fontWeight: FontWeight.w800,
                            fontFeatures: [FontFeature.tabularFigures()],
                          ),
                        ),
                      ),
                      Text(
                        u.$2,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 11,
                          color: ink.withValues(alpha: 0.75),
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

/// 128 The colour an element sets for what it holds, for the icons inside
/// it that have none of their own.
class _StudioInk extends InheritedWidget {
  const _StudioInk({required this.color, required super.child});

  final Color color;

  static Color? of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<_StudioInk>()?.color;

  @override
  bool updateShouldNotify(_StudioInk old) => old.color != color;
}

/// 178 What a card of words is made of: rows, columns, texts and icons
/// only, whose sizes Flutter can ask for before laying them out.
bool _wordsOnly(StudioNode node) =>
    const {
      StudioNodeType.row,
      StudioNodeType.column,
      StudioNodeType.text,
      StudioNodeType.icon,
    }.contains(node.type) &&
    node.children.every(_wordsOnly);

/// 178 A row or column of a fixed height that is a card of words
/// ([_wordsOnly]): taller than designed only when its words need it.
bool studioGrowsToFit(StudioNode node) =>
    (node.type == StudioNodeType.row || node.type == StudioNodeType.column) &&
    node.children.isNotEmpty &&
    node.children.every(_wordsOnly);

/// 178 A row of texts and icons at its own width (nothing in it fills it
/// and it has no width of its own), from its start: drawn smaller rather
/// than past what holds it when it doesn't fit.
bool studioScalesToFit(StudioNode node, {bool hugs = false}) =>
    node.type == StudioNodeType.row &&
    (node.width == null || hugs) &&
    (node.align == StudioAlign.start) &&
    node.children.length >= 2 &&
    node.children.every(
      (k) =>
          (k.type == StudioNodeType.text || k.type == StudioNodeType.icon) &&
          k.width == null,
    );

/// 178 [height], or more when what it holds needs more (its smallest
/// height at its width): as designed whenever it fits.
class _AtLeastHeight extends SingleChildRenderObjectWidget {
  const _AtLeastHeight({required this.height, required Widget super.child});

  final double height;

  @override
  RenderObject createRenderObject(BuildContext context) =>
      _RenderAtLeastHeight(height);

  @override
  void updateRenderObject(
    BuildContext context,
    _RenderAtLeastHeight renderObject,
  ) => renderObject.height = height;
}

class _RenderAtLeastHeight extends RenderProxyBox {
  _RenderAtLeastHeight(this._height);

  double _height;
  set height(double value) {
    if (value == _height) return;
    _height = value;
    markNeedsLayout();
  }

  double _heightAt(BoxConstraints constraints) {
    final child = this.child;
    final width = constraints.hasBoundedWidth
        ? constraints.maxWidth
        : (child?.getMaxIntrinsicWidth(double.infinity) ?? 0);
    final needed = child?.getMinIntrinsicHeight(width) ?? 0;
    return constraints.constrainHeight(math.max(_height, needed));
  }

  @override
  double computeMinIntrinsicHeight(double width) =>
      math.max(_height, super.computeMinIntrinsicHeight(width));

  @override
  double computeMaxIntrinsicHeight(double width) =>
      math.max(_height, super.computeMaxIntrinsicHeight(width));

  @override
  Size computeDryLayout(covariant BoxConstraints constraints) {
    final h = _heightAt(constraints);
    final child = this.child;
    if (child == null) return constraints.constrain(Size(0, h));
    return child.getDryLayout(constraints.tighten(height: h));
  }

  @override
  void performLayout() {
    final h = _heightAt(constraints);
    final child = this.child;
    if (child == null) {
      size = constraints.constrain(Size(0, h));
      return;
    }
    child.layout(constraints.tighten(height: h), parentUsesSize: true);
    size = child.size;
  }
}
