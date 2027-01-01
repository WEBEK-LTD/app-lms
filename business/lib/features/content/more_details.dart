import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/content_models.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/widgets/adaptive.dart';
import '../../core/widgets/l10n.dart';
import 'content_blocks.dart';
import 'content_common.dart';
import 'content_photos.dart';
import 'content_runner.dart';

/// What the server describes of the entry (kind, ID); null when it has none
/// for this person: an older server, or another role.
final moreItemProvider = FutureProvider.autoDispose
    .family<ContentItem?, (String, String)>((ref, of) async {
      try {
        return await ref.watch(contentSources(null)).item(of.$1, of.$2);
      } on ApiException catch (e) {
        if (const {403, 404}.contains(e.statusCode)) return null;
        rethrow;
      }
    });

/// 315 The rest of an order, a shipment, a ride… under its own page's parts:
/// what the server describes of it ([kind] `more-orders`, `more-rides`…)
/// with the dashboard's buttons. Quiet: nothing while it loads, nothing when
/// the server has no more of it (an older one), a small retry when it failed.
class MoreDetails extends ConsumerStatefulWidget {
  const MoreDetails({
    super.key,
    required this.kind,
    required this.id,
    this.version,
    this.onChanged,
  });

  final String kind;
  final String id;

  /// What the page shows now: read again when it is another.
  final Object? version;

  /// A button changed it: the page reads again.
  final VoidCallback? onChanged;

  @override
  ConsumerState<MoreDetails> createState() => _MoreDetailsState();
}

class _MoreDetailsState extends ConsumerState<MoreDetails>
    with AutomaticKeepAliveClientMixin, ContentRunner {
  @override
  OpenFile get files =>
      contentFileOpener(context, ref, widget.kind, id: widget.id);

  /// The change was made here, and what it left is read already.
  bool _mine = false;

  @override
  bool get wantKeepAlive => true;

  (String, String) get _of => (widget.kind, widget.id);

  @override
  void didUpdateWidget(MoreDetails old) {
    super.didUpdateWidget(old);
    if (identical(old.version, widget.version)) return;
    if (_mine) {
      _mine = false;
    } else {
      final of = _of;
      // Not while the page is being built.
      unawaited(
        Future(() => mounted ? ref.invalidate(moreItemProvider(of)) : null),
      );
    }
  }

  Future<void> _act(ContentAction action) async {
    final acted = await press(
      action,
      (input) => contentSource(
        context,
        ref,
      ).act(widget.kind, action.id, id: widget.id, input: input),
    );
    if (acted == null || !mounted) return;
    ref.invalidate(moreItemProvider(_of));
    _mine = widget.onChanged != null && widget.version != null;
    widget.onChanged?.call();
    detailChanged(context);
  }

  @override
  Widget build(BuildContext context) {
    super.build(context);
    final l10n = context.l10n;
    final value = ref.watch(moreItemProvider(_of));
    final item = value.value;
    if (item == null) {
      if (!value.hasError || value.isLoading) return const SizedBox.shrink();
      return Align(
        alignment: AlignmentDirectional.centerStart,
        child: TextButton.icon(
          key: const ValueKey('more-retry'),
          icon: const Icon(AppIcons.refresh, size: 18),
          label: Text(l10n.moreNotLoaded),
          onPressed: () => ref.invalidate(moreItemProvider(_of)),
        ),
      );
    }
    final buttons = item.actions.isEmpty
        ? null
        : Padding(
            padding: const EdgeInsets.only(top: 12),
            child: ContentButtons(
              actions: item.actions,
              busy: busy,
              onAction: _act,
            ),
          );
    return Column(
      key: ValueKey('more-${widget.kind}'),
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        for (final (i, section) in item.sections.indexed) ...[
          ContentSectionView(
            section: section,
            padded: true,
            busy: busy,
            onAction: _act,
            onFile: files,
          ),
          // They are about the first part (the return, the payment).
          if (i == 0) ?buttons,
        ],
        if (item.sections.isEmpty) ?buttons,
        if (item.imageUrls.isNotEmpty) ...[
          const SizedBox(height: 12),
          ContentPhotos(urls: item.imageUrls),
        ],
      ],
    );
  }
}

/// Whether the person has [kind] among what the app holds, in full.
bool hasWhole(WidgetRef ref, String kind) =>
    (ref.watch(currentAppProvider)?.features.content ?? false) &&
    (ref.watch(contentKindsProvider).value?.any((k) => k.id == kind) ?? false);

/// 315 Opens the page where the server describes all of an entry, with every
/// button the dashboard has for it; nothing on a server without it.
class AllDetailsButton extends ConsumerWidget {
  const AllDetailsButton({
    super.key,
    required this.kind,
    required this.id,
    this.onReturn,
  });

  final String kind;
  final String id;

  /// Back from it: what it showed may have changed.
  final VoidCallback? onReturn;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    if (!hasWhole(ref, kind)) return const SizedBox.shrink();
    return Align(
      alignment: AlignmentDirectional.centerStart,
      child: TextButton.icon(
        key: ValueKey('all-details-$kind-$id'),
        icon: const Icon(AppIcons.info, size: 18),
        label: Text(context.l10n.allDetails),
        onPressed: () async {
          await openDetail(context, Paths.contentItem(kind, id));
          if (context.mounted) onReturn?.call();
        },
      ),
    );
  }
}
