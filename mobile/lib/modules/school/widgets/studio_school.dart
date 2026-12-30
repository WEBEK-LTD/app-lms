import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/format/dates.dart';
import '../../../core/format/leading.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/format/bidi.dart';
import '../../../core/gate/app_gate.dart' show appConfigProvider;
import '../../../core/routing/paths.dart';
import '../../../core/theme/palette.dart';
import '../../shared/pages/content_blocks.dart' show pageClockProvider;
import '../data/parent_providers.dart';
import '../data/bus_library_providers.dart' show busRefreshEvery;
import '../data/school_providers.dart';
import 'studio_school_model.dart';
import '../../../core/format/text_case.dart';

/// 128 The family's school day on a school's Studio page (`school`): the
/// greeting with today's date, the children to switch between and today's
/// card for the chosen child (in at the gate, the class now and next, the
/// bus home), drawn from the signed-in parent's own children (the Parent
/// tab's data). The element's background, corners and colours are its own;
/// a part with nothing to show isn't drawn, nor one signed out (but the
/// greeting, which says the element's own words then).

/// The parent's children, once read; empty for anyone else.
List<ParentChild> _children(WidgetRef ref) {
  if (ref.watch(isSchoolParentProvider) != true) return const [];
  return ref.watch(parentMeProvider).value?.children ?? const [];
}

/// The child the parent chose (shared with the Parent tab), else the first.
ParentChild? _chosen(WidgetRef ref) {
  // 128.10 Only a school's parent's children are asked for (no request in
  // another app, a WordPress site's among them).
  if (ref.watch(isSchoolParentProvider) != true) return null;
  final me = ref.watch(parentMeProvider).value;
  if (me == null) return null;
  return childOf(me, ref.watch(chosenStudentProvider));
}

ChildDay? _day(WidgetRef ref) {
  final child = _chosen(ref);
  return child == null ? null : ref.watch(childDayProvider(child.id)).value;
}

/// Whether the part has something to show this person.
bool studioSchoolShows(StudioSchoolSection section, WidgetRef ref) {
  if (section
      case StudioSchoolSection.greeting ||
          StudioSchoolSection.date ||
          StudioSchoolSection.model ||
          StudioSchoolSection.homework ||
          StudioSchoolSection.fees ||
          StudioSchoolSection.news) {
    return true;
  }
  if (ref.watch(authControllerProvider) is! SignedIn) return false;
  return switch (section) {
    StudioSchoolSection.children => _children(ref).isNotEmpty,
    // 128.10 A day with nothing on its card (no gate, lessons or bus):
    // no empty card.
    StudioSchoolSection.today => switch (_day(ref)) {
      final day? => _hasRows(day),
      null => false,
    },
    // 312 The child's card says something whatever the hour.
    StudioSchoolSection.now => _day(ref) != null,
    _ => true,
  };
}

String _first(String name) => name.trim().split(RegExp(r'\s+')).first;

/// 128.10 The bus today's card shows: the one on its way, else the bus
/// home; and its line, when it says when it comes or leaves.
({StudentBusTrip bus, StudentBusTrip? running, String? leaves})? _busOf(
  ChildDay day,
) {
  final running = day.bus
      .where((b) => b.run?.status == BusRunStatus.running)
      .firstOrNull;
  final home = day.bus.where((b) => b.trip == BusTrip.afternoon).firstOrNull;
  final bus = running ?? home;
  if (bus == null) return null;
  return (
    bus: bus,
    running: running,
    leaves: bus.stops.firstOrNull?.time ?? bus.stop.time,
  );
}

/// 128.10 Whether today's card has a row to show: the day off, in at the
/// gate, a lesson, or the bus with when it comes or leaves.
bool _hasRows(ChildDay day) {
  if (day.dayOff != null || day.checkin != null || day.lessons.isNotEmpty) {
    return true;
  }
  final bus = _busOf(day);
  return bus != null &&
      ((bus.running != null && bus.running!.run?.etaMinutes != null) ||
          bus.leaves != null);
}

/// A class's short name on a chip ("Grade 5 A": "5A"); else its name.
String _shortClass(String name) {
  final m = RegExp(r'(\d+)\s*(\S)$').firstMatch(name.trim());
  return m == null ? name : '${m.group(1)}${m.group(2)}';
}

/// The main colour softened behind an icon or initials: light by day, deep
/// by night.
Color _soft(BuildContext context, bool dark) {
  final p = context.palette;
  return dark
      ? Color.lerp(p.primary, const Color(0xFF09131F), 0.55)!
      : Color.lerp(p.primary, Colors.white, 0.86)!;
}

/// What sits on [_soft]: the main colour by day, a light one of it by night.
Color _onSoft(BuildContext context, bool dark) {
  final p = context.palette;
  return dark ? Color.lerp(p.primary, Colors.white, 0.6)! : p.primary;
}

class StudioSchoolPart extends ConsumerWidget {
  const StudioSchoolPart({
    super.key,
    required this.section,
    required this.color,
    required this.text,
    required this.dark,
  });

  final StudioSchoolSection section;

  /// The element's own text colour; null, the app's.
  final Color? color;

  /// The element's own words: the greeting's when signed out.
  final String? text;
  final bool dark;

  @override
  Widget build(BuildContext context, WidgetRef ref) => switch (section) {
    StudioSchoolSection.greeting => _Greeting(color: color, text: text),
    StudioSchoolSection.children => _Children(dark: dark),
    StudioSchoolSection.today => _Today(day: _day(ref)!, dark: dark),
    StudioSchoolSection.date => _Date(color: color),
    StudioSchoolSection.model => const _Model(),
    StudioSchoolSection.now => _Now(day: _day(ref)!, color: color),
    StudioSchoolSection.homework ||
    StudioSchoolSection.fees ||
    StudioSchoolSection.news => _Thing(
      section: section,
      color: color,
      text: text,
    ),
  };
}

/// Today's date over "Good morning, Lina's family" (after noon "Good
/// evening"); a student's own name; signed out, the element's words.
class _Greeting extends ConsumerWidget {
  const _Greeting({required this.color, required this.text});

  final Color? color;
  final String? text;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final p = context.palette;
    final ink = color ?? p.text;
    final now = ref.watch(pageClockProvider)();
    final morning = now.hour < 12;
    final auth = ref.watch(authControllerProvider);
    final children = _children(ref);
    final own = auth is SignedIn ? _first(auth.user?.name ?? '') : '';
    final hello = children.isNotEmpty
        ? (morning
              ? l10n.studioSchoolMorning(_first(children.first.student.name))
              : l10n.studioSchoolEvening(_first(children.first.student.name)))
        : auth is SignedIn && own.isNotEmpty
        ? (morning
              ? l10n.studioGreetingMorning(own)
              : l10n.studioGreetingEvening(own))
        : (text ?? '');
    return Column(
      key: const ValueKey('studio-school-greeting'),
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        Text(
          dayLabel(now),
          style: TextStyle(
            fontSize: 13,
            fontWeight: FontWeight.w700,
            color: Color.lerp(p.accent, Colors.white, 0.45),
          ),
        ),
        const SizedBox(height: 4),
        Semantics(
          header: true,
          child: Text(
            hello,
            style: TextStyle(
              fontSize: 28,
              height: 1.08,
              fontWeight: FontWeight.w800,
              letterSpacing: -0.5,
              color: ink,
            ).roomFor(hello),
          ),
        ),
      ],
    );
  }
}

/// The parent's children as chips: the chosen one filled in the main
/// colour, a tap chooses another (the Parent tab and the School's parts
/// follow it).
class _Children extends ConsumerWidget {
  const _Children({required this.dark});

  final bool dark;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final children = _children(ref);
    final chosen = _chosen(ref)?.id;
    String initials(String name) => name
        .trim()
        .split(RegExp(r'\s+'))
        // 128.10 An empty name has no initials (and never throws).
        .where((w) => w.isNotEmpty)
        .take(2)
        .map((w) => w.characters.first.toUpperCaseIn(context))
        .join();
    return SingleChildScrollView(
      key: const ValueKey('studio-school-children'),
      scrollDirection: Axis.horizontal,
      child: Row(
        children: [
          for (final (i, c) in children.indexed) ...[
            if (i > 0) const SizedBox(width: 8),
            Semantics(
              button: true,
              selected: c.id == chosen,
              child: InkWell(
                key: ValueKey('studio-school-child-${c.id}'),
                borderRadius: BorderRadius.circular(22),
                onTap: () =>
                    ref.read(chosenStudentProvider.notifier).choose(c.id),
                child: Container(
                  height: 44,
                  padding: const EdgeInsetsDirectional.fromSTEB(6, 0, 14, 0),
                  decoration: BoxDecoration(
                    color: c.id == chosen ? p.primary : p.surface,
                    borderRadius: BorderRadius.circular(22),
                    border: c.id == chosen ? null : Border.all(color: p.border),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        width: 32,
                        height: 32,
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: c.id == chosen
                              ? p.accent
                              : _soft(context, dark),
                        ),
                        child: Text(
                          initials(c.student.name),
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w800,
                            color: c.id == chosen
                                ? p.onAccent
                                : _onSoft(context, dark),
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Text(
                        [
                          _first(c.student.name),
                          if (c.student.className case final k?) _shortClass(k),
                        ].join(' · '),
                        style: TextStyle(
                          fontSize: 14,
                          fontWeight: c.id == chosen
                              ? FontWeight.w800
                              : FontWeight.w700,
                          color: c.id == chosen ? p.onPrimary : p.text,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

/// `HH:MM` of [t].
String _hm(DateTime t) =>
    '${t.hour.toString().padLeft(2, '0')}:${t.minute.toString().padLeft(2, '0')}';

/// Today's card: in at the gate, the class now and next, the bus home.
class _Today extends ConsumerWidget {
  const _Today({required this.day, required this.dark});

  final ChildDay day;
  final bool dark;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final p = context.palette;
    final now = _hm(ref.watch(pageClockProvider)());
    final name = _first(day.student.name);
    final ok = dark ? const Color(0xFF74D6A0) : const Color(0xFF1F7A4D);
    final okSoft = dark ? const Color(0xFF12392A) : const Color(0xFFE3F2E9);
    final warn = dark ? const Color(0xFFF4B860) : const Color(0xFF8A5300);
    final warnSoft = dark ? const Color(0xFF3E2D0F) : const Color(0xFFFBEBD0);
    final rows = <Widget>[];

    if (day.dayOff case final off?) {
      rows.add(
        _Row(
          icon: Symbols.event_busy_rounded,
          tile: _soft(context, dark),
          ink: _onSoft(context, dark),
          title: l10n.studioSchoolDayOff,
          line: off,
        ),
      );
    } else {
      // In at the gate.
      final c = day.checkin;
      if (c != null) {
        final away = {
          CheckinState.absent,
          CheckinState.excused,
          CheckinState.leave,
        }.contains(c.state);
        rows.add(
          _Row(
            icon: Symbols.how_to_reg_rounded,
            filled: c.isIn,
            tile: c.isIn ? okSoft : warnSoft,
            ink: c.isIn ? ok : warn,
            title: away
                ? l10n.studioSchoolAway(name)
                : c.isOut
                ? l10n.studioSchoolLeft(name, c.outTime!)
                : c.isIn
                ? l10n.studioSchoolCheckedIn(name, c.inTime!)
                : l10n.studioSchoolNotYet(name),
            line: c.isIn
                ? (c.late ? l10n.studioSchoolLate : l10n.studioSchoolOnTime)
                : null,
          ),
        );
      }
      // The class now and next.
      final lessons = [...day.lessons]
        ..sort((a, b) => a.starts.compareTo(b.starts));
      if (lessons.isNotEmpty) {
        final current = lessons
            .where(
              (l) => l.starts.compareTo(now) <= 0 && l.ends.compareTo(now) > 0,
            )
            .firstOrNull;
        final next = lessons
            .where((l) => l.starts.compareTo(now) > 0)
            .firstOrNull;
        final teacher = current?.teacherName;
        final (title, line) = current != null
            ? (
                teacher == null || teacher.isEmpty
                    ? l10n.studioSchoolNowAlone(current.subject)
                    : l10n.studioSchoolNow(current.subject, teacher),
                next != null
                    ? l10n.studioSchoolNext(next.subject, next.starts)
                    : l10n.studioSchoolLastLesson,
              )
            : next != null
            ? (
                l10n.studioSchoolFirst(next.subject, next.starts),
                next.teacherName,
              )
            : (
                l10n.studioSchoolLessonsOver,
                l10n.studioSchoolLessonsEnded(lessons.last.ends),
              );
        rows.add(
          _Row(
            icon: Symbols.menu_book_rounded,
            tile: _soft(context, dark),
            ink: _onSoft(context, dark),
            title: title,
            line: line,
          ),
        );
      }
      // The bus: on its way, else the bus home.
      if (_busOf(day) case (:final bus, :final running, :final leaves)) {
        final title = running != null && running.run?.etaMinutes != null
            ? l10n.studioSchoolBusComing('${running.run!.etaMinutes}')
            : leaves != null
            ? l10n.studioSchoolBusLeaves(leaves)
            : null;
        if (title != null) {
          rows.add(
            _Row(
              icon: Symbols.directions_bus_rounded,
              tile: warnSoft,
              ink: warn,
              title: title,
              line: bus.routeName.isEmpty
                  ? bus.stop.name
                  : l10n.studioSchoolBusRoute(bus.routeName, bus.stop.name),
            ),
          );
        }
      }
    }
    return Padding(
      key: const ValueKey('studio-school-today'),
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          for (final (i, row) in rows.indexed) ...[
            if (i > 0)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 10),
                child: Divider(height: 1, thickness: 1, color: p.border),
              ),
            row,
          ],
        ],
      ),
    );
  }
}

class _Row extends StatelessWidget {
  const _Row({
    required this.icon,
    required this.tile,
    required this.ink,
    required this.title,
    this.line,
    this.filled = false,
  });

  final IconData icon;
  final Color tile;
  final Color ink;
  final String title;
  final String? line;
  final bool filled;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return MergeSemantics(
      child: Row(
        children: [
          Container(
            width: 36,
            height: 36,
            decoration: BoxDecoration(
              color: tile,
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(icon, size: 22, color: ink, fill: filled ? 1 : 0),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                if (line != null && line!.isNotEmpty)
                  Text(
                    line!,
                    style: TextStyle(fontSize: 12, color: p.textSecondary),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

// ——— 312 The school as a model, and the family's things beside it ———

/// Today's date, quietly under a greeting.
class _Date extends ConsumerWidget {
  const _Date({required this.color});

  final Color? color;

  @override
  Widget build(BuildContext context, WidgetRef ref) => Text(
    dayLabel(ref.watch(pageClockProvider)()),
    key: const ValueKey('studio-school-date'),
    style: TextStyle(
      fontSize: 14,
      height: 1.5,
      color: color ?? context.palette.textSecondary,
    ),
  );
}

/// The child's bus while it is on its way.
StudentBusTrip? _runningBus(ChildDay? day) =>
    day?.bus.where((b) => b.run?.status == BusRunStatus.running).firstOrNull;

/// How far along its way the model's bus is, by the stops it passed (never
/// quite at either end while it runs): to the child's stop while they wait
/// for it or ride it home, to the school once they are on it in the
/// morning; parked by the school's gate when no trip is on.
double _busProgress(StudentBusTrip? bus) {
  if (bus == null) return 1;
  final toSchool =
      bus.trip == BusTrip.morning &&
      bus.run?.student.status == BusMarkStatus.boarded;
  final own = bus.stops.indexWhere((s) => s.id == bus.stop.id);
  final way = toSchool || own < 0 ? bus.stops : bus.stops.take(own + 1);
  if (way.isEmpty) return 0.5;
  final passed = way.where((s) => s.passed).length;
  final legs = toSchool ? way.length + 1 : way.length;
  return ((passed + 0.5) / legs).clamp(0.06, 0.94);
}

/// The model of the school with its name on the plaque and the child's bus
/// on the road. While the bus runs, the child's day is read again as often
/// as the bus's own screen reads it.
class _Model extends ConsumerStatefulWidget {
  const _Model();

  @override
  ConsumerState<_Model> createState() => _ModelState();
}

class _ModelState extends ConsumerState<_Model> {
  Timer? _timer;

  void _follow(int? child) {
    if (child == null) {
      _timer?.cancel();
      _timer = null;
      return;
    }
    _timer ??= Timer.periodic(busRefreshEvery, (_) {
      // Only while this page is the one in view.
      if (!mounted || !TickerMode.valuesOf(context).enabled) return;
      if (_chosen(ref)?.id case final id?) ref.invalidate(childDayProvider(id));
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final signedIn = ref.watch(authControllerProvider) is SignedIn;
    final bus = signedIn ? _runningBus(_day(ref)) : null;
    _follow(bus == null ? null : _chosen(ref)?.id);
    final name = ref.watch(appConfigProvider).site.name;
    return SchoolModel(
      name: name,
      progress: _busProgress(bus),
      label: bus == null ? name : '$name. ${context.l10n.busOnTheWay}',
    );
  }
}

/// What the chosen child is doing now: on the bus, in class, at home; the
/// children to switch between over it, the minutes left as a large number
/// while the bus comes, and the way to the bus on the map.
class _Now extends ConsumerWidget {
  const _Now({required this.day, required this.color});

  final ChildDay day;

  /// The element's own text colour; null, the app's.
  final Color? color;

  /// Its words: what is happening, a line under it and, for a bus on its
  /// way, the minutes to the child's stop.
  ({String title, String? line, int? minutes}) _words(
    BuildContext context,
    String now,
  ) {
    final l10n = context.l10n;
    final name = _first(day.student.name);
    if (day.dayOff case final off?) {
      return (title: l10n.studioSchoolDayOff, line: off, minutes: null);
    }
    final bus = _runningBus(day);
    final mark = bus?.run?.student.status;
    if (bus != null && (mark == null || mark == BusMarkStatus.boarded)) {
      return (
        title: mark == null
            ? '${l10n.schoolBus} · ${l10n.busOnTheWay}'
            : l10n.studioSchoolOnBus(name),
        line: bus.routeName.isEmpty
            ? bus.stop.name
            : l10n.studioSchoolBusRoute(bus.routeName, bus.stop.name),
        minutes: bus.run?.etaMinutes,
      );
    }
    final c = day.checkin;
    if (c != null && c.isOut) {
      return (
        title: l10n.studioSchoolLeft(name, c.outTime!),
        line: null,
        minutes: null,
      );
    }
    if (c != null &&
        const {
          CheckinState.absent,
          CheckinState.excused,
          CheckinState.leave,
        }.contains(c.state)) {
      return (title: l10n.studioSchoolAway(name), line: null, minutes: null);
    }
    final lessons = [...day.lessons]
      ..sort((a, b) => a.starts.compareTo(b.starts));
    final current = lessons
        .where((l) => l.starts.compareTo(now) <= 0 && l.ends.compareTo(now) > 0)
        .firstOrNull;
    final next = lessons.where((l) => l.starts.compareTo(now) > 0).firstOrNull;
    final nextLine = next == null
        ? null
        : l10n.studioSchoolNext(next.subject, next.starts);
    final arrived = c == null || !c.isIn
        ? null
        : l10n.studioSchoolCheckedIn(name, c.inTime!);
    if (current != null) {
      final teacher = current.teacherName ?? '';
      return (
        title: teacher.isEmpty
            ? l10n.studioSchoolNowAlone(current.subject)
            : l10n.studioSchoolNow(current.subject, teacher),
        line: arrived ?? nextLine ?? l10n.studioSchoolLastLesson,
        minutes: null,
      );
    }
    if (arrived != null) {
      return (
        title: arrived,
        line: nextLine ?? (c!.late ? l10n.studioSchoolLate : null),
        minutes: null,
      );
    }
    if (next != null) {
      return (
        title: l10n.studioSchoolFirst(next.subject, next.starts),
        line: c == null ? null : l10n.studioSchoolNotYet(name),
        minutes: null,
      );
    }
    if (lessons.isNotEmpty) {
      return (
        title: l10n.studioSchoolLessonsOver,
        line: l10n.studioSchoolLessonsEnded(lessons.last.ends),
        minutes: null,
      );
    }
    return (
      title: day.student.name,
      line: day.student.className,
      minutes: null,
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final p = context.palette;
    final children = _children(ref);
    final words = _words(context, _hm(ref.watch(pageClockProvider)()));
    final running = _runningBus(day) != null;
    final ink = color ?? p.text;
    final quiet = color == null
        ? p.textSecondary
        : Color.lerp(color, p.surface, 0.24)!;
    final className = day.student.className;
    return Padding(
      key: const ValueKey('studio-school-now'),
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              if (children.length > 1)
                Flexible(
                  flex: 3,
                  child: _ChildSwitch(
                    children: children,
                    chosen: day.student.id,
                    ink: ink,
                  ),
                ),
              const SizedBox(width: 12),
              Flexible(
                flex: 2,
                child: Text(
                  className ?? '',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  textAlign: TextAlign.end,
                  style: TextStyle(fontSize: 14, color: quiet),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(
                child: MergeSemantics(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        words.title,
                        style: TextStyle(
                          fontSize: 20,
                          height: 1.4,
                          fontWeight: FontWeight.w800,
                          color: ink,
                        ),
                      ),
                      if (words.line case final line? when line.isNotEmpty)
                        Text(
                          line,
                          style: TextStyle(
                            fontSize: 14,
                            height: 1.5,
                            color: quiet,
                          ),
                        ),
                    ],
                  ),
                ),
              ),
              if (words.minutes case final m?) ...[
                const SizedBox(width: 12),
                MergeSemantics(
                  child: Column(
                    children: [
                      Text(
                        '$m',
                        style: TextStyle(
                          fontSize: 32,
                          height: 1.1,
                          fontWeight: FontWeight.w800,
                          color: ink,
                          fontFeatures: const [FontFeature.tabularFigures()],
                        ),
                      ),
                      Text(
                        l10n.studioSchoolMinutes,
                        style: TextStyle(fontSize: 13, color: quiet),
                      ),
                    ],
                  ),
                ),
              ],
            ],
          ),
          if (day.bus.isNotEmpty) ...[
            const SizedBox(height: 14),
            FilledButton.icon(
              key: const ValueKey('studio-school-follow-bus'),
              style: FilledButton.styleFrom(
                backgroundColor: p.primary,
                foregroundColor: p.onPrimary,
                minimumSize: const Size.fromHeight(48),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16),
                ),
                textStyle: Theme.of(context).textTheme.labelLarge
                    ?.copyWith(fontSize: 16, fontWeight: FontWeight.w700),
              ),
              onPressed: () => context.push(
                Paths.schoolPart('bus', student: day.student.id),
              ),
              icon: const Icon(Symbols.directions_bus_rounded, size: 22),
              label: Text(
                running ? l10n.studioSchoolFollowBus : l10n.schoolBus,
              ),
            ),
          ],
        ],
      ),
    );
  }
}

/// The children in one pill, the chosen one filled.
class _ChildSwitch extends ConsumerWidget {
  const _ChildSwitch({
    required this.children,
    required this.chosen,
    required this.ink,
  });

  final List<ParentChild> children;
  final int chosen;
  final Color ink;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    return Container(
      decoration: BoxDecoration(
        color: Color.lerp(p.surface, ink, 0.07),
        borderRadius: BorderRadius.circular(24),
      ),
      clipBehavior: Clip.antiAlias,
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 4),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            for (final c in children)
              Semantics(
                button: true,
                selected: c.id == chosen,
                child: GestureDetector(
                  key: ValueKey('studio-school-switch-${c.id}'),
                  behavior: HitTestBehavior.opaque,
                  onTap: () =>
                      ref.read(chosenStudentProvider.notifier).choose(c.id),
                  child: SizedBox(
                    height: 44,
                    child: Center(
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 180),
                        height: 34,
                        alignment: Alignment.center,
                        padding: const EdgeInsets.symmetric(horizontal: 16),
                        decoration: BoxDecoration(
                          color: c.id == chosen
                              ? p.primary
                              : p.primary.withValues(alpha: 0),
                          borderRadius: BorderRadius.circular(17),
                        ),
                        child: Text(
                          _first(c.student.name),
                          style: TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w700,
                            color: c.id == chosen
                                ? p.onPrimary
                                : Color.lerp(ink, p.surface, 0.24),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

/// A thing of the family's with its name and, signed in, what waits there:
/// the homework due, the fees due, the latest news.
class _Thing extends ConsumerWidget {
  const _Thing({required this.section, required this.color, this.text});

  final StudioSchoolSection section;
  final Color? color;

  /// The element's own name for it; null, the app's.
  final String? text;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final p = context.palette;
    final signedIn = ref.watch(authControllerProvider) is SignedIn;
    final news = section == StudioSchoolSection.news;
    final day = signedIn && !news ? _day(ref) : null;
    final own = text?.trim() ?? '';
    final name = own.isNotEmpty
        ? own
        : switch (section) {
            StudioSchoolSection.homework => l10n.schoolHomework,
            StudioSchoolSection.fees => l10n.schoolFees,
            _ => l10n.schoolNews,
          };
    final line = switch (section) {
      StudioSchoolSection.homework when day != null => l10n.parentHomeworkDue(
        day.homeworkDue,
      ),
      StudioSchoolSection.fees when day != null && day.feesDue > 0 =>
        l10n.feesDue(isolate(day.feesDueFormatted)),
      StudioSchoolSection.news when signedIn && _children(ref).isNotEmpty =>
        ref.watch(schoolNewsProvider).items.firstOrNull?.title,
      _ => null,
    };
    return MergeSemantics(
      key: ValueKey('studio-school-${section.name}'),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          SchoolThing(thing: section.name, tinted: !news),
          const SizedBox(height: 2),
          Text(
            name,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 15,
              height: 1.45,
              fontWeight: FontWeight.w700,
              color: color ?? p.text,
            ),
          ),
          if (line != null && line.isNotEmpty)
            Text(
              line,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 12.5,
                height: 1.45,
                color: color?.withValues(alpha: 0.8) ?? p.textSecondary,
              ),
            ),
        ],
      ),
    );
  }
}
