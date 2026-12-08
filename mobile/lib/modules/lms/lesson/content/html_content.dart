import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_widget_from_html_core/flutter_widget_from_html_core.dart';
import 'package:intl/intl.dart' as intl;

import '../../../../core/api/models/models.dart';
import '../../../../core/format/bidi.dart';
import '../../../../core/gate/app_gate.dart';
import '../../../../core/web/url_policy.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/theme/palette.dart';
import '../embeds/inline_embed.dart';
import 'code_block.dart';
import 'lesson_html.dart';

/// Renders a lesson's (or course description's) HTML natively in the app's
/// typography: code blocks with highlighting and Copy, and embeds as inline
/// web views (design: TextLesson).
class HtmlContent extends ConsumerStatefulWidget {
  const HtmlContent({
    super.key,
    required this.html,
    this.embeds = const [],
    this.title = '',
    this.embedHeight,
    this.color,
    this.lightHeadings = false,
  });

  /// 258 C The headings larger and in a regular weight (the ledger lesson).
  final bool lightHeadings;

  /// 258 B The words' colour; null, the page's body text.
  final Color? color;

  final String html;
  final List<Embed> embeds;

  /// The lesson title, for the full-screen embed view.
  final String title;

  /// The lesson's `embed_height` override.
  final EmbedHeightMode? embedHeight;

  @override
  ConsumerState<HtmlContent> createState() => _HtmlContentState();
}

class _HtmlContentState extends ConsumerState<HtmlContent> {
  late String _prepared;
  late Map<String, Embed> _byPlaceholder;

  @override
  void initState() {
    super.initState();
    _prepare();
  }

  @override
  void didUpdateWidget(HtmlContent old) {
    super.didUpdateWidget(old);
    if (old.html != widget.html || old.embeds != widget.embeds) _prepare();
  }

  void _prepare() {
    _prepared = widget.embeds.isEmpty
        ? widget.html
        : prepareLessonHtml(widget.html, widget.embeds);
    _byPlaceholder = {for (final e in widget.embeds) e.placeholder: e};
    _direction = contentDirection(widget.html);
  }

  TextDirection? _direction;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final highlight = ref.watch(
      appConfigProvider.select((c) => c.content.codeHighlighting),
    );

    // 38 Text in the language it's written in: an English lesson in an
    // Arabic app reads left to right (its full stops at the end), and an
    // Arabic one in an English app right to left.
    return Directionality(
      textDirection: _direction ?? Directionality.of(context),
      child: _html(context, p, highlight),
    );
  }

  Widget _html(BuildContext context, AppPalette p, bool highlight) {
    return HtmlWidget(
      _prepared,
      textStyle: TextStyle(
        fontSize: 15,
        height: 1.7,
        color: widget.color ?? p.textBody,
      ),
      // 242 A link in an article or a lesson: one to the app's site opens
      // natively (its screen, `GET /links/resolve`); a phone, email or text
      // link opens as one; any other address is blocked.
      onTapUrl: (url) async {
        await openContentLink(context, url);
        return true;
      },
      customStylesBuilder: (element) => switch (element.localName) {
        'code' when element.parent?.localName != 'pre' => {
          'font-family': '"$codeFontFamily"',
          'font-size': '13px',
          'background-color': _css(p.inlineCode),
          'padding': '2px 6px',
          'border-radius': '4px',
        },
        'a' => {'color': _css(p.link)},
        'h1' => {
          'font-size': widget.lightHeadings ? '24px' : '22px',
          'font-weight': widget.lightHeadings ? '500' : '700',
          'color': _css(p.text),
        },
        'h2' => {
          'font-size': widget.lightHeadings ? '21px' : '17px',
          'font-weight': widget.lightHeadings ? '500' : '700',
          'color': _css(p.text),
        },
        'h3' => {
          'font-size': widget.lightHeadings ? '20px' : '16px',
          'font-weight': widget.lightHeadings ? '500' : '700',
          'color': _css(p.text),
        },
        'blockquote' => {
          'border-left': '3px solid ${_css(p.accent)}',
          'padding-left': '12px',
          'margin-left': '0',
          'color': _css(p.textSecondary),
        },
        'table' => {'border-collapse': 'collapse'},
        'td' ||
        'th' => {'border': '1px solid ${_css(p.border)}', 'padding': '6px'},
        _ => null,
      },
      customWidgetBuilder: (element) {
        switch (element.localName) {
          case 'pre':
            return CodeBlock(
              code: element.text,
              language: detectCodeLanguage(element),
              highlight: highlight,
            );
          case embedTag:
            final embed =
                _byPlaceholder[element.attributes['data-placeholder']];
            if (embed == null) return const SizedBox.shrink();
            return InlineEmbed(
              embed: embed,
              title: widget.title,
              heightMode: widget.embedHeight,
            );
          case 'iframe':
            // An iframe the server didn't extract: size it like an embed.
            final src = element.attributes['src'];
            if (src == null || src.isEmpty) return const SizedBox.shrink();
            return InlineEmbed(
              embed: Embed(
                placeholder: 'iframe-${src.hashCode}',
                src: src,
                provider: _guessProvider(src),
                width: element.attributes['width'],
                height: element.attributes['height'],
              ),
              title: widget.title,
              heightMode: widget.embedHeight,
            );
        }
        return null;
      },
    );
  }
}

/// 38 The direction [html]'s text is written in, or null when it can't
/// tell (no words, or as much of both).
TextDirection? contentDirection(String html) =>
    switch (intl.Bidi.estimateDirectionOfText(html, isHtml: true)) {
      intl.TextDirection.RTL => TextDirection.rtl,
      intl.TextDirection.LTR => TextDirection.ltr,
      _ => null,
    };

/// 110 A title over [html], in the direction its content is written in, as
/// the content is: an English lesson's title in an Arabic app sits on the
/// left over its left-to-right text. Without content to tell, the title's
/// own letters decide.
class ContentTitle extends StatelessWidget {
  const ContentTitle({
    super.key,
    required this.title,
    required this.html,
    this.style,
  });

  final String title;
  final String html;
  final TextStyle? style;

  @override
  Widget build(BuildContext context) => Directionality(
    textDirection:
        contentDirection(html) ??
        directionOfText(title, fallback: Directionality.of(context)),
    child: Semantics(
      header: true,
      child: Text(title, textAlign: TextAlign.start, style: style),
    ),
  );
}

EmbedProvider _guessProvider(String src) {
  final host = Uri.tryParse(src)?.host ?? '';
  if (host.contains('youtube') || host == 'youtu.be') {
    return EmbedProvider.youtube;
  }
  if (host.contains('vimeo')) return EmbedProvider.vimeo;
  return EmbedProvider.other;
}

String _css(Color c) {
  int ch(double v) => (v * 255).round().clamp(0, 255);
  return 'rgb(${ch(c.r)}, ${ch(c.g)}, ${ch(c.b)})';
}
