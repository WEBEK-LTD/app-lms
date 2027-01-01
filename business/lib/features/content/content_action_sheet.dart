import 'package:flutter/material.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/content_models.dart';
import '../../core/widgets/adaptive.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';
import 'content_common.dart';
import 'content_draft.dart';
import 'content_fields.dart';

/// 315 A button that asks for something first (a reason, an answer, a
/// price): its fields in a sheet that stays open until the server took them.
Future<ContentActed?> showContentAction(
  BuildContext context,
  ContentAction action,
  Future<ContentActed> Function(ContentInput input) send,
) => showModalBottomSheet<ContentActed>(
  context: context,
  showDragHandle: true,
  isScrollControlled: true,
  useSafeArea: true,
  constraints: const BoxConstraints(maxWidth: readingWidth),
  builder: (_) =>
      sameContent(context, _ActionSheet(action: action, send: send)),
);

class _ActionSheet extends StatefulWidget {
  const _ActionSheet({required this.action, required this.send});

  final ContentAction action;
  final Future<ContentActed> Function(ContentInput input) send;

  @override
  State<_ActionSheet> createState() => _ActionSheetState();
}

class _ActionSheetState extends State<_ActionSheet> {
  late final _draft = ContentDraft(
    ContentForm(
      fields: widget.action.fields,
      values: widget.action.values,
      rows: widget.action.rows,
      pictures: widget.action.pictures,
      mark: widget.action.mark,
    ),
  );
  bool _busy = false;

  @override
  void dispose() {
    _draft.dispose();
    super.dispose();
  }

  Future<void> _send() async {
    final l10n = context.l10n;
    if (_draft.uploading) return showMessage(context, l10n.photosStillSending);
    if (_draft.failedPicture) return showMessage(context, l10n.photoNotSent);
    setState(() => _busy = true);
    _draft.setErrors(const {});
    try {
      final acted = await widget.send(_draft.input());
      if (mounted) Navigator.of(context).pop(acted);
    } on ApiException catch (e) {
      if (!mounted) return;
      _draft.setErrors(e.fieldErrors);
      if (!_draft.showsErrors) showError(context, e);
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final action = widget.action;
    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(16, 0, 16, 20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(action.label, style: Theme.of(context).textTheme.titleLarge),
            if (action.confirm != null)
              Padding(
                padding: const EdgeInsets.only(top: 6),
                child: Text(
                  action.confirm!,
                  style: const TextStyle(fontSize: 15, height: 1.45),
                ),
              ),
            const SizedBox(height: 16),
            ContentFields(draft: _draft, enabled: !_busy),
            const SizedBox(height: 20),
            BigButton(
              key: const ValueKey('content-act-send'),
              label: action.label,
              danger: action.tone == 'danger',
              busy: _busy,
              onPressed: _send,
            ),
            TextButton(
              onPressed: _busy ? null : () => Navigator.of(context).pop(),
              child: Text(context.l10n.cancel),
            ),
          ],
        ),
      ),
    );
  }
}
