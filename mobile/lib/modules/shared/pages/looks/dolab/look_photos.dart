import 'dart:async';
import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';

import '../dye_bath.dart';

/// 311 A photo as the drawn scenes need it: whether it is a cut-out, where
/// in it the piece is, its mean colour and its soft shadow.
class ScenePhoto {
  ScenePhoto._(this.image, this.ink, this.cut, this.mean, this.shade);

  final ui.Image image;

  /// Where the piece is, as shares of the picture.
  final Rect ink;
  final bool cut;
  final Color mean;

  /// The silhouette, black and blurred, with [pad] of room on every side.
  final ui.Image shade;
  static const pad = .15;

  late final ui.ImageShader paint = _shader(image);
  late final ui.ImageShader shadow = _shader(shade);

  static ui.ImageShader _shader(ui.Image i) => ui.ImageShader(
    i,
    TileMode.clamp,
    TileMode.clamp,
    Matrix4.identity().storage,
    filterQuality: FilterQuality.medium,
  );

  double get ratio => image.width / image.height;

  /// The piece's own width by its height.
  double get inkRatio => ratio * ink.width / math.max(.01, ink.height);

  void dispose() {
    image.dispose();
    shade.dispose();
  }

  /// A picture the app drew itself; it lies free on nothing.
  static ScenePhoto drawn(
    ui.Image image, {
    Color mean = const Color(0xFFB59775),
  }) => ScenePhoto._(
    image,
    const Rect.fromLTWH(0, 0, 1, 1),
    true,
    mean,
    _shade(image),
  );

  /// Reads the picture small. Takes [image] over.
  static Future<ScenePhoto> read(ui.Image image) async {
    const w = 40;
    final h = math
        .max(1, (w * image.height / image.width).round())
        .clamp(1, 160);
    final recorder = ui.PictureRecorder();
    Canvas(recorder).drawImageRect(
      image,
      Rect.fromLTWH(0, 0, image.width.toDouble(), image.height.toDouble()),
      Rect.fromLTWH(0, 0, w.toDouble(), h.toDouble()),
      Paint()..filterQuality = FilterQuality.medium,
    );
    final picture = recorder.endRecording();
    final small = picture.toImageSync(w, h);
    picture.dispose();
    final Uint8List px;
    try {
      px = (await small.toByteData())!.buffer.asUint8List();
    } finally {
      small.dispose();
    }
    int alpha(int x, int y) => px[(y * w + x) * 4 + 3];
    // Cut out: clear along most of its edge.
    var clear = 0, edge = 0;
    for (var x = 0; x < w; x++) {
      for (final y in [0, h - 1]) {
        edge++;
        if (alpha(x, y) < 40) clear++;
      }
    }
    for (var y = 0; y < h; y++) {
      for (final x in [0, w - 1]) {
        edge++;
        if (alpha(x, y) < 40) clear++;
      }
    }
    final cut = clear > edge * .45;
    var l = w,
        t = h,
        r = 0,
        b = 0,
        sum = 0.0,
        red = 0.0,
        green = 0.0,
        blue = 0.0;
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        final i = (y * w + x) * 4, a = px[i + 3];
        if (a < 90) continue;
        l = math.min(l, x);
        t = math.min(t, y);
        r = math.max(r, x + 1);
        b = math.max(b, y + 1);
        sum += a;
        red += px[i];
        green += px[i + 1];
        blue += px[i + 2];
      }
    }
    final ink = !cut || r <= l || b <= t
        ? const Rect.fromLTWH(0, 0, 1, 1)
        : Rect.fromLTRB(l / w, t / h, r / w, b / h);
    int mean(double v) =>
        sum == 0 ? 128 : (v / sum * 255).round().clamp(0, 255);
    return ScenePhoto._(
      image,
      ink,
      cut,
      Color.fromARGB(255, mean(red), mean(green), mean(blue)),
      _shade(image),
    );
  }

  /// The same photo as a print on [paper]: what a picture with its own
  /// background becomes. [margin] and [foot] are shares of its width.
  ScenePhoto print({
    required Color paper,
    double ratio = .757,
    double margin = .045,
    double foot = .15,
  }) {
    const w = 520.0;
    final h = w / ratio, m = w * margin;
    final hole = Rect.fromLTWH(m, m, w - m * 2, h - m - w * foot);
    final s = math.max(hole.width / image.width, hole.height / image.height);
    final src = Size(hole.width / s, hole.height / s);
    final recorder = ui.PictureRecorder();
    Canvas(recorder)
      ..drawRect(Rect.fromLTWH(0, 0, w, h), Paint()..color = paper)
      ..drawImageRect(
        image,
        Rect.fromLTWH(
          (image.width - src.width) / 2,
          (image.height - src.height) * .3,
          src.width,
          src.height,
        ),
        hole,
        Paint()..filterQuality = FilterQuality.medium,
      );
    final picture = recorder.endRecording();
    final out = picture.toImageSync(w.round(), h.round());
    picture.dispose();
    return ScenePhoto._(
      out,
      const Rect.fromLTWH(0, 0, 1, 1),
      false,
      mean,
      _shade(out),
    );
  }

  static ui.Image _shade(ui.Image image) {
    const w = 96.0;
    final h = w * image.height / image.width;
    final width = w * (1 + 2 * pad), height = h * (1 + 2 * pad);
    final recorder = ui.PictureRecorder();
    Canvas(recorder).drawImageRect(
      image,
      Rect.fromLTWH(0, 0, image.width.toDouble(), image.height.toDouble()),
      Rect.fromLTWH(w * pad, h * pad, w, h),
      Paint()
        ..filterQuality = FilterQuality.medium
        ..colorFilter = const ColorFilter.mode(
          Color(0xFF000000),
          BlendMode.srcIn,
        )
        ..imageFilter = ui.ImageFilter.blur(
          sigmaX: 4,
          sigmaY: 4,
          tileMode: TileMode.decal,
        ),
    );
    final picture = recorder.endRecording();
    final out = picture.toImageSync(width.ceil(), math.max(1, height.ceil()));
    picture.dispose();
    return out;
  }
}

/// 311 Loads a scene's photos and lets them go again. [printed] says how a
/// photo that is no cut-out is shown.
mixin ScenePhotos<T extends StatefulWidget> on State<T> {
  final _photos = <String, ScenePhoto>{};
  final _streams = <String, (ImageStream, ImageStreamListener)>{};
  final _failed = <String>{};

  /// Whether the photo may still come: nothing stands in for it yet.
  bool coming(String? url) =>
      url != null &&
      url.isNotEmpty &&
      !_photos.containsKey(url) &&
      !_failed.contains(url);

  void _lost(String url) {
    if (mounted) setState(() => _failed.add(url));
  }

  /// How wide a photo is decoded, in the phone's pixels.
  int get photoWidth => 1000;
  ScenePhoto printed(ScenePhoto photo);

  ScenePhoto? photoOf(String? url) => _photos[url];

  void listenTo(Iterable<String?> urls) {
    final config = createLocalImageConfiguration(context);
    for (final url in urls) {
      if (url == null || url.isEmpty || _streams.containsKey(url)) continue;
      final stream = ResizeImage(
        // The tests' photos come from files, here as in LookPhoto.
        // ignore: invalid_use_of_visible_for_testing_member
        LookShaders.photo(url),
        width: photoWidth,
        policy: ResizeImagePolicy.fit,
      ).resolve(config);
      final listener = ImageStreamListener((info, _) {
        final image = info.image.clone();
        info.dispose();
        unawaited(_read(url, image));
      }, onError: (_, _) => _lost(url));
      _streams[url] = (stream, listener);
      stream.addListener(listener);
    }
  }

  Future<void> _read(String url, ui.Image image) async {
    ScenePhoto photo;
    try {
      photo = await ScenePhoto.read(image);
    } catch (_) {
      image.dispose();
      return _lost(url);
    }
    if (!mounted) return photo.dispose();
    if (!photo.cut) {
      final print = printed(photo);
      photo.dispose();
      photo = print;
    }
    setState(() {
      _photos.remove(url)?.dispose();
      _photos[url] = photo;
    });
  }

  @override
  void dispose() {
    for (final (stream, listener) in _streams.values) {
      stream.removeListener(listener);
    }
    for (final p in _photos.values) {
      p.dispose();
    }
    super.dispose();
  }
}

/// 311 [text] in at most [lines] lines, broken where it can stand largest,
/// as wide as [width] and never over [maxSize].
class FitText {
  const FitText._(this.lines, this.size);

  final List<String> lines;
  final double size;

  static double _wide(String t, TextStyle style) {
    final p = TextPainter(
      text: TextSpan(text: t, style: style.copyWith(fontSize: 100)),
      textDirection: TextDirection.rtl,
      maxLines: 1,
    )..layout();
    final w = p.width;
    p.dispose();
    return math.max(1, w);
  }

  static FitText of(
    String text,
    TextStyle style, {
    required double width,
    required double maxSize,
    int lines = 2,
  }) {
    final words = text.trim().split(RegExp(r'\s+'));
    // How large the lines could stand; among equals the more even break.
    double size(List<String> l) =>
        width / l.map((t) => _wide(t, style)).reduce(math.max) * 100;
    var best = [words.join(' ')];
    var most = size(best);
    for (var i = 1; i < words.length && lines > 1; i++) {
      final first = words.sublist(0, i).join(' ');
      final tries = [
        [first, words.sublist(i).join(' ')],
        if (lines > 2)
          for (var j = i + 1; j < words.length; j++)
            [first, words.sublist(i, j).join(' '), words.sublist(j).join(' ')],
      ];
      for (final t in tries) {
        final s = size(t);
        // A line more only for letters clearly larger.
        if ((t.length > best.length && math.min(s, maxSize) > most * 1.12) ||
            (s > most && t.length == best.length)) {
          best = t;
          most = s;
        }
      }
    }
    return FitText._(best, math.min(most, maxSize));
  }
}
