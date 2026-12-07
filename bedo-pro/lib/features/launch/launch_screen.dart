import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/l10n/strings.dart';
import '../../core/motion.dart';
import '../../core/state.dart';
import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/kit.dart';

/// The crest settles on navy, the name spaces out under it, and a red line
/// draws itself across while the kept session is read.
class LaunchScreen extends ConsumerStatefulWidget {
  const LaunchScreen({super.key, this.hold = false});

  /// Stay here (the screenshot of the launch screen).
  final bool hold;

  @override
  ConsumerState<LaunchScreen> createState() => _LaunchScreenState();
}

class _LaunchScreenState extends ConsumerState<LaunchScreen> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 1500))..forward();
  bool _left = false;

  @override
  void initState() {
    super.initState();
    _c.addStatusListener((s) {
      if (s == AnimationStatus.completed) _leave();
    });
  }

  void _leave() {
    if (_left || widget.hold || !mounted) return;
    final session = ref.read(sessionProvider);
    if (!session.ready) return;
    _left = true;
    final welcomed = ref.read(prefsProvider)?.getBool('bedo.welcomed') ?? false;
    context.go(session.signedIn || welcomed ? '/home' : '/welcome');
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    ref.listen(sessionProvider, (_, s) {
      if (s.ready && _c.isCompleted) _leave();
    });
    final reduced = Motion.reduced(context);
    final crest = CurvedAnimation(
      parent: _c,
      curve: const Interval(0, 0.55, curve: Motion.enter),
    );
    final name = CurvedAnimation(
      parent: _c,
      curve: const Interval(0.25, 0.8, curve: Motion.enter),
    );
    final line = CurvedAnimation(
      parent: _c,
      curve: const Interval(0.35, 1, curve: Motion.move),
    );
    final t = context.type;
    return Scaffold(
      backgroundColor: context.palette.isDark ? const Color(0xFF061B30) : Brand.navy,
      body: AnimatedBuilder(
        animation: _c,
        builder: (context, _) {
          final cv = reduced ? 1.0 : crest.value;
          final nv = reduced ? 1.0 : name.value;
          final lv = reduced ? 1.0 : line.value;
          return Stack(
            children: [
              Center(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Opacity(
                      opacity: cv,
                      child: Transform.scale(
                        scale: 0.86 + 0.14 * cv,
                        child: const Hero(tag: 'crest', child: Crest(size: 112)),
                      ),
                    ),
                    const SizedBox(height: 28),
                    Opacity(
                      opacity: nv,
                      child: Text(
                        'BEDO PRO',
                        style: t.numeral(22).copyWith(color: Colors.white, letterSpacing: 4 + 6 * nv, fontVariations: const [FontVariation('wght', 800)]),
                      ),
                    ),
                    const SizedBox(height: 10),
                    Opacity(
                      opacity: nv,
                      child: Text(
                        context.s.academy,
                        style: t.small.copyWith(color: Brand.mist, letterSpacing: t.arabic ? 0 : 0.4),
                      ),
                    ),
                    const SizedBox(height: 36),
                    SizedBox(
                      width: 120,
                      child: Stack(
                        children: [
                          Container(height: 2, color: Colors.white.withValues(alpha: 0.12)),
                          FractionallySizedBox(
                            widthFactor: lv,
                            child: Container(height: 2, color: Brand.red),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              Positioned(
                left: 0,
                right: 0,
                bottom: MediaQuery.paddingOf(context).bottom + 28,
                child: Opacity(
                  opacity: nv,
                  child: Text(
                    '${context.s.visionA} ${context.s.visionB}',
                    textAlign: TextAlign.center,
                    style: t.small.copyWith(color: Brand.mist.withValues(alpha: 0.8)),
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}
