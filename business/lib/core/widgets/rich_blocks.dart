import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';

import '../api/json.dart';
import '../theme/theme.dart';

/// 326 A longer text of the website (a help article, the terms) in the
/// blocks the server read from its Markdown: headings, lists, notes, code
/// and links.
class RichBlocks extends StatefulWidget {
  const RichBlocks({super.key, required this.blocks, required this.onLink});

  final List<Json> blocks;
  final ValueChanged<String> onLink;

  @override
  State<RichBlocks> createState() => _RichBlocksState();
}

class _RichBlocksState extends State<RichBlocks> {
  final _touches = <TapGestureRecognizer>[];

  void _clear() {
    for (final t in _touches) {
      t.dispose();
    }
    _touches.clear();
  }

  @override
  void dispose() {
    _clear();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    _clear();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [for (final b in widget.blocks) _block(context, b)],
    );
  }

  static const _base = TextStyle(fontSize: 16, height: 1.6);

  static List<Json> _list(Object? value) => [
    for (final v in value is List ? value : const [])
      if (v is Map) asJson(v),
  ];

  List<InlineSpan> _words(
    BuildContext context,
    Object? nodes,
    TextStyle style,
  ) {
    final c = context.yb;
    return [
      for (final n in _list(nodes))
        switch (n['t']) {
          'strong' => TextSpan(
            children: _words(
              context,
              n['c'],
              style.copyWith(fontWeight: FontWeight.w700),
            ),
          ),
          'em' => TextSpan(
            children: _words(
              context,
              n['c'],
              style.copyWith(fontStyle: FontStyle.italic),
            ),
          ),
          'code' => TextSpan(
            text: str(n, 'v'),
            style: style.copyWith(
              fontFamily: 'monospace',
              fontSize: 14,
              backgroundColor: c.muted,
            ),
          ),
          'br' => const TextSpan(text: '\n'),
          'link' => TextSpan(
            children: _linked(
              _words(
                context,
                n['c'],
                style.copyWith(
                  color: c.accentText,
                  fontWeight: FontWeight.w600,
                  decoration: TextDecoration.underline,
                ),
              ),
              str(n, 'href'),
            ),
          ),
          _ => TextSpan(text: str(n, 'v'), style: style),
        },
    ];
  }

  /// A touch on any word of the link opens it.
  List<InlineSpan> _linked(List<InlineSpan> spans, String href) {
    final touch = TapGestureRecognizer()..onTap = () => widget.onLink(href);
    _touches.add(touch);
    List<InlineSpan> on(List<InlineSpan> list) => [
      for (final s in list)
        s is TextSpan
            ? TextSpan(
                text: s.text,
                style: s.style,
                recognizer: s.text == null ? null : touch,
                children: s.children == null ? null : on(s.children!),
              )
            : s,
    ];
    return on(spans);
  }

  Widget _line(BuildContext context, String mark, Object? item) => Padding(
    padding: const EdgeInsets.only(bottom: 8),
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SizedBox(
          width: 28,
          child: Text(
            mark,
            style: _base.copyWith(
              color: context.yb.ink2,
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
        Expanded(
          child: Text.rich(
            TextSpan(children: _words(context, item, _base)),
            style: _base,
          ),
        ),
      ],
    ),
  );

  Widget _block(BuildContext context, Json b) {
    final c = context.yb;
    final items = b['items'] is List ? b['items'] as List : const [];
    return switch (b['t']) {
      'h' => Padding(
        padding: const EdgeInsets.only(top: 14, bottom: 8),
        child: Semantics(
          header: true,
          child: Text.rich(
            TextSpan(
              children: _words(
                context,
                b['c'],
                (integer(b, 'level', 2) <= 2
                        ? Theme.of(context).textTheme.titleLarge
                        : Theme.of(context).textTheme.titleMedium) ??
                    _base,
              ),
            ),
          ),
        ),
      ),
      'ul' => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          for (final item in items) _line(context, '•', item),
          const SizedBox(height: 4),
        ],
      ),
      'ol' => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          for (final (i, item) in items.indexed)
            _line(context, '${integer(b, 'start', 1) + i}.', item),
          const SizedBox(height: 4),
        ],
      ),
      'quote' => Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.fromLTRB(14, 12, 14, 2),
        decoration: BoxDecoration(
          color: c.infoBg,
          borderRadius: BorderRadius.circular(14),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [for (final x in _list(b['blocks'])) _block(context, x)],
        ),
      ),
      'pre' => Container(
        margin: const EdgeInsets.only(bottom: 12),
        decoration: BoxDecoration(
          color: c.muted,
          borderRadius: BorderRadius.circular(14),
        ),
        child: SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.all(14),
          child: SelectableText(
            str(b, 'v'),
            textDirection: TextDirection.ltr,
            style: const TextStyle(
              fontFamily: 'monospace',
              fontSize: 13,
              height: 1.5,
            ),
          ),
        ),
      ),
      'hr' => Padding(
        padding: const EdgeInsets.symmetric(vertical: 12),
        child: Divider(height: 1, color: c.line),
      ),
      _ => Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: Text.rich(
          TextSpan(children: _words(context, b['c'], _base)),
          style: _base,
        ),
      ),
    };
  }
}
