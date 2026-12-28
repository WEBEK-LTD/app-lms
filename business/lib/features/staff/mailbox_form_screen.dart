import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/staff_models.dart';
import '../../core/providers.dart';
import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/l10n.dart';
import '../../core/widgets/states.dart';
import 'mailboxes_screen.dart';
import 'staff_data.dart';
import 'staff_words.dart';

final _settingsProvider = FutureProvider.autoDispose.family<Mailbox, String>(
  (ref, id) => ref.watch(staffApiProvider).mailbox(id),
);

/// 301 Connecting a mailbox, or changing one. The password goes to the server
/// and never comes back; both of its servers are tried before it's saved.
class MailboxFormScreen extends ConsumerWidget {
  const MailboxFormScreen({super.key, this.mailboxId, this.personal = false});

  final String? mailboxId;
  final bool personal;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final id = mailboxId;
    final boxes = ref.watch(mailboxesProvider);
    final value = id == null ? null : ref.watch(_settingsProvider(id));
    return Scaffold(
      appBar: AppBar(
        title: Text(
          id != null
              ? value?.value?.name ?? l10n.tmBoxEdit
              : personal
              ? l10n.tmAddOwnBox
              : l10n.tmAddTeamBox,
        ),
      ),
      body: AsyncBody(
        value: boxes,
        onRetry: () => ref.invalidate(mailboxesProvider),
        builder: (all) => value == null
            ? _Form(all: all, personal: personal)
            : AsyncBody(
                value: value,
                onRetry: () => ref.invalidate(_settingsProvider(id!)),
                builder: (box) => _Form(
                  key: ValueKey(box.id),
                  all: all,
                  box: box,
                  personal: box.personal,
                ),
              ),
      ),
    );
  }
}

class _Form extends ConsumerStatefulWidget {
  const _Form({super.key, required this.all, required this.personal, this.box});

  final Mailboxes all;
  final Mailbox? box;
  final bool personal;

  @override
  ConsumerState<_Form> createState() => _FormState();
}

class _FormState extends ConsumerState<_Form> {
  late final _address = TextEditingController(text: widget.box?.address);
  late final _name = TextEditingController(text: widget.box?.name);
  final _password = TextEditingController();
  late final _imapHost = TextEditingController(text: widget.box?.imapHost);
  late final _smtpHost = TextEditingController(text: widget.box?.smtpHost);
  late final _username = TextEditingController(text: widget.box?.username);
  late final _signature = TextEditingController(text: widget.box?.signature);
  late int _imapPort = widget.box?.imapPort ?? 993;
  late int _smtpPort = widget.box?.smtpPort ?? 465;
  late String _preset =
      widget.all.presets
          .where((p) => p.imapHost.isNotEmpty && p.imapHost == _imapHost.text)
          .firstOrNull
          ?.id ??
      'cpanel';
  late String _colour = widget.box == null
      ? widget.all.colours.firstOrNull ?? '#E5572F'
      : '#${(widget.box!.colour & 0xFFFFFF).toRadixString(16).padLeft(6, '0').toUpperCase()}';
  Set<String>? _people;
  bool _hidden = true;
  String? _busy;
  MailboxTest? _test;
  Map<String, String> _errors = const {};

  @override
  void dispose() {
    for (final c in [
      _address,
      _name,
      _password,
      _imapHost,
      _smtpHost,
      _username,
      _signature,
    ]) {
      c.dispose();
    }
    super.dispose();
  }

  Map<String, dynamic> get _values => {
    'address': _address.text.trim(),
    'name': _name.text.trim(),
    'imap_host': _imapHost.text.trim(),
    'imap_port': _imapPort,
    'smtp_host': _smtpHost.text.trim(),
    'smtp_port': _smtpPort,
    'username': _username.text.trim(),
    'signature': _signature.text,
    'colour': _colour,
    if (_password.text.isNotEmpty) 'password': _password.text,
  };

  void _choose(MailboxPreset p) => setState(() {
    final before = widget.all.presets.where((x) => x.id == _preset).firstOrNull;
    _preset = p.id;
    if (p.imapHost.isNotEmpty) {
      _imapHost.text = p.imapHost;
      _smtpHost.text = p.smtpHost;
    } else if (before?.imapHost.isNotEmpty ?? false) {
      _imapHost.clear();
      _smtpHost.clear();
    }
    _imapPort = p.imapPort;
    _smtpPort = p.smtpPort;
  });

  Future<void> _run(String what, Future<void> Function() run) async {
    FocusScope.of(context).unfocus();
    setState(() {
      _busy = what;
      _errors = const {};
      _test = null;
    });
    try {
      await run();
    } on ApiException catch (e) {
      if (!mounted) return;
      setState(() => _errors = e.fieldErrors);
      if (e.fieldErrors.isEmpty) showError(context, e);
    } on Object catch (e) {
      if (mounted) showError(context, e);
    } finally {
      if (mounted) setState(() => _busy = null);
    }
  }

  Future<void> _try() => _run('test', () async {
    final result = await ref.read(staffApiProvider).testMailbox({
      ..._values,
      'id': ?widget.box?.id,
    });
    if (mounted) setState(() => _test = result);
  });

  Future<void> _save() => _run('save', () async {
    final api = ref.read(staffApiProvider);
    final box = widget.box;
    final said = box == null ? context.l10n.tmBoxMade : context.l10n.saved;
    if (box == null) {
      await api.addMailbox({
        ..._values,
        'personal': widget.personal,
        if (!widget.personal) 'people': [...?_people],
      });
    } else {
      await api.changeMailbox(box.id, _values);
      if (_people case final chosen?) {
        await api.setMailboxPeople(box.id, chosen.toList());
      }
      ref.invalidate(_settingsProvider(box.id));
    }
    ref
      ..invalidate(managedMailboxesProvider)
      ..read(mailChangesProvider.notifier).changed();
    if (!mounted) return;
    showMessage(context, said);
    context.pop();
  });

  Future<void> _turn(bool on) => _run('turn', () async {
    final box = widget.box!;
    await ref.read(staffApiProvider).changeMailbox(box.id, {'enabled': on});
    ref
      ..invalidate(_settingsProvider(box.id))
      ..invalidate(managedMailboxesProvider)
      ..read(mailChangesProvider.notifier).changed();
  });

  Future<void> _again() => _run('again', () async {
    final box = widget.box!;
    await ref.read(staffApiProvider).checkMail(mailboxId: box.id);
    ref
      ..invalidate(_settingsProvider(box.id))
      ..invalidate(managedMailboxesProvider)
      ..read(mailChangesProvider.notifier).changed();
  });

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final text = Theme.of(context).textTheme;
    final c = context.yb;
    final box = widget.box;
    final team = widget.personal || !widget.all.canAddTeam
        ? null
        : ref.watch(managedMailboxesProvider).value;
    final chosen =
        _people ??
        team?.items.where((b) => b.id == box?.id).firstOrNull?.people.toSet() ??
        const <String>{};
    Widget field(
      TextEditingController controller,
      String label,
      String key, {
      String? hint,
      TextInputType? type,
      bool ltr = true,
      int lines = 1,
    }) => Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: TextField(
        controller: controller,
        keyboardType: type,
        autocorrect: !ltr,
        textDirection: ltr ? TextDirection.ltr : null,
        minLines: lines,
        maxLines: lines == 1 ? 1 : 6,
        decoration: InputDecoration(
          labelText: label,
          helperText: hint,
          helperMaxLines: 3,
          errorText: _errors[key],
          errorMaxLines: 4,
        ),
      ),
    );
    Widget port(int value, List<int> ports, ValueChanged<int> set) => Padding(
      padding: const EdgeInsetsDirectional.only(start: 10, bottom: 14),
      child: SizedBox(
        width: 124,
        child: DropdownButtonFormField<int>(
          initialValue: value,
          isExpanded: true,
          key: ValueKey('port-$value-${ports.first}'),
          decoration: InputDecoration(labelText: l10n.tmBoxPort),
          items: [
            for (final p in ports)
              DropdownMenuItem(value: p, child: Text('$p')),
          ],
          onChanged: (v) => setState(() => set(v!)),
        ),
      ),
    );
    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 4, 16, 40),
      children: [
        if (box != null && box.enabled && box.problem != null)
          Container(
            margin: const EdgeInsets.only(bottom: 16),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: c.dangerBg,
              borderRadius: BorderRadius.circular(14),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(box.problem!.text, style: TextStyle(color: c.danger)),
                TextButton(
                  style: TextButton.styleFrom(padding: EdgeInsets.zero),
                  onPressed: _busy == null ? _again : null,
                  child: Text(l10n.tmBoxTryAgain),
                ),
              ],
            ),
          ),
        Text(l10n.tmBoxHost, style: text.labelMedium),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          children: [
            for (final p in widget.all.presets)
              ChoiceChip(
                selected: _preset == p.id,
                label: Text(switch (p.id) {
                  'cpanel' => l10n.tmBoxHost_cpanel,
                  'other' => l10n.tmBoxHost_other,
                  _ => p.name,
                }),
                onSelected: (_) => _choose(p),
              ),
          ],
        ),
        const SizedBox(height: 6),
        Text(switch (_preset) {
          'cpanel' => l10n.tmBoxHint_cpanel,
          'other' => l10n.tmBoxHint_other,
          _ => l10n.tmBoxHint_app,
        }, style: text.bodySmall),
        const SizedBox(height: 18),
        field(
          _address,
          l10n.tmBoxAddress,
          'address',
          type: TextInputType.emailAddress,
        ),
        Padding(
          padding: const EdgeInsets.only(bottom: 14),
          child: TextField(
            controller: _password,
            obscureText: _hidden,
            autocorrect: false,
            enableSuggestions: false,
            textDirection: TextDirection.ltr,
            decoration: InputDecoration(
              labelText: l10n.password,
              helperText: box == null
                  ? l10n.tmBoxPasswordSafe
                  : l10n.tmBoxPasswordKeep,
              helperMaxLines: 3,
              errorText: _errors['password'],
              errorMaxLines: 4,
              suffixIcon: IconButton(
                tooltip: _hidden ? l10n.showPassword : l10n.hidePassword,
                icon: Icon(_hidden ? AppIcons.visible : AppIcons.hidden),
                onPressed: () => setState(() => _hidden = !_hidden),
              ),
            ),
          ),
        ),
        field(_name, l10n.tmBoxName, 'name', ltr: false),
        const SizedBox(height: 8),
        Text(l10n.tmBoxServers, style: text.titleMedium),
        const SizedBox(height: 12),
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: field(
                _imapHost,
                l10n.tmBoxIncoming,
                'imap_host',
                type: TextInputType.url,
              ),
            ),
            port(_imapPort, const [993, 143], (v) => _imapPort = v),
          ],
        ),
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: field(
                _smtpHost,
                l10n.tmBoxOutgoing,
                'smtp_host',
                hint: l10n.tmBoxOutgoingHint,
                type: TextInputType.url,
              ),
            ),
            port(_smtpPort, const [465, 587], (v) => _smtpPort = v),
          ],
        ),
        field(
          _username,
          l10n.tmBoxUsername,
          'username',
          hint: l10n.tmBoxUsernameHint,
          type: TextInputType.emailAddress,
        ),
        const SizedBox(height: 8),
        field(
          _signature,
          l10n.tmSignature,
          'signature',
          ltr: false,
          lines: 3,
          type: TextInputType.multiline,
        ),
        Text(l10n.tmBoxColour, style: text.labelMedium),
        const SizedBox(height: 4),
        Wrap(
          children: [
            for (final (i, hex) in widget.all.colours.indexed)
              Semantics(
                button: true,
                selected: hex == _colour,
                label: l10n.tmBoxColourNumber(context.number(i + 1)),
                child: InkWell(
                  customBorder: const CircleBorder(),
                  onTap: () => setState(() => _colour = hex),
                  child: Padding(
                    padding: const EdgeInsets.all(8),
                    child: Container(
                      padding: const EdgeInsets.all(3),
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        border: Border.all(
                          width: 2,
                          color: hex == _colour ? c.ink : Colors.transparent,
                        ),
                      ),
                      child: MailboxDot(
                        Mailbox.fromJson({'colour': hex}).colour,
                        size: 26,
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
        if (team != null) ...[
          const SizedBox(height: 20),
          Text(l10n.tmBoxUsers, style: text.titleMedium),
          const SizedBox(height: 4),
          Text(l10n.tmBoxOwnersAlways, style: text.bodySmall),
          const SizedBox(height: 10),
          Panel(
            padding: const EdgeInsets.symmetric(vertical: 4),
            child: Column(
              children: [
                for (final p in team.team)
                  CheckboxListTile(
                    title: Text(isolate(p.name)),
                    subtitle: Text(staffRole(context, p.role)),
                    value: p.role == 'owner' || chosen.contains(p.id),
                    onChanged: p.role == 'owner'
                        ? null
                        : (on) => setState(
                            () => _people = on!
                                ? {...chosen, p.id}
                                : ({...chosen}..remove(p.id)),
                          ),
                  ),
              ],
            ),
          ),
        ],
        if (_test case final test?)
          Padding(
            padding: const EdgeInsets.only(top: 16),
            child: Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: test.ok ? c.successBg : c.dangerBg,
                borderRadius: BorderRadius.circular(14),
              ),
              child: Text(
                test.ok
                    ? l10n.tmBoxTestOk
                    : [
                        if (!test.imapOk)
                          l10n.tmBoxReading(test.imapText ?? ''),
                        if (!test.smtpOk)
                          l10n.tmBoxSendingResult(test.smtpText ?? ''),
                      ].join('\n'),
                style: TextStyle(color: test.ok ? c.success : c.danger),
              ),
            ),
          ),
        const SizedBox(height: 20),
        FilledButton(
          onPressed: _busy == null ? _save : null,
          child: _busy == 'save'
              ? const SizedBox.square(
                  dimension: 20,
                  child: CircularProgressIndicator(strokeWidth: 2),
                )
              : Text(box == null ? l10n.tmBoxConnect : l10n.save),
        ),
        const SizedBox(height: 10),
        OutlinedButton(
          onPressed: _busy == null ? _try : null,
          child: _busy == 'test'
              ? const SizedBox.square(
                  dimension: 20,
                  child: CircularProgressIndicator(strokeWidth: 2),
                )
              : Text(l10n.tmBoxTest),
        ),
        if (box != null) ...[
          const SizedBox(height: 24),
          TextButton(
            onPressed: _busy == null ? () => _turn(!box.enabled) : null,
            child: Text(box.enabled ? l10n.tmBoxTurnOff : l10n.tmBoxTurnOn),
          ),
          TextButton(
            style: TextButton.styleFrom(foregroundColor: c.danger),
            onPressed: _busy == null
                ? () async {
                    final gone = await removeMailbox(
                      context,
                      ref,
                      box.id,
                      box.address,
                    );
                    if (gone && context.mounted) context.pop();
                  }
                : null,
            child: Text(l10n.tmBoxRemove),
          ),
        ],
      ],
    );
  }
}
