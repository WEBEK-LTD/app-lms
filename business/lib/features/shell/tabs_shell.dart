import 'package:flutter/material.dart';

import '../../core/theme/theme.dart';
import '../../core/widgets/adaptive.dart';

class NavTab {
  const NavTab(this.path, this.icon, this.label);

  final String path;
  final IconData icon;
  final String label;
}

/// 315 Whether the tabs are a bar at the side: a tablet, or a phone turned
/// sideways, where a bar at the foot would take a fifth of the screen.
bool sideTabs(BuildContext context) =>
    MediaQuery.sizeOf(context).width >= railWidth;

/// The tabs with the open one's screen: along the foot, or at the side.
class TabsShell extends StatelessWidget {
  const TabsShell({
    super.key,
    required this.tabs,
    required this.index,
    required this.onSelected,
    required this.child,
    this.badges = const {},
  });

  final List<NavTab> tabs;
  final int index;
  final ValueChanged<String> onSelected;
  final Widget child;

  /// A number on a tab (its path → what it says).
  final Map<String, String> badges;

  Widget _icon(NavTab tab, {double fill = 0}) {
    final icon = Icon(tab.icon, fill: fill);
    final badge = badges[tab.path];
    return badge == null ? icon : Badge(label: Text(badge), child: icon);
  }

  @override
  Widget build(BuildContext context) {
    if (sideTabs(context)) {
      final c = context.yb;
      final label = Theme.of(context).textTheme.labelSmall;
      return Scaffold(
        body: Row(
          children: [
            _navEdge(
              context,
              side: true,
              NavigationRail(
                scrollable: true,
                backgroundColor: c.surface,
                indicatorColor: c.muted,
                labelType: NavigationRailLabelType.all,
                groupAlignment: -0.9,
                minWidth: 88,
                selectedIconTheme: IconThemeData(color: c.ink),
                unselectedIconTheme: IconThemeData(color: c.ink),
                selectedLabelTextStyle: label?.copyWith(
                  color: c.ink,
                  fontWeight: FontWeight.w700,
                ),
                unselectedLabelTextStyle: label?.copyWith(color: c.ink2),
                selectedIndex: index,
                onDestinationSelected: (i) => onSelected(tabs[i].path),
                destinations: [
                  for (final tab in tabs)
                    NavigationRailDestination(
                      icon: _icon(tab),
                      selectedIcon: _icon(tab, fill: 1),
                      label: ConstrainedBox(
                        constraints: const BoxConstraints(maxWidth: 88),
                        child: Text(
                          tab.label,
                          textAlign: TextAlign.center,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      padding: const EdgeInsets.symmetric(vertical: 4),
                    ),
                ],
              ),
            ),
            VerticalDivider(width: 1, color: c.line),
            Expanded(child: child),
          ],
        ),
      );
    }
    return Scaffold(
      body: child,
      bottomNavigationBar: _navEdge(
        context,
        NavigationBar(
          selectedIndex: index,
          onDestinationSelected: (i) => onSelected(tabs[i].path),
          destinations: [
            for (final tab in tabs)
              NavigationDestination(
                icon: _icon(tab),
                selectedIcon: _icon(tab, fill: 1),
                label: tab.label,
              ),
          ],
        ),
      ),
    );
  }
}

/// 215 The Pharaonic theme: a metallic gold hairline along the bar's edge.
Widget _navEdge(BuildContext context, Widget nav, {bool side = false}) {
  final o = context.ornaments;
  if (o == null) return nav;
  final line = BorderSide(color: o.metal[1].withValues(alpha: 0.7));
  return DecoratedBox(
    position: DecorationPosition.foreground,
    decoration: BoxDecoration(
      border: side ? BorderDirectional(end: line) : Border(top: line),
    ),
    child: nav,
  );
}
