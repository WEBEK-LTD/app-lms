import 'package:flutter/material.dart';

/// 315 Tablets and phones turned sideways.

/// From here the app has a side bar in place of the bottom one.
const railWidth = 720.0;

/// From here a list and its open entry are side by side.
const panesWidth = 840.0;

/// A page's text and forms no wider than is comfortable to read.
const readingWidth = 720.0;

/// A list with the chosen entry beside it when there is room, else the list.
class TwoPanes extends StatelessWidget {
  const TwoPanes({
    super.key,
    required this.list,
    required this.detail,
    required this.empty,
  });

  /// `wide`: the entry opens beside it.
  final Widget Function(bool wide) list;
  final Widget? detail;
  final Widget empty;

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, box) {
      final wide = box.maxWidth >= panesWidth;
      if (!wide) return list(false);
      return Row(
        children: [
          SizedBox(
            width: (box.maxWidth * 0.4).clamp(340, 460),
            child: list(true),
          ),
          const VerticalDivider(width: 1),
          Expanded(
            child: AnimatedSwitcher(
              duration: const Duration(milliseconds: 200),
              child: detail ?? Scaffold(body: empty),
            ),
          ),
        ],
      );
    },
  );
}

/// Keeps a page's content in the middle on a wide screen.
class ReadingWidth extends StatelessWidget {
  const ReadingWidth({
    super.key,
    required this.child,
    this.width = readingWidth,
  });

  final Widget child;
  final double width;

  @override
  Widget build(BuildContext context) => Align(
    alignment: Alignment.topCenter,
    heightFactor: 1,
    child: ConstrainedBox(
      constraints: BoxConstraints(maxWidth: width),
      child: child,
    ),
  );
}
