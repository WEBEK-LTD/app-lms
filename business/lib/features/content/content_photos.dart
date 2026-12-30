import 'package:flutter/material.dart';

import '../../core/theme/icons.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/l10n.dart';

/// 315 An entry's photos, one after another; a touch opens them full screen.
class ContentPhotos extends StatefulWidget {
  const ContentPhotos({super.key, required this.urls});

  final List<String> urls;

  @override
  State<ContentPhotos> createState() => _ContentPhotosState();
}

class _ContentPhotosState extends State<ContentPhotos> {
  int _at = 0;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final urls = widget.urls;
    return Column(
      children: [
        ClipRRect(
          borderRadius: BorderRadius.circular(20),
          child: AspectRatio(
            aspectRatio: 16 / 10,
            child: PageView.builder(
              itemCount: urls.length,
              onPageChanged: (i) => setState(() => _at = i),
              itemBuilder: (context, i) => Semantics(
                button: true,
                image: true,
                label: context.l10n.photoOf('${i + 1}', '${urls.length}'),
                child: GestureDetector(
                  onTap: () => Navigator.of(context, rootNavigator: true).push(
                    MaterialPageRoute<void>(
                      fullscreenDialog: true,
                      builder: (_) => _FullScreen(urls: urls, start: i),
                    ),
                  ),
                  child: _photo(urls[i], BoxFit.cover, c.muted),
                ),
              ),
            ),
          ),
        ),
        if (urls.length > 1) ...[
          const SizedBox(height: 10),
          ExcludeSemantics(
            child: urls.length > 12
                ? Text(
                    '${_at + 1} / ${urls.length}',
                    style: TextStyle(fontSize: 13, color: c.ink2),
                  )
                : Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      for (var i = 0; i < urls.length; i++)
                        AnimatedContainer(
                          duration: const Duration(milliseconds: 200),
                          margin: const EdgeInsets.symmetric(horizontal: 3),
                          width: i == _at ? 18 : 6,
                          height: 6,
                          decoration: BoxDecoration(
                            color: i == _at ? c.ink : c.line,
                            borderRadius: BorderRadius.circular(3),
                          ),
                        ),
                    ],
                  ),
          ),
        ],
      ],
    );
  }
}

Widget _photo(String url, BoxFit fit, Color empty) => Image.network(
  url,
  fit: fit,
  excludeFromSemantics: true,
  errorBuilder: (context, _, _) => ColoredBox(
    color: empty,
    child: Center(child: Icon(AppIcons.image, color: context.yb.ink2)),
  ),
);

class _FullScreen extends StatelessWidget {
  const _FullScreen({required this.urls, required this.start});

  final List<String> urls;
  final int start;

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: Colors.black,
    appBar: AppBar(
      backgroundColor: Colors.black,
      foregroundColor: Colors.white,
    ),
    body: PageView.builder(
      controller: PageController(initialPage: start),
      itemCount: urls.length,
      itemBuilder: (_, i) => InteractiveViewer(
        maxScale: 5,
        child: Center(child: _photo(urls[i], BoxFit.contain, Colors.black)),
      ),
    ),
  );
}
