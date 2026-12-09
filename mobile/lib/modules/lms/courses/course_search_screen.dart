import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../../../core/api/models/models.dart';
import '../../../core/api/yallapp_api.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/routing/paths.dart';
import '../../../core/storage/local_settings.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../data/lms_providers.dart';
import '../widgets/course_cards.dart';
import 'sheet_catalog.dart' show sheetCaps, sheetKicker;

/// 258 C What the student searched lately, kept on the phone (newest first,
/// at most six).
class RecentCourseSearches extends Notifier<List<String>> {
  static const _key = recentCourseSearchesKey;

  @override
  List<String> build() {
    // Read again after a sign-out, which clears them.
    ref.watch(authControllerProvider.select((s) => s.isSignedIn));
    return ref.watch(sharedPreferencesProvider).getStringList(_key) ?? const [];
  }

  void add(String query) {
    final q = query.trim();
    if (q.isEmpty) return;
    state = [
      q,
      ...state.where((x) => x.toLowerCase() != q.toLowerCase()),
    ].take(6).toList();
    unawaited(ref.read(sharedPreferencesProvider).setStringList(_key, state));
  }
}

final recentCourseSearchesProvider =
    NotifierProvider<RecentCourseSearches, List<String>>(
      RecentCourseSearches.new,
    );

/// 258 C The academy's search on a page of its own
/// (`Config.screens.search`, Bedo Pro's): a back button and the line to type
/// in at the top, then what was searched lately and the owner's words to
/// try as chips; the courses found as rows.
class CourseSearchScreen extends ConsumerStatefulWidget {
  const CourseSearchScreen({super.key, this.initial = ''});

  final String initial;

  @override
  ConsumerState<CourseSearchScreen> createState() => _CourseSearchState();
}

class _CourseSearchState extends ConsumerState<CourseSearchScreen> {
  late final _field = TextEditingController(text: widget.initial);
  late String _query = widget.initial;
  Timer? _debounce;

  @override
  void dispose() {
    _debounce?.cancel();
    _field.dispose();
    super.dispose();
  }

  void _typed(String value) {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 350), () {
      if (mounted) setState(() => _query = value);
    });
  }

  void _use(String value) {
    _debounce?.cancel();
    _field.text = value;
    setState(() => _query = value);
    ref.read(recentCourseSearchesProvider.notifier).add(value);
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final top = MediaQuery.paddingOf(context).top;
    final language = Localizations.localeOf(context).languageCode;
    final words = [
      for (final w
          in ref.watch(appConfigProvider).screens?.search?.suggestions ??
              const <Map<String, String>>[])
        ?textFor(w, language),
    ];
    final recent = ref.watch(recentCourseSearchesProvider);
    final style = TextStyle(
      fontSize: 20,
      fontWeight: FontWeight.w600,
      color: p.text,
    );
    return Scaffold(
      body: Column(
        children: [
          Container(
            padding: EdgeInsetsDirectional.fromSTEB(16, top + 8, 16, 12),
            decoration: BoxDecoration(
              border: Border(bottom: BorderSide(color: p.divider)),
            ),
            child: Row(
              children: [
                // A round back button, as the academy's.
                Semantics(
                  button: true,
                  label: MaterialLocalizations.of(context).backButtonTooltip,
                  excludeSemantics: true,
                  child: Material(
                    color: p.surface,
                    shape: CircleBorder(side: BorderSide(color: p.border)),
                    clipBehavior: Clip.antiAlias,
                    child: InkWell(
                      onTap: () => Navigator.of(context).maybePop(),
                      child: SizedBox(
                        width: 44,
                        height: 44,
                        child: AppIcon(
                          Symbols.arrow_back_rounded,
                          size: 22,
                          color: p.text,
                        ),
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: TextField(
                    key: const ValueKey('course-search-field'),
                    controller: _field,
                    autofocus: widget.initial.isEmpty,
                    textInputAction: TextInputAction.search,
                    onChanged: _typed,
                    onSubmitted: (v) =>
                        ref.read(recentCourseSearchesProvider.notifier).add(v),
                    style: style,
                    cursorColor: p.accent,
                    decoration: InputDecoration(
                      border: InputBorder.none,
                      enabledBorder: InputBorder.none,
                      focusedBorder: InputBorder.none,
                      filled: false,
                      isDense: true,
                      hintText: l10n.sheetSearch,
                      hintStyle: style.copyWith(color: p.textTertiary),
                    ),
                  ),
                ),
                if (_field.text.isNotEmpty)
                  IconButton(
                    tooltip: l10n.searchClear,
                    onPressed: () {
                      // A search still waiting to run doesn't bring it back.
                      _debounce?.cancel();
                      _field.clear();
                      setState(() => _query = '');
                    },
                    icon: AppIcon(
                      Symbols.close_rounded,
                      size: 22,
                      color: p.textSecondary,
                    ),
                  ),
              ],
            ),
          ),
          Expanded(
            child: _query.trim().isEmpty
                ? ListView(
                    padding: const EdgeInsets.fromLTRB(20, 24, 20, 24),
                    children: [
                      if (recent.isNotEmpty) ...[
                        _Kicker(l10n.searchRecent),
                        for (final r in recent)
                          InkWell(
                            onTap: () => _use(r),
                            child: Container(
                              padding: const EdgeInsets.symmetric(vertical: 14),
                              decoration: BoxDecoration(
                                border: Border(
                                  bottom: BorderSide(color: p.divider),
                                ),
                              ),
                              child: Row(
                                children: [
                                  AppIcon(
                                    Symbols.history_rounded,
                                    size: 20,
                                    color: p.textTertiary,
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Text(
                                      r,
                                      style: TextStyle(
                                        fontSize: 15,
                                        color: p.text,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),
                        const SizedBox(height: 28),
                      ],
                      if (words.isNotEmpty) ...[
                        _Kicker(l10n.searchTry),
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: [
                            for (final (i, w) in words.indexed)
                              Material(
                                key: ValueKey('course-search-try-$i'),
                                color: p.surface,
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(10),
                                  side: BorderSide(color: p.border),
                                ),
                                child: InkWell(
                                  borderRadius: BorderRadius.circular(10),
                                  onTap: () => _use(w),
                                  child: Padding(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 14,
                                      vertical: 10,
                                    ),
                                    child: Text(
                                      w,
                                      style: TextStyle(
                                        fontSize: 14.5,
                                        fontWeight: FontWeight.w600,
                                        color: p.text,
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                          ],
                        ),
                      ],
                    ],
                  )
                : _Results(query: _query.trim()),
          ),
        ],
      ),
    );
  }
}

class _Kicker extends StatelessWidget {
  const _Kicker(this.text);

  final String text;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(bottom: 12),
    child: Semantics(
      header: true,
      child: Text(
        sheetCaps(context, text),
        style: sheetKicker(context, context.palette.textSecondary),
      ),
    ),
  );
}

class _Results extends ConsumerWidget {
  const _Results({required this.query});

  final String query;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final q = CourseQuery(search: query);
    final state = ref.watch(coursesProvider(q));
    final notifier = ref.read(coursesProvider(q).notifier);
    if (state.isInitialLoading) {
      return const SkeletonList(layout: SkeletonLayout.text);
    }
    if (state.error != null && state.items.isEmpty) {
      return ErrorView(error: state.error!, onRetry: notifier.retry);
    }
    if (state.items.isEmpty) {
      return MessageView(
        icon: Symbols.search_off_rounded,
        title: context.l10n.searchNothing,
        message: context.l10n.searchNothingLine,
      );
    }
    return NotificationListener<ScrollNotification>(
      onNotification: (n) {
        if (n.metrics.extentAfter < 400) notifier.loadMore();
        return false;
      },
      child: ListView(
        padding: const EdgeInsets.fromLTRB(20, 20, 20, 24),
        children: [
          _Kicker(context.l10n.searchResults(state.total)),
          for (final c in state.items)
            CourseRow(course: c, onTap: () => context.push(Paths.course(c.id))),
        ],
      ),
    );
  }
}
