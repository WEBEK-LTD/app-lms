import 'package:flutter/widgets.dart';
import 'package:material_symbols_icons/symbols.dart';

import 'app_icons.dart';

/// Icons the dashboard can pick for tabs and buttons, by their Google
/// Material Symbols name (always drawn Rounded). Names outside this list
/// get [fallbackSymbol]: the icon font is tree-shaken, so only icons named
/// here ship with the app.
const symbolsByName = <String, IconData>{
  // Used in the app already.
  'home': AppIcons.home,
  'menu': Symbols.menu_rounded,
  'menu_book': AppIcons.courses,
  'play_circle': AppIcons.myCourses,
  'person': AppIcons.account,
  'notifications': AppIcons.notifications,
  'search': AppIcons.search,
  'tune': AppIcons.filters,
  'star': AppIcons.star,
  'check': AppIcons.check,
  'check_circle': AppIcons.checkCircle,
  'chevron_left': AppIcons.back,
  'chevron_right': AppIcons.forward,
  'favorite': AppIcons.favorite,
  'lock': AppIcons.lock,
  'schedule': AppIcons.schedule,
  'play_arrow': AppIcons.play,
  'language': AppIcons.web,
  'code': AppIcons.code,
  'workspace_premium': AppIcons.certificate,
  'fact_check': AppIcons.quizResults,
  'quiz': AppIcons.quiz,
  'receipt_long': AppIcons.orders,
  'help': AppIcons.help,
  'logout': AppIcons.logout,
  'dark_mode': AppIcons.appearance,
  'devices': AppIcons.devices,
  'live_tv': AppIcons.live,
  'article': AppIcons.article,
  'chat': AppIcons.chat,
  'inbox': AppIcons.empty,
  'shopping_cart': AppIcons.cart,
  'storefront': AppIcons.shop,
  'calendar_month': AppIcons.calendar,
  'redeem': AppIcons.gift,
  'sell': AppIcons.sale,
  'event_available': AppIcons.book,
  'event_note': AppIcons.appointments,
  'groups': AppIcons.staff,
  'fitness_center': AppIcons.fitness,
  'card_membership': AppIcons.membership,
  'location_on': AppIcons.location,
  // 130.9 The button that shows where the person is (Lamha A's map).
  'my_location': AppIcons.myLocation,
  'open_in_new': AppIcons.openInNew,
  'volunteer_activism': AppIcons.campaigns,
  'campaign': AppIcons.campaignUpdate,
  'settings': Symbols.settings_rounded,
  // Common choices for tabs and buttons.
  'account_circle': Symbols.account_circle_rounded,
  'apartment': Symbols.apartment_rounded,
  'apps': Symbols.apps_rounded,
  'arrow_forward': Symbols.arrow_forward_rounded,
  'bed': Symbols.bed_rounded,
  'bathtub': Symbols.bathtub_rounded,
  'bolt': Symbols.bolt_rounded,
  'bookmark': Symbols.bookmark_rounded,
  'business': Symbols.business_rounded,
  'call': Symbols.call_rounded,
  'card_giftcard': Symbols.card_giftcard_rounded,
  'category': Symbols.category_rounded,
  'chat_bubble': Symbols.chat_bubble_rounded,
  // 28 Events & tickets apps' My tickets tab.
  'confirmation_number': AppIcons.ticket,
  'cottage': Symbols.cottage_rounded,
  'dashboard': Symbols.dashboard_rounded,
  'description': Symbols.description_rounded,
  'domain': Symbols.domain_rounded,
  'emoji_events': Symbols.emoji_events_rounded,
  'event': Symbols.event_rounded,
  'explore': Symbols.explore_rounded,
  'forum': Symbols.forum_rounded,
  'grid_view': Symbols.grid_view_rounded,
  'handshake': Symbols.handshake_rounded,
  'house': Symbols.house_rounded,
  'info': Symbols.info_rounded,
  'inventory_2': Symbols.inventory_2_rounded,
  'key': Symbols.key_rounded,
  'lightbulb': Symbols.lightbulb_rounded,
  'link': Symbols.link_rounded,
  'list': Symbols.list_rounded,
  'local_offer': Symbols.local_offer_rounded,
  'local_shipping': Symbols.local_shipping_rounded,
  'location_city': Symbols.location_city_rounded,
  'mail': Symbols.mail_rounded,
  'map': Symbols.map_rounded,
  'newspaper': Symbols.newspaper_rounded,
  // 123 The premium academy's Blog tab.
  'auto_stories': Symbols.auto_stories_rounded,
  'percent': Symbols.percent_rounded,
  'phone': Symbols.phone_rounded,
  'photo_library': Symbols.photo_library_rounded,
  'public': Symbols.public_rounded,
  'real_estate_agent': Symbols.real_estate_agent_rounded,
  'school': Symbols.school_rounded,
  'send': Symbols.send_rounded,
  'shopping_bag': Symbols.shopping_bag_rounded,
  'square_foot': Symbols.square_foot_rounded,
  'support_agent': Symbols.support_agent_rounded,
  'travel_explore': Symbols.travel_explore_rounded,
  'trending_up': Symbols.trending_up_rounded,
  'videocam': Symbols.videocam_rounded,
  'villa': Symbols.villa_rounded,
  // 33 What quick links offer (platform/web/src/lib/pages/icons.ts).
  'checkroom': Symbols.checkroom_rounded,
  'child_care': Symbols.child_care_rounded,
  'content_cut': Symbols.content_cut_rounded,
  'directions': Symbols.directions_rounded,
  'grocery': Symbols.grocery_rounded,
  'home_work': Symbols.home_work_rounded,
  'payments': Symbols.payments_rounded,
  'photo_camera': Symbols.photo_camera_rounded,
  'restaurant_menu': Symbols.restaurant_menu_rounded,
  'spa': Symbols.spa_rounded,
  'stethoscope': Symbols.stethoscope_rounded,
  // 104 Delivery and courier companies.
  'package_2': Symbols.package_2_rounded,
  'two_wheeler': Symbols.two_wheeler_rounded,
  // 105.2 Ride hailing.
  'local_taxi': Symbols.local_taxi_rounded,
  // 113.7 The badges of points and badges.
  'task_alt': Symbols.task_alt_rounded,
  'route': Symbols.route_rounded,
  // 124.7 What Studio's demos draw (platform/web/src/lib/studio): the food
  // demo's dish, the ride demos' Ride tab and the call to action's arrow.
  'restaurant': Symbols.restaurant_rounded,
  'directions_car': Symbols.directions_car_rounded,
  'arrow_back': Symbols.arrow_back_rounded,
  // 128 Sofra Eats's photo hero: where it delivers, opening the list.
  'expand_more': Symbols.expand_more_rounded,
  // 128 What the premium ride demos draw: My rides, the saved places, the
  // car classes, and the greeting element's icon in Studio.
  'history': Symbols.history_rounded,
  'work': Symbols.work_rounded,
  'flight': Symbols.flight_rounded,
  'airline_seat_recline_extra': Symbols.airline_seat_recline_extra_rounded,
  'airport_shuttle': Symbols.airport_shuttle_rounded,
  'waving_hand': Symbols.waving_hand_rounded,
  // 128 Rawaq Academy's Teachers tab, and the school's day.
  'co_present': Symbols.co_present_rounded,
  'family_restroom': Symbols.family_restroom_rounded,
  // 126 Travel: its tabs (Stays, Flights, Trips) and the demo's buttons
  // ('flight' is above, with the ride demos).
  'luggage': Symbols.luggage_rounded,
  'flight_takeoff': Symbols.flight_takeoff_rounded,
  'hotel_class': Symbols.hotel_class_rounded,
  'airline_seat_recline_normal': Symbols.airline_seat_recline_normal_rounded,
  // 130.11 A trip's legs (the stay, the flight home) and its boarding pass;
  // the Signature looks' templates (a radar, a horizon).
  'hotel': Symbols.hotel_rounded,
  'flight_land': Symbols.flight_land_rounded,
  'qr_code_2': Symbols.qr_code_2_rounded,
  'radar': Symbols.radar_rounded,
  'landscape': Symbols.landscape_rounded,
  // 130.13–130.18 The Signature looks of the school and the academies: the
  // school bus, the forms to sign, a streak's flame, the live tab.
  'directions_bus': Symbols.directions_bus_rounded,
  'signature': Symbols.signature_rounded,
  'local_fire_department': Symbols.local_fire_department_rounded,
  'sensors': Symbols.sensors_rounded,
  'north_east': Symbols.north_east_rounded,
  // 258 Bedo Pro's program tiles: the arrow out of the tile.
  'arrow_outward': Symbols.arrow_outward_rounded,
  // 258 Bedo Pro's mock exam tag (Studio offered it, the app drew a stand-in).
  'timer': Symbols.timer_rounded,
  // 130.1–130.6 The food, marketplace and delivery Signature looks: a dish's
  // add button, the location button over a map and the barcode in a search.
  'add_circle': Symbols.add_circle_rounded,
  'add': Symbols.add_rounded,
  'barcode_scanner': Symbols.barcode_scanner_rounded,
  'radio_button_checked': Symbols.radio_button_checked_rounded,
  // end 130.1–130.6
  // 131 The card messages' occasions, and the flash sale.
  'cake': Symbols.cake_rounded,
  'celebration': Symbols.celebration_rounded,
  'healing': Symbols.healing_rounded,
  'sentiment_dissatisfied': Symbols.sentiment_dissatisfied_rounded,
  'local_florist': Symbols.local_florist_rounded,
  'nights_stay': Symbols.nights_stay_rounded,
  // 131.20 Leqaa, the flower shop: its looks' delivery days and card.
  'wb_sunny': Symbols.wb_sunny_rounded,
  'edit_note': Symbols.edit_note_rounded,
  'diamond': Symbols.diamond_rounded,
  'yard': Symbols.yard_rounded,
  'pin_drop': Symbols.pin_drop_rounded,
  'verified': Symbols.verified_rounded,
  'visibility_off': Symbols.visibility_off_rounded,
  'format_quote': Symbols.format_quote_rounded,
  'auto_awesome': Symbols.auto_awesome_rounded,
  // 208 Lujain, the clothes shop: its looks, menu and sections.
  'straighten': AppIcons.sizeGuide,
  'sync': AppIcons.exchange,
  'apparel': Symbols.apparel_rounded,
  'menu_open': Symbols.menu_open_rounded,
  'table_chart': Symbols.table_chart_rounded,
  'view_list': Symbols.view_list_rounded,
  'format_list_numbered': Symbols.format_list_numbered_rounded,
  'new_releases': Symbols.new_releases_rounded,
  // 211 The electronics, mobiles and computers shops: their looks and parts.
  'smartphone': Symbols.smartphone_rounded,
  'phone_iphone': Symbols.phone_iphone_rounded,
  'laptop': Symbols.laptop_rounded,
  'laptop_mac': Symbols.laptop_mac_rounded,
  'computer': Symbols.computer_rounded,
  'desktop_windows': AppIcons.pcCase,
  'tablet_mac': Symbols.tablet_mac_rounded,
  'headphones': Symbols.headphones_rounded,
  'watch': Symbols.watch_rounded,
  'tv': Symbols.tv_rounded,
  'monitor': Symbols.monitor_rounded,
  'sports_esports': Symbols.sports_esports_rounded,
  'videogame_asset': AppIcons.pcGpu,
  'keyboard': Symbols.keyboard_rounded,
  'mouse': Symbols.mouse_rounded,
  'memory': AppIcons.pcCpu,
  'memory_alt': AppIcons.pcRam,
  'developer_board': AppIcons.pcBoard,
  'hard_drive': AppIcons.pcStorage,
  'mode_fan': AppIcons.pcCooler,
  'power': AppIcons.pcPsu,
  'construction': AppIcons.pcBuilder,
  'compare_arrows': AppIcons.compare,
  'currency_exchange': AppIcons.tradeIn,
  'swap_horiz': Symbols.swap_horiz_rounded,
  'list_alt': AppIcons.specs,
  'battery_full': Symbols.battery_full_rounded,
  'verified_user': Symbols.verified_user_rounded,
  'shield': Symbols.shield_rounded,
  'build': Symbols.build_rounded,
  'handyman': Symbols.handyman_rounded,
  'credit_card': Symbols.credit_card_rounded,
  'speed': Symbols.speed_rounded,
  'cable': Symbols.cable_rounded,
  'photo_camera_back': Symbols.photo_camera_back_rounded,
  'filter_list': Symbols.filter_list_rounded,
  // 258 C Bedo Pro's account entries.
  'contrast': Symbols.contrast_rounded,
  'shield_lock': Symbols.shield_lock_rounded,
  'gavel': Symbols.gavel_rounded,
  'badge': Symbols.badge_rounded,
  'translate': Symbols.translate_rounded,
  // 260 A car showroom's.
  'car_rental': Symbols.car_rental_rounded,
  'garage': Symbols.garage_rounded,
  'electric_car': Symbols.electric_car_rounded,
  'local_gas_station': Symbols.local_gas_station_rounded,
  'car_repair': Symbols.car_repair_rounded,
};

/// Shown for a name the app doesn't have.
const fallbackSymbol = Symbols.apps_rounded;

/// The icon for a Material Symbols name such as `home` or `home_rounded`.
IconData symbolByName(String? name) {
  if (name == null) return fallbackSymbol;
  var key = name.trim().toLowerCase().replaceAll(RegExp(r'[\s-]+'), '_');
  for (final suffix in ['_rounded', '_outlined', '_sharp']) {
    if (key.endsWith(suffix)) {
      key = key.substring(0, key.length - suffix.length);
    }
  }
  return symbolsByName[key] ?? fallbackSymbol;
}
