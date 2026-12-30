import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/models/models.dart';
import '../../../core/format/dates.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../store/data/store_providers.dart';
import '../../store/widgets/gift_checkout.dart';
import 'page_actions.dart';
import 'studio_motion.dart';

/// 313 The `gift_sentence` element (Studio's canvas:
/// components/studio/flower-elements.tsx). As a `sentence`: "Flowers for
/// Nadia, to say I love you, in Cairo, arriving today", each answer a
/// ribbon that opens its question in a sheet; only what the shop has is
/// asked (its card messages, the cities it lists, its delivery days). As a
/// `card`: the shop's own words for the occasion, writing themselves on a
/// card. As a `bar`: the answers in one line over the tabs, opening the
/// shop. The answers are the checkout's ([giftIntentProvider],
/// [cartDeliveryProvider]). An app before it skips the element.
class StudioGiftSentenceView extends ConsumerWidget {
  const StudioGiftSentenceView({
    super.key,
    required this.node,
    required this.style,
    this.color,
    this.accent,
    this.surface,
  });

  final StudioNode node;

  /// The element's font.
  final TextStyle style;
  final Color? color;

  /// The ribbons' (its `border_color`); else the app's main colour.
  final Color? accent;

  /// The bar's fill and the card's paper (its `background`).
  final Color? surface;

  /// Whether the shop has what the element shows.
  static bool shows(StudioNode node, WidgetRef ref) {
    if (ref.watch(appConfigProvider).store == null) return false;
    return switch (node.giftSentence) {
      StudioGiftSentencePart.card ||
      StudioGiftSentencePart.note => _occasions(ref).isNotEmpty,
      // Only a shop that delivers on the day has a last hour for it.
      StudioGiftSentencePart.clock => _delivers(ref),
      _ => true,
    };
  }

  static bool _delivers(WidgetRef ref) {
    final rules = ref.watch(appConfigProvider).store?.deliveryDate;
    return rules != null &&
        rules.enabled &&
        rules.minDays == 0 &&
        rules.cutoffMinutes != null;
  }

  /// The shop's occasions with words to send, when its orders take a card.
  static List<GiftOccasion> _occasions(WidgetRef ref) {
    final config = ref.watch(appConfigProvider);
    final store = config.store;
    if (store == null) return const [];
    final gift =
        store.giftCheckout || (config.screens?.checkout?.gift ?? false);
    if (!gift && !store.giftMessage.enabled) return const [];
    return ref.watch(giftMessagesProvider).value ?? const [];
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ink = color ?? context.palette.text;
    final ribbon = accent ?? context.palette.primary;
    return switch (node.giftSentence) {
      StudioGiftSentencePart.sentence => _Sentence(
        style: style.copyWith(color: ink),
        ribbon: ribbon,
        occasions: _occasions(ref),
      ),
      StudioGiftSentencePart.card => _WritingCard(
        style: style,
        ink: ink,
        accent: ribbon,
        paper: surface ?? const Color(0xFFFFFEFB),
        occasions: _occasions(ref),
      ),
      StudioGiftSentencePart.bar => _SentenceBar(
        fill: surface ?? ink,
        accent: ribbon,
        occasions: _occasions(ref),
      ),
      StudioGiftSentencePart.clock => _Clock(
        style: style.copyWith(color: ink),
        dot: ribbon,
      ),
      StudioGiftSentencePart.note => _Note(
        style: style,
        ink: ink,
        paper: surface ?? const Color(0xFFFFFEFB),
        occasions: _occasions(ref),
      ),
    };
  }
}

/// "Order within 2 h 14 min for delivery today", counted in the shop's
/// time; after it, that today's orders have closed.
class _Clock extends ConsumerStatefulWidget {
  const _Clock({required this.style, required this.dot});

  final TextStyle style;
  final Color dot;

  @override
  ConsumerState<_Clock> createState() => _ClockState();
}

class _ClockState extends ConsumerState<_Clock> {
  late final Timer _tick = Timer.periodic(
    const Duration(seconds: 20),
    (_) => setState(() {}),
  );

  @override
  void initState() {
    super.initState();
    _tick.isActive;
  }

  @override
  void dispose() {
    _tick.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final rules = ref.watch(appConfigProvider).store?.deliveryDate;
    final cutoff = rules?.cutoffMinutes;
    if (rules == null || cutoff == null) return const SizedBox.shrink();
    final now = rules.shopNow(ref.watch(giftClockProvider)());
    final left = cutoff - (now.hour * 60 + now.minute);
    final open = rules.todayOpen(now) && left > 0;
    return Row(
      key: const ValueKey('studio-gift-clock'),
      mainAxisSize: MainAxisSize.min,
      children: [
        if (open) ...[
          Container(
            width: 8,
            height: 8,
            decoration: BoxDecoration(
              color: widget.dot,
              shape: BoxShape.circle,
            ),
          ),
          const SizedBox(width: 8),
        ],
        Flexible(
          child: Text(
            open
                ? context.l10n.giftClock(left ~/ 60, left % 60)
                : context.l10n.deliveryTodayClosed,
            style: widget.style.copyWith(fontSize: widget.style.fontSize ?? 13),
          ),
        ),
      ],
    );
  }
}

/// The card small, tucked at a bouquet's side: who it is for and its words.
class _Note extends ConsumerWidget {
  const _Note({
    required this.style,
    required this.ink,
    required this.paper,
    required this.occasions,
  });

  final TextStyle style;
  final Color ink;
  final Color paper;
  final List<GiftOccasion> occasions;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final intent = ref.watch(giftIntentProvider);
    final all = occasions.where((o) => o.templates.isNotEmpty);
    if (all.isEmpty) return const SizedBox.shrink();
    final words =
        intent.message ??
        all
            .firstWhere((o) => o.id == intent.occasion, orElse: () => all.first)
            .templates
            .first
            .text;
    return Container(
      key: const ValueKey('studio-gift-note'),
      padding: const EdgeInsets.fromLTRB(14, 10, 14, 11),
      decoration: BoxDecoration(
        color: paper,
        borderRadius: BorderRadius.circular(7),
        boxShadow: [
          BoxShadow(
            color: ink.withValues(alpha: 0.14),
            blurRadius: 22,
            offset: const Offset(0, 10),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            l10n.giftCardWrites(
              intent.name.isEmpty ? l10n.giftCardSomeone : intent.name,
            ),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: context.palette.isDark
                ? TextStyle(fontSize: 11.5, color: ink)
                : TextStyle(fontSize: 11.5, color: ink.withValues(alpha: 0.72)),
          ),
          Text(
            words,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: style.copyWith(
              color: ink,
              fontSize: style.fontSize ?? 18,
              height: 1.4,
            ),
          ),
        ],
      ),
    );
  }
}

/// The phone's clock, for the shop's cut-off; a test's own.
final giftClockProvider = Provider<DateTime Function()>((ref) => DateTime.now);

/// What an occasion says in the sentence: Yallapp's own occasions their
/// phrase, one of the owner's its name.
String giftPhrase(AppLocalizations l10n, GiftOccasion o) => switch (o.id) {
  'love' => l10n.giftPhraseLove,
  'birthday' => l10n.giftPhraseBirthday,
  'anniversary' => l10n.giftPhraseAnniversary,
  'congratulations' => l10n.giftPhraseCongratulations,
  'new_baby' => l10n.giftPhraseBaby,
  'get_well' => l10n.giftPhraseGetWell,
  'thank_you' => l10n.giftPhraseThanks,
  'sorry' => l10n.giftPhraseSorry,
  'sympathy' => l10n.giftPhraseSympathy,
  'eid_ramadan' => l10n.giftPhraseEid,
  'mothers_day' => l10n.giftPhraseMothers,
  _ => o.name,
};

/// The day and time chosen, in words: "today, 13:00–16:00".
String? _when(BuildContext context, WidgetRef ref) {
  final rules = ref.watch(appConfigProvider).store?.deliveryDate;
  final picked = ref.watch(cartDeliveryProvider);
  final day = picked.date == null ? null : DateTime.tryParse(picked.date!);
  if (rules == null || day == null) return null;
  final now = rules.shopNow(DateTime.now());
  final days = DateTime(
    day.year,
    day.month,
    day.day,
  ).difference(DateTime(now.year, now.month, now.day)).inDays;
  final word = switch (days) {
    0 => context.l10n.deliveryToday,
    1 => context.l10n.deliveryTomorrow,
    _ => shortDayLabel(day),
  };
  final slot = rules.slots.where((s) => s.id == picked.slot).firstOrNull;
  return slot == null
      ? word
      : '$word \u2066${_hour(slot.start)}–${_hour(slot.end)}\u2069';
}

/// "13:00" as "13", "13:30" whole.
String _hour(String time) =>
    time.endsWith(':00') ? time.substring(0, time.length - 3) : time;

List<({String country, String city})> _cities(WidgetRef ref) {
  final shipping = ref.watch(appConfigProvider).store?.shipping;
  return [
    for (final c in shipping?.countries ?? const <ShippingCountry>[])
      for (final city in c.cities ?? const <String>[])
        (country: c.code, city: city),
  ];
}

class _Sentence extends ConsumerWidget {
  const _Sentence({
    required this.style,
    required this.ribbon,
    required this.occasions,
  });

  final TextStyle style;
  final Color ribbon;
  final List<GiftOccasion> occasions;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final intent = ref.watch(giftIntentProvider);
    final delivery = ref.watch(cartDeliveryProvider);
    final rules = ref.watch(appConfigProvider).store?.deliveryDate;
    final cities = _cities(ref);
    final occasion = occasions
        .where((o) => o.id == intent.occasion)
        .firstOrNull;
    final when = _when(context, ref);
    // A place no translation has, to split its words at the answer.
    const at = '\u0001';
    final clauses = [
      (
        id: 'name',
        words: l10n.giftSentenceName(at),
        answer: intent.name.isEmpty ? null : intent.name,
        hint: l10n.giftSentenceNameHint,
        open: () => _askName(context),
      ),
      if (occasions.isNotEmpty)
        (
          id: 'occasion',
          words: l10n.giftSentenceOccasion(at),
          answer: occasion == null ? null : giftPhrase(l10n, occasion),
          hint: l10n.giftSentenceOccasionHint,
          open: () => _askOccasion(context),
        ),
      if (cities.isNotEmpty)
        (
          id: 'city',
          words: l10n.giftSentenceCity(at),
          answer: delivery.city,
          hint: l10n.giftSentenceCityHint,
          open: () => _askCity(context, cities),
        ),
      if (rules != null && rules.enabled)
        (
          id: 'when',
          words: l10n.giftSentenceWhen(at),
          answer: when,
          hint: l10n.giftSentenceWhenHint,
          open: () => _askWhen(context),
        ),
    ];
    final language = Localizations.localeOf(context).languageCode;
    final comma = switch (language) {
      'ar' || 'ur' => '،',
      'zh' || 'ja' => '、',
      _ => ',',
    };
    final stop = switch (language) {
      'zh' || 'ja' => '。',
      'hi' => '।',
      'ur' => '۔',
      _ => '.',
    };
    final size = style.fontSize ?? 34;
    final text = style.copyWith(fontSize: size, height: 1.25);
    return Column(
      key: const ValueKey('studio-gift-sentence'),
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        for (final (i, c) in clauses.indexed)
          Padding(
            padding: EdgeInsets.only(top: i == 0 ? 0 : 8),
            child: Semantics(
              button: true,
              label: c.words.replaceAll(at, c.answer ?? c.hint),
              excludeSemantics: true,
              child: GestureDetector(
                key: ValueKey('gift-sentence-${c.id}'),
                behavior: HitTestBehavior.opaque,
                onTap: c.open,
                child: Wrap(
                  crossAxisAlignment: WrapCrossAlignment.center,
                  spacing: 8,
                  runSpacing: 4,
                  children: [
                    if (c.words.split(at).first.trim() case final lead
                        when lead.isNotEmpty)
                      Text(lead, style: text),
                    // Its clause closed close to it, as a sentence's is.
                    if (c.words.split(at).last.trim() case final tail) ...[
                      Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Flexible(
                            child: _Ribbon(
                              text: c.answer ?? c.hint,
                              empty: c.answer == null,
                              style: text,
                              colour: ribbon,
                            ),
                          ),
                          if (tail.isEmpty)
                            Padding(
                              padding: const EdgeInsetsDirectional.only(
                                start: 2,
                              ),
                              child: Text(
                                i == clauses.length - 1 ? stop : comma,
                                style: text,
                              ),
                            ),
                        ],
                      ),
                      if (tail.isNotEmpty)
                        Text(
                          '$tail${i == clauses.length - 1 ? stop : comma}',
                          style: text,
                        ),
                    ],
                  ],
                ),
              ),
            ),
          ),
      ],
    );
  }

  Future<void> _sheet(BuildContext context, String title, Widget child) =>
      showModalBottomSheet<void>(
        context: context,
        isScrollControlled: true,
        showDragHandle: true,
        builder: (context) => SafeArea(
          child: Padding(
            padding: EdgeInsetsDirectional.fromSTEB(
              20,
              0,
              20,
              16 + MediaQuery.viewInsetsOf(context).bottom,
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Semantics(
                  header: true,
                  child: Text(
                    title,
                    style: TextStyle(
                      fontFamily: style.fontFamily,
                      fontSize: 25,
                      height: 1.3,
                      fontWeight: FontWeight.w700,
                      color: context.palette.text,
                    ),
                  ),
                ),
                const SizedBox(height: 14),
                Flexible(child: SingleChildScrollView(child: child)),
                const SizedBox(height: 12),
                Text(
                  context.l10n.giftSentenceKept,
                  style: TextStyle(
                    fontSize: 12.5,
                    color: context.palette.textSecondary,
                  ),
                ),
              ],
            ),
          ),
        ),
      );

  void _askName(BuildContext context) => unawaited(
    _sheet(
      context,
      context.l10n.giftSentenceNameTitle,
      _NameField(accent: ribbon),
    ),
  );

  void _askOccasion(BuildContext context) => unawaited(
    _sheet(
      context,
      context.l10n.giftSentenceOccasionTitle,
      Consumer(
        builder: (context, ref, _) => Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final o in occasions)
              CheckoutChip(
                key: ValueKey('gift-occasion-${o.id}'),
                label: giftPhrase(context.l10n, o),
                selected: ref.watch(giftIntentProvider).occasion == o.id,
                look: _look,
                onTap: () {
                  ref.read(giftIntentProvider.notifier).occasion(o.id);
                  Navigator.pop(context);
                },
              ),
          ],
        ),
      ),
    ),
  );

  CheckoutLook get _look => CheckoutLook(accent: _hex(ribbon));

  void _askCity(
    BuildContext context,
    List<({String country, String city})> cities,
  ) => unawaited(
    _sheet(
      context,
      context.l10n.giftSentenceCityTitle,
      Consumer(
        builder: (context, ref, _) => Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final c in cities)
              CheckoutChip(
                key: ValueKey('gift-city-${c.city}'),
                label: c.city,
                selected: ref.watch(cartDeliveryProvider).city == c.city,
                look: _look,
                onTap: () {
                  final now = ref.read(cartDeliveryProvider);
                  ref.read(cartDeliveryProvider.notifier).set((
                    date: now.date,
                    slot: now.slot,
                    country: c.country,
                    city: c.city,
                    // Another city's pin no longer holds.
                    lat: now.city == c.city ? now.lat : null,
                    lng: now.city == c.city ? now.lng : null,
                  ));
                  Navigator.pop(context);
                },
              ),
          ],
        ),
      ),
    ),
  );

  void _askWhen(BuildContext context) => unawaited(
    _sheet(
      context,
      context.l10n.giftSentenceWhenTitle,
      Consumer(
        builder: (context, ref, _) {
          final rules = ref.watch(appConfigProvider).store?.deliveryDate;
          if (rules == null) return const SizedBox.shrink();
          final now = ref.watch(cartDeliveryProvider);
          void set(String? date, String? slot) =>
              ref.read(cartDeliveryProvider.notifier).set((
                date: date,
                slot: slot,
                country: now.country,
                city: now.city,
                lat: now.lat,
                lng: now.lng,
              ));
          return Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              DeliveryPicker(
                rules: rules,
                date: now.date == null ? null : DateTime.tryParse(now.date!),
                slot: now.slot,
                look: _look,
                onDate: (day) => set(isoDate(day), null),
                onSlot: (slot) => set(now.date, slot),
              ),
              const SizedBox(height: 16),
              _DoneButton(accent: ribbon),
            ],
          );
        },
      ),
    ),
  );
}

String _hex(Color c) =>
    '#${(c.toARGB32() & 0xFFFFFF).toRadixString(16).padLeft(6, '0')}';

class _DoneButton extends StatelessWidget {
  const _DoneButton({required this.accent, this.onTap});

  final Color accent;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) => FilledButton(
    key: const ValueKey('gift-sentence-done'),
    style: FilledButton.styleFrom(
      backgroundColor: accent,
      foregroundColor: inkOn(accent),
      minimumSize: const Size.fromHeight(50),
      shape: const StadiumBorder(),
    ),
    onPressed: onTap ?? () => Navigator.pop(context),
    child: Text(context.l10n.done),
  );
}

class _NameField extends ConsumerStatefulWidget {
  const _NameField({required this.accent});

  final Color accent;

  @override
  ConsumerState<_NameField> createState() => _NameFieldState();
}

class _NameFieldState extends ConsumerState<_NameField> {
  late final _name = TextEditingController(
    text: ref.read(giftIntentProvider).name,
  );

  void _keep() {
    ref.read(giftIntentProvider.notifier).name(_name.text);
    Navigator.pop(context);
  }

  @override
  void dispose() {
    _name.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      TextField(
        key: const ValueKey('gift-sentence-name-field'),
        controller: _name,
        autofocus: true,
        maxLength: 30,
        textCapitalization: TextCapitalization.words,
        textInputAction: TextInputAction.done,
        onSubmitted: (_) => _keep(),
        decoration: InputDecoration(
          hintText: context.l10n.giftSentenceNameHint,
          counterText: '',
        ),
      ),
      const SizedBox(height: 14),
      _DoneButton(accent: widget.accent, onTap: _keep),
    ],
  );
}

/// An answer on its ribbon, its ends cut in a V; one still to give, a
/// dashed outline of it.
class _Ribbon extends StatelessWidget {
  const _Ribbon({
    required this.text,
    required this.empty,
    required this.style,
    required this.colour,
  });

  final String text;
  final bool empty;
  final TextStyle style;
  final Color colour;

  @override
  Widget build(BuildContext context) {
    final size = style.fontSize!;
    return CustomPaint(
      painter: _RibbonPainter(colour: colour, empty: empty),
      child: Padding(
        // Room for the marks under Arabic letters.
        padding: EdgeInsets.fromLTRB(size * 0.55, 2, size * 0.55, size * 0.16),
        child: Text(
          text,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: empty
              ? style.copyWith(
                  fontSize: size * 0.72,
                  color: style.color?.withValues(alpha: 0.62),
                )
              : style.copyWith(color: inkOn(colour)),
        ),
      ),
    );
  }
}

class _RibbonPainter extends CustomPainter {
  _RibbonPainter({required this.colour, required this.empty});

  final Color colour;
  final bool empty;

  @override
  void paint(Canvas canvas, Size size) {
    final notch = size.height * 0.24;
    final shape = Path()
      ..moveTo(0, 0)
      ..lineTo(size.width, 0)
      ..lineTo(size.width - notch, size.height / 2)
      ..lineTo(size.width, size.height)
      ..lineTo(0, size.height)
      ..lineTo(notch, size.height / 2)
      ..close();
    if (!empty) {
      canvas.drawPath(shape, Paint()..color = colour);
      // The satin's fold along its foot.
      canvas
        ..save()
        ..clipPath(shape)
        ..drawRect(
          Rect.fromLTRB(0, size.height * 0.86, size.width, size.height),
          Paint()..color = const Color(0x1A000000),
        )
        ..restore();
      return;
    }
    final line = Paint()
      ..color = colour
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.6;
    for (final m in shape.computeMetrics()) {
      for (var d = 0.0; d < m.length; d += 9) {
        canvas.drawPath(m.extractPath(d, d + 5), line);
      }
    }
  }

  @override
  bool shouldRepaint(_RibbonPainter old) =>
      old.colour != colour || old.empty != empty;
}

// -------------------------------------------------------------------- Card

class _WritingCard extends ConsumerStatefulWidget {
  const _WritingCard({
    required this.style,
    required this.ink,
    required this.accent,
    required this.paper,
    required this.occasions,
  });

  final TextStyle style;
  final Color ink;
  final Color accent;
  final Color paper;
  final List<GiftOccasion> occasions;

  @override
  ConsumerState<_WritingCard> createState() => _WritingCardState();
}

class _WritingCardState extends ConsumerState<_WritingCard>
    with SingleTickerProviderStateMixin {
  late final AnimationController _pen = AnimationController(vsync: this);
  int _line = 0;
  String? _written;
  String? _occasion;
  bool _seen = false;

  void _write(String text) {
    _written = text;
    if (MediaQuery.disableAnimationsOf(context)) {
      _pen.value = 1;
      return;
    }
    _pen.duration = Duration(
      milliseconds: (text.characters.length * 42).clamp(400, 5000),
    );
    unawaited(_pen.forward(from: 0));
  }

  @override
  void dispose() {
    _pen.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final intent = ref.watch(giftIntentProvider);
    final with_ = widget.occasions.where((o) => o.templates.isNotEmpty);
    if (with_.isEmpty) return const SizedBox.shrink();
    final occasion = with_.firstWhere(
      (o) => o.id == intent.occasion,
      orElse: () => with_.first,
    );
    if (_occasion != occasion.id) {
      _occasion = occasion.id;
      _line = 0;
    }
    final text = occasion.templates[_line % occasion.templates.length].text;
    if (_seen && _written != text) _write(text);
    final kept = intent.message == text;
    final size = widget.style.fontSize ?? 26;
    final words = widget.style.copyWith(
      color: widget.ink,
      fontSize: size,
      height: 1.45,
    );
    return StudioFirstShown(
      onShown: () => WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) setState(() => _seen = true);
      }),
      child: Container(
        key: const ValueKey('studio-gift-card'),
        padding: const EdgeInsets.all(9),
        decoration: BoxDecoration(
          color: widget.paper,
          borderRadius: BorderRadius.circular(10),
          boxShadow: [
            BoxShadow(
              color: widget.ink.withValues(alpha: 0.1),
              blurRadius: 26,
              offset: const Offset(0, 12),
            ),
          ],
        ),
        child: DecoratedBox(
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(5),
            border: Border.all(color: widget.ink.withValues(alpha: 0.1)),
          ),
          child: Padding(
            padding: const EdgeInsets.fromLTRB(16, 14, 16, 14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  l10n.giftCardWrites(
                    intent.name.isEmpty ? l10n.giftCardSomeone : intent.name,
                  ),
                  style: TextStyle(
                    fontSize: 12.5,
                    color: widget.ink.withValues(alpha: 0.72),
                  ),
                ),
                const SizedBox(height: 6),
                Semantics(
                  label: text,
                  excludeSemantics: true,
                  child: Stack(
                    children: [
                      // The whole words hold the card's height as it writes.
                      Opacity(opacity: 0, child: Text(text, style: words)),
                      AnimatedBuilder(
                        animation: _pen,
                        builder: (context, _) {
                          final all = text.characters;
                          final n = (_pen.value * all.length).round();
                          return Text(all.take(n).toString(), style: words);
                        },
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 12),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    FilledButton.icon(
                      key: const ValueKey('gift-card-use'),
                      style: FilledButton.styleFrom(
                        backgroundColor: widget.accent,
                        foregroundColor: inkOn(widget.accent),
                        shape: const StadiumBorder(),
                        minimumSize: const Size(0, 44),
                      ),
                      onPressed: () => ref
                          .read(giftIntentProvider.notifier)
                          .message(text, occasion: occasion.id),
                      icon: AppIcon(
                        kept ? AppIcons.check : AppIcons.edit,
                        size: 18,
                        color: inkOn(widget.accent),
                      ),
                      label: Text(kept ? l10n.giftCardKept : l10n.giftCardUse),
                    ),
                    if (occasion.templates.length > 1)
                      OutlinedButton(
                        key: const ValueKey('gift-card-another'),
                        style: OutlinedButton.styleFrom(
                          foregroundColor: widget.ink,
                          side: BorderSide(
                            color: widget.ink.withValues(alpha: 0.2),
                          ),
                          shape: const StadiumBorder(),
                          minimumSize: const Size(0, 44),
                        ),
                        onPressed: () => setState(() => _line++),
                        child: Text(l10n.giftCardAnother),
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

// --------------------------------------------------------------------- Bar

class _SentenceBar extends ConsumerWidget {
  const _SentenceBar({
    required this.fill,
    required this.accent,
    required this.occasions,
  });

  final Color fill;
  final Color accent;
  final List<GiftOccasion> occasions;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final intent = ref.watch(giftIntentProvider);
    final delivery = ref.watch(cartDeliveryProvider);
    final said = [
      if (intent.name.isNotEmpty) intent.name,
      ?delivery.city,
      ?_when(context, ref),
    ];
    final ink = inkOn(fill);
    return Semantics(
      button: true,
      child: Material(
        color: fill,
        shape: const StadiumBorder(),
        child: InkWell(
          key: const ValueKey('studio-gift-bar'),
          customBorder: const StadiumBorder(),
          onTap: () => openShop(context, ref),
          child: Padding(
            padding: const EdgeInsetsDirectional.fromSTEB(22, 7, 7, 7),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        said.isEmpty
                            ? l10n.giftSentenceNameTitle
                            : said.join(' · '),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          color: ink,
                          fontSize: 14.5,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      Text(
                        l10n.giftSentenceShow,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          color: ink.withValues(alpha: 0.8),
                          fontSize: 12,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 10),
                Container(
                  width: 44,
                  height: 44,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: accent,
                    shape: BoxShape.circle,
                  ),
                  child: AppIcon(
                    AppIcons.arrowForward,
                    size: 21,
                    color: inkOn(accent),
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
