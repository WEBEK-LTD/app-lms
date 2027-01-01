import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:webview_flutter/webview_flutter.dart';

import '../../core/api/staff_models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/adaptive.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import '../content/content_common.dart';
import 'compose_screen.dart';
import 'staff_data.dart';

/// 301 A conversation: its emails, who takes it, who is writing, and
/// answering it from the mailbox it came to.
class MailThreadScreen extends ConsumerStatefulWidget {
  const MailThreadScreen({super.key, required this.threadId});

  final String threadId;

  @override
  ConsumerState<MailThreadScreen> createState() => _MailThreadState();
}

class _MailThreadState extends ConsumerState<MailThreadScreen> {
  bool _marked = false;
  final _open = <String>{};
  final _closed = <String>{};

  FutureProvider<MailConversation> get _provider =>
      mailThreadProvider(widget.threadId);

  /// Read once it's on the screen, here and on the mail server.
  Future<void> _markRead(MailConversation c) async {
    if (_marked || c.thread.unread == 0 || !c.mailbox.canReply) return;
    _marked = true;
    try {
      await ref.read(staffApiProvider).markRead(widget.threadId);
      ref.read(mailChangesProvider.notifier).changed();
    } on Object {
      // It stays unread; opening it again marks it.
    }
  }

  Future<void> _do(Future<void> Function() change, {String? said}) async {
    try {
      await change();
      ref.read(mailChangesProvider.notifier).changed();
      if (!mounted) return;
      if (said != null) showMessage(context, said);
      leaveDetail(context);
    } on Object catch (e) {
      if (mounted) showError(context, e);
    }
  }

  Future<void> _assign(MailConversation c) async {
    final l10n = context.l10n;
    final List<StaffPerson> people;
    try {
      people = await ref.read(staffApiProvider).threadPeople(c.thread.id);
    } on Object catch (e) {
      if (mounted) showError(context, e);
      return;
    }
    if (!mounted) return;
    final chosen = await showModalBottomSheet<String>(
      context: context,
      builder: (sheet) => SafeArea(
        child: ListView(
          shrinkWrap: true,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
              child: Text(
                l10n.tmAssign,
                style: Theme.of(sheet).textTheme.titleLarge,
              ),
            ),
            for (final (id, name) in [
              for (final p in people) (p.id, isolate(p.name)),
              ('', l10n.tmAssignNobody),
            ])
              ListTile(
                leading: Icon(id.isEmpty ? AppIcons.block : AppIcons.person),
                title: Text(name),
                trailing: (c.thread.assignedTo?.id ?? '') == id
                    ? const Icon(AppIcons.check)
                    : null,
                onTap: () => Navigator.pop(sheet, id),
              ),
          ],
        ),
      ),
    );
    if (chosen == null) return;
    try {
      await ref
          .read(staffApiProvider)
          .assign(c.thread.id, chosen.isEmpty ? null : chosen);
      ref
        ..invalidate(_provider)
        ..read(mailChangesProvider.notifier).changed();
    } on Object catch (e) {
      if (mounted) showError(context, e);
    }
  }

  Future<void> _write(ComposeStart start) async {
    await context.push(TeamPaths.compose, extra: start);
    if (mounted) ref.invalidate(_provider);
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final value = ref.watch(_provider);
    ref.listen(_provider, (_, next) {
      if (next.value case final c?) unawaited(_markRead(c));
    });
    final c = value.value;
    final api = ref.read(staffApiProvider);
    final may = c?.mailbox.canReply ?? false;
    final folder = c?.thread.folder;
    return Scaffold(
      appBar: AppBar(
        actions: [
          if (c != null && may) ...[
            if (folder == MailFolder.inbox && c.mailbox.canArchive)
              IconButton(
                tooltip: l10n.archive,
                icon: const Icon(AppIcons.archive),
                onPressed: () => _do(
                  () => api.moveThread(c.thread.id, MailFolder.archive),
                  said: l10n.tmArchived,
                ),
              ),
            if (folder == MailFolder.archive || folder == MailFolder.trash)
              IconButton(
                tooltip: l10n.tmToInbox,
                icon: const Icon(AppIcons.toInbox),
                onPressed: () => _do(
                  () => api.moveThread(c.thread.id, MailFolder.inbox),
                  said: l10n.tmMovedBack,
                ),
              ),
            if (folder != MailFolder.trash && c.mailbox.canTrash)
              IconButton(
                tooltip: l10n.delete,
                icon: const Icon(AppIcons.delete),
                onPressed: () => _do(
                  () => api.moveThread(c.thread.id, MailFolder.trash),
                  said: l10n.tmTrashed,
                ),
              ),
            PopupMenuButton<String>(
              icon: const Icon(AppIcons.options),
              onSelected: (what) => what == 'assign'
                  ? _assign(c)
                  : _do(() => api.markRead(c.thread.id, seen: false)),
              itemBuilder: (_) => [
                PopupMenuItem(value: 'assign', child: Text(l10n.tmAssign)),
                PopupMenuItem(value: 'unread', child: Text(l10n.tmMarkUnread)),
              ],
            ),
          ],
        ],
      ),
      body: AsyncBody(
        value: value,
        onRetry: () => ref.invalidate(_provider),
        builder: (c) => RefreshIndicator(
          onRefresh: pullToRefresh(
            context,
            () => ref.refresh(_provider.future),
          ),
          child: ListView(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 24),
            children: [
              Text(
                isolate(
                  c.thread.subject.isEmpty
                      ? l10n.tmNoSubject
                      : c.thread.subject,
                ),
                style: Theme.of(context).textTheme.titleLarge,
              ),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8,
                runSpacing: 6,
                crossAxisAlignment: WrapCrossAlignment.center,
                children: [
                  MailboxDot(c.mailbox.colour),
                  Text(
                    isolate(c.mailbox.name),
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                  if (c.thread.assignedTo != null)
                    StatusChip(
                      l10n.tmAssignedTo(isolate(c.thread.assignedTo!.name)),
                      tone:
                          c.thread.assignedTo!.id ==
                              ref.watch(staffMeProvider)?.id
                          ? Tone.info
                          : Tone.neutral,
                    ),
                ],
              ),
              for (final p in c.writing)
                Padding(
                  padding: const EdgeInsets.only(top: 12),
                  child: Row(
                    children: [
                      Icon(AppIcons.draft, size: 18, color: context.yb.warning),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          l10n.tmWriting(isolate(p.name)),
                          style: TextStyle(color: context.yb.warning),
                        ),
                      ),
                    ],
                  ),
                ),
              const SizedBox(height: 16),
              for (final (i, m) in c.messages.indexed)
                Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: _MessageCard(
                    message: m,
                    // The last one is open; the others with a touch.
                    open:
                        _open.contains(m.id) ||
                        (i == c.messages.length - 1 && !_closed.contains(m.id)),
                    onToggle: (open) => setState(() {
                      (open ? _open : _closed).add(m.id);
                      (open ? _closed : _open).remove(m.id);
                    }),
                  ),
                ),
            ],
          ),
        ),
      ),
      bottomNavigationBar: c == null || !may || !c.mailbox.enabled
          ? null
          : _Answer(conversation: c, onWrite: _write),
    );
  }
}

/// Reply, reply to everyone, forward; an answer already begun goes on.
class _Answer extends StatelessWidget {
  const _Answer({required this.conversation, required this.onWrite});

  final MailConversation conversation;
  final Future<void> Function(ComposeStart start) onWrite;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final c = conversation;
    final last = c.messages.last;
    final incoming = c.messages.lastWhere(
      (m) => m.incoming,
      orElse: () => last,
    );
    final many = ComposeStart.everyone(incoming, c.mailbox).length > 1;
    return SafeArea(
      child: Container(
        padding: const EdgeInsets.fromLTRB(16, 10, 16, 10),
        decoration: BoxDecoration(
          color: context.yb.background,
          border: Border(top: BorderSide(color: context.yb.line)),
        ),
        child: Row(
          children: [
            Expanded(
              child: FilledButton.icon(
                onPressed: () => onWrite(
                  ComposeStart(
                    conversation: c,
                    answers: incoming,
                    draft: c.draft,
                  ),
                ),
                icon: DirectionalIcon(
                  c.draft == null ? AppIcons.reply : AppIcons.draft,
                  size: 20,
                ),
                label: Text(
                  c.draft == null ? l10n.tmReply : l10n.tmContinueDraft,
                ),
              ),
            ),
            if (many && c.draft == null)
              IconButton(
                tooltip: l10n.tmReplyAll,
                onPressed: () => onWrite(
                  ComposeStart(conversation: c, answers: incoming, all: true),
                ),
                icon: const DirectionalIcon(AppIcons.replyAll),
              ),
            IconButton(
              tooltip: l10n.tmForward,
              onPressed: () => onWrite(
                ComposeStart(mailboxId: c.mailbox.id, forwards: last),
              ),
              icon: const DirectionalIcon(AppIcons.forwardMail),
            ),
          ],
        ),
      ),
    );
  }
}

/// "184 KB", "2.4 MB".
String fileSize(BuildContext context, int bytes) => bytes < 1000 * 1000
    ? '${context.number((bytes / 1000).ceil())} KB'
    : '${context.number((bytes / 100000).round() / 10)} MB';

class _MessageCard extends ConsumerWidget {
  const _MessageCard({
    required this.message,
    required this.open,
    required this.onToggle,
  });

  final MailMessage message;
  final bool open;
  final ValueChanged<bool> onToggle;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final text = Theme.of(context).textTheme;
    final c = context.yb;
    final m = message;
    final who = m.incoming
        ? isolate(m.from.label)
        : m.sentBy == null
        ? isolate(m.from.label)
        : l10n.tmSentFrom(isolate(m.sentBy!.name), isolate(m.from.label));
    String names(List<MailAddress> list) =>
        list.map((a) => isolate(a.label)).join(', ');
    return Panel(
      padding: EdgeInsets.zero,
      color: m.incoming ? null : c.muted,
      child: AnimatedSize(
        duration: MediaQuery.disableAnimationsOf(context)
            ? Duration.zero
            : const Duration(milliseconds: 200),
        curve: Curves.easeOutCubic,
        alignment: Alignment.topCenter,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Semantics(
              button: true,
              expanded: open,
              child: InkWell(
                onTap: () => onToggle(!open),
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Row(
                        children: [
                          Expanded(child: Text(who, style: text.titleSmall)),
                          const SizedBox(width: 8),
                          Text(context.ago(m.at), style: text.bodySmall),
                        ],
                      ),
                      if (!open)
                        MailLine(
                          m.text.replaceAll(RegExp(r'\s+'), ' '),
                          style: text.bodySmall?.copyWith(color: c.ink2),
                        )
                      else ...[
                        const SizedBox(height: 2),
                        Text(
                          [
                            if (m.incoming && m.from.name.isNotEmpty)
                              isolate(m.from.address),
                            l10n.tmTo(names(m.to)),
                            if (m.cc.isNotEmpty) l10n.tmCopy(names(m.cc)),
                            if (m.bcc.isNotEmpty)
                              l10n.tmHiddenCopy(names(m.bcc)),
                            context.dateTime(m.at),
                          ].join('\n'),
                          style: text.bodySmall?.copyWith(color: c.ink2),
                        ),
                      ],
                      if (m.state == 'failed' || m.state == 'sending')
                        Padding(
                          padding: const EdgeInsets.only(top: 8),
                          child: Align(
                            alignment: AlignmentDirectional.centerStart,
                            child: StatusChip(
                              m.state == 'failed'
                                  ? l10n.tmNotSent
                                  : l10n.tmSending,
                              tone: m.state == 'failed' ? Tone.bad : Tone.warn,
                            ),
                          ),
                        ),
                    ],
                  ),
                ),
              ),
            ),
            if (open)
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Directionality(
                      textDirection: m.rtl
                          ? TextDirection.rtl
                          : TextDirection.ltr,
                      child: SelectableText(m.text, style: text.bodyMedium),
                    ),
                    if (m.cut)
                      Padding(
                        padding: const EdgeInsets.only(top: 12),
                        child: Text(l10n.tmLongCut, style: text.bodySmall),
                      ),
                    if (m.html)
                      Align(
                        alignment: AlignmentDirectional.centerStart,
                        child: TextButton.icon(
                          onPressed: () => Navigator.of(context).push(
                            MaterialPageRoute<void>(
                              builder: (_) => MailHtmlScreen(message: m),
                            ),
                          ),
                          icon: const Icon(AppIcons.file, size: 18),
                          label: Text(l10n.tmAsDesigned),
                        ),
                      ),
                    if (m.attachments.isNotEmpty) ...[
                      const SizedBox(height: 12),
                      Text(
                        l10n.tmFiles(m.attachments.length),
                        style: text.labelMedium,
                      ),
                      for (final a in m.attachments)
                        _Attachment(message: m, file: a),
                    ],
                  ],
                ),
              ),
          ],
        ),
      ),
    );
  }
}

/// An attachment: opened in the phone's browser by an address of 5 minutes.
class _Attachment extends ConsumerStatefulWidget {
  const _Attachment({required this.message, required this.file});

  final MailMessage message;
  final MailAttachment file;

  @override
  ConsumerState<_Attachment> createState() => _AttachmentState();
}

class _AttachmentState extends ConsumerState<_Attachment> {
  bool _busy = false;

  Future<void> _open() async {
    if (!widget.file.available) {
      showMessage(context, context.l10n.tmAttachmentGone);
      return;
    }
    setState(() => _busy = true);
    try {
      final url = await ref
          .read(staffApiProvider)
          .attachmentLink(widget.message.id, widget.file.part);
      if (mounted) await openFileAt(context, ref, url, widget.file.name);
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final type = widget.file.type;
    return ListTile(
      contentPadding: EdgeInsets.zero,
      leading: Icon(
        type.startsWith('image/')
            ? AppIcons.image
            : type == 'application/pdf'
            ? AppIcons.pdf
            : AppIcons.file,
      ),
      title: Text(isolate(widget.file.name)),
      subtitle: Text(isolate(fileSize(context, widget.file.size))),
      trailing: _busy
          ? const SizedBox.square(
              dimension: 20,
              child: CircularProgressIndicator(strokeWidth: 2),
            )
          : const Icon(AppIcons.download, size: 20),
      onTap: _busy ? null : _open,
    );
  }
}

/// Draws an email's own page; the tests replace it. [onLink]: a link in it.
typedef MailPageBuilder = Widget Function(
  String html,
  ValueChanged<String> onLink,
);

final mailPageProvider = Provider<MailPageBuilder>(
  (ref) =>
      (html, onLink) => _MailPage(html: html, onLink: onLink),
);

/// 301 An email as its sender designed it: nothing in it runs, its pictures
/// load only when asked for, and its links open outside the app.
class MailHtmlScreen extends ConsumerStatefulWidget {
  const MailHtmlScreen({super.key, required this.message});

  final MailMessage message;

  @override
  ConsumerState<MailHtmlScreen> createState() => _MailHtmlState();
}

class _MailHtmlState extends ConsumerState<MailHtmlScreen> {
  bool _images = false;
  late Future<({String html, int blockedImages})> _page = _load();

  Future<({String html, int blockedImages})> _load() => ref
      .read(staffApiProvider)
      .messageHtml(widget.message.id, images: _images);

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    return Scaffold(
      appBar: AppBar(
        title: Text(
          isolate(
            widget.message.subject.isEmpty
                ? l10n.tmNoSubject
                : widget.message.subject,
          ),
        ),
      ),
      body: FutureBuilder(
        future: _page,
        builder: (context, page) {
          if (page.hasError) {
            return ErrorState(
              error: page.error!,
              onRetry: () => setState(() => _page = _load()),
            );
          }
          final data = page.data;
          if (data == null) return const LoadingState();
          return Column(
            children: [
              if (data.blockedImages > 0)
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 4, 8, 8),
                  child: Row(
                    children: [
                      const Icon(AppIcons.pictures, size: 20),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Text(
                          l10n.tmPicturesBlocked,
                          style: Theme.of(context).textTheme.bodySmall,
                        ),
                      ),
                      TextButton(
                        onPressed: () => setState(() {
                          _images = true;
                          _page = _load();
                        }),
                        child: Text(l10n.tmShowPictures),
                      ),
                    ],
                  ),
                ),
              Expanded(
                child: ref.watch(mailPageProvider)(
                  data.html,
                  (url) => openLink(context, ref, url),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}

class _MailPage extends StatefulWidget {
  const _MailPage({required this.html, required this.onLink});

  final String html;
  final ValueChanged<String> onLink;

  @override
  State<_MailPage> createState() => _MailPageState();
}

class _MailPageState extends State<_MailPage> {
  late final WebViewController _controller = WebViewController()
    ..setJavaScriptMode(JavaScriptMode.disabled)
    ..setNavigationDelegate(
      NavigationDelegate(
        onNavigationRequest: (request) {
          final url = request.url;
          // The page itself; anything else is a link someone pressed.
          if (url == 'about:blank' || url.startsWith('data:')) {
            return NavigationDecision.navigate;
          }
          if (RegExp(r'^(https?|mailto|tel):').hasMatch(url)) {
            widget.onLink(url);
          }
          return NavigationDecision.prevent;
        },
      ),
    )
    ..loadHtmlString(widget.html);

  @override
  void didUpdateWidget(_MailPage old) {
    super.didUpdateWidget(old);
    if (old.html != widget.html) _controller.loadHtmlString(widget.html);
  }

  @override
  Widget build(BuildContext context) => WebViewWidget(controller: _controller);
}
