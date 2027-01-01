import 'package:flutter/widgets.dart';
import 'package:intl/intl.dart' hide TextDirection;

import '../../l10n/app_localizations.dart';

/// 63 A run kept whole inside a line of the other direction ("2 × Chicken
/// shawarma" in an Arabic line, a customer's name, a price): a Unicode
/// first-strong isolate, so its words and numbers stay together and in order.
String isolate(String text) => '\u2068$text\u2069';

/// 306 A longer text somebody wrote (a product's description), in its own
/// direction, so an English one keeps its full stops at its end on an Arabic
/// screen; it stays at the start of the screen's side.
class OwnText extends StatelessWidget {
  const OwnText(this.text, {super.key, this.style, this.maxLines});

  final String text;
  final TextStyle? style;

  /// The lines shown before "…"; all of them when null.
  final int? maxLines;

  @override
  Widget build(BuildContext context) => Text(
    text,
    maxLines: maxLines,
    overflow: maxLines == null ? null : TextOverflow.ellipsis,
    textDirection: Bidi.startsWithRtl(text)
        ? TextDirection.rtl
        : Bidi.startsWithLtr(text)
        ? TextDirection.ltr
        : null,
    textAlign: Directionality.of(context) == TextDirection.rtl
        ? TextAlign.right
        : TextAlign.left,
    style: style,
  );
}

/// 327 Short parts on one line ("Nour Hadi · 12/10/2026"), each kept whole, in
/// the screen's order; anything else as [OwnText].
class PartsText extends StatelessWidget {
  const PartsText(this.text, {super.key, this.style, this.maxLines});

  final String text;
  final TextStyle? style;
  final int? maxLines;

  @override
  Widget build(BuildContext context) =>
      text.contains(' · ') && !text.contains('\n')
      ? Text(
          text.split(' · ').map(isolate).join(' · '),
          maxLines: maxLines,
          overflow: maxLines == null ? null : TextOverflow.ellipsis,
          style: style,
        )
      : OwnText(text, style: style, maxLines: maxLines);
}

extension L10nContext on BuildContext {
  AppLocalizations get l10n => AppLocalizations.of(this);
  String get lang => Localizations.localeOf(this).languageCode;
}

/// 307 [pattern] in the order the language writes a date: the month before
/// the day in Chinese, Japanese and Korean ("10月12日"), "12. Oktober" in
/// German, "12 de octubre" in Spanish, a month on its own in the nominative
/// in Russian and Ukrainian ("Октябрь 2026"). Other languages keep it.
String datePattern(String pattern, String locale) {
  final language = locale.split(RegExp('[_-]')).first;
  switch (language) {
    case 'zh' || 'ja' || 'ko':
      final korean = language == 'ko';
      final day = korean ? 'M월 d일' : 'M月d日';
      final year = korean ? 'y년 ' : 'y年';
      final weekday = language == 'zh' ? ' EEE' : ' (EEE)';
      return switch (pattern) {
        'd MMM' || 'd MMMM' => day,
        'd MMM y' || 'd MMMM y' => '$year$day',
        'EEE d MMM' => '$day$weekday',
        'EEEE d MMMM' || 'EEEE, d MMMM' => '$day EEEE',
        'd MMM, HH:mm' => '$day HH:mm',
        'MMMM y' => korean ? 'y년 M월' : 'y年M月',
        _ => pattern,
      };
    case 'de':
      return pattern.replaceFirst('d MMM', 'd. MMM');
    case 'es':
      return pattern
          .replaceFirst('d MMMM', "d 'de' MMMM")
          .replaceFirst('MMMM y', "MMMM 'de' y");
    case 'ru' || 'uk':
      return switch (pattern) {
        'MMMM' => 'LLLL',
        'MMMM y' => 'LLLL y',
        _ => pattern,
      };
    default:
      return pattern;
  }
}

/// 59 Dates and times in the person's language.
extension Dates on BuildContext {
  String date(DateTime t) => DateFormat.yMMMd(lang).format(t.toLocal());
  String time(DateTime t) => DateFormat.Hm(lang).format(t.toLocal());
  String dateTime(DateTime t) =>
      DateFormat.yMMMd(lang).add_Hm().format(t.toLocal());
  String day(String isoDate) {
    final parsed = DateTime.tryParse(isoDate);
    return parsed == null ? isoDate : DateFormat.MMMEd(lang).format(parsed);
  }

  /// 301 "28 Dec", with the year when it isn't this one.
  String shortDay(DateTime t) {
    final at = t.toLocal();
    return at.year == DateTime.now().year
        ? DateFormat.MMMd(lang).format(at)
        : DateFormat.yMMMd(lang).format(at);
  }

  /// "5 min ago", "3 h ago", or the date.
  String ago(DateTime t, {DateTime? now}) {
    final diff = (now ?? DateTime.now()).difference(t.toLocal());
    if (diff.inMinutes < 1) return l10n.justNow;
    if (diff.inMinutes < 60) return l10n.minutesAgo(diff.inMinutes);
    if (diff.inHours < 24) return l10n.hoursAgo(diff.inHours);
    return date(t);
  }

  String number(num value) => NumberFormat.decimalPattern(lang).format(value);
  String percent(double share) =>
      NumberFormat.percentPattern(lang).format(share);
}
