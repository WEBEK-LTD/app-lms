import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/config/build_config_data.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/providers.dart';
import '../../../core/routing/app_router.dart';
import '../../../core/routing/paths.dart';
import '../../../core/services/external_links.dart';
import '../../../core/web/url_policy.dart';
import '../../../core/web/web_page_screen.dart';
import '../../../core/auth/auth_controller.dart';
import '../../travel/travel_paths.dart';
import '../../car_showroom/showroom_paths.dart';
import '../../home_services/hs_paths.dart';
import '../../realty/realty_paths.dart';
import '../../../core/l10n/language.dart';
import '../account/choice_sheet.dart';
import '../account/sign_out.dart';
import 'more_tabs.dart';
import 'screen_page.dart';

/// Runs a tab's, button's or card's action. Actions this app type can't
/// follow (a product in an Academy app, a post) do nothing. 161 Whether it
/// opened something: false for one that opens nothing here.
bool runPageAction(BuildContext context, WidgetRef ref, PageAction? action) {
  if (action == null) return false;
  final appType = ref.read(appEnvironmentProvider).build.appType;
  switch (action.type) {
    case PageActionType.page:
    case PageActionType.screen:
      // 162 Build your bouquet, when the shop has it set up; else its shop.
      if (opensBouquet(ref, action)) {
        context.push(Paths.bouquet);
        return true;
      }
      // 304 The app's languages, over the settings that list them.
      if (action.flow == ActionFlow.language &&
          action.screen == BuiltInScreen.settings &&
          ref.read(availableLanguagesProvider).length > 1) {
        pickLanguage(context, ref);
        return true;
      }
      // 211 The trade-in estimator, or Build your PC, when the shop has it.
      final flow = techFlowLocation(ref, action);
      if (flow != null) {
        context.push(flow);
        return true;
      }
      final location = actionLocation(ref, action);
      if (location == null) return false;
      openLocation(context, location);
    case PageActionType.course:
      final id = action.courseId;
      if (id == null || appType != AppType.lms) return false;
      context.push(Paths.course(id));
    case PageActionType.item:
      final item = action.item;
      // 152 A store's product the owner linked opens it; none chosen opens
      // the shop, and so does one the shop no longer has (its page sends
      // the person there).
      if (_linksProduct(item, appType)) {
        final id = int.tryParse(item?.id.trim() ?? '');
        if (id == null || id < 1) {
          openShop(context, ref);
        } else {
          context.push(Paths.linkedProduct(id));
        }
        return true;
      }
      final location = item == null ? null : itemLocation(item, appType);
      if (location == null) return false;
      context.push(location);
    case PageActionType.url:
      final url = action.url;
      final uri = _linkOf(url);
      if (uri == null) return false;
      // 242 A link the owner typed in the dashboard (a tab's, a button's,
      // a banner's): allowed as theirs, still through the one check.
      if (!isAllowedUrl(
        uri,
        ref.read(urlContextProvider).copyWith(ownerSet: true),
      )) {
        return false;
      }
      if (action.openIn == OpenIn.browser ||
          !(uri.scheme == 'https' || uri.scheme == 'http')) {
        openExternal(url!);
      } else {
        // 122 With the owner's choices the link isn't shown: no title.
        // 271 Nor the site's address without them: only the close button.
        context.push(
          Paths.web,
          extra: WebPageArgs(
            url: url!,
            title: '',
            look: action.web,
            // 124.9 Signed in on the site; the camera and microphone if it asks.
            ownerPage: true,
          ),
        );
      }
    case PageActionType.more:
      // 109 The More tab's list, when the bar has one.
      final more = ref
          .read(shellTabsProvider)
          .where((t) => t.isMore)
          .firstOrNull;
      if (more == null) return false;
      showMoreTabs(context, ref, more.more);
    // 167 Studio's Sign out: asked first, then signed out.
    case PageActionType.signOut:
      confirmSignOut(context, ref);
  }
  return true;
}

/// 161 Where a page's or a screen's [action] opens in this app (120 a page
/// drawn around one of the app's screens opens the screen, which shows the
/// page: its tab when it is one); null for another kind of action, or one
/// that opens nothing here.
String? actionLocation(WidgetRef ref, PageAction action) {
  switch (action.type) {
    case PageActionType.page:
      final slug = action.pageSlug;
      if (slug == null || slug.isEmpty) return null;
      final around = screenOfPage(ref, slug);
      if (around != null) {
        return actionLocation(
          ref,
          PageAction(type: PageActionType.screen, screen: around),
        );
      }
      return Paths.page(slug);
    case PageActionType.screen:
      final screen = action.screen;
      if (screen == null) return null;
      final gate = ref.read(appGateProvider);
      final config = gate is GateReady ? gate.config : null;
      // 157 One of the shop's categories (a template's rings, chips and
      // tiles): the shop filtered to it.
      final appType = ref.read(appEnvironmentProvider).build.appType;
      final category = actionCategoryLocation(action, appType, config);
      if (category != null) return category;
      // 165 The shop on one of its categories (a story's button in
      // Dashboard › Stories); apps without one open the shop.
      final storyCategory = action.categoryId;
      if (screen == BuiltInScreen.courses && storyCategory != null) {
        final filtered = categoryLocation(
          appType == AppType.lms ? ItemSource.courses : ItemSource.products,
          appType,
          storyCategory,
        );
        if (filtered != null) return filtered;
      }
      final location = ref
          .read(appModuleProvider)
          .screenLocation(screen, config);
      // 179.6 One of the academy's teachers (Rawaq's faculty): their page,
      // where the app has the Teachers screen.
      final teacher = action.teacherId;
      if (screen == BuiltInScreen.teachers &&
          teacher != null &&
          location != null) {
        return Paths.teacherPage(teacher);
      }
      return location;
    case PageActionType.course ||
        PageActionType.item ||
        PageActionType.url ||
        PageActionType.more ||
        PageActionType.signOut:
      return null;
  }
}

/// 157 Where a screen action with a category opens: a store's shop
/// (its search) filtered to that category; null for any other action, and
/// for a restaurant, whose shop is its menu.
String? actionCategoryLocation(
  PageAction action,
  AppType appType,
  AppConfig? config,
) {
  final id = action.categoryId;
  if (id == null ||
      action.type != PageActionType.screen ||
      action.screen != BuiltInScreen.search ||
      config?.vertical == AppVertical.restaurant) {
    return null;
  }
  return categoryLocation(ItemSource.products, appType, id);
}

/// 162 Whether [action] opens Build your bouquet: a store's action with
/// `flow: bouquet` in an app whose shop has it set up (`StoreConfig.bouquet`).
bool opensBouquet(WidgetRef ref, PageAction action) {
  if (action.flow != ActionFlow.bouquet) return false;
  if (ref.read(appEnvironmentProvider).build.appType != AppType.store) {
    return false;
  }
  final gate = ref.read(appGateProvider);
  return gate is GateReady && gate.config.store?.bouquet != null;
}

/// 211 Where an action with `flow: trade_in` or `pc_builder` opens: the
/// trade-in estimator or Build your PC, in a store whose shop has it set
/// up (`StoreConfig.trade_in`, `pc_builder`); else null (its screen).
String? techFlowLocation(WidgetRef ref, PageAction action) {
  final flow = action.flow;
  if (flow != ActionFlow.tradeIn && flow != ActionFlow.pcBuilder) return null;
  if (ref.read(appEnvironmentProvider).build.appType != AppType.store) {
    return null;
  }
  final gate = ref.read(appGateProvider);
  if (gate is! GateReady) return null;
  final store = gate.config.store;
  return switch (flow) {
    ActionFlow.tradeIn when store?.tradeIn != null => Paths.tradeIn,
    ActionFlow.pcBuilder when store?.pcBuilder != null => Paths.pcBuilder,
    _ => null,
  };
}

/// 152 Whether [item] is one of a store's products, linked or not: a Studio
/// element the owner may link to a product (a bouquet's sizes and its
/// "Choose this bouquet"). One with no entry at all in a store is too.
bool _linksProduct(ItemRef? item, AppType appType) =>
    appType == AppType.store &&
    (item == null || item.source == ItemSource.products);

/// 161 Where the shop is: the app's catalog, as the templates' "shop" taps
/// open it (a store's search, a restaurant's menu, an academy's courses);
/// null for an app without one.
String? shopLocation(WidgetRef ref) {
  final gate = ref.read(appGateProvider);
  return ref
      .read(appModuleProvider)
      .screenLocation(
        BuiltInScreen.search,
        gate is GateReady ? gate.config : null,
      );
}

/// 152 Opens the shop, as the templates' "shop" taps do (the shop's search,
/// or a restaurant's menu): where a product link with no product, or one
/// the shop no longer has, goes (161 and a story's Open whose link opens
/// nothing). [instead]: in place of the screen on top (the product page
/// that found no product).
void openShop(BuildContext context, WidgetRef ref, {bool instead = false}) {
  final location = shopLocation(ref);
  if (location == null) return;
  if (instead) {
    replaceLocation(context, location);
  } else {
    openLocation(context, location);
  }
}

/// 161 What a story's Open opens (and a tap on a story without a photo):
/// the story's own link, from Studio or the dashboard, when it opens
/// something here other than the screen the story is on; else the shop,
/// never nothing, which left the person where they were: on Home. [from]
/// the screen the story is shown on (the router's place before the
/// stories opened).
void openStoryLink(
  BuildContext context,
  WidgetRef ref,
  PageAction? action, {
  String? from,
}) {
  final link = action != null && canOpenAction(ref, action) ? action : null;
  final at = link == null ? null : actionLocation(ref, link);
  final staysPut =
      at != null && from != null && Uri.parse(at).path == Uri.parse(from).path;
  if (link != null && !staysPut && runPageAction(context, ref, link)) return;
  if (_storiesOpenShop(ref)) openShop(context, ref);
}

/// 161 Whether a story's Open has something to open: its link, or in a
/// shop's app the shop.
bool storyOpens(WidgetRef ref, PageAction? action) =>
    (action != null && canOpenAction(ref, action)) || _storiesOpenShop(ref);

/// 161 A story with nothing to open here opens the shop in a shop's app (a
/// store or a restaurant's menu); elsewhere it has no Open, as before.
bool _storiesOpenShop(WidgetRef ref) =>
    ref.read(appEnvironmentProvider).build.appType == AppType.store &&
    shopLocation(ref) != null;

/// 30 Whether this app type can follow [action]: an Academy app's course in a
/// Store app (a site whose plugins don't match the app's type) can't, and
/// shows nothing rather than a card that does nothing when tapped. Pages,
/// screens and links are checked where they're opened.
bool canFollowAction(PageAction action, AppType appType) =>
    switch (action.type) {
      PageActionType.course =>
        action.courseId != null && appType == AppType.lms,
      // 152 A store's product link opens the product, or the shop.
      PageActionType.item =>
        _linksProduct(action.item, appType) ||
            action.item != null && itemLocation(action.item!, appType) != null,
      // A page without its name, or a link without an address, opens nothing.
      PageActionType.page => (action.pageSlug ?? '').isNotEmpty,
      PageActionType.url => _linkOf(action.url) != null,
      PageActionType.screen ||
      PageActionType.more ||
      PageActionType.signOut => true,
    };

/// The address a link action opens; null for a missing or broken one.
Uri? _linkOf(String? url) {
  final uri = url == null ? null : Uri.tryParse(url.trim());
  return uri == null || !uri.hasScheme ? null : uri;
}

/// 38 Whether tapping [action] opens something: also a built-in screen this
/// app has with its site's features (a Wishlist tile in an academy without
/// a wishlist would do nothing).
bool canOpenAction(WidgetRef ref, PageAction action) {
  switch (action.type) {
    case PageActionType.screen:
      final screen = action.screen;
      if (screen == null) return false;
      final gate = ref.watch(appGateProvider);
      return ref
              .read(appModuleProvider)
              .screenLocation(screen, gate is GateReady ? gate.config : null) !=
          null;
    case PageActionType.page:
      final slug = action.pageSlug;
      if (slug == null || slug.isEmpty) return false;
      // A page drawn around a screen opens that screen, when the app has it.
      final around = screenOfPage(ref, slug);
      if (around != null) {
        return canOpenAction(
          ref,
          PageAction(type: PageActionType.screen, screen: around),
        );
      }
      // A page the owner hasn't published (or took down) would open on an
      // error; unknown until the pages load.
      final pages = ref.watch(navigationProvider)?.pages;
      return pages == null || pages.isEmpty || pages.any((p) => p.slug == slug);
    // 167 Sign out only for someone signed in.
    case PageActionType.signOut:
      return ref.watch(authControllerProvider).user != null;
    // 109 The More tab's list only when the bar has a More tab.
    case PageActionType.more:
      return ref.watch(shellTabsProvider).any((t) => t.isMore);
    case PageActionType.course || PageActionType.item || PageActionType.url:
      return canFollowAction(
        action,
        ref.read(appEnvironmentProvider).build.appType,
      );
  }
}

/// [action] when tapping it opens something here, else null: a button,
/// banner or link that would do nothing isn't shown as one to tap.
PageAction? openableAction(WidgetRef ref, PageAction? action) =>
    action != null && canOpenAction(ref, action) ? action : null;

/// A list's entries this app can open, and the ones meant only to be read
/// (no action).
List<PageItem> followableItems(List<PageItem> items, AppType appType) => [
  for (final item in items)
    if (item.tapAction == null || canFollowAction(item.tapAction!, appType))
      item,
];

/// 38 [followableItems] that also open here: an entry whose action is a
/// screen or page this app doesn't have is left out like one it can't follow.
List<PageItem> openableItems(WidgetRef ref, List<PageItem> items) => [
  for (final item in items)
    if (item.tapAction == null || canOpenAction(ref, item.tapAction!)) item,
];

/// 242 The app types with the articles' list: news, and the blog of a
/// WordPress academy, shop or booking site.
const articleListTypes = {
  AppType.news,
  AppType.lms,
  AppType.store,
  AppType.booking,
};

/// The detail screen of a list entry, when this app type has one.
String? itemLocation(ItemRef item, AppType appType) {
  // 23 Articles keep their ID as it is (a feed's are long numbers). 242 In
  // every app type: a site's posts (`articles`, or `posts` from an older
  // plugin) open natively, never their page.
  if (item.source == ItemSource.articles || item.source == ItemSource.posts) {
    return RegExp(r'^[A-Za-z0-9_-]{1,64}$').hasMatch(item.id)
        ? Paths.article(item.id)
        : null;
  }
  if (item.source == ItemSource.events && appType == AppType.events) {
    final event = int.tryParse(item.id);
    return event == null ? null : Paths.event(event);
  }
  final id = int.tryParse(item.id);
  if (id == null) return null;
  return switch ((item.source, appType)) {
    (ItemSource.courses, AppType.lms) => Paths.course(id),
    // 113.1
    (ItemSource.bundles, AppType.lms) => Paths.bundle(id),
    (ItemSource.products, AppType.store) => Paths.product(id),
    (ItemSource.services, AppType.booking) => Paths.service(id),
    (ItemSource.listings, AppType.realEstate) => Paths.listing(id),
    (ItemSource.campaigns, AppType.donations) => Paths.campaign(id),
    // 104 A service opens the send screen with it chosen.
    (ItemSource.deliveryServices, AppType.delivery) => Paths.sendWith(id),
    // 105.1 A restaurant opens with its menu.
    (ItemSource.restaurants, AppType.food) => Paths.restaurant(id),
    // 105.2 A vehicle type opens the ride screen.
    (ItemSource.vehicleTypes, AppType.rides) => Paths.ride,
    // 105.4 The school's news opens with the rest of it.
    (ItemSource.schoolNews, AppType.school) => Paths.schoolPart('news'),
    // 126 A hotel opens on its page.
    (ItemSource.hotels, AppType.travel) => TravelPaths.hotel(id),
    // 260 A car opens on its page.
    (ItemSource.showroomCars, AppType.carShowroom) => ShowroomPaths.car(id),
    // 310 A real estate project opens on its page.
    (ItemSource.realtyProjects, AppType.realty) => RealtyPaths.project(id),
    // 331 A service asks what the problem is.
    (ItemSource.homeServices, AppType.homeServices) => HsPaths.ask(id),
    _ => null,
  };
}

/// The search screen for a list source, when this app type has one.
/// 258 C An academy with its own search page (`searchPage`) opens it.
String? searchLocation(
  ItemSource? source,
  AppType appType, {
  bool searchPage = false,
}) => switch ((source, appType)) {
  (ItemSource.courses, AppType.lms) when searchPage => Paths.search,
  (ItemSource.courses, AppType.lms) => '${Paths.courses}?focus=1',
  (ItemSource.products, AppType.store) => '${Paths.shop}?focus=1',
  (ItemSource.services, AppType.booking) => Paths.services,
  (ItemSource.listings, AppType.realEstate) => '${Paths.search}?focus=1',
  (ItemSource.articles, final type) when articleListTypes.contains(type) =>
    Paths.articlesFiltered(focus: true),
  (ItemSource.events, AppType.events) => Paths.eventsFiltered(focus: true),
  (ItemSource.hotels, AppType.travel) => TravelPaths.hotels,
  (ItemSource.showroomCars, AppType.carShowroom) => ShowroomPaths.cars,
  (ItemSource.realtyProjects, AppType.realty) => RealtyPaths.search,
  (ItemSource.homeServices, AppType.homeServices) => HsPaths.home,
  _ => null,
};

/// The catalog filtered to a category, when this app type has one.
String? categoryLocation(ItemSource? source, AppType appType, int id) =>
    switch ((source, appType)) {
      (ItemSource.courses, AppType.lms) => Paths.coursesFiltered(category: id),
      (ItemSource.products, AppType.store) => Paths.shopFiltered(category: id),
      (ItemSource.services, AppType.booking) => Paths.servicesFiltered(
        category: id,
      ),
      (ItemSource.articles, final type) when articleListTypes.contains(type) =>
        Paths.articlesFiltered(category: '$id'),
      _ => null,
    };

/// 208 The page a header's menu button opens (`StudioHeader.menu_page`, the
/// category menu's); null: the side menu, as before.
String? headerMenuPage(StudioHeader header) {
  final slug = header.menuPage?.trim();
  return slug == null || slug.isEmpty ? null : slug;
}

/// 208 Opens the header menu's page over the screen.
void openHeaderMenuPage(BuildContext context, WidgetRef ref, String slug) {
  runPageAction(
    context,
    ref,
    PageAction(type: PageActionType.page, pageSlug: slug),
  );
}
