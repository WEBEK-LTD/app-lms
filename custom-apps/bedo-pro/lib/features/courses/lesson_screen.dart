import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_widget_from_html_core/flutter_widget_from_html_core.dart';
import 'package:go_router/go_router.dart';
import 'package:material_symbols_icons/symbols.dart';
import 'package:video_player/video_player.dart';

import '../../core/data/models.dart';
import '../../core/l10n/strings.dart';
import '../../core/motion.dart';
import '../../core/state.dart';
import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/kit.dart';
import '../../widgets/surfaces.dart';
import '../welcome/sign_in_screen.dart';

class LessonScreen extends ConsumerStatefulWidget {
  const LessonScreen({super.key, required this.id});
  final int id;

  @override
  ConsumerState<LessonScreen> createState() => _LessonScreenState();
}

class _LessonScreenState extends ConsumerState<LessonScreen> {
  bool? _done;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final lesson = ref.watch(lessonProvider(widget.id));
    return Scaffold(
      body: lesson.when(
        loading: () => const _LessonSkeleton(),
        error: (e, _) => SafeArea(
          child: Center(
            child: StateView(
              icon: Symbols.cloud_off_rounded,
              title: problemTitle(e, s),
              line: problemLine(e, s),
              action: s.tryAgain,
              onAction: () => ref.invalidate(lessonProvider(widget.id)),
            ),
          ),
        ),
        data: (l) => _Lesson(
          lesson: l,
          done: _done ?? l.completed,
          onDone: () async {
            Haptics.success();
            setState(() => _done = true);
            showToast(context, context.s.lessonDone);
            await ref.read(repositoryProvider).completeLesson(l.id);
            ref.invalidate(curriculumProvider(l.courseId));
            ref.invalidate(myCoursesProvider);
          },
        ),
      ),
    );
  }
}

class _Lesson extends ConsumerWidget {
  const _Lesson({required this.lesson, required this.done, required this.onDone});
  final Lesson lesson;
  final bool done;
  final VoidCallback onDone;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    final course = ref.watch(courseProvider(lesson.courseId)).value;
    final topics = ref.watch(curriculumProvider(lesson.courseId)).value ?? const <Topic>[];
    final items = topics.expand((x) => x.items).where((i) => i.kind == ItemKind.lesson).toList();
    final at = items.indexWhere((i) => i.id == lesson.id);
    final top = MediaQuery.paddingOf(context).top;
    return Column(
      children: [
        Container(
          color: const Color(0xFF04121F),
          padding: EdgeInsets.only(top: top),
          child: Column(
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(Space.l, Space.s, Space.l, Space.s),
                child: Row(
                  children: [
                    RoundIcon(icon: Symbols.close_rounded, onPhoto: true, semantics: s.close, onTap: () => context.pop()),
                    const SizedBox(width: Space.m),
                    Expanded(
                      child: Text(
                        course?.title ?? '',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: t.small.copyWith(color: Brand.mist, fontWeight: FontWeight.w600),
                      ),
                    ),
                    if (items.isNotEmpty && at >= 0) Text('${at + 1}/${items.length}', style: t.numeral(14).copyWith(color: Colors.white)),
                  ],
                ),
              ),
              AspectRatio(
                aspectRatio: 16 / 9,
                child: _Player(lesson: lesson),
              ),
              if (items.isNotEmpty)
                Padding(
                  padding: const EdgeInsets.fromLTRB(Space.l, Space.m, Space.l, Space.m),
                  child: Row(
                    children: [
                      for (var i = 0; i < items.length; i++) ...[
                        if (i > 0) const SizedBox(width: 3),
                        Expanded(
                          child: AnimatedContainer(
                            duration: Motion.medium,
                            height: 3,
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(2),
                              color: i == at
                                  ? Brand.red
                                  : (items[i].completed || (i == at && done) ? Colors.white.withValues(alpha: 0.85) : Colors.white.withValues(alpha: 0.16)),
                            ),
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
            ],
          ),
        ),
        Expanded(
          child: ListView(
            padding: const EdgeInsets.fromLTRB(Space.gutter, Space.xxl, Space.gutter, Space.xxl),
            children: [
              Kicker(s.notesTitle),
              const SizedBox(height: Space.s),
              Text(lesson.title, style: t.headline.copyWith(color: p.ink, fontSize: 27)),
              const SizedBox(height: Space.xl),
              _DoneButton(done: done, onTap: done ? null : onDone),
              const SizedBox(height: Space.xxl),
              if (lesson.html != null)
                HtmlWidget(
                  lesson.html!,
                  textStyle: t.body.copyWith(color: p.ink),
                  customStylesBuilder: (e) => switch (e.localName) {
                    'h3' => {'margin': '24px 0 8px 0', 'font-size': '19px', 'font-weight': '700'},
                    'p' => {'margin': '0 0 12px 0', 'color': _css(p.muted)},
                    'li' => {'margin': '0 0 8px 0', 'color': _css(p.muted)},
                    _ => null,
                  },
                ),
            ],
          ),
        ),
        _StepBar(previous: lesson.previousId, next: lesson.nextId),
      ],
    );
  }

  static String _css(Color c) => '#${(c.toARGB32() & 0xFFFFFF).toRadixString(16).padLeft(6, '0')}';
}

/// The lesson's video: its poster with a large play button; the player once started.
class _Player extends StatefulWidget {
  const _Player({required this.lesson});
  final Lesson lesson;

  @override
  State<_Player> createState() => _PlayerState();
}

class _PlayerState extends State<_Player> {
  VideoPlayerController? _video;

  Future<void> _play() async {
    final url = widget.lesson.videoUrl;
    if (url == null) return;
    final v = VideoPlayerController.networkUrl(Uri.parse(url));
    setState(() => _video = v);
    await v.initialize();
    await v.play();
    if (mounted) setState(() {});
  }

  @override
  void dispose() {
    _video?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final v = _video;
    if (v != null && v.value.isInitialized) {
      return Center(
        child: AspectRatio(aspectRatio: v.value.aspectRatio, child: VideoPlayer(v)),
      );
    }
    return Stack(
      fit: StackFit.expand,
      children: [
        PhotoBox(widget.lesson.poster),
        const Veil(strength: 0.38),
        Center(
          child: Pressable(
            onTap: _play,
            semantics: context.s.playLesson,
            child: Container(
              width: 78,
              height: 78,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: Colors.white,
                border: Border.all(color: Colors.white.withValues(alpha: 0.3), width: 8, strokeAlign: BorderSide.strokeAlignOutside),
              ),
              child: v != null
                  ? const Padding(
                      padding: EdgeInsets.all(24),
                      child: CircularProgressIndicator(strokeWidth: 3, color: Brand.navy),
                    )
                  : const Center(child: Glyph(Symbols.play_arrow_rounded, size: 40, color: Brand.navy, fill: true)),
            ),
          ),
        ),
      ],
    );
  }
}

class _DoneButton extends StatelessWidget {
  const _DoneButton({required this.done, required this.onTap});
  final bool done;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    return Pressable(
      onTap: onTap,
      semantics: done ? s.done : s.markDone,
      child: AnimatedContainer(
        duration: Motion.medium,
        curve: Motion.enter,
        height: 52,
        padding: const EdgeInsets.symmetric(horizontal: 18),
        decoration: BoxDecoration(
          color: done ? p.skyTint : p.surface,
          borderRadius: BorderRadius.circular(Corner.button),
          border: Border.all(color: done ? Colors.transparent : p.line, width: 1.4),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            AnimatedSwitcher(
              duration: Motion.medium,
              transitionBuilder: (c, a) => ScaleTransition(scale: a, child: c),
              child: done
                  ? Glyph(Symbols.check_circle_rounded, key: const ValueKey(1), size: 22, color: p.skyText, fill: true)
                  : Glyph(Symbols.radio_button_unchecked_rounded, key: const ValueKey(0), size: 22, color: p.muted),
            ),
            const SizedBox(width: 10),
            Flexible(
              child: Text(
                done ? s.done : s.markDone,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: t.label.copyWith(color: done ? p.skyText : p.ink),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _StepBar extends StatelessWidget {
  const _StepBar({required this.previous, required this.next});
  final int? previous;
  final int? next;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final s = context.s;
    final bottom = MediaQuery.paddingOf(context).bottom;
    return Container(
      padding: EdgeInsets.fromLTRB(Space.gutter, Space.m, Space.gutter, bottom > 0 ? bottom : Space.l),
      decoration: BoxDecoration(
        color: p.surface,
        border: Border(top: BorderSide(color: p.line)),
      ),
      child: Row(
        children: [
          Expanded(
            child: LineButton(label: s.previous, onTap: previous == null ? null : () => context.pushReplacement('/lesson/$previous')),
          ),
          const SizedBox(width: Space.m),
          Expanded(
            child: RedButton(label: s.next, onTap: next == null ? null : () => context.pushReplacement('/lesson/$next')),
          ),
        ],
      ),
    );
  }
}

class _LessonSkeleton extends StatelessWidget {
  const _LessonSkeleton();

  @override
  Widget build(BuildContext context) => Column(
    children: [
      Container(height: MediaQuery.paddingOf(context).top + 280, color: const Color(0xFF04121F)),
      const Padding(
        padding: EdgeInsets.all(Space.gutter),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Skeleton(width: 110, height: 12),
            SizedBox(height: 12),
            Skeleton(width: 260, height: 28),
            SizedBox(height: 24),
            Skeleton(width: 170, height: 50, radius: 25),
          ],
        ),
      ),
    ],
  );
}
