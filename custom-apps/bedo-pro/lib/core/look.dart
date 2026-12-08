import 'dart:convert';

import 'package:material_ui/material_ui.dart';

/// What the academy can change from Yallapp Studio without a new build
/// (editor.json, the fields Studio shows): the three brand colours, the logo,
/// the launch and welcome texts, a home announcement, the home sections and
/// the tabs, and the addresses of the academy's pages.
///
/// The app reads it from the platform at start (`/api/v1/custom-apps/<app>/look`),
/// keeps the last one, and without one uses [Look.defaults]: exactly the app
/// as designed. Values it can't use are ignored, field by field.
@immutable
class Look {
  const Look({
    this.navy = defaultNavy,
    this.red = defaultRed,
    this.sky = defaultSky,
    this.logoUrl,
    this.texts = const {},
    this.bannerOn = false,
    this.banner = const {},
    this.bannerLink,
    this.homeSections = defaultHomeSections,
    this.hiddenSections = const {},
    this.hiddenTabs = const {},
    this.links = const {},
  });

  static const defaultNavy = Color(0xFF0A2A47);
  static const defaultRed = Color(0xFFD4202B);
  static const defaultSky = Color(0xFF4B89BC);

  /// Home's sections in their designed order.
  static const defaultHomeSections = ['program', 'exams', 'courses', 'why', 'champions', 'vision'];

  /// The tabs that can be hidden (Home and Account always show).
  static const hideableTabs = ['courses', 'learning', 'exams'];

  /// The texts that can be changed, by key (S): the launch and the welcome.
  static const textKeys = ['visionA', 'visionB', 'heroA', 'heroB', 'heroLine'];

  /// The academy pages whose address can be changed (ExamPage names).
  static const linkKeys = ['mock', 'lectures', 'results', 'privacy', 'terms', 'contact', 'deleteAccount'];

  static const defaults = Look();

  final Color navy;
  final Color red;
  final Color sky;
  final String? logoUrl;

  /// key → language → text.
  final Map<String, Map<String, String>> texts;
  final bool bannerOn;

  /// language → the announcement.
  final Map<String, String> banner;
  final String? bannerLink;
  final List<String> homeSections;
  final Set<String> hiddenSections;
  final Set<String> hiddenTabs;

  /// ExamPage name → its address (a path on the site, or a full address on it).
  final Map<String, String> links;

  bool get isDefault => identical(this, defaults) || jsonEncode(toJson()) == jsonEncode(defaults.toJson());

  /// A text the academy changed, else null.
  String? text(String key, String language) {
    final value = texts[key]?[language]?.trim();
    return value == null || value.isEmpty ? null : value;
  }

  String? bannerText(String language) {
    if (!bannerOn) return null;
    final value = (banner[language] ?? banner['en'])?.trim();
    return value == null || value.isEmpty ? null : value;
  }

  /// Reads the platform's values (editor.json's field ids), skipping any it can't use.
  factory Look.fromJson(Map<String, dynamic> json) {
    Color color(String key, Color fallback) {
      final v = json[key];
      if (v is! String || !RegExp(r'^#[0-9a-fA-F]{6}$').hasMatch(v)) return fallback;
      return Color(0xFF000000 | int.parse(v.substring(1), radix: 16));
    }

    String? https(Object? v) => v is String && v.startsWith('https://') && v.length <= 500 ? v : null;

    Map<String, String> localized(Object? v, int max) {
      if (v is! Map) return const {};
      return {
        for (final e in v.entries)
          if ((e.key == 'en' || e.key == 'ar') && e.value is String && (e.value as String).length <= max) e.key as String: e.value as String,
      };
    }

    final texts = <String, Map<String, String>>{
      for (final key in textKeys)
        if (localized(json[key], 400).isNotEmpty) key: localized(json[key], 400),
    };

    final order = json['homeSections'];
    var sections = defaultHomeSections;
    var hidden = <String>{};
    if (order is List) {
      final ids = <String>[];
      for (final item in order) {
        final id = item is Map ? item['id'] : item;
        if (id is String && defaultHomeSections.contains(id) && !ids.contains(id)) {
          ids.add(id);
          if (item is Map && item['visible'] == false) hidden.add(id);
        }
      }
      // Sections the list leaves out keep their place at the end, shown.
      sections = [...ids, ...defaultHomeSections.where((id) => !ids.contains(id))];
    }

    final tabs = json['tabs'];
    final hiddenTabs = <String>{
      if (tabs is Map)
        for (final e in tabs.entries)
          if (hideableTabs.contains(e.key) && e.value == false) e.key as String,
    };

    final linksJson = json['links'];
    final links = <String, String>{
      if (linksJson is Map)
        for (final e in linksJson.entries)
          if (linkKeys.contains(e.key) && e.value is String && (e.value as String).isNotEmpty && (e.value as String).length <= 500) e.key as String: e.value as String,
    };

    return Look(
      navy: color('navy', defaultNavy),
      red: color('red', defaultRed),
      sky: color('sky', defaultSky),
      logoUrl: https(json['logo']),
      texts: texts,
      bannerOn: json['bannerOn'] == true,
      banner: localized(json['banner'], 160),
      bannerLink: json['bannerLink'] is String && (json['bannerLink'] as String).isNotEmpty ? json['bannerLink'] as String : null,
      homeSections: sections,
      hiddenSections: hidden,
      hiddenTabs: hiddenTabs,
      links: links,
    );
  }

  static String _hex(Color c) => '#${(c.toARGB32() & 0xFFFFFF).toRadixString(16).padLeft(6, '0').toUpperCase()}';

  Map<String, dynamic> toJson() => {
    'navy': _hex(navy),
    'red': _hex(red),
    'sky': _hex(sky),
    'logo': logoUrl,
    for (final key in textKeys) key: texts[key] ?? const {},
    'bannerOn': bannerOn,
    'banner': banner,
    'bannerLink': bannerLink,
    'homeSections': [
      for (final id in homeSections) {'id': id, 'visible': !hiddenSections.contains(id)},
    ],
    'tabs': {for (final id in hideableTabs) id: !hiddenTabs.contains(id)},
    'links': links,
  };
}
