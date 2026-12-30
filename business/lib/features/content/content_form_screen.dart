import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/api_exception.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/adaptive.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../studio/studio_widgets.dart';
import 'content_common.dart';
import 'content_draft.dart';
import 'content_fields.dart';

/// 315 Adding an entry, changing one, or a page of settings, with the
/// dashboard's own fields, limits and messages.
class ContentFormScreen extends ConsumerStatefulWidget {
  const ContentFormScreen({
    super.key,
    required this.kind,
    this.item,
    this.parent,
    this.single = false,
  });

  final String kind;

  /// The entry changed; null: a new one.
  final String? item;
  final String? parent;

  /// A page of settings: it stays open after saving.
  final bool single;

  @override
  ConsumerState<ContentFormScreen> createState() => _ContentFormScreenState();
}

class _ContentFormScreenState extends ConsumerState<ContentFormScreen> {
  ContentDraft? _draft;
  Object? _error;
  bool _busy = false;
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
          .read(apiProvider)
          .contentForm(
            ref.read(appIdProvider),
            widget.kind,
            item: widget.item,
            parent: widget.parent,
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
          .read(apiProvider)
          .saveContent(
            ref.read(appIdProvider),
            widget.kind,
            draft.input(),
            item: widget.item,
            parent: widget.parent,
            single: widget.single,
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
          Paths.contentItem(widget.kind, saved.id!, parent: widget.parent),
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
          bottomNavigationBar: Material(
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
                  ContentFields(draft: draft, enabled: !_busy, keys: _keys),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
