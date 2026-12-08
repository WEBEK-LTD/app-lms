import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_symbols_icons/symbols.dart';

import '../../core/l10n/strings.dart';
import '../../core/motion.dart';
import '../../core/state.dart';
import '../../core/theme/tokens.dart';
import '../../core/theme/type.dart';
import '../../widgets/backdrop.dart';
import '../../widgets/kit.dart';
import '../../widgets/surfaces.dart';
import '../welcome/sign_in_screen.dart';

class SettingsScreen extends ConsumerWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = context.palette;
    final s = context.s;
    final t = context.type;
    final settings = ref.watch(settingsProvider);
    final ctl = ref.read(settingsProvider.notifier);
    return Scaffold(
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(Space.gutter, Space.s, Space.gutter, Space.section),
          children: [
            TitleBlock(
              title: s.settings,
              bottom: Space.xl,
              leading: Padding(
                padding: const EdgeInsets.only(bottom: Space.xxl),
                child: Align(
                  alignment: AlignmentDirectional.centerStart,
                  child: RoundIcon(icon: Symbols.arrow_back_rounded, onTap: () => context.pop()),
                ),
              ),
            ),
            _Label(s.language),
            Row(
              children: [
                Expanded(
                  child: _LangTile(sample: 'Aa', name: s.english, on: settings.locale.languageCode == 'en', onTap: () => ctl.setLocale(const Locale('en'))),
                ),
                const SizedBox(width: Space.m),
                Expanded(
                  child: _LangTile(sample: 'أب', name: s.arabic, on: settings.locale.languageCode == 'ar', onTap: () => ctl.setLocale(const Locale('ar'))),
                ),
              ],
            ),
            _Label(s.appearance),
            Row(
              children: [
                for (final (i, m) in [ThemeMode.light, ThemeMode.dark, ThemeMode.system].indexed) ...[
                  if (i > 0) const SizedBox(width: Space.m),
                  Expanded(
                    child: _ThemeTile(
                      mode: m,
                      name: switch (m) {
                        ThemeMode.light => s.light,
                        ThemeMode.dark => s.dark,
                        ThemeMode.system => s.system,
                      },
                      on: settings.themeMode == m,
                      onTap: () => ctl.setTheme(m),
                    ),
                  ),
                ],
              ],
            ),
            _Label(s.notifications),
            Container(
              decoration: cardDecoration(p, radius: Corner.panel),
              child: Column(
                children: [
                  _Toggle(title: s.remindMe, line: s.remindMeLine, value: settings.reminders, onChanged: ctl.setReminders),
                  Divider(height: 1, indent: Space.l, endIndent: Space.l, color: p.line),
                  _Toggle(
                    title: s.liveAlerts,
                    line: s.liveAlertsLine,
                    value: settings.liveAlerts,
                    onChanged: (v) {
                      ctl.setLiveAlerts(v);
                      if (v) openSheet<void>(context, (c) => NotificationsAsk(onAllow: () => Navigator.of(c).pop()));
                    },
                  ),
                ],
              ),
            ),
            const SizedBox(height: Space.xxl),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                const Crest(size: 22),
                const SizedBox(width: Space.s),
                Text('${s.appName} · ${s.version} 1.0.0', style: t.small.copyWith(color: p.faint, fontSize: 12)),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _Label extends StatelessWidget {
  const _Label(this.text);
  final String text;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(top: Space.xxl + 4, bottom: Space.m),
    child: Kicker(text, color: context.palette.muted),
  );
}

class _Choice extends StatelessWidget {
  const _Choice({required this.on, required this.onTap, required this.child, required this.semantics});
  final bool on;
  final VoidCallback onTap;
  final Widget child;
  final String semantics;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    return Semantics(
      selected: on,
      child: Pressable(
        onTap: onTap,
        semantics: semantics,
        child: AnimatedContainer(
          duration: Motion.medium,
          curve: Motion.enter,
          padding: const EdgeInsets.all(Space.m),
          decoration: BoxDecoration(
            color: p.surface,
            borderRadius: BorderRadius.circular(Corner.card),
            border: Border.all(color: on ? (p.isDark ? Brand.skyOnNavy : Brand.navy) : p.line, width: on ? 2 : 1),
          ),
          child: child,
        ),
      ),
    );
  }
}

class _LangTile extends StatelessWidget {
  const _LangTile({required this.sample, required this.name, required this.on, required this.onTap});
  final String sample;
  final String name;
  final bool on;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    final arabic = sample == 'أب';
    return _Choice(
      on: on,
      onTap: onTap,
      semantics: name,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Flexible(
                child: FittedBox(
                  fit: BoxFit.scaleDown,
                  alignment: AlignmentDirectional.centerStart,
                  child: Text(
                    sample,
                    style: TextStyle(
                      fontFamily: arabic ? BedoType.arabicFamily : BedoType.latinFamily,
                      fontSize: 34,
                      fontWeight: FontWeight.w700,
                      fontVariations: arabic ? null : const [FontVariation('wght', 700)],
                      color: on ? p.ink : p.muted,
                      height: 1.2,
                    ),
                  ),
                ),
              ),
              const SizedBox(width: Space.s),
              _Dot(on: on),
            ],
          ),
          const SizedBox(height: Space.s),
          Text(
            name,
            style: t.label.copyWith(color: p.ink, fontFamily: arabic ? BedoType.arabicFamily : BedoType.latinFamily),
          ),
        ],
      ),
    );
  }
}

class _ThemeTile extends StatelessWidget {
  const _ThemeTile({required this.mode, required this.name, required this.on, required this.onTap});
  final ThemeMode mode;
  final String name;
  final bool on;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    Widget mini(Palette x) => Container(
      decoration: BoxDecoration(
        color: x.ground,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: x.line),
      ),
      padding: const EdgeInsets.all(6),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            height: 22,
            decoration: BoxDecoration(color: x.navyBlock, borderRadius: BorderRadius.circular(5)),
          ),
          const SizedBox(height: 5),
          Container(
            height: 5,
            width: 34,
            decoration: BoxDecoration(color: x.ink, borderRadius: BorderRadius.circular(3)),
          ),
          const SizedBox(height: 4),
          Container(
            height: 5,
            width: 22,
            decoration: BoxDecoration(color: x.line, borderRadius: BorderRadius.circular(3)),
          ),
          const SizedBox(height: 6),
          Container(
            height: 8,
            width: 26,
            decoration: BoxDecoration(color: Brand.red, borderRadius: BorderRadius.circular(4)),
          ),
        ],
      ),
    );
    final preview = switch (mode) {
      ThemeMode.light => mini(Palette.light),
      ThemeMode.dark => mini(Palette.dark),
      ThemeMode.system => ClipRRect(
        borderRadius: BorderRadius.circular(10),
        child: Stack(
          children: [
            mini(Palette.light),
            ClipRect(clipper: _Half(), child: mini(Palette.dark)),
          ],
        ),
      ),
    };
    return _Choice(
      on: on,
      onTap: onTap,
      semantics: name,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(height: 74, width: double.infinity, child: preview),
          const SizedBox(height: Space.m),
          Row(
            children: [
              Expanded(
                child: Text(
                  name,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: t.label.copyWith(color: p.ink, fontSize: 13),
                ),
              ),
              _Dot(on: on),
            ],
          ),
        ],
      ),
    );
  }
}

class _Half extends CustomClipper<Rect> {
  @override
  Rect getClip(Size size) => Rect.fromLTWH(size.width / 2, 0, size.width / 2, size.height);
  @override
  bool shouldReclip(_Half old) => false;
}

class _Dot extends StatelessWidget {
  const _Dot({required this.on});
  final bool on;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final c = p.isDark ? Brand.skyOnNavy : Brand.navy;
    return AnimatedContainer(
      duration: Motion.medium,
      width: 20,
      height: 20,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        color: on ? c : Colors.transparent,
        border: Border.all(color: on ? c : p.line, width: 1.6),
      ),
      child: on ? Center(child: Glyph(Symbols.check_rounded, size: 13, color: p.isDark ? Brand.navy : Colors.white, weight: 700)) : null,
    );
  }
}

/// A switch drawn for the app: a track and a round knob; red when on.
class _Toggle extends StatelessWidget {
  const _Toggle({required this.title, required this.line, required this.value, required this.onChanged});
  final String title;
  final String line;
  final bool value;
  final ValueChanged<bool> onChanged;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final t = context.type;
    return Semantics(
      toggled: value,
      label: title,
      child: Pressable(
        onTap: () => onChanged(!value),
        scale: 0.99,
        child: Padding(
          padding: const EdgeInsets.all(Space.l),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: t.body.copyWith(color: p.ink, fontWeight: FontWeight.w600),
                    ),
                    const SizedBox(height: 2),
                    Text(line, style: t.small.copyWith(color: p.muted, fontSize: 12.5)),
                  ],
                ),
              ),
              const SizedBox(width: Space.m),
              AnimatedContainer(
                duration: Motion.medium,
                curve: Motion.enter,
                width: 50,
                height: 30,
                padding: const EdgeInsets.all(3),
                decoration: BoxDecoration(
                  color: value ? Brand.red : p.raised,
                  borderRadius: BorderRadius.circular(15),
                  border: Border.all(color: value ? Brand.red : p.line),
                ),
                child: AnimatedAlign(
                  duration: Motion.medium,
                  curve: Motion.enter,
                  alignment: value ? AlignmentDirectional.centerEnd : AlignmentDirectional.centerStart,
                  child: Container(
                    width: 22,
                    height: 22,
                    decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
