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

extension L10nContext on BuildContext {
  AppLocalizations get l10n => AppLocalizations.of(this);
  String get lang => Localizations.localeOf(this).languageCode;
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
