import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/content_models.dart';
import '../../core/providers.dart';
import '../../core/session.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/states.dart';
import 'content_icons.dart';

/// 315 What the app holds, by kind (cars, hotels, courses, dishes…): the
/// screens here draw whatever the server describes.
final contentKindsProvider = FutureProvider.autoDispose<List<ContentKind>>(
  (ref) => ref.watch(apiProvider).contentKinds(ref.watch(appIdProvider)),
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
