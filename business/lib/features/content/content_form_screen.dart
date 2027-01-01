import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/content_models.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/adaptive.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';
import 'content_blocks.dart';
import 'content_common.dart';
import 'content_draft.dart';
import 'content_fields.dart';
import 'content_runner.dart';

/// 315 Adding an entry, changing one, or a page of settings, with the
/// dashboard's own fields, limits and messages.
class ContentFormScreen extends ConsumerStatefulWidget {
  const ContentFormScreen({
    super.key,
    required this.kind,
    this.item,
    this.parent,
    this.picks = const {},
    this.single = false,
  });

  final String kind;

  /// The entry changed; null: a new one.
  final String? item;
  final String? parent;
  final Map<String, String> picks;

  /// A page of settings: it stays open after saving.
  final bool single;

  @override
  ConsumerState<ContentFormScreen> createState() => _ContentFormScreenState();
}

class _ContentFormScreenState extends ConsumerState<ContentFormScreen>
    with ContentRunner {
  ContentDraft? _draft;
  Object? _error;
  bool _busy = false;
  late Map<String, String> _picks = {...widget.picks};
  final _keys = <String, GlobalKey>{};

  @override
  void initState() {
    super.initState();
    unawaited(_load());
  }

  @override
  void dispose() {
    _draft?.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() => _error = null);
    try {
      final form = await ref
          .read(contentSourceProvider)
          .form(
            widget.kind,
            item: widget.item,
            parent: widget.parent,
            picks: _picks,
          );
      if (!mounted) return;
      setState(() {
        _draft?.dispose();
        _keys.clear();
        _draft = ContentDraft(form);
      });
    } on Object catch (e) {
      if (mounted) setState(() => _error = e);
    }
  }

  Future<void> _save() async {
    final l10n = context.l10n;
    final draft = _draft!;
    FocusScope.of(context).unfocus();
    if (draft.uploading) return showMessage(context, l10n.photosStillSending);
    if (draft.failedPicture) return showMessage(context, l10n.photoNotSent);
    draft.setErrors(const {});
    setState(() => _busy = true);
    try {
      final saved = await ref
          .read(contentSourceProvider)
          .save(
            widget.kind,
            draft.input(),
            item: widget.item,
            parent: widget.parent,
            single: widget.single,
            picks: _picks,
          );
      if (!mounted) return;
      draft.saved();
      ref.read(contentChangesProvider.notifier).add();
      showMessage(context, saved.message ?? l10n.saved);
      if (widget.single) {
        // The server's own values from here (a price it wrote out in full).
        await _load();
      } else if (widget.item == null && saved.id != null) {
        context.pushReplacement(
          contentPath(
            ref,
            ContentTo(
              widget.kind,
              as: ContentAs.item,
              item: saved.id,
              parent: widget.parent,
            ),
          ),
        );
      } else {
        context.pop();
      }
    } on ApiException catch (e) {
      if (!mounted) return;
      draft.setErrors(e.fieldErrors);
      if (draft.showsErrors) {
        _showFirst(draft.firstWrong);
        showMessage(context, l10n.checkFields);
      } else {
        showError(context, e);
      }
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  /// A button under the form: a test or a count with what is typed in it, or
  /// one that changes what is saved (back to the start), which is read again.
  Future<void> _tool(ContentAction action) async {
    final draft = _draft!;
    FocusScope.of(context).unfocus();
    if (action.withForm) draft.setErrors(const {});
    final acted = await press(action, (input) async {
      if (!action.withForm) {
        return ref
            .read(contentSourceProvider)
            .act(
              widget.kind,
              action.id,
              input: input,
              of: widget.item,
              parent: widget.parent,
              picks: _picks,
            );
      }
      final typed = draft.input();
      try {
        return await ref
            .read(contentSourceProvider)
            .act(
              widget.kind,
              action.id,
              input: ContentInput(
                values: {...typed.values, ...input.values},
                rows: {...typed.rows, ...input.rows},
                pictures: {...typed.pictures, ...input.pictures},
              ),
              of: widget.item,
              parent: widget.parent,
              picks: _picks,
            );
      } on ApiException catch (e) {
        draft.setErrors(e.fieldErrors);
        if (draft.showsErrors) _showFirst(draft.firstWrong);
        rethrow;
      }
    });
    if (acted == null || !mounted || action.withForm) return;
    ref.read(contentChangesProvider.notifier).add();
    await _load();
  }

  Future<void> _pick(String name, String value) async {
    if ((_draft?.dirty ?? false) &&
        !await confirm(
          context,
          title: context.l10n.leaveFormTitle,
          text: context.l10n.leaveFormText,
          action: context.l10n.leaveForm,
          destructive: true,
        )) {
      return;
    }
    if (!mounted) return;
    _picks = {
      for (final p in _draft?.form.picks ?? const <ContentPick>[])
        p.name: p.value,
      name: value,
    };
    await _load();
  }

  void _showFirst(String? field) {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final at = _keys[field]?.currentContext;
      if (at != null && at.mounted) {
        unawaited(
          Scrollable.ensureVisible(
            at,
            alignment: 0.15,
            duration: const Duration(milliseconds: 250),
          ),
        );
      }
    });
  }

  Future<void> _leave() async {
    final l10n = context.l10n;
    final ok = await confirm(
      context,
      title: l10n.leaveFormTitle,
      text: l10n.leaveFormText,
      action: l10n.leaveForm,
      destructive: true,
    );
    if (ok && mounted) {
      _draft?.saved();
      setState(() {});
      context.pop();
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final draft = _draft;
    if (draft == null) {
      return Scaffold(
        appBar: AppBar(),
        body: _error == null
            ? const LoadingState()
            : ErrorState(error: _error!, onRetry: _load),
      );
    }
    return ListenableBuilder(
      listenable: draft,
      builder: (context, _) => PopScope(
        canPop: !draft.dirty || _busy,
        onPopInvokedWithResult: (popped, _) {
          if (!popped) unawaited(_leave());
        },
        child: Scaffold(
          appBar: AppBar(title: Text(draft.form.title ?? l10n.edit)),
          bottomNavigationBar: !draft.form.canSave || draft.form.fields.isEmpty
              ? null
              : Material(
                  color: context.yb.background,
                  child: SafeArea(
                    minimum: const EdgeInsets.fromLTRB(16, 8, 16, 12),
                    child: ReadingWidth(
                      child: SizedBox(
                        width: double.infinity,
                        child: BigButton(
                          key: const ValueKey('content-save'),
                          label: l10n.save,
                          busy: _busy,
                          onPressed: _save,
                        ),
                      ),
                    ),
                  ),
                ),
          body: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 24),
            child: ReadingWidth(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (draft.form.picks.isNotEmpty)
                    ContentPicks(
                      picks: draft.form.picks,
                      padding: const EdgeInsets.only(bottom: 12),
                      onChanged: (name, value) => unawaited(_pick(name, value)),
                    ),
                  if (!draft.form.canSave)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: ContentNote(
                        text: l10n.viewOnlyText,
                        tone: Tone.info,
                      ),
                    ),
                  for (final section in draft.form.head)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: ContentSectionView(
                        section: section,
                        padded: true,
                        busy: busy,
                        onAction: _tool,
                        onFile: contentFileOpener(
                          ref,
                          widget.kind,
                          parent: widget.parent,
                          picks: _picks,
                        ),
                      ),
                    ),
                  for (final message in draft.otherErrors)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 12),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Icon(AppIcons.error, color: context.yb.danger),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Text(
                              message,
                              style: TextStyle(
                                fontSize: 14,
                                height: 1.4,
                                color: context.yb.danger,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  if (draft.form.fields.isNotEmpty || draft.form.head.isEmpty)
                    ContentFields(
                      draft: draft,
                      enabled: !_busy && draft.form.canSave,
                      keys: _keys,
                    ),
                  if (draft.form.tools.isNotEmpty)
                    ContentButtons(
                      actions: draft.form.tools,
                      busy: busy,
                      onAction: _tool,
                    ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
