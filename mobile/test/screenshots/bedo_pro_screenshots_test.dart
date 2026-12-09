/// 258 Bedo Pro as a Studio template: the Australian Dental Academy's app
/// drawn by this app from the project the template starts
/// (test/support/bedo_pro.json, written by
/// platform/web/tests/unit/bedo-pro-template.test.ts with
/// YALLAPP_WRITE_BEDO_PRO=1), to set beside custom-apps/bedo-pro's own
/// screens. Written to platform/web/public/screens/ as
/// `bedo-pro-<screen>[-dark][-ar].png`. Skipped unless run with
/// `--dart-define=YALLAPP_SCREENSHOTS=true --update-goldens`:
///
///   flutter test test/screenshots/bedo_pro_screenshots_test.dart \
///     --dart-define=YALLAPP_SCREENSHOTS=true --update-goldens
@Tags(['screenshots'])
library;

import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/launch/launch_screen.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/api/yallapp_api.dart' show MyCoursesStatus;
import 'package:yallapp/core/l10n/l10n.dart';
import 'package:yallapp/core/theme/app_look.dart';
import 'package:yallapp/core/services/push_registration.dart';

import '../support/test_app.dart';
import 'support/demo_api.dart';
import 'support/premium_academy.dart';
import 'support/screens.dart';
import 'support/studio_demo.dart';

const _enabled = bool.fromEnvironment('YALLAPP_SCREENSHOTS');
const _out = '../../../platform/web/public/screens';

final Map<String, dynamic> _project = jsonDecode(
  File('test/support/bedo_pro.json').readAsStringSync(),
) as Map<String, dynamic>;

/// Where the platform served the project from (its pictures' addresses).
String get _base => RegExp(r'^https?://[^/]+')
    .firstMatch((_project['screens'] as Map)['sign_in']['image_url'] as String)!
    .group(0)!;

String _photo(String name) => '$_base/stories/bedo-pro/$name.jpg';

/// The academy's courses (custom-apps/bedo-pro's demo), as the hosted API
/// fills a list: no prices, as the stores ask.
List<Map<String, dynamic>> _courses(bool arabic) => [
  for (final (id, en, ar, photo, rating) in const [
    (
      101,
      'Three-week technical course',
      'الدورة التقنية لثلاثة أسابيع',
      'lab',
      4.9,
    ),
    (102, 'Skilled OSCE course', 'دورة OSCE المهارات', 'osce', 4.9),
    (103, 'Communication OSCE course', 'دورة OSCE التواصل', 'class', 4.8),
    (
      104,
      'Online technical course',
      'الدورة التقنية عبر الإنترنت',
      'sim-lab',
      4.8,
    ),
    (105, 'Third practice week', 'أسبوع التدريب الثالث', 'workshop', 4.7),
    (
      106,
      'Endodontics I: Access to Obturation',
      'علاج الجذور 1: من الوصول إلى الحشو',
      'candidate',
      4.9,
    ),
  ])
    {
      'source': 'courses',
      'id': '$id',
      'title': arabic ? ar : en,
      'subtitle': arabic
          ? 'الأكاديمية الأسترالية لطب الأسنان'
          : 'Australian Dental Academy',
      'image_url': _photo(photo),
      'price_label': null,
      'badge': null,
      'rating': rating,
      'favorited': false,
      // 258 B Its part and whether the student is enrolled, as the
      // custom app's demo has them.
      'tag': id == 106
          ? (arabic ? 'الجزء الأول' : 'Part 1')
          : (arabic ? 'الجزء الثاني' : 'Part 2'),
      'enrolled': id == 101 || id == 103 || id == 106,
      'line': _lines[id]![arabic ? 1 : 0],
      'action': {'type': 'course', 'course_id': id},
    },
];

/// 258 B Each course's format, as the custom app's demo has it.
const _lines = {
  101: ['Onsite · Melbourne & Parramatta', 'حضوري · ملبورن وباراماتا'],
  102: ['Onsite · 1.5 days', 'حضوري · يوم ونصف'],
  103: ['Online · live on Zoom', 'عبر الإنترنت · مباشر على Zoom'],
  104: ['Online · live demos', 'عبر الإنترنت · عروض مباشرة'],
  105: ['Onsite · supervised', 'حضوري · تحت الإشراف'],
  106: ['Part 1 · Foundations', 'الجزء الأول · الأساسيات'],
};

/// The page's lists with the academy's courses.
Object? _withCourses(Object? json, bool arabic) => switch (json) {
  final Map<String, dynamic> map => <String, dynamic>{
    for (final MapEntry(:key, :value) in map.entries)
      key: _withCourses(value, arabic),
    if (map['type'] == 'items')
      'items': _courses(arabic)
          .take(
            map['items'] is List
                ? (map['items'] as List).length.clamp(1, 6)
                : 6,
          )
          .toList(),
  },
  final List<dynamic> list => [for (final v in list) _withCourses(v, arabic)],
  _ => json,
};

DemoApi _api(bool arabic) {
  StudioDemo.language = arabic ? 'ar' : 'en';
  final api = premiumAcademyApi(look: 'bedo_pro.json', arabic: arabic);
  api.config = {
    ...api.config,
    'site': {
      ...(api.config['site'] as Map<String, dynamic>),
      'name': 'Bedo Pro',
    },
    // 258 C The academy's two languages.
    'languages': {
      'default': arabic ? 'ar' : 'en',
      'available': ['en', 'ar'],
    },
    // The academy's crest as the app's logo.
    'branding': {
      'logo_url': '$_base/stories/bedo-pro/crest.png',
      'primary_color': '#0A2A47',
    },
    // The academy's WordPress site: its students sign in with their email
    // or username and password.
    'auth': {
      ...(api.config['auth'] as Map<String, dynamic>),
      'methods': ['email'],
      'email_sign_in': 'password',
      'password_reset_url':
          'https://australiandentalacademy.com/my-account/lost-password/',
      'default_country_code': '+61',
    },
  };
  // 258 C The custom app's notices: two new, one earlier.
  api.demoNotifications = [
    {
      'id': 1,
      'type': 'event_soon',
      'title': arabic ? 'جلسة مباشرة الليلة' : 'Live session tonight',
      'body': arabic
          ? 'OSCE التواصل · لعب أدوار مع محاضريك الساعة 7:00 مساءً.'
          : 'Communication OSCE · roleplays with your lecturers at 7:00 pm.',
      'created_at': '2026-12-07T15:10:00',
      'read': false,
    },
    {
      'id': 2,
      'type': 'new_lesson',
      'title': arabic ? 'درس جديد' : 'New lesson',
      'body': arabic ? 'تحضير فتحة الوصول اللبي جاهز في دورتك التقنية.' : 'Endodontic access cavity preparation is ready in your technical course.',
      'created_at': '2026-12-06T09:30:00',
      'read': false,
    },
    {
      'id': 3,
      'type': 'announcement',
      'title': arabic ? 'التسجيل لدفعات 2027 مفتوح' : '2027 intakes open',
      'body': arabic
          ? 'دورات الجزء الثاني متاحة للتسجيل الآن في ملبورن وباراماتا.'
          : 'Part 2 courses are now enrolling in Melbourne and Parramatta.',
      'created_at': '2026-12-02T11:00:00',
      'read': true,
    },
  ];
  // Mariam's course in progress and tonight's live session, as the custom
  // app's demo has them.
  final course = api.academyCourses[1];
  api.myCourseLists = {
    for (final status in MyCoursesStatus.values)
      status: [
        {
          'course': {
            ...course,
            'id': 101,
            'title': arabic
                ? 'الدورة التقنية لثلاثة أسابيع'
                : 'Three-week technical course',
            'image_url': _photo('lab'),
            'enrolled': true,
            'subtitle': _lines[101]![arabic ? 1 : 0],
          },
          'progress': {
            'course_id': 101,
            'completed_items': 11,
            'total_items': 18,
            'percent': 61,
            'course_completed': false,
          },
          'next_item': {
            'id': 112,
            'type': 'lesson',
            'title': arabic
                ? 'صناعة التاج المؤقت'
                : 'Provisional crown fabrication',
            'duration_minutes': 14,
            'question_count': null,
            'preview': false,
            'locked': false,
            'completed': false,
          },
          'certificate_url': null,
        },
      ],
  };
  api.liveSessions = [
    for (final l in api.liveSessions)
      {
        ...l,
        'title': arabic
            ? 'لعب أدوار مع محاضريك'
            : 'Roleplays with your lecturers',
      },
  ];
  // 258 B The academy's courses and its two parts, as the custom app's
  // demo has them (custom-apps/bedo-pro DemoRepository).
  final part1 = {
    'id': 1,
    'name': arabic ? 'الجزء الأول' : 'Part 1',
    'count': 1,
  };
  final part2 = {
    'id': 2,
    'name': arabic ? 'الجزء الثاني' : 'Part 2',
    'count': 5,
  };
  api.categoryList = [part1, part2];
  Map<String, dynamic> bedoCourse(
    int id,
    String en,
    String ar,
    String lineEn,
    String lineAr,
    String photo,
    int lessons,
    double rating,
    int ratings,
    Map<String, dynamic> part, {
    bool enrolled = false,
    String? badge,
  }) => {
    'id': id,
    'title': arabic ? ar : en,
    'image_url': '$_base/stories/bedo-pro/$photo.jpg',
    'instructor': null,
    'price': {'is_free': false, 'amount': null, 'currency': null},
    'lesson_count': lessons,
    'rating': rating,
    'rating_count': ratings,
    'enrolled': enrolled,
    'wishlisted': false,
    'badge': badge,
    'categories': [part],
    'subtitle': arabic ? lineAr : lineEn,
  };
  api.courseList = [
    bedoCourse(
      101,
      'Three-week technical course',
      'الدورة التقنية لثلاثة أسابيع',
      'Onsite · Melbourne & Parramatta',
      'حضوري · ملبورن وباراماتا',
      'lab',
      18,
      4.9,
      126,
      part2,
      enrolled: true,
      badge: 'bestseller',
    ),
    bedoCourse(
      102,
      'Skilled OSCE course',
      'دورة OSCE المهارات',
      'Onsite · 1.5 days',
      'حضوري · يوم ونصف',
      'osce',
      9,
      4.9,
      88,
      part2,
    ),
    bedoCourse(
      103,
      'Communication OSCE course',
      'دورة OSCE التواصل',
      'Online · live on Zoom',
      'عبر الإنترنت · مباشر على Zoom',
      'class',
      16,
      4.8,
      64,
      part2,
      enrolled: true,
      badge: 'new',
    ),
    bedoCourse(
      104,
      'Online technical course',
      'الدورة التقنية عبر الإنترنت',
      'Online · live demos',
      'عبر الإنترنت · عروض مباشرة',
      'sim-lab',
      12,
      4.8,
      41,
      part2,
    ),
    bedoCourse(
      105,
      'Third practice week',
      'أسبوع التدريب الثالث',
      'Onsite · supervised',
      'حضوري · تحت الإشراف',
      'workshop',
      5,
      4.9,
      37,
      part2,
    ),
    bedoCourse(
      106,
      'Endodontics I: Access to Obturation',
      'علاج الجذور 1: من الوصول إلى الحشو',
      'Part 1 · Foundations',
      'الجزء الأول · الأساسيات',
      'candidate',
      14,
      4.7,
      52,
      part1,
      enrolled: true,
    ),
  ];
  // 258 B The Skilled OSCE course's page, as the custom app's demo has it:
  // not enrolled, open to the academy's students.
  api.course = {
    ...api.course,
    'id': 102,
    'title': arabic ? 'دورة OSCE المهارات' : 'Skilled OSCE course',
    'image_url': _photo('osce'),
    'subtitle': _lines[102]![arabic ? 1 : 0],
    'lesson_count': 9,
    'duration_minutes': 720,
    'rating': 4.9,
    'rating_count': 88,
    'enrolled': false,
    'categories': [part2],
    // Bought on the academy's site: the app opens it to its students.
    'purchase': {'action': 'none'},
    'description_html': arabic
        ? '<p>تغطية كاملة لكل مهام OSCE المهارية، مع جلسات مسجلة مسبقًا ودليل PDF كامل.</p>'
        : '<p>Complete coverage of all skilled OSCE tasks, with pre-recorded sessions and a full PDF guide.</p>',
  };
  // 258 B The lesson the custom app's demo opens: its name and words.
  api.lessons[301] = {
    ...?api.lessons[301],
    'title': arabic ? 'صناعة التاج المؤقت' : 'Provisional crown fabrication',
    'html': arabic
        ? '<p>اصنع تاجًا مؤقتًا على السن المحضّر كما يقيّمه الممتحنون: انطباق الحواف، والشكل، ونقاط التماس، والإطباق.</p><h3>في يوم الاختبار</h3><ul><li>أحضر نظارات السلامة وهوية بصورة وحذاءً واقيًا.</li></ul>'
        : '<p>Fabricate a provisional crown on the prepared tooth the way the examiners mark it: marginal fit, contour, contacts and occlusion.</p><h3>On the day</h3><ul><li>Bring safety glasses, photo ID and protective shoes.</li></ul>',
  };
  api.pages = {
    for (final MapEntry(:key, :value) in api.pages.entries)
      key: _withCourses(value, arabic) as Map<String, dynamic>,
  };
  return api;
}

final _pictures = <String, ui.Image>{};

/// The academy's photos (platform/web/public/stories/bedo-pro) in the image
/// cache at the addresses the project names.
Future<void> _prepare(WidgetTester tester) async {
  await preparePremiumAcademy(tester);
  if (_pictures.isEmpty) {
    await tester.runAsync(() async {
      for (final file in Directory(
        '../platform/web/public/stories/bedo-pro',
      ).listSync().whereType<File>()) {
        final codec = await ui.instantiateImageCodec(
          file.readAsBytesSync(),
          targetWidth: 900,
        );
        _pictures['$_base/stories/bedo-pro/${file.uri.pathSegments.last}'] =
            (await codec.getNextFrame()).image;
      }
    });
  }
  final cache = PaintingBinding.instance.imageCache;
  for (final MapEntry(:key, :value) in _pictures.entries) {
    cache.putIfAbsent(
      NetworkImage(key),
      () => OneFrameImageStreamCompleter(
        SynchronousFuture(ImageInfo(image: value.clone())),
      ),
    );
  }
}

/// Phase A's screens: the home signed in and out, and the sign-in; 258 B
/// the Courses, Learning and Exams tabs and a course.
const _screens = <(String, String?, bool)>[
  ('home', null, true),
  ('home-guest', null, false),
  ('sign-in', '/sign-in', false),
  // Phase B's: the tabs' pages (opened as tabs) and a course.
  ('courses', '/courses', true),
  ('learning', '/my-courses', true),
  ('exams', '/page/exams', true),
  ('course', '/course/102', true),
  ('lesson', '/lesson/301', true),
  // Phase C's: the account, settings, notifications and search.
  ('account', '/account', true),
  ('settings', '/account/settings', true),
  ('notifications', '/notifications', true),
  ('search', '/search', true),
];

/// The tabs' places, opened as tabs (the others are pushed).
const _tabs = {'/courses', '/my-courses', '/page/exams', '/account'};

/// The whole home to its end, to set beside the academy's app drawn as tall.
const _whole = Size(360, 4600);

List<Shot> get _shots => [
  for (final arabic in [false, true])
    Shot(
      'bedo-pro-home-whole${arabic ? '-ar' : ''}',
      language: arabic ? 'ar' : 'en',
      appName: 'Bedo Pro',
      appType: AppType.lms,
      template: AppTemplate.minimal,
      size: _whole,
      shadows: true,
      api: () => _api(arabic),
      prepare: _prepare,
      overrides: premiumAcademyOverrides,
    ),
  for (final (screen, location, signedIn) in _screens)
    for (final variant in ['', '-dark', '-ar'])
      Shot(
        'bedo-pro-$screen$variant',
        dark: variant == '-dark',
        language: variant == '-ar' ? 'ar' : 'en',
        appName: 'Bedo Pro',
        appType: AppType.lms,
        template: AppTemplate.minimal,
        signedIn: signedIn,
        shadows: true,
        api: () => _api(variant == '-ar'),
        prepare: _prepare,
        // 258 C The alerts in Settings: push on, as on a phone.
        overrides: [
          ...premiumAcademyOverrides,
          pushEnabledProvider.overrideWithValue(true),
        ],
        after: location == null
            ? null
            : (tester, router) async => _tabs.contains(location)
                  ? router.go(location)
                  : unawaited(router.push(location)),
      ),
];

Future<void> _save(WidgetTester tester, String name) async {
  final boundary = tester.renderObject<RenderRepaintBoundary>(
    find.byKey(shotKey),
  );
  final png = await tester.runAsync(() async {
    final image = await boundary.toImage(pixelRatio: 2);
    final data = await image.toByteData(format: ui.ImageByteFormat.png);
    image.dispose();
    return Uint8List.view(data!.buffer);
  });
  final file = Uri.parse('$_out/$name.png');
  await tester.runAsync(() async {
    if (autoUpdateGoldenFiles) {
      await goldenFileComparator.update(file, png!);
    } else {
      expect(await goldenFileComparator.compare(png!, file), isTrue);
    }
  });
}

void main() {
  setUpAll(() async {
    if (_enabled) await loadAppFonts();
  });

  for (final shot in _shots) {
    testWidgets(shot.name, skip: !_enabled, (tester) async {
      debugDisableShadows = false;
      try {
        await shot.render(tester);
        await tester.pump(const Duration(seconds: 2));
        await _save(tester, shot.name);
      } finally {
        debugDisableShadows = true;
      }
    });
  }

  // The launch screen the project's screens give, on navy with the crest.
  for (final arabic in [false, true]) {
    final name = 'bedo-pro-launch${arabic ? '-ar' : ''}';
    testWidgets(name, skip: !_enabled, (tester) async {
      await _prepare(tester);
      final screens = _project['screens'] as Map<String, dynamic>;
      final look = LaunchLook.fromJson(screens['launch'])!;
      final app = AppLook.resolve(testBuild, null);
      await tester.binding.setSurfaceSize(shotSize);
      addTearDown(() => tester.binding.setSurfaceSize(null));
      await tester.pumpWidget(
        RepaintBoundary(
          key: shotKey,
          child: MaterialApp(
            debugShowCheckedModeBanner: false,
            theme: app.theme(Brightness.light),
            locale: Locale(arabic ? 'ar' : 'en'),
            localizationsDelegates: AppLocalizations.localizationsDelegates,
            supportedLocales: AppLocalizations.supportedLocales,
            home: LaunchScreen(
              look: look,
              appName: 'Bedo Pro',
              main: const Color(0xFF0A2A47),
              second: const Color(0xFFD4202B),
            ),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 1500));
      await _save(tester, name);
    });
  }
}
