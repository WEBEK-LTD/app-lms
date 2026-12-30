import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/buttons.dart';
import '../../../core/widgets/common.dart';
import '../data/realty_api.dart';
import '../realty_paths.dart';
import '../widgets/realty_widgets.dart';

/// 310 Where the app opens: each project as large as the phone, swiped
/// through, then the homes sold or rented one by one, and the office.
class RealtyHomeScreen extends ConsumerWidget {
  const RealtyHomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final front = ref.watch(realtyFrontProvider);
    return Scaffold(
      body: switch (front) {
        AsyncData(:final value) => RefreshIndicator(
          onRefresh: () => ref.refresh(realtyFrontProvider.future),
          child: _Front(front: value),
        ),
        AsyncError(:final error) => ErrorView(
          error: error,
          onRetry: () => ref.invalidate(realtyFrontProvider),
        ),
        _ => const LoadingView(),
      },
    );
  }
}

class _Front extends StatefulWidget {
  const _Front({required this.front});

  final RealtyFront front;

  @override
  State<_Front> createState() => _FrontState();
}

class _FrontState extends State<_Front> {
  final _pages = PageController();
  final _scroll = ScrollController();
  int _at = 0;

  @override
  void dispose() {
    _pages.dispose();
    _scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final RealtyFront(:projects, :properties) = widget.front;
    if (projects.isEmpty && properties.isEmpty) {
      return ListView(
        padding: EdgeInsets.fromLTRB(
          20,
          MediaQuery.paddingOf(context).top + 60,
          20,
          endRoom(context, 24),
        ),
        children: [
          const AppIcon(RealtyIcons.building, size: 56),
          const SizedBox(height: 20),
          Text(
            l10n.realtyNoProjects,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 26,
              height: 1.25,
              fontWeight: FontWeight.w700,
              color: p.text,
            ),
          ),
          const SizedBox(height: 28),
          const OfficeCard(),
        ],
      );
    }
    return LayoutBuilder(
      builder: (context, box) {
        // A little of what comes next shows under the picture.
        final hero = (box.maxHeight - endRoom(context) - 34).clamp(
          480.0,
          1000.0,
        );
        return ClockVeil(
          after: hero - 60,
          child: CustomScrollView(
            controller: _scroll,
            physics: const AlwaysScrollableScrollPhysics(),
            slivers: [
              if (projects.isNotEmpty)
                SliverToBoxAdapter(
                  child: SizedBox(
                    height: hero,
                    child: Stack(
                      fit: StackFit.expand,
                      children: [
                        // The picture goes up slower than the page.
                        ClipRRect(
                          borderRadius: const BorderRadius.vertical(
                            bottom: Radius.circular(realtyPanel),
                          ),
                          child: AnimatedBuilder(
                            animation: _scroll,
                            builder: (context, child) => Transform.translate(
                              offset: Offset(
                                0,
                                _scroll.hasClients
                                    ? _scroll.offset.clamp(0, hero) * 0.35
                                    : 0,
                              ),
                              child: child,
                            ),
                            child: PageView.builder(
                              controller: _pages,
                              itemCount: projects.length,
                              onPageChanged: (i) => setState(() => _at = i),
                              itemBuilder: (context, i) => DriftingPhoto(
                                key: ValueKey(projects[i].id),
                                url: projects[i].cover,
                                seed: projects[i].id,
                              ),
                            ),
                          ),
                        ),
                        PositionedDirectional(
                          top: MediaQuery.paddingOf(context).top + 12,
                          end: 16,
                          child: GlassButton(
                            icon: AppIcons.search,
                            label: l10n.tabSearch,
                            onPressed: () => context.go(RealtyPaths.search),
                          ),
                        ),
                        Positioned(
                          left: 14,
                          right: 14,
                          bottom: 14,
                          child: Center(
                            child: ConstrainedBox(
                              constraints: const BoxConstraints(maxWidth: 560),
                              child: RiseIn(
                                child: _ProjectPanel(
                                  project: projects[_at],
                                  count: projects.length,
                                  at: _at,
                                ),
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                )
              else
                SliverToBoxAdapter(
                  child: SizedBox(
                    height: MediaQuery.paddingOf(context).top + 8,
                  ),
                ),
              if (projects.length > 1) ...[
                _heading(l10n.realtyProjects),
                SliverToBoxAdapter(
                  child: ChipRow(
                    children: [
                      for (final (i, project) in projects.indexed)
                        _ProjectThumb(
                          project: project,
                          onTap: () {
                            if (i == _at) {
                              context.push(RealtyPaths.project(project.id));
                              return;
                            }
                            _pages.jumpToPage(i);
                            _scroll.animateTo(
                              0,
                              duration: const Duration(milliseconds: 520),
                              curve: Curves.easeOutCubic,
                            );
                          },
                        ),
                    ],
                  ),
                ),
              ],
              if (properties.isNotEmpty) ...[
                _heading(l10n.realtyProperties),
                SliverToBoxAdapter(
                  child: ChipRow(
                    children: [
                      for (final unit in properties)
                        UnitCard(unit: unit, width: 278),
                    ],
                  ),
                ),
              ],
              SliverPadding(
                padding: EdgeInsets.fromLTRB(20, 30, 20, endRoom(context, 28)),
                sliver: const SliverToBoxAdapter(child: OfficeCard()),
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _heading(String text) => SliverPadding(
    padding: const EdgeInsets.symmetric(horizontal: 20),
    sliver: SliverToBoxAdapter(child: RealtyHeading(text)),
  );
}

/// The project in sight: its name, where, from how much and what is left.
class _ProjectPanel extends ConsumerWidget {
  const _ProjectPanel({
    required this.project,
    required this.count,
    required this.at,
  });

  final RealtyProject project;
  final int count;
  final int at;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final config = ref.watch(realtyConfigProvider);
    final price = project.priceFrom;
    final quiet = TextStyle(fontSize: 15.5, color: p.textSecondary);
    return Frosted(
      padding: const EdgeInsets.fromLTRB(24, 22, 24, 22),
      child: AnimatedSwitcher(
        duration: const Duration(milliseconds: 360),
        switchInCurve: Curves.easeOut,
        layoutBuilder: (current, previous) => Stack(
          alignment: AlignmentDirectional.bottomStart,
          children: [...previous, ?current],
        ),
        child: Column(
          key: ValueKey(project.id),
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              [
                project.city,
                realtyHandoverText(l10n, project.handover),
              ].nonNulls.join(' · '),
              style: quiet,
            ),
            const SizedBox(height: 2),
            Text(
              project.name,
              style: TextStyle(
                fontSize: 36,
                height: 1.12,
                fontWeight: FontWeight.w700,
                color: p.text,
              ),
            ),
            const SizedBox(height: 8),
            if (price != null)
              Text(
                l10n.realtyFrom(
                  realtyPrice(l10n, config, RealtyStatus.available, price)!,
                ),
                style: TextStyle(
                  fontSize: 19,
                  fontWeight: FontWeight.w700,
                  color: p.text,
                ),
              ),
            Text(l10n.realtyAvailableCount(project.available), style: quiet),
            const SizedBox(height: 18),
            PrimaryButton(
              label: l10n.realtySeeProject,
              onPressed: () => context.push(RealtyPaths.project(project.id)),
            ),
            if (count > 1) ...[
              const SizedBox(height: 14),
              ExcludeSemantics(
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    for (var i = 0; i < count && i < 12; i++)
                      AnimatedContainer(
                        duration: const Duration(milliseconds: 260),
                        margin: const EdgeInsets.symmetric(horizontal: 3),
                        width: i == at ? 22 : 7,
                        height: 7,
                        decoration: BoxDecoration(
                          color: i == at
                              ? p.primary
                              : p.text.withValues(alpha: 0.18),
                          borderRadius: BorderRadius.circular(4),
                        ),
                      ),
                  ],
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _ProjectThumb extends StatelessWidget {
  const _ProjectThumb({required this.project, required this.onTap});

  final RealtyProject project;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Semantics(
      button: true,
      child: Material(
        color: p.surface,
        borderRadius: BorderRadius.circular(realtyCard),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: SizedBox(
            width: 176,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                SizedBox(
                  height: 190,
                  child: AppNetworkImage(
                    url: project.cover,
                    seed: project.id,
                    placeholderIcon: RealtyIcons.building,
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 12, 16, 16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        project.name,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 17,
                          fontWeight: FontWeight.w700,
                          color: p.text,
                        ),
                      ),
                      Text(
                        project.city ??
                            context.l10n.realtyAvailableCount(
                              project.available,
                            ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(fontSize: 14, color: p.textSecondary),
                      ),
                    ],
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
