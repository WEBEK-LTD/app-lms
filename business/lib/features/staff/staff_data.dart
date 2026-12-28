import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart' hide TextDirection;

import '../../core/api/models.dart';
import '../../core/api/staff_models.dart';
import '../../core/providers.dart';
import '../../core/session.dart';
import '../../core/theme/theme.dart';

/// 301 What the team's screens load.

final staffHomeProvider = FutureProvider.autoDispose<StaffHome>(
  (ref) => ref.watch(staffApiProvider).home(),
);

/// The mailboxes this person reads, kept while they're on the team's side
/// (the tab's badge, the inbox, writing).
final mailboxesProvider = FutureProvider<Mailboxes>((ref) {
  // Another person signed in: theirs.
  ref.watch(staffMeProvider.select((me) => me?.id));
  return ref.watch(staffApiProvider).mailboxes();
});

final managedMailboxesProvider = FutureProvider.autoDispose<ManagedMailboxes>(
  (ref) => ref.watch(staffApiProvider).managedMailboxes(),
);

final mailThreadProvider = FutureProvider.autoDispose
    .family<MailConversation, String>(
      (ref, id) => ref.watch(staffApiProvider).thread(id),
    );

final mailTemplatesProvider = FutureProvider.autoDispose<List<MailTemplate>>(
  (ref) => ref.watch(staffApiProvider).templates(),
);

final mailDraftsProvider = FutureProvider.autoDispose<List<MailDraft>>(
  (ref) => ref.watch(staffApiProvider).drafts(),
);

final staffClientProvider = FutureProvider.autoDispose
    .family<StaffClientDetail, String>(
      (ref, id) => ref.watch(staffApiProvider).client(id),
    );

final staffPublishingAppProvider = FutureProvider.autoDispose
    .family<StaffPublishing, String>(
      (ref, id) => ref.watch(staffApiProvider).publishingOf(id),
    );

final staffAlertsProvider =
    FutureProvider.autoDispose<
      ({List<StaffAlert> open, List<StaffAlert> closed})
    >((ref) => ref.watch(staffApiProvider).alerts());

final staffCallsProvider = FutureProvider.autoDispose<List<StaffCall>>(
  (ref) => ref.watch(staffApiProvider).calls(),
);

final staffReviewsProvider = FutureProvider.autoDispose<List<StaffReview>>(
  (ref) => ref.watch(staffApiProvider).reviews(),
);

final staffPushProvider = FutureProvider.autoDispose<StaffPushSettings>(
  (ref) => ref.watch(staffApiProvider).pushSettings(),
);

final staffDevicesProvider = FutureProvider.autoDispose<List<Device>>(
  (ref) => ref.watch(staffApiProvider).devices(),
);

/// Counts up when the mail changed (sent, moved, read): lists load again.
class MailChanges extends Notifier<int> {
  @override
  int build() => 0;

  void changed() {
    state += 1;
    ref.invalidate(mailboxesProvider);
  }
}

final mailChangesProvider = NotifierProvider<MailChanges, int>(MailChanges.new);

/// A random UUID (v4), for a send and for a draft.
String newUuid() {
  final random = Random.secure();
  final b = [for (var i = 0; i < 16; i++) random.nextInt(256)];
  b[6] = b[6] & 0x0f | 0x40;
  b[8] = b[8] & 0x3f | 0x80;
  final hex = b.map((x) => x.toRadixString(16).padLeft(2, '0')).join();
  return '${hex.substring(0, 8)}-${hex.substring(8, 12)}-'
      '${hex.substring(12, 16)}-${hex.substring(16, 20)}-${hex.substring(20)}';
}

/// The addresses typed in a field: commas (also Arabic), semicolons, spaces
/// and lines part them.
List<String> typedAddresses(String text) => [
  for (final part in text.split(RegExp(r'[,،;؛\s]+')))
    if (part.trim().isNotEmpty) part.trim(),
];

final _address = RegExp(r'^[^\s@<>(),;:"\[\]\\]+@[^\s@.]+(\.[^\s@.]+)+$');
bool isAddress(String text) => _address.hasMatch(text);

/// A mailbox's colour as a small dot.
class MailboxDot extends StatelessWidget {
  const MailboxDot(this.colour, {super.key, this.size = 10});

  final int colour;
  final double size;

  @override
  Widget build(BuildContext context) => Container(
    width: size,
    height: size,
    decoration: BoxDecoration(color: Color(colour), shape: BoxShape.circle),
  );
}

/// A row that opens something: used by the team's lists.
class StaffRow extends StatelessWidget {
  const StaffRow({
    super.key,
    required this.title,
    this.subtitle,
    this.leading,
    this.trailing,
    this.below,
    this.onTap,
  });

  final String title;
  final String? subtitle;
  final Widget? leading;
  final Widget? trailing;
  final Widget? below;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return InkWell(
      onTap: onTap,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        child: Row(
          crossAxisAlignment: subtitle == null && below == null
              ? CrossAxisAlignment.center
              : CrossAxisAlignment.start,
          children: [
            if (leading != null) ...[leading!, const SizedBox(width: 12)],
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: text.titleSmall),
                  if (subtitle != null && subtitle!.isNotEmpty) ...[
                    const SizedBox(height: 2),
                    Text(
                      subtitle!,
                      style: text.bodySmall?.copyWith(color: context.yb.ink2),
                    ),
                  ],
                  if (below != null) ...[const SizedBox(height: 8), below!],
                ],
              ),
            ),
            if (trailing != null) ...[const SizedBox(width: 12), trailing!],
          ],
        ),
      ),
    );
  }
}

/// An icon on a quiet round ground.
class RoundIcon extends StatelessWidget {
  const RoundIcon(this.icon, {super.key, this.color, this.background});

  final IconData icon;
  final Color? color;
  final Color? background;

  @override
  Widget build(BuildContext context) => Container(
    width: 40,
    height: 40,
    decoration: BoxDecoration(
      color: background ?? context.yb.muted,
      borderRadius: BorderRadius.circular(12),
    ),
    child: Icon(icon, size: 20, color: color ?? context.yb.ink),
  );
}

/// One line of an email in its own direction, so what is cut is its end; it
/// stays at the start of the screen's side.
class MailLine extends StatelessWidget {
  const MailLine(this.text, {super.key, this.style});

  final String text;
  final TextStyle? style;

  @override
  Widget build(BuildContext context) {
    final rtl = Bidi.startsWithRtl(text) || Bidi.detectRtlDirectionality(text);
    return Text(
      text,
      maxLines: 1,
      overflow: TextOverflow.ellipsis,
      textDirection: rtl ? TextDirection.rtl : TextDirection.ltr,
      textAlign: Directionality.of(context) == TextDirection.rtl
          ? TextAlign.right
          : TextAlign.left,
      style: style,
    );
  }
}
