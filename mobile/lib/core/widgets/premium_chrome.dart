import 'dart:async' show scheduleMicrotask;
import 'dart:math' as math;
import 'dart:ui' show ImageFilter, lerpDouble;

import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';

import '../api/models/screens_models.dart';
import '../format/leading.dart';
import '../l10n/l10n.dart';
import '../theme/app_icons.dart';
import '../theme/app_theme.dart' show overlayStyleOn;
import '../theme/palette.dart';
import 'common.dart' show AppNetworkImage;
import '../../core/format/text_case.dart';

/// 130.20–130.29 Premium chrome, for every Studio app: the premium headers
/// (a large title that collapses on scroll, a frosted glass bar, a photo
/// cover, the brand in the middle, the title with a search pill) with round
/// glass buttons, and the premium look of the app's system screens
/// (`Config.screens.system`): inset cards with tinted icon tiles, a frosted
/// glass wash, a photo or brand hero, an illustrated empty state and a
/// shimmer in the brand's tones while loading. In the project's colours and
/// fonts (the theme's), light and dark, mirrored right to left, and still
/// for people who turn movement off.

// ----------------------------------------------------------------- Scopes

/// 130.21 The project's system screens' look, above every screen (app.dart).
class SystemLookScope extends InheritedWidget {
  const SystemLookScope({
    super.key,
    required this.system,
    required super.child,
  });

  final SystemScreensLook? system;

  static SystemScreensLook? systemOf(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<SystemLookScope>()?.system;

  /// The look [screen] has in this project; null, its own.
  static SystemLook? lookOf(BuildContext context, SystemScreen screen) =>
      systemOf(context)?.lookFor(screen);

  /// 130.58 The project's own look, for the screens that aren't one of the
  /// system screens (the staff's, the couriers', the drivers'); null, none.
  static SystemLook? projectLookOf(BuildContext context) =>
      systemOf(context)?.look;

  @override
  bool updateShouldNotify(SystemLookScope oldWidget) =>
      oldWidget.system != system;
}

/// 130.21 One system screen: its parts (the grouped rows, the cards, the
/// tab's title) take the look it has in this project.
class SystemScreenArea extends StatelessWidget {
  const SystemScreenArea({
    super.key,
    required SystemScreen this.screen,
    required this.child,
  }) : look = null;

  /// 130.58 A screen that isn't one of the system screens, in [look] (the
  /// project's, [SystemLookScope.projectLookOf]).
  const SystemScreenArea.inLook({
    super.key,
    required SystemLook this.look,
    required this.child,
  }) : screen = null;

  final SystemScreen? screen;
  final SystemLook? look;
  final Widget child;

  @override
  Widget build(BuildContext context) => _SystemScreenLook(
    look: look ?? SystemLookScope.lookOf(context, screen!),
    child: child,
  );

  /// The look of the system screen [context] is in; null, none (or its own).
  static SystemLook? lookOf(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<_SystemScreenLook>()?.look;
}

class _SystemScreenLook extends InheritedWidget {
  const _SystemScreenLook({required this.look, required super.child});

  final SystemLook? look;

  @override
  bool updateShouldNotify(_SystemScreenLook oldWidget) =>
      oldWidget.look != look;
}

// ----------------------------------------------------------------- Tones

/// 130.21 The premium tones made from the project's colours.
abstract final class ChromeTones {
  /// The rows' icon tiles take these in turn: the main colour, warm, blue,
  /// violet, green and the second colour (lighter by night).
  static Color tint(AppPalette p, int i) {
    final list = [
      p.primary,
      const Color(0xFFC77A12),
      const Color(0xFF2F6FDB),
      const Color(0xFF8A4FD8),
      const Color(0xFF1C9C6B),
      p.accent,
    ];
    final c = list[i.abs() % list.length];
    // 295.10 A near-black second colour stands out by night too.
    return p.isDark
        ? visibleOn(Color.lerp(c, Colors.white, 0.25)!, p.surface)
        : c;
  }

  /// A stable turn for an icon (the same icon, the same colour).
  static int turnOf(IconData? icon) => (icon?.codePoint ?? 0) % 6;

  /// An inset card: rounded, soft and borderless by day, a quiet line by
  /// night; in the glass look frosted over the page's wash.
  static BoxDecoration card(
    AppPalette p,
    SystemLook look, {
    double radius = 22,
  }) {
    // 131.23 The petal: soft cards with a hairline of the main colour and a
    // warm shadow in it; by night the surface with a quiet line.
    if (look == SystemLook.petal) {
      return BoxDecoration(
        color: p.surface,
        borderRadius: BorderRadius.circular(radius + 2),
        border: Border.all(
          color: p.primary.withValues(alpha: p.isDark ? 0.22 : 0.10),
        ),
        boxShadow: [
          BoxShadow(
            color: p.isDark
                ? Colors.black.withValues(alpha: 0.32)
                : p.primary.withValues(alpha: 0.10),
            blurRadius: 28,
            offset: const Offset(0, 12),
          ),
        ],
      );
    }
    if (look == SystemLook.glass) {
      return BoxDecoration(
        color: p.isDark
            ? p.segment.withValues(alpha: 0.62)
            : Colors.white.withValues(alpha: 0.66),
        borderRadius: BorderRadius.circular(radius),
        border: Border.all(
          color: p.isDark
              ? Colors.white.withValues(alpha: 0.10)
              : Colors.white.withValues(alpha: 0.85),
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: p.isDark ? 0.30 : 0.07),
            blurRadius: 26,
            offset: const Offset(0, 10),
          ),
        ],
      );
    }
    return BoxDecoration(
      color: p.surface,
      borderRadius: BorderRadius.circular(radius),
      border: p.isDark
          ? Border.all(color: p.border)
          : Border.all(color: const Color(0x0D0E0D24)),
      boxShadow: p.isDark
          ? null
          : const [
              BoxShadow(
                color: Color(0x0F0E0D24),
                blurRadius: 22,
                offset: Offset(0, 8),
              ),
            ],
    );
  }

  /// The page behind a system screen: its colour, or in the glass look a
  /// soft wash of the main and second colours.
  static BoxDecoration backdrop(AppPalette p, SystemLook look) {
    // 131.23 The petal: the page in a soft wash of the main colour from the top.
    if (look == SystemLook.petal) {
      return BoxDecoration(
        color: p.background,
        gradient: RadialGradient(
          center: const Alignment(0, -1.2),
          radius: 1.4,
          colors: [
            Color.alphaBlend(
              p.primary.withValues(alpha: p.isDark ? 0.20 : 0.09),
              p.background,
            ),
            p.background,
          ],
        ),
      );
    }
    if (look != SystemLook.glass) return BoxDecoration(color: p.background);
    return BoxDecoration(
      color: p.background,
      gradient: LinearGradient(
        begin: AlignmentDirectional.topStart,
        end: AlignmentDirectional.bottomEnd,
        colors: [
          Color.alphaBlend(
            p.primary.withValues(alpha: p.isDark ? 0.30 : 0.16),
            p.background,
          ),
          p.background,
          Color.alphaBlend(
            p.accent.withValues(alpha: p.isDark ? 0.22 : 0.12),
            p.background,
          ),
        ],
        stops: const [0, 0.55, 1],
      ),
    );
  }

  /// The brand's gradient: the main colour deepened into the second.
  static LinearGradient brand(AppPalette p) => LinearGradient(
    begin: AlignmentDirectional.topStart,
    end: AlignmentDirectional.bottomEnd,
    colors: [
      Color.lerp(p.primary, Colors.black, 0.25)!,
      p.primary,
      Color.lerp(p.primary, p.accent, 0.45)!,
    ],
    stops: const [0, 0.6, 1],
  );
}

// ----------------------------------------------------------------- Buttons

/// 295.13 What a header's round buttons and its search field are made of by
/// night: a step lighter than the colour the owner gave that header (green
/// on a green one), else the app's darker card.
Color chromeField(AppPalette p, Color? header) =>
    header == null || header.a < 1 || header.computeLuminance() >= 0.4
    ? p.segment
    : Color.lerp(header, Colors.white, 0.11)!;

/// 130.20 A round glass button: frosted in the page's colours, or white
/// glass over a photo or the brand; the bell with a dot while something is
/// unread.
class ChromeGlassButton extends StatelessWidget {
  const ChromeGlassButton({
    super.key,
    required this.icon,
    required this.label,
    required this.onPressed,
    this.onColour = false,
    this.dot = false,
    this.header,
    this.child,
  });

  final IconData icon;
  final String label;
  final VoidCallback? onPressed;

  /// Over a photo or the brand's colour.
  final bool onColour;

  /// The colour the owner gave the header it is on.
  final Color? header;

  /// The dot of something unread.
  final bool dot;

  /// In place of the icon (the person's photo).
  final Widget? child;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final ink = onColour ? Colors.white : p.text;
    return Semantics(
      button: true,
      label: label,
      excludeSemantics: true,
      child: SizedBox(
        width: 40,
        height: 40,
        child: Stack(
          clipBehavior: Clip.none,
          children: [
            ClipOval(
              child: BackdropFilter(
                filter: ImageFilter.blur(sigmaX: 14, sigmaY: 14),
                child: Material(
                  color: onColour
                      ? Colors.white.withValues(alpha: 0.20)
                      : p.isDark
                      ? chromeField(p, header).withValues(alpha: 0.66)
                      : Colors.white.withValues(alpha: 0.78),
                  shape: CircleBorder(
                    side: BorderSide(
                      color: onColour
                          ? Colors.white.withValues(alpha: 0.34)
                          : p.isDark
                          ? Colors.white.withValues(alpha: 0.10)
                          : const Color(0x120E0D24),
                    ),
                  ),
                  child: InkWell(
                    customBorder: const CircleBorder(),
                    onTap: onPressed,
                    child: Center(
                      child: child ?? AppIcon(icon, size: 21, color: ink),
                    ),
                  ),
                ),
              ),
            ),
            if (dot)
              PositionedDirectional(
                top: 8,
                end: 9,
                child: Container(
                  key: const ValueKey('chrome-dot'),
                  width: 9,
                  height: 9,
                  decoration: BoxDecoration(
                    color: p.accent,
                    shape: BoxShape.circle,
                    border: Border.all(
                      color: onColour
                          ? Colors.black.withValues(alpha: 0.25)
                          : p.isDark && header != null
                          ? chromeField(p, header)
                          : p.surface,
                      width: 2,
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

/// 130.20 The round glass back button.
class ChromeBackButton extends StatelessWidget {
  const ChromeBackButton({
    super.key,
    this.onColour = false,
    this.header,
    this.onPressed,
  });

  final bool onColour;
  final Color? header;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) => ChromeGlassButton(
    key: const ValueKey('chrome-back'),
    icon: AppIcons.back,
    label: MaterialLocalizations.of(context).backButtonTooltip,
    onColour: onColour,
    header: header,
    onPressed: onPressed ?? () => Navigator.of(context).maybePop(),
  );
}

/// 130.21 An icon on a tile tinted in its colour.
class ChromeIconTile extends StatelessWidget {
  const ChromeIconTile({
    super.key,
    required this.icon,
    required this.color,
    this.size = 34,
  });

  final IconData icon;
  final Color color;
  final double size;

  @override
  Widget build(BuildContext context) => Container(
    width: size,
    height: size,
    decoration: BoxDecoration(
      color: color.withValues(alpha: context.palette.isDark ? 0.22 : 0.13),
      borderRadius: BorderRadius.circular(size * 0.32),
    ),
    alignment: Alignment.center,
    child: AppIcon(icon, size: size * 0.56, color: color, filled: true),
  );
}

// ----------------------------------------------------------------- Header

/// 130.20 A premium header's look; 131.21 `petal`, Leqaa's, for every app.
enum ChromeHeaderStyle {
  large,
  glass,
  photo,
  brand,
  search,
  petal,
  masthead,
  band,
}

/// 130.20 How far a header is folded, from the scroll: 0 open, 1 folded;
/// with reduced motion it snaps, never in between.
double chromeFold(BuildContext context, double offset, double range) {
  final t = range <= 0 ? 0.0 : (offset / range).clamp(0.0, 1.0);
  if (MediaQuery.disableAnimationsOf(context)) return t < 0.5 ? 0 : 1;
  return t;
}

/// 258 The masthead's round button: on the card colour with a hairline,
/// the icon in the page's ink, and a red dot while something is unread.
class MastheadButton extends StatelessWidget {
  const MastheadButton({
    super.key,
    required this.icon,
    required this.label,
    required this.onPressed,
    this.dot = false,
    this.color,
  });

  final IconData icon;
  final String label;
  final VoidCallback onPressed;
  final bool dot;

  /// The icon's colour; null, the page's ink.
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Semantics(
      button: true,
      label: label,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: onPressed,
        child: Container(
          width: 44,
          height: 44,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            color: p.surface,
            border: Border.all(color: p.divider),
          ),
          child: Stack(
            alignment: Alignment.center,
            children: [
              AppIcon(icon, size: 22, color: color ?? p.text),
              if (dot)
                PositionedDirectional(
                  top: 11,
                  end: 12,
                  child: Container(
                    width: 8,
                    height: 8,
                    decoration: BoxDecoration(
                      color: Theme.of(context).colorScheme.secondary,
                      shape: BoxShape.circle,
                      border: Border.all(color: p.surface, width: 1.5),
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

/// 130.20 The premium header: its background, the round glass buttons at
/// its ends, and its title large (folding into the compact bar as [fold]
/// goes to 1), over a photo, in the brand's colour with the mark in the
/// middle, frosted glass, or with a search pill that stays.
class ChromeHeaderBar extends StatelessWidget {
  const ChromeHeaderBar({
    super.key,
    required this.style,
    required this.title,
    required this.top,
    this.fold = 0,
    this.subtitle,
    this.leading = const [],
    this.trailing = const [],
    this.imageUrl,
    this.background,
    this.foreground,
    this.page,
    this.mark,
    this.search,
    this.collapses = true,
    this.accent,
    this.name,
    this.titleFont,
  });

  /// 267 The title's own face (the header's `font`: its family and
  /// weight), on the large, photo, search and glass styles; null, the app's.
  final TextStyle? titleFont;

  /// 258 The masthead's date colour; null, the page's muted text.
  final Color? accent;

  /// 258 The masthead's name beside the logo, folded; null, none.
  final String? name;

  final ChromeHeaderStyle style;
  final String title;
  final String? subtitle;
  final double top;
  final double fold;
  final List<Widget> leading;
  final List<Widget> trailing;
  final String? imageUrl;

  /// The owner's colours; null, the look's own.
  final Color? background;
  final Color? foreground;

  /// 299.17 The page's own colour, seen through a clear header; null, the app's.
  final Color? page;

  /// The brand style's mark (the logo); null, the title.
  final Widget? mark;

  /// The search style's pill.
  final Widget? search;

  /// Large, photo and search fold on scroll.
  final bool collapses;

  static const bar = 56.0;

  /// Over a photo or the brand's colour: white words and white glass. 131.21
  /// The petal too over its photo (on its wash, the page's ink); 178 the
  /// brand on a light [background] of the owner's in the page's ink (Lamha's
  /// cream "Ride" and "My rides": a white back and bell on cream, unseen).
  static bool onColourFor(
    ChromeHeaderStyle style, [
    String? imageUrl,
    Color? background,
  ]) => switch (style) {
    ChromeHeaderStyle.photo => true,
    ChromeHeaderStyle.brand =>
      background == null || background.computeLuminance() < 0.4,
    ChromeHeaderStyle.petal => imageUrl != null,
    _ => false,
  };

  /// 299.17 The clock and battery for what is really behind them: the photo,
  /// else the header's own colour over the page's, not the app's light or dark.
  SystemUiOverlayStyle _statusBar(AppPalette p, double folded) {
    final under = page ?? p.background;
    Color over(double opacity) => Color.alphaBlend(
      (background ?? p.background).withValues(alpha: opacity),
      under,
    );
    return switch (style) {
      ChromeHeaderStyle.photo => _onPhoto,
      ChromeHeaderStyle.petal when imageUrl != null => _onPhoto,
      ChromeHeaderStyle.petal => overlayStyleOn(over(1)),
      ChromeHeaderStyle.brand => overlayStyleOn(background ?? p.primary),
      ChromeHeaderStyle.glass => overlayStyleOn(over(_glass)),
      ChromeHeaderStyle.masthead => overlayStyleOn(over(folded)),
      ChromeHeaderStyle.band => overlayStyleOn(_bandGround(p)),
      ChromeHeaderStyle.large ||
      ChromeHeaderStyle.search => overlayStyleOn(background ?? under),
    };
  }

  static final _onPhoto = overlayStyleOn(Colors.black);

  /// How much of the glass header's colour covers what scrolls under it.
  static const _glass = 0.72;

  /// 131.21 The petal's curved edge, open and folded.
  static const petalEdge = 20.0;
  static const petalEdgeFolded = 10.0;

  /// The large title's size and line, on the large, photo and search styles.
  double get _titleSize => style == ChromeHeaderStyle.search ? 27 : 31;
  static const _titleLine = 1.15;

  /// How tall the header is, open.
  double openHeight() {
    final line = subtitle == null || subtitle!.isEmpty ? 0.0 : 22.0;
    // 295.16 An Arabic title's line is taller: it grows down from the
    // buttons, not up into them.
    final room = hasArabicLetters(title)
        ? _titleSize * (arabicLeading - _titleLine)
        : 0.0;
    return switch (style) {
      ChromeHeaderStyle.large => top + bar + 50 + room + line,
      ChromeHeaderStyle.search => top + bar + 44 + room + 60,
      ChromeHeaderStyle.photo => top + 196 + line,
      ChromeHeaderStyle.brand => top + bar + 12 + line,
      ChromeHeaderStyle.glass => top + bar,
      // 131.21 The wordmark's bar, its line, the floral line and the petal edge.
      ChromeHeaderStyle.petal => top + bar + line + 24 + petalEdge,
      // 258 The masthead's date and greeting under its buttons.
      ChromeHeaderStyle.masthead => top + 150,
      // 258 B The band: its title and one line, an estimate (it measures
      // its words when drawn, [bandHeight]).
      ChromeHeaderStyle.band =>
        top + 20 + 43 + (line > 0 ? 8 + 47 : 0) + 28 + (_bandButtons ? 54 : 0),
    };
  }

  /// How tall the header is, folded.
  double foldedHeight() => switch (style) {
    ChromeHeaderStyle.search => top + bar + 60,
    ChromeHeaderStyle.large ||
    ChromeHeaderStyle.photo when collapses => top + bar,
    ChromeHeaderStyle.petal when collapses => top + bar + petalEdgeFolded,
    ChromeHeaderStyle.masthead when collapses => top + 64,
    ChromeHeaderStyle.band when collapses => top + bar,
    _ => openHeight(),
  };

  @override
  Widget build(BuildContext context) {
    if (style == ChromeHeaderStyle.petal) return _petal(context);
    if (style == ChromeHeaderStyle.masthead) return _masthead(context);
    if (style == ChromeHeaderStyle.band) return _band(context);
    final p = context.palette;
    final onColour = onColourFor(style, imageUrl, background);
    final t = collapses ? fold : 0.0;
    final ink = foreground ?? (onColour ? Colors.white : p.text);
    final height = lerpDouble(openHeight(), foldedHeight(), t)!;
    final hasLine = subtitle != null && subtitle!.isNotEmpty;
    final Widget backdrop = switch (style) {
      ChromeHeaderStyle.photo => Stack(
        fit: StackFit.expand,
        children: [
          if (imageUrl != null)
            AppNetworkImage(url: imageUrl!, fit: BoxFit.cover)
          else
            DecoratedBox(
              decoration: BoxDecoration(gradient: ChromeTones.brand(p)),
            ),
          const DecoratedBox(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                colors: [
                  Color(0x85000000),
                  Color(0x0D000000),
                  Color(0x9E000000),
                ],
                stops: [0, 0.38, 1],
              ),
            ),
          ),
        ],
      ),
      ChromeHeaderStyle.brand => DecoratedBox(
        decoration: BoxDecoration(
          color: background,
          gradient: background == null
              ? LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [
                    Color.lerp(p.primary, Colors.white, p.isDark ? 0 : 0.06)!,
                    Color.lerp(p.primary, Colors.black, 0.22)!,
                  ],
                )
              : null,
        ),
      ),
      ChromeHeaderStyle.glass => ClipRect(
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: 20, sigmaY: 20),
          child: DecoratedBox(
            decoration: BoxDecoration(
              color: (background ?? p.background).withValues(alpha: _glass),
              border: Border(
                bottom: BorderSide(
                  color: p.isDark
                      ? Colors.white.withValues(alpha: 0.08)
                      : const Color(0x0F0E0D24),
                ),
              ),
            ),
          ),
        ),
      ),
      _ => ColoredBox(color: background ?? Colors.transparent),
    };
    final rounded =
        style == ChromeHeaderStyle.photo || style == ChromeHeaderStyle.brand;
    final compact = Text(
      title,
      maxLines: 1,
      overflow: TextOverflow.ellipsis,
      style: TextStyle(
        fontSize: 17,
        fontWeight: FontWeight.w800,
        color: ink,
      ).merge(titleFont),
    );
    final Widget middle = switch (style) {
      ChromeHeaderStyle.brand => Center(child: mark ?? compact),
      ChromeHeaderStyle.glass => compact,
      _ => Opacity(opacity: t, child: compact),
    };
    final large =
        style == ChromeHeaderStyle.large ||
        style == ChromeHeaderStyle.photo ||
        style == ChromeHeaderStyle.search;
    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: _statusBar(p, t),
      child: SizedBox(
        key: ValueKey('chrome-header-${style.name}'),
        height: height,
        child: ClipRRect(
          borderRadius: rounded
              ? const BorderRadius.vertical(bottom: Radius.circular(26))
              : BorderRadius.zero,
          child: Stack(
            children: [
              Positioned.fill(child: backdrop),
              PositionedDirectional(
                top: top,
                start: 12,
                end: 12,
                height: bar,
                child: Row(
                  children: [
                    for (final w in leading) ...[w, const SizedBox(width: 8)],
                    if (leading.isEmpty) const SizedBox(width: 8),
                    Expanded(
                      child: Semantics(header: !large, child: middle),
                    ),
                    for (final w in trailing) ...[const SizedBox(width: 8), w],
                  ],
                ),
              ),
              if (style == ChromeHeaderStyle.brand && hasLine)
                PositionedDirectional(
                  top: top + bar - 4,
                  start: 20,
                  end: 20,
                  child: Text(
                    subtitle!,
                    textAlign: TextAlign.center,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 13,
                      color: ink.withValues(alpha: 0.82),
                    ),
                  ),
                ),
              if (large)
                PositionedDirectional(
                  start: 20,
                  end: 20,
                  bottom: style == ChromeHeaderStyle.search ? 70 : 14,
                  child: IgnorePointer(
                    child: Opacity(
                      opacity: 1 - t,
                      child: Semantics(
                        header: true,
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            if (style == ChromeHeaderStyle.photo && hasLine)
                              Text(
                                subtitle!.toUpperCaseIn(context),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w700,
                                  letterSpacing: 1.4,
                                  color: Color.lerp(
                                    p.accent,
                                    Colors.white,
                                    0.35,
                                  ),
                                ),
                              ),
                            Text(
                              title,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                fontSize: _titleSize,
                                height: _titleLine,
                                fontWeight: FontWeight.w800,
                                letterSpacing: -0.6,
                                color: ink,
                              ).merge(titleFont).roomFor(title),
                            ),
                            if (style == ChromeHeaderStyle.large && hasLine)
                              Text(
                                subtitle!,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  fontSize: 14,
                                  color: ink.withValues(alpha: 0.62),
                                ),
                              ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              if (style == ChromeHeaderStyle.search && search != null)
                PositionedDirectional(
                  start: 16,
                  end: 16,
                  bottom: 8,
                  height: 48,
                  child: search!,
                ),
            ],
          ),
        ),
      ),
    );
  }

  /// 131.21 The petal: a soft wash of the main and second colours (or the
  /// photo under a soft rose shade), the title as a centred wordmark between
  /// the round glass buttons, its line and a fine floral line under it, and
  /// the curved petal edge at its foot; it folds into a compact bar with the
  /// title in the middle (snapping with reduced motion, [chromeFold]).
  /// 258 The masthead (Bedo Pro's): open, [subtitle] (today's date) as a
  /// kicker over [title] (the greeting) large on two lines, the buttons at
  /// the top; folded, the [mark] and [name] in a 64 high bar on the page's
  /// colour with a hairline under it.
  Widget _masthead(BuildContext context) {
    final p = context.palette;
    final f = collapses ? fold : 0.0;
    final ink = foreground ?? p.text;
    final ground = background ?? p.background;
    final arabic = Localizations.localeOf(context).languageCode == 'ar';
    final date = subtitle ?? '';
    final height = lerpDouble(openHeight(), foldedHeight(), f)!;
    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: _statusBar(p, f),
      child: SizedBox(
        key: const ValueKey('chrome-header-masthead'),
        height: height,
        child: ColoredBox(
          color: ground.withValues(alpha: f),
          child: Stack(
            children: [
              // Folded: the logo and the name, in a slim bar.
              Positioned(
                left: 0,
                right: 0,
                top: top,
                height: 64,
                child: IgnorePointer(
                  ignoring: f < 0.5,
                  child: Opacity(
                    opacity: Curves.easeIn.transform(f),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 20),
                      child: Row(
                        children: [
                          if (mark != null) ...[
                            SizedBox(height: 30, child: mark),
                            const SizedBox(width: 10),
                          ],
                          if (name != null)
                            Flexible(
                              child: Text(
                                name!,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  fontSize: 17,
                                  height: 1.25,
                                  fontWeight: FontWeight.w700,
                                  letterSpacing: arabic ? 0 : -0.25,
                                  color: ink,
                                ),
                              ),
                            ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
              // Open: the date and the greeting.
              PositionedDirectional(
                start: 20,
                end: 120,
                bottom: 18 + 8 * f,
                child: IgnorePointer(
                  child: Opacity(
                    opacity:
                        1 - Curves.easeOut.transform((f * 1.6).clamp(0, 1)),
                    child: Transform.translate(
                      offset: Offset(0, -12 * f),
                      // 258 Large text grows only as far as the masthead
                      // holds it, never under its buttons.
                      child: MediaQuery.withClampedTextScaling(
                        maxScaleFactor: 1.25,
                        child: Semantics(
                          header: true,
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Text(
                                arabic ? date : date.toUpperCase(),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: arabic
                                    ? TextStyle(
                                        fontSize: 12.5,
                                        height: 1.3,
                                        fontWeight: FontWeight.w700,
                                        color: accent ?? p.textSecondary,
                                      )
                                    : TextStyle(
                                        fontSize: 11,
                                        height: 1.2,
                                        fontWeight: FontWeight.w800,
                                        letterSpacing: 1.6,
                                        color: accent ?? p.textSecondary,
                                      ),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                title,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  fontSize: 30,
                                  height: arabic ? 1.35 : 1.08,
                                  fontWeight: FontWeight.w700,
                                  letterSpacing: arabic ? 0 : -1,
                                  color: ink,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              // A page opened over the tabs: its back button (and the menu).
              if (leading.isNotEmpty)
                PositionedDirectional(
                  start: 20,
                  top: top + 10,
                  child: Row(
                    children: [
                      for (final (i, w) in leading.indexed) ...[
                        if (i > 0) const SizedBox(width: 8),
                        w,
                      ],
                    ],
                  ),
                ),
              PositionedDirectional(
                end: 20,
                top: top + 10,
                child: Row(
                  children: [
                    for (final (i, w) in trailing.indexed) ...[
                      if (i > 0) const SizedBox(width: 8),
                      w,
                    ],
                  ],
                ),
              ),
              Positioned(
                left: 0,
                right: 0,
                bottom: 0,
                child: Opacity(
                  opacity: f,
                  child: Container(height: 1, color: p.divider),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  bool get _bandButtons => leading.isNotEmpty || trailing.isNotEmpty;

  Color _bandGround(AppPalette p) =>
      background ??
      (p.isDark ? const Color(0xFF08213A) : const Color(0xFFEBF0F5));

  static TextStyle _bandTitle(bool arabic, Color ink) => TextStyle(
    fontSize: 42,
    height: arabic ? 1.3 : 1.02,
    fontWeight: FontWeight.w700,
    letterSpacing: arabic ? 0 : -1.7,
    color: ink,
  );

  static TextStyle _bandLine(bool arabic, Color ink) => TextStyle(
    fontSize: 15,
    height: arabic ? 1.7 : 1.55,
    fontWeight: FontWeight.w400,
    letterSpacing: arabic ? 0 : -0.05,
    color: ink,
  );

  /// 258 B The band's height, open: its words measured at the screen's
  /// width, so a line on two rows keeps its room.
  double bandHeight(BuildContext context) {
    final arabic = Localizations.localeOf(context).languageCode == 'ar';
    final width = MediaQuery.sizeOf(context).width - 40;
    final scaler = MediaQuery.textScalerOf(context);
    final direction = Directionality.of(context);
    final base = DefaultTextStyle.of(context).style;
    double measure(String text, TextStyle style) {
      final painter = TextPainter(
        text: TextSpan(text: text, style: base.merge(style)),
        textDirection: direction,
        textScaler: scaler,
      )..layout(maxWidth: width);
      final h = painter.height;
      painter.dispose();
      return h;
    }

    final hasLine = subtitle != null && subtitle!.isNotEmpty;
    return top +
        20 +
        (_bandButtons ? 54 : 0) +
        measure(title, _bandTitle(arabic, Colors.black)) +
        (hasLine
            ? 8 + measure(subtitle!, _bandLine(arabic, Colors.black))
            : 0) +
        28;
  }

  /// 258 B The title band (Bedo Pro's Courses, My learning and Exam
  /// centre): open, [title] large (42) with [subtitle] under it in
  /// [accent], on [background] (else a pale tint of the page) with a
  /// hairline at its foot, the buttons over them; folded, the title in a
  /// slim bar.
  Widget _band(BuildContext context) {
    final p = context.palette;
    final f = collapses ? fold : 0.0;
    final ink = foreground ?? p.text;
    final ground = _bandGround(p);
    final arabic = Localizations.localeOf(context).languageCode == 'ar';
    final open = bandHeight(context);
    final height = lerpDouble(open, collapses ? top + bar : open, f)!;
    final hasLine = subtitle != null && subtitle!.isNotEmpty;
    final buttons = _bandButtons;
    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: _statusBar(p, f),
      child: SizedBox(
        key: const ValueKey('chrome-header-band'),
        height: height,
        child: DecoratedBox(
          decoration: BoxDecoration(
            color: ground,
            border: Border(
              bottom: BorderSide(color: ink.withValues(alpha: 0.1)),
            ),
          ),
          child: ClipRect(
            child: Stack(
              children: [
                // Open: the title and its line, rising away as it folds.
                PositionedDirectional(
                  start: 20,
                  end: 20,
                  top: top + 20 + (buttons ? 54 : 0) - (open - height),
                  child: IgnorePointer(
                    child: Opacity(
                      opacity:
                          1 - Curves.easeOut.transform((f * 1.6).clamp(0, 1)),
                      child: Semantics(
                        header: true,
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(title, style: _bandTitle(arabic, ink)),
                            if (hasLine) ...[
                              const SizedBox(height: 8),
                              Text(
                                subtitle!,
                                style: _bandLine(
                                  arabic,
                                  accent ?? ink.withValues(alpha: 0.66),
                                ),
                              ),
                            ],
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
                // Folded: the title in a slim bar.
                if (collapses)
                  Positioned(
                    left: 0,
                    right: 0,
                    top: top,
                    height: bar,
                    child: IgnorePointer(
                      child: Opacity(
                        opacity: Curves.easeIn.transform(f),
                        child: Padding(
                          padding: EdgeInsets.symmetric(
                            horizontal: buttons ? 72 : 20,
                          ),
                          child: Align(
                            alignment: buttons
                                ? Alignment.center
                                : AlignmentDirectional.centerStart,
                            child: Text(
                              title,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                fontSize: 17,
                                height: 1.25,
                                fontWeight: FontWeight.w700,
                                letterSpacing: arabic ? 0 : -0.25,
                                color: ink,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                if (leading.isNotEmpty)
                  PositionedDirectional(
                    start: 20,
                    top: top + 6,
                    child: Row(
                      children: [
                        for (final (i, w) in leading.indexed) ...[
                          if (i > 0) const SizedBox(width: 8),
                          w,
                        ],
                      ],
                    ),
                  ),
                if (trailing.isNotEmpty)
                  PositionedDirectional(
                    end: 20,
                    top: top + 6,
                    child: Row(
                      children: [
                        for (final (i, w) in trailing.indexed) ...[
                          if (i > 0) const SizedBox(width: 8),
                          w,
                        ],
                      ],
                    ),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _petal(BuildContext context) {
    final p = context.palette;
    final photo = imageUrl;
    final onColour = photo != null;
    final t = collapses ? fold : 0.0;
    final ink = foreground ?? (onColour ? Colors.white : p.text);
    final base = background ?? p.background;
    final height = lerpDouble(openHeight(), foldedHeight(), t)!;
    final edge = lerpDouble(petalEdge, petalEdgeFolded, t)!;
    final hasLine = subtitle != null && subtitle!.isNotEmpty;
    final Widget wash = photo != null
        ? Stack(
            fit: StackFit.expand,
            children: [
              AppNetworkImage(url: photo, fit: BoxFit.cover),
              DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: [
                      Color.lerp(
                        p.primary,
                        Colors.black,
                        0.55,
                      )!.withValues(alpha: 0.55),
                      Color.lerp(
                        p.primary,
                        Colors.black,
                        0.7,
                      )!.withValues(alpha: 0.72),
                    ],
                  ),
                ),
              ),
            ],
          )
        : DecoratedBox(
            decoration: BoxDecoration(
              color: base,
              gradient: RadialGradient(
                center: const Alignment(0, -1.3),
                radius: 1.25,
                colors: [
                  Color.alphaBlend(
                    p.primary.withValues(alpha: p.isDark ? 0.34 : 0.18),
                    base,
                  ),
                  Color.alphaBlend(
                    p.accent.withValues(alpha: p.isDark ? 0.14 : 0.10),
                    base,
                  ),
                  base,
                ],
                stops: const [0, 0.55, 1],
              ),
            ),
          );
    final wordmark = mark != null && t < 0.5
        ? mark!
        : Text(
            title,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: lerpDouble(25, 17, t),
              fontWeight: FontWeight.w700,
              letterSpacing: lerpDouble(0.4, 0, t),
              color: ink,
            ),
          );
    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: _statusBar(p, t),
      child: SizedBox(
        key: const ValueKey('chrome-header-petal'),
        height: height,
        child: ClipPath(
          clipper: PetalEdgeClipper(edge),
          child: Stack(
            children: [
              Positioned.fill(child: wash),
              PositionedDirectional(
                top: top,
                start: 12,
                end: 12,
                height: ChromeHeaderBar.bar,
                child: Row(
                  children: [
                    for (final w in leading) ...[w, const SizedBox(width: 8)],
                    // The title stays in the middle whatever is at the ends.
                    if (leading.length < trailing.length)
                      for (var i = leading.length; i < trailing.length; i++)
                        const SizedBox(width: 48),
                    Expanded(
                      child: Semantics(
                        header: true,
                        child: Center(child: wordmark),
                      ),
                    ),
                    if (trailing.length < leading.length)
                      for (var i = trailing.length; i < leading.length; i++)
                        const SizedBox(width: 48),
                    for (final w in trailing) ...[const SizedBox(width: 8), w],
                  ],
                ),
              ),
              PositionedDirectional(
                top: top + ChromeHeaderBar.bar - 6,
                start: 20,
                end: 20,
                child: IgnorePointer(
                  child: Opacity(
                    opacity: (1 - t * 2).clamp(0.0, 1.0),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        if (hasLine)
                          Text(
                            subtitle!,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            textAlign: TextAlign.center,
                            style: TextStyle(
                              fontSize: 13,
                              color: ink.withValues(alpha: 0.72),
                            ),
                          ),
                        const SizedBox(height: 6),
                        ChromeFloralLine(
                          color: ink.withValues(alpha: onColour ? 0.45 : 0.16),
                          flower: onColour ? Colors.white : p.accent,
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// 131.21 The petal header's foot: a gentle arc down to a soft point in the
/// middle, as a petal's tip.
class PetalEdgeClipper extends CustomClipper<Path> {
  const PetalEdgeClipper(this.depth);

  final double depth;

  @override
  Path getClip(Size size) {
    final w = size.width;
    final h = size.height;
    return Path()
      ..moveTo(0, 0)
      ..lineTo(w, 0)
      ..lineTo(w, h - depth)
      ..cubicTo(w * 0.80, h - depth, w * 0.66, h, w / 2, h)
      ..cubicTo(w * 0.34, h, w * 0.20, h - depth, 0, h - depth)
      ..close();
  }

  @override
  bool shouldReclip(PetalEdgeClipper oldClipper) => oldClipper.depth != depth;
}

/// 131.21 A fine floral line: a hairline, a small flower, a hairline.
class ChromeFloralLine extends StatelessWidget {
  const ChromeFloralLine({
    super.key,
    required this.color,
    required this.flower,
    this.width = 170,
  });

  final Color color;
  final Color flower;
  final double width;

  @override
  Widget build(BuildContext context) => ExcludeSemantics(
    child: SizedBox(
      key: const ValueKey('chrome-floral'),
      width: width,
      child: Row(
        children: [
          Expanded(child: Container(height: 1, color: color)),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 8),
            child: AppIcon(
              AppIcons.florist,
              size: 15,
              color: flower,
              filled: true,
            ),
          ),
          Expanded(child: Container(height: 1, color: color)),
        ],
      ),
    ),
  );
}

/// 130.20 The search style's pill: a round field that opens the search.
class ChromeSearchPill extends StatelessWidget {
  const ChromeSearchPill({super.key, required this.onTap, this.header});

  final VoidCallback? onTap;

  /// The colour the owner gave the header it is in.
  final Color? header;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final field = p.isDark ? chromeField(p, header) : Colors.white;
    final label = context.l10n.headerSearch;
    return Semantics(
      button: true,
      label: label,
      excludeSemantics: true,
      child: Material(
        key: const ValueKey('chrome-search'),
        color: field,
        shape: StadiumBorder(
          side: BorderSide(
            color: p.isDark
                ? Colors.white.withValues(alpha: 0.08)
                : const Color(0x140E0D24),
          ),
        ),
        elevation: p.isDark ? 0 : 1.5,
        shadowColor: const Color(0x260E0D24),
        child: InkWell(
          customBorder: const StadiumBorder(),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Row(
              children: [
                AppIcon(
                  AppIcons.search,
                  size: 21,
                  color: visibleOn(p.primary, field),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    label,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(fontSize: 15, color: p.textSecondary),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// 130.20 A header that folds as what is under it scrolls: listens to the
/// scrolling below it and redraws only itself.
class ChromeFoldingHeader extends StatefulWidget {
  const ChromeFoldingHeader({
    super.key,
    required this.builder,
    required this.child,
    this.overlay = false,
    this.overlayHeight = 0,
  });

  /// The header for how far it is folded (0 open, 1 folded).
  final Widget Function(BuildContext context, double fold) builder;

  /// What scrolls under it.
  final Widget child;

  /// The glass bar lies over what scrolls ([child] starts under it).
  final bool overlay;
  final double overlayHeight;

  @override
  State<ChromeFoldingHeader> createState() => _ChromeFoldingHeaderState();
}

class _ChromeFoldingHeaderState extends State<ChromeFoldingHeader> {
  final _offset = ValueNotifier<double>(0);

  /// The offset the header was last drawn for.
  double _drawn = 0;

  /// 181 The list's last metrics, and what the header's fold made of its
  /// end while it rested there ([_ends]: the offset drawn, the end).
  ScrollMetrics? _last;
  final _ends = <(double, double)>[];

  /// 181 A finger is on the list (dragging it, not a fling or a bounce);
  /// the fling went past the end since (a bounce, on the iPhone); the
  /// list's last move ended at its end.
  bool _finger = false;
  bool _bounce = false;
  bool _endLast = false;

  @override
  void dispose() {
    _offset.dispose();
    super.dispose();
  }

  bool _onScroll(ScrollNotification n) {
    final m = n.metrics;
    if (n.depth == 0 && m.axis == Axis.vertical && m.hasPixels) {
      switch (n) {
        case ScrollStartNotification(:final dragDetails):
          _finger = dragDetails != null;
          if (_finger) _bounce = false;
        case ScrollUpdateNotification(:final dragDetails):
          _finger = dragDetails != null;
          _endLast = m.pixels >= m.maxScrollExtent - 0.5;
          if (!_finger && m.pixels > m.maxScrollExtent + 0.5) _bounce = true;
        case OverscrollNotification(:final dragDetails, :final overscroll):
          _finger = dragDetails != null;
          _endLast = overscroll > 0 || m.pixels >= m.maxScrollExtent - 0.5;
        case ScrollEndNotification():
          _finger = false;
          _bounce = false;
          // 181 A finger let go at the end while the fold moved it on (a
          // quick flick that ended under the finger).
          final context = n.context;
          if (_endLast &&
              context != null &&
              m.pixels < m.maxScrollExtent - 0.01) {
            _toEnd(Scrollable.maybeOf(context)?.position);
          }
        default:
          break;
      }
    }
    _follow(n.metrics, n.depth);
    return false;
  }

  /// 181 The list put at its end once it is still (after this frame when
  /// it is told during one); its end then holds it ([_keepAtEnd]).
  void _toEnd(ScrollPosition? position) {
    if (position == null) return;
    void go() {
      if (!mounted || !position.hasPixels || _finger) return;
      if (position.isScrollingNotifier.value) return;
      if (position.pixels < position.maxScrollExtent - 0.01) {
        position.jumpTo(position.maxScrollExtent);
      }
    }

    if (SchedulerBinding.instance.schedulerPhase ==
        SchedulerPhase.persistentCallbacks) {
      SchedulerBinding.instance.addPostFrameCallback((_) => go());
    } else {
      scheduleMicrotask(go);
    }
  }

  /// 181 (158.3) The list laid out again: the header follows where it now
  /// is (a list put back at an end that came nearer is told no scroll),
  /// and a list at its end stays there as the fold moves it.
  bool _onMetrics(ScrollMetricsNotification n) {
    // Put at its end, the list tells where it went itself.
    if (n.metrics.axis == Axis.vertical &&
        n.depth == 0 &&
        _keepAtEnd(n.metrics, Scrollable.maybeOf(n.context)?.position)) {
      return false;
    }
    _follow(n.metrics, n.depth);
    return false;
  }

  /// 181 (158.3) As the header folds, what is under it has more room, so
  /// a list a little longer than the screen ends sooner, and later as it
  /// opens: a quick fling stopped at the end the header had then, and the
  /// fold that followed moved the end away from it (up to about 10 points
  /// short); on the iPhone, the bounce back from past the end went on
  /// towards the start as the header opened. When only the fold changed
  /// the list's room (its content as long as before) while it rested at
  /// its end, or as it came back to it from a bounce, the list is put at
  /// the end where the fold and the end agree: found from the ends the
  /// folds drawn gave (one step where the fold is even, as it is between
  /// open and folded), a few steps at most, so a fold that jumps (reduced
  /// motion) can't loop. A finger on the list is always followed.
  bool _keepAtEnd(ScrollMetrics now, ScrollPosition? position) {
    final last = _last;
    _last = now;
    double extent(ScrollMetrics m) =>
        m.maxScrollExtent - m.minScrollExtent + m.viewportDimension;
    if (last == null ||
        position == null ||
        !position.hasPixels ||
        _finger ||
        (extent(now) - extent(last)).abs() > 0.5 ||
        last.pixels < last.maxScrollExtent - 0.5) {
      _ends.clear();
      return false;
    }
    final moving = position.isScrollingNotifier.value;
    final short = now.pixels < now.maxScrollExtent - 0.01;
    // Resting at the end, or put back at an end that came nearer (not
    // moved from it by a scroll since).
    final resting = !moving && (now.pixels >= last.pixels - 0.5 || !short);
    // Coming back from past the end (a bounce), and short of it now.
    final bouncing = moving && _bounce && short;
    if (!resting && !bouncing) {
      _ends.clear();
      return false;
    }
    if ((now.viewportDimension - last.viewportDimension).abs() < 0.01) {
      return false;
    }
    // Where the header was drawn, and the end that gave.
    _ends.add((_drawn, now.maxScrollExtent));
    if (_ends.length > 6 || !short) return false;
    final here = now.pixels;
    final end = now.maxScrollExtent;
    var to = end;
    if (_ends.length >= 2) {
      // The offset where the end is the offset drawn, between the last two.
      final (x0, e0) = _ends[_ends.length - 2];
      final (x1, e1) = _ends[_ends.length - 1];
      final g0 = e0 - x0;
      final g1 = e1 - x1;
      if ((g1 - g0).abs() > 1e-6) {
        final root = x1 - g1 * (x1 - x0) / (g1 - g0);
        if (root.isFinite) to = root.clamp(here, end);
      }
    }
    position.jumpTo(to);
    return true;
  }

  void _follow(ScrollMetrics metrics, int depth) {
    if (metrics.axis != Axis.vertical || depth > 2) return;
    final offset = math.max(0.0, metrics.pixels);
    // 163 A list told while it is laid out (its content grew or shrank
    // under a finger, a Samsung's larger text): the header redraws after
    // this frame, not during it ("Build scheduled during frame").
    if (SchedulerBinding.instance.schedulerPhase ==
        SchedulerPhase.persistentCallbacks) {
      SchedulerBinding.instance.addPostFrameCallback((_) {
        if (mounted) _offset.value = offset;
      });
    } else {
      _offset.value = offset;
    }
  }

  @override
  Widget build(BuildContext context) {
    final header = ValueListenableBuilder<double>(
      valueListenable: _offset,
      builder: (context, offset, _) {
        _drawn = offset;
        return widget.builder(context, offset);
      },
    );
    final body = NotificationListener<ScrollMetricsNotification>(
      onNotification: _onMetrics,
      child: NotificationListener<ScrollNotification>(
        onNotification: _onScroll,
        child: widget.child,
      ),
    );
    if (widget.overlay) {
      return Stack(
        children: [
          Positioned.fill(child: body),
          PositionedDirectional(top: 0, start: 0, end: 0, child: header),
        ],
      );
    }
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        header,
        Expanded(child: body),
      ],
    );
  }
}

// ----------------------------------------------------------------- States

/// 130.22 A shimmer in the brand's tones in place of a grey block: a soft
/// light sweeping across it (still with reduced motion).
class ChromeShimmer extends StatefulWidget {
  const ChromeShimmer({
    super.key,
    this.width,
    this.height = 14,
    this.radius = 6,
  });

  final double? width;
  final double height;
  final double radius;

  @override
  State<ChromeShimmer> createState() => _ChromeShimmerState();
}

class _ChromeShimmerState extends State<ChromeShimmer>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1400),
  );

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      _controller
        ..stop()
        ..value = 0.5;
    } else if (!_controller.isAnimating) {
      _controller.repeat();
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final base = Color.alphaBlend(
      p.primary.withValues(alpha: p.isDark ? 0.16 : 0.08),
      p.isDark ? p.surface : p.background,
    );
    final light = Color.alphaBlend(
      p.accent.withValues(alpha: p.isDark ? 0.22 : 0.14),
      base,
    );
    final rtl = Directionality.of(context) == TextDirection.rtl;
    return AnimatedBuilder(
      animation: _controller,
      builder: (context, _) {
        final x = (rtl ? 1 - _controller.value : _controller.value) * 3 - 1.5;
        return Container(
          key: const ValueKey('chrome-shimmer'),
          width: widget.width ?? double.infinity,
          height: widget.height,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(widget.radius + 2),
            gradient: LinearGradient(
              begin: Alignment(x - 1, 0),
              end: Alignment(x + 1, 0),
              colors: [base, light, base],
            ),
          ),
        );
      },
    );
  }
}

/// 130.22 The empty state's picture: the icon on a disc in the brand's
/// gradient with a soft glow and two rings around it.
class ChromeEmptyArt extends StatelessWidget {
  const ChromeEmptyArt({super.key, required this.icon, this.size = 104});

  final IconData icon;
  final double size;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return SizedBox(
      key: const ValueKey('chrome-empty'),
      width: size + 36,
      height: size + 36,
      child: Stack(
        alignment: Alignment.center,
        children: [
          for (final (inset, alpha) in [(0.0, 0.07), (14.0, 0.12)])
            Positioned.fill(
              child: Padding(
                padding: EdgeInsets.all(inset),
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: p.primary.withValues(alpha: alpha),
                  ),
                ),
              ),
            ),
          Container(
            width: size * 0.72,
            height: size * 0.72,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              gradient: ChromeTones.brand(p),
              boxShadow: [
                BoxShadow(
                  color: p.primary.withValues(alpha: 0.35),
                  blurRadius: 24,
                  offset: const Offset(0, 10),
                ),
              ],
            ),
            alignment: Alignment.center,
            child: AppIcon(
              icon,
              size: size * 0.32,
              color: Colors.white,
              filled: true,
            ),
          ),
          PositionedDirectional(
            top: size * 0.12,
            end: size * 0.16,
            child: Container(
              width: 14,
              height: 14,
              decoration: BoxDecoration(
                color: p.accent,
                shape: BoxShape.circle,
                border: Border.all(color: p.background, width: 3),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// 130.21 A grouped list's heading, in the premium looks.
class ChromeGroupTitle extends StatelessWidget {
  const ChromeGroupTitle(this.title, {super.key});

  final String title;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsetsDirectional.fromSTEB(8, 0, 8, 8),
    child: Semantics(
      header: true,
      child: Text(
        title.toUpperCaseIn(context),
        style: TextStyle(
          fontSize: 12.5,
          fontWeight: FontWeight.w700,
          letterSpacing: 0.8,
          color: context.palette.textSecondary,
        ),
      ),
    ),
  );
}
