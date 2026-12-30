import 'json.dart';

/// 315 The website's pages that open inside the app, signed in: the
/// dashboard's for an app (`GET /apps/{app_id}/pages`), and the admin's for
/// Yallapp's own team (`GET /staff/pages`).
class WebPageGroup {
  const WebPageGroup(this.label, this.items);

  factory WebPageGroup.fromJson(Json json) => WebPageGroup(
    optStr(json, 'label'),
    listOf(json, 'items', WebPageLink.fromJson),
  );

  static List<WebPageGroup> listFrom(Json json) =>
      listOf(json, 'groups', WebPageGroup.fromJson);

  final String? label;
  final List<WebPageLink> items;
}

class WebPageLink {
  const WebPageLink({
    required this.label,
    required this.path,
    this.icon = '',
    this.count = 0,
    this.readOnly = false,
  });

  factory WebPageLink.fromJson(Json json) => WebPageLink(
    label: str(json, 'label'),
    path: str(json, 'path'),
    icon: str(json, 'icon'),
    count: integer(json, 'count'),
    readOnly: boolean(json, 'read_only'),
  );

  final String label;
  final String path;
  final String icon;

  /// What waits there.
  final int count;

  /// The person's role reads it and changes nothing there.
  final bool readOnly;
}

/// How the app's web view opens a page: the ticket goes in a header, once.
class WebPageTicket {
  const WebPageTicket(this.url, this.ticket);

  factory WebPageTicket.fromJson(Json json) =>
      WebPageTicket(str(json, 'url'), str(json, 'ticket'));

  static const header = 'x-yallapp-ticket';

  final String url;
  final String ticket;
}
