import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart' show DateFormat;

import '../../../../core/api/models/models.dart';
import '../../../../core/auth/auth_controller.dart';
import '../../../../core/format/dates.dart' show datePattern;
import '../../../../core/gate/app_gate.dart';
import '../../../../core/l10n/l10n.dart';
import '../../../../core/providers.dart';
import '../../../../core/routing/paths.dart';
import '../../../../core/theme/app_icons.dart';
import '../../../../core/theme/app_theme.dart' show bundledFonts;
import '../../../../core/theme/fonts/remote_fonts.dart';
import '../../../../core/theme/palette.dart';
import '../../../../core/widgets/common.dart';
import '../../../../core/widgets/premium_chrome.dart';
import '../../../lms/data/lms_providers.dart' show unreadNotificationsProvider;
import '../app_header.dart';
import '../content_blocks.dart' show pageClockProvider;
import '../../../../core/l10n/language.dart';
import '../../account/choice_sheet.dart';
import '../page_actions.dart' show headerMenuPage, openHeaderMenuPage;
import '../side_menu.dart';

/// 130.20 The look each premium header style draws.
ChromeHeaderStyle chromeStyleOfHeader(StudioHeaderStyle style) =>
    switch (style) {
      StudioHeaderStyle.large => ChromeHeaderStyle.large,
      StudioHeaderStyle.glass => ChromeHeaderStyle.glass,
      StudioHeaderStyle.photo => ChromeHeaderStyle.photo,
      StudioHeaderStyle.brand => ChromeHeaderStyle.brand,
      StudioHeaderStyle.search => ChromeHeaderStyle.search,
      StudioHeaderStyle.petal => ChromeHeaderStyle.petal,
      StudioHeaderStyle.masthead => ChromeHeaderStyle.masthead,
      StudioHeaderStyle.band => ChromeHeaderStyle.band,
    };

/// 130.20 A Studio page's premium header (`StudioHeader.style`): its title
/// (else the app's name) large, folding into the compact bar as the page
/// scrolls, frosted glass, over its photo or on the main colour with the
/// logo in the middle, or with the search pill; its buttons as round glass
/// buttons (the bell with a dot while something is unread, the person's
/// photo for the account), and the round back button on a page opened
/// over the tabs. In the owner's colours where set (`background`,
/// `color`, by night their dark ones), else the look's.
class StudioPremiumHeader extends ConsumerWidget {
  const StudioPremiumHeader({
    super.key,
    required this.header,
    required this.dark,
    required this.top,
    this.page,
    this.back = false,
    this.offset = 0,
  });

  final StudioHeader header;
  final bool dark;
  final double top;
  final bool back;

  /// 299.17 The page's own colour, seen through a clear header.
  final Color? page;

  /// How far the page under it has scrolled.
  final double offset;

  /// The header's height, open, for a page that scrolls under it (glass).
  static double openHeightOf(StudioHeader header, double top) =>
      ChromeHeaderBar(
        style: chromeStyleOfHeader(header.style!),
        title: '',
        subtitle: header.subtitle,
        top: top,
      ).openHeight();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final build = ref.watch(appEnvironmentProvider).build;
    final config = ref.watch(appConfigProvider);
    final style = chromeStyleOfHeader(header.style!);
    final title = header.title ?? build.appName;
    final logo =
        header.logoUrl ??
        config.appearance?.logoUrl ??
        config.branding.logoUrl ??
        build.logoUrl;
    final background = parseHexColor(
      dark ? (header.darkBackground ?? header.background) : header.background,
    );
    final own = parseHexColor(
      dark ? (header.darkColor ?? header.color) : header.color,
    );
    final onColour = ChromeHeaderBar.onColourFor(
      style,
      header.imageUrl,
      background,
    );
    // 180.19 Over a photo (or the brand's colour) the words are white unless
    // the owner's colour reads on its dark shade: Safra's navy title was
    // unreadable over the Stays, Flights and Trips photos.
    final foreground = onColour && own != null && contrastRatio(own, _shade) < 3
        ? null
        : own;
    final auth = ref.watch(authControllerProvider);
    final unread =
        header.buttons.contains(StudioHeaderButton.notifications) &&
            auth is SignedIn
        ? (ref.watch(unreadNotificationsProvider).value ?? 0)
        : 0;
    final avatar = auth is SignedIn ? auth.user?.avatarUrl : null;
    final leading = <Widget>[
      if (back)
        ChromeBackButton(
          onColour: onColour,
          header: background,
          onPressed: () =>
              context.canPop() ? context.pop() : context.go(Paths.home),
        ),
      // 208 A menu that opens a page (the category menu), else the side menu.
      if (header.buttons.contains(StudioHeaderButton.menu) &&
          headerMenuPage(header) != null)
        ChromeGlassButton(
          key: const ValueKey('studio-header-menu-page'),
          icon: AppIcons.sideMenu,
          label: l10n.sideMenuOpen,
          onColour: onColour,
          header: background,
          onPressed: () =>
              openHeaderMenuPage(context, ref, headerMenuPage(header)!),
        )
      else if (header.buttons.contains(StudioHeaderButton.menu) &&
          sideMenuEntries(ref).isNotEmpty)
        ChromeGlassButton(
          key: const ValueKey('studio-header-menu'),
          icon: AppIcons.sideMenu,
          label: l10n.sideMenuOpen,
          onColour: onColour,
          header: background,
          onPressed: () => openSideMenu(context),
        ),
      // 304 The app's languages (the flower shop's home), across from the
      // search and the bag, so the name in the middle keeps its room.
      if (header.buttons.contains(StudioHeaderButton.language) &&
          ref.watch(availableLanguagesProvider).length > 1)
        ChromeGlassButton(
          key: const ValueKey('studio-header-language'),
          icon: AppIcons.web,
          label: l10n.language,
          onColour: onColour,
          header: background,
          onPressed: () => pickLanguage(context, ref),
        ),
    ];
    final trailing = <Widget>[
      for (final b in header.buttons)
        if (_iconOf(b) case final icon?
            when headerIconOpens(ref, icon) &&
                // The search style's pill is its search.
                !(style == ChromeHeaderStyle.search &&
                    icon == HeaderIcon.search))
          style == ChromeHeaderStyle.masthead
              ? MastheadButton(
                  key: ValueKey('studio-header-${icon.name}'),
                  icon: switch (icon) {
                    HeaderIcon.search => AppIcons.search,
                    HeaderIcon.cart => AppIcons.bag,
                    HeaderIcon.notifications => AppIcons.notifications,
                    HeaderIcon.chat => AppIcons.chat,
                    HeaderIcon.account => AppIcons.account,
                  },
                  label: switch (icon) {
                    HeaderIcon.search => l10n.headerSearch,
                    HeaderIcon.cart => l10n.tabCart,
                    HeaderIcon.notifications =>
                      unread > 0
                          ? l10n.notificationsUnread(unread)
                          : l10n.notifications,
                    HeaderIcon.chat => l10n.tabChat,
                    HeaderIcon.account => l10n.tabAccount,
                  },
                  dot: icon == HeaderIcon.notifications && unread > 0,
                  color: own,
                  onPressed: () => openHeaderIcon(context, ref, icon),
                )
              : ChromeGlassButton(
                  key: ValueKey('studio-header-${icon.name}'),
                  // App audit: the cart a bag, as the Studio editor draws it.
                  icon: switch (icon) {
                    HeaderIcon.search => AppIcons.search,
                    HeaderIcon.cart => AppIcons.bag,
                    HeaderIcon.notifications => AppIcons.notifications,
                    HeaderIcon.chat => AppIcons.chat,
                    HeaderIcon.account => AppIcons.account,
                  },
                  label: switch (icon) {
                    HeaderIcon.search => l10n.headerSearch,
                    HeaderIcon.cart => l10n.tabCart,
                    HeaderIcon.notifications =>
                      unread > 0
                          ? l10n.notificationsUnread(unread)
                          : l10n.notifications,
                    HeaderIcon.chat => l10n.tabChat,
                    HeaderIcon.account => l10n.tabAccount,
                  },
                  onColour: onColour,
                  header: background,
                  dot: icon == HeaderIcon.notifications && unread > 0,
                  onPressed: () => openHeaderIcon(context, ref, icon),
                  child: icon == HeaderIcon.account && avatar != null
                      ? ClipOval(
                          child: AppNetworkImage(
                            url: avatar,
                            width: 34,
                            height: 34,
                          ),
                        )
                      : null,
                ),
    ];
    final ink = foreground ?? (onColour ? Colors.white : context.palette.text);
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
              fontSize: 18,
              fontWeight: FontWeight.w800,
              color: ink,
            ),
          );
    return KeyedSubtree(
      key: ValueKey('studio-header-style-${style.name}'),
      child: ChromeHeaderBar(
        style: style,
        // 258 The masthead: the greeting under today's date.
        title: style == ChromeHeaderStyle.masthead
            ? mastheadGreeting(context, ref, title)
            : title,
        subtitle: style == ChromeHeaderStyle.masthead
            ? DateFormat(
                datePattern(
                  'EEEE d MMMM',
                  Localizations.localeOf(context).languageCode,
                ),
                Localizations.localeOf(context).languageCode,
              ).format(ref.watch(pageClockProvider)())
            : header.subtitle,
        accent: parseHexColor(
          dark ? (header.darkAccent ?? header.accent) : header.accent,
        ),
        name: style == ChromeHeaderStyle.masthead ? build.appName : null,
        // 267 The title in the header's own face, once it is on the phone
        // (never for Arabic, which those faces don't draw).
        titleFont: headerTitleFont(context, ref, header.font),
        top: top,
        fold: chromeFold(context, offset, 72),
        collapses: header.collapse,
        leading: leading,
        trailing: trailing,
        imageUrl: header.imageUrl,
        background: style == ChromeHeaderStyle.photo ? null : background,
        foreground: foreground,
        page: page,
        // 131.21 The petal's wordmark: the logo on a logo header (a home's), else the page's title.
        mark: style == ChromeHeaderStyle.masthead
            ? (logo != null
                  ? AppNetworkImage(
                      url: logo,
                      height: 30,
                      fit: BoxFit.contain,
                      clearPlaceholder: true,
                    )
                  : null)
            : style != ChromeHeaderStyle.petal
            ? mark
            : header.type == StudioHeaderType.logoCenter && logo != null
            ? mark
            : null,
        search: headerIconOpens(ref, HeaderIcon.search)
            ? ChromeSearchPill(
                header: background,
                onTap: () => openHeaderIcon(context, ref, HeaderIcon.search),
              )
            : null,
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

/// 258 The masthead's greeting: signed out, the header's title (else the
/// app's name); signed in, good morning, afternoon or evening with the
/// person's first name (without one, Welcome).
String mastheadGreeting(BuildContext context, WidgetRef ref, String title) {
  final l10n = context.l10n;
  final auth = ref.watch(authControllerProvider);
  if (auth is! SignedIn) return title;
  final name = (auth.user?.name ?? '').trim().split(RegExp(r'\s+')).first;
  if (name.isEmpty) return l10n.mastheadWelcome;
  final hour = ref.watch(pageClockProvider)().hour;
  return hour < 12
      ? l10n.mastheadMorning(name)
      : hour < 18
      ? l10n.mastheadAfternoon(name)
      : l10n.mastheadEvening(name);
}

/// 180.19 The darkest a cover's shade is under its words (Safra's navy).
const _shade = Color(0xFF0E1424);

/// 267 A premium title in its own face ([font]: a page's header, or the
/// system screens' look), once the face is on the phone; null, the app's,
/// and always for Arabic, which those faces don't draw.
TextStyle? headerTitleFont(
  BuildContext context,
  WidgetRef ref,
  StudioFont? font,
) {
  final family = font?.family;
  if (font == null || family == null) return null;
  if (Localizations.localeOf(context).languageCode == 'ar') return null;
  final usable =
      bundledFonts.contains(family) ||
      ref.watch(remoteFontsProvider).contains(family);
  if (!usable) return null;
  final weight = font.weight;
  return TextStyle(
    fontFamily: family,
    fontWeight: weight == null
        ? null
        : FontWeight.values[(weight ~/ 100 - 1).clamp(0, 8)],
    letterSpacing: font.letterSpacing,
  );
}
