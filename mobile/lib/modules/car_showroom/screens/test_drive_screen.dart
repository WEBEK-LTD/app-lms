import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/format/dates.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../../../core/widgets/studio_screen_scope.dart';
import '../data/showroom_providers.dart';
import '../showroom_paths.dart';
import '../widgets/showroom_widgets.dart';
import 'car_screen.dart' show ltrTime;

/// 260 Booking a test drive: a day the showroom is open, a free time that
/// day, the phone and a note. The showroom confirms it.
class ShowroomTestDriveScreen extends ConsumerStatefulWidget {
  const ShowroomTestDriveScreen({super.key, required this.carId});

  final int carId;

  @override
  ConsumerState<ShowroomTestDriveScreen> createState() =>
      _ShowroomTestDriveScreenState();
}

class _ShowroomTestDriveScreenState
    extends ConsumerState<ShowroomTestDriveScreen> {
  late DateTime _day = _days.firstOrNull ?? _today;
  String? _time;
  final _note = TextEditingController();
  late final _phone = TextEditingController(text: showroomOwnPhone(ref));
  bool _busy = false;

  @override
  void dispose() {
    _note.dispose();
    _phone.dispose();
    super.dispose();
  }

  DateTime get _today {
    final now = DateTime.now();
    return DateTime(now.year, now.month, now.day);
  }

  /// The days the showroom is open, from today to the days ahead it books.
  List<DateTime> get _days {
    final config = ref.read(showroomConfigProvider);
    final ahead = config.testDrives?.daysAhead ?? 14;
    return [
      for (var i = 0; i <= ahead; i++)
        if (addDays(_today, i) case final day
            when !config.place.closedOn(day))
          day,
    ];
  }

  Future<void> _book() async {
    final l10n = context.l10n;
    final time = _time;
    if (time == null || _busy) return;
    if (!ref.read(authControllerProvider).isSignedIn) {
      showroomSignIn(context, ShowroomPaths.testDrive(widget.carId));
      return;
    }
    setState(() => _busy = true);
    try {
      final phone = _phone.text.trim();
      final note = _note.text.trim();
      final booked = await ref
          .read(showroomApiProvider)
          .bookTestDrive(
            carId: widget.carId,
            day: _day,
            time: time,
            phone: phone.isEmpty ? null : phone,
            note: note.isEmpty ? null : note,
          );
      ref.invalidate(showroomTestDrivesProvider);
      if (!mounted) return;
      showMessage(context, l10n.showroomTestDriveBooked);
      context.pushReplacement(ShowroomPaths.testDriveBooked(booked.id));
    } on ApiException catch (e) {
      if (mounted) {
        ref.invalidate(
          showroomSlotsProvider((car: widget.carId, day: _day)),
        );
        showMessage(context, e.message);
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final p = context.palette;
    final config = ref.watch(showroomConfigProvider);
    final drives = config.testDrives;
    final car = ref.watch(showroomCarProvider(widget.carId)).value;
    if (drives == null) {
      return Scaffold(
        appBar: studioBar(context, AppBar(leading: appBarBack(context))),
        body: MessageView(
          icon: ShowroomIcons.testDrive,
          title: l10n.showroomTestDrivesOff,
        ),
      );
    }
    final slots = ref.watch(
      showroomSlotsProvider((car: widget.carId, day: _day)),
    );
    final days = _days;
    return Scaffold(
      appBar: studioBar(
        context,
        AppBar(
          leading: appBarBack(context),
          title: Text(l10n.showroomBookTestDrive),
        ),
      ),
      body: ListView(
        padding: readablePadding(context, top: 8, bottom: 32),
        children: [
          if (car != null)
            Text(
              showroomCarName(car.car),
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w700,
                color: p.text,
              ),
            ),
          const SizedBox(height: 4),
          Text(
            drives.note?.trim().isNotEmpty == true
                ? drives.note!.trim()
                : l10n.showroomTestDriveIntro(drives.minutes),
            style: TextStyle(fontSize: 14, height: 1.4, color: p.textSecondary),
          ),
          ShowroomSection(
            title: l10n.showroomChooseDay,
            child: SizedBox(
              height: chipRowHeight(context),
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                itemCount: days.length,
                separatorBuilder: (_, _) => const SizedBox(width: 8),
                itemBuilder: (context, i) => PillChip(
                  label: chipWeekday(days[i]),
                  selected: days[i] == _day,
                  onTap: () => setState(() {
                    _day = days[i];
                    _time = null;
                  }),
                ),
              ),
            ),
          ),
          ShowroomSection(
            title: l10n.showroomChooseTime,
            child: switch (slots) {
              AsyncData(:final value) when value.slots.every((s) => !s.free) =>
                Text(
                  l10n.showroomNoTimesThatDay,
                  style: TextStyle(fontSize: 14, color: p.textSecondary),
                ),
              AsyncData(:final value) => Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (final slot in value.slots)
                    if (slot.free)
                      PillChip(
                        label: ltrTime(slot.time),
                        selected: slot.time == _time,
                        onTap: () => setState(() => _time = slot.time),
                      ),
                ],
              ),
              AsyncError(:final error) => ErrorView(
                error: error,
                onRetry: () => ref.invalidate(
                  showroomSlotsProvider((car: widget.carId, day: _day)),
                ),
              ),
              _ => const Padding(
                padding: EdgeInsets.all(24),
                child: Center(child: CircularProgressIndicator()),
              ),
            },
          ),
          ShowroomSection(
            title: l10n.showroomYourDetails,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                ShowroomPhoneField(controller: _phone),
                const SizedBox(height: 8),
                TextField(
                  controller: _note,
                  minLines: 1,
                  maxLines: 4,
                  maxLength: 500,
                  decoration: InputDecoration(labelText: l10n.showroomNoteHint),
                ),
              ],
            ),
          ),
        ],
      ),
      bottomNavigationBar: BottomActionBar(
        child: PrimaryButton(
          label: _time == null
              ? l10n.showroomChooseTime
              : l10n.showroomBookAt(shortDayLabel(_day), ltrTime(_time!)),
          icon: ShowroomIcons.testDrive,
          loading: _busy,
          onPressed: _time == null ? null : _book,
        ),
      ),
    );
  }
}
