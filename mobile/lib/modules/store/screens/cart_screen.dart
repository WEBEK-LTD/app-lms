import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/format/bidi.dart';
import '../../../core/format/dates.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/providers.dart';
import '../../../core/routing/app_router.dart' show openLocation;
import '../../../core/routing/paths.dart';
import '../../../core/services/external_links.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/theme/palette.dart';
import '../../../core/web/web_page_screen.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../../../core/widgets/offer_widgets.dart';
import '../../../core/widgets/rates_attribution.dart';
import '../../../core/widgets/studio_screen_scope.dart';
import '../../lms/data/lms_providers.dart' show ordersProvider;
import '../data/cart_controller.dart';
import '../data/store_providers.dart';
import '../widgets/fulfilment_widgets.dart';
import '../../shared/auth/country_codes.dart' show ltrIsolate;
import '../widgets/addon_widgets.dart';
import '../widgets/boutique_widgets.dart';
import '../widgets/delivery_place.dart';
import '../widgets/gift_checkout.dart';
import '../widgets/gift_checkout_look.dart';
import '../widgets/in_app_payment.dart';
import '../widgets/product_widgets.dart';
import '../../../core/l10n/currency.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/l10n/vertical_wording.dart';
import '../../../core/services/review_prompt.dart';

/// The shop's order received page, reached at the end of the checkout:
/// WooCommerce's and the hosted payment page's `order-received`, Shopify's
/// `thank_you`.
bool isOrderReceived(Uri url) =>
    url.pathSegments.contains('order-received') ||
    url.pathSegments.contains('thank_you') ||
    url.queryParameters.containsKey('order-received');

/// The Cart tab: lines priced by the shop, the delivery date and gift
/// message, and the checkout on the website. 26 A restaurant's cart also
/// asks pickup or delivery, the address and when.
class CartScreen extends ConsumerStatefulWidget {
  const CartScreen({super.key});

  @override
  ConsumerState<CartScreen> createState() => _CartScreenState();
}

class _CartScreenState extends ConsumerState<CartScreen> {
  DateTime? _deliveryDate;
  final _gift = TextEditingController();
  bool _busy = false;

  // 131 The delivery slot, and the gift checkout's people and choices.
  String? _deliverySlot;

  // 131.25 The premium gift look: the cart's list, and the step whose part
  // is in view in it (null until known).
  final _list = GlobalKey();
  int? _inView;

  /// The parts of the gift checkout, in the steps' order (the summary pays).
  static const _stepParts = [
    'gift-sender',
    'gift-recipient',
    'delivery-picker',
    'gift-card',
    'cart-summary',
  ];

  /// 131.25 Which step's part is at the top of the list now: the last one
  /// whose top has passed a third of the way down.
  void _locate() {
    final list = _list.currentContext;
    final box = list?.findRenderObject();
    if (list == null || box is! RenderBox || !box.attached) return;
    final line = box.size.height / 3;
    int? found;
    // Above all the parts (the card's preview, the lines): the first part.
    int? below;
    void visit(Element e) {
      final key = e.widget.key;
      if (key is ValueKey<String>) {
        final i = _stepParts.indexOf(key.value);
        final render = e.renderObject;
        if (i >= 0 && render is RenderBox && render.attached) {
          final top = render.localToGlobal(Offset.zero, ancestor: box).dy;
          if (top <= line && (found == null || i > found!)) found = i;
          if (top > line && (below == null || i < below!)) below = i;
        }
      }
      e.visitChildren(visit);
    }

    (list as Element).visitChildren(visit);
    found ??= below;
    if (found != _inView && mounted) setState(() => _inView = found);
  }

  final _giftForm = GiftForm();

  // 26 A restaurant's pickup or delivery.
  FulfilmentType? _type;
  final _address = TextEditingController();
  final _notes = TextEditingController();
  String? _district;
  bool _later = false;
  DateTime? _slot;

  @override
  void initState() {
    super.initState();
    _address.addListener(_changed);
    _giftForm.addListener(_changed);
    // 210 The day and time picked on a page (the `delivery_slots` element).
    final picked = ref.read(cartDeliveryProvider);
    final day = picked.date == null ? null : DateTime.tryParse(picked.date!);
    if (day != null) {
      _deliveryDate = day;
      _deliverySlot = picked.slot;
    }
    // 313 And who they are for, the card and the city, from the gift sentence.
    _fromSentence(ref.read(giftIntentProvider));
    _toCity(picked);
  }

  /// 313 The gift sentence's name and card, over what it filled in before.
  void _fromSentence(GiftIntent next, [GiftIntent? before]) {
    final name = _giftForm.recipientName;
    if (next.name.isNotEmpty &&
        (name.text.isEmpty || name.text == before?.name)) {
      name.text = next.name;
    }
    final words = next.message;
    if (words != null &&
        (_gift.text.isEmpty || _gift.text == before?.message)) {
      _gift.text = words;
    }
  }

  void _toCity(CartDelivery picked) {
    if (picked.city case final city? when city != _giftForm.city) {
      _giftForm
        ..country = picked.country
        ..city = city;
    }
  }

  /// 313 A day, time or city chosen on a page while the cart is open behind it.
  void _fromPage(CartDelivery next) {
    final day = next.date == null ? null : DateTime.tryParse(next.date!);
    final now = _deliveryDate == null ? null : isoDate(_deliveryDate!);
    if (next.date == now &&
        next.slot == _deliverySlot &&
        (next.city == null || next.city == _giftForm.chosenCity)) {
      return;
    }
    setState(() {
      _deliveryDate = day;
      _deliverySlot = next.slot;
      _toCity(next);
    });
  }

  void _changed() => setState(() {});

  @override
  void dispose() {
    _giftForm.dispose();
    _gift.dispose();
    _address.dispose();
    _notes.dispose();
    super.dispose();
  }

  /// Why a restaurant's order can't be placed yet; null when it can.
  String? _fulfilmentProblem(
    FulfilmentConfig config,
    OrderTimes? times,
    CartQuote? quote,
  ) {
    final l10n = context.l10n;
    final type = _type ?? config.types.firstOrNull;
    if (type == null || times == null) return '';
    if (type == FulfilmentType.delivery) {
      if (_address.text.trim().length < 5) return l10n.deliveryEnterAddress;
      if (config.deliveryAreas.isNotEmpty && _district == null) {
        return l10n.optionsMissing(l10n.deliveryDistrict);
      }
      final min = centsOf(config.minOrder);
      if (quote != null && min > 0 && centsOf(quote.subtotalAmount) < min) {
        return l10n.deliveryMinimum(isolate(config.minOrderFormatted ?? ''));
      }
    }
    if (_laterChosen(config, times)) {
      if (_slot == null) return l10n.orderChooseTime;
    } else if (!times.asap) {
      return times.openNow ? l10n.orderChooseTime : l10n.closedNow;
    }
    return null;
  }

  /// A time for later: chosen, or the only way when as soon as possible isn't taken now.
  bool _laterChosen(FulfilmentConfig config, OrderTimes times) =>
      _later || (!times.asap && config.scheduled && times.slots.isNotEmpty);

  /// The delivery date as before 131, for a shop with no slots and no
  /// same-day cut-off (its app looks as it did).
  Future<void> _pickDate(DeliveryDateRules rules) async {
    // The shop's today, wherever the phone is.
    final today = rules.shopNow(DateTime.now());
    final first = rules.firstDay(today);
    if (first == null) {
      showMessage(context, context.l10n.noDeliveryDays);
      return;
    }
    final last = DateTime(today.year, today.month, today.day + rules.maxDays);
    final current = _deliveryDate;
    final picked = await showDatePicker(
      context: context,
      helpText: context.l10n.deliveryDate,
      initialDate: current != null && rules.allows(current, today)
          ? current
          : first,
      firstDate: first,
      lastDate: last,
      selectableDayPredicate: (day) => rules.allows(day, today),
    );
    if (picked != null && mounted) _onDate(picked);
  }

  /// 131 The quote prices the chosen day's slot and where it goes.
  void _syncDelivery() {
    ref.read(cartDeliveryProvider.notifier).set((
      date: _deliveryDate == null ? null : isoDate(_deliveryDate!),
      slot: _deliverySlot,
      country: _giftForm.country,
      city: _giftForm.chosenCity,
      lat: _giftForm.pin?.lat,
      lng: _giftForm.pin?.lng,
    ));
  }

  void _onDate(DateTime day) {
    setState(() {
      _deliveryDate = day;
      _deliverySlot = null;
    });
    _syncDelivery();
  }

  void _onSlot(String? slot) {
    setState(() => _deliverySlot = slot);
    _syncDelivery();
  }

  void _clear() async {
    final ok = await confirmAction(
      context,
      title: context.l10n.emptyCartTitle,
      message: context.l10n.emptyCartMessage,
      confirmLabel: context.l10n.emptyCart,
      destructive: true,
    );
    if (ok) ref.read(cartProvider.notifier).clear();
  }

  Future<void> _checkout(StoreConfig store) async {
    final signedIn = ref.read(authControllerProvider).isSignedIn;
    if (!signedIn && !store.guestCheckout) {
      await context.push(
        Uri(
          path: Paths.signIn,
          queryParameters: {'from': Paths.cart},
        ).toString(),
      );
      return;
    }
    setState(() => _busy = true);
    final gift =
        store.giftCheckout ||
        (ref.read(appConfigProvider).screens?.checkout?.gift ?? false);
    try {
      final items = ref.read(cartProvider);
      final date = _deliveryDate;
      final fulfilment = store.fulfilment;
      final times = fulfilment != null
          ? ref.read(orderTimesProvider).value
          : null;
      final type = _type ?? fulfilment?.types.firstOrNull;
      final later =
          fulfilment != null &&
          times != null &&
          _laterChosen(fulfilment, times);
      // 91.1 The coupon goes along unless the shop said it doesn't apply.
      final coupon = ref.read(cartQuoteProvider).value?.coupon;
      final link = await ref
          .read(yallappApiProvider)
          .createStoreCheckoutLink(
            [for (final i in items) i.toInput()],
            deliveryDate: (store.deliveryDate.enabled || gift) && date != null
                ? isoDate(date)
                : null,
            giftMessage: store.giftMessage.enabled || gift ? _gift.text : null,
            // 131 The slot, the gift checkout's people, "send anonymously".
            deliverySlot: _deliveryDate != null ? _deliverySlot : null,
            sender: gift ? _giftForm.sender() : null,
            recipient: gift || _giftForm.toSomeoneElse
                ? _giftForm.recipient(address: gift)
                : null,
            giftAnonymous: _giftForm.anonymous,
            // 131 Where it goes, for the shop's shipping (the gift
            // checkout's is the recipient's).
            place: !gift && fulfilment == null && store.shipping != null
                ? DeliveryPlace(
                    country: _giftForm.country,
                    city: _giftForm.chosenCity,
                    lat: _giftForm.pin?.lat,
                    lng: _giftForm.pin?.lng,
                  )
                : null,
            fulfilment: fulfilment != null ? type : null,
            deliveryAddress: type == FulfilmentType.delivery
                ? DeliveryAddress(
                    address: _address.text,
                    district: _district,
                    notes: _notes.text,
                  )
                : null,
            scheduledFor: later ? _slot : null,
            coupon: coupon != null && coupon.status != CouponStatus.invalid
                ? coupon.code
                : null,
            // 91.4 The points shown taken off, when the customer chose them.
            usePoints:
                ref.read(cartQuoteProvider).value?.points?.applied ?? false,
            // 134 The store pays inside the app (the owner's gateway).
            payInApp: store.payInApp,
          );
      if (!mounted) return;
      // 134 Paying inside the app: Yallapp's payment page, then how it ended.
      if (link.payment == CheckoutPayment.inApp) {
        await _payInApp(link);
        return;
      }
      final inApp =
          link.openIn == CheckoutTarget.inApp &&
          store.checkoutOpensIn != CheckoutOpensIn.browser;
      if (inApp) {
        final done = await context.push<bool>(
          Paths.web,
          extra: WebPageArgs(
            url: link.url,
            title: context.l10n.checkout,
            completesOn: isOrderReceived,
          ),
        );
        if (done == true && mounted) _ordered();
      } else {
        final opened = await openExternal(link.url);
        if (!opened && mounted) {
          showMessage(context, context.l10n.checkoutFailed);
        }
      }
    } on ApiException catch (e) {
      if (!mounted) return;
      if (e.code == ApiException.cartChanged) {
        ref.invalidate(cartQuoteProvider);
      }
      // 131 A slot that filled up meanwhile: ask for the day's slots again.
      if (_deliveryDate != null) {
        ref.invalidate(deliverySlotsProvider(isoDate(_deliveryDate!)));
      }
      // 26 The kitchen closed, or a time went: ask for the times again.
      if (store.fulfilment != null) ref.invalidate(orderTimesProvider);
      showMessage(context, e.message);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  /// 134 The payment page inside the app (the owner's gateway, through
  /// Yallapp); once paid the cart is emptied, and the customer reads whether
  /// the shop has the order or will confirm it, or that nothing was charged.
  Future<void> _payInApp(CheckoutLink link) async {
    Uri? ended;
    final done = await context.push<bool>(
      Paths.web,
      extra: WebPageArgs(
        url: link.url,
        title: context.l10n.inAppPayTitle,
        completesOn: isOrderReceived,
        onCompleted: (url) => ended = url,
      ),
    );
    if (!mounted) return;
    final outcome = done == true
        ? inAppPaymentOutcome(ended)
        : InAppPaymentOutcome.notPaid;
    if (outcome != InAppPaymentOutcome.notPaid) _ordered(note: false);
    final orders = await showInAppPaymentResult(context, outcome);
    if (orders && mounted) context.push(Paths.orders);
  }

  void _ordered({bool note = true}) {
    final restaurant = ref.read(appConfigProvider).store?.fulfilment != null;
    ref.read(cartProvider.notifier).clear();
    ref.read(cartCouponProvider.notifier).set(null);
    ref.read(cartUsePointsProvider.notifier).set(false);
    ref.invalidate(ordersProvider);
    setState(() {
      _deliveryDate = null;
      _deliverySlot = null;
      _gift.clear();
      _giftForm.clear();
      _slot = null;
      _later = false;
    });
    ref.read(cartDeliveryProvider.notifier).clear();
    ref.read(giftIntentProvider.notifier).clear();
    if (note) showMessage(context, context.l10n.orderPlaced);
    // 46 A good moment to ask for a rating.
    reportGoodMoment(ref, GoodMoment.orderPlaced);
    // 26 A restaurant's customer follows the order from their orders.
    if (restaurant && note) context.push(Paths.orders);
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final store = ref.watch(appConfigProvider).store;
    final items = ref.watch(cartProvider);
    final quote = ref.watch(cartQuoteProvider);
    ref
      ..listen(
        giftIntentProvider,
        (before, next) => _fromSentence(next, before),
      )
      ..listen(cartDeliveryProvider, (_, next) => _fromPage(next));

    if (store == null) {
      return Scaffold(
        body: SafeArea(
          child: MessageView(
            icon: AppIcons.shop,
            title: context.l10n.shopClosedTitle,
            message: context.l10n.tryLater,
          ),
        ),
      );
    }

    final header = Padding(
      padding: const EdgeInsetsDirectional.fromSTEB(20, 16, 12, 8),
      child: Row(
        children: [
          // 311 Not again under a look's scene that says it.
          if (StudioScreenScope.namedOf(context))
            const Spacer()
          else
            Expanded(
              child: Semantics(
                header: true,
                child: Text(
                  context.l10n.tabCart,
                  style: TextStyle(
                    fontSize: 22,
                    fontWeight: FontWeight.w800,
                    color: p.text,
                  ),
                ),
              ),
            ),
          if (items.isNotEmpty)
            TextButton(onPressed: _clear, child: Text(context.l10n.emptyCart)),
        ],
      ),
    );

    if (items.isEmpty) {
      return Scaffold(
        body: SafeArea(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              header,
              Expanded(
                child: MessageView(
                  icon: AppIcons.cart,
                  title: context.l10n.cartEmptyTitle,
                  message: context.l10n.cartEmptyMessage,
                  actionLabel: context.words.startShopping,
                  onAction: () => openLocation(context, Paths.shop),
                ),
              ),
            ],
          ),
        ),
      );
    }

    final value = quote.value;
    final lines = value?.lines ?? const <CartQuoteLine>[];
    final blocked = lines.any((l) => !l.available);
    final rules = store.deliveryDate;
    // 131 The gift checkout (the store's, or the look Studio set) and the look.
    final look = ref.watch(appConfigProvider).screens?.checkout;
    final gift = store.giftCheckout || (look?.gift ?? false);
    final feeLabel = gift
        ? context.l10n.deliveryFee
        : context.l10n.cartShipping;
    final needsDate =
        (rules.enabled && rules.required || gift) && _deliveryDate == null;
    final needsSlot =
        rules.slots.isNotEmpty &&
        _deliveryDate != null &&
        _deliverySlot == null;
    final cityList = store.shipping?.countries
        .where((c) => c.code == _giftForm.country)
        .firstOrNull
        ?.cities;
    final needsSender = gift && !_giftForm.senderDone;
    final needsRecipient =
        (gift &&
            !_giftForm.recipientDone(
              address: true,
              cityList: cityList != null,
            )) ||
        (!gift &&
            _giftForm.toSomeoneElse &&
            !_giftForm.recipientDone(address: false, cityList: false));
    // 131.25 The premium gift look: its five steps in a bar at the top and
    // the card's live preview over the gift checkout's own parts.
    final premium = gift && look?.look == CheckoutLookName.gift;
    final premiumAccent = parseHexColor(look?.accentFor(dark: p.isDark));
    final giftStep = giftStepOf(
      senderDone: !needsSender,
      recipientDone: !needsRecipient,
      whenDone: !needsDate && !needsSlot,
      messageDone: _gift.text.trim().isNotEmpty,
    );
    // 131 Where it goes, for the shop's shipping (either checkout).
    final placeProblem = store.fulfilment == null
        ? DeliveryPlaceFields.problem(context, _giftForm, store.shipping)
        : null;
    final giftProblem = needsSlot
        ? context.l10n.deliveryChooseTime
        : needsSender
        ? context.l10n.giftNeedSender
        : needsRecipient
        ? context.l10n.giftNeedRecipient
        : placeProblem;
    // 26 A restaurant: pickup or delivery, the address and when.
    final fulfilment = store.fulfilment;
    final times = fulfilment != null
        ? ref.watch(orderTimesProvider).value
        : null;
    final type = _type ?? fulfilment?.types.firstOrNull;
    final fulfilmentProblem = fulfilment != null
        ? _fulfilmentProblem(fulfilment, times, value)
        : null;
    final deliveryFee =
        type == FulfilmentType.delivery &&
            fulfilment?.deliveryFeeFormatted != null
        ? fulfilment!.deliveryFeeFormatted
        : null;
    // 110 The total on the bar; with a restaurant's delivery fee (not in
    // the shop's total), the subtotal, as the summary shows it. 161 In the
    // customer's currency when the shop priced it in it.
    final barTotal = deliveryFee == null ? value?.shownTotal : null;
    final ready =
        value != null &&
        !quote.isLoading &&
        !blocked &&
        !needsDate &&
        giftProblem == null &&
        fulfilmentProblem == null;

    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            header,
            // 131.25 The premium gift look's steps stay at the top.
            if (premium)
              GiftStepBar(
                step: _inView ?? giftStep,
                done: [
                  !needsSender,
                  !needsRecipient,
                  !needsDate && !needsSlot,
                  _gift.text.trim().isNotEmpty,
                  false,
                ],
                accent: premiumAccent,
              ),
            Expanded(
              child: RefreshIndicator(
                onRefresh: () => ref.refresh(cartQuoteProvider.future),
                // 131.25 The steps follow what is in view.
                child: NotificationListener<ScrollNotification>(
                  onNotification: (n) {
                    if (premium) {
                      WidgetsBinding.instance.addPostFrameCallback(
                        (_) => _locate(),
                      );
                    }
                    return false;
                  },
                  child: ListView(
                    key: _list,
                    padding: const EdgeInsets.fromLTRB(20, 4, 20, 24),
                    children: [
                      // 162 Each bouquet the customer built, as one.
                      for (final g in bouquetGroups(
                        items,
                        (CartItem i) => i.bouquet,
                      ).where((g) => g.isBouquet)) ...[
                        _BouquetCard(
                          id: g.bouquetId!,
                          items: [for (final i in g.indexes) items[i]],
                          lines: [
                            for (final i in g.indexes)
                              i < lines.length ? lines[i] : null,
                          ],
                        ),
                        const SizedBox(height: 10),
                      ],
                      // 131 Each item with its gift add-ons under it. 289
                      // The store's own first, then each boutique's lines
                      // under its head (its logo, name and subtotal).
                      for (final group in cartBoutiqueGroups(
                        cartDisplayOrder(items),
                        lines,
                        value?.vendors ?? const [],
                      )) ...[
                        if (group.vendor case final vendor?) ...[
                          CartBoutiqueHeader(vendor: vendor),
                          const SizedBox(height: 4),
                        ],
                        for (final i in group.indexes) ...[
                          _LineCard(
                            item: items[i],
                            line: i < lines.length ? lines[i] : null,
                            // 289.14 The offers that discounted it.
                            offers: [
                              for (final o
                                  in value?.offers ?? const <CartOffer>[])
                                for (final l in o.lines)
                                  if (l.line == i &&
                                      i < lines.length &&
                                      lines[i].productId == l.productId)
                                    (offer: o, saving: l.saving),
                            ],
                            withName: items[i].isAddon
                                ? items
                                      .where(
                                        (m) =>
                                            !m.isAddon &&
                                            m.productId == items[i].addonOf,
                                      )
                                      .firstOrNull
                                      ?.name
                                : null,
                          ),
                          const SizedBox(height: 10),
                        ],
                      ],
                      // 131 "Add a little more" with the first item.
                      if (items
                              .where((i) => !i.isAddon && i.bouquet == null)
                              .firstOrNull
                          case final main?) ...[
                        _CartAddons(
                          main: main,
                          items: items,
                          look: look,
                          title: ownedTitle(
                            context,
                            SectionTitle.addons,
                            look: look,
                            store: store,
                          ),
                        ),
                      ],
                      if (quote.hasError && value == null)
                        ErrorView(
                          error: quote.error!,
                          onRetry: () => ref.invalidate(cartQuoteProvider),
                        ),
                      if (fulfilment != null && type != null) ...[
                        if (times != null && !times.openNow) ...[
                          const SizedBox(height: 4),
                          ClosedNotice(
                            times: times,
                            later:
                                fulfilment.scheduled && times.slots.isNotEmpty,
                          ),
                        ],
                        const SizedBox(height: 16),
                        FulfilmentPanel(
                          config: fulfilment,
                          type: type,
                          onType: (t) => setState(() => _type = t),
                          address: _address,
                          notes: _notes,
                          district: _district,
                          onDistrict: (d) => setState(() => _district = d),
                          times: times,
                          later:
                              times != null && _laterChosen(fulfilment, times),
                          onLater: (v) => setState(() => _later = v),
                          slot: _slot,
                          onSlot: (s) => setState(() {
                            _later = true;
                            _slot = s;
                          }),
                        ),
                      ],
                      // 131 Where it goes, for the shop's shipping, in the
                      // standard checkout's look (the gift checkout asks it
                      // with the recipient).
                      if (!gift &&
                          fulfilment == null &&
                          store.shipping != null) ...[
                        const SizedBox(height: 8),
                        CheckoutSection(
                          key: const ValueKey('delivery-place'),
                          title: context.l10n.deliveryPlaceTitle,
                          look: look,
                          icon: AppIcons.location,
                          child: DeliveryPlaceFields(
                            form: _giftForm,
                            shipping: store.shipping!,
                            onChanged: () {
                              setState(() {});
                              _syncDelivery();
                            },
                          ),
                        ),
                      ],
                      // 131 The delivery day and slot, the gift details and
                      // the card, in the checkout look Studio sets.
                      if (rules.enabled ||
                          gift ||
                          store.giftMessage.enabled) ...[
                        const SizedBox(height: 8),
                        // 131.25 The card as it will be written, following the
                        // typing: the first bouquet's photo, who it is for,
                        // the words, who it is from (or no one).
                        if (premium) ...[
                          ListenableBuilder(
                            listenable: _gift,
                            builder: (context, _) => GiftCardPreview(
                              photoUrl: items.firstOrNull?.imageUrl,
                              to: _giftForm.recipientName.text.trim(),
                              from: _giftForm.anonymous
                                  ? context.l10n.giftSomeone
                                  : _giftForm.senderName.text.trim(),
                              message: _gift.text,
                              accent: premiumAccent,
                            ),
                          ),
                          const SizedBox(height: 16),
                        ],
                        Builder(
                          builder: (context) {
                            Widget picker(int? step) => DeliveryPicker(
                              rules: rules,
                              date: _deliveryDate,
                              slot: _deliverySlot,
                              onDate: _onDate,
                              onSlot: _onSlot,
                              look: look,
                              step: step,
                              title: ownedTitle(
                                context,
                                SectionTitle.delivery,
                                look: look,
                                store: store,
                              ),
                            );
                            final panel = GiftDetailsPanel(
                              rules: store.giftMessage,
                              form: _giftForm,
                              message: _gift,
                              giftCheckout: gift,
                              shipping: store.shipping,
                              look: look,
                              firstStep: 1,
                              cardTitle: ownedTitle(
                                context,
                                SectionTitle.giftCard,
                                look: look,
                                store: store,
                              ),
                              between: gift && (rules.enabled || gift)
                                  ? picker
                                  : null,
                              onChanged: () {
                                setState(() {});
                                _syncDelivery();
                              },
                            );
                            // A shop with only the older delivery date (no
                            // slots, no same-day cut-off) keeps its tile.
                            final premium =
                                rules.slots.isNotEmpty ||
                                rules.sameDayCutoff != null;
                            return Column(
                              crossAxisAlignment: CrossAxisAlignment.stretch,
                              children: [
                                if (!gift && rules.enabled) ...[
                                  if (premium)
                                    picker(null)
                                  else
                                    AppCard(
                                      child: SettingsTile(
                                        icon: AppIcons.calendar,
                                        title: rules.required
                                            ? context.l10n.deliveryDate
                                            : context.l10n.deliveryDateOptional,
                                        value: _deliveryDate == null
                                            ? context.l10n.choose
                                            : dayLabel(_deliveryDate!),
                                        onTap: () => _pickDate(rules),
                                      ),
                                    ),
                                  const SizedBox(height: 12),
                                ],
                                panel,
                              ],
                            );
                          },
                        ),
                      ],
                      const SizedBox(height: 16),
                      _CouponCard(quote: value),
                      // 91.4 The customer's loyalty points.
                      if (value?.points case final points?
                          when store.loyalty != null && points.balance > 0) ...[
                        const SizedBox(height: 12),
                        _PointsCard(points: points, rules: store.loyalty!),
                      ],
                      const SizedBox(height: 12),
                      AppCard(
                        key: const ValueKey('cart-summary'),
                        color: p.surfaceMuted,
                        padding: const EdgeInsets.fromLTRB(16, 14, 16, 14),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            Row(
                              children: [
                                Expanded(
                                  child: Text(
                                    context.l10n.subtotal,
                                    style: TextStyle(
                                      fontSize: 16,
                                      fontWeight: FontWeight.w700,
                                      color: p.text,
                                    ),
                                  ),
                                ),
                                Text(
                                  value?.shownSubtotal ?? '…',
                                  style: TextStyle(
                                    fontSize: 18,
                                    fontWeight: FontWeight.w800,
                                    color: p.text,
                                  ),
                                ),
                              ],
                            ),
                            if (deliveryFee != null) ...[
                              const SizedBox(height: 6),
                              Row(
                                children: [
                                  Expanded(
                                    child: Text(
                                      context.l10n.deliveryFee,
                                      style: TextStyle(
                                        fontSize: 14,
                                        color: p.text,
                                      ),
                                    ),
                                  ),
                                  Text(
                                    deliveryFee,
                                    style: TextStyle(
                                      fontSize: 14,
                                      color: p.text,
                                    ),
                                  ),
                                ],
                              ),
                            ],
                            // 131.25 The premium gift look: when it arrives,
                            // the chosen day and slot, always in sight.
                            if (premium && _deliveryDate != null)
                              Padding(
                                key: const ValueKey('gift-arrives'),
                                padding: const EdgeInsets.only(top: 6),
                                child: Row(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    AppIcon(
                                      AppIcons.calendar,
                                      size: 16,
                                      color: premiumAccent ?? p.primary,
                                    ),
                                    const SizedBox(width: 6),
                                    Text(
                                      context.l10n.giftArrives,
                                      style: TextStyle(
                                        fontSize: 14,
                                        color: p.text,
                                      ),
                                    ),
                                    const SizedBox(width: 12),
                                    Expanded(
                                      child: Text(
                                        [
                                          dayLabel(_deliveryDate!),
                                          if (rules.slots
                                                  .where(
                                                    (s) =>
                                                        s.id == _deliverySlot,
                                                  )
                                                  .firstOrNull
                                              case final slot?)
                                            ltrIsolate(slot.label),
                                        ].join(' · '),
                                        textAlign: TextAlign.end,
                                        style: TextStyle(
                                          fontSize: 14,
                                          fontWeight: FontWeight.w700,
                                          color: p.text,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            // 289.14 What each "Buy X, get Y" offer took
                            // off, before the coupon.
                            for (final offer
                                in value?.offers ?? const <CartOffer>[])
                              _SumRow(
                                key: ValueKey('cart-offer-${offer.id}'),
                                label: cartOfferText(context, offer),
                                value: takenOffPrice(offer.saving),
                                color: p.success,
                              ),
                            // 91.1 The coupon's discount, shipping, taxes and
                            // the total, when the shop knows them.
                            // 161 Each in the customer's currency when the
                            // shop priced it in it.
                            if (value?.shownDiscount case final discount?)
                              _SumRow(
                                label: context.l10n.cartDiscount,
                                value: takenOffPrice(discount),
                                color: p.success,
                              ),
                            if (value?.points?.discount case final points?)
                              _SumRow(
                                label: context.l10n.cartPointsDiscount,
                                value: takenOffPrice(points),
                                color: p.success,
                              ),
                            if (value?.shownShipping case final shipping?)
                              _SumRow(
                                // 169 A gift's delivery (a flower shop's), not
                                // shipping ("Kargo" in Turkish).
                                label: value!.deliveryZone == null
                                    ? feeLabel
                                    : '$feeLabel · ${value.deliveryZone}',
                                value: shipping,
                              ),
                            // 131 What made up the shipping (the city, the km,
                            // the kg, the slot), when it has several parts.
                            if ((value?.breakdown.length ?? 0) > 1)
                              for (final line in value!.breakdown)
                                Padding(
                                  padding: const EdgeInsetsDirectional.only(
                                    start: 12,
                                  ),
                                  child: Row(
                                    children: [
                                      Expanded(
                                        child: Text(
                                          line.label,
                                          style: TextStyle(
                                            fontSize: 12,
                                            color: p.textSecondary,
                                          ),
                                        ),
                                      ),
                                      Text(
                                        line.amount,
                                        style: TextStyle(
                                          fontSize: 12,
                                          color: p.textSecondary,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                            if (value?.deliveryProblem case final problem?)
                              Padding(
                                padding: const EdgeInsets.only(top: 4),
                                child: Text(
                                  problem,
                                  style: TextStyle(
                                    fontSize: 13,
                                    color: p.danger,
                                  ),
                                ),
                              ),
                            if (value?.shownTax case final tax?)
                              _SumRow(
                                label:
                                    value!.taxLabel ?? context.l10n.cartTaxes,
                                value: tax,
                              ),
                            if (value?.shownTotal case final total?
                                when value!.discount != null ||
                                    value.offers.isNotEmpty ||
                                    value.points?.discount != null ||
                                    value.shipping != null ||
                                    value.tax != null ||
                                    value.taxIncluded != null)
                              _SumRow(
                                label: context.l10n.cartTotal,
                                value: total,
                                strong: true,
                              ),
                            // 91.5 The tax already inside the prices.
                            if (value?.shownTaxIncluded case final included?)
                              Padding(
                                padding: const EdgeInsets.only(top: 2),
                                child: Text(
                                  context.l10n.cartTaxIncluded(
                                    included,
                                    value!.taxLabel ?? context.l10n.cartTaxes,
                                  ),
                                  key: const Key('cart-tax-included'),
                                  textAlign: TextAlign.end,
                                  style: TextStyle(
                                    fontSize: 13,
                                    color: p.textSecondary,
                                  ),
                                ),
                              ),
                            // 135.7 In the customer's currency: approximate,
                            // or charged in it.
                            if (value != null &&
                                chargeLine(context, value) != null) ...[
                              Padding(
                                padding: const EdgeInsets.only(top: 4),
                                child: Text(
                                  chargeLine(context, value)!,
                                  key: const Key('cart-charge-line'),
                                  textAlign: TextAlign.end,
                                  style: TextStyle(
                                    fontSize: 13,
                                    fontWeight: FontWeight.w600,
                                    color: p.textSecondary,
                                  ),
                                ),
                              ),
                              // 135.10 The rates' source, as its terms ask.
                              const RatesAttribution(),
                            ],
                            if (fulfilment == null &&
                                value?.totalFinal != true) ...[
                              const SizedBox(height: 4),
                              Text(
                                value?.total != null
                                    ? context.l10n.plusShippingAtCheckout
                                    : context.l10n.deliveryAndTaxes,
                                style: TextStyle(
                                  fontSize: 13,
                                  color: p.textSecondary,
                                ),
                              ),
                            ],
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
      bottomNavigationBar: BottomActionBar(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (blocked ||
                needsDate ||
                giftProblem != null ||
                (fulfilmentProblem != null && fulfilmentProblem.isNotEmpty))
              Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Text(
                  blocked
                      ? context.l10n.fixCartItems
                      : needsDate
                      ? context.l10n.chooseDeliveryDate
                      : giftProblem ?? fulfilmentProblem!,
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 13, color: p.textSecondary),
                ),
              ),
            // 110 What the order comes to, next to the button.
            Row(
              children: [
                ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 150),
                  child: Column(
                    key: const ValueKey('cart-bar-total'),
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        barTotal != null
                            ? context.l10n.cartTotal
                            : context.l10n.subtotal,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(fontSize: 12, color: p.textSecondary),
                      ),
                      FittedBox(
                        fit: BoxFit.scaleDown,
                        alignment: AlignmentDirectional.centerStart,
                        child: Text(
                          barTotal ?? value?.shownSubtotal ?? '…',
                          maxLines: 1,
                          style: TextStyle(
                            fontSize: 20,
                            fontWeight: FontWeight.w800,
                            color: p.text,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: PrimaryButton(
                    label: context.l10n.checkout,
                    loading: _busy,
                    onPressed: ready && !_busy ? () => _checkout(store) : null,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

/// 131 The cart's lines in the order shown: each item, then the gift
/// add-ons linked to it; add-ons whose item is gone last. 162 A bouquet's
/// lines are shown together as the bouquet ([bouquetGroups]), not here.
List<int> cartDisplayOrder(List<CartItem> items) {
  final out = <int>[];
  final placed = <int>{};
  for (var i = 0; i < items.length; i++) {
    final item = items[i];
    if (item.isAddon || item.bouquet != null) continue;
    out.add(i);
    if (!placed.add(item.productId)) continue;
    for (var j = 0; j < items.length; j++) {
      if (items[j].addonOf == item.productId && items[j].bouquet == null) {
        out.add(j);
      }
    }
  }
  for (var j = 0; j < items.length; j++) {
    if (!out.contains(j) && items[j].bouquet == null) out.add(j);
  }
  return out;
}

/// 162 A bouquet the customer built, as one: its photo, its stems, each of
/// its flowers, its wrap and its card as the shop priced them, the card's
/// words, and one button that takes the whole bouquet out.
class _BouquetCard extends ConsumerWidget {
  const _BouquetCard({
    required this.id,
    required this.items,
    required this.lines,
  });

  final String id;

  /// Its lines, the flowers first, and the shop's view of each once priced.
  final List<CartItem> items;
  final List<CartQuoteLine?> lines;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final flowers = [
      for (final i in items)
        if (i.bouquet?.part == BouquetPartKind.flower) i,
    ];
    final stems = flowers.fold(0, (sum, i) => sum + i.quantity);
    final message = items
        .map((i) => i.bouquet?.message)
        .whereType<String>()
        .firstOrNull;
    // A quote still being made again (the cart just changed) may not be
    // this line's yet: the shop's view only for the same product.
    CartQuoteLine? quoted(int n) =>
        lines[n]?.productId == items[n].productId ? lines[n] : null;
    final problems = {
      for (var n = 0; n < items.length; n++) ?quoted(n)?.problem,
    };
    String label(CartItem item, CartQuoteLine? line) {
      final name = line?.name ?? item.name;
      return switch (item.bouquet?.part) {
        BouquetPartKind.wrap => l10n.bouquetWrapPart(name),
        BouquetPartKind.card => l10n.bouquetCardPart(name),
        _ => l10n.lineQuantity(name, item.quantity),
      };
    }

    return AppCard(
      key: ValueKey('cart-bouquet-$id'),
      padding: const EdgeInsets.all(12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              AppNetworkImage(
                url: flowers.firstOrNull?.imageUrl,
                seed: flowers.firstOrNull?.productId ?? 0,
                width: 64,
                height: 64,
                radius: 32,
                placeholderIcon: AppIcons.florist,
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        AppIcon(
                          AppIcons.florist,
                          size: 16,
                          color: p.primary,
                          filled: true,
                        ),
                        const SizedBox(width: 6),
                        Flexible(
                          child: Text(
                            l10n.bouquetHeader,
                            style: TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.w800,
                              color: p.text,
                            ),
                          ),
                        ),
                      ],
                    ),
                    Text(
                      l10n.bouquetStems(stems),
                      style: TextStyle(fontSize: 13, color: p.textSecondary),
                    ),
                  ],
                ),
              ),
              SquareIconButton(
                key: ValueKey('cart-bouquet-remove-$id'),
                icon: AppIcons.delete,
                label: l10n.bouquetRemove,
                size: 36,
                iconSize: 18,
                bordered: false,
                onPressed: () =>
                    ref.read(cartProvider.notifier).removeBouquet(id),
              ),
            ],
          ),
          const SizedBox(height: 8),
          for (final (n, item) in items.indexed)
            Padding(
              key: ValueKey(
                'cart-bouquet-line-${item.bouquet?.part.name}-${item.productId}',
              ),
              padding: const EdgeInsetsDirectional.only(
                start: 8,
                top: 3,
                bottom: 3,
              ),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Text(
                      label(item, quoted(n)),
                      style: TextStyle(fontSize: 14, color: p.text),
                    ),
                  ),
                  if (quoted(n) case final line? when line.available) ...[
                    const SizedBox(width: 8),
                    Text(
                      line.lineTotal,
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w700,
                        color: p.text,
                      ),
                    ),
                  ],
                ],
              ),
            ),
          if (message != null)
            Padding(
              padding: const EdgeInsetsDirectional.only(start: 8, top: 6),
              child: Text(
                l10n.bouquetMessage(message),
                key: ValueKey('cart-bouquet-message-$id'),
                style: TextStyle(
                  fontSize: 14,
                  height: 1.35,
                  fontStyle: FontStyle.italic,
                  color: p.textSecondary,
                ),
              ),
            ),
          for (final problem in problems)
            Padding(
              padding: const EdgeInsets.only(top: 6),
              child: Text(
                problem,
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                  color: p.danger,
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// 131 "Add a little more" in the cart: the add-ons offered with [main],
/// ticked when they're in the cart with it.
class _CartAddons extends ConsumerWidget {
  const _CartAddons({
    required this.main,
    required this.items,
    this.look,
    this.title,
  });

  final CartItem main;
  final List<CartItem> items;
  final CheckoutLook? look;
  final String? title;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final addons = ref.watch(addonsProvider(main.productId)).value ?? const [];
    if (AddonPicker.offered(addons).isEmpty) return const SizedBox.shrink();
    final selected = {
      for (final i in items)
        if (i.addonOf == main.productId) i.productId,
    };
    return Padding(
      padding: const EdgeInsets.only(top: 6, bottom: 10),
      child: AddonPicker(
        addons: addons,
        selected: selected,
        look: look,
        title: title,
        onChanged: (a, on) => ref
            .read(cartProvider.notifier)
            .toggleAddon(
              CartItem(
                productId: a.id,
                quantity: 1,
                name: a.name,
                imageUrl: a.imageUrl,
                price: a.sale?.shopNowFormatted ?? a.price.formatted,
                // 161 And in the customer's currency.
                shownPrice: a.sale?.nowFormatted ?? a.price.shown,
                shownCurrency: a.price.display?.currency,
              ),
              main.productId,
              on,
            ),
      ),
    );
  }
}

class _LineCard extends ConsumerWidget {
  const _LineCard({
    required this.item,
    this.line,
    this.withName,
    this.offers = const [],
  });

  final CartItem item;

  /// 289.14 The "Buy X, get Y" offers that discounted it, and what each
  /// saved on it.
  final List<({CartOffer offer, String saving})> offers;

  /// 131 A gift add-on's line: the name of the item it goes with (drawn
  /// smaller, under it).
  final String? withName;

  /// The shop's view of this line, once priced.
  final CartQuoteLine? line;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final cart = ref.read(cartProvider.notifier);
    final quoted = line;
    final max =
        quoted?.maxQuantity ?? item.maxQuantity ?? CartController.maxQuantity;
    final options = quoted != null && quoted.options.isNotEmpty
        ? [for (final o in quoted.options) o.name]
        : item.optionNames;
    final addon = item.isAddon;
    final card = AppCard(
      padding: const EdgeInsets.all(10),
      onTap: addon ? null : () => context.push(Paths.product(item.productId)),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          AppNetworkImage(
            url: quoted?.imageUrl ?? item.imageUrl,
            seed: item.productId,
            width: addon ? 56 : 84,
            height: addon ? 56 : 84,
            radius: context.shapes.r(12),
            placeholderIcon: addon ? AppIcons.gift : AppIcons.shop,
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (withName case final name?)
                  Text(
                    context.l10n.addonWith(name),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(fontSize: 12, color: p.textSecondary),
                  ),
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(
                      child: Text(
                        quoted?.name ?? item.name,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w700,
                          height: 1.35,
                          color: p.text,
                        ),
                      ),
                    ),
                    SquareIconButton(
                      icon: AppIcons.delete,
                      label: context.l10n.removeItem(item.name),
                      size: 36,
                      iconSize: 18,
                      bordered: false,
                      onPressed: () => cart.remove(item.key),
                    ),
                  ],
                ),
                // 26 The chosen options, as the shop priced them.
                if (options.isNotEmpty)
                  Text(
                    options.join(', '),
                    style: TextStyle(fontSize: 13, color: p.text),
                  ),
                Text(
                  // 161 In the customer's currency (the shop's line, else
                  // as it was added while they still choose it).
                  quoted?.unitPrice ??
                      item.priceIn(ref.watch(appCurrencyProvider)) ??
                      '',
                  style: TextStyle(fontSize: 13, color: p.textSecondary),
                ),
                for (final o in offers)
                  Padding(
                    padding: const EdgeInsets.only(top: 3),
                    child: Row(
                      children: [
                        AppIcon(AppIcons.gift, size: 14, color: p.success),
                        const SizedBox(width: 4),
                        Flexible(
                          child: Text(
                            context.l10n.offerSaving(
                              cartOfferText(context, o.offer),
                              ltrRun(o.saving),
                            ),
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                              color: p.success,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                if (quoted?.problem != null) ...[
                  const SizedBox(height: 4),
                  Text(
                    quoted!.problem!,
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: p.danger,
                    ),
                  ),
                ],
                const SizedBox(height: 4),
                LayoutBuilder(
                  builder: (context, constraints) {
                    final stepper = QuantityControl(
                      quantity: item.quantity,
                      max: max < item.quantity ? item.quantity : max,
                      compact: true,
                      onChanged: (q) => cart.setQuantity(item.key, q),
                    );
                    final total = quoted != null && quoted.available
                        ? Text(
                            quoted.lineTotal,
                            maxLines: 1,
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w800,
                              color: p.text,
                            ),
                          )
                        : null;
                    // The total goes under the stepper on narrow phones.
                    final room = MediaQuery.textScalerOf(context).scale(56);
                    if (total == null ||
                        constraints.maxWidth >= 136 + 8 + room) {
                      return Row(
                        children: [
                          stepper,
                          const SizedBox(width: 8),
                          if (total != null)
                            Expanded(
                              child: Align(
                                alignment: AlignmentDirectional.centerEnd,
                                child: FittedBox(
                                  fit: BoxFit.scaleDown,
                                  child: total,
                                ),
                              ),
                            ),
                        ],
                      );
                    }
                    return Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [stepper, const SizedBox(height: 4), total],
                    );
                  },
                ),
              ],
            ),
          ),
        ],
      ),
    );
    if (!addon) return card;
    // 131 Indented under the item it goes with.
    return Padding(
      key: ValueKey('cart-addon-${item.productId}'),
      padding: const EdgeInsetsDirectional.only(start: 28),
      child: card,
    );
  }
}

/// 91.1 A summary line under the subtotal.
/// 91.4 The customer's points: a switch to use them on this order, or how
/// many they need first.
class _PointsCard extends ConsumerWidget {
  const _PointsCard({required this.points, required this.rules});

  final CartPoints points;
  final LoyaltyRules rules;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final usable = points.usable > 0;
    return AppCard(
      padding: const EdgeInsets.fromLTRB(16, 8, 8, 8),
      child: Row(
        children: [
          AppIcon(AppIcons.loyalty, color: p.text),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  usable
                      ? l10n.cartUsePoints(points.usable)
                      : l10n.pointsBalance(points.balance),
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w600,
                    color: p.text,
                  ),
                ),
                Text(
                  usable
                      ? l10n.cartPointsWorth(points.usableValue ?? '')
                      : l10n.cartPointsFrom(rules.minPoints),
                  style: TextStyle(fontSize: 13, color: p.textSecondary),
                ),
              ],
            ),
          ),
          if (usable)
            Switch(
              key: const Key('cart-use-points'),
              value: points.applied,
              onChanged: (on) =>
                  ref.read(cartUsePointsProvider.notifier).set(on),
            ),
        ],
      ),
    );
  }
}

class _SumRow extends StatelessWidget {
  const _SumRow({
    super.key,
    required this.label,
    required this.value,
    this.color,
    this.strong = false,
  });

  final String label;
  final String value;
  final Color? color;
  final bool strong;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final style = TextStyle(
      fontSize: strong ? 16 : 14,
      fontWeight: strong ? FontWeight.w800 : FontWeight.w400,
      color: color ?? p.text,
    );
    return Padding(
      padding: const EdgeInsets.only(top: 6),
      child: Row(
        children: [
          Expanded(child: Text(label, style: style)),
          Text(value, style: style),
        ],
      ),
    );
  }
}

/// 91.1 The coupon: a button that opens the field, the field, then the code
/// with whether it applies.
class _CouponCard extends ConsumerStatefulWidget {
  const _CouponCard({this.quote});

  final CartQuote? quote;

  @override
  ConsumerState<_CouponCard> createState() => _CouponCardState();
}

class _CouponCardState extends ConsumerState<_CouponCard> {
  final _code = TextEditingController();
  bool _open = false;

  @override
  void dispose() {
    _code.dispose();
    super.dispose();
  }

  void _apply() {
    if (_code.text.trim().isEmpty) return;
    FocusScope.of(context).unfocus();
    ref.read(cartCouponProvider.notifier).set(_code.text);
  }

  void _remove() {
    _code.clear();
    ref.read(cartCouponProvider.notifier).set(null);
    setState(() => _open = false);
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final code = ref.watch(cartCouponProvider);
    if (code == null && !_open) {
      return Align(
        alignment: AlignmentDirectional.centerStart,
        child: TextButton.icon(
          key: const Key('cart-coupon-open'),
          onPressed: () => setState(() => _open = true),
          icon: const AppIcon(AppIcons.sale, size: 20),
          label: Text(l10n.couponHave),
        ),
      );
    }
    if (code == null) {
      return Row(
        children: [
          Expanded(
            child: TextField(
              key: const Key('cart-coupon-field'),
              controller: _code,
              autofocus: true,
              maxLength: 50,
              textCapitalization: TextCapitalization.characters,
              textInputAction: TextInputAction.done,
              onSubmitted: (_) => _apply(),
              decoration: InputDecoration(
                labelText: l10n.couponCode,
                counterText: '',
                prefixIcon: AppIcon(
                  AppIcons.sale,
                  size: 20,
                  color: p.textSecondary,
                ),
              ),
            ),
          ),
          const SizedBox(width: 8),
          // Apply only once there is a code to apply.
          ListenableBuilder(
            listenable: _code,
            builder: (context, _) => TextButton(
              key: const Key('cart-coupon-apply'),
              onPressed: _code.text.trim().isEmpty ? null : _apply,
              child: Text(l10n.couponApply),
            ),
          ),
        ],
      );
    }
    final coupon = widget.quote?.coupon;
    final status = coupon?.code == code ? coupon?.status : null;
    final invalid = status == CouponStatus.invalid;
    final message = switch (status) {
      CouponStatus.applied => l10n.couponApplied(code),
      CouponStatus.atCheckout => coupon?.message ?? l10n.couponAtCheckout(code),
      CouponStatus.invalid => coupon?.message ?? l10n.couponNotApplied(code),
      null => code,
    };
    return AppCard(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      child: Row(
        children: [
          AppIcon(
            invalid ? AppIcons.close : AppIcons.sale,
            size: 20,
            color: invalid ? p.danger : p.success,
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              message,
              key: const Key('cart-coupon-status'),
              style: TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w600,
                color: invalid ? p.danger : p.text,
              ),
            ),
          ),
          IconButton(
            key: const Key('cart-coupon-remove'),
            tooltip: l10n.couponRemove,
            onPressed: _remove,
            icon: AppIcon(AppIcons.close, size: 20, color: p.textSecondary),
          ),
        ],
      ),
    );
  }
}

/// 135.7 What the customer pays, when the cart has their currency: "≈ \$12.40
/// · you pay E£600.00" (the shop's charged), "You pay \$12.40" (charged in
/// theirs), or the shop's with why; null with the shop's currency only.
String? chargeLine(BuildContext context, CartQuote quote) {
  final l10n = context.l10n;
  final charge = quote.charge;
  if (charge != null && charge.inCustomerCurrency) {
    return l10n.youPayIn(charge.total);
  }
  final display = quote.display;
  final converted = display?.total ?? display?.subtotal;
  if (display == null || converted == null) return null;
  final total = charge?.total ?? quote.total ?? quote.subtotal;
  if (charge?.reason == 'gateway') {
    return '${l10n.approxPrice(converted)} · ${l10n.youPayShopCurrency(total, display.currency)}';
  }
  return l10n.youPayApprox(converted, total);
}
