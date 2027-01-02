import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/format/bidi.dart';
import '../../../core/format/dates.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/routing/paths.dart';
import '../../../core/services/external_links.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/web/web_page_screen.dart';
import '../../../core/widgets/common.dart';
import '../../chat/data/chat_api.dart';
import '../../store/screens/cart_screen.dart' show isOrderReceived;
import '../data/hs_providers.dart';
import '../hs_paths.dart';
import 'ask_sheet.dart';
import 'hs_widgets.dart';
import 'pro_sheet.dart';

/// 331 A request that is over: paying for it, saying how it went, its
/// warranty and a complaint; or that nobody came, and asking again.
class HsOverView extends ConsumerStatefulWidget {
  const HsOverView({
    super.key,
    required this.order,
    required this.onBack,
    required this.onChanged,
    required this.onAgain,
  });

  final HsOrder order;
  final VoidCallback onBack;
  final VoidCallback onChanged;
  final VoidCallback onAgain;

  @override
  ConsumerState<HsOverView> createState() => _HsOverViewState();
}

class _HsOverViewState extends ConsumerState<HsOverView> {
  final _words = TextEditingController();
  int _stars = 0;
  bool _busy = false;

  @override
  void dispose() {
    _words.dispose();
    super.dispose();
  }

  Future<void> _do(Future<void> Function() what) async {
    if (_busy) return;
    setState(() => _busy = true);
    try {
      await what();
    } on Object catch (e) {
      if (mounted) showMessage(context, friendlyError(e));
    } finally {
      if (mounted) {
        setState(() => _busy = false);
        widget.onChanged();
      }
    }
  }

  Future<void> _rate() => _do(() async {
    final words = _words.text.trim();
    await ref
        .read(hsApiProvider)
        .rate(widget.order.id, _stars, words.isEmpty ? null : words);
    if (mounted) showMessage(context, context.l10n.hsThanks);
  });

  Future<void> _pay() => _do(() async {
    final url = await ref.read(hsApiProvider).pay(widget.order.id);
    if (!mounted) return;
    await context.push<bool>(
      Paths.web,
      extra: WebPageArgs(
        url: url,
        title: context.l10n.checkout,
        completesOn: isOrderReceived,
      ),
    );
  });

  Future<void> _complain() async {
    final l10n = context.l10n;
    final sent = await showHsSheet<HsOrder>(
      context,
      (_) => HsTellSheet(
        title: l10n.hsComplain,
        hint: l10n.hsComplainHint,
        send: (text, photos) =>
            ref.read(hsApiProvider).complain(widget.order.id, text, photos),
      ),
    );
    if (sent == null || !mounted) return;
    showMessage(context, l10n.hsComplaintSent);
    widget.onChanged();
  }

  Future<void> _repair() async {
    final l10n = context.l10n;
    final made = await showHsSheet<HsOrder>(
      context,
      (_) => HsTellSheet(
        title: l10n.hsRepairAgain,
        hint: l10n.hsRepairHint,
        send: (text, photos) =>
            ref.read(hsApiProvider).repairAgain(widget.order.id, text, photos),
      ),
    );
    if (made == null || !mounted) return;
    widget.onChanged();
    await context.push(HsPaths.order(made.id));
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final order = widget.order;
    final pro = order.pro;
    final done = order.status == HsStatus.done;
    final phone = ref.watch(hsConfigProvider.select((c) => c.phone));
    final quiet = TextStyle(
      fontSize: 15.5,
      height: 1.45,
      color: p.textSecondary,
    );
    Widget box(List<Widget> children) => Container(
      width: double.infinity,
      margin: const EdgeInsets.only(top: 12),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: context.hsGrey,
        borderRadius: BorderRadius.circular(hsCard),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: children,
      ),
    );
    Widget line(IconData icon, String text, {VoidCallback? onTap}) => HsPress(
      onTap: onTap,
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 9),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            AppIcon(
              icon,
              size: 24,
              filled: true,
              color: onTap == null ? p.textSecondary : p.primary,
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Text(
                text,
                style: TextStyle(
                  fontSize: 16.5,
                  height: 1.45,
                  fontWeight: FontWeight.w600,
                  color: onTap == null ? context.hsInk : p.primary,
                ),
              ),
            ),
          ],
        ),
      ),
    );
    return Scaffold(
      body: ListView(
        padding: EdgeInsets.fromLTRB(
          16,
          MediaQuery.paddingOf(context).top + 4,
          16,
          endRoom(context, 24),
        ),
        children: [
          Align(
            alignment: AlignmentDirectional.centerStart,
            child: HsRound(
              icon: AppIcons.back,
              label: l10n.back,
              onTap: widget.onBack,
            ),
          ),
          const SizedBox(height: 18),
          if (pro != null) ...[
            Align(
              alignment: AlignmentDirectional.centerStart,
              child: HsPress(
                label: pro.name,
                onTap: () => showPro(context, pro),
                child: HsFace.of(pro, size: 96, radius: 34),
              ),
            ),
            const SizedBox(height: 14),
          ],
          Text(switch (order.status) {
            HsStatus.done when order.ratable => l10n.hsHowWas(
              pro?.name.split(' ').first ?? '',
            ),
            HsStatus.done => l10n.hsDone,
            HsStatus.expired => l10n.hsExpired,
            _ => l10n.hsCancelled,
          }, style: hsBig(context, 32)),
          const SizedBox(height: 4),
          Text(
            [?order.service?.name, order.problem, order.reference].join(' · '),
            style: quiet,
          ),
          if (order.ratable) ...[
            const SizedBox(height: 20),
            LayoutBuilder(
              builder: (context, box) {
                final round = ((box.maxWidth - 24) / 5).clamp(44.0, 58.0);
                return Directionality(
                  textDirection: TextDirection.ltr,
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      for (var n = 1; n <= 5; n++)
                        Semantics(
                          selected: n == _stars,
                          child: HsPress(
                            label: '$n',
                            onTap: () => setState(() => _stars = n),
                            child: AnimatedContainer(
                              duration: hsTime(context, 200),
                              width: round,
                              height: round,
                              alignment: Alignment.center,
                              decoration: BoxDecoration(
                                shape: BoxShape.circle,
                                color: n <= _stars ? p.primary : context.hsGrey,
                              ),
                              child: Text(
                                '$n',
                                textScaler: TextScaler.noScaling,
                                style: TextStyle(
                                  fontSize: 22,
                                  fontWeight: FontWeight.w700,
                                  color: n <= _stars
                                      ? p.onPrimary
                                      : context.hsInk,
                                ),
                              ),
                            ),
                          ),
                        ),
                    ],
                  ),
                );
              },
            ),
            AnimatedSize(
              duration: hsTime(context, 350),
              curve: hsEase,
              alignment: Alignment.topCenter,
              child: _stars == 0
                  ? const SizedBox(width: double.infinity)
                  : Padding(
                      padding: const EdgeInsets.only(top: 14),
                      child: Column(
                        children: [
                          HsField(
                            controller: _words,
                            hint: l10n.hsRateHint,
                            lines: 2,
                            maxLength: 500,
                          ),
                          const SizedBox(height: 10),
                          HsButton(
                            label: l10n.hsSendRating,
                            busy: _busy,
                            onTap: _rate,
                          ),
                        ],
                      ),
                    ),
            ),
          ],
          if (order.payable) ...[
            const SizedBox(height: 20),
            HsButton(
              label: l10n.hsPayNow(isolate(order.price!.formatted)),
              busy: _busy,
              onTap: _pay,
            ),
          ],
          if (!done) ...[
            const SizedBox(height: 22),
            HsButton(label: l10n.hsAskAgain, onTap: widget.onAgain),
          ],
          const SizedBox(height: 8),
          if (order.complaint case final complaint?)
            box([
              Text(
                complaint.reply == null
                    ? l10n.hsComplaintOpen
                    : l10n.hsComplaintReply,
                style: hsBig(context, 18),
              ),
              const SizedBox(height: 4),
              Text(complaint.reply ?? complaint.text, style: quiet),
            ]),
          if (done && order.warrantyUntil != null)
            box([
              Row(
                children: [
                  AppIcon(
                    HsIcons.shield,
                    size: 28,
                    filled: true,
                    color: order.warrantyOpen ? p.primary : p.textSecondary,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      order.warrantyOpen
                          ? l10n.hsWarrantyUntil(
                              isoDayLabel(
                                isoDate(order.warrantyUntil!.toLocal()),
                              ),
                            )
                          : l10n.hsWarrantyOver,
                      style: TextStyle(
                        fontSize: 17,
                        height: 1.35,
                        fontWeight: FontWeight.w700,
                        color: context.hsInk,
                      ),
                    ),
                  ),
                ],
              ),
              if (order.warrantyOpen) ...[
                const SizedBox(height: 14),
                HsButton(
                  label: l10n.hsRepairAgain,
                  color: context.hsInk,
                  ink: p.background,
                  onTap: _repair,
                ),
              ],
            ]),
          box([
            if (order.price case final price?)
              line(
                HsIcons.pay,
                '${isolate(price.formatted)} · ${order.warrantyOf != null
                    ? l10n.hsWarrantyJob
                    : order.paid
                    ? l10n.hsPaid
                    : order.payment == HsPayment.cash
                    ? l10n.hsCash
                    : l10n.hsNotPaid}',
              ),
            line(HsIcons.time, dayAndTime(order.at ?? order.createdAt)),
            if (order.place.address case final address? when address.isNotEmpty)
              line(HsIcons.place, [address, ?order.place.details].join('\n')),
            if (order.note case final note? when note.isNotEmpty)
              line(HsIcons.message, note),
            if (order.photos.isNotEmpty) ...[
              const SizedBox(height: 8),
              HsPhotos(order.photos),
            ],
          ]),
          const SizedBox(height: 8),
          if (done && order.complaint == null)
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 8),
              child: line(HsIcons.report, l10n.hsComplain, onTap: _complain),
            ),
          if (phone != null)
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 8),
              child: line(
                HsIcons.call,
                l10n.hsCallCompany,
                onTap: () => ref.read(openExternalProvider)('tel:$phone'),
              ),
            ),
        ],
      ),
    );
  }
}

/// Words and photos sent to the company or to whoever did the job.
class HsTellSheet extends ConsumerStatefulWidget {
  const HsTellSheet({
    super.key,
    required this.title,
    required this.hint,
    required this.send,
  });

  final String title;
  final String hint;
  final Future<HsOrder> Function(String text, List<String> photos) send;

  @override
  ConsumerState<HsTellSheet> createState() => _HsTellSheetState();
}

class _HsTellSheetState extends ConsumerState<HsTellSheet> {
  final _words = TextEditingController();
  final _photos = <ChatFile>[];
  bool _busy = false;
  String? _problem;

  @override
  void dispose() {
    _words.dispose();
    super.dispose();
  }

  Future<void> _send() async {
    setState(() {
      _busy = true;
      _problem = null;
    });
    try {
      final uploads = ref.read(hsUploadsProvider);
      final ids = [for (final f in _photos) await uploadChatFile(uploads, f)];
      final order = await widget.send(_words.text.trim(), ids);
      if (mounted) Navigator.of(context).pop(order);
    } on Object catch (e) {
      if (mounted) {
        setState(() {
          _busy = false;
          _problem = friendlyError(e);
        });
      }
    }
  }

  Future<void> _photo() async {
    final file = await pickHsPhoto(context, ProviderScope.containerOf(context));
    if (mounted && file != null) setState(() => _photos.add(file));
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          HsSheetHead(widget.title),
          const SizedBox(height: 10),
          HsField(
            controller: _words,
            hint: widget.hint,
            lines: 4,
            maxLength: 1000,
            autofocus: true,
            onChanged: (_) => setState(() {}),
          ),
          HsPress(
            onTap: _busy || _photos.length >= hsPhotosMost ? null : _photo,
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 14),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  AppIcon(
                    HsIcons.photo,
                    size: 24,
                    filled: true,
                    color: p.primary,
                  ),
                  const SizedBox(width: 8),
                  Text(
                    _photos.isEmpty
                        ? l10n.hsAddPhoto
                        : '${_photos.length}/$hsPhotosMost',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                      color: p.primary,
                    ),
                  ),
                ],
              ),
            ),
          ),
          if (_problem != null)
            Padding(
              padding: const EdgeInsets.fromLTRB(6, 0, 6, 12),
              child: Text(
                _problem!,
                style: TextStyle(fontSize: 15.5, color: p.danger),
              ),
            ),
          HsButton(
            label: l10n.send,
            busy: _busy,
            onTap: _words.text.trim().isEmpty ? null : _send,
          ),
        ],
      ),
    );
  }
}
