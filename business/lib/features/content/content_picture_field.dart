import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/content_models.dart';
import '../../core/providers.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import 'content_draft.dart';
import 'content_fields.dart';

/// 315 The photos of an entry: from the camera or the gallery, sent as soon
/// as they are chosen, taken away, or put first.
class ContentPictureField extends ConsumerWidget {
  const ContentPictureField({
    super.key,
    required this.draft,
    required this.field,
  });

  final ContentDraft draft;
  final ContentField field;

  int get _room => (field.max ?? 10) - draft.pictures(field.name).length;

  Future<void> _add(BuildContext context, WidgetRef ref) async {
    FocusScope.of(context).unfocus();
    final l10n = context.l10n;
    final camera = await showModalBottomSheet<bool>(
      context: context,
      showDragHandle: true,
      constraints: const BoxConstraints(maxWidth: 560),
      builder: (sheet) => SafeArea(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              leading: const Icon(AppIcons.photo),
              title: Text(l10n.takePhoto),
              onTap: () => Navigator.of(sheet).pop(true),
            ),
            ListTile(
              leading: const Icon(AppIcons.gallery),
              title: Text(l10n.chooseFromGallery),
              onTap: () => Navigator.of(sheet).pop(false),
            ),
            const SizedBox(height: 8),
          ],
        ),
      ),
    );
    if (camera == null) return;
    try {
      final photos = await ref
          .read(mediaPickerProvider)
          .photos(camera: camera, max: _room);
      for (final bytes in photos.take(_room)) {
        final picture = DraftPicture(bytes: bytes, uploading: true);
        draft.addPicture(field.name, picture);
        unawaited(_send(ref, picture));
      }
    } on Object catch (e) {
      if (context.mounted) showError(context, e);
    }
  }

  Future<void> _send(WidgetRef ref, DraftPicture picture) async {
    picture
      ..uploading = true
      ..failed = false;
    try {
      picture.upload = await ref
          .read(apiProvider)
          .uploadContentPicture(ref.read(appIdProvider), picture.bytes!);
    } on Object {
      picture.failed = true;
    }
    picture.uploading = false;
    // The form may be closed by now.
    if (ref.context.mounted) draft.touch();
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final c = context.yb;
    final l10n = context.l10n;
    final pictures = draft.pictures(field.name);
    final wrong = draft.errorOf(field.name);
    final one = field.max == 1;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(4, 0, 4, 8),
          child: Text(
            fieldLabel(field),
            style: TextStyle(fontSize: 14, color: c.ink2),
          ),
        ),
        Wrap(
          spacing: 10,
          runSpacing: 10,
          children: [
            for (final (i, p) in pictures.indexed)
              _Picture(
                key: ObjectKey(p),
                picture: p,
                first: i == 0 && field.ordered && !one,
                onRemove: () => draft.removePicture(field.name, p),
                onRetry: () {
                  draft.touch();
                  unawaited(_send(ref, p));
                },
                onFirst: i == 0 || !field.ordered || one || p.kept == null
                    ? null
                    : () => draft.firstPicture(field.name, p),
              ),
            if (_room > 0)
              Semantics(
                button: true,
                label: l10n.addPhotos,
                child: Material(
                  color: c.surface,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16),
                    side: BorderSide(color: c.line),
                  ),
                  clipBehavior: Clip.antiAlias,
                  child: InkWell(
                    key: ValueKey('add-${field.name}'),
                    onTap: () => _add(context, ref),
                    child: SizedBox.square(
                      dimension: 96,
                      child: ExcludeSemantics(
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(AppIcons.addPhoto, color: c.ink),
                            const SizedBox(height: 4),
                            Text(
                              l10n.addPhotos,
                              textAlign: TextAlign.center,
                              style: const TextStyle(fontSize: 12),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
        if (wrong != null || field.hint != null)
          Padding(
            padding: const EdgeInsets.fromLTRB(4, 8, 4, 0),
            child: Text(
              wrong ?? field.hint!,
              style: TextStyle(
                fontSize: 12,
                height: 1.4,
                color: wrong != null ? c.danger : c.ink2,
              ),
            ),
          ),
      ],
    );
  }
}

class _Picture extends StatelessWidget {
  const _Picture({
    super.key,
    required this.picture,
    required this.first,
    required this.onRemove,
    required this.onRetry,
    required this.onFirst,
  });

  final DraftPicture picture;
  final bool first;
  final VoidCallback onRemove;
  final VoidCallback onRetry;
  final VoidCallback? onFirst;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final l10n = context.l10n;
    final p = picture;
    final empty = Center(child: Icon(AppIcons.image, color: c.ink2));
    return SizedBox.square(
      dimension: 96,
      child: Stack(
        fit: StackFit.expand,
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(16),
            child: ColoredBox(
              color: c.muted,
              child: p.bytes != null
                  ? Image.memory(
                      p.bytes!,
                      fit: BoxFit.cover,
                      errorBuilder: (_, _, _) => empty,
                    )
                  : p.url == null
                  ? empty
                  : Image.network(
                      p.url!,
                      fit: BoxFit.cover,
                      errorBuilder: (_, _, _) => empty,
                    ),
            ),
          ),
          if (p.uploading)
            const Center(
              child: SizedBox.square(
                dimension: 28,
                child: CircularProgressIndicator(strokeWidth: 3),
              ),
            ),
          if (p.failed)
            Center(
              child: IconButton.filled(
                tooltip: l10n.tryAgain,
                icon: const Icon(AppIcons.refresh),
                onPressed: onRetry,
              ),
            ),
          PositionedDirectional(
            top: 4,
            end: 4,
            child: _Dot(
              icon: AppIcons.close,
              label: l10n.removePhoto,
              onTap: onRemove,
            ),
          ),
          if (onFirst != null || first)
            PositionedDirectional(
              bottom: 4,
              start: 4,
              child: _Dot(
                icon: AppIcons.star,
                label: first ? l10n.mainPhoto : l10n.makeMainPhoto,
                filled: first,
                onTap: onFirst,
              ),
            ),
        ],
      ),
    );
  }
}

class _Dot extends StatelessWidget {
  const _Dot({
    required this.icon,
    required this.label,
    required this.onTap,
    this.filled = false,
  });

  final IconData icon;
  final String label;
  final VoidCallback? onTap;
  final bool filled;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    return Tooltip(
      message: label,
      child: Material(
        color: filled ? c.accent : c.surface,
        shape: const CircleBorder(),
        child: InkWell(
          customBorder: const CircleBorder(),
          onTap: onTap,
          child: SizedBox.square(
            dimension: 32,
            child: Icon(icon, size: 18, color: filled ? Colors.white : c.ink),
          ),
        ),
      ),
    );
  }
}
