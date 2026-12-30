import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/painting.dart';

import '../look_face.dart';
import '../look_word.dart';

/// 311 The words cut through the slab, as the sun lets them fall on the
/// wall: their picture (white, soft at its edges) and where it hangs.
class BaytWord {
  const BaytWord(this.image, this.box);

  final ui.Image image;
  final Rect box;

  static bool _rtl(String t) => RegExp('[\u0590-\u08FF]').hasMatch(t);

  /// [words] over at most three lines of about one length.
  static List<String> lines(String words) {
    final all = words.trim().split(RegExp(r'\s+'));
    final n = math.min(
      all.length,
      words.length <= 6
          ? 1
          : words.length <= 20
          ? 2
          : 3,
    );
    if (n <= 1) return [all.join(' ')];
    var best = [words.trim()];
    var least = double.infinity;
    void go(int from, List<String> so) {
      if (so.length == n - 1) {
        final now = [...so, all.sublist(from).join(' ')];
        final most = now.map((l) => l.length).reduce(math.max).toDouble();
        if (most < least) {
          least = most;
          best = now;
        }
        return;
      }
      for (var to = from + 1; to <= all.length - (n - 1 - so.length); to++) {
        go(to, [...so, all.sublist(from, to).join(' ')]);
      }
    }

    go(0, const []);
    return best;
  }

  /// The words in [room], every line as wide as it. The letters are cut
  /// with a broad chisel held at the sun's angle ([chisel] points wide).
  static Future<BaytWord?> cut(
    String words,
    LookFace face,
    Rect room, {
    double chisel = 0,
    double ratio = 1.5,
  }) => _draw(
    lines(words),
    TextStyle(
      fontFamily: face.family,
      fontFamilyFallback: face.fallback,
      fontWeight: FontWeight.w700,
      color: const Color(0xFFFFFFFF),
      // Latin letters stand apart, so that the chisel leaves them whole.
      letterSpacing: _rtl(words) ? 0 : 7,
    ),
    room,
    chisel: _rtl(words) ? chisel : chisel * .45,
    ratio: ratio,
    fill: true,
  );

  /// One line in its own letters, in the light, no larger than [size].
  static Future<BaytWord?> sign(
    String words,
    LookFace face,
    Rect room, {
    required double size,
    required bool right,
    double ratio = 1.5,
  }) => _draw(
    [words],
    TextStyle(
      fontFamily: face.family,
      fontFamilyFallback: face.fallback,
      fontWeight: FontWeight.w800,
      color: const Color(0xFFFFFFFF),
    ),
    room,
    ratio: ratio,
    size: size,
    right: right,
  );

  static Future<BaytWord?> _draw(
    List<String> lines,
    TextStyle style,
    Rect room, {
    double chisel = 0,
    double ratio = 1.5,
    double size = 100,
    bool fill = false,
    bool right = true,
  }) async {
    if (room.width < 20 || room.height < 20) return null;
    final drawn = <(TextPainter, Rect)>[];
    for (final line in lines) {
      final painter = fill && _rtl(line)
          ? LookWord.fit(line, style, width: room.width, maxSize: 400).painter
          : (TextPainter(
              text: TextSpan(
                text: line,
                style: style.copyWith(fontSize: size, height: 1.5),
              ),
              textDirection: _rtl(line) ? TextDirection.rtl : TextDirection.ltr,
              maxLines: 1,
            )..layout());
      final ink = await _ink(painter);
      if (ink == null) return null;
      drawn.add((painter, ink));
    }
    const pad = 10.0;
    // Latin lines are all of one size: the longest is as wide as the room.
    final even = fill && !_rtl(lines.join())
        ? (room.width - chisel) / drawn.map((d) => d.$2.width).reduce(math.max)
        : null;
    final dy = chisel * .5;
    final high = drawn.fold(0.0, (s, d) => s + d.$2.height);
    final box = room.inflate(pad);
    final recorder = ui.PictureRecorder();
    final canvas = Canvas(recorder)
      ..scale(ratio)
      ..translate(pad, pad)
      ..saveLayer(
        null,
        Paint()..imageFilter = ui.ImageFilter.blur(sigmaX: .8, sigmaY: .8),
      );
    var y = 0.0;
    for (final (painter, ink) in drawn) {
      // Lines share the height by how high their letters are.
      final slot = fill ? room.height * ink.height / high : room.height;
      double sx, sy, left, top;
      if (fill) {
        sx = even ?? (room.width - chisel) / ink.width;
        sy = (slot - dy) / ink.height;
        // A short word is never pulled out of shape.
        sy = math.min(sy, sx * (even == null ? 1.75 : 1.5));
        sx = math.min(sx, sy * 1.6);
        left = room.width - chisel - ink.width * sx;
        top = y + (slot - dy - ink.height * sy) / 2;
      } else {
        sx = sy = math.min(
          1,
          math.min(room.width / ink.width, room.height / ink.height),
        );
        left = right ? room.width - ink.width * sx : 0;
        top = room.height - ink.height * sy;
      }
      final one = ui.PictureRecorder();
      painter.paint(
        Canvas(one)
          ..translate(left, top)
          ..scale(sx, sy)
          ..translate(-ink.left, -ink.top),
        Offset.zero,
      );
      final picture = one.endRecording();
      final steps = chisel > 0 ? math.max(1, (chisel / 1.5).ceil()) : 0;
      for (var i = 0; i <= steps; i++) {
        final t = steps == 0 ? 0.0 : i / steps;
        canvas
          ..save()
          ..translate(chisel * t, dy * t)
          ..drawPicture(picture)
          ..restore();
      }
      y += slot;
      painter.dispose();
    }
    canvas.restore();
    final picture = recorder.endRecording();
    final image = picture.toImageSync(
      (box.width * ratio).ceil(),
      (box.height * ratio).ceil(),
    );
    picture.dispose();
    return BaytWord(image, box);
  }

  /// Where the letters really are inside the painter's box.
  static Future<Rect?> _ink(TextPainter painter) async {
    const k = .5, pad = 40.0;
    final recorder = ui.PictureRecorder();
    painter.paint(
      Canvas(recorder)
        ..scale(k)
        ..translate(pad, pad),
      Offset.zero,
    );
    final picture = recorder.endRecording();
    final w = ((painter.width + pad * 2) * k).ceil(),
        h = ((painter.height + pad * 2) * k).ceil();
    final image = picture.toImageSync(w, h);
    picture.dispose();
    final ByteData? data;
    try {
      data = await image.toByteData();
    } finally {
      image.dispose();
    }
    if (data == null) return null;
    var l = w, t = h, r = 0, b = 0;
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        if (data.getUint8((y * w + x) * 4 + 3) < 90) continue;
        if (x < l) l = x;
        if (x >= r) r = x + 1;
        if (y < t) t = y;
        if (y >= b) b = y + 1;
      }
    }
    if (r <= l || b <= t) return null;
    return Rect.fromLTRB(l / k - pad, t / k - pad, r / k - pad, b / k - pad);
  }
}
