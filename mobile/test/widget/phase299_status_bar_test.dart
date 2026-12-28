import 'dart:convert';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/misc.dart' show Override;
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/routing/app_router.dart';
import 'package:yallapp/core/routing/paths.dart';
import 'package:yallapp/core/theme/palette.dart';
import 'package:yallapp/core/widgets/common.dart';
import 'package:yallapp/modules/car_showroom/showroom_paths.dart';
import 'package:yallapp/modules/lms/courses/course_reviews.dart';
import 'package:yallapp/modules/lms/lesson/embeds/embed_fullscreen_screen.dart';
import 'package:yallapp/modules/lms/lesson/video/lesson_video_player.dart';
import 'package:yallapp/modules/lms/lesson/video/video_screen.dart';
import 'package:yallapp/modules/shared/auth/auth_look.dart';
import 'package:yallapp/modules/shared/pages/content_blocks.dart';
import 'package:yallapp/modules/travel/travel_paths.dart';

import '../screenshots/support/shot.dart';
import '../support/fake_api.dart';
import '../support/fixtures.dart';
import '../support/market_fixtures.dart';
import '../support/showroom_fixtures.dart';
import '../support/test_app.dart';
import '../support/travel_fixtures.dart';

/// 299.17 The phone's own clock and battery read on whatever a screen draws
/// behind them: light on a photo or a dark colour, dark on a light one, by
/// day and by night. Each test asks the app for the icons' colour where the
/// status bar is, as the phone does.
void main() {
  const cream = '#FFFDF6';
  const navy = '#0E1324';
  const yellow = '#F5B700';
  const photo = 'https://yallapp.test/media/garden.jpg';

  // The app's own fonts, so each screen is as tall as on a phone.
  setUpAll(loadAppFonts);

  Future<TestApp> start(
    WidgetTester tester, {
    FakeApi? api,
    AppType type = AppType.lms,
    bool dark = false,
    bool signedIn = true,
    List<Override> overrides = const [],
  }) async {
    usePhone(tester);
    final app = TestApp(
      api: api,
      appType: type,
      signedIn: signedIn,
      preferences: {'settings.theme_mode': dark ? 'dark' : 'light'},
      overrides: overrides,
    );
    await app.pump(tester);
    await TestApp.settle(tester, 20);
    return app;
  }

  Future<void> go(WidgetTester tester, TestApp app, String location) async {
    final router = app.container.read(appRouterProvider);
    app.container.read(appModuleProvider).isTabPath(location)
        ? router.go(location)
        : router.push(location);
    await TestApp.settle(tester, 20);
  }

  /// An app with [studio] as its home, in the [main] colour.
  FakeApi designed(
    Map<String, dynamic> studio, {
    Map<String, dynamic>? screens,
    String main = navy,
  }) =>
      FakeApi(
          config: {
            ...configJson(languages: languagesJson()),
            'branding': {'logo_url': null, 'primary_color': main},
            'screens': ?screens,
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
          'home': {...appPageJson(blocks: []), 'studio': studio},
        };

  /// A page long enough to scroll, on [ground] by day and by night.
  Map<String, dynamic> page(
    Map<String, dynamic>? header,
    String ground, {
    Map<String, dynamic>? first,
  }) => {
    'header': ?header,
    'background': ground,
    'dark_background': ground,
    'body': {
      'id': 'root',
      'type': 'column',
      'children': [
        ?first,
        for (var i = 0; i < 6; i++)
          {'id': 'gap$i', 'type': 'spacer', 'height': 300},
      ],
    },
  };

  final cover = {
    'id': 'cover',
    'type': 'photo_hero',
    'height': 420,
    'image_url': photo,
    'children': <Object>[],
  };

  Future<void> scroll(WidgetTester tester, double by) async {
    await tester.drag(find.byType(Scrollable).first, Offset(0, -by));
    await TestApp.settle(tester, 20);
  }

  void lightIcons(WidgetTester tester, bool light, [String? reason]) => expect(
    appWantsLightStatusBar(tester) ? 'light icons' : 'dark icons',
    light ? 'light icons' : 'dark icons',
    reason: reason,
  );

  testWidgets('the shade under the clock: white on a white photo, 3:1', (
    tester,
  ) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: MediaQuery(
          data: MediaQueryData(padding: EdgeInsets.only(top: 48)),
          child: Stack(children: [HeroScrim()]),
        ),
      ),
    );
    final box = tester.widget<DecoratedBox>(
      find.descendant(
        of: find.byType(HeroScrim),
        matching: find.byType(DecoratedBox),
      ),
    );
    final shade = (box.decoration as BoxDecoration).gradient! as LinearGradient;
    // Whole down to the foot of the status bar, then fading.
    expect(shade.colors.first, shade.colors[1]);
    expect(shade.stops![1] * tester.getSize(find.byType(HeroScrim)).height, 48);
    expect(
      contrastRatio(
        Colors.white,
        Color.alphaBlend(shade.colors.first, Colors.white),
      ),
      greaterThan(3),
    );
  });

  for (final dark in [false, true]) {
    final mode = dark ? 'by night' : 'by day';

    group('a premium header, $mode', () {
      for (final style in [
        'large',
        'glass',
        'photo',
        'brand',
        'search',
        'petal',
        'masthead',
        'band',
      ]) {
        for (final (name, ground, light) in [
          ('a light colour', cream, style == 'photo'),
          ('a dark one', navy, true),
        ]) {
          testWidgets('$style on $name', (tester) async {
            await start(
              tester,
              dark: dark,
              api: designed(
                page({
                  'type': 'title',
                  'title': 'My rides',
                  'style': style,
                  'background': ground,
                  'dark_background': ground,
                  if (style == 'photo') 'image_url': photo,
                }, ground),
              ),
            );
            expect(find.byKey(ValueKey('chrome-header-$style')), findsOne);
            lightIcons(tester, light);
          });
        }
      }

      for (final style in ['large', 'search', 'masthead']) {
        for (final (name, ground, light) in [
          ('light', cream, false),
          ('dark', navy, true),
        ]) {
          testWidgets('$style without a colour, on a $name page', (
            tester,
          ) async {
            await start(
              tester,
              dark: dark,
              api: designed(
                page({
                  'type': 'title',
                  'title': 'My rides',
                  'style': style,
                }, ground),
              ),
            );
            lightIcons(tester, light);
          });
        }
      }

      testWidgets('the masthead: the page open, its own colour folded', (
        tester,
      ) async {
        await start(
          tester,
          dark: dark,
          api: designed(
            page({
              'type': 'title',
              'title': 'Home',
              'style': 'masthead',
              'background': cream,
              'dark_background': cream,
            }, navy),
          ),
        );
        lightIcons(tester, true);
        await scroll(tester, 400);
        lightIcons(tester, false);
      });

      testWidgets('the petal over its photo', (tester) async {
        await start(
          tester,
          dark: dark,
          api: designed(
            page({
              'type': 'title',
              'title': 'Roses',
              'style': 'petal',
              'image_url': photo,
              'background': cream,
              'dark_background': cream,
            }, cream),
          ),
        );
        lightIcons(tester, true);
      });
    });

    group("a header of the older kinds goes by the page's colour, $mode", () {
      for (final type in [
        'logo_center',
        'title_search',
        'title',
        'logo_actions',
        'greeting',
        // Over no cover: its buttons alone, on the page.
        'transparent',
      ]) {
        for (final (name, ground, light) in [
          ('light', cream, false),
          ('dark', navy, true),
        ]) {
          testWidgets('$type on a $name page', (tester) async {
            await start(
              tester,
              dark: dark,
              api: designed(page({'type': type, 'title': 'Home'}, ground)),
            );
            expect(find.byKey(ValueKey('studio-header-$type')), findsOne);
            lightIcons(tester, light);
          });
        }
      }

      testWidgets("around one of the app's screens", (tester) async {
        for (final (ground, light) in [(cream, false), (navy, true)]) {
          final api = designed(page({'type': 'title'}, ground));
          api.pages['courses'] = {
            ...appPageJson(slug: 'courses', title: 'Courses', blocks: []),
            'studio': {
              ...page({'type': 'title', 'title': 'Courses'}, ground),
              'body': {'id': 'root', 'type': 'column', 'children': <Object>[]},
              'screen': 'courses',
            },
          };
          api.navigation = {
            ...?api.navigation,
            'pages': [
              {
                'slug': 'courses',
                'title': 'Courses',
                'updated_at': '2026-10-13T18:00:00Z',
                'screen': 'courses',
              },
            ],
          };
          final app = await start(tester, dark: dark, api: api);
          await go(tester, app, Paths.courses);
          expect(find.byKey(const ValueKey('studio-header-title')), findsOne);
          lightIcons(tester, light, ground);
          await tester.pumpWidget(const SizedBox());
          await TestApp.settle(tester);
        }
      });
    });

    group('a clear header over a cover, $mode', () {
      testWidgets('light while over the photo, then by the page', (
        tester,
      ) async {
        for (final (ground, light) in [(cream, false), (navy, true)]) {
          await start(
            tester,
            dark: dark,
            api: designed(page({'type': 'transparent'}, ground, first: cover)),
          );
          lightIcons(tester, true, 'over the photo, $ground');
          await scroll(tester, 500);
          lightIcons(tester, light, 'scrolled, $ground');
          await tester.pumpWidget(const SizedBox());
        }
      });

      testWidgets('without a header, light as far as the photo goes', (
        tester,
      ) async {
        for (final (ground, light) in [(cream, false), (navy, true)]) {
          await start(
            tester,
            dark: dark,
            api: designed(page(null, ground, first: cover)),
          );
          lightIcons(tester, true, 'over the photo, $ground');
          await scroll(tester, 600);
          lightIcons(tester, light, 'scrolled, $ground');
          await tester.pumpWidget(const SizedBox());
        }
      });

      testWidgets("dark with the owner's dark words, on a light photo", (
        tester,
      ) async {
        await start(
          tester,
          dark: dark,
          api: designed(
            page(
              {'type': 'transparent', 'color': navy, 'dark_color': navy},
              cream,
              first: cover,
            ),
          ),
        );
        lightIcons(tester, false);
      });

      for (final look in ['school_a', 'school_c']) {
        testWidgets("a school's home, $look", (tester) async {
          final project = jsonDecode(
            File('test/support/signatures/$look.json').readAsStringSync(),
          ) as Map<String, dynamic>;
          final home = ((project['layout'] as Map)['pages'] as List).firstWhere(
            (p) => (p as Map)['slug'] == 'home',
          );
          await start(
            tester,
            dark: dark,
            api: designed((home as Map)['studio'] as Map<String, dynamic>),
          );
          lightIcons(tester, true);
        });
      }
    });

    group("a course's page in Studio's looks, $mode", () {
      for (final (hero, light) in [
        ('cinema', true),
        ('split', true),
        ('sheet', true),
        // Its photo in a frame, on the page.
        ('framed', dark),
      ]) {
        testWidgets(hero, (tester) async {
          final app = await start(
            tester,
            dark: dark,
            api: designed(
              page({'type': 'title'}, cream),
              screens: {
                'courses': {
                  'look': 'cinema',
                  'page': {'hero': hero},
                },
              },
            ),
          );
          await go(tester, app, '/course/1');
          expect(find.byKey(ValueKey('studio-course-hero-$hero')), findsOne);
          lightIcons(tester, light);
        });
      }
    });

    group('the account, $mode', () {
      for (final (look, light) in [
        ('photo', true),
        ('brand', true),
        ('large', dark),
      ]) {
        testWidgets('the premium $look', (tester) async {
          final app = await start(
            tester,
            dark: dark,
            api: designed(
              page({'type': 'title'}, cream),
              screens: {
                'system': {'look': look, 'image_url': photo},
              },
            ),
          );
          await go(tester, app, Paths.account);
          expect(find.byKey(ValueKey('system-screen-account-$look')), findsOne);
          lightIcons(tester, light);
        });
      }

      for (final (name, main, light) in [
        ('navy', navy, true),
        ('yellow', yellow, false),
      ]) {
        testWidgets('the cover in the main colour, $name', (tester) async {
          final app = await start(
            tester,
            dark: dark,
            api: designed(
              page({'type': 'title'}, cream),
              main: main,
              screens: {
                'account_menu': {'header': 'cover', 'items': <Object>[]},
              },
            ),
          );
          await go(tester, app, Paths.account);
          expect(find.byKey(const ValueKey('account-cover')), findsOne);
          lightIcons(tester, light);
        });
      }
    });

    group('sign-in, the code and a new account, $mode', () {
      for (final (style, main, light) in [
        ('photo', navy, true),
        ('card', navy, true),
        ('premium', navy, true),
        ('band', navy, true),
        ('band', yellow, false),
        ('minimal', navy, dark),
      ]) {
        final name = main == yellow ? '$style, yellow' : style;
        testWidgets('$name: sign-in', (tester) async {
          final app = await start(
            tester,
            dark: dark,
            signedIn: false,
            api: designed(
              page({'type': 'title'}, cream),
              main: main,
              screens: {
                'sign_in': {
                  'style': style,
                  'image_url': photo,
                  'title': {'en': 'Welcome'},
                },
              },
            ),
          );
          await go(tester, app, '/sign-in');
          lightIcons(tester, light);
        });

        testWidgets('$name: the code', (tester) async {
          await start(
            tester,
            dark: dark,
            api: designed(page({'type': 'title'}, cream), main: main),
          );
          await _over(
            tester,
            AuthLookFrame(
              look: AuthOwnLook(
                SignInLookStyle.values.byName(style),
                imageUrl: photo,
              ),
              title: 'The code',
              child: const SizedBox(height: 1200),
            ),
          );
          lightIcons(tester, light);
          if (style != 'card') return;
          // Its card under the clock once a long form scrolls.
          await scroll(tester, 700);
          lightIcons(tester, dark, 'the card under the clock');
        });
      }
    });

    group('a lesson and its video, $mode', () {
      for (final (name, screens, light) in [
        ("the app's own", <String, dynamic>{}, true),
        (
          "the premium academy's",
          {
            'looks': {'lesson': 'premium'},
          },
          true,
        ),
        (
          "Studio's cinema",
          {
            'courses': {'look': 'cinema'},
          },
          true,
        ),
        (
          "Studio's ledger",
          {
            'courses': {
              'look': 'cinema',
              'lesson': {'layout': 'ledger'},
            },
          },
          true,
        ),
        // Its video in a frame, on the page.
        (
          "Studio's ring",
          {
            'courses': {'look': 'ring'},
          },
          dark,
        ),
      ]) {
        testWidgets(name, (tester) async {
          final app = await start(
            tester,
            dark: dark,
            api: FakeApi(
              lesson: videoLessonJson(),
              config: {
                ...configJson(languages: languagesJson()),
                'screens': screens,
              },
            ),
          );
          await go(tester, app, '/lesson/107');
          expect(find.byType(LessonVideoPlayer), findsOne);
          lightIcons(tester, light);
        });
      }

      testWidgets('a video on a screen of its own', (tester) async {
        await start(tester, dark: dark);
        await _over(
          tester,
          const VideoScreen(
            url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
            title: 'The garden',
          ),
        );
        lightIcons(tester, true);
      });

      testWidgets("a lesson's page full screen", (tester) async {
        await start(tester, dark: dark);
        await _over(
          tester,
          const EmbedFullscreenScreen(
            args: EmbedFullscreenArgs(
              embed: Embed(
                placeholder: 'e1',
                src: 'https://exam.example.org/',
                provider: EmbedProvider.other,
              ),
              title: 'The exam',
            ),
          ),
        );
        lightIcons(tester, true);
      });
    });

    group('photos full screen, $mode', () {
      testWidgets("a gallery's", (tester) async {
        await start(tester, dark: dark);
        await _over(
          tester,
          const GalleryViewer(images: [GalleryImage(imageUrl: photo)]),
        );
        lightIcons(tester, true);
      });

      testWidgets("a review's", (tester) async {
        await start(tester, dark: dark);
        showReviewPhoto(tester.element(find.byType(Scaffold).first), photo);
        await TestApp.settle(tester);
        lightIcons(tester, true);
      });

      testWidgets("a story's", (tester) async {
        await start(
          tester,
          dark: dark,
          api: designed(
            page(
              {'type': 'title'},
              cream,
              first: {
                'id': 'st',
                'type': 'stories',
                'slides': [
                  {'image_url': photo, 'heading': 'Love'},
                ],
              },
            ),
          ),
        );
        await tester.tap(find.byKey(const ValueKey('studio-story-st-0')));
        await TestApp.settle(tester);
        expect(find.byKey(const ValueKey('studio-story-viewer-st')), findsOne);
        lightIcons(tester, true);
        // Its time stops with it.
        await tester.tap(find.byKey(const ValueKey('studio-story-close')));
        await TestApp.settle(tester);
      });
    });

    group('a photo at the top of a page, $mode', () {
      testWidgets("a product's, on the shop's own page for it", (tester) async {
        final api =
            FakeApi(
                config: {
                  ...configJson(
                    lms: null,
                    store: true,
                    languages: languagesJson(),
                  ),
                  'store': storeConfigJson(),
                },
              )
              ..navigation = {
                ...navigationJson(
                  tabs: [
                    navTabJson('home', 'Home', 'home', {
                      'type': 'page',
                      'page_slug': 'home',
                    }),
                    navTabJson('shop', 'Shop', 'grid_view', {
                      'type': 'screen',
                      'screen': 'search',
                    }),
                  ],
                ),
                'pages': [
                  {
                    'slug': 'product',
                    'title': 'Product page',
                    'updated_at': '2026-11-23T18:00:00Z',
                    'screen': 'product',
                  },
                ],
              }
              ..pages = {
                'home': appPageJson(blocks: []),
                'product': {
                  ...appPageJson(blocks: []),
                  'studio': page(
                    null,
                    cream,
                    first: {'id': 'photos', 'type': 'product_gallery'},
                  ),
                },
              };
        final app = await start(
          tester,
          dark: dark,
          type: AppType.store,
          api: api,
        );
        await go(tester, app, Paths.product(21));
        expect(find.byKey(const ValueKey('product-gallery-pager')), findsOne);
        lightIcons(tester, true);
        await scroll(tester, 700);
        lightIcons(tester, false, 'scrolled');
      });

      testWidgets("a market's shop, then its bar", (tester) async {
        final app = await start(
          tester,
          dark: dark,
          type: AppType.food,
          overrides: marketSampleOverrides,
        );
        await go(tester, app, Paths.marketVendor('fresh-basket'));
        lightIcons(tester, true);
        await scroll(tester, 500);
        lightIcons(tester, dark, 'folded');
      });

      testWidgets("a car's", (tester) async {
        final app = await start(
          tester,
          dark: dark,
          type: AppType.carShowroom,
          api:
              FakeApi(
                  config: {
                    ...configJson(lms: null, languages: languagesJson()),
                    'showroom': showroomConfigJson(
                      rentals: true,
                      testDrives: true,
                      sell: true,
                      finance: true,
                    ),
                  },
                )
                ..me = userJson()
                ..showroomHandler = showroomAnswer,
        );
        await go(tester, app, ShowroomPaths.car(1));
        lightIcons(tester, true);
        await scroll(tester, 600);
        lightIcons(tester, dark, 'scrolled');
      });

      for (final (name, location) in [
        ('where to', TravelPaths.explore),
        ("the flights'", TravelPaths.flights),
        ("a hotel's", TravelPaths.hotel(1)),
        ("a trip's", TravelPaths.trip(1)),
        ('the boarding passes', TravelPaths.passes(1)),
      ]) {
        testWidgets('a travel app: $name', (tester) async {
          final app = await start(
            tester,
            dark: dark,
            type: AppType.travel,
            api: travelFake(),
          );
          await go(tester, app, location);
          lightIcons(tester, true);
        });
      }
    });
  }
}

/// [screen] opened over the app.
Future<void> _over(WidgetTester tester, Widget screen) async {
  Navigator.of(
    tester.element(find.byType(Scaffold).first),
    rootNavigator: true,
  ).push(MaterialPageRoute<void>(builder: (_) => screen));
  await TestApp.settle(tester, 20);
}
