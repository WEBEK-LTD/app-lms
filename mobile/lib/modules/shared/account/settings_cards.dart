import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../../../core/api/models/models.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/l10n/language.dart';
import '../../../core/storage/local_settings.dart';
import '../../../core/theme/app_look.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../../lms/courses/sheet_catalog.dart' show sheetCaps, sheetKicker;

/// 258 C Settings as picture cards (`Config.screens.settings` `cards`,
/// Bedo Pro's): the app's languages as cards with a sample of their
/// letters, light, dark and auto as cards with a small picture of each, and
/// the alerts each with its name and a line, in the owner's order.

/// A section's heading in small spaced capitals.
class SettingsCardsHeading extends StatelessWidget {
  const SettingsCardsHeading(this.text, {super.key});

  final String text;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsetsDirectional.only(start: 2, bottom: 12),
    child: Semantics(
      header: true,
      child: Text(
        sheetCaps(context, text),
        style: sheetKicker(context, context.palette.textSecondary),
      ),
    ),
  );
}

/// A card to pick: a hairline, or the main colour's border when picked, and
/// a round tick.
class _PickCard extends StatelessWidget {
  const _PickCard({
    required this.picked,
    required this.label,
    required this.onTap,
    required this.child,
    this.tickBeside = false,
    super.key,
  });

  final bool picked;
  final String label;
  final VoidCallback onTap;
  final Widget child;

  /// The tick beside [child] (the language's letters) rather than [label].
  final bool tickBeside;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final tick = _Tick(picked: picked);
    return Semantics(
      inMutuallyExclusiveGroup: true,
      checked: picked,
      button: true,
      label: label,
      excludeSemantics: true,
      child: Material(
        color: p.surface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: BorderSide(
            color: picked ? p.primary : p.border,
            width: picked ? 2 : 1,
          ),
        ),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(13),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              mainAxisSize: MainAxisSize.min,
              children: [
                if (tickBeside)
                  Row(children: [child, const SizedBox(width: 8), tick])
                else
                  child,
                const SizedBox(height: 8),
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        label,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w600,
                          color: p.text,
                        ),
                      ),
                    ),
                    if (!tickBeside) tick,
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _Tick extends StatelessWidget {
  const _Tick({required this.picked});

  final bool picked;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Container(
      width: 22,
      height: 22,
      decoration: BoxDecoration(
        color: picked ? p.primary : null,
        shape: BoxShape.circle,
        border: picked ? null : Border.all(color: p.border, width: 1.5),
      ),
      alignment: Alignment.center,
      child: picked
          ? Icon(Symbols.check_rounded, size: 15, color: p.onPrimary)
          : null,
    );
  }
}

/// A sample of a language's letters (its first letters, as written).
String languageSample(String code) => switch (code.split('-').first) {
  'ar' || 'fa' || 'ur' => 'أب',
  'he' => 'אב',
  'ru' || 'uk' || 'bg' => 'Аа',
  'el' => 'Αα',
  'zh' || 'ja' => '文',
  'ko' => '가',
  'hi' => 'अ',
  _ => 'Aa',
};

/// The languages as cards, two to a row.
class LanguageCards extends ConsumerWidget {
  const LanguageCards({super.key, required this.onPick});

  final ValueChanged<String> onPick;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final languages = ref.watch(availableLanguagesProvider);
    final current = ref.watch(appLanguageProvider);
    return LayoutBuilder(
      builder: (context, box) {
        final width = (box.maxWidth - 12) / 2;
        return Wrap(
          spacing: 12,
          runSpacing: 12,
          children: [
            for (final code in languages)
              SizedBox(
                width: width,
                child: _PickCard(
                  key: ValueKey('settings-language-$code'),
                  picked: code == current,
                  label: languageName(code),
                  tickBeside: true,
                  onTap: () => onPick(code),
                  child: Text(
                    languageSample(code),
                    style: TextStyle(
                      fontSize: 34,
                      height: 1.1,
                      fontWeight: FontWeight.w700,
                      color: code == current ? p.text : p.textSecondary,
                    ),
                  ),
                ),
              ),
          ],
        );
      },
    );
  }
}

/// Light, dark and auto as cards with a small picture of each.
class AppearanceCards extends ConsumerWidget {
  const AppearanceCards({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final look = ref.watch(appLookProvider);
    final settings = ref.watch(localSettingsProvider);
    final controller = ref.read(localSettingsProvider.notifier);
    final mode = look.themeModeFor(settings);
    final l10n = context.l10n;
    Widget card(ThemeMode m, String label) => Expanded(
      child: _PickCard(
        key: ValueKey('settings-appearance-${m.name}'),
        picked: mode == m,
        label: label,
        onTap: () => controller.setThemeMode(m),
        child: _ModePicture(mode: m),
      ),
    );
    return Row(
      children: [
        card(ThemeMode.light, l10n.themeLight),
        const SizedBox(width: 10),
        card(ThemeMode.dark, l10n.themeDark),
        const SizedBox(width: 10),
        card(ThemeMode.system, l10n.settingsAuto),
      ],
    );
  }
}

/// A screen in miniature: a bar, two lines, a button in the accent.
class _ModePicture extends StatelessWidget {
  const _ModePicture({required this.mode});

  final ThemeMode mode;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final night = p.isDark ? p.background : p.primary;
    Widget face(bool dark) => Expanded(
      child: Container(
        color: dark ? night : const Color(0xFFF2F5F8),
        padding: const EdgeInsets.all(7),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              height: 16,
              decoration: BoxDecoration(
                color: dark ? Colors.white.withValues(alpha: 0.16) : night,
                borderRadius: BorderRadius.circular(4),
              ),
            ),
            const SizedBox(height: 6),
            FractionallySizedBox(
              widthFactor: 0.6,
              child: Container(height: 3, color: dark ? Colors.white : night),
            ),
            const SizedBox(height: 4),
            FractionallySizedBox(
              widthFactor: 0.4,
              child: Container(height: 3, color: const Color(0xFFC7D0DA)),
            ),
            const SizedBox(height: 6),
            FractionallySizedBox(
              widthFactor: 0.5,
              child: Container(
                height: 6,
                decoration: BoxDecoration(
                  color: p.accent,
                  borderRadius: BorderRadius.circular(3),
                ),
              ),
            ),
          ],
        ),
      ),
    );
    return ExcludeSemantics(
      child: ClipRRect(
        borderRadius: BorderRadius.circular(10),
        child: SizedBox(
          height: 62,
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: switch (mode) {
              ThemeMode.light => [face(false)],
              ThemeMode.dark => [face(true)],
              ThemeMode.system => [face(false), face(true)],
            },
          ),
        ),
      ),
    );
  }
}

/// The alerts on one card, each with its name, its line and a switch.
class AlertCards extends StatelessWidget {
  const AlertCards({super.key, required this.alerts});

  final List<
    ({
      String key,
      String title,
      String? line,
      bool on,
      ValueChanged<bool> onChanged,
    })
  >
  alerts;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return DecoratedBox(
      decoration: BoxDecoration(
        color: p.surface,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: p.border),
      ),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16),
        child: Column(
          children: [
            for (final (i, a) in alerts.indexed) ...[
              if (i > 0) Divider(height: 1, thickness: 1, color: p.divider),
              MergeSemantics(
                child: InkWell(
                  key: ValueKey('settings-alert-${a.key}'),
                  onTap: () => a.onChanged(!a.on),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    child: Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                a.title,
                                style: TextStyle(
                                  fontSize: 15.5,
                                  fontWeight: FontWeight.w600,
                                  color: p.text,
                                ),
                              ),
                              if (a.line != null) ...[
                                const SizedBox(height: 3),
                                Text(
                                  a.line!,
                                  style: TextStyle(
                                    fontSize: 13,
                                    height: 1.35,
                                    color: p.textSecondary,
                                  ),
                                ),
                              ],
                            ],
                          ),
                        ),
                        const SizedBox(width: 12),
                        Switch(
                          value: a.on,
                          onChanged: a.onChanged,
                          activeTrackColor: p.accent,
                          activeThumbColor: Colors.white,
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

/// The app's logo small beside its name and version, at the foot.
class SettingsFoot extends StatelessWidget {
  const SettingsFoot({super.key, required this.logoUrl, required this.line});

  final String? logoUrl;
  final String line;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        if (logoUrl != null && logoUrl!.isNotEmpty) ...[
          AppNetworkImage(
            url: logoUrl,
            width: 20,
            height: 20,
            fit: BoxFit.contain,
          ),
          const SizedBox(width: 8),
        ],
        Flexible(
          child: Text(
            line,
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 12.5, color: p.textTertiary),
          ),
        ),
      ],
    );
  }
}

/// The alert's owner's words, or the app's.
({String title, String? line}) alertWords(
  SettingsAlert? alert,
  String language,
  String fallback,
) => (
  title: textFor(alert?.title ?? const {}, language) ?? fallback,
  line: textFor(alert?.line ?? const {}, language),
);
