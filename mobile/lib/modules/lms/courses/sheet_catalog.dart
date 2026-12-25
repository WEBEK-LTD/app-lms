import 'package:flutter/material.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../../../core/api/models/models.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';

/// 258 B The contact sheet catalog (`Config.screens.looks.catalog` `sheet`,
/// Bedo Pro's Courses): a search line, the academy's first categories on a
/// switch, the first course wide, then the others as postcards in two
/// columns, the second set lower than the first, each with its category
/// as a tag on its photo and a tick when the student is enrolled.

/// The small capitals of a kicker: in English tracked, in Arabic as
/// written, a little larger.
TextStyle sheetKicker(BuildContext context, Color color) =>
    Localizations.localeOf(context).languageCode == 'ar'
    ? TextStyle(
        fontSize: 12.5,
        fontWeight: FontWeight.w700,
        height: 1.3,
        color: color,
      )
    : TextStyle(
        fontSize: 11,
        fontWeight: FontWeight.w800,
        height: 1.2,
        letterSpacing: 1.6,
        color: color,
      );

String sheetCaps(BuildContext context, String text) =>
    Localizations.localeOf(context).languageCode == 'ar'
    ? text
    : text.toUpperCase();

/// The search line: the page's card colour with a hairline, a search icon
/// and the words.
class SheetSearch extends StatelessWidget {
  const SheetSearch({
    super.key,
    required this.controller,
    required this.focusNode,
    required this.onChanged,
  });

  final TextEditingController controller;
  final FocusNode focusNode;
  final ValueChanged<String> onChanged;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final arabic = Localizations.localeOf(context).languageCode == 'ar';
    final body = TextStyle(
      fontSize: 15,
      height: arabic ? 1.7 : 1.55,
      letterSpacing: arabic ? 0 : -0.05,
    );
    return Container(
      key: const ValueKey('sheet-search'),
      height: 54,
      padding: const EdgeInsets.symmetric(horizontal: 16),
      decoration: BoxDecoration(
        color: p.surface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: p.border),
      ),
      child: Row(
        children: [
          Icon(Symbols.search_rounded, size: 22, color: p.textSecondary),
          const SizedBox(width: 12),
          Expanded(
            child: TextField(
              controller: controller,
              focusNode: focusNode,
              onChanged: onChanged,
              textInputAction: TextInputAction.search,
              style: body.copyWith(color: p.text),
              decoration: InputDecoration(
                hintText: context.l10n.sheetSearch,
                hintStyle: body.copyWith(color: p.textTertiary),
                border: InputBorder.none,
                enabledBorder: InputBorder.none,
                focusedBorder: InputBorder.none,
                filled: false,
                isDense: true,
                contentPadding: EdgeInsets.zero,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// The switch's categories: the academy's first three with courses; the
/// chosen one (from a link or the home page) in the third's place when it
/// isn't among them, so the switch always shows what is open.
List<Category> sheetTags(List<Category> categories, int? selected) {
  final tags = categories.where((c) => c.count > 0).take(3).toList();
  if (selected == null || tags.any((c) => c.id == selected)) return tags;
  final chosen = categories.where((c) => c.id == selected).firstOrNull;
  if (chosen == null) return tags;
  return [...tags.take(2), chosen];
}

/// All and the academy's first categories on a track; the chosen one a
/// pill in the main colour under its name.
class SheetSwitch extends StatelessWidget {
  const SheetSwitch({
    super.key,
    required this.categories,
    required this.selected,
    required this.onChanged,
  });

  final List<Category> categories;
  final int? selected;
  final ValueChanged<int?> onChanged;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final ids = <int?>[null, ...categories.map((c) => c.id)];
    final names = [context.l10n.filterAll, ...categories.map((c) => c.name)];
    // A category not on the switch lights none of it, never All.
    final at = ids.indexOf(selected);
    final pill = p.isDark ? p.link : p.primary;
    final onPill = p.isDark ? p.primary : p.onPrimary;
    return Container(
      key: const ValueKey('sheet-switch'),
      height: 48,
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: p.segment,
        borderRadius: BorderRadius.circular(14),
      ),
      child: Row(
        children: [
          for (var k = 0; k < ids.length; k++)
            Expanded(
              child: Semantics(
                selected: k == at,
                button: true,
                child: GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  onTap: () => onChanged(ids[k]),
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 220),
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: k == at ? pill : Colors.transparent,
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Text(
                      names[k],
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontSize: 14,
                        height: 1.2,
                        fontWeight: FontWeight.w700,
                        color: k == at ? onPill : p.textSecondary,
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
}

/// The first course, wide: its photo across the page, the kicker (most
/// chosen, its line), its name large and its facts.
class SheetLead extends StatelessWidget {
  const SheetLead({super.key, required this.course, required this.onTap});

  final CourseSummary course;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final arabic = Localizations.localeOf(context).languageCode == 'ar';
    final badge = switch (course.badge) {
      CourseBadge.bestseller => l10n.sheetMostChosen,
      CourseBadge.fresh => l10n.courseBadgeNew,
      null => null,
    };
    final line = course.subtitle;
    final kicker = sheetKicker(context, p.textSecondary);
    return Semantics(
      button: true,
      label: course.title,
      child: GestureDetector(
        key: const ValueKey('sheet-lead'),
        onTap: onTap,
        behavior: HitTestBehavior.opaque,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            AspectRatio(
              aspectRatio: 16 / 11,
              child: ClipRRect(
                borderRadius: BorderRadius.circular(20),
                child: course.imageUrl == null
                    ? ColoredBox(color: p.surfaceMuted)
                    : AppNetworkImage(url: course.imageUrl!),
              ),
            ),
            if (badge != null || line != null) ...[
              const SizedBox(height: 16),
              Text.rich(
                TextSpan(
                  children: [
                    if (badge != null) ...[
                      TextSpan(
                        text: sheetCaps(context, badge),
                        style: TextStyle(color: p.accent),
                      ),
                      if (line != null)
                        TextSpan(
                          text: '  ·  ',
                          style: TextStyle(color: p.textTertiary),
                        ),
                    ],
                    if (line != null) TextSpan(text: sheetCaps(context, line)),
                  ],
                ),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: kicker,
              ),
            ],
            const SizedBox(height: 8),
            Text(
              course.title,
              style: TextStyle(
                fontSize: 26,
                height: arabic ? 1.35 : 1.08,
                fontWeight: FontWeight.w700,
                letterSpacing: arabic ? 0 : -1.0,
                color: p.text,
              ),
            ),
            const SizedBox(height: 8),
            _Facts(course: course),
          ],
        ),
      ),
    );
  }
}

class _Facts extends StatelessWidget {
  const _Facts({required this.course});
  final CourseSummary course;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final small = TextStyle(
      fontSize: 13,
      height: 1.45,
      fontWeight: FontWeight.w500,
      color: p.textSecondary,
    );
    return Wrap(
      spacing: 16,
      runSpacing: 6,
      children: [
        Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(Symbols.play_lesson_rounded, size: 17, color: p.textTertiary),
            const SizedBox(width: 5),
            Text(l10n.lessonCount(course.lessonCount), style: small),
          ],
        ),
        if (course.rating != null)
          Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Symbols.star_rounded, size: 17, color: p.accent, fill: 1),
              const SizedBox(width: 4),
              Text(
                course.rating!.toStringAsFixed(1),
                style: small.copyWith(
                  color: p.text,
                  fontWeight: FontWeight.w700,
                ),
              ),
              Text(' (${course.ratingCount})', style: small),
            ],
          ),
        if (course.enrolled)
          Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                Symbols.check_circle_rounded,
                size: 17,
                color: p.link,
                fill: 1,
              ),
              const SizedBox(width: 5),
              Text(
                l10n.enrolled,
                style: small.copyWith(
                  color: p.link,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ],
          ),
      ],
    );
  }
}

/// The other courses in two columns, the second set lower than the first,
/// so the photos fall like a contact sheet.
class SheetColumns extends StatelessWidget {
  const SheetColumns({
    super.key,
    required this.courses,
    required this.tags,
    required this.onTap,
  });

  final List<CourseSummary> courses;

  /// The switch's categories, in order: a course's tag is the first of its
  /// categories among them.
  final List<Category> tags;
  final ValueChanged<CourseSummary> onTap;

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, box) {
        final w = (box.maxWidth - 16) / 2;
        final a = <Widget>[];
        final b = <Widget>[const SizedBox(height: 48)];
        for (var i = 0; i < courses.length; i++) {
          final card = Padding(
            padding: const EdgeInsets.only(bottom: 28),
            child: SheetPostcard(
              course: courses[i],
              tags: tags,
              photoHeight: i % 3 == 0 ? w * 1.3 : w * 1.1,
              onTap: () => onTap(courses[i]),
            ),
          );
          (i.isEven ? a : b).add(card);
        }
        return Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(child: Column(children: a)),
            const SizedBox(width: 16),
            Expanded(child: Column(children: b)),
          ],
        );
      },
    );
  }
}

/// A course as a postcard: its photo with its category's tag and the
/// enrolled tick, its name and its line under it.
class SheetPostcard extends StatelessWidget {
  const SheetPostcard({
    super.key,
    required this.course,
    required this.tags,
    required this.photoHeight,
    required this.onTap,
  });

  final CourseSummary course;
  final List<Category> tags;
  final double photoHeight;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final arabic = Localizations.localeOf(context).languageCode == 'ar';
    final ids = course.categories.map((c) => c.id).toSet();
    final at = tags.indexWhere((t) => ids.contains(t.id));
    // The first category on white, the next ones on the main colour
    // (Bedo Pro's Part 1 and Part 2).
    final tag = at == -1 ? null : tags[at];
    final onMain = at.isOdd;
    return Semantics(
      button: true,
      label: course.title,
      child: GestureDetector(
        key: ValueKey('sheet-postcard-${course.id}'),
        onTap: onTap,
        behavior: HitTestBehavior.opaque,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            SizedBox(
              height: photoHeight,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(16),
                    child: course.imageUrl == null
                        ? ColoredBox(color: p.surfaceMuted)
                        : AppNetworkImage(url: course.imageUrl!),
                  ),
                  if (tag != null)
                    PositionedDirectional(
                      top: 12,
                      start: 12,
                      end: 54,
                      child: Align(
                        alignment: AlignmentDirectional.centerStart,
                        child: Container(
                          key: ValueKey('sheet-tag-${course.id}'),
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 6,
                          ),
                          decoration: BoxDecoration(
                            color: onMain ? p.primary : Colors.white,
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Text(
                            sheetCaps(context, tag.name),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: sheetKicker(
                              context,
                              onMain
                                  ? p.onPrimary
                                  : readableOn(p.primary, Colors.white),
                            ),
                          ),
                        ),
                      ),
                    ),
                  if (course.enrolled)
                    PositionedDirectional(
                      top: 12,
                      end: 12,
                      child: Semantics(
                        label: context.l10n.enrolled,
                        child: Container(
                          key: ValueKey('sheet-enrolled-${course.id}'),
                          width: 30,
                          height: 30,
                          decoration: BoxDecoration(
                            color: p.accent,
                            shape: BoxShape.circle,
                          ),
                          child: Icon(
                            Symbols.check_rounded,
                            size: 18,
                            weight: 700,
                            color: inkOn(p.accent),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
            const SizedBox(height: 14),
            Text(
              course.title,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: 17,
                height: 1.25,
                fontWeight: FontWeight.w700,
                letterSpacing: arabic ? 0 : -0.25,
                color: p.text,
              ),
            ),
            if (course.subtitle != null) ...[
              const SizedBox(height: 4),
              Text(
                course.subtitle!,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  fontSize: 13,
                  height: 1.45,
                  fontWeight: FontWeight.w500,
                  color: p.textSecondary,
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
