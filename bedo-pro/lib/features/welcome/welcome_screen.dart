import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/data/models.dart';
import '../../core/l10n/strings.dart';
import '../../core/motion.dart';
import '../../core/state.dart';
import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/kit.dart';

/// The first screen: one photograph of a candidate at the manikin, framed
/// like a plate with a navy label hanging off its foot, then the academy's
/// own line set large, "confidence." in sky.
class WelcomeScreen extends ConsumerWidget {
  const WelcomeScreen({super.key});

  void _welcomed(WidgetRef ref) => ref.read(prefsProvider)?.setBool('bedo.welcomed', true);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    final top = MediaQuery.paddingOf(context).top;
    return Scaffold(
      body: LayoutBuilder(
        builder: (context, box) {
          final plate = (box.maxHeight * 0.5).clamp(300.0, 480.0);
          return SingleChildScrollView(
            child: ConstrainedBox(
              constraints: BoxConstraints(minHeight: box.maxHeight),
              child: Padding(
                padding: EdgeInsets.fromLTRB(Space.gutter, top + Space.m, Space.gutter, MediaQuery.paddingOf(context).bottom + Space.xl),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const Hero(tag: 'crest', child: Crest(size: 38)),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Text(
                            s.academy,
                            maxLines: 2,
                            style: t.small.copyWith(color: p.ink, fontWeight: FontWeight.w700, height: 1.2),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: Space.l),
                    Stagger(
                      index: 0,
                      child: SizedBox(
                        height: plate + 22,
                        child: Stack(
                          clipBehavior: Clip.none,
                          children: [
                            Positioned.fill(
                              bottom: 22,
                              child: ClipRRect(
                                borderRadius: BorderRadius.circular(Corner.sheet),
                                child: const _SlowPhoto(photo: Photo('asset:assets/photos/candidate.jpg')),
                              ),
                            ),
                            PositionedDirectional(
                              start: Space.l,
                              bottom: 0,
                              child: Container(
                                padding: const EdgeInsets.fromLTRB(10, 10, 16, 10),
                                decoration: BoxDecoration(color: p.navyBlock, borderRadius: BorderRadius.circular(18)),
                                child: Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
                                      decoration: BoxDecoration(color: Brand.red, borderRadius: BorderRadius.circular(10)),
                                      child: Text('2027', style: t.numeral(12.5).copyWith(color: Colors.white)),
                                    ),
                                    const SizedBox(width: 10),
                                    ConstrainedBox(
                                      constraints: BoxConstraints(maxWidth: box.maxWidth - 150),
                                      child: Text(
                                        s.enrolling,
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: t.small.copyWith(color: Colors.white, fontWeight: FontWeight.w600),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: Space.xxl),
                    Stagger(
                      index: 1,
                      child: Text.rich(
                        TextSpan(
                          children: [
                            TextSpan(text: '${s.heroA} '),
                            TextSpan(
                              text: s.heroB,
                              style: TextStyle(color: p.skyText),
                            ),
                          ],
                        ),
                        style: t.display.copyWith(color: p.ink, fontSize: box.maxWidth < 360 ? 34 : 40),
                      ),
                    ),
                    const SizedBox(height: Space.l),
                    Stagger(
                      index: 2,
                      child: Text(s.heroLine, style: t.body.copyWith(color: p.muted)),
                    ),
                    const SizedBox(height: Space.xxl),
                    Stagger(
                      index: 3,
                      child: Column(
                        children: [
                          RedButton(
                            label: s.signIn,
                            onTap: () {
                              _welcomed(ref);
                              context.push('/sign-in');
                            },
                          ),
                          const SizedBox(height: Space.m),
                          LineButton(
                            label: s.browseFirst,
                            onTap: () {
                              _welcomed(ref);
                              context.go('/home');
                            },
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}

/// A photo that drifts in very slowly while it's on screen (still when motion is off).
class _SlowPhoto extends StatefulWidget {
  const _SlowPhoto({required this.photo});
  final Photo photo;

  @override
  State<_SlowPhoto> createState() => _SlowPhotoState();
}

class _SlowPhotoState extends State<_SlowPhoto> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: const Duration(seconds: 14))..forward();

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (Motion.reduced(context)) return PhotoBox(widget.photo, alignment: const Alignment(0, -0.3));
    return AnimatedBuilder(
      animation: _c,
      builder: (context, child) => Transform.scale(scale: 1.0 + 0.07 * Curves.easeOut.transform(_c.value), child: child),
      child: PhotoBox(widget.photo, alignment: const Alignment(0, -0.3)),
    );
  }
}
