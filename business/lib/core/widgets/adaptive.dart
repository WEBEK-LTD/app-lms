import 'dart:async';

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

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

/// A screen no wider than is comfortable on a tablet, in its middle; what it
/// measures (sheets, grids) is that width.
class WidePage extends StatelessWidget {
  const WidePage({super.key, required this.child, this.width = 900});

  final Widget child;
  final double width;

  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, box) {
      final media = MediaQuery.of(context);
      final wide = box.maxWidth > width;
      return ColoredBox(
        color: Theme.of(context).scaffoldBackgroundColor,
        child: Center(
          child: SizedBox(
            width: wide ? width : box.maxWidth,
            child: MediaQuery(
              data: media.copyWith(
                size: Size(wide ? width : box.maxWidth, media.size.height),
              ),
              child: child,
            ),
          ),
        ),
      );
    },
  );
}

/// A tab's list with the entry chosen from it beside it, when there is room:
/// [openDetail] opens an entry there, else as a screen of its own.
class DetailPanes extends StatefulWidget {
  const DetailPanes({
    super.key,
    required this.list,
    required this.detailOf,
    required this.empty,
  });

  final Widget list;

  /// The screen of an address; null when it isn't an entry of this list.
  final Widget? Function(String location) detailOf;
  final Widget empty;

  static DetailPanesState? of(BuildContext context) =>
      context.findAncestorStateOfType<DetailPanesState>();

  @override
  State<DetailPanes> createState() => DetailPanesState();
}

class DetailPanesState extends State<DetailPanes> {
  Widget? _detail;
  Completer<void>? _left;
  bool _wide = false;

  /// Shows [location] beside the list, until another one or [close]; null
  /// when it opens over the screen instead.
  Future<void>? open(String location) {
    final detail = _wide ? widget.detailOf(location) : null;
    if (detail == null) return null;
    _left?.complete();
    final left = _left = Completer<void>();
    setState(
      () => _detail = KeyedSubtree(key: ValueKey(location), child: detail),
    );
    return left.future;
  }

  void close() {
    _left?.complete();
    _left = null;
    setState(() => _detail = null);
  }

  /// The entry shown was changed: its list reads again, the entry stays.
  void changed() {
    _left?.complete();
    _left = null;
  }

  @override
  Widget build(BuildContext context) => TwoPanes(
    list: (wide) {
      _wide = wide;
      return widget.list;
    },
    detail: _detail,
    empty: widget.empty,
  );
}

/// Opens an entry of a list: beside it where there is room. Completes when
/// it is left, for the list to read again.
Future<void> openDetail(BuildContext context, String location) async {
  final beside = DetailPanes.of(context)?.open(location);
  await (beside ?? context.push<void>(location));
}

/// An entry was changed on its own page: a list beside it reads again (one
/// under it does when it is left).
void detailChanged(BuildContext context) => DetailPanes.of(context)?.changed();

/// Leaves an entry that is gone: beside its list, or a screen of its own.
void leaveDetail(BuildContext context) {
  final panes = DetailPanes.of(context);
  if (panes != null) {
    panes.close();
  } else {
    context.pop();
  }
}
