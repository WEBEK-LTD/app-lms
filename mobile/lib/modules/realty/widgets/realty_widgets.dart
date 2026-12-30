import 'dart:ui';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart' show NumberFormat;
import 'package:material_symbols_icons/symbols.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/format/dates.dart';
import '../../../core/format/money.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/routing/paths.dart';
import '../../../core/services/external_links.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../data/realty_api.dart';
import '../realty_paths.dart';

/// 310 The real estate company's look: daylight pictures as large as the
/// phone, frosted panels with wide round corners over them, one quiet
/// colour (the app's own) for what is chosen and what to press.

abstract final class RealtyIcons {
  static const visit = Symbols.event_available_rounded;
  static const area = Symbols.square_foot_rounded;
  static const bed = Symbols.bed_rounded;
  static const bath = Symbols.bathtub_rounded;
  static const stairs = Symbols.floor_rounded;
  static const tour = Symbols.view_in_ar_rounded;
  static const plan = Symbols.architecture_rounded;
  static const building = Symbols.apartment_rounded;
  static const map = Symbols.location_on_rounded;
  static const call = Symbols.call_rounded;
  static const whatsapp = Symbols.chat_rounded;
  static const ask = Symbols.forum_rounded;
  static const compare = Symbols.compare_arrows_rounded;
  static const contract = Symbols.contract_rounded;
  static const key = Symbols.key_rounded;
  static const money = Symbols.payments_rounded;
}

/// The corners of a panel, a card and a chip.
const realtyPanel = 34.0;
const realtyCard = 28.0;
const realtyChip = 22.0;

/// A home's state: green, amber or red, the same by day and by night.
Color realtyStatusColor(RealtyStatus status) => switch (status) {
  RealtyStatus.available => const Color(0xFF4C7C62),
  RealtyStatus.reserved => const Color(0xFFC98A4A),
  RealtyStatus.sold => const Color(0xFFA8473F),
};

String realtyStatusLabel(AppLocalizations l10n, RealtyStatus status) =>
    switch (status) {
      RealtyStatus.available => l10n.realtyAvailable,
      RealtyStatus.reserved => l10n.realtyReserved,
      RealtyStatus.sold => l10n.realtySold,
    };

String realtyNumber(double value) =>
    value == value.roundToDouble() ? '${value.round()}' : '$value';

String realtyAreaText(
  AppLocalizations l10n,
  RealtyConfig config,
  double area,
) => config.feet
    ? l10n.realtyAreaFeet(realtyNumber(area))
    : l10n.realtyArea(realtyNumber(area));

String realtyFloorText(AppLocalizations l10n, int floor) =>
    floor == 0 ? l10n.realtyGround : l10n.realtyFloor('$floor');

String realtyUnitName(AppLocalizations l10n, RealtyUnit unit) =>
    unit.title ?? l10n.realtyUnit(unit.code);

/// The names of money as homes are priced in Arabic: "5,400,000 جنيه".
const _arabicMoney = {
  'EGP': 'جنيه',
  'SAR': 'ريال',
  'QAR': 'ريال',
  'OMR': 'ريال',
  'AED': 'درهم',
  'MAD': 'درهم',
  'KWD': 'دينار',
  'BHD': 'دينار',
  'JOD': 'دينار',
  'IQD': 'دينار',
  'LYD': 'دينار',
  'USD': 'دولار',
  'EUR': 'يورو',
  'TRY': 'ليرة',
};

/// A home's price or payment: "E£5,400,000", and in Arabic by the money's
/// name, as people say it.
String realtyMoney(AppLocalizations l10n, int cents, String currency) {
  final name = _arabicMoney[currency.toUpperCase()];
  if (!l10n.localeName.startsWith('ar') || name == null) {
    return formatMoney(cents, currency);
  }
  final digits = cents % 100 == 0 ? 0 : currencyDigits(currency);
  final number = NumberFormat.decimalPatternDigits(
    locale: 'en_US',
    decimalDigits: digits,
  ).format(cents / 100);
  // The number stays before its name inside a sentence of either direction.
  return '\u2067$number $name\u2069';
}

/// "EGP 5,400,000", or "Ask for the price"; nothing for a home that is taken.
String? realtyPrice(
  AppLocalizations l10n,
  RealtyConfig config,
  RealtyStatus status,
  int? cents,
) => cents != null
    ? realtyMoney(l10n, cents, config.currency)
    : status == RealtyStatus.available
    ? l10n.realtyAskPrice
    : null;

/// "Handover June 2028", or "Ready now".
String realtyHandoverText(AppLocalizations l10n, String? handover) {
  final day = handover == null ? null : parseIsoDate('$handover-01');
  return day == null
      ? l10n.realtyReadyNow
      : l10n.realtyHandover('${monthName(day)} ${day.year}');
}

/// "120 m² · 3 bedrooms · Floor 7".
String realtyFacts(
  AppLocalizations l10n,
  RealtyConfig config, {
  double? area,
  int? bedrooms,
  int? floor,
}) => [
  if (area != null) realtyAreaText(l10n, config, area),
  if (bedrooms != null && bedrooms > 0) l10n.realtyBedrooms(bedrooms),
  if (floor != null) realtyFloorText(l10n, floor),
].join(' · ');

/// A frosted panel over a picture.
class Frosted extends StatelessWidget {
  const Frosted({
    super.key,
    required this.child,
    this.radius = realtyPanel,
    this.padding = const EdgeInsets.all(22),
    this.strength = 0.8,
  });

  final Widget child;
  final double radius;
  final EdgeInsetsGeometry padding;
  final double strength;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return ClipRRect(
      borderRadius: BorderRadius.circular(radius),
      child: BackdropFilter(
        filter: ImageFilter.blur(sigmaX: 24, sigmaY: 24),
        child: ColoredBox(
          color: p.surface.withValues(alpha: strength),
          child: Padding(padding: padding, child: child),
        ),
      ),
    );
  }
}

/// A round button on glass, over a picture.
class GlassButton extends StatelessWidget {
  const GlassButton({
    super.key,
    required this.icon,
    required this.label,
    required this.onPressed,
    this.filled = false,
    this.active = false,
  });

  final IconData icon;

  /// What a screen reader says.
  final String label;
  final VoidCallback onPressed;
  final bool filled;
  final bool active;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Semantics(
      button: true,
      label: label,
      toggled: filled || active ? true : null,
      excludeSemantics: true,
      child: Tooltip(
        message: label,
        child: ClipOval(
          child: BackdropFilter(
            filter: ImageFilter.blur(sigmaX: 18, sigmaY: 18),
            child: Material(
              color: active ? p.primary : p.surface.withValues(alpha: 0.78),
              child: InkWell(
                onTap: onPressed,
                child: SizedBox.square(
                  dimension: 48,
                  child: Center(
                    child: AppIcon(
                      icon,
                      size: 22,
                      filled: filled,
                      color: active ? p.onPrimary : p.text,
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// The way back over a picture: only when there is somewhere to go back to.
class GlassBack extends StatelessWidget {
  const GlassBack({super.key});

  @override
  Widget build(BuildContext context) => context.canPop()
      ? GlassButton(
          icon: AppIcons.back,
          label: MaterialLocalizations.of(context).backButtonTooltip,
          onPressed: () => context.pop(),
        )
      : const SizedBox.shrink();
}

/// Rises into place once, a little after the one before it; still when the
/// phone asks for less motion.
class RiseIn extends StatelessWidget {
  const RiseIn({super.key, required this.child, this.order = 0});

  final Widget child;
  final int order;

  @override
  Widget build(BuildContext context) {
    if (MediaQuery.disableAnimationsOf(context)) return child;
    final wait = (order * 0.12).clamp(0.0, 0.6);
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: Duration(milliseconds: 620 + (wait * 700).round()),
      curve: Interval(wait, 1, curve: Curves.easeOutCubic),
      builder: (context, t, child) => Opacity(
        opacity: t,
        child: Transform.translate(
          offset: Offset(0, 26 * (1 - t)),
          child: child,
        ),
      ),
      child: child,
    );
  }
}

/// A photo that drifts closer while it is looked at, as a slow camera would.
class DriftingPhoto extends StatefulWidget {
  const DriftingPhoto({super.key, required this.url, this.seed = 0});

  final String? url;
  final int seed;

  @override
  State<DriftingPhoto> createState() => _DriftingPhotoState();
}

class _DriftingPhotoState extends State<DriftingPhoto>
    with SingleTickerProviderStateMixin {
  late final _camera = AnimationController(
    vsync: this,
    duration: const Duration(seconds: 14),
  );

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!MediaQuery.disableAnimationsOf(context) && !_camera.isAnimating) {
      _camera.forward();
    }
  }

  @override
  void dispose() {
    _camera.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => ClipRect(
    child: AnimatedBuilder(
      animation: _camera,
      builder: (context, child) => Transform.scale(
        scale: 1 + 0.09 * Curves.easeOut.transform(_camera.value),
        child: child,
      ),
      child: AppNetworkImage(
        url: widget.url,
        seed: widget.seed,
        placeholderIcon: RealtyIcons.building,
      ),
    ),
  );
}

/// Opens the sign-in, back at [from] once signed in.
void realtySignIn(BuildContext context, String from) => context.push(
  Uri(path: Paths.signIn, queryParameters: {'from': from}).toString(),
);

/// The heart on a home, at once, with the sign-in for people signed out.
class HeartButton extends ConsumerWidget {
  const HeartButton({super.key, required this.unit});

  final RealtyUnit unit;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final on = ref.watch(realtyHeartsProvider)[unit.id] ?? unit.saved;
    return GlassButton(
      icon: AppIcons.favorite,
      label: on ? context.l10n.realtyUnsave : context.l10n.realtySave,
      filled: on,
      onPressed: () async {
        if (!ref.read(authControllerProvider).isSignedIn) {
          realtySignIn(context, RealtyPaths.unit(unit.id));
          return;
        }
        try {
          await ref
              .read(realtyHeartsProvider.notifier)
              .toggle(unit.id, current: on);
        } on ApiException catch (e) {
          if (context.mounted) showMessage(context, e.message);
        }
      },
    );
  }
}

/// A home in a list: its photo, its name, where, how large and how much.
class UnitCard extends ConsumerWidget {
  const UnitCard({
    super.key,
    required this.unit,
    this.width,
    this.selected,
    this.onTap,
  });

  final RealtyUnit unit;
  final double? width;

  /// Chosen to compare; null: a tap opens the home.
  final bool? selected;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final config = ref.watch(realtyConfigProvider);
    final price = realtyPrice(l10n, config, unit.status, unit.price);
    final place = [
      if (unit.title != null || unit.projectName == null) unit.city,
      unit.projectName,
    ].nonNulls.join(' · ');
    final facts = realtyFacts(
      l10n,
      config,
      area: unit.area,
      bedrooms: unit.bedrooms,
      floor: unit.floor,
    );
    return SizedBox(
      width: width,
      child: Material(
        color: p.surface,
        borderRadius: BorderRadius.circular(realtyCard),
        clipBehavior: Clip.antiAlias,
        child: Stack(
          children: [
            InkWell(
              onTap: onTap ?? () => context.push(RealtyPaths.unit(unit.id)),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                mainAxisSize: MainAxisSize.min,
                children: [
                  AspectRatio(
                    aspectRatio: 1.45,
                    child: Stack(
                      fit: StackFit.expand,
                      children: [
                        AppNetworkImage(
                          url: unit.cover,
                          seed: unit.id,
                          placeholderIcon: RealtyIcons.building,
                        ),
                        if (unit.forRent)
                          PositionedDirectional(
                            start: 14,
                            bottom: 14,
                            child: Frosted(
                              radius: 16,
                              padding: const EdgeInsets.symmetric(
                                horizontal: 12,
                                vertical: 5,
                              ),
                              child: Text(
                                l10n.realtyForRent,
                                style: TextStyle(
                                  fontSize: 13,
                                  fontWeight: FontWeight.w700,
                                  color: p.text,
                                ),
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
                  Padding(
                    padding: const EdgeInsets.fromLTRB(18, 14, 18, 18),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          realtyUnitName(l10n, unit),
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            fontSize: 18,
                            height: 1.25,
                            fontWeight: FontWeight.w700,
                            color: p.text,
                          ),
                        ),
                        if (place.isNotEmpty)
                          Text(
                            place,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: TextStyle(
                              fontSize: 14,
                              color: p.textSecondary,
                            ),
                          ),
                        if (facts.isNotEmpty) ...[
                          const SizedBox(height: 4),
                          Text(
                            facts,
                            style: TextStyle(
                              fontSize: 14,
                              color: p.textSecondary,
                            ),
                          ),
                        ],
                        const SizedBox(height: 8),
                        Text(
                          price ?? realtyStatusLabel(l10n, unit.status),
                          style: TextStyle(
                            fontSize: 17,
                            fontWeight: FontWeight.w700,
                            color: p.text,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            PositionedDirectional(
              top: 12,
              end: 12,
              child: selected == null
                  ? HeartButton(unit: unit)
                  : GlassButton(
                      icon: selected! ? AppIcons.check : RealtyIcons.compare,
                      label: l10n.realtyCompare,
                      active: selected!,
                      onPressed: onTap ?? () {},
                    ),
            ),
          ],
        ),
      ),
    );
  }
}

/// A heading over a part of a screen.
class RealtyHeading extends StatelessWidget {
  const RealtyHeading(this.text, {super.key, this.top = 30});

  final String text;
  final double top;

  @override
  Widget build(BuildContext context) => Padding(
    padding: EdgeInsets.only(top: top, bottom: 14),
    child: Semantics(
      header: true,
      child: Text(
        text,
        style: TextStyle(
          fontSize: 24,
          height: 1.2,
          fontWeight: FontWeight.w700,
          color: context.palette.text,
        ),
      ),
    ),
  );
}

/// One choice of several, as a round chip.
class CalmChip extends StatelessWidget {
  const CalmChip({
    super.key,
    required this.label,
    required this.selected,
    required this.onTap,
    this.onCard = false,
  });

  final String label;
  final bool selected;
  final VoidCallback? onTap;

  /// Inside a white card, so not white itself.
  final bool onCard;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Semantics(
      button: true,
      selected: selected,
      child: Material(
        color: selected
            ? p.primary
            : onCard
            ? p.background
            : p.surface,
        borderRadius: BorderRadius.circular(realtyChip),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: Container(
            constraints: const BoxConstraints(minHeight: 44, minWidth: 52),
            padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 8),
            child: Center(
              widthFactor: 1,
              heightFactor: 1,
              child: Text(
                label,
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 15.5,
                  fontWeight: FontWeight.w700,
                  color: selected
                      ? p.onPrimary
                      : onTap == null
                      ? p.textTertiary
                      : p.text,
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// The phone's clock and battery kept readable once a photo has scrolled
/// away and words pass under them.
class ClockVeil extends StatefulWidget {
  const ClockVeil({super.key, required this.child, this.after = 200});

  final Widget child;

  /// How far down it appears.
  final double after;

  @override
  State<ClockVeil> createState() => _ClockVeilState();
}

class _ClockVeilState extends State<ClockVeil> {
  bool _on = false;

  @override
  Widget build(BuildContext context) =>
      NotificationListener<ScrollUpdateNotification>(
        onNotification: (n) {
          final on =
              n.metrics.axis == Axis.vertical &&
              n.metrics.pixels > widget.after;
          if (n.metrics.axis == Axis.vertical && on != _on) {
            setState(() => _on = on);
          }
          return false;
        },
        child: Stack(
          children: [
            Positioned.fill(child: widget.child),
            Positioned(
              top: 0,
              left: 0,
              right: 0,
              height: MediaQuery.paddingOf(context).top,
              child: IgnorePointer(
                child: AnimatedOpacity(
                  duration: const Duration(milliseconds: 220),
                  opacity: _on ? 1 : 0,
                  child: ColoredBox(color: context.palette.background),
                ),
              ),
            ),
          ],
        ),
      );
}

/// A row of chips that scrolls past the screen's sides.
class ChipRow extends StatelessWidget {
  const ChipRow({super.key, required this.children, this.padding = 20});

  final List<Widget> children;
  final double padding;

  @override
  Widget build(BuildContext context) => SingleChildScrollView(
    scrollDirection: Axis.horizontal,
    padding: EdgeInsets.symmetric(horizontal: padding),
    child: Row(
      children: [
        for (final (i, child) in children.indexed) ...[
          if (i > 0) const SizedBox(width: 8),
          child,
        ],
      ],
    ),
  );
}

/// Asking the office about a home, a project or itself.
Future<void> askOffice(
  BuildContext context,
  WidgetRef ref, {
  int? unit,
  int? project,
  required String from,
}) async {
  if (!ref.read(authControllerProvider).isSignedIn) {
    realtySignIn(context, from);
    return;
  }
  final sent = await showModalBottomSheet<bool>(
    context: context,
    useRootNavigator: true,
    isScrollControlled: true,
    useSafeArea: true,
    backgroundColor: context.palette.background,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(realtyPanel)),
    ),
    builder: (_) => _AskSheet(unit: unit, project: project),
  );
  if (sent == true && context.mounted) {
    showMessage(context, context.l10n.realtyAsked);
  }
}

class _AskSheet extends ConsumerStatefulWidget {
  const _AskSheet({this.unit, this.project});

  final int? unit;
  final int? project;

  @override
  ConsumerState<_AskSheet> createState() => _AskSheetState();
}

class _AskSheetState extends ConsumerState<_AskSheet> {
  final _text = TextEditingController();
  bool _busy = false;
  String? _error;

  @override
  void dispose() {
    _text.dispose();
    super.dispose();
  }

  Future<void> _send() async {
    if (_text.text.trim().isEmpty || _busy) return;
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      await ref
          .read(realtyApiProvider)
          .ask(_text.text.trim(), unit: widget.unit, project: widget.project);
      if (mounted) Navigator.pop(context, true);
    } on ApiException catch (e) {
      if (mounted) {
        setState(() {
          _busy = false;
          _error = e.message;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    return Padding(
      padding: EdgeInsets.fromLTRB(
        22,
        26,
        22,
        22 + MediaQuery.viewInsetsOf(context).bottom,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            l10n.realtyAsk,
            style: TextStyle(
              fontSize: 24,
              fontWeight: FontWeight.w700,
              color: p.text,
            ),
          ),
          const SizedBox(height: 14),
          TextField(
            controller: _text,
            autofocus: true,
            minLines: 3,
            maxLines: 6,
            maxLength: 2000,
            decoration: InputDecoration(
              hintText: l10n.realtyAskHint,
              counterText: '',
            ),
          ),
          if (_error != null) ...[
            const SizedBox(height: 8),
            Text(_error!, style: TextStyle(fontSize: 14, color: p.danger)),
          ],
          const SizedBox(height: 16),
          PrimaryButton(
            label: l10n.realtySend,
            loading: _busy,
            onPressed: _send,
          ),
        ],
      ),
    );
  }
}

/// The office by phone and WhatsApp, where it gave its numbers, and by a
/// question.
class OfficeCard extends ConsumerWidget {
  const OfficeCard({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final config = ref.watch(realtyConfigProvider);
    final open = ref.watch(openExternalProvider);
    final place = [config.address, config.city].nonNulls.join(' · ');
    return Container(
      decoration: BoxDecoration(
        color: p.surface,
        borderRadius: BorderRadius.circular(realtyCard),
      ),
      padding: const EdgeInsets.all(22),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            config.name ?? l10n.realtyOffice,
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.w700,
              color: p.text,
            ),
          ),
          if (place.isNotEmpty)
            Text(place, style: TextStyle(fontSize: 15, color: p.textSecondary)),
          const SizedBox(height: 16),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              if (config.whatsapp case final number?)
                CalmButton(
                  icon: RealtyIcons.whatsapp,
                  label: 'WhatsApp',
                  onPressed: () => open(
                    'https://wa.me/${number.replaceAll(RegExp(r'\D'), '')}',
                  ),
                ),
              if (config.phone case final number?)
                CalmButton(
                  icon: RealtyIcons.call,
                  label: l10n.realtyCall,
                  onPressed: () => open('tel:$number'),
                ),
              CalmButton(
                icon: RealtyIcons.ask,
                label: l10n.realtyAsk,
                onPressed: () =>
                    askOffice(context, ref, from: RealtyPaths.home),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

/// A quiet button: the app's colour, softly.
class CalmButton extends StatelessWidget {
  const CalmButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.icon,
  });

  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Material(
      color: p.accentSoft,
      borderRadius: BorderRadius.circular(24),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onPressed,
        child: Container(
          constraints: const BoxConstraints(minHeight: 48),
          padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 8),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              if (icon != null) ...[
                AppIcon(icon!, size: 20, color: p.primary),
                const SizedBox(width: 8),
              ],
              Flexible(
                child: Text(
                  label,
                  style: TextStyle(
                    fontSize: 15.5,
                    fontWeight: FontWeight.w700,
                    color: p.primary,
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
