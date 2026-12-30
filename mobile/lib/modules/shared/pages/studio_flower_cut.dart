import 'dart:async';
import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

import '../../../core/images/app_image.dart';
import '../../../core/widgets/common.dart';

/// 313 A product's photo with its plain white backdrop taken away on the
/// phone, so a bouquet stands on the page's own colour as it does in the
/// flower looks (a leaf, a stage, the middle of the flower to turn), and
/// the colour its flowers are. A photo already without a backdrop stays as
/// it is; one taken anywhere else is never cut ([cut] false).
class FlowerCut {
  const FlowerCut({required this.image, required this.cut, this.colour});

  final ui.Image image;

  /// Whether the picture stands without a backdrop.
  final bool cut;

  /// The flowers' colour (greens and the wrap's greys left out); null when
  /// nothing in it has one.
  final Color? colour;
}

/// What [cutFlower] works on and answers, as an isolate takes it.
typedef FlowerPixels = ({Uint8List bytes, int width, int height});
typedef FlowerPixelsCut = ({
  Uint8List bytes,
  int width,
  int height,
  bool cut,
  int? colour,
});

/// Takes the backdrop away from RGBA pixels: from the edges inward, every
/// near-white pixel joined to them, the rim softened, the picture cropped
/// to what is left. Nothing is cut when the edges aren't plain.
FlowerPixelsCut cutFlower(FlowerPixels p) {
  final w = p.width;
  final h = p.height;
  final b = p.bytes;
  bool clear(int i) => b[i * 4 + 3] < 24;
  bool white(int i, int least) {
    final r = b[i * 4], g = b[i * 4 + 1], u = b[i * 4 + 2];
    final low = r < g ? (r < u ? r : u) : (g < u ? g : u);
    final high = r > g ? (r > u ? r : u) : (g > u ? g : u);
    return low >= least && high - low <= 16;
  }

  final rim = <int>[
    for (var x = 0; x < w; x++) ...[x, (h - 1) * w + x],
    for (var y = 1; y < h - 1; y++) ...[y * w, y * w + w - 1],
  ];
  final clearRim = rim.where(clear).length;
  final whiteRim = rim.where((i) => !clear(i) && white(i, 232)).length;
  final already = clearRim >= rim.length * 0.25;
  final plain = !already && whiteRim >= rim.length * 0.7;
  if (plain) {
    final gone = Uint8List(w * h);
    final queue = Int32List(w * h);
    var head = 0;
    var tail = 0;
    void take(int i) {
      if (gone[i] == 0 && white(i, 228)) {
        gone[i] = 1;
        queue[tail++] = i;
      }
    }

    rim.forEach(take);
    while (head < tail) {
      final i = queue[head++];
      final x = i % w;
      if (x > 0) take(i - 1);
      if (x < w - 1) take(i + 1);
      if (i >= w) take(i - w);
      if (i < w * (h - 1)) take(i + w);
    }
    for (var i = 0; i < w * h; i++) {
      var keep = 0;
      if (gone[i] == 0) {
        // The rim, softened by how many of its neighbours are gone.
        final x = i % w;
        var near = 0;
        if (x > 0) near += gone[i - 1];
        if (x < w - 1) near += gone[i + 1];
        if (i >= w) near += gone[i - w];
        if (i < w * (h - 1)) near += gone[i + w];
        keep = near == 0 ? 255 : (near == 1 ? 150 : 60);
      }
      if (keep < 255) {
        // The engine takes colours already multiplied by their alpha.
        b[i * 4] = b[i * 4] * keep ~/ 255;
        b[i * 4 + 1] = b[i * 4 + 1] * keep ~/ 255;
        b[i * 4 + 2] = b[i * 4 + 2] * keep ~/ 255;
        b[i * 4 + 3] = keep;
      }
    }
  }
  // What is left, and the flowers' colour: the strongest of 24 hues.
  var left = w, top = h, right = -1, bottom = -1;
  final weight = Float64List(24);
  final red = Float64List(24);
  final green = Float64List(24);
  final blue = Float64List(24);
  var pale = 0.0;
  for (var i = 0; i < w * h; i++) {
    if (b[i * 4 + 3] < 200) continue;
    final x = i % w, y = i ~/ w;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < top) top = y;
    if (y > bottom) bottom = y;
    final c = HSVColor.fromColor(
      Color.fromARGB(255, b[i * 4], b[i * 4 + 1], b[i * 4 + 2]),
    );
    if (c.value > 0.75 && c.saturation < 0.16) pale++;
    if (c.saturation < 0.25 || c.value < 0.25) continue;
    // Leaves and stems.
    if (c.hue >= 68 && c.hue < 170) continue;
    final bin = (c.hue / 15).floor().clamp(0, 23);
    final v = c.saturation * c.value;
    weight[bin] += v;
    red[bin] += v * b[i * 4];
    green[bin] += v * b[i * 4 + 1];
    blue[bin] += v * b[i * 4 + 2];
  }
  int? colour;
  var best = 0;
  for (var k = 1; k < 24; k++) {
    if (weight[k] > weight[best]) best = k;
  }
  final cut = (already || plain) && right > left && bottom > top;
  if (weight[best] > w * h * 0.004 && (!cut || weight[best] * 3 > pale)) {
    int part(Float64List l) => (l[best] / weight[best]).round().clamp(0, 255);
    colour = 0xFF000000 | part(red) << 16 | part(green) << 8 | part(blue);
  } else if (cut && pale > w * h * 0.01) {
    colour = 0xFFEFE9D8;
  }
  if (!cut) {
    return (bytes: b, width: w, height: h, cut: false, colour: colour);
  }
  final cw = right - left + 1;
  final ch = bottom - top + 1;
  final out = Uint8List(cw * ch * 4);
  for (var y = 0; y < ch; y++) {
    final from = ((top + y) * w + left) * 4;
    out.setRange(y * cw * 4, (y + 1) * cw * 4, b, from);
  }
  return (bytes: out, width: cw, height: ch, cut: true, colour: colour);
}

/// The cuts made lately, kept while the app runs: at most [_most].
class FlowerCuts {
  FlowerCuts._();

  static const _most = 40;

  /// The longest side a photo is worked on at.
  static const _side = 560;
  static final _kept = <String, Future<FlowerCut?>>{};
  static final _done = <String, FlowerCut?>{};
  static Future<void> _line = Future.value();

  /// [url]'s cut when it is already made.
  static FlowerCut? made(String url) => _done[url];

  static Future<FlowerCut?> of(String url) {
    final had = _kept.remove(url);
    final now = had ?? _next(url);
    _kept[url] = now;
    while (_kept.length > _most) {
      final old = _kept.keys.first;
      _kept.remove(old);
      _done.remove(old);
    }
    return now;
  }

  /// One photo at a time, so a page of them never holds the phone up.
  static Future<FlowerCut?> _next(String url) {
    final done = Completer<FlowerCut?>();
    _line = _line.then((_) async {
      FlowerCut? cut;
      try {
        cut = await _make(url);
      } on Object {
        cut = null;
      }
      if (_kept.containsKey(url)) _done[url] = cut;
      done.complete(cut);
    });
    return done.future;
  }

  static Future<ui.Image> _picture(String url) {
    final done = Completer<ui.Image>();
    final stream = networkPicture(
      url,
      target: const DecodeTarget(width: _side, height: _side, cover: false),
    ).resolve(ImageConfiguration.empty);
    late final ImageStreamListener listener;
    listener = ImageStreamListener(
      (info, _) {
        stream.removeListener(listener);
        if (!done.isCompleted) done.complete(info.image);
      },
      onError: (e, s) {
        stream.removeListener(listener);
        if (!done.isCompleted) done.completeError(e, s);
      },
    );
    stream.addListener(listener);
    return done.future.timeout(const Duration(seconds: 30));
  }

  static Future<FlowerCut?> _make(String url) async {
    final full = await _picture(url);
    final longest = full.width > full.height ? full.width : full.height;
    final scale = longest > _side ? _side / longest : 1.0;
    final w = (full.width * scale).round();
    final h = (full.height * scale).round();
    final recorder = ui.PictureRecorder();
    Canvas(recorder).drawImageRect(
      full,
      Offset.zero & Size(full.width.toDouble(), full.height.toDouble()),
      Offset.zero & Size(w.toDouble(), h.toDouble()),
      Paint()..filterQuality = FilterQuality.medium,
    );
    full.dispose();
    final small = await recorder.endRecording().toImage(w, h);
    final data = await small.toByteData();
    small.dispose();
    if (data == null) return null;
    final cut = await compute(cutFlower, (
      bytes: data.buffer.asUint8List(),
      width: w,
      height: h,
    ));
    final made = Completer<ui.Image>();
    ui.decodeImageFromPixels(
      cut.bytes,
      cut.width,
      cut.height,
      ui.PixelFormat.rgba8888,
      made.complete,
    );
    return FlowerCut(
      image: await made.future,
      cut: cut.cut,
      colour: cut.colour == null ? null : Color(cut.colour!),
    );
  }

  @visibleForTesting
  static void forget() {
    _kept.clear();
    _done.clear();
  }
}

/// A product's photo standing without its backdrop; until it is ready, and
/// for a photo that can't be cut, the photo as it is, filling its box
/// ([whole] rounds it for a page that has no frame around it).
class FlowerPicture extends StatefulWidget {
  const FlowerPicture({
    super.key,
    required this.url,
    this.whole,
    this.alignment = Alignment.center,
    this.padding = EdgeInsets.zero,
    this.semanticLabel,
  });

  final String? url;
  final BorderRadius? whole;
  final Alignment alignment;

  /// Around the cut picture only.
  final EdgeInsetsGeometry padding;
  final String? semanticLabel;

  @override
  State<FlowerPicture> createState() => _FlowerPictureState();
}

class _FlowerPictureState extends State<FlowerPicture> {
  FlowerCut? _cut;
  bool _asked = false;

  @override
  void initState() {
    super.initState();
    _ask();
  }

  @override
  void didUpdateWidget(FlowerPicture old) {
    super.didUpdateWidget(old);
    if (old.url != widget.url) _ask();
  }

  void _ask() {
    final url = widget.url;
    _cut = url == null ? null : FlowerCuts.made(url);
    _asked = url == null || url.isEmpty || _cut != null;
    if (_asked) return;
    unawaited(
      FlowerCuts.of(url!).then((cut) {
        if (!mounted || widget.url != url) return;
        setState(() {
          _cut = cut;
          _asked = true;
        });
      }),
    );
  }

  @override
  Widget build(BuildContext context) {
    final cut = _cut;
    final Widget child;
    if (cut != null && cut.cut) {
      child = Padding(
        padding: widget.padding,
        child: RawImage(
          key: const ValueKey('flower-cut'),
          image: cut.image,
          fit: BoxFit.contain,
          alignment: widget.alignment,
          width: double.infinity,
          height: double.infinity,
          filterQuality: FilterQuality.medium,
        ),
      );
    } else if (!_asked) {
      // The backdrop never flashes before it goes.
      child = const SizedBox.expand(key: ValueKey('flower-waiting'));
    } else {
      final photo = AppNetworkImage(
        url: widget.url,
        seed: widget.url.hashCode,
        width: double.infinity,
        height: double.infinity,
      );
      child = widget.whole == null
          ? photo
          : ClipRRect(borderRadius: widget.whole!, child: photo);
    }
    return Semantics(
      image: true,
      label: widget.semanticLabel,
      excludeSemantics: true,
      child: AnimatedSwitcher(
        duration: MediaQuery.disableAnimationsOf(context)
            ? Duration.zero
            : const Duration(milliseconds: 260),
        child: child,
      ),
    );
  }
}
