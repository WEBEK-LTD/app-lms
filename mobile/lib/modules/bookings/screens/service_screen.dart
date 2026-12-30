import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/format/dates.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/providers.dart';
import '../../../core/routing/paths.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../../lms/lesson/content/html_content.dart';
import '../data/bookings_providers.dart';
import '../widgets/booking_widgets.dart';
import '../widgets/intake_form.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/l10n/vertical_wording.dart';
import '../../../core/services/review_prompt.dart';
import '../../../core/services/share_links.dart';
import '../../../core/format/bidi.dart';

/// The `slot_taken` error: someone booked the time first.
const slotTaken = 'slot_taken';

/// A service: what it is, who provides it, its free times and booking.
class ServiceScreen extends ConsumerWidget {
  const ServiceScreen({super.key, required this.serviceId, this.today});

  final int serviceId;

  /// The first day to show. Defaults to today; tests pass a fixed day.
  final DateTime? today;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final service = ref.watch(serviceProvider(serviceId));
    return switch (service) {
      AsyncData(:final value) => _ServiceView(service: value, today: today),
      AsyncError(:final error) => Scaffold(
        appBar: AppBar(leading: const AppBarBackButton()),
        body: ErrorView(
          error: error,
          onRetry: () => ref.invalidate(serviceProvider(serviceId)),
        ),
      ),
      _ => Scaffold(
        appBar: AppBar(leading: const AppBarBackButton()),
        body: SkeletonDetail(label: context.l10n.loadingService),
      ),
    };
  }
}

class _ServiceView extends ConsumerStatefulWidget {
  const _ServiceView({required this.service, this.today});

  final ServiceDetail service;
  final DateTime? today;

  @override
  ConsumerState<_ServiceView> createState() => _ServiceViewState();
}

class _ServiceViewState extends ConsumerState<_ServiceView> {
  late final DateTime _today;
  late DateTime _weekStart;
  int? _staffId;

  /// Whether the picture has scrolled away: the bar then shows the name.
  bool _collapsed = false;
  String? _day;
  TimeSlot? _slot;

  /// 21 The intake form's answers, kept if the time is taken meanwhile.
  Map<String, String> _answers = const {};

  ServiceDetail get _service => widget.service;

  @override
  void initState() {
    super.initState();
    final now = widget.today ?? DateTime.now();
    _today = DateTime(now.year, now.month, now.day);
    _weekStart = _today;
  }

  BookingsConfig? get _rules => ref.read(appConfigProvider).bookings;

  /// The last day customers can book.
  DateTime get _lastDay => addDays(_today, (_rules?.maxDaysAhead ?? 60) - 1);

  bool get _canGoBack => _weekStart.isAfter(_today);
  bool get _canGoForward => !addDays(_weekStart, 7).isAfter(_lastDay);

  void _moveWeek(int weeks) => setState(() {
    _weekStart = addDays(_weekStart, 7 * weeks);
    if (_weekStart.isBefore(_today)) _weekStart = _today;
    _day = null;
    _slot = null;
  });

  void _chooseStaff(int? id) => setState(() {
    _staffId = id;
    _slot = null;
  });

  AvailabilityQuery get _query =>
      (service: _service.id, staff: _staffId, from: isoDate(_weekStart));

  StaffMember? get _staff =>
      _service.staff.where((s) => s.id == _staffId).firstOrNull;

  BookingPrice get _price => _staff?.price ?? _service.summary.price;

  Future<void> _book() async {
    final slot = _slot;
    if (slot == null) return;
    if (!ref.read(authControllerProvider).isSignedIn) {
      context.push(
        Uri(
          path: Paths.signIn,
          queryParameters: {'from': Paths.service(_service.id)},
        ).toString(),
      );
      return;
    }
    // 21 The business's questions come before confirming.
    final fields = _rules?.intakeFields ?? const <IntakeField>[];
    Map<String, String>? answers;
    if (fields.isNotEmpty) {
      answers = await IntakeFormScreen.open(
        context,
        fields: fields,
        business: ref.read(appConfigProvider).site.name,
        initial: _answers,
      );
      if (!mounted || answers == null) return;
      _answers = answers;
    }
    if (!mounted) return;
    final result = await showModalBottomSheet<Object>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (_) => _ConfirmSheet(
        service: _service,
        slot: slot,
        staff: _staff,
        price: _price,
        notes: _rules?.notes ?? false,
        when: _whenLabel(slot),
        answers: answers,
      ),
    );
    if (!mounted || result == null) return;
    if (result is Appointment) {
      _answers = const {};
      invalidateAppointments(ref);
      showMessage(context, context.words.appointmentBooked);
      context.pushReplacement(Paths.appointment(result.id));
    } else if (result == slotTaken) {
      setState(() => _slot = null);
      ref.invalidate(availabilityProvider(_query));
      showMessage(context, context.l10n.slotTaken);
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final service = _service;
    final staffChoice =
        (_rules?.staffChoice ?? true) && service.staff.length > 1;
    final availability = ref.watch(availabilityProvider(_query));

    final hasImage = service.summary.imageUrl != null;
    return Scaffold(
      backgroundColor: p.surface,
      body: NotificationListener<ScrollUpdateNotification>(
        onNotification: (n) {
          final collapsed =
              !hasImage || n.metrics.pixels > 220 - kToolbarHeight - 24;
          if (n.depth == 0 && collapsed != _collapsed) {
            setState(() => _collapsed = collapsed);
          }
          return false;
        },
        child: CustomScrollView(
          slivers: [
            SliverAppBar(
              pinned: true,
              expandedHeight: hasImage ? 220 : null,
              backgroundColor: p.surface,
              leading: const AppBarBackButton(),
              // 46 A link that opens the service in the app.
              actions: [
                Padding(
                  padding: const EdgeInsetsDirectional.only(end: 14),
                  child: ShareLinkButton(
                    kind: 'service',
                    id: service.id,
                    title: service.name,
                  ),
                ),
              ],
              title: AnimatedOpacity(
                opacity: _collapsed || !hasImage ? 1 : 0,
                duration: const Duration(milliseconds: 160),
                child: Text(
                  service.name,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: Theme.of(context).textTheme.titleMedium,
                ),
              ),
              flexibleSpace: service.summary.imageUrl == null
                  ? null
                  : FlexibleSpaceBar(
                      background: Stack(
                        fit: StackFit.expand,
                        children: [
                          AppNetworkImage(
                            url: service.summary.imageUrl,
                            seed: service.id,
                          ),
                          const HeroScrim(),
                        ],
                      ),
                    ),
            ),
            SliverPadding(
              padding: readablePadding(context, top: 12, bottom: 24),
              sliver: SliverList.list(
                children: [
                  Semantics(
                    header: true,
                    child: Text(
                      service.name,
                      style: TextStyle(
                        fontSize: 22,
                        fontWeight: FontWeight.w800,
                        height: 1.3,
                        color: p.text,
                      ),
                    ),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    serviceFacts(service.summary, price: _price),
                    style: TextStyle(fontSize: 15, color: p.textSecondary),
                  ),
                  if (service.descriptionHtml.trim().isNotEmpty) ...[
                    const SizedBox(height: 12),
                    HtmlContent(html: service.descriptionHtml),
                  ],
                  if (staffChoice) ...[
                    const SizedBox(height: 22),
                    SectionHeader(title: context.words.staffHeading),
                    const SizedBox(height: 10),
                    _StaffPicker(
                      staff: service.staff,
                      selected: _staffId,
                      onChanged: _chooseStaff,
                    ),
                  ],
                  // 21 The chosen doctor's profile; the only one's when there's no choice.
                  if (_profiled(staffChoice) case final staff?) ...[
                    const SizedBox(height: 14),
                    _ProfileCard(staff: staff),
                  ],
                  const SizedBox(height: 22),
                  SectionHeader(title: context.l10n.chooseTime),
                  const SizedBox(height: 6),
                  _WeekBar(
                    start: _weekStart,
                    onBack: _canGoBack ? () => _moveWeek(-1) : null,
                    onForward: _canGoForward ? () => _moveWeek(1) : null,
                  ),
                  const SizedBox(height: 8),
                  switch (availability) {
                    AsyncData(:final value) => _times(value),
                    AsyncError(:final error) => Padding(
                      padding: const EdgeInsets.symmetric(vertical: 24),
                      child: ErrorView(
                        error: error,
                        onRetry: () =>
                            ref.invalidate(availabilityProvider(_query)),
                      ),
                    ),
                    _ => Padding(
                      padding: EdgeInsets.symmetric(vertical: 32),
                      child: LoadingView(label: context.l10n.findingTimes),
                    ),
                  },
                ],
              ),
            ),
          ],
        ),
      ),
      bottomNavigationBar: BottomActionBar(
        child: _slot == null
            ? PrimaryButton(label: context.l10n.chooseTime, onPressed: null)
            : PrimaryButton(
                label: context.l10n.bookSlot(_slotLabel(_slot!)),
                icon: AppIcons.book,
                onPressed: _book,
              ),
      ),
    );
  }

  /// The staff member whose profile shows: the chosen one, or the only one.
  StaffMember? _profiled(bool staffChoice) {
    final staff = staffChoice
        ? _staff
        : (_service.staff.length == 1 ? _service.staff.first : null);
    return staff != null && staff.hasProfile ? staff : null;
  }

  String _whenLabel(TimeSlot slot) {
    final day = _day == null ? null : parseIsoDate(_day!);
    return day == null
        ? slot.localTime
        : currentL10n.dayAtTime(dayLabel(day), slot.localTime);
  }

  String _slotLabel(TimeSlot slot) {
    final day = _day == null ? null : parseIsoDate(_day!);
    return day == null
        ? slot.localTime
        : '${shortDayLabel(day)}, ${slot.localTime}';
  }

  Widget _times(Availability availability) {
    final p = context.palette;
    final days = availability.days;
    if (days.isEmpty || days.every((d) => d.slots.isEmpty)) {
      return Padding(
        padding: const EdgeInsets.symmetric(vertical: 16),
        child: MessageView(
          icon: AppIcons.calendar,
          title: context.l10n.noTimesThisWeek,
          message: _staff == null ? null : context.l10n.tryAnotherWeek,
          actionLabel: _canGoForward ? context.l10n.nextWeek : null,
          onAction: _canGoForward ? () => _moveWeek(1) : null,
          compact: true,
        ),
      );
    }
    final selected =
        days.where((d) => d.date == _day).firstOrNull ??
        days.firstWhere((d) => d.slots.isNotEmpty);
    final slots = selected.slots;
    // Times are the business's; say so when the phone is somewhere else.
    final elsewhere = slots.isNotEmpty && !_sameClock(slots.first);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _DayStrip(
          days: days,
          selected: selected.date,
          onChanged: (date) => setState(() {
            _day = date;
            _slot = null;
          }),
        ),
        const SizedBox(height: 16),
        if (slots.isEmpty)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 12),
            child: Text(
              context.l10n.noTimesThisDay,
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 14, color: p.textSecondary),
            ),
          )
        else
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (final slot in slots)
                PillChip(
                  label: slot.localTime,
                  selected: _slot?.start == slot.start,
                  onTap: () => setState(() {
                    _day = selected.date;
                    _slot = _slot?.start == slot.start ? null : slot;
                  }),
                ),
            ],
          ),
        if (elsewhere) ...[
          const SizedBox(height: 12),
          Text(
            context.l10n.timesIn(isolate(zoneName(availability.timezone))),
            style: TextStyle(fontSize: 13, color: p.textSecondary),
          ),
        ],
      ],
    );
  }

  static bool _sameClock(TimeSlot slot) {
    final local = slot.start.toLocal();
    final clock =
        '${local.hour.toString().padLeft(2, '0')}:'
        '${local.minute.toString().padLeft(2, '0')}';
    return clock == slot.localTime;
  }
}

class _StaffPicker extends StatelessWidget {
  const _StaffPicker({
    required this.staff,
    required this.selected,
    required this.onChanged,
  });

  final List<StaffMember> staff;
  final int? selected;
  final ValueChanged<int?> onChanged;

  @override
  Widget build(BuildContext context) {
    final scale = MediaQuery.textScalerOf(context);
    return SizedBox(
      height: 64 + scale.scale(40),
      child: ListView(
        scrollDirection: Axis.horizontal,
        children: [
          _StaffChoice(
            label: context.words.anyone,
            selected: selected == null,
            onTap: () => onChanged(null),
            avatar: _AnyoneAvatar(selected: selected == null),
          ),
          for (final s in staff)
            _StaffChoice(
              label: s.name,
              detail: s.price == null ? null : bookingPriceLabel(s.price!),
              selected: selected == s.id,
              onTap: () => onChanged(s.id),
              avatar: StaffAvatar(staff: s),
            ),
        ],
      ),
    );
  }
}

class _AnyoneAvatar extends StatelessWidget {
  const _AnyoneAvatar({required this.selected});

  final bool selected;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Container(
      width: 48,
      height: 48,
      decoration: BoxDecoration(color: p.surfaceMuted, shape: BoxShape.circle),
      child: AppIcon(AppIcons.staff, color: p.textSecondary),
    );
  }
}

class _StaffChoice extends StatelessWidget {
  const _StaffChoice({
    required this.label,
    required this.selected,
    required this.onTap,
    required this.avatar,
    this.detail,
  });

  final String label;
  final String? detail;
  final bool selected;
  final VoidCallback onTap;
  final Widget avatar;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Semantics(
      button: true,
      selected: selected,
      label: detail == null ? label : '$label, $detail',
      excludeSemantics: true,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(context.shapes.card),
        child: Container(
          width: 88,
          margin: const EdgeInsetsDirectional.only(end: 8),
          padding: const EdgeInsets.symmetric(vertical: 6, horizontal: 4),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(context.shapes.card),
            border: Border.all(
              color: selected ? p.primary : p.border,
              width: selected ? 2 : 1,
            ),
          ),
          child: Column(
            children: [
              avatar,
              const SizedBox(height: 4),
              Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                textAlign: TextAlign.center,
                // 110 A name cut short ends in "…" on its own side.
                textDirection: directionOfText(label),
                style: TextStyle(
                  fontSize: 12,
                  fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
                  color: p.text,
                ),
              ),
              if (detail != null)
                Text(
                  detail!,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(fontSize: 11, color: p.textSecondary),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

class _WeekBar extends StatelessWidget {
  const _WeekBar({required this.start, this.onBack, this.onForward});

  final DateTime start;
  final VoidCallback? onBack;
  final VoidCallback? onForward;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final end = addDays(start, 6);
    final label = monthFirst
        ? '${dayMonth(start)} – ${dayMonth(end)}'
        : start.month == end.month
        ? '${start.day} – ${end.day} ${shortMonth(end)}'
        : '${start.day} ${shortMonth(start)} – ${end.day} ${shortMonth(end)}';
    return Row(
      children: [
        SquareIconButton(
          icon: AppIcons.back,
          label: context.l10n.previousWeek,
          onPressed: onBack,
          size: 40,
        ),
        Expanded(
          child: Text(
            label,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 15,
              fontWeight: FontWeight.w700,
              color: p.text,
            ),
          ),
        ),
        SquareIconButton(
          icon: AppIcons.forward,
          label: context.l10n.nextWeek,
          onPressed: onForward,
          size: 40,
        ),
      ],
    );
  }
}

class _DayStrip extends StatelessWidget {
  const _DayStrip({
    required this.days,
    required this.selected,
    required this.onChanged,
  });

  final List<AvailabilityDay> days;
  final String selected;
  final ValueChanged<String> onChanged;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Row(
      children: [
        for (final d in days)
          Expanded(
            child: Builder(
              builder: (context) {
                final date = parseIsoDate(d.date);
                final open = d.slots.isNotEmpty;
                final isSelected = d.date == selected;
                final fg = isSelected
                    ? p.onPrimary
                    : open
                    ? p.text
                    : p.textTertiary;
                return Semantics(
                  button: open,
                  selected: isSelected,
                  label: date == null
                      ? d.date
                      : '${dayLabel(date)}, '
                            '${open ? context.l10n.freeTimeCount(d.slots.length) : context.l10n.noFreeTimes}',
                  excludeSemantics: true,
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 2),
                    child: InkWell(
                      onTap: open ? () => onChanged(d.date) : null,
                      borderRadius: BorderRadius.circular(
                        context.shapes.button,
                      ),
                      child: Container(
                        // 110 Room for the name inside the rounded edge.
                        padding: const EdgeInsets.symmetric(
                          vertical: 8,
                          horizontal: 3,
                        ),
                        decoration: BoxDecoration(
                          color: isSelected ? p.primary : null,
                          borderRadius: BorderRadius.circular(
                            context.shapes.button,
                          ),
                          border: isSelected
                              ? null
                              : Border.all(color: p.border),
                        ),
                        child: FittedBox(
                          fit: BoxFit.scaleDown,
                          child: Column(
                            children: [
                              Text(
                                date == null ? '' : chipWeekday(date),
                                style: TextStyle(fontSize: 12, color: fg),
                              ),
                              Text(
                                date == null ? d.date : '${date.day}',
                                style: TextStyle(
                                  fontSize: 17,
                                  fontWeight: FontWeight.w700,
                                  color: fg,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
      ],
    );
  }
}

/// Confirms a booking. Pops with the [Appointment], or [slotTaken].
class _ConfirmSheet extends ConsumerStatefulWidget {
  const _ConfirmSheet({
    required this.service,
    required this.slot,
    required this.staff,
    required this.price,
    required this.notes,
    required this.when,
    this.answers,
  });

  final ServiceDetail service;
  final TimeSlot slot;

  /// 21 The intake form's answers, when the business asks questions.
  final Map<String, String>? answers;

  /// "Monday, 19 October at 10:00".
  final String when;
  final StaffMember? staff;
  final BookingPrice price;
  final bool notes;

  @override
  ConsumerState<_ConfirmSheet> createState() => _ConfirmSheetState();
}

class _ConfirmSheetState extends ConsumerState<_ConfirmSheet> {
  final _notes = TextEditingController();
  bool _busy = false;
  String? _error;

  @override
  void dispose() {
    _notes.dispose();
    super.dispose();
  }

  Future<void> _confirm() async {
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      final appointment = await ref
          .read(yallappApiProvider)
          .bookAppointment(
            serviceId: widget.service.id,
            start: widget.slot.start,
            staffId: widget.staff?.id,
            notes: widget.notes ? _notes.text : null,
            answers: widget.answers,
          );
      // 46 A good moment to ask for a rating.
      reportGoodMoment(ref, GoodMoment.bookingMade);
      if (mounted) Navigator.of(context).pop(appointment);
    } catch (e) {
      if (!mounted) return;
      final error = unwrapError(e);
      if (error is ApiException && error.code == slotTaken) {
        Navigator.of(context).pop(slotTaken);
        return;
      }
      setState(() {
        _busy = false;
        _error = friendlyError(e);
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Padding(
      padding: EdgeInsets.fromLTRB(
        20,
        0,
        20,
        20 + MediaQuery.viewInsetsOf(context).bottom,
      ),
      child: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Semantics(
              header: true,
              child: Text(
                context.words.confirmYourBooking,
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.w800,
                  color: p.text,
                ),
              ),
            ),
            const SizedBox(height: 16),
            _Fact(icon: AppIcons.book, text: widget.service.name),
            _Fact(icon: AppIcons.calendar, text: widget.when),
            _Fact(
              icon: AppIcons.staff,
              text: widget.staff?.name ?? context.words.anyoneAvailable,
            ),
            _Fact(
              icon: AppIcons.schedule,
              text:
                  '${formatMinutes(widget.service.summary.durationMinutes)} · '
                  '${bookingPriceLabel(widget.price)}',
            ),
            if (widget.notes) ...[
              const SizedBox(height: 8),
              TextField(
                controller: _notes,
                maxLength: 1000,
                minLines: 2,
                maxLines: 4,
                textCapitalization: TextCapitalization.sentences,
                decoration: InputDecoration(
                  labelText: context.words.noteForBusiness,
                ),
              ),
            ],
            if (_error != null) ...[
              const SizedBox(height: 8),
              Text(_error!, style: TextStyle(fontSize: 14, color: p.danger)),
            ],
            const SizedBox(height: 16),
            PrimaryButton(
              label: context.l10n.confirmBooking,
              loading: _busy,
              onPressed: _busy ? null : _confirm,
            ),
          ],
        ),
      ),
    );
  }
}

/// 21 A doctor's profile under the picker: specialties and languages, and
/// the whole profile in a sheet.
class _ProfileCard extends StatelessWidget {
  const _ProfileCard({required this.staff});

  final StaffMember staff;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final facts = [
      if (staff.title != null && staff.title!.trim().isNotEmpty) staff.title!,
      ...staff.specialties,
    ].join(' · ');
    return AppCard(
      onTap: () => showStaffProfile(context, staff),
      padding: const EdgeInsets.all(12),
      semanticLabel: '${staff.name}. ${context.l10n.staffViewProfile}',
      child: Row(
        children: [
          StaffAvatar(staff: staff, size: 44),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  staff.name,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                    color: p.text,
                  ),
                ),
                if (facts.isNotEmpty)
                  Text(
                    facts,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(fontSize: 13, color: p.textSecondary),
                  ),
                if (staff.languages.isNotEmpty)
                  Text(
                    staff.languages.join(' · '),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(fontSize: 13, color: p.textSecondary),
                  ),
              ],
            ),
          ),
          const SizedBox(width: 8),
          Text(
            context.l10n.staffViewProfile,
            style: TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w700,
              color: p.link,
            ),
          ),
        ],
      ),
    );
  }
}

class _Fact extends StatelessWidget {
  const _Fact({required this.icon, required this.text});

  final IconData icon;
  final String text;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        children: [
          AppIcon(icon, size: 20, color: p.textSecondary),
          const SizedBox(width: 12),
          Expanded(
            child: Text(text, style: TextStyle(fontSize: 15, color: p.text)),
          ),
        ],
      ),
    );
  }
}
