import 'package:material_ui/material_ui.dart';
import 'package:go_router/go_router.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../../core/l10n/strings.dart';
import '../../core/motion.dart';
import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/kit.dart';

/// The five tabs on a ledger: a paper strip with one hairline on top, and a
/// short red tick that slides along that line to the open tab, which fills
/// its icon and darkens its name.
class Shell extends StatelessWidget {
  const Shell({super.key, required this.shell});
  final StatefulNavigationShell shell;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final tabs = [
      (Symbols.home_rounded, s.tabHome),
      (Symbols.school_rounded, s.tabCourses),
      (Symbols.play_circle_rounded, s.tabLearning),
      (Symbols.quiz_rounded, s.tabExams),
      (Symbols.person_rounded, s.tabAccount),
    ];
    return Scaffold(
      body: shell,
      bottomNavigationBar: LedgerBar(
        index: shell.currentIndex,
        tabs: tabs,
        onTap: (i) => shell.goBranch(i, initialLocation: i == shell.currentIndex),
      ),
    );
  }
}

class LedgerBar extends StatelessWidget {
  const LedgerBar({super.key, required this.index, required this.tabs, required this.onTap});
  final int index;
  final List<(IconData, String)> tabs;
  final ValueChanged<int> onTap;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final bottom = MediaQuery.paddingOf(context).bottom;
    return Container(
      decoration: BoxDecoration(
        color: p.surface,
        border: Border(top: BorderSide(color: p.line)),
      ),
      padding: EdgeInsets.only(bottom: bottom > 0 ? bottom - 6 : 6),
      child: SizedBox(
        height: 64,
        child: LayoutBuilder(
          builder: (context, box) {
            final w = box.maxWidth / tabs.length;
            return Stack(
              children: [
                AnimatedPositionedDirectional(
                  duration: Motion.of(context, Motion.medium),
                  curve: Motion.enter,
                  top: -1,
                  start: w * index + (w - 22) / 2,
                  child: Container(
                    width: 22,
                    height: 3,
                    decoration: BoxDecoration(color: Brand.red, borderRadius: BorderRadius.circular(2)),
                  ),
                ),
                Row(
                  children: [
                    for (var i = 0; i < tabs.length; i++)
                      Expanded(
                        child: Semantics(
                          selected: i == index,
                          button: true,
                          label: tabs[i].$2,
                          child: GestureDetector(
                            behavior: HitTestBehavior.opaque,
                            onTap: () {
                              Haptics.tap();
                              onTap(i);
                            },
                            child: _Tab(icon: tabs[i].$1, label: tabs[i].$2, active: i == index),
                          ),
                        ),
                      ),
                  ],
                ),
              ],
            );
          },
        ),
      ),
    );
  }
}

class _Tab extends StatelessWidget {
  const _Tab({required this.icon, required this.label, required this.active});
  final IconData icon;
  final String label;
  final bool active;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final c = active ? p.ink : p.faint;
    return ExcludeSemantics(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          AnimatedScale(
            scale: active ? 1.06 : 1,
            duration: Motion.medium,
            curve: Motion.enter,
            child: Glyph(icon, size: 25, color: c, fill: active, weight: active ? 500 : 400),
          ),
          const SizedBox(height: 4),
          Text(
            label,
            maxLines: 1,
            overflow: TextOverflow.fade,
            softWrap: false,
            style: context.type.small.copyWith(fontSize: 11.5, height: 1.1, color: c, fontWeight: active ? FontWeight.w700 : FontWeight.w500),
          ),
        ],
      ),
    );
  }
}
