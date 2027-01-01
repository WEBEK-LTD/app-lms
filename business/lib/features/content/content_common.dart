import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/content_models.dart';
import '../../core/api/content_source.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/states.dart';
import 'content_icons.dart';

/// 326 The team's side reads the whole admin, an owner's the chosen app.
final contentSourceProvider = Provider.autoDispose<ContentSource>(
  (ref) => ref.watch(staffMeProvider.select((me) => me != null))
      ? ref.watch(staffApiProvider).content
      : ref.watch(apiProvider).content(ref.watch(appIdProvider)),
);

final contentMenuProvider = FutureProvider.autoDispose<ContentMenu>(
  (ref) => ref.watch(contentSourceProvider).menu(),
);

/// 315 What the app holds, by kind (cars, hotels, courses, dishes…): the
/// screens here draw whatever the server describes.
final contentKindsProvider = FutureProvider.autoDispose<List<ContentKind>>(
  (ref) async => (await ref.watch(contentMenuProvider.future)).kinds,
);

/// Counts the changes made here, so the lists and pages open under a form
/// read again.
class ContentChanges extends Notifier<int> {
  @override
  int build() => 0;

  void add() => state++;
}

final contentChangesProvider = NotifierProvider<ContentChanges, int>(
  ContentChanges.new,
);

Tone contentTone(String tone) => Tone.values.asNameMap()[tone] ?? Tone.neutral;

/// 326 The address of a page of the content, on the side the person is on.
String contentPath(WidgetRef ref, ContentTo to) =>
    Paths.contentTo(to, team: ref.read(staffMeProvider) != null);

Future<void> openContent(BuildContext context, WidgetRef ref, ContentTo to) =>
    context.push(contentPath(ref, to));

/// An entry's photo in a list, or its kind's icon on a quiet square.
class ContentThumb extends StatelessWidget {
  const ContentThumb({
    super.key,
    required this.url,
    required this.icon,
    this.size = 56,
  });

  final String? url;
  final String icon;
  final double size;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final fallback = Container(
      width: size,
      height: size,
      color: c.muted,
      alignment: Alignment.center,
      child: Icon(contentIcon(icon), color: c.ink2, size: size * 0.42),
    );
    return ExcludeSemantics(
      child: ClipRRect(
        borderRadius: BorderRadius.circular(size * 0.22),
        child: url == null
            ? fallback
            : Image.network(
                url!,
                width: size,
                height: size,
                fit: BoxFit.cover,
                errorBuilder: (_, _, _) => fallback,
              ),
      ),
    );
  }
}
