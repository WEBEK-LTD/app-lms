import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';

/// 289 A store's boutiques (the dashboard's Products › Boutiques): other
/// shops selling in the owner's app. The list, from the shop tab; a
/// boutique's page with its monthly statement (boutique_screen.dart);
/// adding and editing one (boutique_form_screen.dart). Their staff, their
/// pictures and deleting one stay on the dashboard: the Owner API has
/// none of them.

final boutiquesProvider = FutureProvider.autoDispose<List<Boutique>>(
  (ref) => ref.watch(apiProvider).boutiques(ref.watch(appIdProvider)),
);

/// Whether the shop tab links to the boutiques. The dashboard shows
/// Products › Boutiques to a store whose products are kept in Yallapp (not
/// a restaurant) that has boutiques already or a plan with marketplaces
/// (platform/web/src/app/dashboard/catalog/tabs.tsx). The Owner API tells
/// the app the first part (`features.products` on a hosted app; a
/// restaurant's `vertical`) but not the plan's features, so every such
/// store has the link; adding a boutique without the plan says so (403
/// `feature_disabled`), and a server that has no boutiques for the app
/// (404) hides it.
bool boutiquesShown(AppSummary app) =>
    app.features.products && app.hosted && !app.isRestaurant;

/// A boutique's state as the dashboard's list shows it: open, paused (its
/// products aren't sold) or hidden (not in the app).
(String, Tone) boutiqueState(BuildContext context, Boutique b) {
  final l10n = context.l10n;
  if (!b.active) return (l10n.boutiqueHidden, Tone.neutral);
  if (b.paused) return (l10n.boutiquePaused, Tone.warn);
  return (l10n.boutiqueOpen, Tone.good);
}

/// "Your share: 15%", or "Your share: 12.5% + SAR 5.00".
String boutiqueShareLine(BuildContext context, Boutique b) {
  final l10n = context.l10n;
  final percent = context.number(b.commissionPercent);
  final fixed = b.commissionFixed;
  return fixed == null
      ? l10n.boutiqueShare(percent)
      : l10n.boutiqueShareFixed(percent, isolate(fixed.formatted));
}

/// The boutique's logo, or its initials on a quiet square.
class BoutiqueLogo extends StatelessWidget {
  const BoutiqueLogo({super.key, required this.boutique, this.size = 48});

  final Boutique boutique;
  final double size;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final radius = BorderRadius.circular(size * 0.28);
    final fallback = Container(
      width: size,
      height: size,
      alignment: Alignment.center,
      color: c.muted,
      child: Text(
        initialsOf(boutique.name),
        style: TextStyle(
          fontSize: size * 0.34,
          fontWeight: FontWeight.w700,
          color: c.ink,
        ),
      ),
    );
    final url = boutique.logoUrl;
    return ExcludeSemantics(
      child: Container(
        foregroundDecoration: BoxDecoration(
          borderRadius: radius,
          border: Border.all(color: c.line),
        ),
        child: ClipRRect(
          borderRadius: radius,
          child: url == null
              ? fallback
              : Image.network(
                  url,
                  width: size,
                  height: size,
                  fit: BoxFit.cover,
                  errorBuilder: (_, _, _) => fallback,
                ),
        ),
      ),
    );
  }
}

/// The shop tab's way in: the boutiques, how many and how many are open.
class BoutiquesCard extends ConsumerWidget {
  const BoutiquesCard({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final value = ref.watch(boutiquesProvider);
    final error = value.hasError ? unwrapError(value.error!) : null;
    // A server with no boutiques for this app, or a role without them.
    if (error is ApiException &&
        (error.code == ApiException.notAvailable ||
            error.code == ApiException.notFound ||
            error.isNotAllowed)) {
      return const SizedBox.shrink();
    }
    final l10n = context.l10n;
    final c = context.yb;
    final items = value.value;
    final text = items == null || items.isEmpty
        ? l10n.boutiquesCardText
        : '${l10n.boutiquesCount(items.length)} · '
              '${l10n.boutiquesOpenCount(items.where((b) => b.open).length)}';
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
      child: Semantics(
        button: true,
        child: Box(
          key: const ValueKey('boutiques-card'),
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
          radius: 16,
          onTap: () async {
            await context.push(Paths.boutiques);
            if (context.mounted) ref.invalidate(boutiquesProvider);
          },
          child: Row(
            children: [
              Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(
                  color: c.muted,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Icon(AppIcons.store, color: c.accentText),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      l10n.boutiquesTitle,
                      style: const TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    Text(text, style: TextStyle(fontSize: 13, color: c.ink2)),
                  ],
                ),
              ),
              const SizedBox(width: 4),
              DirectionalIcon(AppIcons.forward, color: c.ink2),
            ],
          ),
        ),
      ),
    );
  }
}

/// The boutiques in the dashboard's order: each one's logo, name, area,
/// products and whether it's open, paused or hidden.
class BoutiquesScreen extends ConsumerWidget {
  const BoutiquesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final value = ref.watch(boutiquesProvider);
    return Scaffold(
      appBar: AppBar(title: Text(l10n.boutiquesTitle)),
      floatingActionButton: FloatingActionButton.extended(
        key: const ValueKey('boutique-add'),
        onPressed: () => context.push(Paths.newBoutique),
        icon: const Icon(AppIcons.add),
        label: Text(l10n.boutiqueAdd),
      ),
      body: RefreshIndicator(
        onRefresh: pullToRefresh(
          context,
          () => ref.refresh(boutiquesProvider.future),
        ),
        child: AsyncBody(
          value: value,
          onRetry: () => ref.invalidate(boutiquesProvider),
          builder: (items) => items.isEmpty
              ? EmptyState(
                  icon: AppIcons.store,
                  title: l10n.boutiquesNone,
                  text: l10n.boutiquesNoneText,
                )
              : ListView(
                  padding: const EdgeInsets.fromLTRB(16, 8, 16, 96),
                  children: [
                    Padding(
                      padding: const EdgeInsets.fromLTRB(4, 0, 4, 14),
                      child: Text(
                        l10n.boutiquesIntro,
                        style: TextStyle(
                          fontSize: 13,
                          height: 1.4,
                          color: context.yb.ink2,
                        ),
                      ),
                    ),
                    for (final b in items)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 10),
                        child: _BoutiqueTile(boutique: b),
                      ),
                  ],
                ),
        ),
      ),
    );
  }
}

class _BoutiqueTile extends StatelessWidget {
  const _BoutiqueTile({required this.boutique});

  final Boutique boutique;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final b = boutique;
    final (label, tone) = boutiqueState(context, b);
    final line = [
      if (b.area != null) isolate(b.area!),
      context.l10n.boutiqueProducts(b.products),
    ].join(' · ');
    return Semantics(
      button: true,
      child: Box(
        key: ValueKey('boutique-${b.id}'),
        padding: const EdgeInsets.all(14),
        radius: 18,
        onTap: () => context.push(Paths.boutique(b.id)),
        child: Row(
          children: [
            BoutiqueLogo(boutique: b, size: 52),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    b.name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    line,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(fontSize: 13, color: c.ink2),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 8),
            Tag(label, tone: tone),
          ],
        ),
      ),
    );
  }
}
