import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../core/api/models/models.dart';
import '../../../core/format/bidi.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../hs_paths.dart';

/// 331 What the home services screens are made of: white pages, black words
/// that are large and few, one colour, large photos, and round corners.
const hsCard = 32.0;
const hsSheet = 38.0;

/// A little past its place, and back.
const hsSpring = Cubic(.22, 1.18, .36, 1);
const hsEase = Cubic(.2, .85, .2, 1);

/// The black and the grey of these screens: pure, as the company's own
/// colours stand on them.
extension HsColours on BuildContext {
  Color get hsInk => palette.isDark ? Colors.white : Colors.black;
  Color get hsGrey {
    final p = palette;
    return p.isDark || p.surface == p.background ? p.surfaceMuted : p.surface;
  }
}

Duration hsTime(BuildContext context, int ms) =>
    MediaQuery.disableAnimationsOf(context)
    ? Duration.zero
    : Duration(milliseconds: ms);

/// "260 m", "1.4 km".
String hsDistance(AppLocalizations l10n, double km) {
  final m = km * 1000;
  return isolate(
    m < 995
        ? l10n.hsMeters('${(m / 10).round().clamp(1, 99) * 10}')
        : l10n.distanceKm(km < 10 ? km.toStringAsFixed(1) : '${km.round()}'),
  );
}

/// "8 minutes", "1 h 20 min".
String hsTakes(AppLocalizations l10n, int minutes) => minutes < 60
    ? '$minutes ${l10n.hsMinutes(minutes)}'
    : formatMinutes(minutes);

TextStyle hsBig(BuildContext context, double size, [Color? color]) => TextStyle(
  fontSize: size,
  height: 1.25,
  fontWeight: FontWeight.w800,
  color: color ?? context.hsInk,
);

/// A professional's face, else the first letter of their name.
class HsFace extends StatelessWidget {
  const HsFace({
    super.key,
    required this.name,
    required this.photo,
    this.size = 56,
    this.radius = 20,
  });

  HsFace.of(HsPro pro, {super.key, this.size = 56, this.radius = 20})
    : name = pro.name,
      photo = pro.photo;

  final String name;
  final String? photo;
  final double size;
  final double radius;

  @override
  Widget build(BuildContext context) {
    final letter = ColoredBox(
      color: context.hsGrey,
      child: Center(
        child: Text(
          nameInitial(name),
          textScaler: TextScaler.noScaling,
          style: TextStyle(
            fontSize: size * 0.4,
            fontWeight: FontWeight.w700,
            color: context.hsInk,
          ),
        ),
      ),
    );
    return ExcludeSemantics(
      child: Container(
        width: size,
        height: size,
        // A white photo still has its edge on a white page.
        foregroundDecoration: BoxDecoration(
          borderRadius: BorderRadius.circular(radius),
          border: Border.all(color: const Color(0x12000000)),
        ),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(radius),
          child: photo == null
              ? letter
              : AppNetworkImage(
                  url: photo,
                  width: size,
                  height: size,
                  placeholder: letter,
                ),
        ),
      ),
    );
  }
}

/// "★ 4.7 (14)", or that they are new.
class HsStars extends StatelessWidget {
  const HsStars(this.rating, {super.key, this.color, this.size = 14.5});

  final HsRating? rating;
  final Color? color;
  final double size;

  @override
  Widget build(BuildContext context) {
    final ink = color ?? context.hsInk;
    final quiet = ink.withValues(alpha: 0.6);
    final rated = rating;
    if (rated == null) {
      return Text(
        context.l10n.hsNew,
        style: TextStyle(fontSize: size, color: quiet),
      );
    }
    return Text.rich(
      TextSpan(
        children: [
          WidgetSpan(
            alignment: PlaceholderAlignment.middle,
            child: Padding(
              padding: const EdgeInsetsDirectional.only(end: 3),
              child: AppIcon(
                HsIcons.star,
                size: size + 3,
                filled: true,
                color: ink,
              ),
            ),
          ),
          TextSpan(text: rated.average.toStringAsFixed(1)),
          TextSpan(
            text: ' (${rated.count})',
            style: TextStyle(fontWeight: FontWeight.w400, color: quiet),
          ),
        ],
      ),
      semanticsLabel: '${rated.average} (${rated.count})',
      maxLines: 1,
      overflow: TextOverflow.ellipsis,
      style: TextStyle(fontSize: size, fontWeight: FontWeight.w700, color: ink),
    );
  }
}

/// A surface that gives a little when pressed.
class HsPress extends StatefulWidget {
  const HsPress({
    super.key,
    required this.onTap,
    required this.child,
    this.label,
  });

  final VoidCallback? onTap;
  final Widget child;
  final String? label;

  @override
  State<HsPress> createState() => _HsPressState();
}

class _HsPressState extends State<HsPress> {
  bool _down = false;

  @override
  Widget build(BuildContext context) => Semantics(
    button: true,
    enabled: widget.onTap != null,
    label: widget.label,
    excludeSemantics: widget.label != null,
    onTap: widget.label != null ? widget.onTap : null,
    child: FocusableActionDetector(
      enabled: widget.onTap != null,
      mouseCursor: SystemMouseCursors.click,
      actions: {
        ActivateIntent: CallbackAction<ActivateIntent>(
          onInvoke: (_) => widget.onTap?.call(),
        ),
      },
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: widget.onTap,
        onTapDown: widget.onTap == null
            ? null
            : (_) => setState(() => _down = true),
        onTapUp: (_) => setState(() => _down = false),
        onTapCancel: () => setState(() => _down = false),
        child: AnimatedScale(
          scale: _down ? 0.96 : 1,
          duration: hsTime(context, 260),
          curve: hsSpring,
          child: widget.child,
        ),
      ),
    ),
  );
}

/// The one button that matters on a screen.
class HsButton extends StatelessWidget {
  const HsButton({
    super.key,
    required this.label,
    required this.onTap,
    this.busy = false,
    this.icon,
    this.color,
    this.ink,
  });

  final String label;
  final VoidCallback? onTap;
  final bool busy;
  final IconData? icon;
  final Color? color;
  final Color? ink;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final on = ink ?? p.onPrimary;
    return HsPress(
      onTap: busy ? null : onTap,
      label: label,
      child: Container(
        constraints: const BoxConstraints(minHeight: 58),
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: onTap == null && !busy ? context.hsGrey : color ?? p.primary,
          borderRadius: BorderRadius.circular(29),
        ),
        child: busy
            ? SizedBox.square(
                dimension: 24,
                child: CircularProgressIndicator(strokeWidth: 2.5, color: on),
              )
            : Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  if (icon case final icon?) ...[
                    AppIcon(icon, size: 24, color: on, filled: true),
                    const SizedBox(width: 8),
                  ],
                  Flexible(
                    child: Text(
                      label,
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 18,
                        height: 1.3,
                        fontWeight: FontWeight.w700,
                        color: onTap == null && !busy ? p.textSecondary : on,
                      ),
                    ),
                  ),
                ],
              ),
      ),
    );
  }
}

/// A round button with an icon: back, close, my requests.
class HsRound extends StatelessWidget {
  const HsRound({
    super.key,
    required this.icon,
    required this.label,
    required this.onTap,
    this.color,
    this.ink,
    this.size = 46,
  });

  final IconData icon;
  final String label;
  final VoidCallback? onTap;
  final Color? color;
  final Color? ink;
  final double size;

  @override
  Widget build(BuildContext context) {
    return Tooltip(
      message: label,
      excludeFromSemantics: true,
      child: HsPress(
        onTap: onTap,
        label: label,
        child: Container(
          width: size,
          height: size,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: color ?? context.hsGrey,
            shape: BoxShape.circle,
          ),
          child: AppIcon(icon, size: 24, color: ink ?? context.hsInk),
        ),
      ),
    );
  }
}

/// A card that floats over the page from below.
Future<T?> showHsSheet<T>(BuildContext context, WidgetBuilder build) =>
    showModalBottomSheet<T>(
      context: context,
      isScrollControlled: true,
      showDragHandle: false,
      useSafeArea: true,
      useRootNavigator: true,
      backgroundColor: Colors.transparent,
      elevation: 0,
      barrierColor: const Color(0x66000000),
      builder: (context) => Padding(
        padding: EdgeInsets.fromLTRB(
          10,
          0,
          10,
          MediaQuery.viewInsetsOf(context).bottom +
              10 +
              (MediaQuery.viewInsetsOf(context).bottom > 0
                  ? 0
                  : MediaQuery.paddingOf(context).bottom),
        ),
        child: Center(
          heightFactor: 1,
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 520),
            child: Material(
              color: context.palette.brightness == Brightness.dark
                  ? context.palette.surface
                  : context.palette.background,
              clipBehavior: Clip.antiAlias,
              borderRadius: BorderRadius.circular(hsSheet),
              child: build(context),
            ),
          ),
        ),
      ),
    );

/// A sheet's first line: what it asks, and its close.
class HsSheetHead extends StatelessWidget {
  const HsSheetHead(this.title, {super.key});

  final String title;

  @override
  Widget build(BuildContext context) => Row(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Expanded(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
          child: Text(title, style: hsBig(context, 27)),
        ),
      ),
      HsRound(
        icon: HsIcons.close,
        label: context.l10n.close,
        onTap: () => Navigator.of(context).pop(),
      ),
    ],
  );
}

/// Words typed, on the same grey as the buttons.
class HsField extends StatelessWidget {
  const HsField({
    super.key,
    required this.controller,
    required this.hint,
    this.lines = 1,
    this.maxLength,
    this.autofocus = false,
    this.onChanged,
    this.onSubmitted,
    this.icon,
    this.keyboard,
    this.formatters,
    this.label,
  });

  final TextEditingController controller;
  final String hint;
  final String? label;
  final int lines;
  final int? maxLength;
  final bool autofocus;
  final ValueChanged<String>? onChanged;
  final ValueChanged<String>? onSubmitted;
  final IconData? icon;
  final TextInputType? keyboard;
  final List<TextInputFormatter>? formatters;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final shape = OutlineInputBorder(
      borderRadius: BorderRadius.circular(lines > 1 ? 26 : 29),
      borderSide: BorderSide.none,
    );
    return TextField(
      controller: controller,
      autofocus: autofocus,
      minLines: lines,
      maxLines: lines > 1 ? lines + 3 : 1,
      maxLength: maxLength,
      keyboardType: keyboard,
      inputFormatters: formatters,
      onChanged: onChanged,
      onSubmitted: onSubmitted,
      textCapitalization: TextCapitalization.sentences,
      style: TextStyle(fontSize: 17, color: context.hsInk),
      decoration: InputDecoration(
        hintText: hint,
        labelText: label,
        counterText: '',
        hintStyle: TextStyle(fontSize: 17, color: p.textSecondary),
        prefixIcon: icon == null
            ? null
            : Padding(
                padding: const EdgeInsetsDirectional.only(start: 16, end: 8),
                child: AppIcon(icon!, size: 24, color: p.textSecondary),
              ),
        prefixIconConstraints: const BoxConstraints(),
        filled: true,
        fillColor: context.hsGrey,
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 20,
          vertical: 17,
        ),
        border: shape,
        enabledBorder: shape,
        focusedBorder: shape.copyWith(
          borderSide: BorderSide(color: p.primary, width: 2),
        ),
      ),
    );
  }
}

/// One professional in a list: their face, who they are, how they are rated,
/// how far they are.
class HsProRow extends StatelessWidget {
  const HsProRow({
    super.key,
    required this.pro,
    required this.job,
    required this.onTap,
  });

  final HsPro pro;
  final String job;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final quiet = TextStyle(fontSize: 14.5, color: p.textSecondary);
    final km = pro.distanceKm;
    return HsPress(
      onTap: onTap,
      child: Row(
        children: [
          HsFace.of(pro),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  pro.name,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w700,
                    color: context.hsInk,
                  ),
                ),
                const SizedBox(height: 2),
                Row(
                  children: [
                    Flexible(
                      child: Text(
                        job,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: quiet,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Flexible(child: HsStars(pro.rating)),
                  ],
                ),
              ],
            ),
          ),
          if (km != null) ...[
            const SizedBox(width: 10),
            Column(
              mainAxisAlignment: MainAxisAlignment.center,
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text(hsDistance(l10n, km), style: hsBig(context, 19)),
                if (pro.minutes case final minutes?)
                  Text(hsTakes(l10n, minutes), style: quiet),
              ],
            ),
          ],
        ],
      ),
    );
  }
}

/// Their works, or the photos sent: one large, two beside it.
class HsPhotos extends StatelessWidget {
  const HsPhotos(this.urls, {super.key, this.height = 172});

  final List<String> urls;
  final double height;

  Widget _photo(BuildContext context, String url) => HsPress(
    label: context.l10n.hsWorks,
    onTap: () => showDialog<void>(
      context: context,
      barrierColor: const Color(0xE6000000),
      builder: (context) => GestureDetector(
        onTap: () => Navigator.of(context).pop(),
        child: InteractiveViewer(
          child: Center(
            child: AppNetworkImage(url: url, fit: BoxFit.contain),
          ),
        ),
      ),
    ),
    child: AppNetworkImage(
      url: url,
      width: double.infinity,
      height: double.infinity,
    ),
  );

  @override
  Widget build(BuildContext context) {
    final shown = urls.take(3).toList();
    if (shown.isEmpty) return const SizedBox.shrink();
    return ClipRRect(
      borderRadius: BorderRadius.circular(22),
      child: SizedBox(
        height: height,
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Expanded(flex: 17, child: _photo(context, shown.first)),
            if (shown.length > 1) ...[
              const SizedBox(width: 4),
              Expanded(
                flex: 10,
                child: Column(
                  children: [
                    Expanded(child: _photo(context, shown[1])),
                    if (shown.length > 2) ...[
                      const SizedBox(height: 4),
                      Expanded(child: _photo(context, shown[2])),
                    ],
                  ],
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

/// A number that rolls to its next value, digit by digit.
class HsRolling extends StatelessWidget {
  const HsRolling(this.value, {super.key, required this.style});

  final int value;
  final TextStyle style;

  @override
  Widget build(BuildContext context) {
    final digits = '$value'.split('');
    final height = style.fontSize! * 1.06;
    final time = hsTime(context, 700);
    return Semantics(
      label: '$value',
      excludeSemantics: true,
      child: Directionality(
        textDirection: TextDirection.ltr,
        child: MediaQuery.withNoTextScaling(
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              for (final (i, digit) in digits.indexed)
                ClipRect(
                  key: ValueKey(digits.length - i),
                  child: SizedBox(
                    height: height,
                    child: TweenAnimationBuilder<double>(
                      tween: Tween(end: double.parse(digit)),
                      duration: time,
                      curve: hsEase,
                      builder: (context, at, _) {
                        final low = at.floor(), part = at - low;
                        Widget one(int n, double dy) => Transform.translate(
                          offset: Offset(0, dy * height),
                          child: Text(
                            '${n % 10}',
                            style: style.copyWith(height: 1.06),
                          ),
                        );
                        return Stack(
                          children: [
                            one(low, -part),
                            if (part > 0) one(low + 1, 1 - part),
                          ],
                        );
                      },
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
