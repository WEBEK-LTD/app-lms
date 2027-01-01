import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/api_exception.dart';
import 'package:yallapp_business/core/api/fake_owner_api.dart';
import 'package:yallapp_business/core/api/fake_staff_api.dart';
import 'package:yallapp_business/core/api/staff_models.dart';
import 'package:yallapp_business/core/routing/paths.dart';
import 'package:yallapp_business/core/services/push.dart';
import 'package:yallapp_business/core/session.dart';
import 'package:yallapp_business/core/theme/icons.dart';
import 'package:yallapp_business/core/widgets/l10n.dart';

import 'package:yallapp_business/features/staff/compose_screen.dart';

import '../support/nav.dart';
import '../support/test_app.dart';

/// 301 The side of Yallapp's own team.
void main() {
  TestApp teamOnly({String role = 'owner', String language = 'en'}) => TestApp(
    signedIn: false,
    team: true,
    staff: FakeStaffApi(role: role),
    language: language,
  );

  Future<void> signIn(WidgetTester tester) async {
    await tester.enterText(
      find.byType(TextField).at(0),
      FakeStaffApi.demoEmail,
    );
    await tester.enterText(
      find.byType(TextField).at(1),
      FakeOwnerApi.demoPassword,
    );
    await tapOn(tester, find.widgetWithText(FilledButton, 'Sign in'));
  }

  /// Taps something further down (or up) a long form.
  Future<void> reach(
    WidgetTester tester,
    Finder what, {
    double by = 150,
  }) async {
    await tester.scrollUntilVisible(
      what,
      by,
      scrollable: find.byType(Scrollable).first,
    );
    await settle(tester, 3);
  }

  Future<void> tapFar(
    WidgetTester tester,
    Finder what, {
    double by = 150,
  }) async {
    await reach(tester, what, by: by);
    await tapOn(tester, what);
  }

  group('signing in', () {
    testWidgets('someone of the team with no app opens on the team side', (
      tester,
    ) async {
      final app = TestApp(
        api: FakeOwnerApi()..staffOnly = true,
        signedIn: false,
      );
      await app.pump(tester);
      await signIn(tester);
      expect(app.container.read(sessionProvider), isA<TeamSide>());
      expect(find.text('Waiting for the team'), findsOneWidget);
      // Nothing of an owner's app was asked for.
      expect(app.api.calls, isNot(contains('me')));
      await go(tester, app, TeamPaths.more);
      expect(find.text('My own app'), findsNothing);
      // An owner's screens aren't there for them.
      await go(tester, app, Paths.orders);
      expect(find.text('Waiting for the team'), findsOneWidget);
    });

    testWidgets('someone with an app too changes between the two', (
      tester,
    ) async {
      final app = TestApp(signedIn: false);
      await app.pump(tester);
      await signIn(tester);
      expect(app.container.read(sessionProvider), isA<TeamSide>());
      await go(tester, app, TeamPaths.more);
      await tapOn(tester, find.text('My own app'));
      expect(app.container.read(sessionProvider), isA<SignedIn>());
      await go(tester, app, Paths.apps);
      app.container
          .read(selectedAppProvider.notifier)
          .select(FakeOwnerApi.restaurantId);
      await go(tester, app, Paths.more);
      await tapOn(tester, find.text('Yallapp team'));
      expect(app.container.read(sessionProvider), isA<TeamSide>());
      expect(find.text('Waiting for the team'), findsOneWidget);
    });

    testWidgets('an owner never sees the team side', (tester) async {
      final app = TestApp();
      await app.pump(tester);
      await go(tester, app, Paths.more);
      expect(find.text('Yallapp team'), findsNothing);
      await go(tester, app, TeamPaths.home);
      expect(app.container.read(sessionProvider), isA<SignedIn>());
      expect(find.text('Waiting for the team'), findsNothing);
      expect(app.staff.called, isEmpty);
    });

    testWidgets('taken off the team, only that side ends', (tester) async {
      final app = TestApp(
        team: true,
        preferences: const {'yb.team_side': true},
      );
      app.staff.failures['me'] = const ApiException(
        code: 'unauthorized',
        statusCode: 401,
      );
      await app.pump(tester);
      expect(app.container.read(sessionProvider), isA<SignedIn>());
      expect(app.teamTokens.session, isNull);
    });

    testWidgets('signing out ends both', (tester) async {
      final app = TestApp(team: true);
      await app.pump(tester);
      unawaited(app.container.read(sessionProvider.notifier).signOut());
      await settle(tester);
      expect(app.staff.called, contains('signOut'));
      expect(app.teamTokens.session, isNull);
      expect(app.container.read(sessionProvider), isA<SignedOut>());
    });
  });

  group('what is happening', () {
    testWidgets('home: the numbers, what waits, the news', (tester) async {
      final app = teamOnly();
      await app.pump(tester);
      expect(find.text('Paid today'), findsOneWidget);
      expect(find.text('Calls to confirm'), findsOneWidget);
      await tapOn(tester, find.text('Calls to confirm'));
      expect(find.textContaining('Burger Lab'), findsWidgets);
      await tapOn(tester, find.text('Confirm'));
      expect(app.staff.called, contains('answerCall'));
      expect(app.staff.callList.single.status, 'confirmed');
    });

    testWidgets('clients: searched, by state, and one of them', (tester) async {
      final app = teamOnly();
      await app.pump(tester);
      await go(tester, app, TeamPaths.clients);
      await tapOn(tester, find.textContaining('Burger Lab'));
      expect(find.textContaining('Prefers calls after 14:00.'), findsOneWidget);
    });

    testWidgets('a stopped build is closed by who may', (tester) async {
      final app = teamOnly();
      await app.pump(tester);
      await push(tester, app, TeamPaths.builds());
      await tapOn(tester, find.text('Mark as not finished'));
      await tapOn(tester, find.text('Mark as not finished').last);
      expect(app.staff.called, contains('closeBuild'));
      expect(app.staff.buildList.first.status, 'failed');
    });

    testWidgets('a viewer sees and changes nothing', (tester) async {
      final app = teamOnly(role: 'viewer');
      await app.pump(tester);
      await push(tester, app, TeamPaths.builds());
      expect(find.textContaining('Noor Academy'), findsWidgets);
      expect(find.text('Mark as not finished'), findsNothing);
      await go(tester, app, TeamPaths.mail);
      expect(find.text('New email'), findsNothing);
      await push(tester, app, TeamPaths.thread('c-1'));
      expect(find.text('Reply'), findsNothing);
      expect(app.staff.called, isNot(contains('markRead')));
    });

    testWidgets('every screen of the work opens', (tester) async {
      final app = teamOnly();
      await app.pump(tester);
      for (final path in [
        TeamPaths.work,
        TeamPaths.payments,
        TeamPaths.publishing,
        TeamPaths.publishingApp('p-1'),
        TeamPaths.alerts,
        TeamPaths.reviews,
        TeamPaths.devices,
        TeamPaths.notifications,
        TeamPaths.templates,
        TeamPaths.drafts,
        TeamPaths.mailboxes,
      ]) {
        await push(tester, app, path);
        expect(tester.takeException(), isNull, reason: path);
        expect(find.text('Try again'), findsNothing, reason: path);
      }
    });
  });

  group('email', () {
    testWidgets('the mailboxes together, one of them, unread, the search', (
      tester,
    ) async {
      final app = teamOnly();
      await app.pump(tester);
      await go(tester, app, TeamPaths.mail);
      expect(find.textContaining('Deniz Kaya'), findsOneWidget);
      expect(find.textContaining('منى الشافعي'), findsOneWidget);
      // Billing was refused by its server.
      expect(find.text('Fix'), findsOneWidget);
      final support = find.descendant(
        of: find.byType(ChoiceChip),
        matching: find.textContaining('Support'),
      );
      await tester.scrollUntilVisible(
        support,
        80,
        scrollable: find.byType(Scrollable).first,
      );
      await tapOn(tester, support);
      expect(find.textContaining('منى الشافعي'), findsNothing);
      expect(find.textContaining('Karim Hassan'), findsOneWidget);
      expect(find.text('Fix'), findsNothing);
      await tester.tap(find.byTooltip('Filter'));
      await settle(tester);
      await tester.tap(find.byType(CheckedPopupMenuItem<String>).first);
      await settle(tester);
      expect(find.textContaining('Karim Hassan'), findsNothing);
      await tapOn(tester, find.widgetWithText(InputChip, 'Unread'));
      await tester.tap(find.byIcon(AppIcons.search));
      await settle(tester);
      await tester.enterText(find.byType(TextField), 'delivery');
      await settle(tester);
      expect(find.textContaining('Karim Hassan'), findsOneWidget);
      expect(find.textContaining('Deniz Kaya'), findsNothing);
    });

    testWidgets('opened, it is read; answered, it goes once', (tester) async {
      final app = teamOnly();
      await app.pump(tester);
      await go(tester, app, TeamPaths.mail);
      await tapOn(tester, find.textContaining('Deniz Kaya'));
      expect(app.staff.called, contains('markRead'));
      expect(find.textContaining('Great, thank you!'), findsOneWidget);
      expect(find.textContaining('Sara Nabil'), findsWidgets);
      await tapOn(tester, find.text('Reply'));
      final fields = find.byType(TextField);
      expect(
        tester.widget<TextField>(fields.first).controller!.text,
        'deniz@academy.example',
      );
      await tester.enterText(fields.last, 'You are welcome.');
      // Typed text is kept.
      await settle(tester, 30);
      expect(app.staff.draftList.single.text, 'You are welcome.');
      app.staff.failures['send'] = const ApiException(
        code: 'mail_not_sent',
        message: 'The mail server did not take it.',
        statusCode: 502,
      );
      await tapOn(tester, find.text('Send'));
      expect(find.text('The mail server did not take it.'), findsOneWidget);
      app.staff.failures.clear();
      await tapOn(tester, find.text('Send'));
      final sent = app.staff.sent.single;
      expect(sent.threadId, 'c-2');
      expect(sent.to, ['deniz@academy.example']);
      expect(sent.subject, 'Re: Our app on the App Store');
      expect(sent.seenIds, ['c-2-0', 'c-2-1', 'c-2-2']);
      expect(app.staff.draftList, isEmpty);
      // Back on the conversation, with the answer.
      expect(find.textContaining('You are welcome.'), findsOneWidget);
    });

    testWidgets('someone answered first: read theirs, the draft waits', (
      tester,
    ) async {
      final app = teamOnly();
      app.staff.answersFirst = const StaffPerson('u-2', 'Sara Nabil');
      await app.pump(tester);
      await go(tester, app, TeamPaths.mail);
      await push(tester, app, TeamPaths.thread('c-1'));
      await tapOn(tester, find.text('Reply'));
      await tester.enterText(find.byType(TextField).last, 'Hello Mona');
      await tapOn(tester, find.text('Send'));
      expect(app.staff.sent, isEmpty);
      expect(find.byType(AlertDialog), findsOneWidget);
      await tapOn(
        tester,
        find.descendant(
          of: find.byType(AlertDialog),
          matching: find.byType(FilledButton),
        ),
      );
      expect(find.textContaining('Already answered.'), findsOneWidget);
      expect(find.text('Continue your answer'), findsOneWidget);
      await tapOn(tester, find.text('Continue your answer'));
      expect(find.text('Hello Mona'), findsOneWidget);
    });

    test('an answer to everyone never names the hidden copies', () {
      final box = FakeStaffApi().boxes.first;
      final ours = MailMessage(
        id: 'x',
        incoming: false,
        from: MailAddress(box.address),
        to: const [MailAddress('mona@flowers.example')],
        cc: const [MailAddress('seen@flowers.example')],
        bcc: const [MailAddress('hidden@company.example')],
        replyTo: const [],
        subject: '',
        text: '',
        rtl: false,
        html: false,
        cut: false,
        attachments: const [],
        at: DateTime(2026),
      );
      expect(ComposeStart.everyone(ours, box), [
        'mona@flowers.example',
        'seen@flowers.example',
      ]);
    });

    testWidgets('a wrong address is said before sending', (tester) async {
      final app = teamOnly();
      await app.pump(tester);
      await go(tester, app, TeamPaths.mail);
      await tapOn(tester, find.text('New email'));
      final fields = find.byType(TextField);
      await tester.enterText(fields.at(0), 'mona@flowers');
      await tester.enterText(fields.last, 'Hello');
      await tapOn(tester, find.text('Send'));
      expect(app.staff.called, isNot(contains('send')));
      expect(find.textContaining('mona@flowers'), findsWidgets);
    });

    testWidgets('archived, with Undo', (tester) async {
      final app = teamOnly();
      await app.pump(tester);
      await go(tester, app, TeamPaths.mail);
      await tester.drag(
        find.textContaining('Hosting news'),
        const Offset(380, 0),
      );
      await settle(tester);
      expect(find.textContaining('Hosting news'), findsNothing);
      await tester.tap(find.text('Undo'));
      await settle(tester);
      expect(find.textContaining('Hosting news'), findsOneWidget);
    });

    testWidgets('as designed: pictures only when asked for', (tester) async {
      final app = teamOnly();
      await app.pump(tester);
      await push(tester, app, TeamPaths.thread('c-3'));
      await tapOn(tester, find.textContaining('invoice-december.pdf'));
      expect(app.desk.opened.keys.single, contains('invoice-december.pdf'));
      await tapOn(tester, find.text('See as designed'));
      expect(find.byKey(const ValueKey('mail-page')), findsOneWidget);
      await tapOn(tester, find.text('Show pictures'));
      expect(find.text('Show pictures'), findsNothing);
      expect(app.staff.called.where((c) => c == 'messageHtml').length, 2);
    });
  });

  group('mailboxes', () {
    testWidgets('tested, connected, and given to who uses it', (tester) async {
      final app = teamOnly();
      await app.pump(tester);
      await push(tester, app, TeamPaths.newMailbox(personal: false));
      Finder field(String label) => find.widgetWithText(TextField, label);
      await tapOn(tester, find.widgetWithText(ChoiceChip, 'Gmail'));
      await tester.enterText(field('Email address'), 'sales@company.example');
      await tester.enterText(field('Password'), 'wrong');
      await tapFar(tester, find.text('Test connection'));
      expect(find.textContaining('refused the username'), findsOneWidget);
      // What was typed stays.
      await reach(tester, field('Password'), by: -150);
      await tester.enterText(field('Password'), 'an app password');
      await tapFar(
        tester,
        find.widgetWithText(CheckboxListTile, isolate('Sara Nabil')),
      );
      await tapFar(tester, find.widgetWithText(FilledButton, 'Connect'));
      final made = app.staff.boxes.last;
      expect(made.address, 'sales@company.example');
      expect(made.imapHost, 'imap.gmail.com');
      expect(made.smtpPort, 465);
      expect(app.staff.people[made.id], ['u-2']);
    });

    testWidgets('who uses one changes; others are left', (tester) async {
      final app = teamOnly();
      await app.pump(tester);
      await push(tester, app, TeamPaths.mailbox('m-2'));
      await tapFar(
        tester,
        find.widgetWithText(CheckboxListTile, isolate('Omar Fathy')),
      );
      await tapFar(tester, find.widgetWithText(FilledButton, 'Save'));
      expect(app.staff.people['m-2'], ['u-2']);
      expect(app.staff.boxes[1].address, 'support@company.example');
      expect(app.staff.boxes[1].colour, 0xFF2F6FE5);
    });

    testWidgets('someone else on the team adds only their own', (tester) async {
      final app = teamOnly(role: 'support');
      await app.pump(tester);
      await push(tester, app, TeamPaths.mailboxes);
      expect(find.text('Add a team mailbox'), findsNothing);
      expect(app.staff.called, isNot(contains('managedMailboxes')));
      await tapOn(tester, find.text('Sign in to a mailbox of yours'));
      expect(find.byType(CheckboxListTile), findsNothing);
    });
  });

  group('notifications', () {
    test('open what they are about', () {
      expect(teamPushLocation({'thread_id': 'x'}), TeamPaths.thread('x'));
      expect(teamPushLocation({'client_id': 'k'}), TeamPaths.client('k'));
      expect(teamPushLocation({'kind': 'new_client'}), TeamPaths.clients);
      expect(teamPushLocation({}), TeamPaths.home);
    });

    testWidgets('a new email opens its conversation from their own app', (
      tester,
    ) async {
      final phone = FakePush();
      final app = TestApp(
        team: true,
        push: phone,
        preferences: const {'yb.team_side': false},
      );
      await app.pump(tester);
      expect(app.staff.called, contains('setPushToken'));
      expect(app.container.read(sessionProvider), isA<SignedIn>());
      phone.openedController.add({
        'type': 'staff',
        'kind': 'mail',
        'thread_id': 'c-2',
      });
      await settle(tester);
      expect(app.container.read(sessionProvider), isA<TeamSide>());
      expect(find.textContaining('Great, thank you!'), findsOneWidget);
    });

    testWidgets('kinds, mailboxes and quiet hours', (tester) async {
      final app = teamOnly();
      await app.pump(tester);
      await push(tester, app, TeamPaths.notifications);
      await tapOn(tester, find.widgetWithText(SwitchListTile, 'Payments'));
      expect(app.staff.push.kinds['payment'], isFalse);
      await tapOn(tester, find.widgetWithText(SwitchListTile, 'Quiet hours'));
      expect(app.staff.push.quietFrom, '22:00');
    });
  });

  testWidgets('Arabic, small and large text: nothing overflows', (
    tester,
  ) async {
    final app = teamOnly(language: 'ar');
    tester.platformDispatcher.textScaleFactorTestValue = 1.5;
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
    await app.pump(tester, size: const Size(340, 640));
    for (final path in [
      TeamPaths.home,
      TeamPaths.mail,
      TeamPaths.clients,
      TeamPaths.work,
      TeamPaths.more,
    ]) {
      await go(tester, app, path);
      expect(tester.takeException(), isNull, reason: path);
    }
    for (final path in [
      TeamPaths.thread('c-2'),
      TeamPaths.compose,
      TeamPaths.mailboxes,
      TeamPaths.mailbox('m-3'),
      TeamPaths.client('k-3'),
    ]) {
      await push(tester, app, path);
      expect(tester.takeException(), isNull, reason: path);
    }
  });
}
