import 'package:material_symbols_icons/symbols.dart';

/// 331 Where the home services company's screens are.
abstract final class HsPaths {
  static const home = '/home-services';
  static const orders = '/service-requests';
  static const work = '/service-work';
  static const jobs = '/service-jobs';
  static const earnings = '/service-earnings';

  /// The home with a service's question open over it.
  static String ask(Object service) => '$home?service=$service';

  static const address = '/service-address';
  static const send = '/home-service/send';
  static String order(int id) => '/home-service/request/$id';
  static String messages(int id) => '/home-service/request/$id/messages';
  static const join = '/home-service/join';
  static const me = '/home-service/me';
  static const area = '/home-service/area';
  static String job(int id) => '/home-service/job/$id';
}

abstract final class HsIcons {
  static const tools = Symbols.build_rounded;
  static const requests = Symbols.receipt_long_rounded;
  static const place = Symbols.location_on_rounded;
  static const star = Symbols.star_rounded;
  static const photo = Symbols.photo_camera_rounded;
  static const close = Symbols.close_rounded;
  static const check = Symbols.check_rounded;
  static const call = Symbols.call_rounded;
  static const message = Symbols.chat_bubble_rounded;
  static const send = Symbols.send_rounded;
  static const search = Symbols.search_rounded;
  static const me = Symbols.my_location_rounded;
  static const shield = Symbols.verified_user_rounded;
  static const time = Symbols.schedule_rounded;
  static const pay = Symbols.payments_rounded;
  static const more = Symbols.expand_more_rounded;
  static const way = Symbols.navigation_rounded;
  static const wallet = Symbols.account_balance_wallet_rounded;
  static const jobs = Symbols.assignment_rounded;
  static const area = Symbols.radar_rounded;
  static const paper = Symbols.badge_rounded;
  static const report = Symbols.report_rounded;
}
