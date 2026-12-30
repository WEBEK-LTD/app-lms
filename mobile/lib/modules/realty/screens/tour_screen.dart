import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/models/models.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../data/realty_api.dart';
import '../widgets/panorama.dart';
import '../widgets/realty_widgets.dart';

/// 310 Standing in a home's rooms: looked around by dragging, walked through
/// by their names.
class RealtyTourScreen extends ConsumerStatefulWidget {
  const RealtyTourScreen({super.key, required this.id});

  final int id;

  @override
  ConsumerState<RealtyTourScreen> createState() => _RealtyTourScreenState();
}

class _RealtyTourScreenState extends ConsumerState<RealtyTourScreen> {
  int _at = 0;
  bool _hint = true;

  @override
  Widget build(BuildContext context) {
    final unit = ref.watch(realtyUnitProvider(widget.id));
    final p = context.palette;
    final l10n = context.l10n;
    final rooms = unit.value?.rooms ?? const <RealtyRoom>[];
    return Scaffold(
      body: Stack(
        fit: StackFit.expand,
        children: [
          switch (unit) {
            AsyncData() when rooms.isNotEmpty => Listener(
              onPointerDown: (_) {
                if (_hint) setState(() => _hint = false);
              },
              child: AnimatedSwitcher(
                duration: const Duration(milliseconds: 520),
                child: SizedBox.expand(
                  key: ValueKey(_at),
                  child: Panorama(
                    image: NetworkImage(rooms[_at].picture),
                    semanticLabel: rooms[_at].name,
                  ),
                ),
              ),
            ),
            AsyncError(:final error) => ErrorView(
              error: error,
              onRetry: () => ref.invalidate(realtyUnitProvider(widget.id)),
            ),
            AsyncData() => MessageView(
              icon: RealtyIcons.tour,
              title: l10n.realtyNothing,
            ),
            _ => const LoadingView(),
          },
          PositionedDirectional(
            top: MediaQuery.paddingOf(context).top + 12,
            start: 16,
            child: const GlassBack(),
          ),
          if (rooms.isNotEmpty)
            Positioned(
              left: 0,
              right: 0,
              bottom: MediaQuery.paddingOf(context).bottom + 18,
              child: Column(
                children: [
                  IgnorePointer(
                    child: AnimatedOpacity(
                      duration: const Duration(milliseconds: 400),
                      opacity: _hint ? 1 : 0,
                      child: Frosted(
                        radius: 20,
                        padding: const EdgeInsets.symmetric(
                          horizontal: 18,
                          vertical: 9,
                        ),
                        child: Text(
                          l10n.realtyTourHint,
                          style: TextStyle(fontSize: 15.5, color: p.text),
                        ),
                      ),
                    ),
                  ),
                  if (rooms.length > 1) ...[
                    const SizedBox(height: 14),
                    ChipRow(
                      padding: 16,
                      children: [
                        for (final (i, room) in rooms.indexed)
                          CalmChip(
                            label: room.name.isEmpty ? '${i + 1}' : room.name,
                            selected: i == _at,
                            onTap: () {
                              HapticFeedback.selectionClick();
                              setState(() => _at = i);
                            },
                          ),
                      ],
                    ),
                  ],
                ],
              ),
            ),
        ],
      ),
    );
  }
}
