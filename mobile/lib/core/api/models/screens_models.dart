import 'commerce_models.dart';

import 'dart:ui' show Color;

import 'course_screens_models.dart';
import 'json.dart';
import 'launch_models.dart';
import 'page_models.dart' show StudioFont;

/// 118.3 `Config.screens`: a Yallapp Studio app's sign-in screen and
/// account menu, as its owner designed them in Studio. Texts are per
/// language code; [textFor] picks the app's language's.

/// The owner's words in [language] (or its base language), else the first
/// given; null when there are none.
String? textFor(Map<String, String> texts, String language) {
  if (texts.isEmpty) return null;
  return texts[language] ??
      texts[language.split(RegExp('[-_]')).first] ??
      texts.values.first;
}

Map<String, String> _texts(Object? value) => {
  if (value is Map)
    for (final MapEntry(:key, value: text) in value.entries)
      if (key is String && text is String && text.trim().isNotEmpty)
        key: text.trim(),
};

/// 123 `premium`: the premium academy's, the owner's words large over the
/// photo (or the app's colours) and the form on a card at the foot.
/// 258 `band`: the words in white on a band of the app's main colour across
/// the top, the form under it on the page.
enum SignInLookStyle { classic, photo, card, minimal, premium, band }

class SignInLook {
  const SignInLook({
    this.style = SignInLookStyle.classic,
    this.imageUrl,
    this.title = const {},
    this.subtitle = const {},
    this.showLogo = true,
    this.note = const {},
    this.background,
    this.darkBackground,
    this.accent,
    this.darkAccent,
    this.emailLabel = const {},
    this.registerUrl,
  });

  factory SignInLook.fromJson(Json json) {
    final style = SignInLookStyle.values.firstWhere(
      (s) => s.name == optString(json, 'style'),
      orElse: () => SignInLookStyle.classic,
    );
    final image = optString(json, 'image_url');
    return SignInLook(
      // A photo look without its photo shows as the classic one.
      style:
          (style == SignInLookStyle.photo || style == SignInLookStyle.card) &&
              (image == null || image.isEmpty)
          ? SignInLookStyle.classic
          : style,
      imageUrl: image,
      title: _texts(json['title']),
      subtitle: _texts(json['subtitle']),
      showLogo: json['show_logo'] != false,
      note: _texts(json['note']),
      background: optString(json, 'background'),
      darkBackground: optString(json, 'dark_background'),
      accent: optString(json, 'accent'),
      darkAccent: optString(json, 'dark_accent'),
      emailLabel: _texts(json['email_label']),
      registerUrl: _https(optString(json, 'register_url')),
    );
  }

  static String? _https(String? url) =>
      url != null && url.startsWith('https://') ? url : null;

  /// 258 For `band`: the first field's name, per language; set, a username
  /// is taken too where sign-in is by password.
  final Map<String, String> emailLabel;

  /// 258 For `band`: the site's registration page, opened in the app with
  /// the site's header and footer hidden by an outlined Create account.
  final String? registerUrl;

  /// 258 For `band`: a line with an info icon under the form, per language.
  final Map<String, String> note;

  /// 258 For `band`: the page under the band, by day and by night.
  final String? background;
  final String? darkBackground;

  /// 258 For `band`: its links, by day and by night.
  final String? accent;
  final String? darkAccent;

  final SignInLookStyle style;
  final String? imageUrl;
  final Map<String, String> title;
  final Map<String, String> subtitle;
  final bool showLogo;
}

/// 118.3 The menu's top: the name and photo, a card in the app's colour, a
/// cover with shortcuts, quick tiles, or a dark page with a membership card.
/// 123 `academy`: the premium academy's card with the student's courses,
/// certificates and learning hours, and the dark mode, notifications and
/// language at hand.
enum AccountMenuHeader {
  plain,
  card,
  cover,
  tiles,
  night,
  academy,

  /// 258 C The card in the main colour with the initials, the academy's
  /// name, the email and a pencil, two tiles under it (Bedo Pro's).
  ledger,
}

class AccountMenuEntry {
  const AccountMenuEntry({
    required this.key,
    this.hidden = false,
    this.label = const {},
    this.icon,
    this.url,
    this.pageSlug,
    this.section = const {},
  });

  factory AccountMenuEntry.fromJson(Json json) => AccountMenuEntry(
    key: optString(json, 'key') ?? '',
    hidden: json['hidden'] == true,
    label: _texts(json['label']),
    icon: optString(json, 'icon'),
    url: optString(json, 'url'),
    pageSlug: optString(json, 'page_slug'),
    section: _texts(json['section']),
  );

  /// One of the app's entries, or `link` (the owner's own).
  final String key;
  final bool hidden;
  final Map<String, String> label;
  final String? icon;
  final String? url;
  final String? pageSlug;

  /// 258 C A group's heading per language that starts at this entry; empty,
  /// the entry stays in the group above.
  final Map<String, String> section;

  bool get isLink => key == 'link';
}

class AccountMenuDesign {
  const AccountMenuDesign({
    this.header = AccountMenuHeader.plain,
    this.accent,
    this.items = const [],
    this.tiles = false,
  });

  factory AccountMenuDesign.fromJson(Json json) => AccountMenuDesign(
    tiles: optString(json, 'list') == 'tiles',
    header: AccountMenuHeader.values.firstWhere(
      (h) => h.name == optString(json, 'header'),
      orElse: () => AccountMenuHeader.plain,
    ),
    accent: _hex(optString(json, 'accent')),
    items: [
      for (final item in json['items'] is List ? json['items'] as List : [])
        if (item is Map<String, dynamic>) AccountMenuEntry.fromJson(item),
    ],
  );

  final AccountMenuHeader header;

  /// `night`: the membership card's colour; null: gold.
  final Color? accent;
  final List<AccountMenuEntry> items;

  /// 258 C Each icon on a soft tile in the link colour, the groups' headings
  /// in small spaced capitals (Bedo Pro's).
  final bool tiles;
}

/// 258 C Settings as picture cards (`Config.screens.settings`): the
/// languages and looks as cards, the alerts with the owner's names and lines.
class SettingsCardsLook {
  const SettingsCardsLook({this.alerts = const []});

  static SettingsCardsLook? tryParse(Object? value) {
    if (value is! Map<String, dynamic> || value['look'] != 'cards') {
      return null;
    }
    return SettingsCardsLook(
      alerts: [
        for (final a in value['alerts'] is List ? value['alerts'] as List : [])
          if (a is Map<String, dynamic> && optString(a, 'key') != null)
            SettingsAlert(
              key: optString(a, 'key')!,
              hidden: a['hidden'] == true,
              title: _texts(a['title']),
              line: _texts(a['line']),
            ),
      ],
    );
  }

  /// In the owner's order; an alert left out follows in the app's.
  final List<SettingsAlert> alerts;
}

class SettingsAlert {
  const SettingsAlert({
    required this.key,
    this.hidden = false,
    this.title = const {},
    this.line = const {},
  });

  /// `new_lessons`, `announcements` or `daily_reminder`.
  final String key;
  final bool hidden;
  final Map<String, String> title;
  final Map<String, String> line;
}

/// 258 C The academy's search on a page of its own (`Config.screens.search`),
/// with words to try.
class SearchPageLook {
  const SearchPageLook({this.suggestions = const []});

  static SearchPageLook? tryParse(Object? value) {
    if (value is! Map<String, dynamic>) return null;
    return SearchPageLook(
      suggestions: [
        for (final w
            in value['suggestions'] is List ? value['suggestions'] as List : [])
          if (_texts(w).isNotEmpty) _texts(w),
      ],
    );
  }

  final List<Map<String, String>> suggestions;
}

/// 313 How the flower looks draw the shop and every product's card
/// (`Config.screens.shop`): the bouquet on a petal, on its own colour, on
/// glass or in an arch.
enum ShopLookStyle { petal, tint, glass, arch }

class ShopLook {
  const ShopLook({required this.style});

  /// Null for a look this app doesn't know: the app's own shop.
  static ShopLook? tryParse(Object? value) {
    if (value is! Map) return null;
    final style = ShopLookStyle.values
        .where((s) => s.name == value['look'])
        .firstOrNull;
    return style == null ? null : ShopLook(style: style);
  }

  final ShopLookStyle style;
}

/// 122 How a course shows in the lists (the catalog, My courses, a
/// teacher's and a bundle's courses): `classic` a row, `rich` a larger row
/// with the teacher's photo and the price in the accent, `cover` a wide
/// picture with the course over it, `tile` the picture over the course.
/// 123 `premium`: the premium academy's row (a square picture, the lessons
/// and rating over the course, the teacher, the price at the end).
enum CourseCardStyle { classic, rich, cover, tile, premium }

/// 122 What a course card leaves out.
enum CourseCardFact { teacher, rating, price, lessons }

class CourseCardLook {
  const CourseCardLook({
    this.style = CourseCardStyle.classic,
    this.radius,
    this.hide = const {},
  });

  factory CourseCardLook.fromJson(Map<String, dynamic> json) {
    final style = CourseCardStyle.values
        .where((s) => s.name == json['style'])
        .firstOrNull;
    final radius = json['radius'];
    return CourseCardLook(
      style: style ?? CourseCardStyle.classic,
      radius: radius is num && radius >= 0 && radius <= 32
          ? radius.toDouble()
          : null,
      hide: {
        for (final f in json['hide'] is List ? json['hide'] as List : const [])
          ?CourseCardFact.values.where((c) => c.name == f).firstOrNull,
      },
    );
  }

  final CourseCardStyle style;

  /// The card's and its picture's corners; null, the look's own.
  final double? radius;
  final Set<CourseCardFact> hide;

  bool shows(CourseCardFact fact) => !hide.contains(fact);
}

/// 122 A course's page: `classic` its picture over the course, `full` a
/// tall picture with the course's name and facts on it; its purchase bar
/// `classic` or `glass` (frosted over the page); the tab it opens on for
/// visitors; and what it leaves out.
enum CoursePageCover { classic, full }

enum CoursePageBar { classic, glass }

enum CoursePageFact { students, level, duration, certificate, reviews }

class CoursePageLook {
  const CoursePageLook({
    this.cover = CoursePageCover.classic,
    this.bar = CoursePageBar.classic,
    this.firstTab,
    this.hide = const {},
    this.premium = false,
  });

  factory CoursePageLook.fromJson(Map<String, dynamic> json) {
    T? pick<T extends Enum>(List<T> values, Object? name) =>
        values.where((v) => v.name == name).firstOrNull;
    final first = json['first_tab'];
    return CoursePageLook(
      cover:
          pick(CoursePageCover.values, json['cover']) ??
          CoursePageCover.classic,
      bar: pick(CoursePageBar.values, json['bar']) ?? CoursePageBar.classic,
      firstTab: first == 'overview' || first == 'curriculum'
          ? first as String
          : null,
      hide: {
        for (final f in json['hide'] is List ? json['hide'] as List : const [])
          ?pick(CoursePageFact.values, f),
      },
      premium: json['look'] == 'premium',
    );
  }

  final CoursePageCover cover;
  final CoursePageBar bar;

  /// `overview` or `curriculum`, for people not enrolled; null, the app's
  /// own choice.
  final String? firstTab;
  final Set<CoursePageFact> hide;

  /// 123 The premium academy's page: the course's subject and certificate
  /// on its cover, the teacher on a card, the tabs as chips with the
  /// curriculum first, and the purchase in gold.
  final bool premium;

  bool shows(CoursePageFact fact) => !hide.contains(fact);
}

class StudioScreens {
  const StudioScreens({
    this.signIn,
    this.accountMenu,
    this.courseCard,
    this.coursePage,
    this.looks = const {},
    this.launch,
    this.system,
    this.courses,
    this.checkout,
    this.settings,
    this.search,
    this.languageSwitch = false,
    this.shop,
  });

  static StudioScreens? fromJson(Object? value) {
    if (value is! Map<String, dynamic>) return null;
    final signIn = value['sign_in'];
    final menu = value['account_menu'];
    final card = value['course_card'];
    final page = value['course_page'];
    return StudioScreens(
      signIn: signIn is Map<String, dynamic>
          ? SignInLook.fromJson(signIn)
          : null,
      accountMenu: menu is Map<String, dynamic>
          ? AccountMenuDesign.fromJson(menu)
          : null,
      courseCard: card is Map<String, dynamic>
          ? CourseCardLook.fromJson(card)
          : null,
      coursePage: page is Map<String, dynamic>
          ? CoursePageLook.fromJson(page)
          : null,
      looks: {
        if (value['looks'] case final Map<String, dynamic> looks)
          for (final MapEntry(:key, :value) in looks.entries)
            // 258 B A screen can have more than one look (the catalog's
            // Explore or contact sheet): the one named.
            ?ScreenLookKey.values
                .where((k) => k.wire == key && k.look == value)
                .firstOrNull,
      },
      launch: LaunchLook.fromJson(value['launch']),
      system: SystemScreensLook.tryParse(value['system']),
      courses: CourseScreensLook.tryParse(value['courses']),
      checkout: CheckoutLook.tryParse(value['checkout']),
      settings: SettingsCardsLook.tryParse(value['settings']),
      search: SearchPageLook.tryParse(value['search']),
      languageSwitch: value['language_switch'] == true,
      shop: ShopLook.tryParse(value['shop']),
    );
  }

  /// 313 The shop in a flower look; null, the app's own.
  final ShopLook? shop;

  /// 304 A language button on the sign-in screen (the flower shop's apps).
  final bool languageSwitch;

  /// 258 C Settings as picture cards; null, the app's rows.
  final SettingsCardsLook? settings;

  /// 258 C The academy's search on its own page; null, the catalog's.
  final SearchPageLook? search;

  /// 131 How the store checkout is drawn, and the gift checkout (131.25
  /// its premium five-step look too); null, the app's own.
  final CheckoutLook? checkout;

  /// 130.52 The academy's course screens in one premium look (the card, a
  /// course's page, the lesson and My courses); null, as before.
  final CourseScreensLook? courses;

  /// 130.21 The premium look of the app's system screens; null, their own.
  final SystemScreensLook? system;

  final SignInLook? signIn;
  final AccountMenuDesign? accountMenu;

  /// 122 The courses' card in the lists; null, the app's own.
  final CourseCardLook? courseCard;

  /// 122 A course's page; null, the app's own.
  final CoursePageLook? coursePage;

  /// 123 The screens drawn in their premium look.
  final Set<ScreenLookKey> looks;

  bool has(ScreenLookKey key) => looks.contains(key);

  /// 124.15 The launch screen; null, the app's own (kept on the phone for
  /// the next start, [LaunchStore]).
  final LaunchLook? launch;
}

/// 123 A screen with a look of its own (`Config.screens.looks`), and the
/// name of that look: the catalog as Explore, the others premium.
enum ScreenLookKey {
  catalog('catalog', 'explore'),

  /// 258 B The catalog as a contact sheet (Bedo Pro's Courses).
  catalogSheet('catalog', 'sheet'),
  myCourses('my_courses', 'premium'),

  /// 258 B My courses as the contact sheet's (Bedo Pro's My learning).
  myCoursesSheet('my_courses', 'sheet'),
  lesson('lesson', 'premium'),
  code('code', 'premium'),
  cart('cart', 'premium'),

  /// 258 C The notifications under New and Earlier (every app).
  notificationsGrouped('notifications', 'grouped');

  const ScreenLookKey(this.wire, this.look);
  final String wire;
  final String look;
}

Color? _hex(String? value) {
  if (value == null || !RegExp(r'^#[0-9a-fA-F]{6}$').hasMatch(value)) {
    return null;
  }
  return Color(int.parse('FF${value.substring(1)}', radix: 16));
}

// ——— 130.21 Premium chrome: the system screens' premium look ———

/// 130.21 The premium looks of the system screens (`Config.screens.system`);
/// 131.23 `petal`, Leqaa's, for every app.
enum SystemLook {
  large,
  glass,
  photo,
  brand,
  petal,

  /// 258 C The title band (Bedo Pro's).
  band,
}

/// 130.21 The system screens a look applies to.
enum SystemScreen {
  account('account'),
  settings('settings'),
  notifications('notifications'),
  language('language'),
  editProfile('edit_profile'),
  help('help'),
  lists('lists'),
  signIn('sign_in'),
  code('code'),
  states('states');

  const SystemScreen(this.wire);
  final String wire;
}

/// 130.21 `Config.screens.system`: one look for the system screens, another
/// (or `classic`, the screen's own) for some, and the photo look's photo.
class SystemScreensLook {
  const SystemScreensLook({
    required this.look,
    this.screens = const {},
    this.imageUrl,
    this.font,
  });

  /// Null for none, or a look this app doesn't know.
  static SystemScreensLook? tryParse(Object? value) {
    if (value is! Map) return null;
    SystemLook? pick(Object? name) =>
        SystemLook.values.where((l) => l.name == name).firstOrNull;
    final look = pick(value['look']);
    if (look == null) return null;
    final raw = value['screens'];
    final image = value['image_url'];
    return SystemScreensLook(
      look: look,
      screens: {
        if (raw is Map)
          for (final s in SystemScreen.values)
            if (raw[s.wire] == 'classic') s: null else s: ?pick(raw[s.wire]),
      },
      imageUrl: image is String && image.startsWith('http') ? image : null,
      font: StudioFont.tryParse(value['font']),
    );
  }

  final SystemLook look;

  /// A screen with its own look; null there, the screen's own (classic).
  final Map<SystemScreen, SystemLook?> screens;
  final String? imageUrl;

  /// 267 The titles' own face (its family and weight); null, the app's.
  final StudioFont? font;

  /// The look [screen] has; null, its own.
  SystemLook? lookFor(SystemScreen screen) =>
      screens.containsKey(screen) ? screens[screen] : look;
}
// ——— end 130.21 ———
