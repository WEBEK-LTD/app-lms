import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/models/models.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/api/api_exception.dart' show friendlyError;
import '../data/hs_providers.dart';
import '../hs_paths.dart';
import 'ask_sheet.dart';
import 'hs_widgets.dart';

/// 331 Who a professional is: their face, what they do, how they are rated,
/// their earlier work and what people said, and asking for them by name.
Future<void> showPro(BuildContext context, HsPro pro) =>
    showHsSheet(context, (sheet) => _ProSheet(pro: pro, page: context));

class _ProSheet extends ConsumerWidget {
  const _ProSheet({required this.pro, required this.page});

  final HsPro pro;

  /// Where the sheet was opened from, to ask over it.
  final BuildContext page;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final loaded = ref.watch(hsProProvider(pro.id));
    final full = loaded.value;
    final shown = full?.pro ?? pro;
    final services = [
      for (final s
          in ref.watch(hsFrontProvider).value?.services ?? const <HsService>[])
        if (shown.services.contains(s.id)) s,
    ];
    final quiet = TextStyle(fontSize: 14, color: p.textSecondary);
    Widget fact(Widget value, String label) => Expanded(
      child: Column(
        children: [
          FittedBox(fit: BoxFit.scaleDown, child: value),
          const SizedBox(height: 2),
          Text(
            label,
            maxLines: 2,
            textAlign: TextAlign.center,
            style: quiet.copyWith(height: 1.3),
          ),
        ],
      ),
    );
    final rating = shown.rating;
    final review = full?.reviews
        .where((r) => r.text?.trim().isNotEmpty ?? false)
        .firstOrNull;
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Flexible(
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 12),
            child: Column(
              children: [
                Align(
                  alignment: AlignmentDirectional.topEnd,
                  child: HsRound(
                    icon: HsIcons.close,
                    label: l10n.close,
                    onTap: () => Navigator.of(context).pop(),
                  ),
                ),
                Transform.translate(
                  offset: const Offset(0, -14),
                  child: HsFace.of(shown, size: 112, radius: 40),
                ),
                Text(
                  shown.name,
                  textAlign: TextAlign.center,
                  style: hsBig(context, 26),
                ),
                if (services.isNotEmpty)
                  Padding(
                    padding: const EdgeInsets.only(top: 2),
                    child: Text(
                      services.map((s) => s.name).join(' · '),
                      textAlign: TextAlign.center,
                      style: TextStyle(fontSize: 16, color: p.textSecondary),
                    ),
                  ),
                const SizedBox(height: 18),
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    fact(
                      rating == null
                          ? Text(l10n.hsNew, style: hsBig(context, 21))
                          : Row(
                              children: [
                                AppIcon(
                                  HsIcons.star,
                                  size: 22,
                                  filled: true,
                                  color: context.hsInk,
                                ),
                                const SizedBox(width: 4),
                                Text(
                                  rating.average.toStringAsFixed(1),
                                  style: hsBig(context, 21),
                                ),
                              ],
                            ),
                      l10n.hsRatings(rating?.count ?? 0),
                    ),
                    fact(
                      Text('${shown.jobs}', style: hsBig(context, 21)),
                      l10n.hsJobs(shown.jobs),
                    ),
                    if (shown.distanceKm case final km?)
                      fact(
                        Text(hsDistance(l10n, km), style: hsBig(context, 21)),
                        shown.minutes == null
                            ? l10n.hsAway
                            : hsTakes(l10n, shown.minutes!),
                      )
                    else if (full != null && full.warrantyDays > 0)
                      fact(
                        Text('${full.warrantyDays}', style: hsBig(context, 21)),
                        l10n.hsWarranty,
                      ),
                  ],
                ),
                if (loaded.hasError && full == null)
                  Padding(
                    padding: const EdgeInsets.only(top: 18),
                    child: Text(
                      friendlyError(loaded.error!),
                      textAlign: TextAlign.center,
                      style: quiet,
                    ),
                  ),
                if (full != null && full.works.isNotEmpty) ...[
                  const SizedBox(height: 18),
                  HsPhotos(full.works),
                ],
                if (full?.bio case final bio? when bio.isNotEmpty) ...[
                  const SizedBox(height: 14),
                  Align(
                    alignment: AlignmentDirectional.centerStart,
                    child: Text(
                      bio,
                      style: TextStyle(
                        fontSize: 16,
                        height: 1.5,
                        color: context.hsInk,
                      ),
                    ),
                  ),
                ],
                if (review != null) ...[
                  const SizedBox(height: 14),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(18),
                    decoration: BoxDecoration(
                      color: context.hsGrey,
                      borderRadius: BorderRadius.circular(26),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          review.text!,
                          style: TextStyle(
                            fontSize: 16,
                            height: 1.5,
                            fontWeight: FontWeight.w500,
                            color: context.hsInk,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Row(
                          children: [
                            Flexible(
                              child: Text(
                                review.name,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: quiet,
                              ),
                            ),
                            const SizedBox(width: 8),
                            AppIcon(
                              HsIcons.star,
                              size: 16,
                              filled: true,
                              color: context.hsInk,
                            ),
                            Text(
                              ' ${review.stars}',
                              style: quiet.copyWith(
                                fontWeight: FontWeight.w700,
                                color: context.hsInk,
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ],
              ],
            ),
          ),
        ),
        if (services.isNotEmpty)
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 16),
            child: HsButton(
              label: l10n.hsAskFor(shown.name),
              onTap: () async {
                // Several trades: which one is asked for.
                final service = services.length == 1
                    ? services.first
                    : await showHsSheet<HsService>(
                        context,
                        (context) => HsChoices(
                          title: l10n.hsWhichService,
                          choices: [for (final s in services) (s.name, s)],
                        ),
                      );
                if (service == null || !context.mounted) return;
                Navigator.of(context).pop();
                if (page.mounted) await askFor(page, service, pro: shown);
              },
            ),
          ),
      ],
    );
  }
}
