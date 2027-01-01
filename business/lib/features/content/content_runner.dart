import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/api/content_models.dart';
import '../../core/widgets/adaptive.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';
import 'content_action_sheet.dart';
import 'content_blocks.dart';
import 'content_common.dart';

/// 326 Pressing a button the server describes, wherever it is: what it asks
/// for first, its question, and what it answers.
mixin ContentRunner<T extends ConsumerStatefulWidget> on ConsumerState<T> {
  /// The button being pressed.
  String? busy;

  /// Opens a file of what this screen shows.
  OpenFile get files;

  /// Null: the person changed their mind, or it was refused (and said).
  Future<ContentActed?> press(
    ContentAction action,
    Future<ContentActed> Function(ContentInput input) send,
  ) async {
    ContentActed? acted;
    if (action.fields.isNotEmpty) {
      acted = await showContentAction(context, action, send);
    } else {
      if (action.confirm != null) {
        final ok = await confirm(
          context,
          title: action.label,
          text: action.confirm,
          action: action.label,
          destructive: action.tone == 'danger',
        );
        if (!ok || !mounted) return null;
      }
      setState(() => busy = action.id);
      try {
        acted = await send(ContentInput(values: action.values));
      } on Object catch (e) {
        if (mounted) showError(context, e);
      } finally {
        if (mounted) setState(() => busy = null);
      }
    }
    if (acted == null || !mounted) return acted;
    if (acted.shows.isNotEmpty) {
      await showContentAnswer(context, action.label, acted, onFile: files);
    } else if (!action.withForm || acted.message != null) {
      showMessage(context, acted.message ?? context.l10n.saved);
    }
    return acted;
  }
}

/// What a button answered: a new key, recovery codes, a count, a preview.
Future<void> showContentAnswer(
  BuildContext context,
  String title,
  ContentActed acted, {
  OpenFile? onFile,
}) => showModalBottomSheet<void>(
  context: context,
  showDragHandle: true,
  isScrollControlled: true,
  useSafeArea: true,
  constraints: const BoxConstraints(maxWidth: readingWidth),
  builder: (_) =>
      sameContent(context, _Answer(title: title, acted: acted, onFile: onFile)),
);

class _Answer extends StatelessWidget {
  const _Answer({required this.title, required this.acted, this.onFile});

  final String title;
  final ContentActed acted;
  final OpenFile? onFile;

  @override
  Widget build(BuildContext context) => SingleChildScrollView(
    padding: const EdgeInsets.fromLTRB(16, 0, 16, 20),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: [
        Text(title, style: Theme.of(context).textTheme.titleLarge),
        if (acted.message != null)
          Padding(
            padding: const EdgeInsets.only(top: 6),
            child: Text(
              acted.message!,
              style: const TextStyle(fontSize: 15, height: 1.45),
            ),
          ),
        for (final section in acted.shows)
          ContentSectionView(section: section, padded: true, onFile: onFile),
        const SizedBox(height: 20),
        BigButton(
          key: const ValueKey('content-answer-close'),
          label: context.l10n.orderDone,
          onPressed: () => Navigator.of(context).pop(),
        ),
      ],
    ),
  );
}

/// The dashboard's buttons, two beside each other where they fit.
class ContentButtons extends StatelessWidget {
  const ContentButtons({
    super.key,
    required this.actions,
    required this.busy,
    required this.onAction,
  });

  final List<ContentAction> actions;
  final String? busy;
  final ValueChanged<ContentAction> onAction;

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, box) {
      final half = (box.maxWidth - 10) / 2;
      return Wrap(
        spacing: 10,
        runSpacing: 10,
        children: [
          for (final a in actions)
            SizedBox(
              // The main one, or a long name, takes the line.
              width:
                  actions.length == 1 ||
                      a.tone == 'primary' ||
                      a.label.length > half / 10
                  ? box.maxWidth
                  : half,
              child: BigButton(
                key: ValueKey('act-${a.id}'),
                label: a.label,
                filled: a.tone == 'primary',
                danger: a.tone == 'danger',
                busy: busy == a.id,
                onPressed: busy != null ? null : () => onAction(a),
              ),
            ),
        ],
      );
    },
  );
}
