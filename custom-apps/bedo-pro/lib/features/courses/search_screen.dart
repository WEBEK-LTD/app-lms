import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_symbols_icons/symbols.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/data/models.dart';
import '../../core/l10n/strings.dart';
import '../../core/motion.dart';
import '../../core/state.dart';
import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/kit.dart';
import '../welcome/sign_in_screen.dart';

/// Search: a line to type in at the top, then what was searched lately and
/// a few of the academy's own subjects to try; results as a ledger.
class SearchScreen extends ConsumerStatefulWidget {
  const SearchScreen({super.key, this.initial = ''});
  final String initial;

  @override
  ConsumerState<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends ConsumerState<SearchScreen> {
  late final _c = TextEditingController(text: widget.initial);
  late String _q = widget.initial;

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  void _set(String v) {
    _c.text = v;
    setState(() => _q = v);
    ref.read(recentSearchesProvider.notifier).add(v);
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    final top = MediaQuery.paddingOf(context).top;
    final recent = ref.watch(recentSearchesProvider);
    final tryThese = t.arabic ? const ['OSCE', 'تقني', 'علاج الجذور'] : const ['OSCE', 'Technical', 'Endodontics'];
    return Scaffold(
      body: Column(
        children: [
          Container(
            padding: EdgeInsets.fromLTRB(Space.l, top + Space.s, Space.gutter, Space.m),
            decoration: BoxDecoration(
              border: Border(bottom: BorderSide(color: p.line)),
            ),
            child: Row(
              children: [
                RoundIcon(icon: Symbols.arrow_back_rounded, onTap: () => context.pop()),
                const SizedBox(width: Space.m),
                Expanded(
                  child: TextField(
                    controller: _c,
                    autofocus: widget.initial.isEmpty,
                    textInputAction: TextInputAction.search,
                    onChanged: (v) => setState(() => _q = v),
                    onSubmitted: (v) => ref.read(recentSearchesProvider.notifier).add(v),
                    style: t.title.copyWith(color: p.ink, fontSize: 20),
                    decoration: InputDecoration(
                      border: InputBorder.none,
                      hintText: s.search,
                      hintStyle: t.title.copyWith(color: p.faint, fontSize: 20),
                      isDense: true,
                    ),
                  ),
                ),
                if (_q.isNotEmpty)
                  Pressable(
                    onTap: () {
                      _c.clear();
                      setState(() => _q = '');
                    },
                    semantics: s.clear,
                    child: Glyph(Symbols.close_rounded, size: 22, color: p.muted),
                  ),
              ],
            ),
          ),
          Expanded(
            child: _q.trim().isEmpty
                ? ListView(
                    padding: const EdgeInsets.all(Space.gutter),
                    children: [
                      if (recent.isNotEmpty) ...[
                        Kicker(s.recent, color: p.muted),
                        const SizedBox(height: Space.s),
                        for (final r in recent)
                          Pressable(
                            onTap: () => _set(r),
                            scale: 0.99,
                            child: Container(
                              padding: const EdgeInsets.symmetric(vertical: 14),
                              decoration: BoxDecoration(
                                border: Border(bottom: BorderSide(color: p.line)),
                              ),
                              child: Row(
                                children: [
                                  Glyph(Symbols.history_rounded, size: 20, color: p.faint),
                                  const SizedBox(width: Space.m),
                                  Expanded(
                                    child: Text(r, style: t.body.copyWith(color: p.ink)),
                                  ),
                                  Glyph(Symbols.north_west_rounded, size: 18, color: p.faint, mirror: true),
                                ],
                              ),
                            ),
                          ),
                        const SizedBox(height: Space.xxl),
                      ],
                      Kicker(s.suggested, color: p.muted),
                      const SizedBox(height: Space.m),
                      Wrap(
                        spacing: Space.s,
                        runSpacing: Space.s,
                        children: [
                          for (final x in tryThese)
                            Pressable(
                              onTap: () => _set(x),
                              child: Container(
                                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                                decoration: BoxDecoration(
                                  color: p.surface,
                                  borderRadius: BorderRadius.circular(Corner.chip),
                                  border: Border.all(color: p.line),
                                ),
                                child: Text(x, style: t.label.copyWith(color: p.ink)),
                              ),
                            ),
                        ],
                      ),
                    ],
                  )
                : _Results(q: _q),
          ),
        ],
      ),
    );
  }
}

class _Results extends ConsumerWidget {
  const _Results({required this.q});
  final String q;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final s = context.s;
    final p = context.palette;
    final t = context.type;
    final list = ref.watch(coursesProvider((null, q)));
    return list.when(
      loading: () => ListView(
        padding: const EdgeInsets.all(Space.gutter),
        children: [
          for (var i = 0; i < 3; i++)
            const Padding(
              padding: EdgeInsets.only(bottom: Space.l),
              child: Row(
                children: [
                  Skeleton(width: 72, height: 72, radius: Corner.chip),
                  SizedBox(width: Space.m),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [Skeleton(width: 180, height: 16), SizedBox(height: 8), Skeleton(width: 110, height: 12)],
                    ),
                  ),
                ],
              ),
            ),
        ],
      ),
      error: (e, _) => Center(
        child: StateView(icon: Symbols.wifi_off_rounded, title: problemTitle(e, s), line: problemLine(e, s)),
      ),
      data: (items) => items.isEmpty
          ? Center(
              child: StateView(icon: Symbols.search_off_rounded, title: s.noResults, line: s.noResultsLine),
            )
          : ListView(
              padding: const EdgeInsets.all(Space.gutter),
              children: [
                Kicker(s.results(items.length), color: p.muted),
                const SizedBox(height: Space.m),
                for (final (i, c) in items.indexed)
                  Stagger(
                    index: i,
                    child: Pressable(
                      onTap: () => context.push('/course/${c.id}'),
                      semantics: c.title,
                      scale: 0.99,
                      child: Container(
                        padding: const EdgeInsets.symmetric(vertical: Space.m),
                        decoration: BoxDecoration(
                          border: Border(bottom: BorderSide(color: p.line)),
                        ),
                        child: Row(
                          children: [
                            ClipRRect(
                              borderRadius: BorderRadius.circular(Corner.chip),
                              child: SizedBox(width: 72, height: 72, child: PhotoBox(c.photo)),
                            ),
                            const SizedBox(width: Space.m),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    c.title,
                                    maxLines: 2,
                                    overflow: TextOverflow.ellipsis,
                                    style: t.heading.copyWith(color: p.ink, fontSize: 16),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    [if (c.pathway == Pathway.part1) s.part1, if (c.pathway == Pathway.part2) s.part2, ?c.tagline].join(' · '),
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: t.small.copyWith(color: p.muted, fontSize: 12.5),
                                  ),
                                ],
                              ),
                            ),
                            Glyph(Symbols.chevron_right_rounded, size: 22, color: p.faint, mirror: true),
                          ],
                        ),
                      ),
                    ),
                  ),
              ],
            ),
    );
  }
}
