import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/adaptive.dart';
import '../../core/widgets/contact.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../../core/widgets/digits.dart';
import '../../l10n/app_localizations.dart';
import '../content/content_photos.dart';
import '../content/more_details.dart';
import '../food/food_sheets.dart';
import '../orders/food_line_row.dart';
import '../studio/status_words.dart';
import '../studio/rating_card.dart';
import '../studio/studio_widgets.dart';
import 'market_screen.dart';

final complaintProvider = FutureProvider.autoDispose
    .family<ComplaintDetail, String>(
      (ref, id) =>
          ref.watch(apiProvider).complaint(ref.watch(appIdProvider), id),
    );

final marketOrderProvider = FutureProvider.autoDispose
    .family<MarketOrderDetail, String>(
      (ref, id) =>
          ref.watch(apiProvider).marketOrder(ref.watch(appIdProvider), id),
    );

/// Minor units from what the owner typed ("185" or "185.50").
int? minorUnits(String text) {
  final value = double.tryParse(typedAmount(text));
  if (value == null || value <= 0) return null;
  return (value * 100).round();
}

/// The list's "Refund ₺185.00": the complaint's refund decision with the
/// amount suggested, after asking.
Future<ComplaintDetail?> refundSuggested(
  BuildContext context,
  WidgetRef ref,
  Complaint complaint,
) async {
  final l10n = context.l10n;
  final amount = complaint.refundSuggested;
  if (amount == null) return null;
  final ok = await confirm(
    context,
    title: l10n.refundConfirmTitle(isolate(amount.formatted)),
    text: l10n.refundConfirmText,
    action: l10n.refundOf(isolate(amount.formatted)),
  );
  if (!ok || !context.mounted) return null;
  final api = ref.read(apiProvider);
  final appId = ref.read(appIdProvider);
  try {
    final detail = await api.complaint(appId, complaint.id);
    // The whole of what is left is `refund` (its amount fixed); less is
    // `partial_refund` with the amount.
    ComplaintDecision? option(String id) =>
        detail.decisions.where((d) => d.id == id).firstOrNull;
    final full = option('refund');
    final part = option('partial_refund');
    final whole = full != null && full.max?.amountCents == amount.amountCents;
    final decision = whole ? full : (part ?? full);
    if (decision == null) {
      if (context.mounted) showMessage(context, l10n.errorGeneric);
      return null;
    }
    final after = await api.decideComplaint(
      appId,
      complaint.id,
      decision: decision.id,
      amountCents: decision.needsAmount ? amount.amountCents : null,
      to: decision.to.firstOrNull,
    );
    if (context.mounted) {
      showMessage(
        context,
        l10n.decidedAs(
          complaintStatusLabel(
            context,
            after.complaint.status,
            after.complaint.statusLabel,
          ),
        ),
      );
    }
    return after;
  } on Object catch (e) {
    if (context.mounted) showError(context, e);
    return null;
  }
}

/// 125 A complaint: the order, what the customer, the vendor and support
/// wrote, a reply, and the decisions support may make.
class ComplaintScreen extends ConsumerStatefulWidget {
  const ComplaintScreen({super.key, required this.complaintId});

  final String complaintId;

  @override
  ConsumerState<ComplaintScreen> createState() => _ComplaintScreenState();
}

class _ComplaintScreenState extends ConsumerState<ComplaintScreen> {
  final _reply = TextEditingController();
  final _scroll = ScrollController();
  bool _busy = false;

  @override
  void dispose() {
    _reply.dispose();
    _scroll.dispose();
    super.dispose();
  }

  /// The reply just sent is the last thing on the page: shown.
  Future<void> _toEnd() async {
    await ref.read(complaintProvider(widget.complaintId).future);
    await WidgetsBinding.instance.endOfFrame;
    if (!mounted || !_scroll.hasClients) return;
    _scroll.jumpTo(_scroll.position.maxScrollExtent);
  }

  void _changed() {
    ref.invalidate(complaintProvider(widget.complaintId));
    ref.invalidate(moreItemProvider(('market-complaints', widget.complaintId)));
    detailChanged(context);
  }

  Future<void> _send() async {
    final text = _reply.text.trim();
    if (text.isEmpty) return;
    setState(() => _busy = true);
    try {
      await ref
          .read(apiProvider)
          .replyComplaint(ref.read(appIdProvider), widget.complaintId, text);
      if (!mounted) return;
      _reply.clear();
      showMessage(context, context.l10n.replySent);
      _changed();
      await _toEnd();
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _decide(ComplaintDetail detail, ComplaintDecision d) async {
    final answer = await showFootSheet<_Decided>(
      context,
      (sheet) => _DecisionForm(detail: detail, decision: d),
    );
    if (answer == null || !mounted) return;
    setState(() => _busy = true);
    try {
      final after = await ref
          .read(apiProvider)
          .decideComplaint(
            ref.read(appIdProvider),
            widget.complaintId,
            decision: d.id,
            amountCents: answer.cents,
            note: answer.note,
            to: answer.to,
            funder: answer.funder,
            shareWithVendor: answer.share,
          );
      if (!mounted) return;
      showMessage(
        context,
        context.l10n.decidedAs(
          complaintStatusLabel(
            context,
            after.complaint.status,
            after.complaint.statusLabel,
          ),
        ),
      );
      _changed();
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final c = context.yb;
    final value = ref.watch(complaintProvider(widget.complaintId));
    final detail = value.value;
    final open = detail?.complaint.waitingFor != null;
    return Scaffold(
      appBar: AppBar(
        title: Text(
          detail?.complaint.reference ?? detail?.complaint.orderReference ?? '',
        ),
      ),
      bottomNavigationBar: detail == null || !open
          ? null
          : FootPanel(
              gap: 10,
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  TextField(
                    controller: _reply,
                    minLines: 1,
                    maxLines: 4,
                    maxLength: 2000,
                    decoration: InputDecoration(
                      hintText: l10n.replyToCustomer,
                      counterText: '',
                      suffixIcon: IconButton(
                        tooltip: l10n.send,
                        icon: const DirectionalIcon(AppIcons.send),
                        onPressed: _busy ? null : _send,
                      ),
                    ),
                  ),
                  if (detail.decisions.isNotEmpty) ...[
                    const SizedBox(height: 10),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        for (final d in detail.decisions)
                          SmallButton(
                            label: d.label,
                            filled: d.needsAmount,
                            onPressed: _busy ? null : () => _decide(detail, d),
                          ),
                      ],
                    ),
                  ],
                ],
              ),
            ),
      body: AsyncBody(
        value: value,
        onRetry: () => ref.invalidate(complaintProvider(widget.complaintId)),
        builder: (d) {
          final k = d.complaint;
          final (label, tone) = complaintTag(context, k);
          return RefreshIndicator(
            onRefresh: () =>
                ref.refresh(complaintProvider(widget.complaintId).future),
            child: ListView(
              controller: _scroll,
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.fromLTRB(16, 4, 16, 24),
              children: [
                Box(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Tag(label, tone: tone),
                      const SizedBox(height: 8),
                      Text(
                        k.subject,
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        [
                          k.orderReference,
                          k.vendor.name,
                          k.customerName,
                          k.orderTotal.formatted,
                        ].map(isolate).join(' · '),
                        style: TextStyle(fontSize: 13, color: c.ink2),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        context.dateTime(k.createdAt),
                        style: TextStyle(fontSize: 13, color: c.ink2),
                      ),
                      _Said(complaint: k),
                      const SizedBox(height: 12),
                      ActionPill(
                        icon: AppIcons.orders,
                        label: l10n.openTheOrder,
                        onPressed: () =>
                            context.push(Paths.marketOrder(k.orderId)),
                      ),
                    ],
                  ),
                ),
                AllDetailsButton(
                  kind: 'market-complaints',
                  id: k.id,
                  onReturn: _changed,
                ),
                const SizedBox(height: 12),
                for (final m in d.messages)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: _Message(message: m),
                  ),
                if (d.decidedLabel != null) _Decision(detail: d),
              ],
            ),
          );
        },
      ),
    );
  }
}

/// What a decision asks for: how much, the words, where the money goes, who
/// pays for it and whether the place reads it.
typedef _Decided = ({
  int? cents,
  String note,
  String? to,
  String funder,
  bool share,
});

/// 315 What the customer wrote, whole, with their photos; its first words
/// from a server without the page of everything.
class _Said extends ConsumerWidget {
  const _Said({required this.complaint});

  final Complaint complaint;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final item = ref
        .watch(moreItemProvider(('market-complaints', complaint.id)))
        .value;
    final first = complaint.excerpt.endsWith('…')
        ? complaint.excerpt.substring(0, complaint.excerpt.length - 1)
        : complaint.excerpt;
    final whole = first.isEmpty
        ? null
        : item?.sections
              .map((s) => s.text)
              .whereType<String>()
              .where((t) => t.startsWith(first))
              .firstOrNull;
    final photos = item?.imageUrls ?? const <String>[];
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (first.isNotEmpty) ...[
          const SizedBox(height: 10),
          OwnText(
            whole ?? complaint.excerpt,
            style: const TextStyle(fontSize: 15, height: 1.45),
          ),
        ],
        if (photos.isNotEmpty) ...[
          const SizedBox(height: 12),
          ContentPhotos(urls: photos),
        ],
      ],
    );
  }
}

String _goesTo(AppLocalizations l10n, String to) => switch (to) {
  'payment' => l10n.toPayment,
  'wallet' => l10n.toWallet,
  'coupon' => l10n.toCoupon,
  _ => to,
};

/// 315 What was decided: how much, where it went and when.
class _Decision extends StatelessWidget {
  const _Decision({required this.detail});

  final ComplaintDetail detail;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final d = detail;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SectionTitle(l10n.decisionTitle, start: 4),
        Box(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                [
                  d.decidedLabel!,
                  if (d.decidedAmount != null)
                    isolate(d.decidedAmount!.formatted),
                ].join(' · '),
                style: const TextStyle(
                  fontSize: 15,
                  fontWeight: FontWeight.w700,
                ),
              ),
              Text(
                [
                  if (d.decidedTo != null) _goesTo(l10n, d.decidedTo!),
                  if (d.decidedAt != null) context.dateTime(d.decidedAt!),
                ].join(' · '),
                style: TextStyle(fontSize: 13, color: context.yb.ink2),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _Message extends StatelessWidget {
  const _Message({required this.message});

  final ComplaintMessage message;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final c = context.yb;
    final m = message;
    final support = m.from == 'support';
    final who = switch (m.from) {
      'customer' => l10n.fromCustomer,
      'vendor' => l10n.fromVendor,
      _ => l10n.fromSupport,
    };
    return Align(
      alignment: support
          ? AlignmentDirectional.centerEnd
          : AlignmentDirectional.centerStart,
      child: ConstrainedBox(
        constraints: BoxConstraints(
          maxWidth: MediaQuery.sizeOf(context).width * 0.82,
        ),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
          decoration: BoxDecoration(
            color: support ? c.ink : c.surface,
            borderRadius: BorderRadius.circular(16),
            border: support ? null : Border.all(color: c.line),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                support
                    ? '${isolate(m.name)} · ${context.dateTime(m.at)}'
                    : '${isolate(m.name)} · $who · ${context.dateTime(m.at)}',
                style: TextStyle(
                  fontSize: 12,
                  color: support ? c.onInk : c.ink2,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                m.text,
                style: TextStyle(
                  fontSize: 14,
                  color: support ? c.onInk : c.ink,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _DecisionForm extends StatefulWidget {
  const _DecisionForm({required this.detail, required this.decision});

  final ComplaintDetail detail;
  final ComplaintDecision decision;

  @override
  State<_DecisionForm> createState() => _DecisionFormState();
}

class _DecisionFormState extends State<_DecisionForm> {
  late final _amount = TextEditingController(
    text: widget.detail.complaint.refundSuggested?.major ?? '',
  );
  final _note = TextEditingController();
  late String? _to = widget.decision.to.firstOrNull;

  /// 315 Who pays for it in the place's statement: owner or vendor.
  String _funder = 'owner';
  bool _share = false;
  String? _error;
  String? _noteError;

  @override
  void dispose() {
    _amount.dispose();
    _note.dispose();
    super.dispose();
  }

  void _done() {
    final l10n = context.l10n;
    final d = widget.decision;
    int? cents;
    if (d.needsAmount) {
      cents = minorUnits(_amount.text);
      final max = d.max;
      if (cents == null || (max != null && cents > max.amountCents)) {
        setState(
          () => _error = max == null
              ? l10n.amountIn(widget.detail.complaint.orderTotal.currency)
              : l10n.enterAmountUpTo(isolate(max.formatted)),
        );
        return;
      }
    }
    // No refund: the customer reads why.
    if (d.needsNote && _note.text.trim().isEmpty) {
      setState(() => _noteError = l10n.writeWhy);
      return;
    }
    final _Decided decided = (
      cents: cents,
      note: _note.text,
      to: _to,
      funder: _funder,
      share: _share,
    );
    Navigator.pop(context, decided);
  }

  String _toLabel(String to) => _goesTo(context.l10n, to);

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final c = context.yb;
    final d = widget.decision;
    final currency = widget.detail.complaint.orderTotal.currency;
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          d.label,
          style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700),
        ),
        const SizedBox(height: 12),
        if (d.amount == 'fixed' && d.max != null) ...[
          Text(
            d.max!.formatted,
            style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w700),
          ),
          const SizedBox(height: 12),
        ],
        if (d.needsAmount) ...[
          TextField(
            controller: _amount,
            keyboardType: const TextInputType.numberWithOptions(decimal: true),
            inputFormatters: [
              FilteringTextInputFormatter.allow(RegExp(r'[0-9.,]')),
            ],
            decoration: InputDecoration(
              labelText: l10n.amountIn(currency),
              helperText: d.max == null
                  ? null
                  : l10n.upToAmount(isolate(d.max!.formatted)),
              errorText: _error,
            ),
          ),
          const SizedBox(height: 12),
        ],
        if (d.to.length > 1) ...[
          Text(l10n.moneyGoesTo, style: TextStyle(fontSize: 13, color: c.ink2)),
          const SizedBox(height: 6),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (final t in d.to)
                ChoiceChip(
                  label: Text(_toLabel(t)),
                  selected: t == _to,
                  onSelected: (_) => setState(() => _to = t),
                ),
            ],
          ),
          const SizedBox(height: 12),
        ],
        if (d.id != 'no_refund') ...[
          Text(
            l10n.whoPaysForIt,
            style: TextStyle(fontSize: 13, color: c.ink2),
          ),
          const SizedBox(height: 6),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (final (id, label) in [
                ('owner', l10n.you),
                ('vendor', l10n.thePlace),
              ])
                ChoiceChip(
                  key: ValueKey('funder-$id'),
                  label: Text(label),
                  selected: _funder == id,
                  onSelected: (_) => setState(() => _funder = id),
                ),
            ],
          ),
          const SizedBox(height: 12),
        ],
        SwitchListTile(
          key: const ValueKey('share-with-place'),
          contentPadding: EdgeInsets.zero,
          title: Text(l10n.shareWithPlace),
          value: _share,
          onChanged: (on) => setState(() => _share = on),
        ),
        TextField(
          controller: _note,
          maxLength: 500,
          decoration: InputDecoration(
            labelText: d.needsNote ? l10n.noteToCustomer : l10n.noteOptional,
            errorText: _noteError,
          ),
        ),
        const SizedBox(height: 8),
        BigButton(label: d.label, onPressed: _done),
      ],
    );
  }
}

/// 125 A marketplace order, read only: the vendor moves it.
/// 132 A marketplace order's money lines in the person's language.
String marketAmountLabel(BuildContext context, String kind) {
  final l10n = context.l10n;
  return switch (kind) {
    'items' => l10n.lineItems,
    'item_discounts' => l10n.lineItemDiscounts,
    'coupon' => l10n.lineCoupon,
    'club' => l10n.lineClub,
    'delivery' => l10n.lineDelivery,
    'delivery_discount' => l10n.lineDeliveryDiscount,
    'tax' => l10n.lineTax,
    'tip' => l10n.lineTip,
    'wallet' => l10n.lineWallet,
    'total' => l10n.totalLabel,
    _ => kind,
  };
}

String marketPaymentLabel(BuildContext context, String method) {
  final l10n = context.l10n;
  return switch (method) {
    'cash' => l10n.payCash,
    'card' => l10n.payCard,
    'apple_pay' => l10n.payApplePay,
    'google_pay' => l10n.payGooglePay,
    'wallet' => l10n.payWallet,
    _ => method,
  };
}

String marketPaymentStatus(BuildContext context, String status) {
  final l10n = context.l10n;
  return switch (status) {
    'unpaid' => l10n.payUnpaid,
    'paid' => l10n.payPaid,
    'partly_refunded' => l10n.payPartlyRefunded,
    'refunded' => l10n.payRefunded,
    _ => status,
  };
}

class MarketOrderScreen extends ConsumerWidget {
  const MarketOrderScreen({super.key, required this.orderId});

  final String orderId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final c = context.yb;
    final value = ref.watch(marketOrderProvider(orderId));
    final o = value.value?.order;
    return Scaffold(
      appBar: AppBar(
        title: Text(o?.reference ?? ''),
        actions: [
          if (o != null)
            Padding(
              padding: const EdgeInsetsDirectional.only(end: 16),
              child: Center(
                child: Tag(
                  marketStatusLabel(context, o.status, o.statusLabel),
                  tone: marketTone(o.status),
                  big: true,
                ),
              ),
            ),
        ],
      ),
      body: AsyncBody(
        value: value,
        onRetry: () => ref.invalidate(marketOrderProvider(orderId)),
        builder: (d) {
          final order = d.order;
          final customer = d.customer;
          const line = TextStyle(fontSize: 14);
          return ListView(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 24),
            children: [
              Box(
                radius: 18,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      context.l10n.foodRoute(
                        isolate(order.vendor.name),
                        isolate(order.customerName),
                      ),
                      style: const TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      [
                        order.fulfilment == 'pickup'
                            ? l10n.fulfilmentPickup
                            : l10n.fulfilmentDelivery,
                        if (order.deliveryBy != null)
                          switch (order.deliveryBy) {
                            'app' => l10n.deliveredByApp,
                            'vendor' => l10n.deliveredByPlace,
                            final who => l10n.deliveryBy(isolate(who!)),
                          },
                        context.dateTime(order.placedAt),
                      ].join(' · '),
                      style: TextStyle(fontSize: 13, color: c.ink2),
                    ),
                    if (d.scheduledFor != null)
                      Padding(
                        padding: const EdgeInsets.only(top: 4),
                        child: Text(
                          l10n.scheduledAt(context.dateTime(d.scheduledFor!)),
                          style: TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                            color: c.accentText,
                          ),
                        ),
                      ),
                  ],
                ),
              ),
              // 132 The customer: Call and WhatsApp, where it goes with the map.
              if (customer != null) ...[
                SectionTitle(l10n.customer),
                Box(
                  radius: 18,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      PersonCard(
                        name: customer.name,
                        phone: customer.phone,
                        note: customer.note == null
                            ? null
                            : '“${isolate(customer.note!)}”',
                      ),
                      if (customer.address.isNotEmpty ||
                          customer.lat != null) ...[
                        Divider(height: 28, color: c.line),
                        PlaceCard(
                          address: customer.address,
                          lat: customer.lat,
                          lng: customer.lng,
                          personName: customer.name,
                          personPhone: customer.phone,
                        ),
                      ],
                    ],
                  ),
                ),
              ],
              SectionTitle(l10n.items),
              Box(
                radius: 18,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    for (final l in d.lines) FoodLineRow(line: l),
                    Divider(color: c.line, height: 12),
                    for (final a in d.amounts)
                      Padding(
                        padding: const EdgeInsets.symmetric(vertical: 3),
                        child: Row(
                          children: [
                            Expanded(
                              child: Text(
                                marketAmountLabel(context, a.kind),
                                style: a.kind == 'total'
                                    ? const TextStyle(
                                        fontSize: 16,
                                        fontWeight: FontWeight.w700,
                                      )
                                    : line.copyWith(color: c.ink2),
                              ),
                            ),
                            Text(
                              isolate(a.amount.formatted),
                              style: a.kind == 'total'
                                  ? const TextStyle(
                                      fontSize: 16,
                                      fontWeight: FontWeight.w700,
                                    )
                                  : line.copyWith(color: c.ink2),
                            ),
                          ],
                        ),
                      ),
                    if (!d.amounts.any((a) => a.kind == 'total'))
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              l10n.totalLabel,
                              style: const TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ),
                          Text(
                            order.total.formatted,
                            style: const TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ],
                      ),
                    if (d.paymentMethod != null) ...[
                      const SizedBox(height: 8),
                      Text(
                        [
                          marketPaymentLabel(context, d.paymentMethod!),
                          if (d.paymentStatus != null)
                            marketPaymentStatus(context, d.paymentStatus!),
                          if (d.couponCode != null)
                            l10n.couponUsed(isolate(d.couponCode!)),
                        ].join(' · '),
                        style: TextStyle(fontSize: 13, color: c.ink2),
                      ),
                    ],
                  ],
                ),
              ),
              if (d.courier != null) ...[
                const SizedBox(height: 12),
                Box(
                  radius: 18,
                  child: Row(
                    children: [
                      Initials(initialsOf(d.courier!.name)),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              l10n.courierLabel,
                              style: TextStyle(fontSize: 12, color: c.ink2),
                            ),
                            Text(
                              d.courier!.name,
                              style: const TextStyle(
                                fontSize: 15,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ],
                        ),
                      ),
                      if (d.courier!.phone != null)
                        IconButton(
                          tooltip: l10n.call,
                          icon: const Icon(AppIcons.phone),
                          onPressed: () =>
                              callNumber(context, ref, d.courier!.phone),
                        ),
                    ],
                  ),
                ),
              ],
              if (d.timeline.isNotEmpty) ...[
                SectionTitle(l10n.historyTitle),
                TimelineList(entries: d.timeline, words: marketStatusLabel),
              ],
              // 132 The customer's rating, with the business's reply.
              if (d.rating != null) ...[
                SectionTitle(l10n.ratingCardTitle),
                RatingCard(source: 'market', id: d.order.id, rating: d.rating!),
              ],
              MoreDetails(kind: 'more-market-orders', id: order.id, version: d),
            ],
          );
        },
      ),
    );
  }
}
