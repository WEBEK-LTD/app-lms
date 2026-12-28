import 'dart:async';

import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart' show SchedulerBinding;
import 'package:flutter/services.dart' show SystemUiOverlayStyle;

import '../api/api_exception.dart';
import '../api/models/models.dart';
import '../theme/app_icons.dart';
import '../theme/app_theme.dart';
import '../theme/palette.dart';
import 'buttons.dart';
import '../l10n/l10n.dart';
import '../images/app_image.dart';
import '../images/decode_probe.dart';
// 130.21 130.22 The premium looks of the system screens and states.
import 'premium_chrome.dart';
import '../../core/format/text_case.dart';

/// A network image with a soft tinted placeholder while loading or missing.
/// The picture fades in once it arrives.
///
/// On a phone it's kept in the app's cache folder (shown at once the next
/// time, also offline) and decoded at about the size of its box, not the
/// full size of the photo (lib/core/images).
class AppNetworkImage extends StatefulWidget {
  const AppNetworkImage({
    super.key,
    required this.url,
    this.seed = 0,
    this.radius = 0,
    this.width,
    this.height,
    this.fit = BoxFit.cover,
    this.semanticLabel,
    this.placeholderIcon,
    this.clearPlaceholder = false,
    this.placeholder,
  });

  final String? url;
  final int seed;
  final double radius;
  final double? width;
  final double? height;
  final BoxFit fit;
  final String? semanticLabel;

  /// Drawn on the placeholder; a picture icon by default.
  final IconData? placeholderIcon;

  /// 99.3 The placeholder fades out once the picture shows, so a whole
  /// picture ([BoxFit.contain]) sits on what is behind it.
  final bool clearPlaceholder;

  /// 124.15 Shown instead of the soft tint until the picture is there, and
  /// when it can't be (the launch screen's gradient under its photo).
  final Widget? placeholder;

  @override
  State<AppNetworkImage> createState() => _AppNetworkImageState();
}

class _AppNetworkImageState extends State<AppNetworkImage> {
  ImageProvider? _image;

  /// Whether [_decodedAt] is known (else the first layout tells it).
  var _sized = false;

  /// The size [_image] is decoded at; null: its full size.
  DecodeTarget? _decodedAt;
  Completer<DecodeTarget?>? _laidOut;

  /// A frame of this picture showed: it stays on screen while a sharper one
  /// decodes for a bigger box.
  var _shown = false;
  var _sharperQueued = false;
  var _ratio = 1.0;

  @override
  void didUpdateWidget(AppNetworkImage old) {
    super.didUpdateWidget(old);
    if (old.url != widget.url) {
      _image = null;
      _sized = false;
      _decodedAt = null;
      _laidOut = null;
      _shown = false;
    }
  }

  ImageProvider _provider(String url) {
    if (plainNetworkImages) return networkPicture(url);
    if (DecodeMemory.knows(url)) {
      _sized = true;
      _decodedAt = DecodeMemory.of(url);
      return AppImage(url, target: _decodedAt);
    }
    final w = widget.width;
    final h = widget.height;
    if (w != null && h != null && w.isFinite && h.isFinite) {
      _sized = true;
      _decodedAt = decodeTargetFor(
        const BoxConstraints(),
        width: w,
        height: h,
        fit: widget.fit,
        devicePixelRatio: _ratio,
      );
      return AppImage(url, target: _decodedAt);
    }
    final laidOut = _laidOut = Completer<DecodeTarget?>();
    return AppImage.whenLaidOut(url, laidOut.future);
  }

  /// The box is laid out: the size the picture is decoded at, the first
  /// time; a sharper picture after this frame when the box grew past it.
  void _onLayout(BoxConstraints constraints) {
    final url = widget.url;
    if (url == null || url.isEmpty || plainNetworkImages) return;
    final needed = decodeTargetFor(
      constraints,
      width: widget.width,
      height: widget.height,
      fit: widget.fit,
      devicePixelRatio: _ratio,
    );
    final laidOut = _laidOut;
    if (laidOut != null) {
      _laidOut = null;
      _sized = true;
      _decodedAt = needed;
      DecodeMemory.remember(url, needed);
      laidOut.complete(needed);
      return;
    }
    final at = _decodedAt;
    if (!_sized || at == null || (needed != null && at.covers(needed))) {
      return;
    }
    if (_sharperQueued) return;
    _sharperQueued = true;
    SchedulerBinding.instance.addPostFrameCallback((_) {
      _sharperQueued = false;
      if (!mounted || widget.url != url) return;
      setState(() {
        final next = needed == null ? null : at.union(needed);
        _decodedAt = next;
        DecodeMemory.remember(url, next);
        _image = AppImage(url, target: next);
      });
    });
  }

  @override
  Widget build(BuildContext context) {
    _ratio = MediaQuery.maybeDevicePixelRatioOf(context) ?? 1.0;
    final width = widget.width;
    final height = widget.height;
    final placeholder =
        widget.placeholder ??
        _ImagePlaceholder(
          width: width,
          height: height,
          seed: widget.seed,
          icon: widget.placeholderIcon ?? AppIcons.image,
        );
    final url = widget.url;
    Widget image;
    if (url == null || url.isEmpty) {
      image = placeholder;
    } else {
      image = Image(
        image: _image ??= _provider(url),
        width: width,
        height: height,
        fit: widget.fit,
        semanticLabel: widget.semanticLabel,
        excludeFromSemantics: widget.semanticLabel == null,
        gaplessPlayback: true,
        frameBuilder: (context, child, frame, sync) {
          if (sync) return child;
          if (frame != null) _shown = true;
          final visible = frame != null || _shown;
          return Stack(
            fit: StackFit.passthrough,
            children: [
              if (widget.clearPlaceholder)
                AnimatedOpacity(
                  opacity: visible ? 0 : 1,
                  duration: const Duration(milliseconds: 220),
                  curve: Curves.easeOut,
                  child: placeholder,
                )
              else
                placeholder,
              AnimatedOpacity(
                opacity: visible ? 1 : 0,
                duration: const Duration(milliseconds: 220),
                curve: Curves.easeOut,
                child: child,
              ),
            ],
          );
        },
        errorBuilder: (_, _, _) => placeholder,
      );
      if (!plainNetworkImages) {
        image = DecodeProbe(onLayout: _onLayout, child: image);
      }
    }
    if (widget.radius == 0) return image;
    return ClipRRect(
      borderRadius: BorderRadius.circular(widget.radius),
      child: image,
    );
  }
}

/// A soft tint with a quiet icon, scaled to the space it fills.
class _ImagePlaceholder extends StatelessWidget {
  const _ImagePlaceholder({
    required this.width,
    required this.height,
    required this.seed,
    required this.icon,
  });

  final double? width;
  final double? height;
  final int seed;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final tint = p.placeholderFor(seed);
    return SizedBox(
      width: width,
      height: height,
      child: DecoratedBox(
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: AlignmentDirectional.topStart,
            end: AlignmentDirectional.bottomEnd,
            colors: [Color.lerp(tint, p.surface, p.isDark ? 0.1 : 0.35)!, tint],
          ),
        ),
        child: LayoutBuilder(
          builder: (context, constraints) {
            final side = constraints.biggest.shortestSide;
            if (!side.isFinite || side < 40) {
              // Fills a bounded space, like an empty Container.
              return const LimitedBox(
                maxWidth: 0,
                maxHeight: 0,
                child: SizedBox.expand(),
              );
            }
            return Center(
              child: AppIcon(
                icon,
                size: (side * 0.32).clamp(18.0, 44.0),
                color: p.textSecondary.withValues(alpha: 0.45),
              ),
            );
          },
        ),
      ),
    );
  }
}

/// 110 The letter a word of a name starts with, past an article: the
/// Arabic "ال" ("العميل" → "ع", not "ا", so "اسم العميل" isn't "اا") and
/// "al-" or "el-" ("al-Masri" → "M").
String nameInitial(String word) {
  final bare = word
      .replaceFirst(RegExp(r'^ال(?=\p{L}{2})', unicode: true), '')
      .replaceFirst(
        RegExp(r'^(?:al|el)-(?=\p{L})', caseSensitive: false, unicode: true),
        '',
      );
  return bare.isEmpty ? '' : bare.characters.first;
}

/// A round picture of a person, or their initials on a soft tint.
class InitialsAvatar extends StatelessWidget {
  const InitialsAvatar({
    super.key,
    required this.name,
    this.imageUrl,
    this.size = 36,
  });

  final String name;
  final String? imageUrl;
  final double size;

  /// "Deniz Kaya" → "DK", "Ayşe" → "A", 110 "محمد العلي" → "مع".
  static String initialsOf(String name) {
    final words = name.trim().split(RegExp(r'\s+')).where((w) => w.isNotEmpty);
    if (words.isEmpty) return '?';
    final first = nameInitial(words.first);
    final last = words.length > 1 ? nameInitial(words.last) : '';
    return upperIn(first + last);
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    if (imageUrl != null && imageUrl!.isNotEmpty) {
      return ClipOval(
        child: AppNetworkImage(
          url: imageUrl,
          seed: name.length,
          width: size,
          height: size,
        ),
      );
    }
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: p.placeholderFor(name.length),
        shape: BoxShape.circle,
      ),
      alignment: Alignment.center,
      child: Text(
        initialsOf(name),
        maxLines: 1,
        style: TextStyle(
          fontSize: size * 0.38,
          fontWeight: FontWeight.w700,
          height: 1,
          color: p.text,
        ),
      ),
    );
  }
}

/// 299.15 One size for words side by side (a bar's names, a week's days): how
/// far the longest has to shrink to fit [width], never under 0.8.
double oneScaleFor(
  BuildContext context,
  Iterable<(String, TextStyle)> words,
  double width, {
  TextScaler? textScaler,
}) {
  final base = DefaultTextStyle.of(context).style;
  var scale = 1.0;
  for (final (text, own) in words) {
    final style = base.merge(own);
    final painter = TextPainter(
      text: TextSpan(text: text, style: style),
      textDirection: Directionality.of(context),
      textScaler: textScaler ?? MediaQuery.textScalerOf(context),
      maxLines: 1,
    )..layout();
    // The space between the letters stays as it is.
    final spaces = (style.letterSpacing ?? 0) * text.characters.length;
    if (painter.width > width) {
      scale = math.min(scale, (width - spaces) / (painter.width - spaces));
    }
    painter.dispose();
  }
  return scale.clamp(0.8, 1.0);
}

/// The widest a column of text and cards gets on a tablet.
const readableWidth = 720.0;

/// Page padding that keeps content [readableWidth] wide and centered on a
/// tablet, with the usual 20 point margins on a phone.
EdgeInsets readablePadding(
  BuildContext context, {
  double top = 0,
  double bottom = 0,
  double side = 20,
}) {
  final width = MediaQuery.sizeOf(context).width;
  final x = width > readableWidth + side * 2
      ? (width - readableWidth) / 2
      : side;
  return EdgeInsets.fromLTRB(x, top, x, bottom);
}

/// A soft shade over the top of a full-bleed picture, so the status bar
/// and the buttons on it read on any image (light status bar icons). Put it
/// in the picture's [Stack].
class HeroScrim extends StatelessWidget {
  const HeroScrim({super.key});

  /// 299.17 Whole behind the clock, then fading: white icons stand out 3:1
  /// even on a white photo.
  static const shade = Color(0x750E0D24);

  @override
  Widget build(BuildContext context) {
    final top = MediaQuery.paddingOf(context).top;
    return Positioned(
      top: 0,
      left: 0,
      right: 0,
      height: top + 72,
      child: IgnorePointer(
        child: StatusBarOn(
          color: Colors.black,
          child: DecoratedBox(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                colors: const [shade, shade, Color(0x000E0D24)],
                stops: [0, top / (top + 72), 1],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// 299.17 What stands behind the status bar in [color]: the clock and battery
/// light or dark, as they read on it.
class StatusBarOn extends StatelessWidget {
  const StatusBarOn({super.key, required this.color, required this.child});

  final Color color;
  final Widget child;

  @override
  Widget build(BuildContext context) => AnnotatedRegion<SystemUiOverlayStyle>(
    value: overlayStyleOn(color),
    child: child,
  );
}

/// 110 A page that runs up to the top of the screen, with a band of [color]
/// (the page's background, or its header's) behind the status bar, so the
/// clock and battery never sit on text or pictures scrolling under them.
class StatusBarBackdrop extends StatelessWidget {
  const StatusBarBackdrop({
    super.key,
    required this.color,
    required this.child,
  });

  final Color color;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final top = MediaQuery.paddingOf(context).top;
    if (top <= 0) return child;
    return Stack(
      children: [
        Positioned.fill(child: child),
        Positioned(
          key: const ValueKey('status-bar-backdrop'),
          top: 0,
          left: 0,
          right: 0,
          height: top,
          child: IgnorePointer(
            child: StatusBarOn(
              color: color,
              child: ColoredBox(color: color),
            ),
          ),
        ),
      ],
    );
  }
}

/// 110 Text at the bottom of a picture: a shade that fades in from clear
/// above the text to dark under it, so the picture has no hard edge and the
/// text reads on any image. Put it at the bottom of the picture's [Stack].
class TextScrim extends StatelessWidget {
  const TextScrim({
    super.key,
    required this.padding,
    required this.child,
    this.fade = defaultFade,
  });

  /// Around the text; the fade is added above it.
  final EdgeInsets padding;
  final Widget child;

  /// How far above the text the shade starts.
  final double fade;
  static const defaultFade = 40.0;

  @override
  Widget build(BuildContext context) => DecoratedBox(
    key: const ValueKey('text-scrim'),
    decoration: const BoxDecoration(
      gradient: LinearGradient(
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
        colors: [Color(0x000E0D24), Color(0xA60E0D24), Color(0xCC0E0D24)],
        stops: [0, 0.4, 1],
      ),
    ),
    child: Padding(
      padding: padding.copyWith(top: padding.top + fade),
      child: child,
    ),
  );
}

/// A rounded progress track with an Ember fill.
class ProgressTrack extends StatelessWidget {
  const ProgressTrack({
    super.key,
    required this.percent,
    this.height = 6,
    this.track,
    this.fill,
    this.rounded = true,
  });

  final num percent;
  final double height;
  final Color? track;
  final Color? fill;
  final bool rounded;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final value = (percent / 100).clamp(0.0, 1.0).toDouble();
    final radius = BorderRadius.circular(rounded ? height / 2 : 0);
    return Semantics(
      label: context.l10n.progress,
      value: '${(value * 100).round()}%',
      child: ClipRRect(
        borderRadius: radius,
        child: SizedBox(
          height: height,
          child: Stack(
            fit: StackFit.expand,
            children: [
              ColoredBox(color: track ?? p.segment),
              FractionallySizedBox(
                alignment: AlignmentDirectional.centerStart,
                widthFactor: value,
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    color: fill ?? p.accent,
                    borderRadius: radius,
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

/// "Free" in green, otherwise the price in the text color.
class PriceLabel extends StatelessWidget {
  const PriceLabel(this.price, {super.key, this.size = 15});

  final Price price;
  final double size;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final label = price.label;
    if (label.isEmpty) return const SizedBox.shrink();
    return Text(
      label,
      style: TextStyle(
        fontSize: size,
        fontWeight: FontWeight.w700,
        color: price.isFree ? p.success : p.text,
      ),
    );
  }
}

/// A heading with an optional "See all" link.
class SectionHeader extends StatelessWidget {
  const SectionHeader({
    super.key,
    required this.title,
    this.onSeeAll,
    this.size = 18,
    this.weight = FontWeight.w700,
  });

  final String title;
  final VoidCallback? onSeeAll;
  final double size;
  final FontWeight weight;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Row(
      children: [
        Expanded(
          child: Semantics(
            header: true,
            // 180.23 A title of one long word ("Kampanyalarımız" at a larger
            // text size beside "See all") a little smaller instead of broken
            // inside the word; titles with spaces wrap as before.
            child: _oneWord(
              Text(
                title,
                maxLines: title.trim().contains(' ') ? null : 1,
                style: TextStyle(
                  fontSize: size,
                  fontWeight: weight,
                  color: p.text,
                ),
              ),
            ),
          ),
        ),
        if (onSeeAll != null)
          TextButton(
            onPressed: onSeeAll,
            style: TextButton.styleFrom(
              foregroundColor: p.link,
              padding: const EdgeInsets.symmetric(horizontal: 8),
            ),
            child: Text(context.l10n.seeAll),
          ),
      ],
    );
  }

  Widget _oneWord(Widget text) => title.trim().contains(' ')
      ? text
      : FittedBox(
          fit: BoxFit.scaleDown,
          alignment: AlignmentDirectional.centerStart,
          child: text,
        );
}

/// 158 The space a screen's list leaves after its last row: [end], its own,
/// and what covers the foot of the screen there, as MediaQuery's bottom
/// padding says. A tab bar floating over the screens (the petal, the
/// floating pill, the dock, glass off the edges: the shell's `extendBody`,
/// its height with the phone's bar under it), or, on a screen over the
/// tabs, the phone's home indicator or Android's navigation bar (drawn over
/// the app edge to edge). Nothing more under a bar that doesn't float, or
/// above a screen's own bottom bar: their Scaffolds take it off. Without
/// it, a list's last rows stayed under the bar on a short phone and the
/// page didn't scroll to its end.
double endRoom(BuildContext context, [double end = 0]) =>
    end + MediaQuery.paddingOf(context).bottom;

/// 158 The spinner under a list while its next page loads: across the
/// list's whole width and in its middle, under a grid's last row too (not
/// in one of its columns), in either direction of writing.
class LoadingMore extends StatelessWidget {
  const LoadingMore({super.key, this.label});

  /// Read by screen readers; "Loading" by default.
  final String? label;

  @override
  Widget build(BuildContext context) => SizedBox(
    key: const ValueKey('loading-more'),
    width: double.infinity,
    child: LoadingView(label: label),
  );
}

class LoadingView extends StatelessWidget {
  const LoadingView({super.key, this.label});

  /// Read by screen readers; "Loading" by default.
  final String? label;

  @override
  Widget build(BuildContext context) => Center(
    child: Padding(
      padding: const EdgeInsets.all(24),
      child: CircularProgressIndicator(
        semanticsLabel: label ?? context.l10n.loading,
      ),
    ),
  );
}

/// How a [SkeletonList] draws its rows while content loads.
enum SkeletonLayout {
  /// Cards with a square picture and two lines (courses, services, orders).
  rows,

  /// Two columns of square pictures with text (products).
  grid,

  /// Wide pictures with text under them (listings).
  media,

  /// Rows with a small icon and text (notifications, messages, results).
  text,
}

/// Grey shapes in the layout of the content that is loading, gently
/// pulsing. Screen readers hear "Loading" (or [label]).
class SkeletonList extends StatelessWidget {
  const SkeletonList({
    super.key,
    this.layout = SkeletonLayout.rows,
    this.count = 6,
    this.padding = const EdgeInsets.fromLTRB(20, 8, 20, 20),
    this.label,
  });

  final SkeletonLayout layout;
  final int count;
  final EdgeInsetsGeometry padding;
  final String? label;

  @override
  Widget build(BuildContext context) {
    final Widget content = switch (layout) {
      SkeletonLayout.grid => LayoutBuilder(
        builder: (context, constraints) {
          final columns = constraints.maxWidth >= 600 ? 3 : 2;
          const gap = 12.0;
          final cell = (constraints.maxWidth - gap * (columns - 1)) / columns;
          return Wrap(
            spacing: gap,
            runSpacing: gap,
            children: [
              for (var i = 0; i < count; i++)
                SizedBox(width: cell, child: const _SkeletonProduct()),
            ],
          );
        },
      ),
      _ => Column(
        children: [
          for (var i = 0; i < count; i++) ...[
            if (i > 0) const SizedBox(height: 12),
            switch (layout) {
              SkeletonLayout.media => const _SkeletonMedia(),
              SkeletonLayout.text => _SkeletonText(seed: i),
              _ => _SkeletonRow(seed: i),
            },
          ],
        ],
      ),
    };
    return Semantics(
      label: label ?? context.l10n.loading,
      liveRegion: true,
      child: ExcludeSemantics(
        child: SingleChildScrollView(
          physics: const NeverScrollableScrollPhysics(),
          padding: padding,
          child: SkeletonPulse(child: content),
        ),
      ),
    );
  }
}

/// A screen-sized placeholder for a page with a big picture on top
/// (course, product, service, listing).
class SkeletonDetail extends StatelessWidget {
  const SkeletonDetail({super.key, this.label, this.imageHeight = 240});

  final String? label;
  final double imageHeight;

  @override
  Widget build(BuildContext context) => Semantics(
    label: label ?? context.l10n.loading,
    liveRegion: true,
    child: ExcludeSemantics(
      child: SingleChildScrollView(
        physics: const NeverScrollableScrollPhysics(),
        child: SkeletonPulse(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SkeletonBox(
                height: imageHeight + MediaQuery.paddingOf(context).top,
                radius: 0,
              ),
              const Padding(
                padding: EdgeInsets.all(20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    SkeletonBox(width: 240, height: 24),
                    SizedBox(height: 12),
                    SkeletonBox(width: 140, height: 16),
                    SizedBox(height: 24),
                    SkeletonBox(height: 14),
                    SizedBox(height: 10),
                    SkeletonBox(height: 14),
                    SizedBox(height: 10),
                    SkeletonBox(width: 200, height: 14),
                    SizedBox(height: 28),
                    SkeletonBox(height: 52, radius: 14),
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

/// The shape of a Home screen while its sections load: a greeting, the
/// search field, a banner, a row of chips and two cards.
class SkeletonHome extends StatelessWidget {
  const SkeletonHome({super.key, this.label});

  final String? label;

  @override
  Widget build(BuildContext context) {
    final radius = context.shapes.r(16);
    return Semantics(
      label: label ?? context.l10n.loading,
      liveRegion: true,
      child: ExcludeSemantics(
        child: SingleChildScrollView(
          physics: const NeverScrollableScrollPhysics(),
          padding: EdgeInsets.fromLTRB(
            20,
            MediaQuery.paddingOf(context).top + 24,
            20,
            20,
          ),
          child: SkeletonPulse(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          SkeletonBox(width: 110, height: 12),
                          SizedBox(height: 10),
                          SkeletonBox(width: 160, height: 22),
                        ],
                      ),
                    ),
                    SkeletonBox(width: 44, height: 44, radius: 12),
                  ],
                ),
                const SizedBox(height: 24),
                SkeletonBox(height: 50, radius: context.shapes.r(14)),
                const SizedBox(height: 24),
                AspectRatio(
                  aspectRatio: 16 / 7,
                  child: SkeletonBox(radius: radius),
                ),
                const SizedBox(height: 24),
                const SkeletonBox(width: 120, height: 18),
                const SizedBox(height: 14),
                const Row(
                  children: [
                    SkeletonBox(width: 56, height: 40, radius: 20),
                    SizedBox(width: 8),
                    SkeletonBox(width: 84, height: 40, radius: 20),
                    SizedBox(width: 8),
                    SkeletonBox(width: 76, height: 40, radius: 20),
                  ],
                ),
                const SizedBox(height: 24),
                Row(
                  children: [
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 0.8,
                        child: SkeletonBox(radius: radius),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 0.8,
                        child: SkeletonBox(radius: radius),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Fades its [child] in and out slowly while content loads (still when the
/// system asks for less motion).
class SkeletonPulse extends StatefulWidget {
  const SkeletonPulse({super.key, required this.child});

  final Widget child;

  @override
  State<SkeletonPulse> createState() => _SkeletonPulseState();
}

class _SkeletonPulseState extends State<SkeletonPulse>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 900),
    lowerBound: 0.55,
    value: 1,
  );

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      _controller
        ..stop()
        ..value = 1;
    } else if (!_controller.isAnimating) {
      _controller.repeat(reverse: true);
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) =>
      FadeTransition(opacity: _controller, child: widget.child);
}

/// One grey shape of a skeleton.
class SkeletonBox extends StatelessWidget {
  const SkeletonBox({super.key, this.width, this.height = 14, this.radius = 6});

  final double? width;
  final double height;
  final double radius;

  @override
  Widget build(BuildContext context) {
    // 130.22 In the premium states: a shimmer in the brand's tones.
    if (SystemLookScope.lookOf(context, SystemScreen.states) != null) {
      return ChromeShimmer(width: width, height: height, radius: radius);
    }
    return Container(
      width: width ?? double.infinity,
      height: height,
      decoration: BoxDecoration(
        color: context.palette.segment,
        borderRadius: BorderRadius.circular(radius),
      ),
    );
  }
}

class _SkeletonCard extends StatelessWidget {
  const _SkeletonCard({required this.child, this.padding = 12});

  final Widget child;
  final double padding;

  @override
  Widget build(BuildContext context) {
    // 130.22 In the premium states: a soft rounded card.
    final look = SystemLookScope.lookOf(context, SystemScreen.states);
    if (look != null) {
      return Container(
        padding: EdgeInsets.all(padding + 2),
        clipBehavior: Clip.antiAlias,
        decoration: ChromeTones.card(context.palette, look, radius: 20),
        child: child,
      );
    }
    return Container(
      padding: EdgeInsets.all(padding),
      clipBehavior: Clip.antiAlias,
      decoration: ShapeDecoration(
        color: context.palette.surface,
        shape: context.cardShape(16, outlined: true),
      ),
      child: child,
    );
  }
}

class _SkeletonRow extends StatelessWidget {
  const _SkeletonRow({required this.seed});

  final int seed;

  @override
  Widget build(BuildContext context) => _SkeletonCard(
    child: Row(
      children: [
        SkeletonBox(width: 72, height: 72, radius: context.shapes.r(12)),
        const SizedBox(width: 14),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              FractionallySizedBox(
                widthFactor: seed.isEven ? 0.85 : 0.7,
                child: const SkeletonBox(height: 15),
              ),
              const SizedBox(height: 10),
              const FractionallySizedBox(
                widthFactor: 0.5,
                child: SkeletonBox(height: 12),
              ),
              const SizedBox(height: 12),
              const SkeletonBox(width: 64, height: 14),
            ],
          ),
        ),
      ],
    ),
  );
}

class _SkeletonText extends StatelessWidget {
  const _SkeletonText({required this.seed});

  final int seed;

  @override
  Widget build(BuildContext context) => _SkeletonCard(
    padding: 16,
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const SkeletonBox(width: 40, height: 40, radius: 12),
        const SizedBox(width: 14),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              FractionallySizedBox(
                widthFactor: seed.isEven ? 0.8 : 0.6,
                child: const SkeletonBox(height: 15),
              ),
              const SizedBox(height: 10),
              const SkeletonBox(height: 12),
              const SizedBox(height: 8),
              const FractionallySizedBox(
                widthFactor: 0.4,
                child: SkeletonBox(height: 12),
              ),
            ],
          ),
        ),
      ],
    ),
  );
}

class _SkeletonProduct extends StatelessWidget {
  const _SkeletonProduct();

  @override
  Widget build(BuildContext context) => const _SkeletonCard(
    padding: 0,
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        AspectRatio(aspectRatio: 1, child: SkeletonBox(radius: 0)),
        Padding(
          padding: EdgeInsets.fromLTRB(10, 12, 10, 14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SkeletonBox(height: 14),
              SizedBox(height: 8),
              SkeletonBox(width: 70, height: 14),
            ],
          ),
        ),
      ],
    ),
  );
}

class _SkeletonMedia extends StatelessWidget {
  const _SkeletonMedia();

  @override
  Widget build(BuildContext context) => const _SkeletonCard(
    padding: 0,
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        AspectRatio(aspectRatio: 16 / 9, child: SkeletonBox(radius: 0)),
        Padding(
          padding: EdgeInsets.fromLTRB(14, 14, 14, 16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SkeletonBox(width: 150, height: 18),
              SizedBox(height: 10),
              SkeletonBox(height: 14),
              SizedBox(height: 8),
              SkeletonBox(width: 120, height: 12),
            ],
          ),
        ),
      ],
    ),
  );
}

/// A centered message with an icon and an optional action.
class MessageView extends StatelessWidget {
  const MessageView({
    super.key,
    required this.icon,
    required this.title,
    this.message,
    this.actionLabel,
    this.onAction,
    this.compact = false,
  });

  final IconData icon;
  final String title;
  final String? message;
  final String? actionLabel;
  final VoidCallback? onAction;
  final bool compact;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    // 110 Tighter on a small phone, so the button isn't under the tab bar.
    final tight = compact || MediaQuery.sizeOf(context).height < 700;
    // 130.22 The premium empty state: the icon on the brand's disc.
    final premium =
        SystemLookScope.lookOf(context, SystemScreen.states) != null;
    final space = tight ? 16.0 : 32.0;
    return Center(
      child: SingleChildScrollView(
        // 158 In the middle of what shows above a tab bar over the screen
        // or the phone's own bar, its button above them ("Start shopping"
        // lay under Android's navigation bar on the Orders tab).
        padding: EdgeInsets.fromLTRB(
          space,
          space,
          space,
          endRoom(context, space),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (premium)
              ChromeEmptyArt(icon: icon, size: tight ? 84 : 104)
            else
              Container(
                width: 64,
                height: 64,
                decoration: BoxDecoration(
                  color: p.accentSoft,
                  borderRadius: BorderRadius.circular(18),
                ),
                alignment: Alignment.center,
                child: AppIcon(icon, size: 30, color: p.text),
              ),
            SizedBox(height: premium ? 14 : 18),
            Text(
              title,
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: premium ? 22 : 20,
                fontWeight: premium ? FontWeight.w800 : FontWeight.w700,
                letterSpacing: premium ? -0.3 : null,
                color: p.text,
              ),
            ),
            if (message != null) ...[
              const SizedBox(height: 8),
              Text(
                message!,
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 15,
                  height: 1.6,
                  color: p.textSecondary,
                ),
              ),
            ],
            if (actionLabel != null && onAction != null) ...[
              SizedBox(height: tight ? 16 : 22),
              ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 320),
                child: PrimaryButton(label: actionLabel!, onPressed: onAction),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

/// The standard error view with a retry button.
class ErrorView extends StatelessWidget {
  const ErrorView({super.key, required this.error, this.onRetry});

  final Object error;
  final VoidCallback? onRetry;

  @override
  Widget build(BuildContext context) {
    final e = unwrapError(error);
    final offline = e is ApiException && e.isOffline;
    return MessageView(
      icon: offline ? AppIcons.offline : AppIcons.error,
      title: offline ? context.l10n.offlineTitle : context.l10n.errorTitle,
      message: friendlyError(error),
      actionLabel: onRetry == null ? null : context.l10n.tryAgain,
      onAction: onRetry,
    );
  }
}

/// A white rounded card with the design's border.
class AppCard extends StatelessWidget {
  const AppCard({
    super.key,
    required this.child,
    this.padding = EdgeInsets.zero,
    this.onTap,
    this.color,
    this.radius,
    this.semanticLabel,
  });

  final Widget child;
  final EdgeInsets padding;
  final VoidCallback? onTap;
  final Color? color;
  final double? radius;
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final r = radius ?? 16;
    final content = Padding(padding: padding, child: child);
    // 130.21 In a system screen's premium look: a soft inset card.
    final look = color == null ? SystemScreenArea.lookOf(context) : null;
    if (look != null) {
      final rr = r < 20 ? 20.0 : r;
      final premium = DecoratedBox(
        decoration: ChromeTones.card(p, look, radius: rr),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(rr),
          child: Material(
            type: MaterialType.transparency,
            child: onTap == null
                ? content
                : InkWell(onTap: onTap, child: content),
          ),
        ),
      );
      if (semanticLabel == null) return premium;
      return Semantics(
        button: onTap != null,
        label: semanticLabel,
        child: premium,
      );
    }
    final card = Material(
      color: color ?? p.surface,
      shape: context.cardShape(r, outlined: true),
      elevation: context.cardElevation,
      clipBehavior: Clip.antiAlias,
      child: onTap == null ? content : InkWell(onTap: onTap, child: content),
    );
    if (semanticLabel == null) return card;
    return Semantics(button: onTap != null, label: semanticLabel, child: card);
  }
}

/// A grouped list ("Learning", "Account & app") as in the Profile design.
class SettingsGroup extends StatelessWidget {
  const SettingsGroup({super.key, required this.title, required this.children});

  final String title;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    // 130.21 In a system screen's premium look: the rows in an inset card.
    final look = SystemScreenArea.lookOf(context);
    if (look != null) {
      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (title.isNotEmpty) ChromeGroupTitle(title),
          DecoratedBox(
            decoration: ChromeTones.card(p, look),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(22),
              child: Material(
                type: MaterialType.transparency,
                child: Column(
                  children: [
                    for (var i = 0; i < children.length; i++) ...[
                      if (i > 0)
                        Divider(
                          height: 1,
                          thickness: 1,
                          indent: 62,
                          color: p.divider,
                        ),
                      children[i],
                    ],
                  ],
                ),
              ),
            ),
          ),
        ],
      );
    }
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(4, 0, 4, 8),
          child: Semantics(
            header: true,
            child: Text(
              title,
              style: TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w600,
                color: p.textSecondary,
              ),
            ),
          ),
        ),
        AppCard(
          child: Column(
            children: [
              for (var i = 0; i < children.length; i++) ...[
                if (i > 0) Divider(height: 1, thickness: 1, color: p.divider),
                children[i],
              ],
            ],
          ),
        ),
      ],
    );
  }
}

/// One row of a [SettingsGroup].
class SettingsTile extends StatelessWidget {
  const SettingsTile({
    super.key,
    required this.title,
    this.icon,
    this.value,
    this.onTap,
    this.trailing,
    this.destructive = false,
    this.chevron = true,
    this.subtitle,
  });

  final String title;

  /// A second line under the title (for example "Last used 12 Oct 2026").
  final String? subtitle;
  final IconData? icon;
  final String? value;
  final VoidCallback? onTap;
  final Widget? trailing;
  final bool destructive;
  final bool chevron;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final color = destructive ? p.danger : p.text;
    // 130.21 In a system screen's premium look: the icon on a tinted tile.
    final premium = SystemScreenArea.lookOf(context) != null;
    return InkWell(
      onTap: onTap,
      child: ConstrainedBox(
        constraints: BoxConstraints(minHeight: premium ? 58 : 54),
        child: Padding(
          padding: EdgeInsets.symmetric(
            horizontal: premium ? 14 : 16,
            vertical: 8,
          ),
          // The value takes what it needs, up to 45% of the row; the title
          // gets the rest.
          child: LayoutBuilder(
            builder: (context, constraints) => Row(
              children: [
                if (icon != null && premium) ...[
                  ChromeIconTile(
                    icon: icon!,
                    color: destructive
                        ? p.danger
                        : ChromeTones.tint(p, ChromeTones.turnOf(icon)),
                  ),
                  const SizedBox(width: 14),
                ] else if (icon != null) ...[
                  AppIcon(icon!, color: color),
                  const SizedBox(width: 12),
                ],
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        title,
                        style: TextStyle(
                          fontSize: 15,
                          color: color,
                          fontWeight: destructive || premium
                              ? FontWeight.w600
                              : FontWeight.w400,
                        ),
                      ),
                      if (subtitle != null)
                        Text(
                          subtitle!,
                          style: TextStyle(
                            fontSize: 13,
                            color: p.textSecondary,
                          ),
                        ),
                    ],
                  ),
                ),
                if (value != null)
                  ConstrainedBox(
                    constraints: BoxConstraints(
                      maxWidth: constraints.maxWidth * 0.45,
                    ),
                    child: Padding(
                      padding: const EdgeInsetsDirectional.only(start: 8),
                      child: Text(
                        value!,
                        textAlign: TextAlign.end,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(fontSize: 14, color: p.textSecondary),
                      ),
                    ),
                  ),
                ?trailing,
                if (trailing == null &&
                    chevron &&
                    onTap != null &&
                    !destructive)
                  Padding(
                    padding: const EdgeInsetsDirectional.only(start: 4),
                    child: AppIcon(
                      AppIcons.forward,
                      size: 18,
                      color: p.textTertiary,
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

/// Shows a short message at the bottom of the screen.
void showMessage(BuildContext context, String message) {
  final messenger = ScaffoldMessenger.maybeOf(context);
  messenger
    ?..hideCurrentSnackBar()
    ..showSnackBar(SnackBar(content: Text(message)));
}

/// Asks the student to confirm an action. Returns true when confirmed.
Future<bool> confirmAction(
  BuildContext context, {
  required String title,
  required String message,
  required String confirmLabel,
  bool destructive = false,
}) async {
  final p = context.palette;
  final result = await showDialog<bool>(
    context: context,
    builder: (context) => AlertDialog(
      title: Text(title),
      content: Text(message),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(false),
          style: TextButton.styleFrom(foregroundColor: p.text),
          child: Text(context.l10n.cancel),
        ),
        TextButton(
          onPressed: () => Navigator.of(context).pop(true),
          style: TextButton.styleFrom(
            foregroundColor: destructive ? p.danger : p.link,
          ),
          child: Text(confirmLabel),
        ),
      ],
    ),
  );
  return result ?? false;
}

/// "1 h 20 min", "45 min".
String formatMinutes(int minutes) {
  final l10n = currentL10n;
  if (minutes < 60) return l10n.durationMinutes(minutes);
  final h = minutes ~/ 60;
  final m = minutes % 60;
  return m == 0 ? l10n.durationHours(h) : l10n.durationHoursMinutes(h, m);
}

/// "04:12", "1:02:03".
String formatClock(Duration d) {
  final total = d.inSeconds < 0 ? 0 : d.inSeconds;
  final h = total ~/ 3600;
  final m = (total % 3600) ~/ 60;
  final s = total % 60;
  String two(int v) => v.toString().padLeft(2, '0');
  return h > 0 ? '$h:${two(m)}:${two(s)}' : '${two(m)}:${two(s)}';
}

/// Course thumbnails tint by course id so lists don't look uniform.
int seedFor(CourseSummary course) => course.id;

/// 180.21 A phone number on one line, a little smaller if it must (at a
/// larger text size beside an Edit button its last digits went to a second
/// line): every account look's.
class OnePhoneLine extends StatelessWidget {
  const OnePhoneLine(this.phone, {super.key, this.style});

  final String phone;
  final TextStyle? style;

  @override
  Widget build(BuildContext context) => FittedBox(
    fit: BoxFit.scaleDown,
    alignment: AlignmentDirectional.centerStart,
    child: Text(phone, maxLines: 1, style: style),
  );
}
