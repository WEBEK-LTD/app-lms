/// 110 Text of either direction inside the app's own: names, addresses,
/// times and amounts typed by the business or its customers, which the
/// Unicode bidi rules would reorder inside Arabic text ("12 Main St"
/// showing as "Main St 12", "20:30–22:30" as "22:30–20:30").
library;

import 'package:flutter/widgets.dart';
import 'package:intl/intl.dart' show Bidi;

import '../l10n/l10n.dart';
import '../l10n/locales.dart';

/// Whether the app shows a right-to-left language now.
bool get appIsRtl =>
    directionOf(currentL10n.localeName.split('_').first) == TextDirection.rtl;

/// [text] kept in its own direction, from its first letter, inside the
/// app's text (a first strong isolate). Unchanged in a left-to-right app.
String isolate(String text) =>
    appIsRtl && text.isNotEmpty ? '\u2068$text\u2069' : text;

/// [text] kept left to right (times, ranges, counters, codes) inside the
/// app's text. Unchanged in a left-to-right app.
String ltrRun(String text) =>
    appIsRtl && text.isNotEmpty ? '\u2066$text\u2069' : text;

/// 227 A line of values joined by " · " (a product's key specs, "1 TB SSD ·
/// 32 GB DDR5 · 16″ 2.5K IPS"), each value kept whole in its own direction,
/// so in Arabic none spills into the next ("TB SSD · 32 GB DDR5 · 16″ 1"
/// before). A line without the dot is isolated whole. Unchanged in a
/// left-to-right app. 295.10 A value with Arabic words in it reads from the
/// right even where a Latin letter comes first ("65 W سلكي، 25 W لاسلكي").
String specLine(String text) {
  if (!appIsRtl || text.isEmpty) return text;
  return text
      .split(' · ')
      .map(
        (value) =>
            _arabicLetter.hasMatch(value) &&
                directionOfText(value) == TextDirection.ltr
            ? '\u2067$value\u2069'
            : isolate(value),
      )
      .join(' · ');
}

final _arabicLetter = RegExp('[\u0621-\u064A]');

/// 161 A sale's or a coupon's share off ("20% off", "خصم 20%", "%20
/// indirim", an owner's own "−20%") with its number, its sign and its
/// percent kept together left to right, so in Arabic it never reads "20%-"
/// or "%20". Unchanged in a left-to-right app.
String percentText(String text) =>
    text.replaceAllMapped(_signedPercent, (m) => ltrRun(m[0]!));

final _signedPercent = RegExp(r'(?:[-−+]\s?)?(?:\d+\s?[%٪]|[%٪]\s?\d+)');

/// The direction [text] is written in, from its first letter: for a line
/// cut short, so the "…" goes at its end.
TextDirection directionOfText(String text, {TextDirection? fallback}) {
  for (final rune in text.runes) {
    final c = String.fromCharCode(rune);
    if (Bidi.startsWithRtl(c)) return TextDirection.rtl;
    if (RegExp(r'\p{L}', unicode: true).hasMatch(c)) return TextDirection.ltr;
  }
  return fallback ?? (appIsRtl ? TextDirection.rtl : TextDirection.ltr);
}

/// "→" from a pickup to a drop-off, pointing the way the text reads.
String toArrow() => appIsRtl ? '←' : '→';
