import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/api/api_exception.dart';
import '../../../core/api/models/models.dart';
import '../../../core/auth/auth_controller.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../../chat/data/chat_api.dart';
import '../data/hs_providers.dart';
import '../hs_paths.dart';
import '../widgets/ask_sheet.dart';
import '../widgets/hs_widgets.dart';
import '../widgets/offer_sheet.dart';
import 'area_screen.dart';

/// Several answers as round chips.
class HsManyChips extends StatelessWidget {
  const HsManyChips({
    super.key,
    required this.choices,
    required this.chosen,
    required this.onChanged,
  });

  final List<(String, int)> choices;
  final Set<int> chosen;
  final ValueChanged<Set<int>> onChanged;

  @override
  Widget build(BuildContext context) => Wrap(
    spacing: 8,
    runSpacing: 8,
    children: [
      for (final (label, id) in choices)
        HsChips<bool>(
          value: chosen.contains(id),
          choices: [(label, true)],
          onChanged: (_) => onChanged(
            chosen.contains(id)
                ? chosen.difference({id})
                : {...chosen, id},
          ),
        ),
    ],
  );
}

/// 331 Applying to work with the company: who they are, what they do, where
/// they work from, and their papers, which only the company sees.
class HsJoinScreen extends ConsumerStatefulWidget {
  const HsJoinScreen({super.key});

  @override
  ConsumerState<HsJoinScreen> createState() => _HsJoinScreenState();
}

class _HsJoinScreenState extends ConsumerState<HsJoinScreen> {
  late final _before = ref.read(hsMeProvider).value?.me;
  late final _name = TextEditingController(
    text: _before?.pro.name ?? ref.read(authControllerProvider).user?.name ?? '',
  );
  late final _bio = TextEditingController(text: _before?.bio ?? '');
  late Set<int> _services = {...?_before?.pro.services};
  late HsWorkArea? _area = _before == null
      ? null
      : (
          base: _before.base,
          address: _before.address,
          radiusKm: _before.radiusKm,
        );
  ChatFile? _photo;
  final _papers = <String, ChatFile>{};
  bool _busy = false;
  String? _problem;

  @override
  void dispose() {
    _name.dispose();
    _bio.dispose();
    super.dispose();
  }

  Future<ChatFile?> _pick() =>
      pickHsPhoto(context, ProviderScope.containerOf(context));

  Future<void> _send(HsConfig config) async {
    setState(() {
      _busy = true;
      _problem = null;
    });
    try {
      final photo = _photo == null
          ? null
          : await uploadChatFile(ref.read(hsUploadsProvider), _photo!);
      final papers = ref.read(hsPapersProvider);
      final documents = [
        for (final e in _papers.entries)
          (name: e.key, id: await uploadChatFile(papers, e.value)),
      ];
      final bio = _bio.text.trim();
      await ref
          .read(hsApiProvider)
          .join(
            name: _name.text.trim(),
            services: _services.toList()..sort(),
            base: _area!.base,
            address: _area!.address,
            radiusKm: _area!.radiusKm,
            bio: bio.isEmpty ? null : bio,
            photo: photo,
            documents: documents,
          );
      ref.invalidate(hsMeProvider);
      await ref.read(hsMeProvider.future);
      if (!mounted) return;
      context.canPop() ? context.pop() : context.go(HsPaths.work);
    } on Object catch (e) {
      if (mounted) {
        setState(() {
          _busy = false;
          _problem = friendlyError(e);
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final l10n = context.l10n;
    final config = ref.watch(hsConfigProvider);
    final front = ref.watch(hsFrontProvider);
    final services = front.value?.services ?? const <HsService>[];
    final area = _area;
    final ready =
        _name.text.trim().length > 1 &&
        _services.isNotEmpty &&
        area != null &&
        config.documents.every(_papers.containsKey);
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
          Align(
            alignment: AlignmentDirectional.centerStart,
            child: HsRound(
              icon: AppIcons.back,
              label: l10n.back,
              onTap: () => context.canPop()
                  ? context.pop()
                  : context.go(HsPaths.work),
            ),
          ),
          const SizedBox(height: 14),
          Text(l10n.hsJoin, style: hsBig(context, 32)),
          const SizedBox(height: 20),
          Row(
            children: [
              HsPress(
                label: l10n.hsYourPhoto,
                onTap: _busy
                    ? null
                    : () async {
                        final file = await _pick();
                        if (mounted && file != null) {
                          setState(() => _photo = file);
                        }
                      },
                child: HsPickedPhoto(
                  file: _photo,
                  url: _before?.pro.photo,
                  size: 88,
                  radius: 30,
                ),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: HsField(
                  controller: _name,
                  hint: l10n.hsYourName,
                  maxLength: 120,
                  onChanged: (_) => setState(() {}),
                ),
              ),
            ],
          ),
          title(l10n.hsWhatYouDo),
          if (services.isEmpty && front.hasError)
            Text(
              friendlyError(front.error!),
              style: TextStyle(fontSize: 16, color: p.textSecondary),
            ),
          HsManyChips(
            choices: [for (final s in services) (s.name, s.id)],
            chosen: _services,
            onChanged: (now) => setState(() => _services = now),
          ),
          title(l10n.hsWorkArea),
          HsChoice(
            label: area == null
                ? l10n.hsChooseOnMap
                : [
                    area.address ?? l10n.hsOnMap,
                    l10n.distanceKm('${area.radiusKm.round()}'),
                  ].join(' · '),
            onTap: () async {
              final chosen = await context.push<HsWorkArea>(
                HsPaths.area,
                extra: (area: _area),
              );
              if (mounted && chosen != null) setState(() => _area = chosen);
            },
          ),
          if (config.documents.isNotEmpty) ...[
            title(l10n.hsPapers),
            Text(
              l10n.hsPapersText,
              style: TextStyle(
                fontSize: 16,
                height: 1.45,
                color: p.textSecondary,
              ),
            ),
            const SizedBox(height: 4),
            for (final paper in config.documents)
              Padding(
                padding: const EdgeInsets.only(top: 8),
                child: HsPress(
                  onTap: _busy
                      ? null
                      : () async {
                          final file = await _pick();
                          if (mounted && file != null) {
                            setState(() => _papers[paper] = file);
                          }
                        },
                  child: Container(
                    constraints: const BoxConstraints(minHeight: 64),
                    padding: const EdgeInsetsDirectional.fromSTEB(20, 8, 8, 8),
                    decoration: BoxDecoration(
                      color: context.hsGrey,
                      borderRadius: BorderRadius.circular(32),
                    ),
                    child: Row(
                      children: [
                        Expanded(
                          child: Text(
                            paper,
                            style: TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w600,
                              color: context.hsInk,
                            ),
                          ),
                        ),
                        if (_papers[paper] case final file?)
                          HsPickedPhoto(file: file, size: 48, radius: 24)
                        else
                          Padding(
                            padding: const EdgeInsets.all(12),
                            child: AppIcon(
                              HsIcons.photo,
                              size: 24,
                              filled: true,
                              color: p.primary,
                            ),
                          ),
                      ],
                    ),
                  ),
                ),
              ),
          ],
          title(l10n.hsAboutYou),
          HsField(
            controller: _bio,
            hint: l10n.hsAboutYouHint,
            lines: 3,
            maxLength: 600,
          ),
          if (_problem != null)
            Padding(
              padding: const EdgeInsets.fromLTRB(4, 14, 4, 0),
              child: Text(
                _problem!,
                style: TextStyle(fontSize: 15.5, color: p.danger),
              ),
            ),
          const SizedBox(height: 20),
          HsButton(
            label: l10n.hsSendApplication,
            busy: _busy,
            onTap: ready ? () => _send(config) : null,
          ),
        ],
      ),
    );
  }
}

/// A photo just chosen on the phone, else the one there is.
class HsPickedPhoto extends StatefulWidget {
  const HsPickedPhoto({
    super.key,
    required this.file,
    this.url,
    required this.size,
    required this.radius,
  });

  final ChatFile? file;
  final String? url;
  final double size;
  final double radius;

  @override
  State<HsPickedPhoto> createState() => _HsPickedPhotoState();
}

class _HsPickedPhotoState extends State<HsPickedPhoto> {
  late Future<List<int>>? _bytes = _read();

  Future<List<int>>? _read() => widget.file?.read(0, widget.file!.size);

  @override
  void didUpdateWidget(HsPickedPhoto old) {
    super.didUpdateWidget(old);
    if (old.file != widget.file) _bytes = _read();
  }

  @override
  Widget build(BuildContext context) {
    final empty = ColoredBox(
      color: context.hsGrey,
      child: Center(
        child: AppIcon(
          HsIcons.photo,
          size: widget.size * 0.36,
          filled: true,
          color: context.palette.primary,
        ),
      ),
    );
    return SizedBox.square(
      dimension: widget.size,
      child: ClipRRect(
        borderRadius: BorderRadius.circular(widget.radius),
        child: _bytes != null
            ? FutureBuilder(
                future: _bytes,
                builder: (context, read) => read.data == null
                    ? empty
                    : Image.memory(
                        Uint8List.fromList(read.data!),
                        fit: BoxFit.cover,
                        cacheWidth: (widget.size * 3).round(),
                        errorBuilder: (_, _, _) => empty,
                      ),
              )
            : widget.url == null
            ? empty
            : AppNetworkImage(url: widget.url, placeholder: empty),
      ),
    );
  }
}
