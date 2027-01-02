import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../../chat/data/chat_api.dart';
import '../data/hs_providers.dart';
import '../hs_paths.dart';
import '../widgets/ask_sheet.dart';
import '../widgets/hs_widgets.dart';
import 'join_screen.dart';

/// The most photos of earlier work (docs/api/openapi.yaml).
const hsWorksMost = 12;

/// 331 A professional's own page, as customers see it, changed in place:
/// their photo, what they do, a few words, their earlier work, and what
/// people said.
class HsMeScreen extends ConsumerStatefulWidget {
  const HsMeScreen({super.key});

  @override
  ConsumerState<HsMeScreen> createState() => _HsMeScreenState();
}

class _HsMeScreenState extends ConsumerState<HsMeScreen> {
  final _bio = TextEditingController();
  int? _of;
  bool _busy = false;

  @override
  void dispose() {
    _bio.dispose();
    super.dispose();
  }

  Future<void> _change(Future<Object?> Function() what) async {
    if (_busy) return;
    setState(() => _busy = true);
    try {
      await what();
      ref.invalidate(hsMeProvider);
      await ref.read(hsMeProvider.future);
    } on Object catch (e) {
      if (mounted) showMessage(context, friendlyError(e));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<String?> _photo() async {
    final file = await pickHsPhoto(context, ProviderScope.containerOf(context));
    return file == null
        ? null
        : uploadChatFile(ref.read(hsUploadsProvider), file);
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final me = ref.watch(hsMeProvider).value?.me;
    final api = ref.watch(hsApiProvider);
    if (me == null) {
      return Scaffold(
        appBar: AppBar(),
        body: const LoadingView(),
      );
    }
    if (_of != me.pro.id) {
      _of = me.pro.id;
      _bio.text = me.bio ?? '';
    }
    final services =
        ref.watch(hsFrontProvider).value?.services ?? const <HsService>[];
    final reviews =
        ref.watch(hsProProvider(me.pro.id)).value?.reviews ??
        const <HsReview>[];
    final ids = [for (final w in me.works) ?w.id];
    Widget title(String text) => Padding(
      padding: const EdgeInsets.fromLTRB(4, 28, 4, 12),
      child: Text(text, style: hsBig(context, 21)),
    );
    return Scaffold(
      body: ListView(
        padding: EdgeInsets.fromLTRB(
          16,
          MediaQuery.paddingOf(context).top + 4,
          16,
          endRoom(context, 24),
        ),
        children: [
          Row(
            children: [
              HsRound(
                icon: AppIcons.back,
                label: l10n.back,
                onTap: () => context.canPop()
                    ? context.pop()
                    : context.go(HsPaths.work),
              ),
              const Spacer(),
              if (_busy)
                const SizedBox.square(
                  dimension: 24,
                  child: CircularProgressIndicator(strokeWidth: 2.5),
                ),
            ],
          ),
          const SizedBox(height: 14),
          Center(
            child: HsPress(
              label: l10n.hsYourPhoto,
              onTap: () => _change(() async {
                final id = await _photo();
                return id == null ? null : await api.changeMe(photo: id);
              }),
              child: HsFace.of(me.pro, size: 120, radius: 42),
            ),
          ),
          const SizedBox(height: 12),
          Text(
            me.pro.name,
            textAlign: TextAlign.center,
            style: hsBig(context, 28),
          ),
          const SizedBox(height: 4),
          Center(child: HsStars(me.pro.rating, size: 17)),
          // Tabs of their own in the professionals' app.
          if (!ref.watch(hsProAppProvider)) ...[
            const SizedBox(height: 18),
            HsChoice(
              label: l10n.hsJobsTitle,
              onTap: () => context.push(HsPaths.jobs),
            ),
            HsChoice(
              label: l10n.hsEarnings,
              onTap: () => context.push(HsPaths.earnings),
            ),
          ],
          title(l10n.hsWhatYouDo),
          HsManyChips(
            choices: [for (final s in services) (s.name, s.id)],
            chosen: me.pro.services.toSet(),
            onChanged: (now) {
              if (now.isEmpty) return;
              _change(() => api.changeMe(services: now.toList()..sort()));
            },
          ),
          title(l10n.hsYourWorks),
          LayoutBuilder(
            builder: (context, box) {
              final side = (box.maxWidth - 16) / 3 - 0.01;
              return Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (final work in me.works)
                    Stack(
                      children: [
                        AppNetworkImage(
                          url: work.url,
                          width: side,
                          height: side,
                          radius: 22,
                        ),
                        if (work.id != null)
                          PositionedDirectional(
                            top: 4,
                            end: 4,
                            child: HsRound(
                              icon: HsIcons.close,
                              label: l10n.delete,
                              size: 44,
                              color: p.background,
                              onTap: () => _change(
                                () => api.changeMe(
                                  works: [
                                    for (final id in ids)
                                      if (id != work.id) id,
                                  ],
                                ),
                              ),
                            ),
                          ),
                      ],
                    ),
                  if (me.works.length < hsWorksMost)
                    HsPress(
                      label: l10n.hsAddPhoto,
                      onTap: () => _change(() async {
                        final id = await _photo();
                        return id == null
                            ? null
                            : await api.changeMe(works: [...ids, id]);
                      }),
                      child: Container(
                        width: side,
                        height: side,
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          color: context.hsGrey,
                          borderRadius: BorderRadius.circular(22),
                        ),
                        child: AppIcon(
                          HsIcons.photo,
                          size: 30,
                          filled: true,
                          color: p.primary,
                        ),
                      ),
                    ),
                ],
              );
            },
          ),
          title(l10n.hsAboutYou),
          HsField(
            controller: _bio,
            hint: l10n.hsAboutYouHint,
            lines: 3,
            maxLength: 600,
            onChanged: (_) => setState(() {}),
          ),
          if (_bio.text.trim() != (me.bio ?? '')) ...[
            const SizedBox(height: 10),
            HsButton(
              label: l10n.save,
              busy: _busy,
              onTap: () => _change(() => api.changeMe(bio: _bio.text.trim())),
            ),
          ],
          if (reviews.isNotEmpty) ...[
            title(l10n.hsSaid),
            for (final r in reviews)
              Container(
                margin: const EdgeInsets.only(bottom: 8),
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: context.hsGrey,
                  borderRadius: BorderRadius.circular(26),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (r.text case final text? when text.isNotEmpty)
                      Text(
                        text,
                        style: TextStyle(
                          fontSize: 16,
                          height: 1.5,
                          color: context.hsInk,
                        ),
                      ),
                    const SizedBox(height: 4),
                    Text(
                      '${r.name} · ${r.stars}/5',
                      style: TextStyle(fontSize: 14.5, color: p.textSecondary),
                    ),
                  ],
                ),
              ),
          ],
        ],
      ),
    );
  }
}
