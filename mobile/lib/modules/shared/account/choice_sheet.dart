import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/api/models/models.dart';
import '../../../core/gate/app_gate.dart';
import '../../../core/l10n/l10n.dart';
import '../../../core/l10n/language.dart';
import '../../../core/theme/app_icons.dart';
import '../../../core/theme/palette.dart';
import '../../../core/widgets/common.dart';
import '../../../core/widgets/premium_chrome.dart';
import 'premium/premium_choice_sheet.dart';

/// A setting's choices in a sheet from the foot of the screen ([values], the
/// [current] one ticked); [screen]: in the look it has in this project;
/// [overBar]: over the app's bottom bar too.
Future<void> pickChoice<T>(
  BuildContext context, {
  required String title,
  required List<T> values,
  required T current,
  required String Function(T) label,
  required ValueChanged<T> onPicked,
  SystemScreen? screen,
  bool overBar = false,
}) async {
  // 130.21 The language in the project's premium look.
  final chrome = screen == null
      ? null
      : SystemLookScope.lookOf(context, screen);
  final picked = await showModalBottomSheet<T>(
    context: context,
    useRootNavigator: overBar,
    backgroundColor: chrome == null ? null : Colors.transparent,
    elevation: chrome == null ? null : 0,
    builder: (context) => chrome != null
        ? PremiumChoiceSheet<T>(
            look: chrome,
            title: title,
            values: values,
            current: current,
            label: label,
          )
        // 181 (158.8) Its last choices scroll into reach on a short phone
        // or with a large font (the sheet is at most 9/16 of the screen),
        // its end above the phone's bar (158's end room).
        : SafeArea(
            bottom: false,
            child: SingleChildScrollView(
              key: const ValueKey('settings-choice-sheet'),
              padding: EdgeInsets.only(bottom: endRoom(context)),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Padding(
                    padding: const EdgeInsets.fromLTRB(20, 0, 20, 8),
                    child: Text(
                      title,
                      style: Theme.of(context).textTheme.titleMedium,
                    ),
                  ),
                  for (final v in values)
                    ListTile(
                      minTileHeight: 52,
                      title: Text(label(v)),
                      trailing: v == current
                          ? AppIcon(AppIcons.check, color: context.palette.text)
                          : null,
                      selected: v == current,
                      onTap: () => Navigator.of(context).pop(v),
                    ),
                ],
              ),
            ),
          ),
  );
  if (picked != null) onPicked(picked);
}

/// 304 The app's languages in a sheet, each in its own name, the one in use
/// ticked: what the flower shop's language button opens (on the sign-in
/// screen and in the home's header). Nothing in an app with one language.
Future<void> pickLanguage(BuildContext context, WidgetRef ref) async {
  final languages = ref.read(availableLanguagesProvider);
  if (languages.length < 2) return;
  await pickChoice<String>(
    context,
    title: context.l10n.language,
    values: languages,
    current: ref.read(appLanguageProvider),
    label: languageName,
    onPicked: (code) => changeLanguage(ref, code),
    screen: SystemScreen.language,
    overBar: true,
  );
}

/// 304 Whether this app shows a language button (`Config.screens.
/// language_switch`) and has more than one language to choose from.
bool showsLanguageSwitch(WidgetRef ref) =>
    (ref.watch(appConfigProvider).screens?.languageSwitch ?? false) &&
    ref.watch(availableLanguagesProvider).length > 1;
