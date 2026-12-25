import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../../../core/api/models/models.dart';
import '../../../core/api/yallapp_api.dart';
import '../../../core/format/leading.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../../lms/data/lms_providers.dart';

/// 258 C The account's `ledger` top (`account_menu.header` `ledger`, Bedo
/// Pro's): a card in the main colour with the person's initials in a ring,
/// the academy's name as a kicker, their name and email and a round pencil
/// to edit; under it, in an academy, two tiles with the courses in progress
/// and the certificates.
class LedgerAccountTop extends ConsumerWidget {
  const LedgerAccountTop({super.key, required this.user, this.onEdit});

  final User? user;
  final VoidCallback? onEdit;

  static String initials(String name) {
    final parts = name
        .trim()
        .split(RegExp(r'\s+'))
        .where((w) => w.isNotEmpty)
        .toList();
    if (parts.isEmpty) return '';
    final first = parts.first.characters.first;
    final last = parts.length > 1 ? parts.last.characters.first : '';
    return (first + last).toUpperCase();
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final l10n = context.l10n;
    final config = ref.watch(appConfigProvider);
    final arabic = Localizations.localeOf(context).languageCode == 'ar';
    final name = user?.name ?? '';
    // 258 C The words in the main colour's own ink.
    final ink = p.onPrimary;
    final soft = ink.withValues(alpha: 0.72);
    final kicker = arabic
        ? TextStyle(
            fontSize: 12.5,
            height: 1.3,
            fontWeight: FontWeight.w700,
            color: soft,
          )
        : TextStyle(
            fontSize: 11,
            height: 1.2,
            fontWeight: FontWeight.w800,
            letterSpacing: 1.6,
            color: soft,
          );
    final academy = config.features.lms != null;
    final card = Container(
      key: const ValueKey('account-ledger'),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: p.primary,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Row(
        children: [
          Container(
            width: 64,
            height: 64,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              border: Border.all(color: ink.withValues(alpha: 0.3)),
            ),
            alignment: Alignment.center,
            child: user?.avatarUrl != null
                ? ClipOval(
                    child: AppNetworkImage(
                      url: user!.avatarUrl,
                      width: 60,
                      height: 60,
                    ),
                  )
                : Text(
                    initials(name),
                    style: TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.w700,
                      color: ink,
                    ),
                  ),
          ),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  arabic ? config.site.name : config.site.name.toUpperCase(),
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: kicker,
                ),
                const SizedBox(height: 4),
                Semantics(
                  header: true,
                  child: Text(
                    name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 22,
                      height: 1.2,
                      fontWeight: FontWeight.w700,
                      letterSpacing: arabic ? 0 : -0.6,
                      color: ink,
                    ).roomFor(name),
                  ),
                ),
                if ((user?.email ?? '').isNotEmpty) ...[
                  const SizedBox(height: 2),
                  Text(
                    user!.email!,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    textDirection: TextDirection.ltr,
                    style: TextStyle(fontSize: 13, height: 1.45, color: soft),
                  ),
                ],
              ],
            ),
          ),
          if (onEdit != null)
            Semantics(
              button: true,
              label: l10n.edit,
              child: GestureDetector(
                key: const ValueKey('account-ledger-edit'),
                onTap: onEdit,
                child: Container(
                  width: 40,
                  height: 40,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    border: Border.all(color: ink.withValues(alpha: 0.3)),
                  ),
                  child: Icon(Symbols.edit_rounded, size: 18, color: ink),
                ),
              ),
            ),
        ],
      ),
    );
    if (!academy || user == null) return card;
    // Every page's: the list's total, not the first page's courses.
    final inProgress = ref
        .watch(myCoursesProvider(MyCoursesStatus.inProgress))
        .count;
    final certificates = config.features.certificates
        ? ref.watch(certificatesProvider).value?.length
        : null;
    Widget tile(String key, int count, String label) => Expanded(
      child: Container(
        key: ValueKey('account-ledger-$key'),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        decoration: BoxDecoration(
          color: p.surface,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: p.border),
        ),
        child: Row(
          children: [
            Text(
              '$count',
              style: TextStyle(
                fontSize: 28,
                height: 1,
                fontWeight: FontWeight.w700,
                letterSpacing: arabic ? 0 : -1.2,
                color: p.text,
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(fontSize: 12, color: p.textSecondary),
              ),
            ),
          ],
        ),
      ),
    );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        card,
        const SizedBox(height: 12),
        Row(
          children: [
            tile('in-progress', inProgress, l10n.inProgress),
            if (certificates != null) ...[
              const SizedBox(width: 12),
              tile('certificates', certificates, l10n.ledgerCertificates),
            ],
          ],
        ),
      ],
    );
  }
}
