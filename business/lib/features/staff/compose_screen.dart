import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/staff_models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/services/media_picker.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import 'staff_data.dart';
import 'staff_work.dart' show editText;

/// What the writing screen starts from.
class ComposeStart {
  const ComposeStart({
    this.mailboxId,
    this.conversation,
    this.answers,
    this.all = false,
    this.forwards,
    this.draft,
  });

  final String? mailboxId;

  /// The conversation an answer goes in, with the email it answers.
  final MailConversation? conversation;
  final MailMessage? answers;
  final bool all;
  final MailMessage? forwards;
  final MailDraft? draft;

  /// Who an answer goes to: Reply-To, else who wrote it; for one we sent, the
  /// same people again.
  static List<String> sender(MailMessage m) => !m.incoming
      ? [for (final a in m.to) a.address]
      : m.replyTo.isNotEmpty
      ? [for (final a in m.replyTo) a.address]
      : [m.from.address];

  /// Everyone on it but the mailbox itself.
  static List<String> everyone(MailMessage m, Mailbox box) => {
    ...sender(m),
    for (final a in [...m.to, ...m.cc]) a.address,
  }.where((a) => a.toLowerCase() != box.address.toLowerCase()).toList();
}

/// The most the attachments of an email are together.
const attachmentsMost = 4000000;

/// 301 Writing an email: a new one from any mailbox, an answer from the one
/// it came to, or a forward. What is typed is kept as a draft as it's typed.
class ComposeScreen extends ConsumerStatefulWidget {
  const ComposeScreen({super.key, required this.start});

  final ComposeStart start;

  @override
  ConsumerState<ComposeScreen> createState() => _ComposeState();
}

class _ComposeState extends ConsumerState<ComposeScreen> {
  late final _to = TextEditingController();
  late final _cc = TextEditingController();
  final _bcc = TextEditingController();
  late final _subject = TextEditingController();
  late final _text = TextEditingController();
  final _files = <OutgoingFile>[];
  late final String _draftId = widget.start.draft?.id ?? newUuid();

  /// The same one however often Send is pressed, so it goes once.
  final String _sendKey = newUuid();
  String? _box;
  bool _copies = false;
  bool _withFiles = true;
  bool _busy = false;
  bool _dirty = false;
  bool _kept = false;
  bool _sent = false;
  Timer? _saving;

  @override
  void initState() {
    super.initState();
    final s = widget.start;
    final draft = s.draft;
    final answered = s.answers;
    _box = s.conversation?.mailbox.id ?? draft?.mailboxId ?? s.mailboxId;
    if (draft != null) {
      _to.text = draft.to.map((a) => a.address).join(', ');
      _cc.text = draft.cc.map((a) => a.address).join(', ');
      _bcc.text = draft.bcc.map((a) => a.address).join(', ');
      _subject.text = draft.subject;
      _text.text = draft.text;
    } else if (answered != null) {
      final box = s.conversation!.mailbox;
      final first = ComposeStart.sender(answered);
      _to.text = first.join(', ');
      if (s.all) {
        _cc.text = ComposeStart.everyone(
          answered,
          box,
        ).where((a) => !first.contains(a)).join(', ');
      }
      _subject.text = _prefixed('Re:', answered.subject);
    } else if (s.forwards case final m?) {
      _subject.text = _prefixed('Fwd:', m.subject);
    }
    _copies = _cc.text.isNotEmpty || _bcc.text.isNotEmpty;
    for (final c in [_to, _cc, _bcc, _subject, _text]) {
      c.addListener(_changed);
    }
  }

  static String _prefixed(String prefix, String subject) =>
      subject.toLowerCase().startsWith(prefix.toLowerCase())
      ? subject
      : '$prefix $subject'.trim();

  @override
  void dispose() {
    _saving?.cancel();
    for (final c in [_to, _cc, _bcc, _subject, _text]) {
      c.dispose();
    }
    super.dispose();
  }

  void _changed() {
    _dirty = true;
    _saving?.cancel();
    _saving = Timer(const Duration(seconds: 2), _saveDraft);
  }

  /// A forward isn't kept: its draft wouldn't know what it forwards.
  bool get _keeps => widget.start.forwards == null;

  Future<void> _saveDraft() async {
    if (!_dirty || !_keeps || _sent || _busy || _box == null) return;
    if (_text.text.trim().isEmpty && !_kept) return;
    _dirty = false;
    try {
      await ref
          .read(staffApiProvider)
          .saveDraft(
            _draftId,
            mailboxId: _box,
            threadId: widget.start.conversation?.thread.id,
            to: typedAddresses(_to.text),
            cc: typedAddresses(_cc.text),
            bcc: typedAddresses(_bcc.text),
            subject: _subject.text,
            text: _text.text,
          );
      if (mounted) setState(() => _kept = true);
    } on Object {
      // Tried again with the next letter, or when the screen closes.
      _dirty = true;
    }
  }

  Future<void> _attach() async {
    final file = await ref.read(mediaPickerProvider).pick(PickSource.gallery);
    if (file == null || !mounted) return;
    final now = _files.fold(0, (n, f) => n + f.bytes.length);
    if (now + file.size > attachmentsMost) {
      showMessage(context, context.l10n.tmAttachLimit);
      return;
    }
    final bytes = await file.read(0, file.size);
    if (mounted) {
      setState(() => _files.add(OutgoingFile(file.name, file.type, bytes)));
    }
  }

  Future<void> _template() async {
    final chosen = await showModalBottomSheet<MailTemplate>(
      context: context,
      builder: (_) => const _Templates(),
    );
    if (chosen == null || !mounted) return;
    final before = _text.text;
    final at = _text.selection.isValid ? _text.selection.start : before.length;
    _text.value = TextEditingValue(
      text: before.replaceRange(at, at, chosen.text),
      selection: TextSelection.collapsed(offset: at + chosen.text.length),
    );
  }

  Future<void> _send({bool force = false}) async {
    final l10n = context.l10n;
    final to = typedAddresses(_to.text);
    final cc = typedAddresses(_cc.text);
    final bcc = typedAddresses(_bcc.text);
    final wrong = [
      ...to,
      ...cc,
      ...bcc,
    ].where((a) => !isAddress(a)).firstOrNull;
    final forwards = widget.start.forwards;
    final missing = to.isEmpty
        ? l10n.tmAddressMissing
        : wrong != null
        ? l10n.tmAddressWrong(isolate(wrong))
        : _text.text.trim().isEmpty && forwards == null
        ? l10n.tmBodyMissing
        : null;
    if (missing != null) {
      showMessage(context, missing);
      return;
    }
    FocusScope.of(context).unfocus();
    _saving?.cancel();
    setState(() => _busy = true);
    final conversation = widget.start.conversation;
    try {
      await ref
          .read(staffApiProvider)
          .send(
            OutgoingMail(
              sendKey: _sendKey,
              mailboxId: _box,
              threadId: conversation?.thread.id,
              replyTo: widget.start.answers?.id,
              seenIds: [for (final m in conversation?.messages ?? []) m.id],
              force: force,
              forwardOf: forwards?.id,
              forwardAttachments: _withFiles,
              draftId: _keeps ? _draftId : null,
              to: to,
              cc: cc,
              bcc: bcc,
              subject: _subject.text.trim(),
              text: _text.text,
              files: _files,
            ),
          );
      _sent = true;
      ref.read(mailChangesProvider.notifier).changed();
      if (!mounted) return;
      showMessage(context, l10n.tmSent);
      context.pop();
    } on ApiException catch (e) {
      if (!mounted) return;
      setState(() => _busy = false);
      if (e.code == 'answered_meanwhile') {
        await _answeredMeanwhile();
      } else {
        showError(context, e);
      }
    } on Object catch (e) {
      if (!mounted) return;
      setState(() => _busy = false);
      showError(context, e);
    }
  }

  Future<void> _answeredMeanwhile() async {
    final l10n = context.l10n;
    _dirty = true;
    await _saveDraft();
    if (!mounted) return;
    final send = await showDialog<bool>(
      context: context,
      builder: (dialog) => AlertDialog(
        title: Text(l10n.tmAnsweredMeanwhile),
        content: Text(l10n.tmAnsweredMeanwhileText),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialog, true),
            child: Text(l10n.tmSendAnyway),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(dialog, false),
            child: Text(l10n.tmReadFirst),
          ),
        ],
      ),
    );
    if (!mounted || send == null) return;
    // Back to the conversation, which loads again; the draft waits there.
    send ? await _send(force: true) : context.pop();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final text = Theme.of(context).textTheme;
    final c = context.yb;
    final boxes = [
      for (final b in ref.watch(mailboxesProvider).value?.items ?? <Mailbox>[])
        if (b.canReply && b.enabled) b,
    ];
    if (_box == null && boxes.isNotEmpty) _box = boxes.first.id;
    final box =
        widget.start.conversation?.mailbox ??
        boxes.where((b) => b.id == _box).firstOrNull;
    final answering = widget.start.conversation != null;
    final forwards = widget.start.forwards;
    Widget line(
      String label,
      TextEditingController controller, {
      Widget? trailing,
      bool addresses = true,
      String? hint,
    }) => Container(
      decoration: BoxDecoration(
        border: Border(bottom: BorderSide(color: c.line)),
      ),
      child: Row(
        children: [
          Expanded(
            child: TextField(
              controller: controller,
              keyboardType: addresses
                  ? TextInputType.emailAddress
                  : TextInputType.text,
              autocorrect: !addresses,
              textDirection: addresses ? TextDirection.ltr : null,
              textAlign: addresses && context.lang == 'ar'
                  ? TextAlign.right
                  : TextAlign.start,
              maxLines: null,
              decoration: InputDecoration(
                labelText: label,
                hintText: hint,
                filled: false,
                border: InputBorder.none,
                enabledBorder: InputBorder.none,
                focusedBorder: InputBorder.none,
                contentPadding: const EdgeInsets.symmetric(vertical: 10),
              ),
            ),
          ),
          ?trailing,
        ],
      ),
    );
    return PopScope(
      onPopInvokedWithResult: (_, _) => unawaited(_saveDraft()),
      child: Scaffold(
        appBar: AppBar(
          title: Text(
            answering
                ? l10n.tmReply
                : forwards != null
                ? l10n.tmForward
                : l10n.tmNewEmail,
          ),
          actions: [
            Padding(
              padding: const EdgeInsetsDirectional.only(end: 12),
              child: FilledButton.icon(
                style: FilledButton.styleFrom(
                  minimumSize: const Size(64, 40),
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                ),
                onPressed: _busy || box == null ? null : _send,
                icon: _busy
                    ? SizedBox.square(
                        dimension: 16,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: c.ink2,
                        ),
                      )
                    : const DirectionalIcon(AppIcons.send, size: 18),
                label: Text(_busy ? l10n.tmSending : l10n.send),
              ),
            ),
          ],
        ),
        body: ListView(
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 24),
          children: [
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 10),
              child: Row(
                children: [
                  Text('${l10n.tmFrom}  ', style: text.bodySmall),
                  if (box != null) MailboxDot(box.colour),
                  const SizedBox(width: 8),
                  Expanded(
                    child: answering || boxes.length < 2
                        ? Text(isolate(box?.address ?? ''))
                        : DropdownButton<String>(
                            value: box?.id,
                            isExpanded: true,
                            isDense: true,
                            underline: const SizedBox.shrink(),
                            items: [
                              for (final b in boxes)
                                DropdownMenuItem(
                                  value: b.id,
                                  child: Text(
                                    isolate(b.address),
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                ),
                            ],
                            onChanged: (id) {
                              setState(() => _box = id);
                              _changed();
                            },
                          ),
                  ),
                ],
              ),
            ),
            Divider(color: c.line),
            line(
              l10n.tmToField,
              _to,
              hint: l10n.tmAddressesHint,
              trailing: _copies
                  ? null
                  : TextButton(
                      onPressed: () => setState(() => _copies = true),
                      child: Text(l10n.tmAddCopy),
                    ),
            ),
            if (_copies) ...[line(l10n.tmCc, _cc), line(l10n.tmBcc, _bcc)],
            line(l10n.tmSubject, _subject, addresses: false),
            TextField(
              controller: _text,
              autofocus: answering,
              minLines: 8,
              maxLines: null,
              keyboardType: TextInputType.multiline,
              textCapitalization: TextCapitalization.sentences,
              decoration: InputDecoration(
                hintText: l10n.tmBody,
                filled: false,
                border: InputBorder.none,
                enabledBorder: InputBorder.none,
                focusedBorder: InputBorder.none,
                contentPadding: const EdgeInsets.symmetric(vertical: 14),
              ),
            ),
            if (box?.signature != null)
              Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: Text(
                  '${l10n.tmSignature}\n${isolate(box!.signature!)}',
                  style: text.bodySmall?.copyWith(color: c.ink2),
                ),
              ),
            for (final f in _files)
              ListTile(
                contentPadding: EdgeInsets.zero,
                leading: const Icon(AppIcons.image),
                title: Text(isolate(f.name)),
                trailing: IconButton(
                  tooltip: l10n.delete,
                  onPressed: () => setState(() => _files.remove(f)),
                  icon: const Icon(AppIcons.close),
                ),
              ),
            if (forwards != null && forwards.attachments.isNotEmpty)
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                title: Text(l10n.tmForwardFiles),
                subtitle: Text(l10n.tmFiles(forwards.attachments.length)),
                value: _withFiles,
                onChanged: (v) => setState(() => _withFiles = v),
              ),
          ],
        ),
        bottomNavigationBar: SafeArea(
          child: Padding(
            padding: EdgeInsets.fromLTRB(
              8,
              4,
              16,
              4 + MediaQuery.viewInsetsOf(context).bottom,
            ),
            child: Row(
              children: [
                IconButton(
                  tooltip: l10n.tmReadyAnswers,
                  onPressed: _busy ? null : _template,
                  icon: const Icon(AppIcons.readyAnswers),
                ),
                IconButton(
                  tooltip: l10n.tmAttachPhoto,
                  onPressed: _busy ? null : _attach,
                  icon: const Icon(AppIcons.attach),
                ),
                const Spacer(),
                if (_kept) Text(l10n.tmDraftSaved, style: text.bodySmall),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _Templates extends ConsumerWidget {
  const _Templates();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    return SafeArea(
      child: SizedBox(
        height: 420,
        child: AsyncBody(
          value: ref.watch(mailTemplatesProvider),
          onRetry: () => ref.invalidate(mailTemplatesProvider),
          builder: (list) => list.isEmpty
              ? MessageState(
                  icon: AppIcons.readyAnswers,
                  title: l10n.tmNoTemplates,
                  text: l10n.tmNoTemplatesText,
                  action: OutlinedButton(
                    onPressed: () {
                      Navigator.pop(context);
                      context.push(TeamPaths.templates);
                    },
                    child: Text(l10n.tmTemplateNew),
                  ),
                )
              : ListView(
                  children: [
                    for (final t in list)
                      ListTile(
                        title: Text(isolate(t.name)),
                        subtitle: Text(
                          isolate(t.text.replaceAll(RegExp(r'\s+'), ' ')),
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                        ),
                        onTap: () => Navigator.pop(context, t),
                      ),
                  ],
                ),
        ),
      ),
    );
  }
}

/// 301 The whole team's ready answers: add, change, delete.
class TemplatesScreen extends ConsumerWidget {
  const TemplatesScreen({super.key});

  Future<void> _edit(
    BuildContext context,
    WidgetRef ref,
    MailTemplate? t,
  ) async {
    final l10n = context.l10n;
    final name = await _name(context, t?.name ?? '');
    if (name == null || name.isEmpty || !context.mounted) return;
    final text = await editText(
      context,
      title: l10n.tmTemplateText,
      initial: t?.text ?? '',
    );
    if (text == null || text.isEmpty) return;
    try {
      await ref.read(staffApiProvider).saveTemplate(t?.id, name, text);
    } on Object catch (e) {
      if (context.mounted) showError(context, e);
    }
    ref.invalidate(mailTemplatesProvider);
  }

  static Future<String?> _name(BuildContext context, String initial) {
    var value = initial;
    return showDialog<String>(
      context: context,
      builder: (dialog) => AlertDialog(
        title: Text(dialog.l10n.tmTemplateName),
        content: TextFormField(
          initialValue: initial,
          autofocus: true,
          maxLength: 80,
          onChanged: (v) => value = v,
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(dialog),
            child: Text(dialog.l10n.cancel),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(dialog, value.trim()),
            child: Text(dialog.l10n.tmNext),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    return Scaffold(
      appBar: AppBar(title: Text(l10n.tmReadyAnswers)),
      floatingActionButton: FloatingActionButton.extended(
        backgroundColor: context.yb.ink,
        foregroundColor: context.yb.onInk,
        onPressed: () => _edit(context, ref, null),
        icon: const Icon(AppIcons.add),
        label: Text(l10n.tmTemplateNew),
      ),
      body: AsyncBody(
        value: ref.watch(mailTemplatesProvider),
        onRetry: () => ref.invalidate(mailTemplatesProvider),
        builder: (list) => list.isEmpty
            ? EmptyState(
                title: l10n.tmNoTemplates,
                text: l10n.tmNoTemplatesText,
                icon: AppIcons.readyAnswers,
              )
            : ListView(
                padding: const EdgeInsets.fromLTRB(16, 8, 16, 96),
                children: [
                  for (final t in list)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 10),
                      child: Panel(
                        padding: EdgeInsets.zero,
                        child: StaffRow(
                          title: isolate(t.name),
                          subtitle: isolate(t.text),
                          trailing: IconButton(
                            tooltip: l10n.delete,
                            icon: const Icon(AppIcons.delete),
                            onPressed: () async {
                              final ok = await confirm(
                                context,
                                title: l10n.tmTemplateDelete,
                                action: l10n.delete,
                                destructive: true,
                              );
                              if (!ok) return;
                              try {
                                await ref
                                    .read(staffApiProvider)
                                    .deleteTemplate(t.id);
                              } on Object catch (e) {
                                if (context.mounted) showError(context, e);
                              }
                              ref.invalidate(mailTemplatesProvider);
                            },
                          ),
                          onTap: () => _edit(context, ref, t),
                        ),
                      ),
                    ),
                ],
              ),
      ),
    );
  }
}
