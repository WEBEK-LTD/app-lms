import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/models.dart';
import '../../core/providers.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import 'gift_card_paper.dart';
import 'order_screen.dart' show signerOf;

final _giftCardsProvider = FutureProvider.autoDispose<GiftCards>(
  (ref) => ref.watch(apiProvider).giftCards(ref.watch(appIdProvider)),
);

/// 306 The gift card's look, chosen before it is printed: by occasion (simple
/// and premium, flowers, love, birthday, wedding, Eid…), each drawn with the
/// customer's own words, the chosen one large. The one a shop printed last is
/// there first the next time.
class GiftCardScreen extends ConsumerStatefulWidget {
  const GiftCardScreen({super.key, required this.order});

  final Order order;

  @override
  ConsumerState<GiftCardScreen> createState() => _GiftCardScreenState();
}

class _GiftCardScreenState extends ConsumerState<GiftCardScreen> {
  String? _group;
  String? _design;
  bool _busy = false;

  String get _message => widget.order.delivery?.giftMessage?.trim() ?? '';
  String? get _signer {
    final d = widget.order.delivery;
    if (d == null || d.anonymous) return null;
    return signerOf(d.signedBy, widget.order.buyerName);
  }

  Future<void> _print(GiftCardDesign design) async {
    final order = widget.order;
    final appId = ref.read(appIdProvider);
    setState(() => _busy = true);
    try {
      final pdf = await ref
          .read(apiProvider)
          .orderPdf(
            appId,
            order.id,
            website: order.website != null,
            card: design.id,
          );
      await ref.read(settingsProvider).setGiftCard(appId, design.id);
      await ref
          .read(pdfPrinterProvider)
          .printPdf(pdf, name: 'card-${order.number}', card: true);
    } on PlatformException {
      if (mounted) showMessage(context, context.l10n.printUnavailable);
    } on MissingPluginException {
      if (mounted) showMessage(context, context.l10n.printUnavailable);
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final cards = ref.watch(_giftCardsProvider);
    return Scaffold(
      appBar: AppBar(title: Text(context.l10n.chooseCard)),
      body: SafeArea(
        child: AsyncBody(
          value: cards,
          onRetry: () => ref.invalidate(_giftCardsProvider),
          builder: _body,
        ),
      ),
    );
  }

  Widget _body(GiftCards cards) {
    final last = ref.read(settingsProvider).giftCard(ref.read(appIdProvider));
    final chosen = cards.design(_design ?? last);
    if (chosen == null) {
      return ErrorState(
        error: StateError('no gift cards'),
        onRetry: () => ref.invalidate(_giftCardsProvider),
      );
    }
    final group = _group ?? chosen.group;
    final shown = [
      for (final d in cards.designs)
        if (d.group == group) d,
    ];
    final large = _Large(
      child: GiftCardPaper(
        key: ValueKey('card-large-${chosen.id}'),
        design: chosen,
        cards: cards,
        message: _message,
        signer: _signer,
      ),
    );
    final print = Padding(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
      child: FilledButton.icon(
        key: const ValueKey('card-print'),
        onPressed: _busy ? null : () => _print(chosen),
        icon: _busy
            ? const SizedBox.square(
                dimension: 18,
                child: CircularProgressIndicator(strokeWidth: 2),
              )
            : const Icon(AppIcons.print),
        label: Text(context.l10n.printThisCard),
      ),
    );
    final choices = Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _Groups(
          groups: cards.groups,
          chosen: group,
          onChosen: (id) => setState(() => _group = id),
        ),
        Expanded(
          child: GridView.builder(
            key: ValueKey('cards-$group'),
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 16),
            gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
              maxCrossAxisExtent: 220,
              mainAxisSpacing: 14,
              crossAxisSpacing: 14,
              childAspectRatio: 1.12,
            ),
            itemCount: shown.length,
            itemBuilder: (context, i) => _Choice(
              design: shown[i],
              cards: cards,
              message: _message,
              signer: _signer,
              chosen: shown[i].id == chosen.id,
              onTap: () => setState(() {
                _group = group;
                _design = shown[i].id;
              }),
            ),
          ),
        ),
      ],
    );
    return LayoutBuilder(
      builder: (context, box) => box.maxWidth > box.maxHeight
          ? Row(
              children: [
                Expanded(
                  child: Column(
                    children: [
                      Expanded(child: Center(child: large)),
                      print,
                    ],
                  ),
                ),
                Expanded(child: choices),
              ],
            )
          : Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                large,
                Expanded(child: choices),
                print,
              ],
            ),
    );
  }
}

/// The chosen card, as it comes out of the printer.
class _Large extends StatelessWidget {
  const _Large({required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
    child: Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 560),
        child: DecoratedBox(
          position: DecorationPosition.foreground,
          decoration: BoxDecoration(border: Border.all(color: context.yb.line)),
          child: AnimatedSwitcher(
            duration: MediaQuery.disableAnimationsOf(context)
                ? Duration.zero
                : const Duration(milliseconds: 260),
            child: child,
          ),
        ),
      ),
    ),
  );
}

class _Groups extends StatefulWidget {
  const _Groups({
    required this.groups,
    required this.chosen,
    required this.onChosen,
  });

  final List<({String id, String name})> groups;
  final String chosen;
  final ValueChanged<String> onChosen;

  @override
  State<_Groups> createState() => _GroupsState();
}

class _GroupsState extends State<_Groups> {
  final _chosen = GlobalKey();

  @override
  void initState() {
    super.initState();
    _show(Duration.zero);
  }

  @override
  void didUpdateWidget(_Groups old) {
    super.didUpdateWidget(old);
    if (old.chosen != widget.chosen) {
      _show(
        MediaQuery.disableAnimationsOf(context)
            ? Duration.zero
            : const Duration(milliseconds: 220),
      );
    }
  }

  /// The chosen occasion in the middle of the row, its neighbours in sight.
  void _show(Duration duration) =>
      WidgetsBinding.instance.addPostFrameCallback((_) {
        final chip = _chosen.currentContext;
        if (chip == null || !chip.mounted) return;
        Scrollable.ensureVisible(chip, alignment: .5, duration: duration);
      });

  @override
  Widget build(BuildContext context) => Semantics(
    label: context.l10n.cardOccasions,
    container: true,
    explicitChildNodes: true,
    child: SingleChildScrollView(
      key: const ValueKey('card-groups'),
      scrollDirection: Axis.horizontal,
      padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
      child: Row(
        spacing: 8,
        children: [
          for (final g in widget.groups)
            KeyedSubtree(
              key: g.id == widget.chosen ? _chosen : null,
              child: ChoiceChip(
                key: ValueKey('card-group-${g.id}'),
                label: Text(g.name),
                selected: g.id == widget.chosen,
                onSelected: (_) => widget.onChosen(g.id),
              ),
            ),
        ],
      ),
    ),
  );
}

class _Choice extends StatelessWidget {
  const _Choice({
    required this.design,
    required this.cards,
    required this.message,
    required this.signer,
    required this.chosen,
    required this.onTap,
  });

  final GiftCardDesign design;
  final GiftCards cards;
  final String message;
  final String? signer;
  final bool chosen;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    return Semantics(
      button: true,
      selected: chosen,
      label: design.name,
      excludeSemantics: true,
      child: InkWell(
        key: ValueKey('card-${design.id}'),
        onTap: onTap,
        borderRadius: BorderRadius.circular(10),
        child: Column(
          children: [
            AnimatedContainer(
              duration: const Duration(milliseconds: 180),
              padding: const EdgeInsets.all(3),
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(8),
                border: Border.all(
                  color: chosen ? c.ink : c.line,
                  width: chosen ? 2 : 1,
                ),
              ),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(4),
                child: GiftCardPaper(
                  design: design,
                  cards: cards,
                  message: message,
                  signer: signer,
                ),
              ),
            ),
            const SizedBox(height: 6),
            Expanded(
              child: Text(
                design.name,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 12.5,
                  fontWeight: chosen ? FontWeight.w700 : FontWeight.w500,
                  color: chosen ? c.ink : c.ink2,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
