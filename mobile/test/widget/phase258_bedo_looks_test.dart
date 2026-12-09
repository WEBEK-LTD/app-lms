import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/services/external_links.dart';
import 'package:yallapp/core/widgets/buttons.dart';
import 'package:yallapp/modules/shared/auth/sign_in_screen.dart'
    show PhoneNumberField;
import 'package:yallapp/modules/shared/pages/content_blocks.dart'
    show pageClockProvider;

import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/test_app.dart';

/// 258 Bedo Pro's template: the student's cards on a plate (`learning`
/// `style` `panel`: the course's photo over the element's colour, a ring of
/// how far half over its edge, Continue learning, its name, the next
/// lesson and Resume lesson; the live class as a ticket with its day on a
/// stub), and sign-in's `band` (the words on the main colour across the
/// top, the form under it).
void main() {
  final now = DateTime(2026, 11, 12, 18, 10);

  setUp(() {
    TestWidgetsFlutterBinding.ensureInitialized().platformDispatcher.views.first
      ..physicalSize = const Size(1170, 2532)
      ..devicePixelRatio = 3;
  });

  tearDown(() {
    TestWidgetsFlutterBinding.instance.platformDispatcher.views.first
      ..resetPhysicalSize()
      ..resetDevicePixelRatio();
  });

  test('reads the panel and the band, older looks as before', () {
    expect(studioLearningStyle('panel'), StudioLearningStyle.panel);
    expect(studioLearningStyle('ring'), StudioLearningStyle.ring);
    expect(studioLearningStyle('halo'), StudioLearningStyle.card);
    expect(SignInLook.fromJson({'style': 'band'}).style, SignInLookStyle.band);
  });

  FakeApi homeApi() {
    final c = configJson(languages: languagesJson());
    return FakeApi(
        config: {
          ...c,
          'features': {
            ...(c['features'] as Map<String, dynamic>),
            'live_classes': true,
          },
        },
      )
      ..navigation = navigationJson(
        tabs: [
          navTabJson('home', 'Home', 'home', {
            'type': 'page',
            'page_slug': 'home',
          }),
          navTabJson('account', 'Account', 'person', {
            'type': 'screen',
            'screen': 'account',
          }),
        ],
      )
      ..pages = {
        'home': {
          ...appPageJson(blocks: []),
          'studio': {
            'body': {
              'id': 'root',
              'type': 'column',
              'children': [
                {
                  'id': 'plate',
                  'type': 'learning',
                  'learning': {'section': 'continue', 'style': 'panel'},
                  'background': '#0A2A47',
                  'radius': 20,
                },
                {
                  'id': 'ticket',
                  'type': 'learning',
                  // The element's own kicker.
                  'title': 'Live sessions',
                  'learning': {
                    'section': 'live',
                    'style': 'panel',
                    'accent': '#C41C26',
                    'tint': '#FBE9EA',
                  },
                },
              ],
            },
          },
        },
      }
      ..liveSessions = [
        {
          ...liveSessionJson(),
          'title': 'Roleplays with your lecturers',
          'starts_at': now
              .add(const Duration(hours: 1))
              .toUtc()
              .toIso8601String(),
          'ends_at': now
              .add(const Duration(hours: 2))
              .toUtc()
              .toIso8601String(),
        },
      ];
  }

  testWidgets('draws the course on its plate and the live class as a ticket', (
    tester,
  ) async {
    final app = TestApp(
      appType: AppType.lms,
      api: homeApi(),
      signedIn: true,
      overrides: [pageClockProvider.overrideWithValue(() => now)],
    );
    await app.pump(tester);
    await TestApp.settle(tester, 20);
    expect(
      find.byKey(const ValueKey('learning-continue-panel')),
      findsOneWidget,
    );
    expect(find.byKey(const ValueKey('learning-panel-ring')), findsOneWidget);
    expect(find.text('CONTINUE LEARNING'), findsOneWidget);
    // The app's words without the element's own: Resume, Next · and how
    // many lessons are done.
    expect(find.text('Resume'), findsOneWidget);
    expect(find.textContaining('Next · '), findsOneWidget);
    expect(find.textContaining(' done'), findsOneWidget);
    // Not the photo card.
    expect(find.byKey(const ValueKey('learning-continue-photo')), findsNothing);
    expect(find.byKey(const ValueKey('learning-live-panel')), findsOneWidget);
    expect(find.byKey(const ValueKey('learning-live-stub')), findsOneWidget);
    expect(find.text('Roleplays with your lecturers'), findsOneWidget);
    expect(find.textContaining('LIVE SESSIONS · '), findsOneWidget);
  });

  testWidgets('sign-in on a band of the main colour, the form under it', (
    tester,
  ) async {
    final config = configJson();
    config['screens'] = {
      'sign_in': {
        'style': 'band',
        'image_url': null,
        'title': {'en': 'Sign in.'},
        'subtitle': {'en': 'Use your academy student account.'},
        'show_logo': true,
      },
    };
    await TestApp(api: FakeApi(config: config)).pump(tester);
    expect(find.byKey(const ValueKey('sign-in-band')), findsOneWidget);
    expect(find.text('Sign in.'), findsOneWidget);
    expect(find.text('Use your academy student account.'), findsOneWidget);
    // The form under the band.
    expect(find.byType(PhoneNumberField), findsOneWidget);
  });

  testWidgets('at night the band page takes only its night colour', (
    tester,
  ) async {
    final config = configJson();
    config['screens'] = {
      'sign_in': {
        'style': 'band',
        'image_url': null,
        'background': '#FBF8F2',
        'show_logo': true,
      },
    };
    await TestApp(
      api: FakeApi(config: config),
      preferences: {'settings.theme_mode': 'dark'},
    ).pump(tester);
    final page = tester.widget<Scaffold>(
      find
          .ancestor(
            of: find.byKey(const ValueKey('sign-in-band')),
            matching: find.byType(Scaffold),
          )
          .first,
    );
    expect(page.backgroundColor, isNot(const Color(0xFFFBF8F2)));
  });

  testWidgets('the band names its first field, takes a username, and opens the '
      "owner's registration page from an outlined Create account", (
    tester,
  ) async {
    final config = configJson();
    config['auth'] = {
      ...(config['auth'] as Map<String, dynamic>),
      'methods': ['email'],
      'email_sign_in': 'password',
    };
    config['screens'] = {
      'sign_in': {
        'style': 'band',
        'image_url': null,
        'title': {'en': 'Sign in.'},
        'subtitle': <String, String>{},
        'show_logo': false,
        'email_label': {'en': 'Email or username'},
        'register_url': 'https://www.your-academy.com/student-registration/',
      },
    };
    await TestApp(api: FakeApi(config: config)).pump(tester);
    expect(find.text('Email or username'), findsOneWidget);
    expect(find.text('Email address'), findsNothing);
    // A username is taken with a password.
    await tester.enterText(
      find.byKey(const ValueKey('sign-in-email')),
      'mariam.k',
    );
    await tester.enterText(find.byType(TextField).last, 'secret-pass');
    await tester.pump();
    final button = tester.widget<PrimaryButton>(find.byType(PrimaryButton));
    expect(button.onPressed, isNotNull);
    // The outlined Create account, instead of the app's own.
    final register = find.byKey(const ValueKey('sign-in-band-register'));
    expect(register, findsOneWidget);
    expect(find.text('Create account'), findsOneWidget);
    expect(find.text('Create an account'), findsNothing);
  });

  test(
    'the Create account page: the app\'s own site only, in its language',
    () {
      const site = 'https://your-academy.com';
      expect(
        ownPageInLanguage('https://www.your-academy.com/join/', site, 'ar'),
        'https://www.your-academy.com/join/?lang=ar',
      );
      expect(
        ownPageInLanguage('https://your-academy.com/join/?lang=en', site, 'ar'),
        'https://your-academy.com/join/?lang=en',
      );
      expect(
        ownPageInLanguage('https://other.example/join/', site, 'en'),
        isNull,
      );
      expect(
        ownPageInLanguage('http://your-academy.com/join/', site, 'en'),
        isNull,
      );
    },
  );

  testWidgets('without a page, no Create account; without a name, the email', (
    tester,
  ) async {
    final config = configJson();
    config['auth'] = {
      ...(config['auth'] as Map<String, dynamic>),
      'methods': ['email'],
      'email_sign_in': 'password',
    };
    config['screens'] = {
      'sign_in': {
        'style': 'band',
        'image_url': null,
        'title': {'en': 'Sign in.'},
        'subtitle': <String, String>{},
        'show_logo': false,
      },
    };
    await TestApp(api: FakeApi(config: config)).pump(tester);
    expect(find.text('Email address'), findsOneWidget);
    expect(find.byKey(const ValueKey('sign-in-band-register')), findsNothing);
    await tester.enterText(
      find.byKey(const ValueKey('sign-in-email')),
      'mariam.k',
    );
    await tester.enterText(find.byType(TextField).last, 'secret-pass');
    await tester.pump();
    expect(
      tester.widget<PrimaryButton>(find.byType(PrimaryButton)).onPressed,
      isNull,
    );
  });
}
