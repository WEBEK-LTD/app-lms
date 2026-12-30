import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/format/dates.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../data/realty_api.dart';
import '../realty_paths.dart';
import '../widgets/realty_widgets.dart';

/// 310 Booking a visit: the day, the time, a word to the office; then what
/// was booked.
class RealtyVisitScreen extends ConsumerStatefulWidget {
  const RealtyVisitScreen({super.key, this.unit, this.project});

  final int? unit;
  final int? project;

  @override
  ConsumerState<RealtyVisitScreen> createState() => _RealtyVisitScreenState();
}

class _RealtyVisitScreenState extends ConsumerState<RealtyVisitScreen> {
  String? _date;
  String? _time;
  final _note = TextEditingController();
  bool _busy = false;
  RealtyVisit? _booked;

  @override
  void dispose() {
    _note.dispose();
    super.dispose();
  }

  Future<void> _book(String date) async {
    final time = _time;
    if (time == null || _busy) return;
    setState(() => _busy = true);
    try {
      final booked = await ref
          .read(realtyApiProvider)
          .book(
            date: date,
            time: time,
            unit: widget.unit,
            project: widget.unit == null ? widget.project : null,
            note: _note.text.trim().isEmpty ? null : _note.text.trim(),
          );
      ref.invalidate(realtyMineProvider);
      if (!mounted) return;
      HapticFeedback.mediumImpact();
      setState(() => _booked = booked);
    } on ApiException catch (e) {
      if (!mounted) return;
      // Its time may be gone: the times as they are now.
      ref.invalidate(realtyDaysProvider);
      showMessage(context, e.message);
      setState(() => _time = null);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final booked = _booked;
    if (booked != null) return _Booked(visit: booked);
    final p = context.palette;
    final days = ref.watch(realtyDaysProvider);
    final list = days.value ?? const <RealtyDay>[];
    final day =
        list.where((d) => d.date == _date).firstOrNull ?? list.firstOrNull;
    return Scaffold(
      appBar: AppBar(leading: appBarBack(context)),
      body: Column(
        children: [
          Expanded(
            child: switch (days) {
              AsyncError(:final error) => ErrorView(
                error: error,
                onRetry: () => ref.invalidate(realtyDaysProvider),
              ),
              AsyncData() when day == null => MessageView(
                icon: RealtyIcons.visit,
                title: l10n.realtyBookVisit,
                message: l10n.realtyNoSlots,
              ),
              AsyncData() => ListView(
                padding: const EdgeInsets.only(bottom: 24),
                children: [
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    child: Text(
                      l10n.realtyBookVisit,
                      style: TextStyle(
                        fontSize: 32,
                        height: 1.2,
                        fontWeight: FontWeight.w700,
                        color: p.text,
                      ),
                    ),
                  ),
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    child: RealtyHeading(l10n.realtyChooseDay, top: 22),
                  ),
                  ChipRow(
                    children: [
                      for (final d in list)
                        _DayTile(
                          day: parseIsoDate(d.date) ?? DateTime.now(),
                          selected: d.date == day!.date,
                          onTap: () => setState(() {
                            _date = d.date;
                            _time = null;
                          }),
                        ),
                    ],
                  ),
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        RealtyHeading(l10n.realtyChooseTime),
                        Wrap(
                          spacing: 10,
                          runSpacing: 10,
                          children: [
                            for (final s in day!.slots)
                              CalmChip(
                                label: s.time,
                                selected: s.time == _time,
                                onTap: s.free
                                    ? () => setState(() => _time = s.time)
                                    : null,
                              ),
                          ],
                        ),
                        const SizedBox(height: 30),
                        TextField(
                          controller: _note,
                          minLines: 2,
                          maxLines: 5,
                          maxLength: 1000,
                          decoration: InputDecoration(
                            hintText: l10n.realtyNote,
                            counterText: '',
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              _ => const LoadingView(),
            },
          ),
          if (day != null)
            BottomActionBar(
              child: PrimaryButton(
                label: l10n.realtyBookVisit,
                loading: _busy,
                onPressed: _time == null ? null : () => _book(day.date),
              ),
            ),
        ],
      ),
    );
  }
}

class _DayTile extends StatelessWidget {
  const _DayTile({
    required this.day,
    required this.selected,
    required this.onTap,
  });

  final DateTime day;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final ink = selected ? p.onPrimary : p.text;
    return Semantics(
      button: true,
      selected: selected,
      label: dayLabel(day),
      excludeSemantics: true,
      child: Material(
        color: selected ? p.primary : p.surface,
        borderRadius: BorderRadius.circular(24),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: Container(
            constraints: const BoxConstraints(minWidth: 78),
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 14),
            child: Column(
              children: [
                Text(
                  shortWeekday(day),
                  style: TextStyle(
                    fontSize: 14,
                    color: ink.withValues(alpha: 0.75),
                  ),
                ),
                Text(
                  '${day.day}',
                  style: TextStyle(
                    fontSize: 26,
                    height: 1.2,
                    fontWeight: FontWeight.w700,
                    color: ink,
                  ),
                ),
                Text(
                  shortMonth(day),
                  style: TextStyle(
                    fontSize: 14,
                    color: ink.withValues(alpha: 0.75),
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

/// The visit that was booked.
class _Booked extends StatelessWidget {
  const _Booked({required this.visit});

  final RealtyVisit visit;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(22),
            child: RiseIn(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 460),
                child: Container(
                  padding: const EdgeInsets.fromLTRB(26, 34, 26, 26),
                  decoration: BoxDecoration(
                    color: p.surface,
                    borderRadius: BorderRadius.circular(realtyPanel),
                  ),
                  child: Column(
                    children: [
                      Container(
                        width: 84,
                        height: 84,
                        decoration: BoxDecoration(
                          color: p.primarySoft,
                          shape: BoxShape.circle,
                        ),
                        child: Center(
                          child: AppIcon(
                            AppIcons.check,
                            size: 42,
                            color: p.onPrimarySoft,
                          ),
                        ),
                      ),
                      const SizedBox(height: 22),
                      Text(
                        l10n.realtyVisitBooked,
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          fontSize: 28,
                          height: 1.2,
                          fontWeight: FontWeight.w700,
                          color: p.text,
                        ),
                      ),
                      const SizedBox(height: 14),
                      Text(
                        '${dayLabel(visit.at)}\n${clock(visit.at)}',
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          fontSize: 20,
                          height: 1.5,
                          fontWeight: FontWeight.w700,
                          color: p.text,
                        ),
                      ),
                      if (visit.what.isNotEmpty)
                        Text(
                          visit.what,
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            fontSize: 16,
                            color: p.textSecondary,
                          ),
                        ),
                      const SizedBox(height: 14),
                      Text(
                        l10n.realtyVisitBookedText,
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          fontSize: 16,
                          height: 1.5,
                          color: p.textSecondary,
                        ),
                      ),
                      const SizedBox(height: 26),
                      PrimaryButton(
                        label: l10n.done,
                        onPressed: () => context.canPop()
                            ? context.pop()
                            : context.go(RealtyPaths.home),
                      ),
                    ],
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

/// "14:30".
String clock(DateTime at) =>
    '${'${at.hour}'.padLeft(2, '0')}:${'${at.minute}'.padLeft(2, '0')}';
