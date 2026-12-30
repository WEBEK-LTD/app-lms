import 'dart:async';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';

import '../dye_bath.dart';

/// 311 One of the shop's photos, and what a scene has to know of it.
class LookPic {
  LookPic(
    this.image, {
    required this.cut,
    required this.ink,
    required this.top,
  });

  final ui.Image image;

  /// Whether it stands free (nothing in its corners); else it is a
  /// photograph with a background.
  final bool cut;

  /// The part of it that is not empty, 0..1.
  final Rect ink;

  /// The colours along its upper edge, from left to right.
  final List<Color> top;

  double get ratio => image.width / image.height;
  Rect get all =>
      Rect.fromLTWH(0, 0, image.width.toDouble(), image.height.toDouble());

  /// Where the whole picture goes so that its [ink] fits into [room],
  /// standing at [at].
  Rect place(Rect room, {Alignment at = Alignment.center}) {
    final w = image.width * ink.width, h = image.height * ink.height;
    final k = [room.width / w, room.height / h].reduce((a, b) => a < b ? a : b);
    final fit = at.inscribe(Size(w * k, h * k), room);
    return Rect.fromLTWH(
      fit.left - ink.left * image.width * k,
      fit.top - ink.top * image.height * k,
      image.width * k,
      image.height * k,
    );
  }

  static Future<LookPic> read(ui.Image image) async {
    const n = 48;
    final recorder = ui.PictureRecorder();
    Canvas(recorder).drawImageRect(
      image,
      Rect.fromLTWH(0, 0, image.width.toDouble(), image.height.toDouble()),
      const Rect.fromLTWH(0, 0, n * 1.0, n * 1.0),
      Paint()..filterQuality = FilterQuality.medium,
    );
    final picture = recorder.endRecording();
    final small = picture.toImageSync(n, n);
    picture.dispose();
    ByteData? data;
    try {
      data = await small.toByteData();
    } finally {
      small.dispose();
    }
    int a(int x, int y) => data?.getUint8((y * n + x) * 4 + 3) ?? 255;
    final free = [
      for (final (x, y) in const [
        (0, 0),
        (n - 1, 0),
        (0, n ~/ 3),
        (n - 1, n ~/ 3),
      ])
        a(x, y),
    ].where((v) => v < 40).length;
    var l = n, t = n, r = 0, b = 0;
    for (var y = 0; y < n; y++) {
      for (var x = 0; x < n; x++) {
        if (a(x, y) < 60) continue;
        if (x < l) l = x;
        if (x >= r) r = x + 1;
        if (y < t) t = y;
        if (y >= b) b = y + 1;
      }
    }
    final cut = free >= 2 && r > l && b > t;
    return LookPic(
      image,
      cut: cut,
      ink: cut
          ? Rect.fromLTRB(l / n, t / n, r / n, b / n)
          : const Rect.fromLTWH(0, 0, 1, 1),
      top: [
        for (var i = 0; i < 7; i++)
          () {
            final at = (n + (i * (n - 1) / 6).round()) * 4;
            return Color.fromARGB(
              255,
              data?.getUint8(at) ?? 0,
              data?.getUint8(at + 1) ?? 0,
              data?.getUint8(at + 2) ?? 0,
            );
          }(),
      ],
    );
  }
}

/// 311 Holds the photos a scene draws itself, by their address.
mixin LookPics<T extends StatefulWidget> on State<T> {
  final _pics = <String, LookPic>{};
  final _streams = <String, (ImageStream, ImageStreamListener)>{};

  LookPic? pic(String? url) => _pics[url];

  /// A photo has come.
  void picCame() => setState(() {});

  /// Asks for these photos and lets the others go.
  void want(Iterable<String?> urls) {
    final all = urls.whereType<String>().where((u) => u.isNotEmpty).toSet();
    for (final url in _streams.keys.where((u) => !all.contains(u)).toList()) {
      _drop(url);
    }
    final config = createLocalImageConfiguration(context);
    for (final url in all.where((u) => !_streams.containsKey(u))) {
      // ignore: invalid_use_of_visible_for_testing_member
      final stream = LookShaders.photo(url).resolve(config);
      final listener = ImageStreamListener((info, _) {
        final image = info.image.clone();
        info.dispose();
        unawaited(_read(url, image));
      }, onError: (_, _) {});
      _streams[url] = (stream, listener);
      stream.addListener(listener);
    }
  }

  Future<void> _read(String url, ui.Image image) async {
    final LookPic read;
    try {
      read = await LookPic.read(image);
    } catch (_) {
      return image.dispose();
    }
    if (!mounted || !_streams.containsKey(url)) return image.dispose();
    _pics.remove(url)?.image.dispose();
    _pics[url] = read;
    picCame();
  }

  void _drop(String url) {
    final (stream, listener) = _streams.remove(url)!;
    stream.removeListener(listener);
    _pics.remove(url)?.image.dispose();
  }

  @override
  void dispose() {
    _streams.keys.toList().forEach(_drop);
    super.dispose();
  }
}

/// 311 A widget drawn from one photo.
class LookPicBuilder extends StatefulWidget {
  const LookPicBuilder(this.url, this.builder, {super.key});

  final String? url;
  final Widget Function(BuildContext context, LookPic? pic) builder;

  @override
  State<LookPicBuilder> createState() => _LookPicBuilderState();
}

class _LookPicBuilderState extends State<LookPicBuilder>
    with LookPics<LookPicBuilder> {
  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    want([widget.url]);
  }

  @override
  void didUpdateWidget(LookPicBuilder old) {
    super.didUpdateWidget(old);
    if (old.url != widget.url) want([widget.url]);
  }

  @override
  Widget build(BuildContext context) =>
      widget.builder(context, pic(widget.url));
}
