import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart' show NumberFormat;

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/format/bidi.dart';
import '../../../core/format/digits.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/palette.dart';
import '../data/hs_providers.dart';
import 'hs_widgets.dart';

/// Answers as round chips, one of them chosen.
class HsChips<T> extends StatelessWidget {
  const HsChips({
    super.key,
    required this.choices,
    required this.value,
    required this.onChanged,
  });

  final List<(String, T)> choices;
  final T? value;
  final ValueChanged<T> onChanged;

  @override
  Widget build(BuildContext context) => Wrap(
    spacing: 8,
    runSpacing: 8,
    children: [
      for (final (label, one) in choices)
        Semantics(
          selected: one == value,
          child: HsPress(
            onTap: () => onChanged(one),
            child: AnimatedContainer(
              duration: hsTime(context, 200),
              constraints: const BoxConstraints(minHeight: 48, minWidth: 64),
              padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 8),
              decoration: BoxDecoration(
                color: one == value ? context.hsInk : context.hsGrey,
                borderRadius: BorderRadius.circular(24),
              ),
              child: Center(
                widthFactor: 1,
                heightFactor: 1,
                child: Text(
                  label,
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                    color: one == value
                        ? context.palette.background
                        : context.hsInk,
                  ),
                ),
              ),
            ),
          ),
        ),
    ],
  );
}

/// 331 A professional's price for a request: how much, in how long and with
/// what warranty. Pops the request with it.
class HsOfferSheet extends ConsumerStatefulWidget {
  const HsOfferSheet({super.key, required this.job});

  final HsJob job;

  @override
  ConsumerState<HsOfferSheet> createState() => _HsOfferSheetState();
}

class _HsOfferSheetState extends ConsumerState<HsOfferSheet> {
  late final _before = widget.job.offer;
  late final _price = TextEditingController(
    text: _before == null ? '' : _plain(_before.price.amount),
  );
  late final _note = TextEditingController(text: _before?.note ?? '');
  late final List<int> _times = _offered();
  late int _minutes = _before?.minutes ?? _times.first;
  late int _days =
      _before?.warrantyDays ?? ref.read(hsConfigProvider).warrantyDays;
  bool _busy = false;
  String? _problem;

  static String _plain(double amount) => amount == amount.roundToDouble()
      ? '${amount.round()}'
      : amount.toStringAsFixed(2);

  /// The way there and a little over, then longer.
  List<int> _offered() {
    final way = widget.job.minutes ?? 10;
    final first = ((way + 5) / 5).ceil() * 5;
    return {
      first,
      for (final m in const [30, 45, 60, 120])
        if (m > first) m,
      ?_before?.minutes,
    }.toList()..sort();
  }

  @override
  void dispose() {
    _price.dispose();
    _note.dispose();
    super.dispose();
  }

  double? get _amount {
    final amount = parseTypedNumber(_price.text);
    return amount == null || amount <= 0 ? null : amount;
  }

  Future<void> _send() async {
    setState(() {
      _busy = true;
      _problem = null;
    });
    try {
      final note = _note.text.trim();
      final job = await ref
          .read(hsApiProvider)
          .offer(
            widget.job.id,
            price: _plain(_amount!),
            minutes: _minutes,
            warrantyDays: _days,
            note: note.isEmpty ? null : note,
          );
      ref.invalidate(hsJobsProvider);
      if (mounted) Navigator.of(context).pop(job);
    } on Object catch (e) {
      if (mounted) {
        setState(() {
          _busy = false;
          _problem = friendlyError(e);
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final currency = ref.watch(hsConfigProvider.select((c) => c.currency));
    final later = widget.job.at != null;
    Widget label(String text) => Padding(
      padding: const EdgeInsets.fromLTRB(6, 18, 6, 8),
      child: Text(text, style: TextStyle(fontSize: 15, color: p.textSecondary)),
    );
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          HsSheetHead(l10n.hsYourPrice),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 6),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Expanded(
                  child: TextField(
                    controller: _price,
                    autofocus: true,
                    keyboardType: const TextInputType.numberWithOptions(
                      decimal: true,
                    ),
                    inputFormatters: [
                      FilteringTextInputFormatter.allow(
                        RegExp('[0-9٠-٩۰-۹.,]'),
                      ),
                      LengthLimitingTextInputFormatter(9),
                    ],
                    onChanged: (_) => setState(() {}),
                    style: hsBig(context, 68).copyWith(height: 1.15),
                    cursorColor: p.primary,
                    decoration: InputDecoration(
                      hintText: '0',
                      hintStyle: hsBig(
                        context,
                        68,
                        context.hsGrey,
                      ).copyWith(height: 1.15),
                      filled: false,
                      isCollapsed: true,
                      border: InputBorder.none,
                      enabledBorder: InputBorder.none,
                      focusedBorder: InputBorder.none,
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Text(
                    ltrRun(
                      NumberFormat.simpleCurrency(name: currency)
                          .currencySymbol,
                    ),
                    style: hsBig(context, 24, p.textSecondary),
                  ),
                ),
              ],
            ),
          ),
          if (!later) ...[
            label(l10n.hsArrival),
            HsChips<int>(
              value: _minutes,
              onChanged: (m) => setState(() => _minutes = m),
              choices: [for (final m in _times) (hsTakes(l10n, m), m)],
            ),
          ],
          label(l10n.hsWarranty),
          HsChips<int>(
            value: _days,
            onChanged: (d) => setState(() => _days = d),
            choices: [
              for (final d in {
                0,
                7,
                14,
                30,
                90,
                ref.read(hsConfigProvider).warrantyDays,
                _days,
              }.toList()..sort())
                (d == 0 ? l10n.hsNone : l10n.hsDays(d), d),
            ],
          ),
          const SizedBox(height: 16),
          HsField(controller: _note, hint: l10n.hsOfferNote, maxLength: 500),
          if (_problem != null)
            Padding(
              padding: const EdgeInsets.fromLTRB(6, 12, 6, 0),
              child: Text(
                _problem!,
                style: TextStyle(fontSize: 15.5, color: p.danger),
              ),
            ),
          const SizedBox(height: 12),
          HsButton(
            label: _before == null ? l10n.hsSendPrice : l10n.hsChangePrice,
            busy: _busy,
            onTap: _amount == null ? null : _send,
          ),
        ],
      ),
    );
  }
}
