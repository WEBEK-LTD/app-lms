/// 175 Arabic-Indic (٠-٩) and Eastern Arabic (۰-۹) digits as 0-9, and the
/// Arabic decimal and thousands separators (٫ ٬) as "." and ",": an amount
/// typed on an Arabic keyboard ("٤٥٠٫٥٠") is sent as "450.50".
String latinDigits(String text) {
  final out = StringBuffer();
  for (final rune in text.runes) {
    if (rune >= 0x0660 && rune <= 0x0669) {
      out.writeCharCode(0x30 + rune - 0x0660);
    } else if (rune >= 0x06F0 && rune <= 0x06F9) {
      out.writeCharCode(0x30 + rune - 0x06F0);
    } else if (rune == 0x066B) {
      out.write('.');
    } else if (rune == 0x066C) {
      out.write(',');
    } else {
      out.writeCharCode(rune);
    }
  }
  return out.toString();
}

/// An amount as typed, for the API: Latin digits, a decimal point.
String typedAmount(String text) =>
    latinDigits(text).trim().replaceAll(',', '.');

/// 289 Digits after the point in [currency] (ISO 4217's minor units): 0 for
/// the yen, 3 for the Kuwaiti dinar, else 2 (lib/money/currencies.ts).
int currencyDigits(String? currency) {
  const zero = {
    'BIF', 'CLP', 'DJF', 'GNF', 'ISK', 'JPY', 'KMF', 'KRW', //
    'PYG', 'RWF', 'UGX', 'VND', 'VUV', 'XAF', 'XOF', 'XPF',
  };
  const three = {'BHD', 'IQD', 'JOD', 'KWD', 'LYD', 'OMR', 'TND'};
  final code = currency?.toUpperCase() ?? '';
  if (zero.contains(code)) return 0;
  if (three.contains(code)) return 3;
  return 2;
}

/// 289 An amount as the server reads a price typed in a form
/// (lib/catalog/money.ts `parsePrice`), in hundredths: "10", "10.50",
/// "1,250.50", "1.250,5", Arabic digits, the currency's sign or code around
/// it. Null when it isn't one.
int? priceCents(String value, {String? currency}) {
  final digits = currencyDigits(currency);
  var text = latinDigits(value).trim().replaceAll(RegExp(r'[\s₺$€£¥]'), '');
  final code = currency?.toUpperCase() ?? '';
  if (code.isNotEmpty) {
    final upper = text.toUpperCase();
    if (upper.startsWith(code)) {
      text = text.substring(code.length);
    } else if (upper.endsWith(code)) {
      text = text.substring(0, text.length - code.length);
    }
  }
  if (!RegExp(r'^\d[\d.,]*$').hasMatch(text)) return null;
  final lastComma = text.lastIndexOf(',');
  final lastDot = text.lastIndexOf('.');
  final decimalAt = lastComma > lastDot ? lastComma : lastDot;
  final after = decimalAt >= 0 ? text.length - decimalAt - 1 : 0;
  final once = decimalAt >= 0 && text.indexOf(text[decimalAt]) == decimalAt;
  final mixed = lastComma >= 0 && lastDot >= 0;
  final isDecimal =
      decimalAt >= 0 &&
      after >= 1 &&
      after <= (digits > 2 ? digits : 2) &&
      (after <= 2 || once || mixed);
  text = isDecimal
      ? '${text.substring(0, decimalAt).replaceAll(RegExp('[.,]'), '')}.${text.substring(decimalAt + 1)}'
      : text.replaceAll(RegExp('[.,]'), '');
  final scaled = (double.tryParse(text) ?? double.nan) * 1000;
  if (!scaled.isFinite || scaled > 1e15) return null;
  final thousandths = scaled.round();
  if (thousandths % 10 != 0) return null;
  final cents = thousandths ~/ 10;
  if (digits == 0 && cents % 100 != 0) return null;
  return cents >= 0 && cents <= 10000000000 ? cents : null;
}
