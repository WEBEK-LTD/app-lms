import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/content_models.dart';
import '../../core/api/content_source.dart';
import '../../core/providers.dart';
import '../../core/routing/paths.dart';
import '../../core/services/site_pages.dart';
import '../../core/session.dart';
import '../../core/theme/theme.dart';
import '../../core/widgets/states.dart';
import 'content_icons.dart';

/// 326 The screens under it work on a client's app, opened by Yallapp's
/// team, and not on the admin.
class ContentScope extends InheritedWidget {
  const ContentScope({super.key, required this.app, required super.child});

  /// The client's app; null: the person's own side.
  final String? app;

  static String? of(BuildContext context) =>
      context.getInheritedWidgetOfExactType<ContentScope>()?.app;

  @override
  bool updateShouldNotify(ContentScope old) => old.app != app;
}

/// 326 Where the content is, by [ContentScope.app]: a client's app, the whole
/// admin on the team's side, or an owner's chosen app.
final contentSources = Provider.autoDispose.family<ContentSource, String?>(
  (ref, app) => app != null
      ? ref.watch(staffApiProvider).clientContent(app)
      : ref.watch(staffMeProvider.select((me) => me != null))
      ? ref.watch(staffApiProvider).content
      : ref.watch(apiProvider).content(ref.watch(appIdProvider)),
);

ContentSource contentSource(BuildContext context, WidgetRef ref) =>
    ref.read(contentSources(ContentScope.of(context)));

final contentMenus = FutureProvider.autoDispose.family<ContentMenu, String?>(
  (ref, app) => ref.watch(contentSources(app)).menu(),
);

/// 315 What the app holds, by kind (cars, hotels, courses, dishes…): the
/// screens here draw whatever the server describes.
final contentKindsOf = FutureProvider.autoDispose
    .family<List<ContentKind>, String?>(
      (ref, app) async => (await ref.watch(contentMenus(app).future)).kinds,
    );

/// Of the person's own side.
final contentKindsProvider = contentKindsOf(null);

/// Counts the changes made here, so the lists and pages open under a form
/// read again.
class ContentChanges extends Notifier<int> {
  @override
  int build() => 0;

  void add() => state++;
}

final contentChangesProvider = NotifierProvider<ContentChanges, int>(
  ContentChanges.new,
);

Tone contentTone(String tone) => Tone.values.asNameMap()[tone] ?? Tone.neutral;

/// 326 The address of a page of the content, on the side the person is on.
String contentPath(BuildContext context, WidgetRef ref, ContentTo to) =>
    // A client's app has a menu of its own.
    to.kind == 'as-client' && to.item != null
    ? TeamPaths.asClient(to.item!)
    : Paths.contentTo(to, root: contentRoot(context, ref));

String contentRoot(BuildContext context, WidgetRef ref) =>
    switch (ContentScope.of(context)) {
      final String app => TeamPaths.asClient(app),
      null => ref.read(staffMeProvider) != null ? TeamPaths.root : '',
    };

/// 326 A sheet over a content screen works where the screen does.
Widget sameContent(BuildContext from, Widget child) =>
    ContentScope(app: ContentScope.of(from), child: child);

Future<void> openContent(BuildContext context, WidgetRef ref, ContentTo to) =>
    context.push(contentPath(context, ref, to));

/// 326 Opens a kind as it is: its list, its page or its form.
void openKind(BuildContext context, WidgetRef ref, String id) {
  final kind = ref
      .read(contentKindsOf(ContentScope.of(context)))
      .value
      ?.where((k) => k.id == id)
      .firstOrNull;
  unawaited(openContent(context, ref, kind?.to ?? ContentTo(id)));
}

/// 326 A link of a text: `content:<kind>/<item>` stays in the app.
void openAnyLink(BuildContext context, WidgetRef ref, String href) {
  final at = RegExp(r'^content:([^/]+)/(.+)$').firstMatch(href);
  if (at == null) {
    unawaited(openPage(context, ref, href));
  } else {
    unawaited(
      openContent(
        context,
        ref,
        ContentTo(at.group(1)!, as: ContentAs.item, item: at.group(2)),
      ),
    );
  }
}

/// 326 A link of Yallapp's: a page of the dashboard or a guide opens as the
/// app's own screen, on the app it is about; anything else in the browser.
Future<void> openPage(BuildContext context, WidgetRef ref, String? url) async {
  final website = ref.read(configProvider).websiteUrl;
  final screen = screenOfPage(url, website);
  final client = ContentScope.of(context) != null;
  if (screen == null || (ref.read(staffMeProvider) != null && !client)) {
    return openLink(context, ref, url);
  }
  if (client) {
    // A client's app opened by the team has its content here, not its tabs.
    if (!screen.startsWith('/content/')) return openLink(context, ref, url);
    await context.push('${contentRoot(context, ref)}$screen');
    return;
  }
  final app = appOfPage(url, website);
  if (app != null &&
      (ref.read(meProvider)?.apps ?? []).any((a) => a.id == app)) {
    ref.read(selectedAppProvider.notifier).select(app);
  }
  if (tabRoots.contains(Uri.parse(screen).path)) {
    context.go(screen);
  } else {
    await context.push(screen);
  }
}

/// 326 A file at an address of its own (a signed contract, an attachment):
/// read, then opened on the phone.
Future<void> openFileAt(
  BuildContext context,
  WidgetRef ref,
  String? url,
  String name,
) async {
  if (url == null || url.isEmpty) return;
  try {
    await ref.read(fileDeskProvider).openAt(url, name);
  } on Object catch (e) {
    if (context.mounted) showError(context, e);
  }
}

/// An entry's photo in a list, or its kind's icon on a quiet square.
class ContentThumb extends StatelessWidget {
  const ContentThumb({
    super.key,
    required this.url,
    required this.icon,
    this.size = 56,
  });

  final String? url;
  final String icon;
  final double size;

  @override
  Widget build(BuildContext context) {
    final c = context.yb;
    final fallback = Container(
      width: size,
      height: size,
      color: c.muted,
      alignment: Alignment.center,
      child: Icon(contentIcon(icon), color: c.ink2, size: size * 0.42),
    );
    return ExcludeSemantics(
      child: ClipRRect(
        borderRadius: BorderRadius.circular(size * 0.22),
        child: url == null
            ? fallback
            : Image.network(
                url!,
                width: size,
                height: size,
                fit: BoxFit.cover,
                errorBuilder: (_, _, _) => fallback,
              ),
      ),
    );
  }
}
