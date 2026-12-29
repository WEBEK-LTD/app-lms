/// "2h", "3d", "now": how long ago, short (the design's "2h · Expert").
/// Western digits in every language.
String ago(DateTime? at, {DateTime? now, String lang = 'en'}) {
  if (at == null) return '';
  final d = (now ?? DateTime.now()).difference(at);
  final units = switch (lang) {
    'ar' => (now: 'الآن', m: 'د', h: 'س', d: 'ي', w: 'أ'),
    'tr' => (now: 'şimdi', m: 'dk', h: 'sa', d: 'g', w: 'h'),
    'fr' => (now: "à l'instant", m: 'min', h: 'h', d: 'j', w: 'sem'),
    'de' => (now: 'jetzt', m: 'Min.', h: 'Std.', d: 'T', w: 'W'),
    'es' => (now: 'ahora', m: 'min', h: 'h', d: 'd', w: 'sem'),
    'hi' => (now: 'अभी', m: 'मि', h: 'घं', d: 'दि', w: 'ह'),
    'ur' => (now: 'ابھی', m: 'م', h: 'گ', d: 'د', w: 'ہ'),
    'ru' => (now: 'сейчас', m: 'мин', h: 'ч', d: 'д', w: 'нед'),
    'uk' => (now: 'щойно', m: 'хв', h: 'год', d: 'д', w: 'тиж'),
    'zh' => (now: '刚刚', m: '分钟', h: '小时', d: '天', w: '周'),
    'ko' => (now: '방금', m: '분', h: '시간', d: '일', w: '주'),
    'ja' => (now: 'たった今', m: '分', h: '時間', d: '日', w: '週間'),
    _ => (now: 'now', m: 'm', h: 'h', d: 'd', w: 'w'),
  };
  if (d.inMinutes < 1) return units.now;
  if (d.inHours < 1) return '${d.inMinutes}${units.m}';
  if (d.inDays < 1) return '${d.inHours}${units.h}';
  if (d.inDays < 7) return '${d.inDays}${units.d}';
  return '${d.inDays ~/ 7}${units.w}';
}

/// 1240 → "1,240"; 2400 → "2.4K" when [short].
String count(int n, {bool short = false}) {
  if (short && n >= 1000) {
    final k = n / 1000;
    return '${k >= 10 ? k.round() : (k * 10).round() / 10}K'.replaceAll(
      '.0K',
      'K',
    );
  }
  final s = '$n';
  final out = StringBuffer();
  for (var i = 0; i < s.length; i++) {
    if (i > 0 && (s.length - i) % 3 == 0) out.write(',');
    out.write(s[i]);
  }
  return out.toString();
}
