import 'dart:convert';

import 'http_owner_api.dart';
import 'json.dart';
import 'models.dart';
import 'staff_models.dart';
import 'web_page_models.dart';

/// 301 The team's side of the Owner API (`/staff/…`).
abstract class StaffApi {
  Future<Session> refresh(String refreshToken);
  Future<void> signOut();
  Future<StaffMe> me();
  Future<StaffMe> setLanguage(String? language);
  Future<List<Device>> devices();
  Future<void> signOutDevice(String id);
  Future<void> setPushToken(String token);
  Future<StaffPushSettings> pushSettings();

  /// Only what is given changes. [quiet]: from and to, or null for none.
  Future<StaffPushSettings> setPushSettings({
    Map<String, bool>? kinds,
    Set<String>? muted,
    ({String from, String to})? Function()? quiet,
    String? timeZone,
  });

  Future<StaffHome> home();
  Future<Paged<StaffClient>> clients({
    int page = 1,
    String? query,
    String? group,
  });
  Future<StaffClientDetail> client(String id);
  Future<Paged<StaffPayment>> payments({int page = 1, String? status});
  Future<List<StaffBuild>> builds({String? status});
  Future<void> closeBuild(String id);
  Future<List<StaffPublishing>> publishing({bool live = false});
  Future<StaffPublishing> publishingOf(String appId);
  Future<StaffPublishing> setPublishingNotes(String appId, String notes);
  Future<({List<StaffAlert> open, List<StaffAlert> closed})> alerts();
  Future<void> closeAlert(String id);
  Future<List<StaffCall>> calls();
  Future<List<StaffCall>> answerCall(
    int id,
    String op, {
    String? date,
    String? time,
  });

  /// 315 Who signed their contract and who didn't.
  Future<Paged<StaffContract>> contracts({int page = 1, String? state});
  Future<List<StaffReview>> reviews();
  Future<List<StaffReview>> hideReview(String id, {required bool hidden});

  /// 315 Every page of the admin, and a ticket that opens one in the app.
  Future<List<WebPageGroup>> adminPages();
  Future<WebPageTicket> openAdminPage(String path);

  Future<Mailboxes> mailboxes();
  Future<ManagedMailboxes> managedMailboxes();
  Future<Mailbox> mailbox(String id);
  Future<MailboxTest> testMailbox(Json values);

  /// Throws an `ApiException` with `mailbox_refused` when its servers did.
  Future<Mailbox> addMailbox(Json values);
  Future<Mailbox> changeMailbox(String id, Json values);
  Future<ManagedMailboxes> setMailboxPeople(String id, List<String> people);
  Future<void> removeMailbox(String id);
  Future<Mailboxes> checkMail({String? mailboxId});
  Future<Paged<MailThread>> threads({
    int page = 1,
    String? mailboxId,
    MailFolder folder = MailFolder.inbox,
    bool unread = false,
    bool mine = false,
    String? query,
  });
  Future<MailConversation> thread(String id);
  Future<List<StaffPerson>> threadPeople(String id);
  Future<void> markRead(String threadId, {bool seen = true});
  Future<void> moveThread(String threadId, MailFolder to);
  Future<MailConversation> assign(String threadId, String? userId);
  Future<({String html, int blockedImages})> messageHtml(
    String messageId, {
    bool images = false,
  });

  /// An address the phone's browser opens the attachment with, for 5 minutes.
  Future<String> attachmentLink(String messageId, String part);
  Future<({String threadId, String messageId})> send(OutgoingMail mail);
  Future<List<MailDraft>> drafts();
  Future<void> saveDraft(
    String id, {
    String? mailboxId,
    String? threadId,
    List<String> to = const [],
    List<String> cc = const [],
    List<String> bcc = const [],
    String subject = '',
    String text = '',
  });
  Future<void> deleteDraft(String id);
  Future<List<MailTemplate>> templates();
  Future<List<MailTemplate>> saveTemplate(String? id, String name, String text);
  Future<void> deleteTemplate(String id);
}

class HttpStaffApi implements StaffApi {
  /// [http]: a client of its own, with the team's tokens (never the owner's).
  HttpStaffApi(this._http);

  final HttpOwnerApi _http;

  @override
  Future<Paged<StaffContract>> contracts({int page = 1, String? state}) async =>
      Paged.fromJson(
        await _ask('GET', 'contracts', query: {'page': page, 'state': ?state}),
        StaffContract.fromJson,
      );

  @override
  Future<List<WebPageGroup>> adminPages() async =>
      WebPageGroup.listFrom(await _ask('GET', 'pages'));

  @override
  Future<WebPageTicket> openAdminPage(String path) async =>
      WebPageTicket.fromJson(
        await _ask('POST', 'pages/open', body: {'path': path}),
      );

  Future<Json> _ask(
    String method,
    String path, {
    Object? body,
    Map<String, dynamic>? query,
    bool public = false,
  }) => _http.ask(
    method,
    '/staff/$path',
    body: body ?? (method == 'POST' ? const <String, dynamic>{} : null),
    query: query,
    public: public,
  );

  static String _id(String id) => Uri.encodeComponent(id);

  @override
  Future<Session> refresh(String refreshToken) async => Session.fromJson(
    await _ask(
      'POST',
      'refresh',
      body: {'refresh_token': refreshToken},
      public: true,
    ),
  );
  @override
  Future<void> signOut() => _ask('POST', 'sign-out');
  @override
  Future<StaffMe> me() async => StaffMe.fromJson(await _ask('GET', 'me'));
  @override
  Future<StaffMe> setLanguage(String? language) async => StaffMe.fromJson(
    await _ask('PUT', 'language', body: {'language': language}),
  );
  @override
  Future<List<Device>> devices() async =>
      listOf(await _ask('GET', 'devices'), 'items', Device.fromJson);
  @override
  Future<void> signOutDevice(String id) => _ask('DELETE', 'devices/${_id(id)}');
  @override
  Future<void> setPushToken(String token) =>
      _ask('PUT', 'push-token', body: {'token': token, 'provider': 'fcm'});
  @override
  Future<StaffPushSettings> pushSettings() async =>
      StaffPushSettings.fromJson(await _ask('GET', 'push-settings'));
  @override
  Future<StaffPushSettings> setPushSettings({
    Map<String, bool>? kinds,
    Set<String>? muted,
    ({String from, String to})? Function()? quiet,
    String? timeZone,
  }) async {
    final hours = quiet?.call();
    return StaffPushSettings.fromJson(
      await _ask(
        'PUT',
        'push-settings',
        body: {
          'kinds': ?kinds,
          'muted_mailboxes': ?muted?.toList(),
          if (quiet != null)
            'quiet': hours == null
                ? null
                : {'from': hours.from, 'to': hours.to},
          'time_zone': ?timeZone,
        },
      ),
    );
  }

  @override
  Future<StaffHome> home() async =>
      StaffHome.fromJson(await _ask('GET', 'home'));
  @override
  Future<Paged<StaffClient>> clients({
    int page = 1,
    String? query,
    String? group,
  }) async => Paged.fromJson(
    await _ask(
      'GET',
      'clients',
      query: {'page': page, 'q': query, 'group': group},
    ),
    StaffClient.fromJson,
  );
  @override
  Future<StaffClientDetail> client(String id) async =>
      StaffClientDetail.fromJson(await _ask('GET', 'clients/${_id(id)}'));
  @override
  Future<Paged<StaffPayment>> payments({int page = 1, String? status}) async =>
      Paged.fromJson(
        await _ask('GET', 'payments', query: {'page': page, 'status': status}),
        StaffPayment.fromJson,
      );
  @override
  Future<List<StaffBuild>> builds({String? status}) async => listOf(
    await _ask('GET', 'builds', query: {'status': status}),
    'items',
    StaffBuild.fromJson,
  );
  @override
  Future<void> closeBuild(String id) => _ask('POST', 'builds/${_id(id)}/close');
  @override
  Future<List<StaffPublishing>> publishing({bool live = false}) async => listOf(
    await _ask('GET', 'publishing', query: {'show': live ? 'live' : 'open'}),
    'items',
    StaffPublishing.fromJson,
  );
  @override
  Future<StaffPublishing> publishingOf(String appId) async =>
      StaffPublishing.fromJson(await _ask('GET', 'publishing/${_id(appId)}'));
  @override
  Future<StaffPublishing> setPublishingNotes(
    String appId,
    String notes,
  ) async => StaffPublishing.fromJson(
    await _ask('PUT', 'publishing/${_id(appId)}/notes', body: {'notes': notes}),
  );
  @override
  Future<({List<StaffAlert> open, List<StaffAlert> closed})> alerts() async {
    final json = await _ask('GET', 'alerts');
    return (
      open: listOf(json, 'open', StaffAlert.fromJson),
      closed: listOf(json, 'closed', StaffAlert.fromJson),
    );
  }

  @override
  Future<void> closeAlert(String id) => _ask('POST', 'alerts/${_id(id)}/done');
  @override
  Future<List<StaffCall>> calls() async =>
      listOf(await _ask('GET', 'calls'), 'items', StaffCall.fromJson);
  @override
  Future<List<StaffCall>> answerCall(
    int id,
    String op, {
    String? date,
    String? time,
  }) async => listOf(
    await _ask(
      'POST',
      'calls/$id',
      body: {'op': op, 'date': ?date, 'time': ?time},
    ),
    'items',
    StaffCall.fromJson,
  );
  @override
  Future<List<StaffReview>> reviews() async =>
      listOf(await _ask('GET', 'reviews'), 'items', StaffReview.fromJson);
  @override
  Future<List<StaffReview>> hideReview(
    String id, {
    required bool hidden,
  }) async => listOf(
    await _ask('PUT', 'reviews/${_id(id)}', body: {'hidden': hidden}),
    'items',
    StaffReview.fromJson,
  );

  @override
  Future<Mailboxes> mailboxes() async =>
      Mailboxes.fromJson(await _ask('GET', 'mail/mailboxes'));
  @override
  Future<ManagedMailboxes> managedMailboxes() async =>
      ManagedMailboxes.fromJson(await _ask('GET', 'mail/manage'));
  @override
  Future<Mailbox> mailbox(String id) async =>
      Mailbox.fromJson(await _ask('GET', 'mail/mailboxes/${_id(id)}'));
  @override
  Future<MailboxTest> testMailbox(Json values) async =>
      MailboxTest.fromJson(await _ask('POST', 'mail/test', body: values));
  @override
  Future<Mailbox> addMailbox(Json values) async =>
      Mailbox.fromJson(await _ask('POST', 'mail/mailboxes', body: values));
  @override
  Future<Mailbox> changeMailbox(String id, Json values) async =>
      Mailbox.fromJson(
        await _ask('PATCH', 'mail/mailboxes/${_id(id)}', body: values),
      );
  @override
  Future<ManagedMailboxes> setMailboxPeople(
    String id,
    List<String> people,
  ) async => ManagedMailboxes.fromJson(
    await _ask(
      'PUT',
      'mail/mailboxes/${_id(id)}/people',
      body: {'people': people},
    ),
  );
  @override
  Future<void> removeMailbox(String id) =>
      _ask('DELETE', 'mail/mailboxes/${_id(id)}');
  @override
  Future<Mailboxes> checkMail({String? mailboxId}) async => Mailboxes.fromJson(
    await _ask('POST', 'mail/check', body: {'mailbox_id': ?mailboxId}),
  );
  @override
  Future<Paged<MailThread>> threads({
    int page = 1,
    String? mailboxId,
    MailFolder folder = MailFolder.inbox,
    bool unread = false,
    bool mine = false,
    String? query,
  }) async => Paged.fromJson(
    await _ask(
      'GET',
      'mail/threads',
      query: {
        'page': page,
        'mailbox_id': mailboxId,
        'folder': folder.name,
        'unread': unread ? '1' : null,
        'mine': mine ? '1' : null,
        'q': query == null || query.isEmpty ? null : query,
      },
    ),
    MailThread.fromJson,
  );
  @override
  Future<MailConversation> thread(String id) async =>
      MailConversation.fromJson(await _ask('GET', 'mail/threads/${_id(id)}'));
  @override
  Future<List<StaffPerson>> threadPeople(String id) async => listOf(
    await _ask('GET', 'mail/threads/${_id(id)}/people'),
    'items',
    StaffPerson.fromJson,
  );
  @override
  Future<void> markRead(String threadId, {bool seen = true}) =>
      _ask('POST', 'mail/threads/${_id(threadId)}/read', body: {'seen': seen});
  @override
  Future<void> moveThread(String threadId, MailFolder to) =>
      _ask('POST', 'mail/threads/${_id(threadId)}/move', body: {'to': to.name});
  @override
  Future<MailConversation> assign(String threadId, String? userId) async =>
      MailConversation.fromJson(
        await _ask(
          'PUT',
          'mail/threads/${_id(threadId)}/assign',
          body: {'user_id': userId},
        ),
      );
  @override
  Future<({String html, int blockedImages})> messageHtml(
    String messageId, {
    bool images = false,
  }) async {
    final json = await _ask(
      'GET',
      'mail/messages/${_id(messageId)}/html',
      query: {'images': images ? '1' : null},
    );
    return (
      html: str(json, 'html'),
      blockedImages: integer(json, 'blocked_images'),
    );
  }

  @override
  Future<String> attachmentLink(String messageId, String part) async => str(
    await _ask(
      'GET',
      'mail/messages/${_id(messageId)}/attachments/${_id(part)}/link',
    ),
    'url',
  );
  @override
  Future<({String threadId, String messageId})> send(OutgoingMail mail) async {
    final json = await _ask(
      'POST',
      'mail/send',
      body: {
        'send_key': mail.sendKey,
        'mailbox_id': ?mail.mailboxId,
        'thread_id': ?mail.threadId,
        'reply_to': ?mail.replyTo,
        if (mail.threadId != null) 'seen_ids': mail.seenIds,
        if (mail.force) 'force': true,
        'forward_of': ?mail.forwardOf,
        if (mail.forwardOf != null)
          'forward_attachments': mail.forwardAttachments,
        'draft_id': ?mail.draftId,
        'to': mail.to,
        'cc': mail.cc,
        'bcc': mail.bcc,
        'subject': mail.subject,
        'text': mail.text,
        'files': [
          for (final f in mail.files)
            {'name': f.name, 'type': f.type, 'content': base64Encode(f.bytes)},
        ],
      },
    );
    return (
      threadId: str(json, 'thread_id'),
      messageId: str(json, 'message_id'),
    );
  }

  @override
  Future<List<MailDraft>> drafts() async =>
      listOf(await _ask('GET', 'mail/drafts'), 'items', MailDraft.fromJson);
  @override
  Future<void> saveDraft(
    String id, {
    String? mailboxId,
    String? threadId,
    List<String> to = const [],
    List<String> cc = const [],
    List<String> bcc = const [],
    String subject = '',
    String text = '',
  }) => _ask(
    'PUT',
    'mail/drafts/${_id(id)}',
    body: {
      'mailbox_id': ?mailboxId,
      'thread_id': ?threadId,
      'to': to,
      'cc': cc,
      'bcc': bcc,
      'subject': subject,
      'text': text,
    },
  );
  @override
  Future<void> deleteDraft(String id) =>
      _ask('DELETE', 'mail/drafts/${_id(id)}');
  @override
  Future<List<MailTemplate>> templates() async => listOf(
    await _ask('GET', 'mail/templates'),
    'items',
    MailTemplate.fromJson,
  );
  @override
  Future<List<MailTemplate>> saveTemplate(
    String? id,
    String name,
    String text,
  ) async => listOf(
    await _ask(
      id == null ? 'POST' : 'PUT',
      id == null ? 'mail/templates' : 'mail/templates/${_id(id)}',
      body: {'name': name, 'text': text},
    ),
    'items',
    MailTemplate.fromJson,
  );
  @override
  Future<void> deleteTemplate(String id) =>
      _ask('DELETE', 'mail/templates/${_id(id)}');
}
