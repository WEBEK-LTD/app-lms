import 'boutique_models.dart';
import 'commerce_models.dart';
import 'catalog_models.dart';
import 'json.dart';
import 'learning_models.dart';
import 'money_models.dart';
import 'offer_models.dart';
import 'group_models.dart';
import 'store_models.dart';
import 'studio_live_models.dart';
import 'studio_premium_models.dart';
import 'tech_models.dart';

/// `GET /pages`: the bottom tabs, the side menu and the pages published in
/// the dashboard.
class Navigation {
  const Navigation({
    required this.version,
    required this.tabs,
    required this.pages,
    this.menu = const [],
    this.more = const [],
    this.tabBar,
  });

  /// Tabs whose target the app doesn't know are left out; [usable] says
  /// whether enough remain to replace the built-in tabs.
  factory Navigation.fromJson(Json json) => Navigation(
    version: reqString(json, 'version'),
    tabs: [for (final tab in reqListOf(json, 'tabs', NavTab.tryParse)) ?tab]
        .take(maxTabs)
        .toList(),
    more: [for (final tab in listOf(json, 'more', NavTab.tryParse)) ?tab]
        .take(maxMore)
        .toList(),
    tabBar: json['tab_bar'] is Map
        ? TabBarStyle.fromJson(asJson(json['tab_bar']))
        : null,
    menu: [for (final entry in listOf(json, 'menu', NavTab.tryParse)) ?entry]
        .take(maxMenu)
        .toList(),
    pages: listOf(json, 'pages', PageSummary.fromJson),
  );

  static const minTabs = 2;
  static const maxTabs = 5;
  static const maxMore = 6;
  static const maxMenu = 12;

  final String version;
  final List<NavTab> tabs;

  /// 109 The tabs past the fourth when there are more than five, in the
  /// list the More tab (target `more`) opens.
  final List<NavTab> more;

  /// 109 How the bottom tabs look; null, the template's usual bar.
  final TabBarStyle? tabBar;

  /// 82.5 The side menu, top to bottom; empty, no menu button.
  final List<NavTab> menu;
  final List<PageSummary> pages;

  bool get usable => tabs.length >= minTabs;
}

/// 109 When the tabs' names show under their icons.
enum TabLabels { always, active, never }

/// 119 The bar's designs (`TabBar.design`): the icon in a soft pill over its
/// name, the open tab filled, small quiet names, a dot under the open tab, a
/// line over it, the open tab in a soft bubble.
enum TabBarDesign {
  classic,
  pill,
  minimal,
  dot,
  line,
  bubble,
  // 119 More: a frosted floating bar, a cut for the middle button, the open
  // tab rising in a circle, an outlined pill, a filled square, names only, a
  // dark capsule, a segmented track, a folder's tab, a hanging drop, a glow,
  // a colour for each tab.
  glass,
  notch,
  lift,
  outline,
  square,
  text,
  island,
  segment,
  folder,
  drop,
  glow,
  colours,
  // 128 A floating bar in its own colours, the open tab a filled pill with
  // its name, the others icons only.
  float,
  // 129 A small dock in the middle, icons only, the open tab a filled circle.
  dock,
  // 131.22 Leqaa's petal: a floating bar on a soft wash, the open tab on a
  // petal-cut leaf, the middle tab a raised bloom.
  petal,
  // 258 The ledger (Bedo Pro's): flat on a hairline, a short line in its own
  // colour over the open tab.
  ledger,
}

/// 109 How the bottom tabs look, set by the owner (`TabBar`); a field left
/// out keeps the template's usual look for it.
class TabBarStyle {
  const TabBarStyle({
    this.design,
    this.background,
    this.darkBackground,
    this.active,
    this.inactive,
    this.darkActive,
    this.darkInactive,
    this.indicator,
    this.darkIndicator,
    this.radius = 0,
    this.margin = 0,
    this.font,
    this.labels = TabLabels.always,
    this.center,
    this.avatar = false,
  });

  factory TabBarStyle.fromJson(Json json) => TabBarStyle(
    design: enumOrNull(TabBarDesign.values, json['design']),
    background: _hex(json['background']),
    darkBackground: _hex(json['dark_background']),
    active: _hex(json['active']),
    inactive: _hex(json['inactive']),
    darkActive: _hex(json['dark_active']),
    darkInactive: _hex(json['dark_inactive']),
    indicator: _hex(json['indicator']),
    darkIndicator: _hex(json['dark_indicator']),
    radius: (optInt(json, 'radius') ?? 0).clamp(0, 32).toDouble(),
    margin: (optInt(json, 'margin') ?? 0).clamp(0, 24).toDouble(),
    font: optString(json, 'font'),
    labels: enumOrNull(TabLabels.values, json['labels']) ?? TabLabels.always,
    center: optString(json, 'center'),
    avatar: json['avatar'] == true,
  );

  static String? _hex(Object? value) =>
      value is String && RegExp(r'^#[0-9A-Fa-f]{6}$').hasMatch(value)
      ? value
      : null;

  /// Colours as `#RRGGBB`; null, the template's own.
  final String? background;
  final String? darkBackground;
  final String? active;
  final String? inactive;

  /// 119 In dark mode; null, [active] and [inactive] made readable there.
  final String? darkActive;
  final String? darkInactive;

  /// 258 For the ledger: the line over the open tab, by day and by night.
  final String? indicator;
  final String? darkIndicator;

  /// 119 Null, the template's own design.
  final TabBarDesign? design;

  /// How round the bar's corners are.
  final double radius;

  /// The space around the bar: 0, across the bottom of the screen.
  final double margin;

  /// The names' font family; null, or one the app can't show, the app's.
  final String? font;
  final TabLabels labels;

  /// A tab's id drawn as a round button raised in the middle, when it is
  /// the middle one of three or five.
  final String? center;

  /// 119 The account tab shows the person's photo instead of its icon.
  final bool avatar;
}

class NavTab {
  const NavTab({
    required this.id,
    required this.label,
    required this.icon,
    required this.target,
    this.iconUrl,
  });

  /// Null when the tab's target is an action this app doesn't know.
  static NavTab? tryParse(Json json) {
    final target = PageAction.tryParse(json['target']);
    if (target == null) return null;
    return NavTab(
      id: reqString(json, 'id'),
      label: reqString(json, 'label'),
      icon: reqString(json, 'icon'),
      iconUrl: httpsUrl(json['icon_url']),
      target: target,
    );
  }

  final String id;
  final String label;

  /// A Google Material Symbols (Rounded) name, for example `home`.
  final String icon;

  /// 82.5 The owner's own icon, shown instead of [icon].
  final String? iconUrl;
  final PageAction target;
}

/// 82.5 An https address, or null.
String? httpsUrl(Object? value) =>
    value is String && value.startsWith('https://') ? value : null;

class PageSummary {
  const PageSummary({
    required this.slug,
    required this.title,
    required this.updatedAt,
    this.screen,
  });

  factory PageSummary.fromJson(Json json) => PageSummary(
    slug: reqString(json, 'slug'),
    title: reqString(json, 'title'),
    updatedAt: reqDate(json, 'updated_at'),
    screen: optString(json, 'screen'),
  );

  final String slug;
  final String title;
  final DateTime updatedAt;

  /// 120 The app's screen this Studio page is drawn around, as the API
  /// names it; null for the other pages.
  final String? screen;
}

/// `GET /pages/{slug}`: one page as a list of blocks.
class AppPage {
  const AppPage({
    required this.slug,
    required this.title,
    required this.updatedAt,
    required this.blocks,
    this.showTitle = true,
    this.looks = const {},
    this.background = PageBackground.none,
    this.headerImageUrl,
    this.studio,
  });

  /// Blocks the app doesn't know, or can't read, are skipped.
  factory AppPage.fromJson(Json json) => AppPage(
    slug: reqString(json, 'slug'),
    title: reqString(json, 'title'),
    updatedAt: reqDate(json, 'updated_at'),
    showTitle: boolOr(json, 'show_title', true),
    background: enumFrom(
      PageBackground.values,
      json['background'],
      PageBackground.none,
    ),
    headerImageUrl: httpsUrl(json['header_image_url']),
    blocks: [
      for (final block in reqListOf(json, 'blocks', PageBlock.tryParse)) ?block,
    ],
    looks: _looks(json['blocks']),
    studio: StudioPage.tryParse(json['studio']),
  );

  static Map<String, BlockLook> _looks(Object? blocks) {
    final looks = <String, BlockLook>{};
    for (final raw in blocks is List ? blocks : const []) {
      final look = raw is Map ? BlockLook.tryParse(raw['look']) : null;
      final id = raw is Map ? raw['id'] : null;
      if (look != null && id is String) looks[id] = look;
    }
    return looks;
  }

  final String slug;
  final String title;
  final DateTime updatedAt;
  final bool showTitle;
  final List<PageBlock> blocks;

  /// 103R A page designed in Yallapp Studio: drawn instead of its blocks.
  final StudioPage? studio;

  /// 82.5 Each block's look, by block id; a block without one has none.
  final Map<String, BlockLook> looks;

  /// 99.3 The page's background within the brand.
  final PageBackground background;

  /// 99.3 A picture across the top of the page (https only), under its
  /// title when the title shows.
  final String? headerImageUrl;
}

/// 99.3 The app's usual background, a light wash of the main colour, or
/// the colour of cards.
enum PageBackground { none, tint, surface }

enum BlockBackground { none, tint, primary, secondary, surface }

enum BlockSpacing { none, small, medium, large }

/// 99.3 Where a block's own texts and buttons sit across the page.
enum BlockAlign { start, center, end }

/// 99.3 A block's texts, smaller or larger than the app's usual size.
enum BlockTextSize { small, medium, large }

/// 99.3 The corners of a block's background and pictures: as the app's
/// look has them, square, or round.
enum BlockCorners { app, sharp, round }

/// 99.3 Pictures fill their space (cropped) or show whole.
enum BlockImageFit { cover, contain }

/// 82.5 How a block sits on its page: a background within the app's brand,
/// and the space around it. 99.3 Also where its texts sit, their size, its
/// corners and how its pictures fit.
class BlockLook {
  const BlockLook({
    this.background = BlockBackground.none,
    this.spacing = BlockSpacing.medium,
    this.align = BlockAlign.start,
    this.textSize = BlockTextSize.medium,
    this.corners = BlockCorners.app,
    this.imageFit = BlockImageFit.cover,
  });

  /// Null when it changes nothing: every field as its default.
  static BlockLook? tryParse(Object? value) {
    if (value is! Map) return null;
    final look = BlockLook(
      background: enumFrom(
        BlockBackground.values,
        value['background'],
        BlockBackground.none,
      ),
      spacing: enumFrom(
        BlockSpacing.values,
        value['spacing'],
        BlockSpacing.medium,
      ),
      align: enumFrom(BlockAlign.values, value['align'], BlockAlign.start),
      textSize: enumFrom(
        BlockTextSize.values,
        value['text_size'],
        BlockTextSize.medium,
      ),
      corners: enumFrom(
        BlockCorners.values,
        value['corners'],
        BlockCorners.app,
      ),
      imageFit: enumFrom(
        BlockImageFit.values,
        value['image_fit'],
        BlockImageFit.cover,
      ),
    );
    return look.isDefault ? null : look;
  }

  final BlockBackground background;
  final BlockSpacing spacing;

  /// 99.3 See [BlockAlign], [BlockTextSize], [BlockCorners], [BlockImageFit].
  final BlockAlign align;
  final BlockTextSize textSize;
  final BlockCorners corners;
  final BlockImageFit imageFit;

  /// Whether it changes nothing on the page.
  bool get isDefault =>
      background == BlockBackground.none &&
      spacing == BlockSpacing.medium &&
      align == BlockAlign.start &&
      textSize == BlockTextSize.medium &&
      corners == BlockCorners.app &&
      imageFit == BlockImageFit.cover;
}

/// 109 `more`: the More tab, which opens the tabs past the fourth.
/// 167 `sign_out`: Studio's Sign out element, asked first, then signed out.
enum PageActionType { page, screen, course, item, url, more, signOut }

/// Built-in screens a tab, button or card can open.
enum BuiltInScreen {
  courses,
  myCourses,
  search,
  favorites,
  messages,
  account,
  settings,
  notifications,
  cart,
  orders,
  services,
  appointments,
  articles,
  bookmarks,

  /// 27 A gym's class timetable and membership (Bookings apps).
  classes,
  memberships,

  /// 28 Events & tickets apps.
  events,
  tickets,

  /// 29 Charity & donations apps.
  campaigns,
  myDonations,

  /// 104 Delivery and courier companies.
  sendParcel,
  shipments,
  courier,

  /// 105.1 Food delivery from many restaurants.
  restaurants,
  foodOrders,
  restaurant,

  /// 115 A marketplace's delivery club, with the member's benefits.
  club,

  /// 105.2 Ride hailing.
  ride,
  myRides,
  driver,

  /// 105.3 Academies with many teachers: the teachers and the Teacher tab.
  teachers,
  teacher,

  /// 105.4 Schools: a student's or parent's school, and the teachers'
  /// Classroom.
  school,
  classroom,

  /// 126 Travel: Explore, the hotels' and flights' searches, the trips,
  /// saved hotels and price alerts.
  explore,
  stays,
  flights,
  trips,
  saved,
  priceAlerts,

  /// 235 Community apps: the feed, Q&A, groups, the member's profile and
  /// member-to-member messages (`messages` is the business chat).
  communityFeed,
  communityQuestions,
  communityGroups,
  communityProfile,
  communityMessages,

  /// 260 Car showroom: the cars (all listings), the cars for rent, selling
  /// your car, the saved cars, and the person's rentals, test drives, cars
  /// offered and inquiries.
  showroomCars,
  showroomRent,
  showroomSell,
  showroomSaved,
  myShowroom,

  /// 310 A real estate company: exploring its projects, the search, the
  /// saved homes, and the person's visits and contract.
  realtyHome,
  realtySearch,
  realtySaved,
  myRealty,

  /// 331 A home services company: who is nearest in each trade, the
  /// person's requests, and a professional's own work.
  hsHome,
  hsOrders,
  hsWork,
}

enum OpenIn { inApp, browser }

/// 162 `Action.flow`: Build your bouquet over a store's shop; 211 or the
/// trade-in estimator, or Build your PC; 304 `language`: the app's languages,
/// over its settings.
enum ActionFlow { bouquet, tradeIn, pcBuilder, language }

/// What happens on tap (the contract's `Action`).
class PageAction {
  const PageAction({
    required this.type,
    this.pageSlug,
    this.screen,
    this.categoryId,
    this.teacherId,
    this.courseId,
    this.item,
    this.url,
    this.openIn = OpenIn.inApp,
    this.web,
    this.flow,
  });

  /// Null for a missing action or one whose type this app doesn't know.
  static PageAction? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final type = enumOrNull(PageActionType.values, json['type']);
    if (type == null) return null;
    return PageAction(
      type: type,
      pageSlug: optString(json, 'page_slug'),
      screen: _screenFrom(json['screen']),
      categoryId: _categoryIdFrom(json['category_id']),
      teacherId: _categoryIdFrom(json['teacher_id']),
      courseId: optInt(json, 'course_id'),
      item: ItemRef.tryParse(json['item']),
      url: optString(json, 'url'),
      openIn: enumFromSnake(OpenIn.values, json['open_in'], OpenIn.inApp),
      web: WebPageLook.tryParse(json['web']),
      flow: enumOrNull(ActionFlow.values, json['flow']),
    );
  }

  /// 162 What a store's shop action opens first when the shop has it set
  /// up: Build your bouquet; null: its screen.
  final ActionFlow? flow;

  final PageActionType type;
  final String? pageSlug;

  /// Null when the screen is missing or unknown to this app.
  final BuiltInScreen? screen;

  /// 157 For [screen] (the shop's search): the category of the shop it
  /// opens filtered to (a template's rings, chips and tiles); null for the
  /// whole screen. 165 With the shop's screen (`courses`) too: the shop
  /// opened on this category (a story's button in Dashboard › Stories).
  final int? categoryId;

  /// 179.6 For [screen] (the academy's Teachers): the teacher whose page it
  /// opens (Rawaq's faculty); null for the list.
  final int? teacherId;
  final int? courseId;
  final ItemRef? item;
  final String? url;
  final OpenIn openIn;

  /// 122 How a web page opened in the app shows; null, as it is.
  final WebPageLook? web;
}

/// 157 `Action.category_id`: a positive whole number, as a string or a
/// number; null for anything else.
int? _categoryIdFrom(Object? value) {
  final id = value is int ? value : int.tryParse('${value ?? ''}'.trim());
  return id != null && id > 0 ? id : null;
}

/// 122 `Action.web`: a web page in the app with its site's header and
/// footer hidden, more parts hidden by CSS selectors, and every link kept
/// in the app.
class WebPageLook {
  const WebPageLook({
    this.hideHeader = false,
    this.hideFooter = false,
    this.hide,
    this.linksInside = false,
  });

  static WebPageLook? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final hide = optString(json, 'hide');
    return WebPageLook(
      hideHeader: json['hide_header'] == true,
      hideFooter: json['hide_footer'] == true,
      // The same characters the servers allow: a selector list, nothing more.
      hide: hide != null && _selectors.hasMatch(hide) ? hide : null,
      linksInside: json['links_inside'] == true,
    );
  }

  static final _selectors = RegExp(
    r'''^[A-Za-z0-9\s.#_\-:,>+~*\[\]="'()^$|]{1,300}$''',
  );

  final bool hideHeader;
  final bool hideFooter;
  final String? hide;
  final bool linksInside;

  /// The common places themes keep their header and footer.
  static const headerSelectors =
      'body > header, #masthead, .site-header, header.site-header, '
      '[role="banner"], .elementor-location-header, #header, .main-header, '
      '#wpadminbar';
  static const footerSelectors =
      'body > footer, #colophon, .site-footer, footer.site-footer, '
      '[role="contentinfo"], .elementor-location-footer, #footer, '
      '.main-footer';

  /// The style rules that hide what was chosen; empty for nothing.
  String get css {
    final parts = [
      if (hideHeader) headerSelectors,
      if (hideFooter) footerSelectors,
      ?hide,
    ];
    if (parts.isEmpty) return '';
    final reset = hideHeader ? 'html{margin-top:0!important}' : '';
    return '${parts.join(', ')}{display:none!important}$reset';
  }
}

/// 120 The built-in screen the API calls [wire], or null.
BuiltInScreen? builtInScreenFrom(String? wire) => _screenFrom(wire);

BuiltInScreen? _screenFrom(Object? wire) {
  if (wire is! String) return null;
  for (final screen in BuiltInScreen.values) {
    if (snake(screen) == wire) return screen;
  }
  return null;
}

/// Where a list comes from.
enum ItemSource {
  courses,
  products,
  services,
  posts,
  listings,
  articles,
  events,
  campaigns,

  /// 104 A delivery company's services.
  deliveryServices,

  /// 105.1 A food delivery company's restaurants.
  restaurants,

  /// 105.2 A ride company's vehicle types.
  vehicleTypes,

  /// 105.4 A school's news to the whole school.
  schoolNews,

  /// 113.1 An academy's course bundles.
  bundles,

  /// 126 A travel company's hotels.
  hotels,

  /// 260 A car showroom's cars (each opens the car's page).
  showroomCars,

  /// 310 A real estate company's projects (each opens the project's page).
  realtyProjects,

  /// 331 A home services company's services (each asks for it).
  homeServices,
}

/// An entry from a list source, for `item` actions.
class ItemRef {
  const ItemRef({required this.source, required this.id});

  static ItemRef? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final source = enumOrNull(ItemSource.values, json['source']);
    final id = optString(json, 'id');
    if (source == null || id == null) return null;
    return ItemRef(source: source, id: id);
  }

  final ItemSource source;
  final String id;
}

/// One card in a list block, the same shape for every source.
class PageItem {
  const PageItem({
    required this.source,
    required this.id,
    required this.title,
    this.subtitle,
    this.imageUrl,
    this.priceLabel,
    this.badge,
    this.rating,
    this.favorited = false,
    this.action,
    this.sale,
    this.price,
    this.tag,
    this.enrolled = false,
    this.line,
    this.offer,
    this.groupDeal,
  });

  factory PageItem.fromJson(Json json) => PageItem(
    source: enumOrNull(ItemSource.values, json['source']),
    id: reqString(json, 'id'),
    title: reqString(json, 'title'),
    subtitle: optString(json, 'subtitle'),
    imageUrl: optString(json, 'image_url'),
    priceLabel: optString(json, 'price_label'),
    badge: optString(json, 'badge'),
    rating: switch (optDouble(json, 'rating')) {
      final r? when r > 0 && r <= 5 => r,
      _ => null,
    },
    favorited: boolOr(json, 'favorited', false),
    action: PageAction.tryParse(json['action']),
    sale: ProductSale.tryParse(json['sale']),
    price: _itemPrice(json['price']),
    tag: optString(json, 'tag'),
    enrolled: boolOr(json, 'enrolled', false),
    line: optString(json, 'line'),
    offer: ProductOffer.tryParse(json['offer']),
    groupDeal: ProductGroupDeal.tryParse(json['group_deal']),
  );

  /// 289.16 A product's group deal, for a card's `group_price` element;
  /// null, none.
  final ProductGroupDeal? groupDeal;

  /// 258 B A course's short line under its name (its format); null, none.
  final String? line;

  /// 289.14 A product's "Buy X, get Y" offer, for a card's `offer`
  /// element; null, none.
  final ProductOffer? offer;

  /// 258 B Its first category (a course's PART 2); null, none.
  final String? tag;

  /// 258 B Whether the student is enrolled in it (a course).
  final bool enrolled;

  static ProductPrice? _itemPrice(Object? raw) {
    if (raw is! Map) return null;
    try {
      return ProductPrice.fromJson(asJson(raw));
    } on FormatException {
      return null;
    }
  }

  /// 131 A product's sale; null when it isn't on sale. 161 Its prices in
  /// the customer's currency when the server sent them.
  final ProductSale? sale;

  /// 161 The price as amounts and a currency (`ItemPrice`), with the same
  /// in the customer's currency (`display`, its words as `display.label`);
  /// null from an older server, or for a card without a price.
  final ProductPrice? price;

  /// 161 The price as the customer sees it: on sale, the sale's price now;
  /// else in their currency when the server sent it ("≈ \$12.40", a range
  /// "≈ \$12.40 – \$18.60", "≈ From \$3.00"), else the shop's words. A
  /// free card ("Free") as it is.
  String? get shownPrice => sale?.nowFormatted ?? shownLabel;

  /// 161 [priceLabel] as the customer sees it, whatever the sale.
  String? get shownLabel {
    final label = priceLabel;
    final p = price;
    if (label == null || p == null || (double.tryParse(p.amount) ?? 0) == 0) {
      return label;
    }
    final shown = p.display;
    return customerPrice(label, shown?['label'] ?? shown?.formatted);
  }

  /// Null for a source added to the contract later.
  final ItemSource? source;
  final String id;
  final String title;
  final String? subtitle;
  final String? imageUrl;

  /// Display text only. Never a purchase button.
  final String? priceLabel;
  final String? badge;

  /// 128.8 A course's average rating, 0 to 5; null without one.
  final double? rating;
  final bool favorited;
  final PageAction? action;

  /// What a tap does: the item's own action, else its detail screen.
  PageAction? get tapAction {
    if (action != null) return action;
    final s = source;
    if (s == null) return null;
    return PageAction(
      type: PageActionType.item,
      item: ItemRef(source: s, id: id),
    );
  }
}

/// One block on a page. Unknown types are skipped by [tryParse].
sealed class PageBlock {
  const PageBlock({required this.id, this.title});

  /// Null for a block type this app doesn't know, or one it can't read, so
  /// one bad block never breaks the page.
  static PageBlock? tryParse(Json json) {
    try {
      final id = reqString(json, 'id');
      final title = optString(json, 'title');
      return switch (json['type']) {
        'banner' => BannerBlock(
          id: id,
          title: title,
          imageUrl: reqString(json, 'image_url'),
          heading: optString(json, 'heading'),
          subheading: optString(json, 'subheading'),
          action: PageAction.tryParse(json['action']),
        ),
        'text' => TextBlock(
          id: id,
          title: title,
          html: reqString(json, 'html'),
        ),
        'image' => ImageBlock(
          id: id,
          title: title,
          imageUrl: reqString(json, 'image_url'),
          aspectRatio: optDouble(json, 'aspect_ratio'),
          action: PageAction.tryParse(json['action']),
        ),
        'video' => VideoBlock(
          id: id,
          title: title,
          url: reqString(json, 'url'),
          posterUrl: optString(json, 'poster_url'),
        ),
        'button' => ButtonBlock(
          id: id,
          title: title,
          label: reqString(json, 'label'),
          icon: optString(json, 'icon'),
          style: enumFrom(
            PageButtonStyle.values,
            json['style'],
            PageButtonStyle.filled,
          ),
          action: PageAction.tryParse(json['action']),
        ),
        'items' => ItemsBlock(
          id: id,
          title: title,
          source: enumOrNull(ItemSource.values, json['source']),
          layout: enumFrom(
            ItemsLayout.values,
            json['layout'],
            ItemsLayout.carousel,
          ),
          seeAll: PageAction.tryParse(json['see_all']),
          items: reqListOf(json, 'items', PageItem.fromJson),
        ),
        'categories' => CategoriesBlock(
          id: id,
          title: title,
          source: enumOrNull(ItemSource.values, json['source']),
          style: enumFrom(
            CategoriesStyle.values,
            json['style'],
            CategoriesStyle.chips,
          ),
          categories: reqListOf(json, 'categories', Category.fromJson),
        ),
        'search' => SearchBlock(
          id: id,
          title: title,
          source: enumOrNull(ItemSource.values, json['source']),
          placeholder: reqString(json, 'placeholder'),
        ),
        'continue_learning' => ContinueLearningBlock(
          id: id,
          title: title,
          course: MyCourse.fromJson(asJson(json['course'], 'course')),
        ),
        'embed' => EmbedBlock(
          id: id,
          title: title,
          url: reqString(json, 'url'),
          height: optInt(json, 'height'),
        ),
        'spacer' => SpacerBlock(
          id: id,
          title: title,
          size: enumFrom(SpacerSize.values, json['size'], SpacerSize.medium),
        ),
        // 33 Blocks whose content the owner writes.
        'slider' => SliderBlock(
          id: id,
          title: title,
          autoAdvance: boolOr(json, 'auto_advance', true),
          intervalMs: intOr(json, 'interval_ms', 5000).clamp(2000, 10000),
          aspectRatio: switch (optDouble(json, 'aspect_ratio')) {
            final r? when r > 0.2 && r < 5 => r,
            _ => null,
          },
          indicator: enumFrom(
            StudioIndicator.values,
            json['indicator'],
            StudioIndicator.dots,
          ),
          slides: _entries(json, 'slides', Slide.tryParse),
        ).orNull,
        'quick_links' => QuickLinksBlock(
          id: id,
          title: title,
          style: enumFrom(
            QuickLinksStyle.values,
            json['style'],
            QuickLinksStyle.grid,
          ),
          links: _entries(json, 'links', QuickLink.tryParse),
        ).orNull,
        'testimonials' => TestimonialsBlock(
          id: id,
          title: title,
          quotes: _entries(json, 'quotes', Testimonial.tryParse),
        ).orNull,
        'faq' => FaqBlock(
          id: id,
          title: title,
          questions: _entries(json, 'questions', FaqEntry.tryParse),
        ).orNull,
        'countdown' => CountdownBlock(
          id: id,
          title: title,
          heading: reqString(json, 'heading'),
          subheading: optString(json, 'subheading'),
          endsAt: reqDate(json, 'ends_at'),
          endedText: optString(json, 'ended_text'),
          label: optString(json, 'label'),
          action: PageAction.tryParse(json['action']),
        ),
        'contact' => ContactBlock(
          id: id,
          title: title,
          phone: optString(json, 'phone'),
          whatsapp: optString(json, 'whatsapp'),
          email: optString(json, 'email'),
          website: optString(json, 'website'),
          address: optString(json, 'address'),
          latitude: optDouble(json, 'latitude'),
          longitude: optDouble(json, 'longitude'),
        ).orNull,
        'hours' => HoursBlock(
          id: id,
          title: title,
          hours: _entries(json, 'hours', OpeningPeriod.tryParse),
          closedDates: stringList(json, 'closed_dates'),
          note: optString(json, 'note'),
        ),
        'social' => SocialBlock(
          id: id,
          title: title,
          profiles: _entries(json, 'profiles', SocialProfile.tryParse),
        ).orNull,
        'team' => TeamBlock(
          id: id,
          title: title,
          layout: enumFrom(
            ItemsLayout.values,
            json['layout'],
            ItemsLayout.carousel,
          ),
          people: _entries(json, 'people', TeamMember.tryParse),
        ).orNull,
        'stats' => StatsBlock(
          id: id,
          title: title,
          stats: _entries(json, 'stats', StatEntry.tryParse),
        ).orNull,
        'notice' => NoticeBlock(
          id: id,
          title: title,
          tone: enumFrom(NoticeTone.values, json['tone'], NoticeTone.info),
          text: reqString(json, 'text'),
          label: optString(json, 'label'),
          action: PageAction.tryParse(json['action']),
        ),
        // 99.4 Cards, photos, a place, a line and a short form.
        'cards' => CardsBlock(
          id: id,
          title: title,
          columns: _columns(json, 2),
          cards: _entries(json, 'cards', PageCard.tryParse),
        ).orNull,
        'gallery' => GalleryBlock(
          id: id,
          title: title,
          columns: _columns(json, 3),
          images: _entries(json, 'images', GalleryImage.tryParse),
        ).orNull,
        'map' => MapBlock.tryParse(json, id: id, title: title),
        'divider' => DividerBlock(
          id: id,
          title: title,
          style: enumFrom(
            DividerStyle.values,
            json['style'],
            DividerStyle.line,
          ),
        ),
        'form' => FormBlock.tryParse(json, id: id, title: title),
        _ => null,
      };
    } on FormatException {
      return null;
    }
  }

  final String id;
  final String? title;

  /// 33 False for a block whose list came without a usable entry.
  bool get hasContent => true;

  /// This block, or null when it has nothing to show.
  PageBlock? get orNull => hasContent ? this : null;
}

class BannerBlock extends PageBlock {
  const BannerBlock({
    required super.id,
    super.title,
    required this.imageUrl,
    this.heading,
    this.subheading,
    this.action,
  });

  final String imageUrl;
  final String? heading;
  final String? subheading;
  final PageAction? action;
}

class TextBlock extends PageBlock {
  const TextBlock({required super.id, super.title, required this.html});

  /// Cleaned by the server with the same rules as lesson HTML.
  final String html;
}

class ImageBlock extends PageBlock {
  const ImageBlock({
    required super.id,
    super.title,
    required this.imageUrl,
    this.aspectRatio,
    this.action,
  });

  final String imageUrl;

  /// Width divided by height.
  final double? aspectRatio;
  final PageAction? action;
}

class VideoBlock extends PageBlock {
  const VideoBlock({
    required super.id,
    super.title,
    required this.url,
    this.posterUrl,
  });

  /// An MP4 link, or a YouTube or Vimeo page.
  final String url;
  final String? posterUrl;
}

enum PageButtonStyle { filled, outlined, text }

class ButtonBlock extends PageBlock {
  const ButtonBlock({
    required super.id,
    super.title,
    required this.label,
    required this.style,
    this.icon,
    this.action,
  });

  final String label;

  /// A Google Material Symbols (Rounded) name.
  final String? icon;
  final PageButtonStyle style;

  /// Null when the action is unknown to this app: the button then does
  /// nothing.
  final PageAction? action;
}

enum ItemsLayout { carousel, grid, list }

class ItemsBlock extends PageBlock {
  const ItemsBlock({
    required super.id,
    super.title,
    required this.source,
    required this.layout,
    required this.items,
    this.seeAll,
  });

  final ItemSource? source;
  final ItemsLayout layout;
  final PageAction? seeAll;
  final List<PageItem> items;
}

/// 112.4 Studio's categories also come as [pictures] in a grid and as
/// [circles], round pictures in a row that scrolls.
/// 208 `rows`: the category menu, every main category a row of cards with
/// its sub-categories (StudioCategoryMenu); an app before it draws chips.
enum CategoriesStyle { chips, tiles, pictures, circles, rows }

/// 208 How the category menu draws its rows: a tall card of the main
/// category first ([lead]), or the main category's name over the row and
/// "All" on its first card ([label]).
enum StudioCategoryMenuLook { lead, label }

/// 210 For `delivery_slots`: how many of the shop's next delivery days it
/// shows (3 to 10) and whether it says the team assembles on the day.
class StudioDeliverySlots {
  const StudioDeliverySlots({this.days = 5, this.assembly = false});

  static StudioDeliverySlots tryParse(Object? value) {
    if (value is! Map) return const StudioDeliverySlots();
    final json = asJson(value);
    return StudioDeliverySlots(
      days: (optInt(json, 'days') ?? 5).clamp(3, 10),
      assembly: json['assembly'] == true,
    );
  }

  final int days;
  final bool assembly;
}

/// 208 The category menu's look (`StudioNode.category_menu`).
class StudioCategoryMenu {
  const StudioCategoryMenu({
    this.look = StudioCategoryMenuLook.lead,
    this.numbers = true,
    this.radius = 18,
  });

  static StudioCategoryMenu tryParse(Object? value) {
    if (value is! Map) return const StudioCategoryMenu();
    final json = asJson(value);
    return StudioCategoryMenu(
      look: enumFrom(
        StudioCategoryMenuLook.values,
        json['look'],
        StudioCategoryMenuLook.lead,
      ),
      numbers: json['numbers'] != false,
      radius: (optDouble(json, 'radius') ?? 18).clamp(0, 40).toDouble(),
    );
  }

  final StudioCategoryMenuLook look;
  final bool numbers;
  final double radius;
}

class CategoriesBlock extends PageBlock {
  const CategoriesBlock({
    required super.id,
    super.title,
    required this.source,
    required this.categories,
    this.style = CategoriesStyle.chips,
    this.columns = 2,
  });

  final ItemSource? source;
  final CategoriesStyle style;
  final List<Category> categories;

  /// 112.4 For [CategoriesStyle.pictures].
  final int columns;
}

class SearchBlock extends PageBlock {
  const SearchBlock({
    required super.id,
    super.title,
    required this.source,
    required this.placeholder,
  });

  final ItemSource? source;
  final String placeholder;
}

class ContinueLearningBlock extends PageBlock {
  const ContinueLearningBlock({
    required super.id,
    super.title,
    required this.course,
  });

  final MyCourse course;
}

class EmbedBlock extends PageBlock {
  const EmbedBlock({
    required super.id,
    super.title,
    required this.url,
    this.height,
  });

  final String url;

  /// Height in logical pixels when the page can't be measured.
  final int? height;
}

enum SpacerSize { small, medium, large }

class SpacerBlock extends PageBlock {
  const SpacerBlock({required super.id, super.title, required this.size});

  final SpacerSize size;
}

// ------------------------------------------------- 33 Blocks with content

/// A block's list: entries that can't be read are skipped, not the block.
List<T> _entries<T>(Json json, String key, T? Function(Json item) parse) {
  final value = json[key];
  if (value is! List) return <T>[];
  return [
    for (final item in value)
      if (item is Map) ?parse(asJson(item, key)),
  ];
}

/// A slide: an image, a heading, or both.
class Slide {
  const Slide({this.imageUrl, this.heading, this.subheading, this.action});

  static Slide? tryParse(Json json) {
    final slide = Slide(
      imageUrl: optString(json, 'image_url'),
      heading: optString(json, 'heading'),
      subheading: optString(json, 'subheading'),
      action: PageAction.tryParse(json['action']),
    );
    return (slide.imageUrl ?? slide.heading) == null ? null : slide;
  }

  final String? imageUrl;
  final String? heading;
  final String? subheading;
  final PageAction? action;
}

class SliderBlock extends PageBlock {
  const SliderBlock({
    required super.id,
    super.title,
    required this.slides,
    this.autoAdvance = true,
    this.intervalMs = 5000,
    this.aspectRatio,
    this.indicator = StudioIndicator.dots,
  });

  final List<Slide> slides;

  /// Moves to the next slide every few seconds until the user touches it.
  final bool autoAdvance;

  /// 1.6 How long each slide shows when it moves on its own (2 to 10 s).
  final int intervalMs;

  /// 1.6 The slides' shape, width over height; null: the template's own.
  final double? aspectRatio;

  /// 1.6 How it shows where it is: dots under it, lines over it, or "2 / 5".
  final StudioIndicator indicator;

  @override
  bool get hasContent => slides.isNotEmpty;
}

enum QuickLinksStyle { grid, row }

class QuickLink {
  const QuickLink({
    required this.icon,
    required this.label,
    required this.action,
    this.iconUrl,
  });

  /// Null without a label or an action this app knows.
  static QuickLink? tryParse(Json json) {
    final action = PageAction.tryParse(json['action']);
    final label = optString(json, 'label');
    if (action == null || label == null || label.trim().isEmpty) return null;
    return QuickLink(
      icon: optString(json, 'icon') ?? 'apps',
      iconUrl: httpsUrl(json['icon_url']),
      label: label,
      action: action,
    );
  }

  /// A Google Material Symbols (Rounded) name.
  final String icon;

  /// 82.5 The owner's own icon, shown instead of [icon].
  final String? iconUrl;
  final String label;
  final PageAction action;
}

class QuickLinksBlock extends PageBlock {
  const QuickLinksBlock({
    required super.id,
    super.title,
    required this.links,
    this.style = QuickLinksStyle.grid,
  });

  final QuickLinksStyle style;
  final List<QuickLink> links;

  @override
  bool get hasContent => links.isNotEmpty;
}

class Testimonial {
  const Testimonial({
    required this.text,
    required this.name,
    this.role,
    this.photoUrl,
    this.rating,
  });

  static Testimonial? tryParse(Json json) {
    final text = optString(json, 'text');
    final name = optString(json, 'name');
    if (text == null || name == null) return null;
    final rating = optInt(json, 'rating');
    return Testimonial(
      text: text,
      name: name,
      role: optString(json, 'role'),
      photoUrl: optString(json, 'photo_url'),
      rating: rating != null && rating >= 1 && rating <= 5 ? rating : null,
    );
  }

  final String text;
  final String name;
  final String? role;
  final String? photoUrl;

  /// Stars out of five.
  final int? rating;
}

class TestimonialsBlock extends PageBlock {
  const TestimonialsBlock({
    required super.id,
    super.title,
    required this.quotes,
  });

  final List<Testimonial> quotes;

  @override
  bool get hasContent => quotes.isNotEmpty;
}

class FaqEntry {
  const FaqEntry({required this.question, required this.answer});

  static FaqEntry? tryParse(Json json) {
    final question = optString(json, 'question');
    final answer = optString(json, 'answer');
    if (question == null || answer == null) return null;
    return FaqEntry(question: question, answer: answer);
  }

  final String question;

  /// Plain text; line breaks are kept.
  final String answer;
}

class FaqBlock extends PageBlock {
  const FaqBlock({required super.id, super.title, required this.questions});

  final List<FaqEntry> questions;

  @override
  bool get hasContent => questions.isNotEmpty;
}

/// Time left until [endsAt], counted on the phone; after the end it shows
/// [endedText], or nothing when that is null.
class CountdownBlock extends PageBlock {
  const CountdownBlock({
    required super.id,
    super.title,
    required this.heading,
    required this.endsAt,
    this.subheading,
    this.endedText,
    this.label,
    this.action,
  });

  final String heading;
  final String? subheading;
  final DateTime endsAt;
  final String? endedText;

  /// The button's text, shown with [action].
  final String? label;
  final PageAction? action;
}

/// A button for each way to reach the business.
class ContactBlock extends PageBlock {
  const ContactBlock({
    required super.id,
    super.title,
    this.phone,
    this.whatsapp,
    this.email,
    this.website,
    this.address,
    this.latitude,
    this.longitude,
  });

  final String? phone;
  final String? whatsapp;
  final String? email;
  final String? website;
  final String? address;
  final double? latitude;
  final double? longitude;

  /// Directions: to the coordinates when set, else the address.
  bool get hasPlace =>
      (latitude != null && longitude != null) ||
      (address?.trim().isNotEmpty ?? false);

  @override
  bool get hasContent =>
      [
        phone,
        whatsapp,
        email,
        website,
      ].any((v) => v?.trim().isNotEmpty ?? false) ||
      hasPlace;
}

enum Weekday { mon, tue, wed, thu, fri, sat, sun }

/// An opening period: [closes] at or before [opens] ends the next day.
class OpeningPeriod {
  const OpeningPeriod({
    required this.day,
    required this.opens,
    required this.closes,
  });

  static OpeningPeriod? tryParse(Json json) {
    final day = enumOrNull(Weekday.values, json['day']);
    final opens = _minutes(optString(json, 'opens'));
    final closes = _minutes(optString(json, 'closes'));
    if (day == null || opens == null || closes == null) return null;
    return OpeningPeriod(day: day, opens: opens, closes: closes);
  }

  final Weekday day;

  /// Minutes after midnight.
  final int opens;
  final int closes;

  bool get overnight => closes <= opens;
}

int? _minutes(String? clock) {
  final match = RegExp(r'^([01]\d|2[0-3]):([0-5]\d)$').firstMatch(clock ?? '');
  if (match == null) return null;
  return int.parse(match.group(1)!) * 60 + int.parse(match.group(2)!);
}

class HoursBlock extends PageBlock {
  const HoursBlock({
    required super.id,
    super.title,
    required this.hours,
    this.closedDates = const [],
    this.note,
  });

  final List<OpeningPeriod> hours;

  /// Days closed although the weekday has hours, as `2026-12-31`.
  final List<String> closedDates;
  final String? note;

  @override
  bool get hasContent => hours.isNotEmpty || (note?.trim().isNotEmpty ?? false);

  /// Whether the business is open at [now], in the phone's local time.
  bool isOpenAt(DateTime now) {
    final minute = now.hour * 60 + now.minute;
    final today = DateTime(now.year, now.month, now.day);
    final yesterday = DateTime(now.year, now.month, now.day - 1);
    for (final p in hours) {
      // Today's periods, and the part of last night's after midnight.
      if (_isDay(today, p.day) && minute >= p.opens) {
        if (p.overnight || minute < p.closes) return true;
      }
      if (p.overnight && _isDay(yesterday, p.day) && minute < p.closes) {
        return true;
      }
    }
    return false;
  }

  /// Whether [date] is [day] and not one of [closedDates].
  bool _isDay(DateTime date, Weekday day) =>
      Weekday.values[date.weekday - 1] == day &&
      !closedDates.contains(_isoDate(date));
}

String _isoDate(DateTime d) =>
    '${d.year.toString().padLeft(4, '0')}-'
    '${d.month.toString().padLeft(2, '0')}-'
    '${d.day.toString().padLeft(2, '0')}';

enum SocialNetwork {
  instagram,
  facebook,
  x,
  tiktok,
  youtube,
  linkedin,
  snapchat,
  telegram,
  whatsappChannel,
}

class SocialProfile {
  const SocialProfile({required this.network, required this.url});

  static SocialProfile? tryParse(Json json) {
    final wire = json['network'];
    final url = optString(json, 'url');
    for (final network in SocialNetwork.values) {
      if (snake(network) == wire && url != null) {
        return SocialProfile(network: network, url: url);
      }
    }
    return null;
  }

  final SocialNetwork network;
  final String url;
}

class SocialBlock extends PageBlock {
  const SocialBlock({required super.id, super.title, required this.profiles});

  final List<SocialProfile> profiles;

  @override
  bool get hasContent => profiles.isNotEmpty;
}

class TeamMember {
  const TeamMember({
    required this.name,
    this.role,
    this.bio,
    this.photoUrl,
    this.action,
  });

  static TeamMember? tryParse(Json json) {
    final name = optString(json, 'name');
    if (name == null || name.trim().isEmpty) return null;
    return TeamMember(
      name: name,
      role: optString(json, 'role'),
      bio: optString(json, 'bio'),
      photoUrl: optString(json, 'photo_url'),
      action: PageAction.tryParse(json['action']),
    );
  }

  final String name;
  final String? role;
  final String? bio;
  final String? photoUrl;
  final PageAction? action;
}

class TeamBlock extends PageBlock {
  const TeamBlock({
    required super.id,
    super.title,
    required this.people,
    this.layout = ItemsLayout.carousel,
  });

  final ItemsLayout layout;
  final List<TeamMember> people;

  @override
  bool get hasContent => people.isNotEmpty;
}

class StatEntry {
  const StatEntry({required this.value, required this.label});

  static StatEntry? tryParse(Json json) {
    final value = optString(json, 'value');
    final label = optString(json, 'label');
    if (value == null || label == null) return null;
    return StatEntry(value: value, label: label);
  }

  final String value;
  final String label;
}

class StatsBlock extends PageBlock {
  const StatsBlock({required super.id, super.title, required this.stats});

  final List<StatEntry> stats;

  @override
  bool get hasContent => stats.isNotEmpty;
}

enum NoticeTone { info, success, warning }

class NoticeBlock extends PageBlock {
  const NoticeBlock({
    required super.id,
    super.title,
    required this.tone,
    required this.text,
    this.label,
    this.action,
  });

  final NoticeTone tone;
  final String text;

  /// The link's text, shown with [action].
  final String? label;
  final PageAction? action;
}

// ------------------------------- 99.4 Cards, gallery, map, divider and form

/// 99.4 Two or three columns, as the block asks; else [fallback].
int _columns(Json json, int fallback) => switch (optInt(json, 'columns')) {
  2 => 2,
  3 => 3,
  _ => fallback,
};

/// 99.4 A card in a cards block: a title, and a line of text, a picture on
/// top and a tap when it has them.
class PageCard {
  const PageCard({required this.title, this.text, this.imageUrl, this.action});

  /// Null without a title.
  static PageCard? tryParse(Json json) {
    final title = optString(json, 'title');
    if (title == null || title.trim().isEmpty) return null;
    return PageCard(
      title: title,
      text: optString(json, 'text'),
      imageUrl: optString(json, 'image_url'),
      action: PageAction.tryParse(json['action']),
    );
  }

  final String title;
  final String? text;
  final String? imageUrl;

  /// Null when the action is missing or unknown to this app: the card then
  /// does nothing.
  final PageAction? action;
}

/// 99.4 Cards in a grid of two or three columns.
class CardsBlock extends PageBlock {
  const CardsBlock({
    required super.id,
    super.title,
    required this.cards,
    this.columns = 2,
  });

  /// 2 or 3.
  final int columns;
  final List<PageCard> cards;

  @override
  bool get hasContent => cards.isNotEmpty;
}

/// 99.4 A photo in a gallery, with its caption.
class GalleryImage {
  const GalleryImage({required this.imageUrl, this.caption});

  /// Null without a picture.
  static GalleryImage? tryParse(Json json) {
    final url = optString(json, 'image_url');
    if (url == null || url.trim().isEmpty) return null;
    return GalleryImage(imageUrl: url, caption: optString(json, 'caption'));
  }

  final String imageUrl;
  final String? caption;
}

/// 99.4 Photos in a grid of two or three columns; a tap opens them full
/// screen, to swipe through with their captions.
class GalleryBlock extends PageBlock {
  const GalleryBlock({
    required super.id,
    super.title,
    required this.images,
    this.columns = 3,
  });

  /// 2 or 3.
  final int columns;
  final List<GalleryImage> images;

  @override
  bool get hasContent => images.isNotEmpty;
}

/// 99.4 A place: its name and address on a card with a pin, and a button
/// that opens directions in the phone's maps. No map tiles are loaded.
class MapBlock extends PageBlock {
  const MapBlock({
    required super.id,
    super.title,
    required this.latitude,
    required this.longitude,
    this.name,
    this.address,
    this.label,
  });

  /// Null without a latitude and a longitude on Earth.
  static MapBlock? tryParse(Json json, {required String id, String? title}) {
    final latitude = optDouble(json, 'latitude');
    final longitude = optDouble(json, 'longitude');
    if (latitude == null ||
        longitude == null ||
        !(latitude.abs() <= 90 && longitude.abs() <= 180)) {
      return null;
    }
    return MapBlock(
      id: id,
      title: title,
      latitude: latitude,
      longitude: longitude,
      name: optString(json, 'name'),
      address: optString(json, 'address'),
      label: optString(json, 'label'),
    );
  }

  final double latitude;
  final double longitude;
  final String? name;
  final String? address;

  /// The button's text; null: the app's own "Directions".
  final String? label;
}

/// 99.4 A solid, dashed or dotted line.
enum DividerStyle { line, dashed, dots }

/// 99.4 A line between blocks.
class DividerBlock extends PageBlock {
  const DividerBlock({
    required super.id,
    super.title,
    this.style = DividerStyle.line,
  });

  final DividerStyle style;
}

/// 99.4 Where a form's answers go: by email to the business
/// (`POST /forms/{slug}/{block_id}`), or as a chat message to it.
enum FormSendTo { email, chat }

enum FormFieldKind { text, longText, email, phone, number, choice }

/// 99.4 What needs a change in an answer before the form is sent.
enum FormProblem { missing, email, phone, number, choice }

final _fieldId = RegExp(r'^[A-Za-z0-9_-]{1,40}$');
final _email = RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$');
final _phone = RegExp(r'^[0-9 +()-]+$');

FormFieldKind? _fieldKind(Object? wire) {
  for (final kind in FormFieldKind.values) {
    if (snake(kind) == wire) return kind;
  }
  return null;
}

/// 99.4 One field of a form block.
class PageFormField {
  const PageFormField({
    required this.id,
    required this.kind,
    required this.label,
    this.required = false,
    this.options = const [],
    this.optionLabels = const {},
  });

  /// Null without a usable id, a kind this app knows or a label; a choice
  /// also needs its options.
  static PageFormField? tryParse(Json json) {
    final id = optString(json, 'id');
    final kind = _fieldKind(json['kind']);
    final label = optString(json, 'label');
    if (id == null ||
        !_fieldId.hasMatch(id) ||
        kind == null ||
        label == null ||
        label.trim().isEmpty) {
      return null;
    }
    final given = stringList(json, 'options');
    final options = <String>{
      for (final option in given)
        if (option.trim().isNotEmpty) option,
    }.toList();
    if (kind == FormFieldKind.choice && options.isEmpty) return null;
    // 318.5 One for each option, in the same order; a list that isn't says
    // nothing about which is which.
    final labels = json['option_labels'];
    return PageFormField(
      id: id,
      kind: kind,
      label: label,
      required: boolOr(json, 'required', false),
      options: kind == FormFieldKind.choice ? options : const [],
      optionLabels: {
        if (kind == FormFieldKind.choice &&
            labels is List &&
            labels.length == given.length)
          for (final (i, label) in labels.indexed)
            if (label is String && label.trim().isNotEmpty) given[i]: label,
      },
    );
  }

  /// The longest answer the server takes.
  static const maxLength = 2000;

  /// The key of its answer.
  final String id;
  final FormFieldKind kind;
  final String label;
  final bool required;

  /// The choices of a [FormFieldKind.choice] field, in the app's main
  /// language: what is sent, as the server checks an answer against them.
  final List<String> options;

  /// 318.5 What an option reads in the person's language, where it has words
  /// of its own there.
  final Map<String, String> optionLabels;

  /// 318.5 [option] as the person reads it.
  String labelOf(String option) => optionLabels[option] ?? option;

  /// What needs a change in [answer], checked as the server checks it; null
  /// when it can be sent (an empty answer to a field that isn't required is
  /// left out).
  FormProblem? problem(String answer) {
    final value = answer.trim();
    if (value.isEmpty) return required ? FormProblem.missing : null;
    final ok = switch (kind) {
      FormFieldKind.email => _email.hasMatch(value),
      FormFieldKind.phone => isPhone(value),
      FormFieldKind.number => double.tryParse(value)?.isFinite ?? false,
      FormFieldKind.choice => options.contains(value),
      FormFieldKind.text || FormFieldKind.longText => true,
    };
    if (ok) return null;
    return switch (kind) {
      FormFieldKind.email => FormProblem.email,
      FormFieldKind.phone => FormProblem.phone,
      FormFieldKind.number => FormProblem.number,
      _ => FormProblem.choice,
    };
  }

  /// Digits, spaces, +, - and parentheses, with 6 to 20 digits.
  static bool isPhone(String value) {
    if (!_phone.hasMatch(value)) return false;
    final digits = value.replaceAll(RegExp('[^0-9]'), '').length;
    return digits >= 6 && digits <= 20;
  }
}

/// 99.4 A form's answers, checked: what to send and what needs a change.
class FormCheck {
  const FormCheck({required this.answers, required this.problems});

  /// Trimmed, by field id; empty answers are left out.
  final Map<String, String> answers;

  /// By field id.
  final Map<String, FormProblem> problems;

  bool get ok => problems.isEmpty;
}

/// 99.4 A short form. Its answers go by email to the business, or as a chat
/// message to it (the person signs in first; shown only in apps with chat).
class FormBlock extends PageBlock {
  const FormBlock({
    required super.id,
    super.title,
    required this.fields,
    required this.sendTo,
    this.submitLabel,
    this.successText,
  });

  /// Null without a field it can show, or sent somewhere this app doesn't
  /// know. Fields it can't read, and repeated ids, are left out.
  static FormBlock? tryParse(Json json, {required String id, String? title}) {
    final sendTo = enumOrNull(FormSendTo.values, json['send_to']);
    if (sendTo == null) return null;
    final ids = <String>{};
    final fields = [
      for (final field in _entries(json, 'fields', PageFormField.tryParse))
        if (ids.add(field.id)) field,
    ];
    if (fields.isEmpty) return null;
    return FormBlock(
      id: id,
      title: title,
      fields: fields,
      sendTo: sendTo,
      submitLabel: optString(json, 'submit_label'),
      successText: optString(json, 'success_text'),
    );
  }

  final List<PageFormField> fields;
  final FormSendTo sendTo;

  /// The button's text; null: the app's own "Send".
  final String? submitLabel;

  /// Shown once the answers are sent; null: the app's own "Sent".
  final String? successText;

  @override
  bool get hasContent => fields.isNotEmpty;

  /// [raw] answers by field id, checked as the server checks them. A form
  /// with nothing filled in asks for its first field.
  FormCheck check(Map<String, String> raw) {
    final answers = <String, String>{};
    final problems = <String, FormProblem>{};
    for (final field in fields) {
      final answer = (raw[field.id] ?? '').trim();
      final problem = field.problem(answer);
      if (problem != null) {
        problems[field.id] = problem;
      } else if (answer.isNotEmpty) {
        answers[field.id] = answer;
      }
    }
    if (answers.isEmpty && problems.isEmpty) {
      problems[fields.first.id] = FormProblem.missing;
    }
    return FormCheck(answers: answers, problems: problems);
  }

  /// The chat message for [answers]: the form's title, then one line per
  /// answered field, `Label: answer`.
  String chatText(Map<String, String> answers) {
    final heading = title?.trim() ?? '';
    final lines = [if (heading.isNotEmpty) heading];
    for (final field in fields) {
      final answer = answers[field.id];
      if (answer != null) lines.add('${field.label.trim()}: $answer');
    }
    return lines.join('\n');
  }

  /// The server's message for each field that needs a change, by field id
  /// (`details.fields` of an `invalid_answers` error).
  static Map<String, String> fieldErrors(Object? details) {
    final fields = details is Map ? details['fields'] : null;
    if (fields is! Map) return const {};
    return {
      for (final MapEntry(:key, :value) in fields.entries)
        if (key is String && value is String) key: value,
    };
  }
}

/// 103R `StudioPage`: a page designed in Yallapp Studio, a header and a
/// body of elements laid out in rows, columns, layers, grids and sliders.
class StudioPage {
  const StudioPage({
    required this.body,
    this.header,
    this.background,
    this.darkBackground,
    this.showTabs = true,
    this.tabletBody,
    this.screen,
  });

  /// Null when it is missing or its body can't be read.
  static StudioPage? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final body = StudioNode.tryParse(json['body']);
    if (body == null) return null;
    // Editor audit 3.3: read a second time with the tablet changes, only
    // when some element has them.
    final tablet = _hasTablet(json['body'])
        ? StudioNode.tryParse(json['body'], tablet: true)
        : null;
    return StudioPage(
      body: body,
      tabletBody: tablet,
      header: StudioHeader.tryParse(json['header']),
      background: optString(json, 'background'),
      darkBackground: optString(json, 'dark_background'),
      showTabs: boolOr(json, 'show_tabs', true),
      screen: optString(json, 'screen'),
    );
  }

  final StudioNode body;

  /// 120 The app's own screen drawn under the elements, as the API names it
  /// (`shipments`, 120.4 also one opened from the tabs such as `shipment`);
  /// null, the page is its elements only. One this app doesn't have draws
  /// nothing under them.
  final String? screen;

  /// Editor audit 3.3: the body with each element's tablet changes, for
  /// screens at least 600 wide on their short side; null without any.
  final StudioNode? tabletBody;
  final StudioHeader? header;
  final String? background;
  final String? darkBackground;
  final bool showTabs;

  /// The body for a screen whose short side is this wide.
  StudioNode bodyFor(double shortestSide) =>
      shortestSide >= 600 ? (tabletBody ?? body) : body;

  static bool _hasTablet(Object? node, [int depth = 0]) {
    if (node is! Map || depth > 16) return false;
    if (node['tablet'] is Map) return true;
    final children = node['children'];
    if (children is List && children.any((c) => _hasTablet(c, depth + 1))) {
      return true;
    }
    return _hasTablet(node['card'], depth + 1);
  }
}

/// 120 [title]: the page's title and its buttons.
enum StudioHeaderType {
  logoCenter,
  titleSearch,
  logoActions,
  transparent,
  title,
  // 123 Today's date over a greeting with the person's first name.
  greeting,
}

enum StudioHeaderButton {
  menu,
  search,
  cart,
  notifications,
  chat,
  account,

  /// 304 The app's languages (the flower shop's home).
  language,
}

// ——— 130.20 Premium chrome: the header's premium styles ———
/// 130.20 A header's premium style (`StudioHeader.style`): a large title
/// that collapses, a frosted bar the page scrolls under, a photo cover, the
/// brand in the middle, the title with a search pill.
/// 258 `masthead`: today's date over a large greeting with the person's
/// first name, round buttons at the top, folding into a bar with the logo
/// and the app's name (Bedo Pro's).
enum StudioHeaderStyle {
  large,
  glass,
  photo,
  brand,
  search,
  petal,
  masthead,

  /// 258 B The title band.
  band,
}
// ——— end 130.20 ———

/// 103R `StudioHeader`: the bar at the top of a Studio page.
class StudioHeader {
  const StudioHeader({
    required this.type,
    this.title,
    this.logoUrl,
    this.buttons = const [],
    this.background,
    this.color,
    this.darkBackground,
    this.darkColor,
    this.style,
    this.subtitle,
    this.imageUrl,
    this.collapse = true,
    this.menuPage,
    this.accent,
    this.darkAccent,
    this.font,
  });

  /// Null for none, or a type this app doesn't know.
  static StudioHeader? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final type = _snakeOrNull(StudioHeaderType.values, json['type']);
    if (type == null) return null;
    final raw = json['buttons'];
    return StudioHeader(
      type: type,
      title: optString(json, 'title'),
      logoUrl: optString(json, 'logo_url'),
      buttons: [
        for (final b in raw is List ? raw : const [])
          ?enumOrNull(StudioHeaderButton.values, b),
      ],
      background: optString(json, 'background'),
      color: optString(json, 'color'),
      darkBackground: optString(json, 'dark_background'),
      darkColor: optString(json, 'dark_color'),
      // 130.20 Premium chrome.
      style: enumOrNull(StudioHeaderStyle.values, json['style']),
      subtitle: optString(json, 'subtitle'),
      imageUrl: optString(json, 'image_url'),
      collapse: json['collapse'] != false,
      menuPage: optString(json, 'menu_page'),
      accent: optString(json, 'accent'),
      darkAccent: optString(json, 'dark_accent'),
      font: StudioFont.tryParse(json['font']),
    );
  }

  /// 267 The premium title's own face (its family and weight: look C's
  /// serif); null, the app's.
  final StudioFont? font;

  /// 258 The masthead's date, by day and by night; null, the page's muted
  /// text.
  final String? accent;
  final String? darkAccent;

  /// 208 The page its menu button opens (the category menu's), full
  /// screen; null, the side menu as before.
  final String? menuPage;

  /// 130.20 Its premium style; null, drawn by [type] as before.
  final StudioHeaderStyle? style;

  /// 130.20 The line under the large title.
  final String? subtitle;

  /// 130.20 The photo style's photo; null, the brand's gradient.
  final String? imageUrl;

  /// 130.20 Whether large, photo and search collapse on scroll.
  final bool collapse;

  final StudioHeaderType type;
  final String? title;
  final String? logoUrl;
  final List<StudioHeaderButton> buttons;
  final String? background;
  final String? color;
  final String? darkBackground;
  final String? darkColor;
}

enum StudioNodeType {
  row,
  column,
  stack,
  grid,
  slider,
  spacer,
  // 107.3 Questions that open, and tabs.
  accordion,
  tabs,
  text,
  image,
  button,
  icon,
  items,
  categories,
  video,
  form,
  map,
  ratings,
  search,
  divider,
  // 107.3 A countdown, and a list with an icon on each line.
  countdown,
  bullets,
  // 112.4 A code people copy with one tap.
  coupon,
  // 115 A marketplace section: the address, kinds, offers, cuisines, the
  // club, the vendors, what to order again (StudioMarket says which).
  market,
  // 123 One of the student's own cards in an academy (StudioLearning).
  learning,
  // 128 The person's order on its way (StudioLiveStatus).
  liveStatus,
  // 128 A photo with a scrim, and a drawn map with markers, holding what
  // lies over them (`overlap`: the last one hangs over their foot).
  photoHero,
  mapHeader,
  // 128 The person's shipment or ride on its way, or the taxis near them;
  // a greeting with their first name.
  tracking,
  greeting,
  // 128 A part of the family's school day in a school (StudioSchool).
  school,
  // 129 Premium motion & media: a row of stories, a ticker, a video banner
  // and a parallax banner holding what lies over them.
  stories,
  marquee,
  videoHero,
  parallaxBanner,
  // 129.5 Photos laid out as the owner chose, opened full screen.
  gallery,
  // 129.6 Two photos with a divider to drag.
  beforeAfter,
  // 129.1 A bar of segments (a course's lessons).
  segments,
  // 129.11–129.20 Premium content, trust and commerce: quote cards, plans,
  // numbers, progress, steps, a person's or a place's card (holding its
  // badges and buttons), a bento grid, a badge, a call-to-action bar
  // (studio_premium_models.dart).
  testimonials,
  pricing,
  stats,
  progress,
  timeline,
  profileCard,
  bento,
  badgeText,
  ctaBar,
  // 131 A flash sale: its products at their sale price, a live countdown
  // and a stock bar (StudioCommerce.flashSale).
  flashSale,
  // 208 The shop's size chart (`StoreConfig.size_chart`), as a table.
  sizeChart,
  // 209 The size finder (the size of the shop's chart for the age chosen),
  // shade swatches and a quiz (studio_shop_helpers.dart).
  sizeFinder,
  swatches,
  quiz,
  // 210 The shop's next delivery days and times to pick (and its assembly),
  // kept for the checkout (`StoreConfig.delivery_date`).
  deliverySlots,
  // 211 The tech elements (StudioTech): a product's specs, two or three
  // products compared, the shop by a spec, trade-in and Build your PC.
  specTable,
  compare,
  specFilter,
  tradeIn,
  pcBuilder,
  // 212 The listing filters: the shop's sizes (or colours) as chips that
  // open the shop filtered, and its Filters (`GET /store/filters`).
  listingFilters,
  // 228 The product page's elements (studio_product.dart), bound to the
  // product a page drawn for the product screen is opened on: nothing
  // anywhere else.
  productGallery,
  productTitle,
  productPrice,
  productVariants,
  productQuantity,
  productBuy,
  productDescription,
  productSpecs,
  productReviews,
  productRelated,
  productDelivery,
  // 289 The store's boutiques (a rail, a grid or their logos), each opening
  // its screen; nothing while the store has none.
  boutiques,
  // 289.15 The shop's spin wheel as a banner opening its screen (its `text`
  // the title); nothing while the wheel isn't open.
  spinWheel,
  // 289.17 The shop's live shopping as a banner opening the live (its `text`
  // the title): "Live now" or the next live's time; nothing without one.
  liveShopping,
  // 313 The flower looks' gift sentence ("Flowers for Nadia, to say I love
  // you, in Cairo, today"), its card and its bar (StudioGiftSentencePart):
  // what the person answers is the checkout's.
  giftSentence,
  // 311 A living scene of a store look (modules/shared/pages/looks): the
  // home's, the shop's, the bag's and the product page's top, its list of
  // products and its categories; nothing for a scene this app doesn't know.
  lookScene,
}

/// 313 Which part of the gift sentence an element shows: the sentence, the
/// card that writes itself, or the bar with the answers over the tabs.
///
/// `clock`: how long is left to order for today; `note`: the card small,
/// tucked at a bouquet's side.
enum StudioGiftSentencePart { sentence, card, bar, clock, note }

/// 313 How a list of products shows them off: one at a time on a stage
/// under a big word, or each a petal of a flower to turn.
enum StudioShowcaseStyle { stage, bloom }

/// 313 The button on a showcase's card: Add to cart, or an arrow that opens
/// the product.
enum StudioShowcaseButton { cart, open }

/// 313 A products list's showcase (`StudioNode.showcase`); an app before it
/// draws the list by its layout.
class StudioShowcase {
  const StudioShowcase({
    required this.style,
    this.height = 400,
    this.petals = true,
    this.button,
    this.facts = false,
    this.accent,
    this.darkAccent,
  });

  static StudioShowcase? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final style = enumOrNull(StudioShowcaseStyle.values, json['style']);
    if (style == null) return null;
    return StudioShowcase(
      style: style,
      height: (optDouble(json, 'height') ?? 400).clamp(200, 640).toDouble(),
      petals: boolOr(json, 'petals', true),
      button: enumOrNull(StudioShowcaseButton.values, json['button']),
      facts: boolOr(json, 'facts', false),
      accent: optString(json, 'accent'),
      darkAccent: optString(json, 'dark_accent'),
    );
  }

  final StudioShowcaseStyle style;

  /// How tall the stage is, how wide the flower.
  final double height;

  /// The button on the card; null, Add to cart under it where the shop's
  /// cards carry one.
  final StudioShowcaseButton? button;

  /// A line over the card's name: on the stage how many stems the name says
  /// and the price of each, on the flower the bouquet's colour.
  final bool facts;

  /// Petals drifting over the stage.
  final bool petals;
  final String? accent;
  final String? darkAccent;
}

/// 311 Which scene of which look a `look_scene` is, and what it is of.
class StudioLook {
  const StudioLook({
    required this.look,
    required this.scene,
    this.productId,
    this.category,
    this.count,
  });

  static StudioLook? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final look = optString(json, 'look'), scene = optString(json, 'scene');
    if (look == null || scene == null) return null;
    return StudioLook(
      look: look,
      scene: scene,
      productId: optInt(json, 'product_id'),
      category: optInt(json, 'category_id'),
      count: optInt(json, 'count')?.clamp(1, 12),
    );
  }

  final String look;
  final String scene;

  /// The product on the stage; null: the shop's own first with colours.
  final int? productId;

  /// For its list of products: one category's only, and how many at most.
  final int? category;
  final int? count;

  String get id => '$look/$scene';
}

/// 228 The product page's elements' types (`StudioNode.productPart`).
const studioProductTypes = {
  StudioNodeType.productGallery,
  StudioNodeType.productTitle,
  StudioNodeType.productPrice,
  StudioNodeType.productVariants,
  StudioNodeType.productQuantity,
  StudioNodeType.productBuy,
  StudioNodeType.productDescription,
  StudioNodeType.productSpecs,
  StudioNodeType.productReviews,
  StudioNodeType.productRelated,
  StudioNodeType.productDelivery,
};

/// 228 A product page element's look and options (`StudioProductPart`):
/// [look] one of its type's (the first when missing or unknown), which
/// products a related list shows, how many rows or products, the gallery's
/// corners and the highlights' colours.
class StudioProductPart {
  const StudioProductPart({
    this.look,
    this.completeLook = false,
    this.addons = false,
    this.rows,
    this.accent,
    this.darkAccent,
    this.radius,
  });

  static StudioProductPart tryParse(Object? value) {
    if (value is! Map) return const StudioProductPart();
    final json = asJson(value);
    return StudioProductPart(
      look: optString(json, 'look'),
      completeLook: json['related'] == 'complete_look',
      addons: json['related'] == 'addons',
      rows: optInt(json, 'rows')?.clamp(1, 40),
      accent: optString(json, 'accent'),
      darkAccent: optString(json, 'dark_accent'),
      radius: optDouble(json, 'radius')?.clamp(0, 40).toDouble(),
    );
  }

  /// The wire name of its look; null, its type's first.
  final String? look;

  /// For a related list: Complete the look rather than You may also like.
  final bool completeLook;

  /// 313 For a related list: the gift add-ons offered with it, to tick.
  final bool addons;
  final int? rows;

  /// `#RRGGBB`; null: the app's main colour.
  final String? accent;
  final String? darkAccent;
  final double? radius;

  /// Its highlights' colour in this mode, when it has one.
  String? accentFor({required bool dark}) =>
      dark ? (darkAccent ?? accent) : accent;
}

/// 128 Whose order a `live_status` element follows: a food delivery order
/// or a marketplace order.
enum StudioLiveSource { foodOrder, marketOrder }

/// 128 A shade over a picture so the words on it read (`StudioScrim`: an
/// element's picture, or a `photo_hero`'s photo): its colour at [from] at
/// the start of [angle] (CSS: 180 from the top down, 90 across from the
/// start), [middle] at [at] percent, and [to] at its end.
class StudioScrim {
  const StudioScrim({
    required this.color,
    required this.from,
    required this.to,
    this.middle,
    this.at = 50,
    this.angle = 180,
  });

  static StudioScrim? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final color = optString(json, 'color');
    final from = optDouble(json, 'from');
    final to = optDouble(json, 'to');
    if (color == null || from == null || to == null) return null;
    return StudioScrim(
      color: color,
      from: from.clamp(0, 1).toDouble(),
      to: to.clamp(0, 1).toDouble(),
      middle: optDouble(json, 'middle')?.clamp(0, 1).toDouble(),
      at: (optDouble(json, 'at') ?? 50).clamp(1, 99).toDouble(),
      angle: (optDouble(json, 'angle') ?? 180).clamp(0, 360).toDouble(),
    );
  }

  final String color;
  final double from;
  final double to;
  final double? middle;
  final double at;
  final double angle;
}

/// 128 Which part of the family's school day a `school` element is: the
/// greeting with today's date, the children to switch between, or today's
/// card of the chosen child (in at the gate, the class now and next, the
/// bus home). 312 Today's date alone, the school as a model with its bus on
/// the road, what the child is doing now, and the family's homework, fees
/// and news as things of their own.
enum StudioSchoolSection {
  greeting,
  children,
  today,
  date,
  model,
  now,
  homework,
  fees,
  news,
}

/// 123 Which of the student's cards a `learning` element is: the course
/// they are taking, their streak, their next live class, or this week's
/// learning time.
enum StudioLearningSection { continueCourse, streak, live, week }

/// 128.8 How a `learning` card is drawn: as 123 drew it, or on a photo
/// (`StudioLearning.style` `photo`). 130.18 `ring`: the course they are
/// taking as its photo in a gold ring filled to how far they are. 258
/// `panel`: the course's photo over a plate in the element's colour, a ring
/// half over its edge and a button in the app's second colour; the live
/// class as a ticket with its day on a tinted stub.
enum StudioLearningStyle { card, photo, ring, panel }

/// 258 One of a `learning` card's own colours, when it has it.
String? _learningColour(Json json, String key) {
  final learning = json['learning'];
  final value = learning is Map ? learning[key] : null;
  return value is String && value.isNotEmpty ? value : null;
}

StudioLearningStyle studioLearningStyle(Object? value) => switch (value) {
  'photo' => StudioLearningStyle.photo,
  'ring' => StudioLearningStyle.ring,
  'panel' => StudioLearningStyle.panel,
  _ => StudioLearningStyle.card,
};

/// 130.18 The week's days under a streak (`StudioLearning.days`): round
/// letters or short pills, the days learned filled and today ringed; none
/// when missing.
enum StudioLearningDays { none, letters, pills }

StudioLearningDays studioLearningDays(Object? value) => switch (value) {
  'letters' => StudioLearningDays.letters,
  'pills' => StudioLearningDays.pills,
  _ => StudioLearningDays.none,
};

StudioLearningSection? studioLearningSection(Object? value) => switch (value) {
  'continue' => StudioLearningSection.continueCourse,
  'streak' => StudioLearningSection.streak,
  'live' => StudioLearningSection.live,
  'week' => StudioLearningSection.week,
  _ => null,
};

/// 115 Which marketplace section a `market` element is.
enum StudioMarketSection {
  address,
  kinds,
  offers,
  cuisines,
  club,
  vendors,
  reorder,
}

/// 115 How a vendors section draws its vendors.
/// 128 `chips`: small chips in a row; `bar`: the address as a flat bar.
enum StudioMarketStyle {
  spotlight,
  cards,
  tiles,
  list,
  chips,
  bar,

  /// 130 A deck of photo cards, the next ones peeking behind.
  deck,
}

/// 115 What a vendors section shows.
enum StudioMarketKind { all, restaurant, grocery }

enum StudioMarketSort { recommended, fastest, rating, nearest, newest }

/// 115 `StudioMarket`: a marketplace section. Its title and text are the
/// element's own (`title`, `text`), so the owner words them in the editor.
class StudioMarket {
  const StudioMarket({
    required this.section,
    this.style = StudioMarketStyle.cards,
    this.kind = StudioMarketKind.all,
    this.sort = StudioMarketSort.recommended,
    this.tag,
    this.freeDelivery = false,
    this.limit = 10,
    this.card = const StudioMarketCard(),
  });

  static StudioMarket? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final section = enumOrNull(StudioMarketSection.values, json['section']);
    if (section == null) return null;
    return StudioMarket(
      section: section,
      style: enumFrom(
        StudioMarketStyle.values,
        json['style'],
        StudioMarketStyle.cards,
      ),
      kind: enumFrom(
        StudioMarketKind.values,
        json['kind'],
        StudioMarketKind.all,
      ),
      sort: enumFrom(
        StudioMarketSort.values,
        json['sort'],
        StudioMarketSort.recommended,
      ),
      tag: optString(json, 'tag'),
      freeDelivery: boolOr(json, 'free_delivery', false),
      limit: intOr(json, 'limit', 10).clamp(1, 40),
      card: StudioMarketCard.tryParse(json['card']),
    );
  }

  final StudioMarketSection section;
  final StudioMarketStyle style;
  final StudioMarketKind kind;
  final StudioMarketSort sort;

  /// Only the vendors with this tag (a cuisine or an aisle), when set.
  final String? tag;
  final bool freeDelivery;
  final int limit;

  /// Editor audit 3.4: how each place's card is drawn.
  final StudioMarketCard card;
}

/// Facts a place's card can leave out.
enum StudioMarketFact { offer, rating, time, fee, minOrder }

/// Editor audit 3.4: `StudioMarket.card`, the corners of each place's card
/// and the facts it leaves out. Missing, the usual card.
class StudioMarketCard {
  const StudioMarketCard({this.radius, this.hide = const {}});

  static StudioMarketCard tryParse(Object? value) {
    if (value is! Map) return const StudioMarketCard();
    final radius = value['radius'];
    final hide = value['hide'];
    return StudioMarketCard(
      radius: radius is num ? radius.toDouble().clamp(0, 32) : null,
      hide: {
        if (hide is List)
          for (final f in hide) ?_facts[f],
      },
    );
  }

  static const _facts = {
    'offer': StudioMarketFact.offer,
    'rating': StudioMarketFact.rating,
    'time': StudioMarketFact.time,
    'fee': StudioMarketFact.fee,
    'min_order': StudioMarketFact.minOrder,
  };

  /// The corners; null keeps each look's own.
  final double? radius;
  final Set<StudioMarketFact> hide;

  bool shows(StudioMarketFact fact) => !hide.contains(fact);

  @override
  bool operator ==(Object other) =>
      other is StudioMarketCard &&
      other.radius == radius &&
      other.hide.length == hide.length &&
      other.hide.containsAll(hide);

  @override
  int get hashCode => Object.hash(radius, Object.hashAllUnordered(hide));
}

/// 112.4 How a slider shows where it is: dots under it, a line per slide
/// filling over it, or "2 / 5" over it.
/// 129.2 How a story's ring is drawn: lit until seen, always lit (an
/// offer), quiet, or dashed (a tile for all of them).
enum StudioStoryRing { auto, highlight, plain, dashed }

/// 129.2 One story of a row of stories: a slide and how its round photo is
/// drawn (without a photo, a colour with initials or an icon).
class StudioStoryEntry {
  const StudioStoryEntry({
    this.imageUrl,
    this.heading,
    this.subheading,
    this.action,
    this.ring = StudioStoryRing.auto,
    this.ringColor,
    this.color,
    this.label,
    this.icon,
    this.kicker,
    this.title,
    this.line,
    this.buttonLabel,
    this.videoUrl,
  });

  /// Null with nothing to show.
  static StudioStoryEntry? tryParse(Json json) {
    final story = StudioStoryEntry(
      imageUrl: optString(json, 'image_url'),
      heading: optString(json, 'heading'),
      subheading: optString(json, 'subheading'),
      action: PageAction.tryParse(json['action']),
      ring: enumFrom(
        StudioStoryRing.values,
        json['ring'],
        StudioStoryRing.auto,
      ),
      ringColor: optString(json, 'ring_color'),
      color: optString(json, 'color'),
      label: optString(json, 'label'),
      icon: optString(json, 'icon'),
      kicker: optString(json, 'kicker'),
      title: optString(json, 'title'),
      line: optString(json, 'line'),
      buttonLabel: optString(json, 'button_label'),
      videoUrl: optString(json, 'video_url'),
    );
    return (story.imageUrl ??
                story.videoUrl ??
                story.heading ??
                story.label ??
                story.icon) ==
            null
        ? null
        : story;
  }

  final String? imageUrl;
  final String? heading;
  final String? subheading;
  final PageAction? action;
  final StudioStoryRing ring;
  final String? ringColor;
  final String? color;
  final String? label;

  /// A Material Symbols name.
  final String? icon;

  // 165 From Dashboard › Stories (the ring's name is [heading]).

  /// The small line over the story's title in the viewer.
  final String? kicker;

  /// Its title in the viewer; null: [heading].
  final String? title;

  /// Its line under the title; null: [subheading].
  final String? line;

  /// Its button's words; null: "Open".
  final String? buttonLabel;

  /// Its video, played muted over its photo in the viewer.
  final String? videoUrl;

  /// What the viewer shows as its title and line.
  String? get viewerTitle => title ?? heading;
  String? get viewerLine => line ?? subheading;

  /// Whether it has something to show full screen: a photo or a video.
  bool get hasMedia => imageUrl != null || videoUrl != null;
}

/// 129.5 A photo of a premium element; in a gallery, with a link a tap
/// opens instead of the full-screen viewer.
class StudioPhoto extends GalleryImage {
  const StudioPhoto({required super.imageUrl, super.caption, this.action});

  static StudioPhoto? tryParse(Json json) {
    final url = optString(json, 'image_url');
    if (url == null || url.trim().isEmpty) return null;
    return StudioPhoto(
      imageUrl: url,
      caption: optString(json, 'caption'),
      action: PageAction.tryParse(json['action']),
    );
  }

  final PageAction? action;
}

/// 129.5 How a Studio gallery lays out its photos: in columns of different
/// heights, a big tile beside two small ones then a wide one, or a row of
/// tall tiles that scrolls sideways.
enum StudioGalleryLayout { masonry, bento, filmstrip }

/// 129.1 `pill`: the dots in a frosted pill over the slides' foot (Studio
/// sliders only).
enum StudioIndicator { dots, progress, count, pill }

/// 112.4 Where a child of a stack sits, in percent from its start and top.
class StudioPlace {
  const StudioPlace(this.x, this.y);

  static StudioPlace? tryParse(Object? value) {
    if (value is! Map) return null;
    final x = value['x'];
    final y = value['y'];
    if (x is! num || y is! num) return null;
    return StudioPlace(
      x.toDouble().clamp(0, 100).toDouble(),
      y.toDouble().clamp(0, 100).toDouble(),
    );
  }

  final double x;
  final double y;
}

/// 103R `StudioSize`: fill the parent's space, hug the content, or [fixed]
/// logical pixels.
class StudioSize {
  const StudioSize.fill() : fixed = null, hug = false;
  const StudioSize.hug() : fixed = null, hug = true;
  const StudioSize.fixed(double this.fixed) : hug = false;

  static StudioSize? tryParse(Object? value) => switch (value) {
    'fill' => const StudioSize.fill(),
    'hug' => const StudioSize.hug(),
    final num n when n >= 0 => StudioSize.fixed(n.toDouble()),
    _ => null,
  };

  final double? fixed;
  final bool hug;
  bool get fill => fixed == null && !hug;
}

/// 103R `StudioSides`: logical sides, a side left out is 0.
class StudioSides {
  const StudioSides({
    this.top = 0,
    this.end = 0,
    this.bottom = 0,
    this.start = 0,
  });

  static StudioSides? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    double n(String key) => (optDouble(json, key) ?? 0).clamp(0, 400);
    return StudioSides(
      top: n('top'),
      end: n('end'),
      bottom: n('bottom'),
      start: n('start'),
    );
  }

  final double top;
  final double end;
  final double bottom;
  final double start;
}

class StudioGradient {
  const StudioGradient({
    required this.from,
    required this.to,
    this.angle = 180,
  });

  static StudioGradient? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final from = optString(json, 'from');
    final to = optString(json, 'to');
    if (from == null || to == null) return null;
    return StudioGradient(
      from: from,
      to: to,
      angle: optDouble(json, 'angle') ?? 180,
    );
  }

  final String from;
  final String to;

  /// Degrees, as in CSS: 180 from top to bottom.
  final double angle;
}

class StudioFont {
  const StudioFont({
    this.family,
    this.weight,
    this.size,
    this.lineHeight,
    this.letterSpacing,
    this.italic = false,
    this.underline = false,
    this.strike = false,
    this.uppercase = false,
  });

  static StudioFont? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    return StudioFont(
      family: optString(json, 'family'),
      weight: optInt(json, 'weight'),
      size: optDouble(json, 'size'),
      lineHeight: optDouble(json, 'line_height'),
      letterSpacing: optDouble(json, 'letter_spacing'),
      italic: boolOr(json, 'italic', false),
      underline: boolOr(json, 'underline', false),
      strike: boolOr(json, 'strike', false),
      uppercase: boolOr(json, 'uppercase', false),
    );
  }

  final String? family;
  final int? weight;
  final double? size;
  final double? lineHeight;
  final double? letterSpacing;
  final bool italic;
  final bool underline;

  /// 107.2 Struck through (an old price).
  final bool strike;

  /// 107.2 In capitals; scripts without capitals are unchanged.
  final bool uppercase;
}

/// 107.2 Each corner rounded on its own, instead of [StudioNode.radius];
/// logical corners.
class StudioCorners {
  const StudioCorners({
    this.topStart = 0,
    this.topEnd = 0,
    this.bottomEnd = 0,
    this.bottomStart = 0,
  });

  static StudioCorners? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    double corner(String key) =>
        (optDouble(json, key) ?? 0).clamp(0, 500).toDouble();
    return StudioCorners(
      topStart: corner('top_start'),
      topEnd: corner('top_end'),
      bottomEnd: corner('bottom_end'),
      bottomStart: corner('bottom_start'),
    );
  }

  final double topStart;
  final double topEnd;
  final double bottomEnd;
  final double bottomStart;
}

/// 107.2 A colour over the element's picture.
class StudioOverlay {
  const StudioOverlay({required this.color, required this.opacity});

  static StudioOverlay? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    final color = optString(json, 'color');
    final opacity = optDouble(json, 'opacity');
    if (color == null || opacity == null) return null;
    return StudioOverlay(color: color, opacity: opacity.clamp(0, 1).toDouble());
  }

  final String color;
  final double opacity;
}

enum StudioEnter { none, fade, slideUp, slideDown, slideStart, slideEnd, zoom }

enum StudioPress { none, shrink, bounce }

enum StudioLoop { none, pulse, float, shake }

class StudioMotion {
  const StudioMotion({
    this.enter = StudioEnter.none,
    this.durationMs = 400,
    this.delayMs = 0,
    this.press = StudioPress.none,
    this.loop = StudioLoop.none,
  });

  static StudioMotion? tryParse(Object? value) {
    if (value is! Map) return null;
    final json = asJson(value);
    return StudioMotion(
      enter: enumFromSnake(StudioEnter.values, json['enter'], StudioEnter.none),
      durationMs: intOr(json, 'duration_ms', 400).clamp(100, 3000),
      delayMs: intOr(json, 'delay_ms', 0).clamp(0, 5000),
      press: enumFrom(StudioPress.values, json['press'], StudioPress.none),
      loop: enumFrom(StudioLoop.values, json['loop'], StudioLoop.none),
    );
  }

  final StudioEnter enter;
  final int durationMs;
  final int delayMs;
  final StudioPress press;
  final StudioLoop loop;

  bool get moves =>
      enter != StudioEnter.none ||
      press != StudioPress.none ||
      loop != StudioLoop.none;
}

enum StudioAlign { start, center, end, between, around }

enum StudioCross { start, center, end, stretch }

enum StudioPin { none, top, bottom }

/// 258 `soft`: a wide, very light shadow under a card, by day only.
enum StudioShadow { none, light, medium, strong, soft }

enum StudioTextAlign { start, center, end }

/// 128.8 `rating`: the element's own text, a star and the entry's rating.
enum StudioBind {
  title,
  subtitle,
  image,
  price,
  badge,
  rating,
  sale,
  wasPrice,

  /// 258 B An entry's first category (a course's PART 2); nothing without.
  tag,

  /// 258 B Shown only when the student is enrolled ("Enrolled" as text).
  enrolled,

  /// 258 B A course's short line (its format); nothing without.
  line,

  /// 289.14 A product's "Buy X, get Y" offer ("Buy 2, get 1 free");
  /// nothing without.
  offer,

  /// 289.16 A product's group price ("Group price ₺350"); nothing without
  /// a group deal.
  groupPrice,
}

enum StudioVisibility { everyone, signedIn, signedOut }

enum StudioPlatform { android, ios }

/// 103R `StudioNode`: one element of a Studio page.
class StudioNode {
  const StudioNode({
    required this.id,
    required this.type,
    this.name,
    this.children = const [],
    this.width,
    this.height,
    this.minHeight,
    this.aspectRatio,
    this.padding,
    this.margin,
    this.gap = 0,
    this.align = StudioAlign.start,
    this.cross = StudioCross.stretch,
    this.selfAlign,
    this.columns = 2,
    this.pin = StudioPin.none,
    this.background,
    this.color,
    this.darkBackground,
    this.darkColor,
    this.gradient,
    this.imageBackgroundUrl,
    this.radius = 0,
    this.corners,
    this.rotation = 0,
    this.overlay,
    this.borderColor,
    this.darkBorderColor,
    this.borderWidth = 0,
    this.shadow = StudioShadow.none,
    this.opacity = 1,
    this.font,
    this.textAlign = StudioTextAlign.start,
    this.givenTextAlign,
    this.text,
    this.title,
    this.endsAt,
    this.maxLines,
    this.imageUrl,
    this.contain = false,
    this.icon,
    this.iconAtStart = false,
    this.iconSize = 24,
    this.givenIconSize,
    this.videoUrl,
    this.autoplay = false,
    this.intervalMs = 4000,
    this.perView = 1,
    this.dots = true,
    this.indicator = StudioIndicator.dots,
    this.place,
    this.categoriesStyle = CategoriesStyle.chips,
    this.categoryMenu = const StudioCategoryMenu(),
    this.swatchSquare = false,
    this.swatchSize = 36,
    this.quizQuestions = const [],
    this.deliverySlots = const StudioDeliverySlots(),
    this.giftSentence = StudioGiftSentencePart.sentence,
    this.showcase,
    this.cutout = false,
    this.compactAdd = false,
    this.noAdd = false,
    this.cartCount = false,
    this.tech = const StudioTech(),
    this.productPart = const StudioProductPart(),
    this.boutiques,
    this.look,
    this.techServed,
    this.code,
    this.recent = false,
    this.heads,
    this.scroll = false,
    this.source,
    this.layout = ItemsLayout.grid,
    this.card,
    this.bind,
    this.commerce,
    this.items = const [],
    this.categories = const [],
    this.form,
    this.map,
    this.rating,
    this.action,
    this.platforms,
    this.visibility = StudioVisibility.everyone,
    this.motion,
    this.hidden = false,
    this.market,
    this.learning,
    this.scrim,
    this.liveStatus,
    this.tracking,
    this.liveLook,
    this.mapDrawing,
    this.overlap = 0,
    this.school,
    this.learningStyle = StudioLearningStyle.card,
    this.learningDays = StudioLearningDays.none,
    this.learningAccent,
    this.learningDarkAccent,
    this.learningTint,
    this.learningDarkTint,
    this.learningIdle,
    this.learningDarkIdle,
    // 129 Premium motion & media.
    this.mirror = false,
    this.kenBurns = false,
    this.monoTone = false,
    this.slides = const [],
    this.storySize = 68,
    this.images = const [],
    this.marqueeSpeed = 40,
    this.marqueeToStart = true,
    this.marqueePauses = true,
    this.marqueeSize = 36,
    this.glass = false,
    this.parallaxSpeed = 0.5,
    this.galleryLayout = StudioGalleryLayout.masonry,
    this.galleryRadius = 16,
    this.galleryCaptions = false,
    this.compareAt = 50,
    this.indicatorTop = false,
    this.indicatorInset = 12,
    this.indicatorColor,
    this.slideCount,
    this.marqueeTilt = 0,
    this.marqueeDot = false,
    this.marqueeChips = false,
    this.captionPill = false,
    this.segmentCount = 5,
    this.segmentsDone = 0,
    this.segmentPart = 0,
    this.segmentHeight = 3,
    this.segmentsFromCourse = false,
    // 129.11–129.20
    this.entries = const [],
    this.premium,
    this.surface,
  });

  /// Null for a type this app doesn't know (left out with what it holds),
  /// or one it can't read.
  static StudioNode? tryParse(
    Object? value, {
    int depth = 0,
    bool tablet = false,
  }) {
    if (value is! Map || depth > 16) return null;
    try {
      final json = tablet ? _onTablet(asJson(value)) : asJson(value);
      final id = reqString(json, 'id');
      final type = enumOrNull(StudioNodeType.values, json['type']);
      if (type == null) return null;
      double n(String key, double fallback, double min, double max) =>
          (optDouble(json, key) ?? fallback).clamp(min, max).toDouble();
      // 159 A layer's top bar at its automatic size, as Studio draws it.
      final rawChildren =
          type == StudioNodeType.stack && json['children'] is List
          ? _autoSizedLayers(json['children'] as List)
          : json['children'];
      final rawPlatforms = json['platforms'];
      final mapJson = json['map'];
      return StudioNode(
        id: id,
        type: type,
        name: optString(json, 'name'),
        children: [
          for (final child in rawChildren is List ? rawChildren : const [])
            ?StudioNode.tryParse(child, depth: depth + 1, tablet: tablet),
        ],
        width: StudioSize.tryParse(json['width']),
        height: StudioSize.tryParse(json['height']),
        minHeight: optDouble(json, 'min_height'),
        aspectRatio: optDouble(json, 'aspect_ratio'),
        padding: StudioSides.tryParse(json['padding']),
        margin: StudioSides.tryParse(json['margin']),
        gap: n('gap', 0, 0, 200),
        align: enumFrom(StudioAlign.values, json['align'], StudioAlign.start),
        cross: enumFrom(StudioCross.values, json['cross'], StudioCross.stretch),
        selfAlign: enumOrNull(StudioCross.values, json['self_align']),
        columns: intOr(json, 'columns', 2).clamp(1, 6),
        pin: enumFrom(StudioPin.values, json['pin'], StudioPin.none),
        background: optString(json, 'background'),
        color: optString(json, 'color'),
        darkBackground: optString(json, 'dark_background'),
        darkColor: optString(json, 'dark_color'),
        gradient: StudioGradient.tryParse(json['gradient']),
        imageBackgroundUrl: optString(json, 'image_background_url'),
        radius: n('radius', 0, 0, 500),
        corners: StudioCorners.tryParse(json['corners']),
        rotation: n('rotation', 0, -180, 180),
        overlay: StudioOverlay.tryParse(json['overlay']),
        borderColor: optString(json, 'border_color'),
        darkBorderColor: optString(json, 'dark_border_color'),
        borderWidth: n('border_width', 0, 0, 20),
        shadow: enumFrom(
          StudioShadow.values,
          json['shadow'],
          StudioShadow.none,
        ),
        opacity: n('opacity', 1, 0, 1),
        font: StudioFont.tryParse(json['font']),
        textAlign: enumFrom(
          StudioTextAlign.values,
          json['text_align'],
          StudioTextAlign.start,
        ),
        givenTextAlign: enumOrNull(StudioTextAlign.values, json['text_align']),
        text: optString(json, 'text'),
        title: optString(json, 'title'),
        endsAt: DateTime.tryParse(optString(json, 'ends_at') ?? ''),
        maxLines: optInt(json, 'max_lines'),
        imageUrl: optString(json, 'image_url'),
        contain: json['fit'] == 'contain',
        icon: optString(json, 'icon'),
        iconAtStart: json['icon_position'] == 'start',
        iconSize: n('icon_size', 24, 8, 200),
        givenIconSize: optDouble(json, 'icon_size')?.clamp(8, 200).toDouble(),
        videoUrl: optString(json, 'video_url'),
        autoplay: boolOr(json, 'autoplay', false),
        intervalMs: intOr(json, 'interval_ms', 4000).clamp(1500, 20000),
        perView: n('per_view', 1, 1, 4),
        dots: boolOr(json, 'dots', true),
        indicator: enumFrom(
          StudioIndicator.values,
          json['indicator'],
          StudioIndicator.dots,
        ),
        place: StudioPlace.tryParse(json['place']),
        categoriesStyle: enumFrom(
          CategoriesStyle.values,
          json['style'],
          CategoriesStyle.chips,
        ),
        categoryMenu: StudioCategoryMenu.tryParse(json['category_menu']),
        swatchSquare:
            json['swatches'] is Map &&
            (json['swatches'] as Map)['shape'] == 'square',
        swatchSize: json['swatches'] is Map
            ? (optDouble(asJson(json['swatches']), 'size') ?? 36)
                  .clamp(24, 64)
                  .toDouble()
            : 36,
        quizQuestions: json['quiz'] is Map
            ? StudioEntry.listFrom((json['quiz'] as Map)['questions'])
            : const [],
        deliverySlots: StudioDeliverySlots.tryParse(json['delivery_slots']),
        giftSentence: enumFrom(
          StudioGiftSentencePart.values,
          json['gift_sentence'] is Map
              ? (json['gift_sentence'] as Map)['part']
              : null,
          StudioGiftSentencePart.sentence,
        ),
        showcase: StudioShowcase.tryParse(json['showcase']),
        cutout: boolOr(json, 'cutout', false),
        compactAdd: json['add_button'] == 'compact',
        noAdd: json['add_button'] == 'none',
        cartCount: boolOr(json, 'cart_count', false),
        tech: StudioTech.tryParse(json['tech']),
        productPart: StudioProductPart.tryParse(json['product_part']),
        boutiques: type == StudioNodeType.boutiques
            ? StudioBoutiques.tryParse(json)
            : null,
        look: StudioLook.tryParse(json['look_scene']),
        techServed: StudioTechServed.tryParse(json['tech_served']),
        code: optString(json, 'code'),
        recent: boolOr(json, 'recent', false),
        heads: optString(json, 'heads'),
        scroll: boolOr(json, 'scroll', false),
        source: enumOrNull(ItemSource.values, json['source']),
        layout: enumFrom(ItemsLayout.values, json['layout'], ItemsLayout.grid),
        card: StudioNode.tryParse(
          json['card'],
          depth: depth + 1,
          tablet: tablet,
        ),
        bind: enumOrNull(StudioBind.values, json['bind']),
        commerce: StudioCommerce.tryParse(json),
        items: _entries(json, 'items', _itemOrNull),
        categories: _entries(json, 'categories', _categoryOrNull),
        form: json['form'] is Map
            ? FormBlock.tryParse(asJson(json['form'], 'form'), id: id)
            : null,
        map: mapJson is Map ? StudioMapPlace.tryParse(asJson(mapJson)) : null,
        market: StudioMarket.tryParse(json['market']),
        learning: json['learning'] is Map
            ? studioLearningSection((json['learning'] as Map)['section'])
            : null,
        scrim: StudioScrim.tryParse(json['scrim']),
        liveStatus: json['live_status'] is Map
            ? enumOrNull(
                StudioLiveSource.values,
                (json['live_status'] as Map)['source'],
              )
            : null,
        tracking: StudioTracking.tryParse(json['tracking']),
        // 130 The live cards' premium looks.
        liveLook: StudioLiveLookStyle.tryParse(
          json['type'] == 'tracking' ? json['tracking'] : json['live_status'],
        ),
        mapDrawing: StudioMapDrawing.tryParse(json['map_drawing']),
        overlap: n('overlap', 0, 0, 400),
        school: json['school'] is Map
            ? enumOrNull(
                StudioSchoolSection.values,
                (json['school'] as Map)['section'],
              )
            : null,
        learningStyle: json['learning'] is Map
            ? studioLearningStyle((json['learning'] as Map)['style'])
            : StudioLearningStyle.card,
        learningDays: json['learning'] is Map
            ? studioLearningDays((json['learning'] as Map)['days'])
            : StudioLearningDays.none,
        learningAccent: _learningColour(json, 'accent'),
        learningDarkAccent: _learningColour(json, 'dark_accent'),
        learningTint: _learningColour(json, 'tint'),
        learningDarkTint: _learningColour(json, 'dark_tint'),
        learningIdle: _learningColour(json, 'idle'),
        learningDarkIdle: _learningColour(json, 'dark_idle'),
        // 129.11–129.20 A premium element's list and options; a layout's
        // premium card style.
        entries: StudioEntry.listFrom(json['entries']),
        premium: StudioPremium.tryParse(json),
        surface: StudioSurface.tryParse(json['surface']),
        rating: optDouble(json, 'rating'),
        action: PageAction.tryParse(json['action']),
        platforms: rawPlatforms is List
            ? [
                for (final p in rawPlatforms)
                  ?enumOrNull(StudioPlatform.values, p),
              ]
            : null,
        visibility: enumFromSnake(
          StudioVisibility.values,
          json['visibility'],
          StudioVisibility.everyone,
        ),
        motion: StudioMotion.tryParse(json['motion']),
        hidden: boolOr(json, 'hidden', false),
        // 129 Premium motion & media.
        kenBurns: boolOr(json, 'ken_burns', false),
        mirror: boolOr(json, 'mirror', false),
        // 130.61 A photo in black and white (`tone` mono).
        monoTone: json['tone'] == 'mono',
        slides: _entries(json, 'slides', StudioStoryEntry.tryParse),
        storySize: json['stories'] is Map
            ? (optDouble(asJson(json['stories']), 'size') ?? 68)
                  .clamp(52, 96)
                  .toDouble()
            : 68,
        images: _entries(json, 'images', StudioPhoto.tryParse),
        marqueeSpeed: _premium(json, 'marquee', 'speed', 40, 10, 200),
        marqueeToStart:
            !(json['marquee'] is Map &&
                (json['marquee'] as Map)['direction'] == 'end'),
        marqueePauses:
            !(json['marquee'] is Map &&
                (json['marquee'] as Map)['pause_on_press'] == false),
        marqueeSize: _premium(json, 'marquee', 'size', 36, 16, 120),
        glass: boolOr(json, 'glass', false),
        parallaxSpeed: _premium(json, 'parallax', 'speed', 0.5, 0.1, 0.9),
        galleryLayout: json['gallery'] is Map
            ? enumFrom(
                StudioGalleryLayout.values,
                (json['gallery'] as Map)['layout'],
                StudioGalleryLayout.masonry,
              )
            : StudioGalleryLayout.masonry,
        galleryRadius: _premium(json, 'gallery', 'radius', 16, 0, 40),
        galleryCaptions:
            json['gallery'] is Map &&
            (json['gallery'] as Map)['captions'] == true,
        compareAt: _premium(json, 'compare', 'at', 50, 5, 95),
        indicatorTop:
            json['indicator_look'] is Map &&
            (json['indicator_look'] as Map)['at'] == 'top',
        indicatorInset: _premium(json, 'indicator_look', 'inset', 12, 0, 400),
        indicatorColor: json['indicator_look'] is Map
            ? optString(asJson(json['indicator_look']), 'color')
            : null,
        slideCount: json['indicator_look'] is Map
            ? switch ((json['indicator_look'] as Map)['count']) {
                'plain' => false,
                'padded' => true,
                _ => null,
              }
            : null,
        marqueeTilt: _premium(json, 'marquee', 'tilt', 0, -8, 8),
        marqueeDot:
            json['marquee'] is Map && (json['marquee'] as Map)['dot'] == true,
        marqueeChips:
            json['marquee'] is Map && (json['marquee'] as Map)['chips'] == true,
        captionPill: json['caption_style'] == 'pill',
        segmentCount: _premium(json, 'segments', 'count', 5, 2, 40).round(),
        segmentsDone: _premium(json, 'segments', 'done', 0, 0, 40).round(),
        segmentPart: _premium(json, 'segments', 'part', 0, 0, 1),
        segmentHeight: _premium(json, 'segments', 'height', 3, 2, 10),
        segmentsFromCourse:
            json['segments'] is Map &&
            (json['segments'] as Map)['source'] == 'course',
      );
    } on FormatException {
      return null;
    }
  }

  /// 129 A number of a premium element's settings (`marquee.speed`), kept
  /// within its bounds; [fallback] when missing.
  static double _premium(
    Json json,
    String object,
    String key,
    double fallback,
    double min,
    double max,
  ) {
    final o = json[object];
    if (o is! Map) return fallback;
    return (optDouble(asJson(o), key) ?? fallback).clamp(min, max).toDouble();
  }

  /// 159 A stack's layers at their automatic sizes (Studio's
  /// lib/studio/auto-size.ts `autoSized`, which the hosted API serves too):
  /// a cover's top bar (a row over the first layer holding two or more
  /// elements that open something: Leqaa's search, wordmark and bag) spans
  /// the cover unless its size was set by hand (`manual_size`), and when
  /// nothing in it fills, its one text takes the room between its buttons,
  /// so the bag sits at the edge whatever width the bar was given before
  /// Studio asked (Kech Flora's, from a corner drag, put it three quarters
  /// of the way across). Everything else as it is.
  static List<Object?> _autoSizedLayers(List<Object?> layers) {
    final out = <Object?>[];
    var first = true;
    for (final layer in layers) {
      if (!_shown(layer)) {
        out.add(layer);
      } else if (first) {
        first = false;
        out.add(layer);
      } else {
        final json = layer as Map;
        out.add(_coverBar(json) ? _autoBar(asJson(json)) : json);
      }
    }
    return out;
  }

  static bool _shown(Object? json) => json is Map && json['hidden'] != true;

  static bool _byHand(Map<dynamic, dynamic> json) => json['manual_size'] is Map;

  static bool _coverBar(Map<dynamic, dynamic> json) {
    if (json['type'] != 'row' ||
        json['scroll'] == true ||
        json['place'] is Map ||
        json['children'] is! List) {
      return false;
    }
    final opening = (json['children'] as List).where(
      (k) =>
          _shown(k) && ((k as Map)['type'] == 'button' || k['action'] is Map),
    );
    return opening.length >= 2;
  }

  static Map<String, dynamic> _autoBar(Map<String, dynamic> bar) {
    final out = _byHand(bar) ? bar : _filling(bar);
    final shown = [
      for (final k in out['children'] as List)
        if (_shown(k)) k as Map,
    ];
    if (shown.any((k) => k['width'] == 'fill')) return out;
    final texts = [
      for (final k in shown)
        if (k['type'] == 'text') k,
    ];
    if (texts.length != 1 || _byHand(texts.single)) return out;
    final word = texts.single;
    return {
      ...out,
      'children': [
        for (final k in out['children'] as List)
          identical(k, word) ? _filling(asJson(k)) : k,
      ],
    };
  }

  /// Across all the room it has, on phones and tablets.
  static Map<String, dynamic> _filling(Map<String, dynamic> json) {
    final tablet = json['tablet'];
    return {
      ...json,
      'width': 'fill',
      if (tablet is Map) 'tablet': {...asJson(tablet)}..remove('width'),
    };
  }

  /// Editor audit 3.3: the element with its tablet changes (`tablet`) put
  /// over it; its font's fields one by one.
  static Map<String, dynamic> _onTablet(Map<String, dynamic> json) {
    final raw = json['tablet'];
    if (raw is! Map) return json;
    final changes = asJson(raw);
    final font = json['font'];
    final tabletFont = changes['font'];
    return {
      ...json,
      ...changes,
      if (font is Map && tabletFont is Map)
        'font': {...asJson(font), ...asJson(tabletFont)},
    };
  }

  final String id;
  final StudioNodeType type;

  /// The element's name in Studio's layers. 159 What a screen reader says
  /// for an element that opens something without words of its own. 171 A
  /// heading of the same name just before a timeline that follows the
  /// person's order is its title, left out with it when there is no order.
  final String? name;
  final List<StudioNode> children;
  final StudioSize? width;
  final StudioSize? height;
  final double? minHeight;
  final double? aspectRatio;
  final StudioSides? padding;
  final StudioSides? margin;
  final double gap;
  final StudioAlign align;
  final StudioCross cross;
  final StudioCross? selfAlign;
  final int columns;
  final StudioPin pin;
  final String? background;
  final String? color;
  final String? darkBackground;
  final String? darkColor;
  final StudioGradient? gradient;
  final String? imageBackgroundUrl;
  final double radius;

  /// 107.2 Each corner on its own; null, [radius] for all four.
  final StudioCorners? corners;

  /// 107.2 Degrees, clockwise.
  final double rotation;

  /// 107.2 A colour over the picture (an image, or the background picture).
  final StudioOverlay? overlay;
  final String? borderColor;

  /// 128.8 The border in dark mode; null, [borderColor].
  final String? darkBorderColor;
  final double borderWidth;
  final StudioShadow shadow;
  final double opacity;
  final StudioFont? font;
  final StudioTextAlign textAlign;

  /// App audit: the alignment the owner chose, null when none (a button's
  /// words are then in its middle, as the editor draws them).
  final StudioTextAlign? givenTextAlign;
  final String? text;

  /// 107.3 For a child of an accordion or tabs: its question or tab name.
  final String? title;

  /// 107.3 For a countdown: when the time is up.
  final DateTime? endsAt;
  final int? maxLines;
  final String? imageUrl;

  /// The whole picture shows, instead of filling its frame.
  final bool contain;

  /// A Google Material Symbols (Rounded) name.
  final String? icon;
  final bool iconAtStart;
  final double iconSize;

  /// App audit: the icon size the owner chose, null when none (a button's
  /// and a list's icons are then 20, as the editor draws them).
  final double? givenIconSize;
  final String? videoUrl;
  final bool autoplay;
  final int intervalMs;
  final double perView;
  final bool dots;

  /// 112.4 For a slider: how it shows where it is.
  final StudioIndicator indicator;

  /// 112.4 For a child of a stack: its place, in percent.
  final StudioPlace? place;

  /// 112.4 For categories: chips, tiles, pictures or circles; 208 or rows.
  final CategoriesStyle categoriesStyle;

  /// 208 For categories drawn as rows: the category menu's look.
  final StudioCategoryMenu categoryMenu;

  /// 209 For swatches: rounded squares rather than circles, and their size.
  final bool swatchSquare;
  final double swatchSize;

  /// 209 For a quiz: its questions (each `title` the question, its `text`
  /// the answers one per line; answer n counts for result n, the entries).
  final List<StudioEntry> quizQuestions;

  /// 313 For `gift_sentence`: which part of it this is.
  final StudioGiftSentencePart giftSentence;

  /// 313 For `items` of products: shown off on a stage or as a flower.
  final StudioShowcase? showcase;

  /// 313 For `image`: the photo without its plain white backdrop, on the
  /// element's own colour.
  final bool cutout;

  /// 313 For `items` of products whose cards carry Add to cart: a round +
  /// beside each row in place of the wide button under it.
  final bool compactAdd;

  /// 313 No Add to cart on its cards (one bouquet shown to be opened).
  final bool noAdd;

  /// 313 For `icon`: how many are in the cart in its place, once there are.
  final bool cartCount;

  /// 210 For `delivery_slots`: its days and whether it says the team assembles.
  final StudioDeliverySlots deliverySlots;

  /// 211 For the tech elements: what they show, and what the server filled.
  final StudioTech tech;

  /// 228 For the product page's elements ([studioProductTypes]).
  final StudioProductPart productPart;

  /// 289 A `boutiques` element's style, count and title; null for others.
  final StudioBoutiques? boutiques;

  /// 311 For [StudioNodeType.lookScene].
  final StudioLook? look;
  final StudioTechServed? techServed;

  /// 112.4 For a coupon: the code people copy.
  final String? code;

  /// 131 The flash sale, the sale on a products list's cards, the coupon's
  /// look and the shop's coupon it shows; null for none.
  final StudioCommerce? commerce;

  /// 112.4 For a list of products: the ones this person opened lately on
  /// this phone, filled by the app.
  final bool recent;

  /// 164 The title of the sibling list with this ID: hidden with it (a
  /// list with nothing to show leaves no title over nothing).
  final String? heads;

  /// 107.2 For a row: it scrolls sideways, its children keeping their widths.
  final bool scroll;

  /// 129.1 For a slider: the open slide's photo grows slowly (Ken Burns).
  /// 258 An icon drawn the other way round right to left.
  final bool mirror;

  final bool kenBurns;

  /// 130.61 For a picture, a photo hero or a parallax banner: its photo in
  /// black and white (`tone` mono); otherwise in colour.
  final bool monoTone;

  /// 129.2 For [StudioNodeType.stories]: the stories, in order.
  final List<StudioStoryEntry> slides;

  /// 129.2 For [StudioNodeType.stories]: each round photo's size across.
  final double storySize;

  /// 129.3 For [StudioNodeType.marquee]: its logos or photos, after its
  /// words.
  final List<StudioPhoto> images;

  /// 129.3 For [StudioNodeType.marquee]: points a second.
  final double marqueeSpeed;

  /// 129.3 For [StudioNodeType.marquee]: it runs toward the start (else
  /// the end).
  final bool marqueeToStart;

  /// 129.3 For [StudioNodeType.marquee]: held still while pressed.
  final bool marqueePauses;

  /// 129.3 For [StudioNodeType.marquee]: how tall its pictures are.
  final double marqueeSize;

  /// 129.4 and 129.7 For a video or parallax banner: its words in a
  /// frosted panel.
  final bool glass;

  /// 129.7 For [StudioNodeType.parallaxBanner]: how much slower than the
  /// page its photo moves, 0.1 to 0.9.
  final double parallaxSpeed;

  /// 129.5 For [StudioNodeType.gallery]: how it lays out its photos.
  final StudioGalleryLayout galleryLayout;

  /// 129.5 For [StudioNodeType.gallery]: each photo's corners.
  final double galleryRadius;

  /// 129.5 For [StudioNodeType.gallery]: each photo's caption over it.
  final bool galleryCaptions;

  /// 129.6 For [StudioNodeType.beforeAfter]: where the divider starts, in
  /// percent from the start side.
  final double compareAt;

  /// 129.1 For a slider: its indicator at the top (else the foot), this far
  /// from that edge, the open slide's line or dot in this colour; with
  /// [slideCount], "1/3" (false) or "01/03" (true) beside it.
  final bool indicatorTop;
  final double indicatorInset;
  final String? indicatorColor;
  final bool? slideCount;

  /// 129.3 For a ticker: the band turned this many degrees, a dot between
  /// its words, each word in an outlined pill.
  final double marqueeTilt;
  final bool marqueeDot;
  final bool marqueeChips;

  /// 129.5 For a gallery: its captions in a frosted pill (else on a shade).
  final bool captionPill;

  /// 129.1 For [StudioNodeType.segments]: how many, how many done, how much
  /// of the next one, how tall; or the student's course in progress.
  final int segmentCount;
  final int segmentsDone;
  final double segmentPart;
  final double segmentHeight;
  final bool segmentsFromCourse;

  /// 129.5 A masonry gallery's columns: 2 or 3.
  int get galleryColumns => columns.clamp(2, 3);
  final ItemSource? source;
  final ItemsLayout layout;

  /// For [StudioNodeType.items]: the card drawn for each entry; null, the
  /// app's own card.
  final StudioNode? card;
  final StudioBind? bind;
  final List<PageItem> items;
  final List<Category> categories;

  /// For [StudioNodeType.form], as a form block with this element's id.
  final FormBlock? form;
  final StudioMapPlace? map;
  final double? rating;
  final PageAction? action;

  /// Null: both.
  final List<StudioPlatform>? platforms;
  final StudioVisibility visibility;
  final StudioMotion? motion;

  /// 107.2 Kept in the editor only; the servers leave it out, and the app
  /// doesn't draw one that reaches it.
  final bool hidden;

  /// 115 For [StudioNodeType.market]: which section it is.
  final StudioMarket? market;

  /// 123 For [StudioNodeType.learning]: which of the student's cards it is.
  final StudioLearningSection? learning;

  /// 128 A shade over its picture, darker at its ends (a
  /// [StudioNodeType.photoHero]'s photo too).
  final StudioScrim? scrim;

  /// 128 For [StudioNodeType.liveStatus]: whose order it follows.
  final StudioLiveSource? liveStatus;

  /// 128 For [StudioNodeType.tracking]: what it follows.
  final StudioTracking? tracking;

  /// 130 For [StudioNodeType.liveStatus] and [StudioNodeType.tracking]: the
  /// premium look it is drawn in; null, its own card.
  final StudioLiveLookStyle? liveLook;

  /// 128 For [StudioNodeType.mapHeader]: its markers.
  final StudioMapDrawing? mapDrawing;

  /// 128 For the covers: how far their last element hangs over their foot.
  final double overlap;

  /// 128 For [StudioNodeType.school]: which part of the school day it is.
  final StudioSchoolSection? school;

  /// 128.8 How that card is drawn.
  final StudioLearningStyle learningStyle;

  /// 130.18 The week's days under a streak.
  final StudioLearningDays learningDays;

  /// 258 For the `panel` look: the plate's kicker and the ticket's day
  /// (`accent`), and the ticket's stub (`tint`), by day and by night (#RRGGBB).
  final String? learningAccent;
  final String? learningDarkAccent;
  final String? learningTint;
  final String? learningDarkTint;

  /// 258 The ticket's dot before the class starts, by day and by night.
  final String? learningIdle;
  final String? learningDarkIdle;

  /// 129.11–129.20 A premium element's list (its quotes, plans, numbers,
  /// bars, steps or tiles) and its options.
  final List<StudioEntry> entries;
  final StudioPremium? premium;

  /// 129.18 A layout's premium card style.
  final StudioSurface? surface;

  bool get holdsChildren => switch (type) {
    StudioNodeType.row ||
    StudioNodeType.column ||
    StudioNodeType.stack ||
    StudioNodeType.grid ||
    StudioNodeType.slider ||
    StudioNodeType.accordion ||
    StudioNodeType.tabs ||
    // 128 The covers hold what lies over them.
    StudioNodeType.photoHero ||
    StudioNodeType.mapHeader ||
    // 129.16 A profile card holds its badges and buttons.
    StudioNodeType.profileCard => true,
    _ => false,
  };
}

/// 103R `StudioMap`: a place on the map.
class StudioMapPlace {
  const StudioMapPlace({
    required this.lat,
    required this.lng,
    this.zoom = 15,
    this.label,
  });

  static StudioMapPlace? tryParse(Json json) {
    final lat = optDouble(json, 'lat');
    final lng = optDouble(json, 'lng');
    if (lat == null || lng == null || lat.abs() > 90 || lng.abs() > 180) {
      return null;
    }
    return StudioMapPlace(
      lat: lat,
      lng: lng,
      zoom: optDouble(json, 'zoom') ?? 15,
      label: optString(json, 'label'),
    );
  }

  final double lat;
  final double lng;
  final double zoom;
  final String? label;
}

PageItem? _itemOrNull(Json json) {
  try {
    return PageItem.fromJson(json);
  } on FormatException {
    return null;
  }
}

Category? _categoryOrNull(Json json) {
  try {
    return Category.fromJson(json);
  } on FormatException {
    return null;
  }
}

/// [enumFromSnake] without a fallback: null for a value this app doesn't know.
T? _snakeOrNull<T extends Enum>(List<T> values, Object? wire) {
  for (final value in values) {
    if (snake(value) == wire) return value;
  }
  return null;
}
