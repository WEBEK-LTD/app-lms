import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/painting.dart';

/// 311 One word as wide as its line, the way Arabic calligraphy fills it:
/// the last join between two letters is drawn out (a kashida), never the
/// letters themselves. A word with no join, and a Latin one, only grows.
class LookWord {
  LookWord._(this.text, this.painter, this.ink);

  final String text;
  final TextPainter painter;

  /// Where the letters are inside the painter's box, from its top left.
  final Rect ink;

  double get baseline =>
      painter.computeDistanceToActualBaseline(TextBaseline.alphabetic);

  /// How high the word stands over the pool, so a last letter that hangs
  /// under the line (ر, ز, و), or a Latin one anywhere (g, y, ş), is still
  /// read.
  double get lift {
    final size = painter.text!.style!.fontSize!;
    if (_hangs.hasMatch(text)) return size * .23;
    return text.isNotEmpty && 'رزو'.contains(text[text.length - 1])
        ? size * .16
        : 0;
  }

  static final _hangs = RegExp('[gjpqyQçşğÇŞ]');

  /// Arabic letters that never join the letter after them.
  static const _ends = 'اأإآدذرزوؤءةى';
  static bool _letter(String c) {
    final u = c.codeUnitAt(0);
    return u >= 0x0621 && u <= 0x064A;
  }

  /// Where a kashida may stand: after this many letters; -1: nowhere.
  static int joint(String word) {
    for (var i = word.length - 1; i > 0; i--) {
      final a = word[i - 1], b = word[i];
      if (!_letter(a) || !_letter(b) || _ends.contains(a) || b == 'ء') {
        continue;
      }
      // Lam and alef are one letter.
      if (a == 'ل' && 'اأإآ'.contains(b)) continue;
      return i;
    }
    return -1;
  }

  /// [text] in [style], filling [width], no taller than [maxSize] points.
  static LookWord fit(
    String text,
    TextStyle style, {
    required double width,
    required double maxSize,
    double share = 0.9,
  }) {
    TextPainter paint(String t, double size) => TextPainter(
      text: TextSpan(
        text: t,
        style: style.copyWith(fontSize: size, height: 1.4),
      ),
      textDirection: _letter(t.isEmpty ? ' ' : t[0])
          ? TextDirection.rtl
          : TextDirection.ltr,
      maxLines: 1,
    )..layout();
    final plain = paint(text, 100);
    final at = joint(text);
    // The plain word takes at most [share] of the line; the join the rest.
    var size = math.min(
      maxSize,
      width / plain.width * 100 * (at < 0 ? 1 : share),
    );
    var out = text;
    if (at >= 0) {
      final one =
          paint('${text.substring(0, at)}ـ${text.substring(at)}', 100).width -
          plain.width;
      if (one > 0.5) {
        final room = width / size * 100 - plain.width;
        final n = (room / one).floor().clamp(0, 24);
        out = text.substring(0, at) + 'ـ' * n + text.substring(at);
      }
    }
    final full = paint(out, 100).width;
    size = math.min(maxSize, width / full * 100);
    final painter = paint(out, size);
    return LookWord._(
      text,
      painter,
      Offset.zero & Size(painter.width, painter.height),
    );
  }

  /// The word alone in a picture, white, at [ratio] pixels a point.
  ui.Image picture(double ratio) {
    final recorder = ui.PictureRecorder();
    final canvas = Canvas(recorder)..scale(ratio);
    painter.paint(canvas, Offset.zero);
    return recorder.endRecording().toImageSync(
      math.max(1, (painter.width * ratio).ceil()),
      math.max(1, (painter.height * ratio).ceil()),
    );
  }
}
