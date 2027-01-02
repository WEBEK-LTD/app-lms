import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/models/models.dart';
import '../../../core/api/api_exception.dart';
import '../../../core/format/dates.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../data/hs_providers.dart';
import '../hs_paths.dart';
import '../widgets/hs_widgets.dart';
import '../widgets/track_view.dart' show hsReadProvider;

/// 331 What the customer and whoever does their job write to each other,
/// while it is under way.
class HsMessagesScreen extends ConsumerStatefulWidget {
  const HsMessagesScreen({super.key, required this.id});

  final int id;

  @override
  ConsumerState<HsMessagesScreen> createState() => _HsMessagesScreenState();
}

class _HsMessagesScreenState extends ConsumerState<HsMessagesScreen> {
  final _words = TextEditingController();
  final _items = <HsMessage>[];
  Timer? _look;
  bool _loaded = false;
  bool _looking = false;
  bool _pro = false;
  bool _open = true;
  bool _sending = false;
  Object? _problem;

  @override
  void initState() {
    super.initState();
    _load();
    _look = Timer.periodic(const Duration(seconds: 4), (_) => _load());
  }

  @override
  void dispose() {
    _look?.cancel();
    _words.dispose();
    super.dispose();
  }

  void _add(Iterable<HsMessage> more) {
    final known = {for (final m in _items) m.id};
    _items
      ..addAll(more.where((m) => known.add(m.id)))
      ..sort((a, b) => a.id - b.id);
    if (_items.isNotEmpty) {
      ref.read(hsReadProvider.notifier).read(widget.id, _items.last.id);
    }
  }

  Future<void> _load() async {
    if (_looking) return;
    _looking = true;
    try {
      final got = await ref
          .read(hsApiProvider)
          .messages(widget.id, after: _items.lastOrNull?.id);
      if (!mounted) return;
      setState(() {
        _loaded = true;
        _problem = null;
        _pro = got.pro;
        _open = got.open;
        _add(got.items);
      });
    } on Object catch (e) {
      if (mounted && !_loaded) setState(() => _problem = e);
    } finally {
      _looking = false;
    }
  }

  Future<void> _send() async {
    final text = _words.text.trim();
    if (text.isEmpty || _sending) return;
    setState(() => _sending = true);
    try {
      final made = await ref.read(hsApiProvider).write(widget.id, text);
      if (!mounted) return;
      setState(() {
        _words.clear();
        _add([made]);
      });
    } on Object catch (e) {
      if (mounted) showMessage(context, friendlyError(e));
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final pro = !_loaded || _pro
        ? null
        : ref.watch(hsOrderProvider(widget.id)).value?.pro;
    return Scaffold(
      body: SafeArea(
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 4, 16, 10),
              child: Row(
                children: [
                  HsRound(
                    icon: AppIcons.back,
                    label: l10n.back,
                    onTap: () => context.canPop()
                        ? context.pop()
                        : context.go(HsPaths.home),
                  ),
                  const SizedBox(width: 12),
                  if (pro != null) ...[
                    HsFace.of(pro, size: 46, radius: 16),
                    const SizedBox(width: 12),
                  ],
                  Expanded(
                    child: Text(
                      pro?.name ?? l10n.hsMessages,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: hsBig(context, 20),
                    ),
                  ),
                ],
              ),
            ),
            Expanded(
              child: !_loaded
                  ? _problem != null
                        ? ErrorView(error: _problem!, onRetry: _load)
                        : const LoadingView()
                  : _items.isEmpty
                  ? Center(
                      child: Padding(
                        padding: const EdgeInsets.all(32),
                        child: Text(
                          l10n.hsMessagesEmpty,
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            fontSize: 17,
                            color: p.textSecondary,
                          ),
                        ),
                      ),
                    )
                  : ListView.builder(
                      reverse: true,
                      padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
                      itemCount: _items.length,
                      itemBuilder: (context, i) {
                        final m = _items[_items.length - 1 - i];
                        return _Bubble(m, mine: m.fromPro == _pro);
                      },
                    ),
            ),
            if (_loaded && !_open)
              Padding(
                padding: const EdgeInsets.all(20),
                child: Text(
                  l10n.hsMessagesClosed,
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 15.5, color: p.textSecondary),
                ),
              )
            else
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 6, 16, 10),
                child: Row(
                  children: [
                    Expanded(
                      child: HsField(
                        controller: _words,
                        hint: l10n.hsWrite,
                        maxLength: 1000,
                        onChanged: (_) => setState(() {}),
                        onSubmitted: (_) => _send(),
                      ),
                    ),
                    const SizedBox(width: 10),
                    HsRound(
                      icon: HsIcons.send,
                      label: l10n.send,
                      size: 58,
                      color: _words.text.trim().isEmpty ? null : p.primary,
                      ink: _words.text.trim().isEmpty
                          ? p.textSecondary
                          : p.onPrimary,
                      onTap: _words.text.trim().isEmpty || _sending
                          ? null
                          : _send,
                    ),
                  ],
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _Bubble extends StatelessWidget {
  const _Bubble(this.message, {required this.mine});

  final HsMessage message;
  final bool mine;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Align(
      alignment: mine
          ? AlignmentDirectional.centerEnd
          : AlignmentDirectional.centerStart,
      child: Container(
        margin: const EdgeInsets.symmetric(vertical: 4),
        constraints: BoxConstraints(
          maxWidth: MediaQuery.sizeOf(context).width * 0.76,
        ),
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
        decoration: BoxDecoration(
          color: mine ? p.primary : context.hsGrey,
          borderRadius: BorderRadius.circular(26),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              message.text,
              style: TextStyle(
                fontSize: 17,
                height: 1.4,
                color: mine ? p.onPrimary : context.hsInk,
              ),
            ),
            Text(
              clockTime(message.at),
              style: TextStyle(
                fontSize: 12.5,
                color: (mine ? p.onPrimary : context.hsInk).withValues(
                  alpha: 0.7,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
