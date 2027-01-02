import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/format/dates.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../../chat/data/chat_api.dart';
import '../../chat/data/chat_media.dart';
import '../data/hs_api.dart';
import '../data/hs_providers.dart';
import '../hs_paths.dart';
import 'hs_widgets.dart';

/// The pictures a professional can look at (docs/api/openapi.yaml), and the
/// most of each.
const hsPhotoTypes = {'image/jpeg', 'image/png', 'image/webp'};
const hsPhotoMax = 20 * 1024 * 1024;

/// The most photos sent with a request.
const hsPhotosMost = 5;

/// A photo from the phone; null when the person changed their mind, or when
/// it can't be sent (they are told).
Future<ChatFile?> pickHsPhoto(
  BuildContext context,
  ProviderContainer container,
) async {
  final l10n = context.l10n;
  final source = await showHsSheet<ChatPickSource>(
    context,
    (_) => HsChoices(
      title: l10n.hsAddPhoto,
      choices: [
        (l10n.hsCamera, ChatPickSource.camera),
        (l10n.hsGallery, ChatPickSource.gallery),
      ],
    ),
  );
  if (source == null) return null;
  final picked = await container.read(chatPickerProvider).pick(source);
  if (picked == null) return null;
  if (picked case ChatPicked(:final file)
      when hsPhotoTypes.contains(file.type) && file.size <= hsPhotoMax) {
    return file;
  }
  if (context.mounted) showMessage(context, l10n.showroomPhotoType);
  return null;
}

/// 331 Asks for [service]: one tap on what is wrong sends it to the nearest
/// professionals ([pro] first, when asked for by name). Without an address
/// yet, it is set on the way.
Future<void> askFor(
  BuildContext context,
  HsService service, {
  HsPro? pro,
}) async {
  final container = ProviderScope.containerOf(context, listen: false);
  final asked = await showHsSheet<_Asked>(
    context,
    (_) => _AskSheet(service: service, pro: pro),
  );
  if (asked == null || !context.mounted) return;
  if (container.read(hsPlaceProvider) == null) {
    final set = await context.push<bool>(HsPaths.address);
    if (set != true || !context.mounted) return;
  }
  container
      .read(hsDraftProvider.notifier)
      .set(
        HsDraft(
          service: service,
          problem: asked.problem,
          place: container.read(hsPlaceProvider)!,
          photos: asked.photos,
          at: asked.at,
          pro: pro,
          payment: asked.payment,
        ),
      );
  await context.push(HsPaths.send);
}

typedef _Asked = ({
  String problem,
  List<ChatFile> photos,
  DateTime? at,
  HsPayment payment,
});

/// A question with its answers as large buttons.
class HsChoices<T> extends StatelessWidget {
  const HsChoices({super.key, required this.title, required this.choices});

  final String title;
  final List<(String, T)> choices;

  @override
  Widget build(BuildContext context) => SingleChildScrollView(
    padding: const EdgeInsets.all(16),
    child: Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        HsSheetHead(title),
        for (final (label, value) in choices)
          HsChoice(label: label, onTap: () => Navigator.of(context).pop(value)),
      ],
    ),
  );
}

class HsChoice extends StatelessWidget {
  const HsChoice({
    super.key,
    required this.label,
    required this.onTap,
    this.on = false,
  });

  final String label;
  final VoidCallback? onTap;
  final bool on;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Padding(
      padding: const EdgeInsets.only(top: 8),
      child: HsPress(
        onTap: onTap,
        child: AnimatedContainer(
          duration: hsTime(context, 200),
          width: double.infinity,
          constraints: const BoxConstraints(minHeight: 60),
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
          alignment: AlignmentDirectional.centerStart,
          decoration: BoxDecoration(
            color: on ? p.primary : context.hsGrey,
            borderRadius: BorderRadius.circular(30),
          ),
          child: Text(
            label,
            style: TextStyle(
              fontSize: 18,
              height: 1.35,
              fontWeight: FontWeight.w600,
              color: on ? p.onPrimary : context.hsInk,
            ),
          ),
        ),
      ),
    );
  }
}

class _AskSheet extends ConsumerStatefulWidget {
  const _AskSheet({required this.service, this.pro});

  final HsService service;
  final HsPro? pro;

  @override
  ConsumerState<_AskSheet> createState() => _AskSheetState();
}

class _AskSheetState extends ConsumerState<_AskSheet> {
  final _other = TextEditingController();
  final _photos = <ChatFile>[];
  DateTime? _at;
  late HsPayment _payment = ref.read(hsConfigProvider).cash
      ? HsPayment.cash
      : HsPayment.card;
  late bool _writing = widget.service.problems.isEmpty;
  String? _chosen;

  @override
  void dispose() {
    _other.dispose();
    super.dispose();
  }

  Future<void> _send(String problem) async {
    if (_chosen != null) return;
    setState(() => _chosen = problem);
    // The tap is seen before the sheet goes.
    await Future<void>.delayed(hsTime(context, 220));
    if (!mounted) return;
    Navigator.of(context).pop<_Asked>((
      problem: problem,
      photos: [..._photos],
      at: _at,
      payment: _payment,
    ));
  }

  Future<void> _photo() async {
    final file = await pickHsPhoto(context, ProviderScope.containerOf(context));
    if (mounted && file != null) setState(() => _photos.add(file));
  }

  Future<void> _when() async {
    final chosen = await showHsSheet<({DateTime? at})>(
      context,
      (_) => HsWhenSheet(at: _at),
    );
    if (mounted && chosen != null) setState(() => _at = chosen.at);
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final config = ref.watch(hsConfigProvider);
    Widget option(IconData icon, String label, VoidCallback? onTap) => HsPress(
      onTap: onTap,
      child: ConstrainedBox(
        constraints: const BoxConstraints(minHeight: 48),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            AppIcon(icon, size: 24, filled: true, color: p.primary),
            const SizedBox(width: 8),
            Flexible(
              child: Text(
                label,
                style: TextStyle(
                  fontSize: 16,
                  height: 1.3,
                  fontWeight: FontWeight.w600,
                  color: p.primary,
                ),
              ),
            ),
          ],
        ),
      ),
    );
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          HsSheetHead(l10n.hsWhatProblem),
          if (widget.pro case final pro?)
            Padding(
              padding: const EdgeInsets.fromLTRB(6, 2, 6, 6),
              child: Row(
                children: [
                  HsFace.of(pro, size: 34, radius: 12),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      l10n.hsFirstTo(pro.name),
                      style: TextStyle(fontSize: 15.5, color: p.textSecondary),
                    ),
                  ),
                ],
              ),
            ),
          if (!_writing) ...[
            for (final problem in widget.service.problems)
              HsChoice(
                label: problem,
                on: _chosen == problem,
                onTap: () => _send(problem),
              ),
            HsChoice(
              label: l10n.hsOtherProblem,
              onTap: () => setState(() => _writing = true),
            ),
          ] else ...[
            const SizedBox(height: 8),
            HsField(
              controller: _other,
              hint: l10n.hsDescribe,
              lines: 3,
              maxLength: 200,
              autofocus: true,
              onChanged: (_) => setState(() {}),
            ),
            const SizedBox(height: 10),
            HsButton(
              label: l10n.hsSend,
              busy: _chosen != null,
              onTap: _other.text.trim().isEmpty
                  ? null
                  : () => _send(_other.text.trim()),
            ),
          ],
          const SizedBox(height: 8),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 6),
            child: Wrap(
              spacing: 22,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                option(
                  HsIcons.photo,
                  _photos.isEmpty
                      ? l10n.hsAddPhoto
                      : '${_photos.length}/$hsPhotosMost',
                  _photos.length < hsPhotosMost ? _photo : null,
                ),
                option(
                  HsIcons.time,
                  _at == null ? l10n.hsNow : dayAndTime(_at!),
                  _when,
                ),
                if (config.cash && config.card)
                  option(
                    HsIcons.pay,
                    _payment == HsPayment.cash ? l10n.hsCash : l10n.hsCard,
                    () => setState(
                      () => _payment = _payment == HsPayment.cash
                          ? HsPayment.card
                          : HsPayment.cash,
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// When the professional should come: now, or a day and an hour of the next
/// two weeks.
class HsWhenSheet extends StatefulWidget {
  const HsWhenSheet({super.key, this.at});

  final DateTime? at;

  @override
  State<HsWhenSheet> createState() => _HsWhenSheetState();
}

class _HsWhenSheetState extends State<HsWhenSheet> {
  late final _today = DateUtils.dateOnly(DateTime.now());
  late DateTime _day = DateUtils.dateOnly(widget.at ?? _today);

  Widget _chips(List<(String, bool, VoidCallback)> chips) {
    final p = context.palette;
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Row(
        children: [
          for (final (label, on, tap) in chips)
            Padding(
              padding: const EdgeInsetsDirectional.only(end: 8),
              child: Semantics(
                selected: on,
                child: HsPress(
                  onTap: tap,
                  child: AnimatedContainer(
                    duration: hsTime(context, 200),
                    constraints: const BoxConstraints(
                      minHeight: 52,
                      minWidth: 72,
                    ),
                    alignment: Alignment.center,
                    padding: const EdgeInsets.symmetric(horizontal: 18),
                    decoration: BoxDecoration(
                      color: on ? context.hsInk : context.hsGrey,
                      borderRadius: BorderRadius.circular(26),
                    ),
                    child: Text(
                      label,
                      style: TextStyle(
                        fontSize: 16.5,
                        fontWeight: FontWeight.w600,
                        color: on ? p.background : context.hsInk,
                      ),
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final now = DateTime.now();
    final hours = [
      for (var h = 7; h <= 22; h++)
        if (DateTime(
          _day.year,
          _day.month,
          _day.day,
          h,
        ).isAfter(now.add(const Duration(minutes: 30))))
          DateTime(_day.year, _day.month, _day.day, h),
    ];
    return SingleChildScrollView(
      padding: const EdgeInsets.symmetric(vertical: 16),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Column(
              children: [
                HsSheetHead(context.l10n.hsWhen),
                HsChoice(
                  label: context.l10n.hsNow,
                  on: widget.at == null,
                  onTap: () => Navigator.of(context).pop((at: null)),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          _chips([
            for (var i = 0; i < 14; i++)
              if (DateUtils.addDaysToDate(_today, i) case final day)
                (
                  shortDayLabel(day),
                  day == _day,
                  () => setState(() => _day = day),
                ),
          ]),
          const SizedBox(height: 10),
          if (hours.isNotEmpty)
            _chips([
              for (final hour in hours)
                (
                  clockTime(hour),
                  hour == widget.at,
                  () => Navigator.of(context).pop((at: hour)),
                ),
            ])
          else
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 14),
              child: Text(
                context.l10n.hsDayOver,
                style: TextStyle(
                  fontSize: 16,
                  color: context.palette.textSecondary,
                ),
              ),
            ),
        ],
      ),
    );
  }
}
