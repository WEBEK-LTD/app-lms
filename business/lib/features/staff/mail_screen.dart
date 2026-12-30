import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/staff_models.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/session.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/adaptive.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/paged_list.dart';
import '../../core/widgets/states.dart';
import 'compose_screen.dart';
import 'staff_data.dart';

String folderName(BuildContext context, MailFolder folder) => switch (folder) {
  MailFolder.inbox => context.l10n.tmInbox,
  MailFolder.archive => context.l10n.tmFolder_archive,
  MailFolder.sent => context.l10n.tmFolder_sent,
  MailFolder.trash => context.l10n.tmFolder_trash,
};

/// 301 The team's email: every mailbox the person uses together, or one at a
/// time; its folders, what's unread or theirs, and the search.
class MailScreen extends ConsumerStatefulWidget {
  const MailScreen({super.key});

  @override
  ConsumerState<MailScreen> createState() => _MailScreenState();
}

class _MailScreenState extends ConsumerState<MailScreen> {
  final _list = GlobalKey<PagedListState<MailThread>>();
  String? _box;
  MailFolder _folder = MailFolder.inbox;
  bool _unread = false;
  bool _mine = false;
  bool _searching = false;
  String _query = '';
  Timer? _typing;

  @override
  void dispose() {
    _typing?.cancel();
    super.dispose();
  }

  Future<void> _refresh() async {
    try {
      // The server looks in the mailboxes now, not at its next minute.
      await ref.read(staffApiProvider).checkMail(mailboxId: _box);
    } on Object catch (e) {
      if (mounted) showError(context, e);
    }
    ref.invalidate(mailboxesProvider);
  }

  Future<void> _move(MailThread t, MailFolder to) async {
    final l10n = context.l10n;
    final messenger = ScaffoldMessenger.of(context);
    final api = ref.read(staffApiProvider);
    final changes = ref.read(mailChangesProvider.notifier);
    try {
      await api.moveThread(t.id, to);
    } on Object catch (e) {
      if (mounted) showError(context, e);
      changes.changed();
      return;
    }
    changes.changed();
    messenger
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(
          content: Text(
            to == MailFolder.archive ? l10n.tmArchived : l10n.tmTrashed,
          ),
          action: SnackBarAction(
            label: l10n.tmUndo,
            onPressed: () async {
              await api.moveThread(t.id, MailFolder.inbox);
              changes.changed();
            },
          ),
        ),
      );
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final value = ref.watch(mailboxesProvider);
    final boxes = value.value;
    ref.listen(mailChangesProvider, (_, _) => _list.currentState?.reload());
    // The mailbox chosen was taken away meanwhile.
    if (boxes != null &&
        _box != null &&
        !boxes.items.any((b) => b.id == _box)) {
      _box = null;
    }
    final canWrite = boxes?.items.any((b) => b.canReply && b.enabled) ?? false;
    return Scaffold(
      appBar: AppBar(
        title: _searching
            ? TextField(
                autofocus: true,
                textInputAction: TextInputAction.search,
                decoration: InputDecoration(
                  hintText: l10n.tmMailSearch(
                    context.number(boxes?.keepDays ?? 90),
                  ),
                  border: InputBorder.none,
                  enabledBorder: InputBorder.none,
                  focusedBorder: InputBorder.none,
                  filled: false,
                ),
                onChanged: (v) {
                  _typing?.cancel();
                  _typing = Timer(const Duration(milliseconds: 400), () {
                    if (mounted) setState(() => _query = v.trim());
                  });
                },
              )
            : PopupMenuButton<MailFolder?>(
                tooltip: folderName(context, _folder),
                position: PopupMenuPosition.under,
                onSelected: (f) => setState(() => _folder = f ?? _folder),
                itemBuilder: (context) => [
                  for (final f in MailFolder.values)
                    PopupMenuItem(
                      value: f,
                      child: Row(
                        children: [
                          Icon(switch (f) {
                            MailFolder.inbox => AppIcons.empty,
                            MailFolder.archive => AppIcons.archive,
                            MailFolder.sent => AppIcons.sentMail,
                            MailFolder.trash => AppIcons.delete,
                          }, size: 20),
                          const SizedBox(width: 12),
                          Text(folderName(context, f)),
                        ],
                      ),
                    ),
                  PopupMenuItem(
                    onTap: () => context.push(TeamPaths.drafts),
                    child: Row(
                      children: [
                        const Icon(AppIcons.draft, size: 20),
                        const SizedBox(width: 12),
                        Text(l10n.tmDrafts),
                      ],
                    ),
                  ),
                ],
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Flexible(child: Text(folderName(context, _folder))),
                    const SizedBox(width: 4),
                    const Icon(AppIcons.expand, size: 22),
                  ],
                ),
              ),
        actions: [
          PopupMenuButton<String>(
            tooltip: l10n.tmFilter,
            position: PopupMenuPosition.under,
            icon: Badge(
              isLabelVisible: _unread || _mine,
              smallSize: 8,
              child: const Icon(AppIcons.filter),
            ),
            onSelected: (what) => setState(
              () => what == 'unread' ? _unread = !_unread : _mine = !_mine,
            ),
            itemBuilder: (_) => [
              CheckedPopupMenuItem(
                value: 'unread',
                checked: _unread,
                child: Text(l10n.tmUnreadOnly),
              ),
              CheckedPopupMenuItem(
                value: 'mine',
                checked: _mine,
                child: Text(l10n.tmMineOnly),
              ),
            ],
          ),
          IconButton(
            tooltip: _searching ? l10n.cancel : l10n.searchAction,
            icon: Icon(_searching ? AppIcons.close : AppIcons.search),
            onPressed: () => setState(() {
              _searching = !_searching;
              _typing?.cancel();
              _query = '';
            }),
          ),
        ],
      ),
      floatingActionButton: canWrite
          ? FloatingActionButton.extended(
              backgroundColor: context.yb.ink,
              foregroundColor: context.yb.onInk,
              onPressed: () => context.push(
                TeamPaths.compose,
                extra: ComposeStart(mailboxId: _box),
              ),
              icon: const Icon(AppIcons.edit),
              label: Text(l10n.tmNewEmail),
            )
          : null,
      body: AsyncBody(
        value: value,
        onRetry: () => ref.invalidate(mailboxesProvider),
        builder: (boxes) => boxes.items.isEmpty
            ? MessageState(
                icon: AppIcons.mailboxes,
                title: l10n.tmNoMailboxes,
                text: l10n.tmNoMailboxesText,
                action: FilledButton(
                  onPressed: () => context.push(TeamPaths.mailboxes),
                  child: Text(l10n.tmConnectMailbox),
                ),
              )
            : Column(
                children: [
                  if (boxes.items.length > 1 || _unread || _mine)
                    _Boxes(
                      boxes: boxes.items,
                      selected: _box,
                      unread: _unread,
                      mine: _mine,
                      onBox: (id) => setState(() => _box = id),
                      onUnread: (v) => setState(() => _unread = v),
                      onMine: (v) => setState(() => _mine = v),
                    ),
                  for (final b in boxes.items)
                    if (b.problem != null &&
                        b.enabled &&
                        (_box == null || _box == b.id))
                      _Problem(b),
                  Expanded(
                    child: PagedList<MailThread>(
                      key: _list,
                      filter: '$_box $_folder $_unread $_mine $_query',
                      beforeReload: _refresh,
                      spacing: 0,
                      padding: const EdgeInsets.only(top: 4, bottom: 96),
                      load: (page) => ref
                          .read(staffApiProvider)
                          .threads(
                            page: page,
                            mailboxId: _box,
                            folder: _folder,
                            unread: _unread,
                            mine: _mine,
                            query: _query,
                          ),
                      empty: EmptyState(
                        title: l10n.tmNoMail,
                        text: _folder == MailFolder.inbox && _query.isEmpty
                            ? l10n.tmNoMailText
                            : null,
                        icon: AppIcons.email,
                      ),
                      itemBuilder: (context, t) => _ThreadRow(
                        thread: t,
                        box: boxes.items
                            .where((b) => b.id == t.mailboxId)
                            .firstOrNull,
                        showBox: _box == null && boxes.items.length > 1,
                        onMove: (to) => _move(t, to),
                      ),
                    ),
                  ),
                ],
              ),
      ),
    );
  }
}

class _Boxes extends StatelessWidget {
  const _Boxes({
    required this.boxes,
    required this.selected,
    required this.unread,
    required this.mine,
    required this.onBox,
    required this.onUnread,
    required this.onMine,
  });

  final List<Mailbox> boxes;
  final String? selected;
  final bool unread;
  final bool mine;
  final ValueChanged<String?> onBox;
  final ValueChanged<bool> onUnread;
  final ValueChanged<bool> onMine;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    String label(String name, int count) =>
        count > 0 ? '$name ${context.number(count)}' : name;
    return SizedBox(
      height: 52,
      child: ListView(
        // Back to its start as a filter goes on: it is said there.
        key: ValueKey((unread, mine)),
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 2),
        children: [
          for (final chip in [
            // What narrows the list, taken off with a touch.
            if (unread)
              InputChip(
                label: Text(l10n.tmUnreadOnly),
                onDeleted: () => onUnread(false),
                onPressed: () => onUnread(false),
              ),
            if (mine)
              InputChip(
                label: Text(l10n.tmMineOnly),
                onDeleted: () => onMine(false),
                onPressed: () => onMine(false),
              ),
            if (boxes.length > 1)
              ChoiceChip(
                selected: selected == null,
                label: Text(
                  label(
                    l10n.tmAllMailboxes,
                    boxes.fold(0, (n, b) => n + b.unread),
                  ),
                ),
                onSelected: (_) => onBox(null),
              ),
            if (boxes.length > 1)
              for (final b in boxes)
                ChoiceChip(
                  showCheckmark: false,
                  selected: selected == b.id,
                  avatar: b.personal
                      ? Icon(AppIcons.lock, size: 16, color: Color(b.colour))
                      : MailboxDot(b.colour),
                  label: Text(label(isolate(b.name), b.unread)),
                  onSelected: (_) => onBox(b.id),
                ),
          ])
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 4),
              child: chip,
            ),
        ],
      ),
    );
  }
}

/// A mailbox that can't be read now, and what to do.
class _Problem extends StatelessWidget {
  const _Problem(this.box);
  final Mailbox box;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final c = context.yb;
    final stopped = box.problem!.stopped;
    return Container(
      margin: const EdgeInsets.fromLTRB(16, 4, 16, 4),
      padding: const EdgeInsetsDirectional.fromSTEB(14, 6, 6, 6),
      decoration: BoxDecoration(
        color: stopped ? c.dangerBg : c.warningBg,
        borderRadius: BorderRadius.circular(14),
      ),
      child: Row(
        children: [
          Icon(
            AppIcons.warning,
            size: 20,
            color: stopped ? c.danger : c.warning,
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: Text(
                stopped
                    ? l10n.tmMailboxNeedsPassword(isolate(box.name))
                    : l10n.tmMailboxTrying(isolate(box.name)),
                style: Theme.of(context).textTheme.bodySmall?.copyWith(
                  color: stopped ? c.danger : c.warning,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ),
          if (box.canManage)
            TextButton(
              onPressed: () => context.push(TeamPaths.mailbox(box.id)),
              child: Text(l10n.tmFix),
            ),
        ],
      ),
    );
  }
}

class _ThreadRow extends ConsumerWidget {
  const _ThreadRow({
    required this.thread,
    required this.box,
    required this.showBox,
    required this.onMove,
  });

  final MailThread thread;
  final Mailbox? box;
  final bool showBox;
  final Future<void> Function(MailFolder to) onMove;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final c = context.yb;
    final text = Theme.of(context).textTheme;
    final t = thread;
    final unread = t.unread > 0;
    final me = ref.watch(staffMeProvider)?.id;
    final now = DateTime.now();
    final at = t.at.toLocal();
    final today =
        at.year == now.year && at.month == now.month && at.day == now.day;
    final chips = [
      if (t.assignedTo != null)
        StatusChip(
          l10n.tmAssignedTo(isolate(t.assignedTo!.name)),
          tone: t.assignedTo!.id == me ? Tone.info : Tone.neutral,
        ),
      if (t.answeredBy != null && !unread)
        StatusChip(
          l10n.tmAnsweredBy(isolate(t.answeredBy!.name)),
          tone: Tone.good,
        ),
    ];
    final row = InkWell(
      onTap: () => openDetail(context, TeamPaths.thread(t.id)),
      child: Container(
        padding: const EdgeInsetsDirectional.fromSTEB(12, 12, 16, 12),
        decoration: BoxDecoration(
          border: Border(bottom: BorderSide(color: c.line)),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Unread: an Ember dot, said to screen readers too.
            SizedBox(
              width: 14,
              child: unread
                  ? Semantics(
                      label: l10n.tmUnreadOnly,
                      child: Padding(
                        padding: const EdgeInsets.only(top: 7),
                        child: Align(
                          alignment: AlignmentDirectional.centerStart,
                          child: MailboxDot(c.accent.toARGB32(), size: 8),
                        ),
                      ),
                    )
                  : null,
            ),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          isolate(
                            t.messages > 1
                                ? '${t.other.label} (${context.number(t.messages)})'
                                : t.other.label,
                          ),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: text.titleSmall?.copyWith(
                            fontWeight: unread
                                ? FontWeight.w800
                                : FontWeight.w500,
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      if (t.attachments) ...[
                        Icon(AppIcons.attach, size: 16, color: c.ink2),
                        const SizedBox(width: 4),
                      ],
                      Text(
                        today ? context.time(at) : context.shortDay(at),
                        style: text.bodySmall?.copyWith(
                          color: unread ? c.accentText : c.ink2,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 2),
                  MailLine(
                    t.subject.isEmpty ? l10n.tmNoSubject : t.subject,
                    style: text.bodyMedium?.copyWith(
                      fontWeight: unread ? FontWeight.w600 : FontWeight.w400,
                    ),
                  ),
                  const SizedBox(height: 2),
                  MailLine(
                    t.snippet,
                    style: text.bodySmall?.copyWith(color: c.ink2),
                  ),
                  if (showBox && box != null || chips.isNotEmpty) ...[
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      runSpacing: 6,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        if (showBox && box != null)
                          Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              MailboxDot(box!.colour, size: 8),
                              const SizedBox(width: 6),
                              Text(isolate(box!.name), style: text.bodySmall),
                            ],
                          ),
                        ...chips,
                      ],
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
    final may = t.folder == MailFolder.inbox && (box?.canReply ?? false);
    if (!may || !(box!.canArchive || box!.canTrash)) return row;
    Widget ground(IconData icon, Color color, Color on, bool start) =>
        Container(
          color: color,
          alignment: start
              ? AlignmentDirectional.centerStart
              : AlignmentDirectional.centerEnd,
          padding: const EdgeInsets.symmetric(horizontal: 24),
          child: Icon(icon, color: on),
        );
    return Dismissible(
      key: ValueKey('mail-${t.id}-${t.at}'),
      direction: box!.canArchive && box!.canTrash
          ? DismissDirection.horizontal
          : box!.canArchive
          ? DismissDirection.startToEnd
          : DismissDirection.endToStart,
      background: ground(AppIcons.archive, c.successBg, c.success, true),
      secondaryBackground: ground(AppIcons.delete, c.dangerBg, c.danger, false),
      onDismissed: (direction) => onMove(
        direction == DismissDirection.startToEnd
            ? MailFolder.archive
            : MailFolder.trash,
      ),
      child: row,
    );
  }
}

/// What the person is writing and hasn't sent.
class DraftsScreen extends ConsumerWidget {
  const DraftsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final boxes = ref.watch(mailboxesProvider).value?.items ?? const [];
    return Scaffold(
      appBar: AppBar(title: Text(l10n.tmDrafts)),
      body: RefreshIndicator(
        onRefresh: pullToRefresh(
          context,
          () => ref.refresh(mailDraftsProvider.future),
        ),
        child: AsyncBody(
          value: ref.watch(mailDraftsProvider),
          onRetry: () => ref.invalidate(mailDraftsProvider),
          builder: (drafts) => drafts.isEmpty
              ? EmptyState(title: l10n.tmNoDrafts, icon: AppIcons.draft)
              : ListView(
                  padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
                  children: [
                    for (final d in drafts)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 10),
                        child: Panel(
                          padding: EdgeInsets.zero,
                          child: StaffRow(
                            title: isolate(
                              d.subject.isEmpty ? l10n.tmNoSubject : d.subject,
                            ),
                            subtitle: [
                              if (d.to.isNotEmpty)
                                isolate(d.to.map((a) => a.label).join(', ')),
                              ?boxes
                                  .where((b) => b.id == d.mailboxId)
                                  .firstOrNull
                                  ?.name,
                              context.ago(d.updatedAt),
                            ].join(' · '),
                            trailing: IconButton(
                              tooltip: l10n.delete,
                              icon: const Icon(AppIcons.delete),
                              onPressed: () async {
                                final ok = await confirm(
                                  context,
                                  title: l10n.tmDeleteDraft,
                                  action: l10n.delete,
                                  destructive: true,
                                );
                                if (!ok) return;
                                try {
                                  await ref
                                      .read(staffApiProvider)
                                      .deleteDraft(d.id);
                                } on Object catch (e) {
                                  if (context.mounted) showError(context, e);
                                }
                                ref.invalidate(mailDraftsProvider);
                              },
                            ),
                            onTap: () async {
                              // An answer continues in its conversation.
                              if (d.threadId != null) {
                                await context.push(
                                  TeamPaths.thread(d.threadId!),
                                );
                              } else {
                                await context.push(
                                  TeamPaths.compose,
                                  extra: ComposeStart(draft: d),
                                );
                              }
                              ref.invalidate(mailDraftsProvider);
                            },
                          ),
                        ),
                      ),
                  ],
                ),
        ),
      ),
    );
  }
}
