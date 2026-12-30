import 'package:flutter/widgets.dart';
import 'package:material_symbols_icons/symbols.dart';

/// Every icon the app uses: Google Material Symbols, Rounded style only.
abstract final class AppIcons {
  static const home = Symbols.home_rounded;

  /// 131.21 The petal chrome's floral line, Leqaa's flower.
  static const florist = Symbols.local_florist_rounded;

  // 162 Build your bouquet: its wrap, its card, and leaving one out.
  static const bouquetWrap = Symbols.featured_seasonal_and_gifts_rounded;
  static const bouquetCard = Symbols.mail_rounded;
  static const bouquetNone = Symbols.block_rounded;
  static const sideMenu = Symbols.menu_rounded;
  static const courses = Symbols.menu_book_rounded;
  static const myCourses = Symbols.play_circle_rounded;
  static const account = Symbols.person_rounded;
  static const notifications = Symbols.notifications_rounded;
  static const search = Symbols.search_rounded;
  static const filters = Symbols.tune_rounded;
  static const star = Symbols.star_rounded;
  static const check = Symbols.check_rounded;
  static const checkCircle = Symbols.check_circle_rounded;
  static const back = Symbols.chevron_left_rounded;
  static const forward = Symbols.chevron_right_rounded;
  static const favorite = Symbols.favorite_rounded;
  static const lock = Symbols.lock_rounded;
  static const schedule = Symbols.schedule_rounded;
  static const play = Symbols.play_arrow_rounded;
  static const pause = Symbols.pause_rounded;
  static const replay = Symbols.replay_rounded;
  // 73 Start a finished course again.
  static const restart = Symbols.restart_alt_rounded;
  static const playCircle = Symbols.play_circle_rounded;
  static const fullscreen = Symbols.fullscreen_rounded;
  static const fullscreenExit = Symbols.fullscreen_exit_rounded;
  static const back10 = Symbols.replay_10_rounded;
  static const forward10 = Symbols.forward_10_rounded;
  static const captions = Symbols.closed_caption_rounded;
  static const captionsOff = Symbols.closed_caption_disabled_rounded;
  static const close = Symbols.close_rounded;
  static const rotate = Symbols.screen_rotation_rounded;
  static const web = Symbols.language_rounded;

  /// 135.5 The currency prices also show in.
  static const currency = Symbols.currency_exchange_rounded;
  static const code = Symbols.code_rounded;
  static const copy = Symbols.content_copy_rounded;
  static const certificate = Symbols.workspace_premium_rounded;
  static const quizResults = Symbols.fact_check_rounded;
  static const quiz = Symbols.quiz_rounded;
  static const orders = Symbols.receipt_long_rounded;
  static const settings = Symbols.tune_rounded;
  static const help = Symbols.help_rounded;
  static const logout = Symbols.logout_rounded;
  static const appearance = Symbols.dark_mode_rounded;
  static const quality = Symbols.hd_rounded;
  static const autoplay = Symbols.autoplay_rounded;
  static const devices = Symbols.devices_rounded;

  /// 44 Settings › Share usage statistics.
  static const usageStats = Symbols.bar_chart_rounded;
  static const phoneAndroid = Symbols.smartphone_rounded;
  static const phoneIphone = Symbols.phone_iphone_rounded;
  static const delete = Symbols.delete_rounded;
  static const expand = Symbols.expand_more_rounded;
  static const edit = Symbols.edit_rounded;
  static const refresh = Symbols.refresh_rounded;
  static const offline = Symbols.wifi_off_rounded;
  static const maintenance = Symbols.construction_rounded;
  static const update = Symbols.system_update_rounded;
  static const unavailable = Symbols.block_rounded;
  // 13.5 A paused app, the owner's contact, an app taking no new members.
  static const paused = Symbols.pause_circle_rounded;
  static const mail = Symbols.mail_rounded;
  static const group = Symbols.group_rounded;
  static const error = Symbols.error_rounded;
  static const openInNew = Symbols.open_in_new_rounded;
  static const attachment = Symbols.attach_file_rounded;
  static const download = Symbols.download_rounded;
  // 45 Lessons saved for offline viewing.
  static const downloadDone = Symbols.download_done_rounded;
  static const downloading = Symbols.downloading_rounded;
  static const downloadOff = Symbols.file_download_off_rounded;
  static const storage = Symbols.hard_drive_rounded;
  static const wifi = Symbols.wifi_rounded;
  static const downloads = Symbols.download_for_offline_rounded;
  static const review = Symbols.auto_stories_rounded;
  static const assignment = Symbols.assignment_rounded;
  static const live = Symbols.live_tv_rounded;
  static const article = Symbols.article_rounded;
  static const chat = Symbols.chat_rounded;
  // 126 A trip (hotels and flights).
  static const trip = Symbols.luggage_rounded;
  static const empty = Symbols.inbox_rounded;
  static const speed = Symbols.speed_rounded;
  static const visibilityOff = Symbols.visibility_off_rounded;
  static const radioUnchecked = Symbols.radio_button_unchecked_rounded;
  static const radioChecked = Symbols.radio_button_checked_rounded;
  static const checkboxUnchecked = Symbols.check_box_outline_blank_rounded;
  static const checkboxChecked = Symbols.check_box_rounded;
  static const flag = Symbols.flag_rounded;
  static const timer = Symbols.timer_rounded;
  static const cart = Symbols.shopping_cart_rounded;

  /// 193 A product card's Add to cart.
  static const addToCart = Symbols.add_shopping_cart_rounded;

  /// App audit: a Studio page header's cart button, the bag the Studio
  /// editor draws (platform/web/src/components/studio/view.tsx).
  static const bag = Symbols.shopping_bag_rounded;

  /// App audit: a Studio page header's account button, as the editor draws it.
  static const accountCircle = Symbols.account_circle_rounded;
  static const shop = Symbols.storefront_rounded;
  static const add = Symbols.add_rounded;
  static const remove = Symbols.remove_rounded;
  static const calendar = Symbols.calendar_month_rounded;
  static const gift = Symbols.redeem_rounded;
  static const sort = Symbols.sort_rounded;
  static const sale = Symbols.sell_rounded;

  /// 113.1 A course bundle.
  static const bundle = Symbols.inventory_2_rounded;
  static const book = Symbols.event_available_rounded;
  static const appointments = Symbols.event_note_rounded;
  static const staff = Symbols.groups_rounded;
  static const location = Symbols.location_on_rounded;
  static const notes = Symbols.notes_rounded;
  static const image = Symbols.image_rounded;
  static const arrowForward = Symbols.arrow_forward_rounded;
  static const send = Symbols.send_rounded;
  static const level = Symbols.signal_cellular_alt_rounded;
  static const preview = Symbols.visibility_rounded;
  static const info = Symbols.info_rounded;
  // News & blog apps (23).
  static const newspaper = Symbols.newspaper_rounded;
  static const bookmark = Symbols.bookmark_rounded;
  static const share = Symbols.share_rounded;
  // 46
  static const crashReports = Symbols.bug_report_rounded;

  // 26 Restaurants and cafés.
  static const menu = Symbols.restaurant_menu_rounded;
  static const pickup = Symbols.takeout_dining_rounded;
  static const delivery = Symbols.delivery_dining_rounded;

  /// 80.4 A shipped order.
  static const shipping = Symbols.local_shipping_rounded;
  static const returnOrder = Symbols.assignment_return_rounded;
  static const loyalty = Symbols.loyalty_rounded;
  static const preparing = Symbols.skillet_rounded;
  static const ready = Symbols.room_service_rounded;
  static const closed = Symbols.door_front_rounded;
  static const fitness = Symbols.fitness_center_rounded;
  static const membership = Symbols.card_membership_rounded;
  // 100 Purchases in the stores: restore them, manage a subscription.
  static const restorePurchases = Symbols.restore_rounded;
  static const manageSubscription = Symbols.autorenew_rounded;

  // Events & tickets apps (28).
  static const event = Symbols.event_rounded;
  static const ticket = Symbols.confirmation_number_rounded;
  static const qrCode = Symbols.qr_code_2_rounded;
  static const map = Symbols.map_rounded;
  static const calendarAdd = Symbols.calendar_add_on_rounded;
  static const online = Symbols.videocam_rounded;
  static const list = Symbols.view_list_rounded;
  static const gridView = Symbols.grid_view_rounded;
  static const eventBusy = Symbols.event_busy_rounded;

  // Charity & donations apps (29).
  static const campaigns = Symbols.volunteer_activism_rounded;
  static const campaignUpdate = Symbols.campaign_rounded;
  static const receipt = Symbols.receipt_long_rounded;
  // 96.2 An order to pay by bank transfer or the shop's own method.
  static const payOutside = Symbols.account_balance_rounded;
  static const donate = Symbols.favorite_rounded;

  // 33 Page blocks: contact, notices, quotes and social profiles (no brand
  // logos: Material Symbols has none, so each profile also shows its name).
  static const call = Symbols.call_rounded;
  static const directions = Symbols.directions_rounded;
  static const warning = Symbols.warning_rounded;
  static const quote = Symbols.format_quote_rounded;
  static const photo = Symbols.photo_camera_rounded;
  static const people = Symbols.group_rounded;
  static const video = Symbols.smart_display_rounded;
  static const work = Symbols.work_rounded;
  static const music = Symbols.music_note_rounded;
  static const forum = Symbols.forum_rounded;

  // 77 The chat.
  static const mic = Symbols.mic_rounded;
  static const stop = Symbols.stop_rounded;
  static const file = Symbols.description_rounded;
  static const gallery = Symbols.photo_library_rounded;
  static const more = Symbols.more_vert_rounded;

  // 104 Delivery and courier companies.
  static const ship = Symbols.local_shipping_rounded;
  static const parcel = Symbols.package_2_rounded;
  static const courier = Symbols.two_wheeler_rounded;

  // 302 Yallapp Courier: on and off duty, its tabs, and sliding to confirm.
  static const duty = Symbols.power_settings_new_rounded;
  static const headingNow = Symbols.near_me_rounded;
  static const jobs = Symbols.view_agenda_rounded;
  static const days = Symbols.bar_chart_rounded;
  static const slide = Symbols.keyboard_double_arrow_right_rounded;
  static const myLocation = Symbols.my_location_rounded;
  static const pinDrop = Symbols.pin_drop_rounded;
  static const route = Symbols.route_rounded;
  static const paste = Symbols.content_paste_rounded;
  static const card = Symbols.credit_card_rounded;
  static const cash = Symbols.payments_rounded;
  static const swap = Symbols.swap_horiz_rounded;

  // 105.1 Food delivery from many restaurants.
  static const restaurant = Symbols.restaurant_rounded;
  static const foodDelivery = Symbols.delivery_dining_rounded;

  // 105.2 Ride hailing.
  static const ride = Symbols.local_taxi_rounded;
  static const car = Symbols.directions_car_rounded;
  static const sos = Symbols.sos_rounded;
  static const earnings = Symbols.account_balance_wallet_rounded;

  // 105.3 Academies with many teachers.
  static const teacher = Symbols.school_rounded;
  static const upload = Symbols.upload_rounded;

  // 105.4 Schools.
  static const school = Symbols.school_rounded;
  static const attendance = Symbols.task_alt_rounded;
  // 113.2 Checking in and out; 113.3 the Staff tab and leave.
  static const checkIn = Symbols.login_rounded;
  static const checkOut = Symbols.logout_rounded;
  static const staffBadge = Symbols.badge_rounded;
  static const leave = Symbols.beach_access_rounded;

  // 113.10 The school bus; 113.11 the library.
  static const bus = Symbols.directions_bus_rounded;
  static const library = Symbols.local_library_rounded;
  static const ebook = Symbols.menu_book_rounded;

  // 113.4 The Parent tab: permission slips, absence excuses and pick-up.
  static const family = Symbols.family_restroom_rounded;
  static const slip = Symbols.draw_rounded;
  static const pickupPerson = Symbols.hail_rounded;

  // 113.12 Payslips, recorded by hand.
  static const payslip = Symbols.request_quote_rounded;
  static const bank = Symbols.account_balance_rounded;

  // 112 Rides and deliveries on the map.
  static const recent = Symbols.history_rounded;
  static const navigate = Symbols.navigation_rounded;

  // 113.7 More of a real LMS.
  static const pin = Symbols.push_pin_rounded;
  static const bookmarkAdd = Symbols.bookmark_add_rounded;
  static const leaderboard = Symbols.emoji_events_rounded;
  static const streak = Symbols.bolt_rounded;
  // 131 A flash sale, a delivery slot, the card and its occasions.
  static const flashSale = Symbols.bolt_rounded;

  /// 208 A clothes shop's exchanges, and the size guide beside the sizes.
  static const exchange = Symbols.sync_rounded;
  static const sizeGuide = Symbols.straighten_rounded;

  /// 211 An electronics shop's parts: specs, compare, trade-in, Build your
  /// PC and its parts, matching accessories, installments coming soon.
  static const specs = Symbols.list_alt_rounded;
  static const compare = Symbols.compare_arrows_rounded;
  static const tradeIn = Symbols.currency_exchange_rounded;
  static const pcBuilder = Symbols.construction_rounded;
  static const pcCpu = Symbols.memory_rounded;
  static const pcBoard = Symbols.developer_board_rounded;
  static const pcRam = Symbols.memory_alt_rounded;
  static const pcGpu = Symbols.videogame_asset_rounded;
  static const pcStorage = Symbols.hard_drive_rounded;
  static const pcCooler = Symbols.mode_fan_rounded;
  static const pcPsu = Symbols.power_rounded;
  static const pcCase = Symbols.desktop_windows_rounded;
  static const power = Symbols.bolt_rounded;
  static const fits = Symbols.verified_rounded;
  static const collapse = Symbols.expand_less_rounded;
  static const deliveryTime = Symbols.local_shipping_rounded;
  static const occasion = Symbols.local_florist_rounded;
  static const discussion = Symbols.forum_rounded;

  /// 209 A product page's badges, its parts and its ages.
  static const genuine = Symbols.verified_rounded;
  static const safetyTested = Symbols.health_and_safety_rounded;
  static const organic = Symbols.eco_rounded;
  static const handmade = Symbols.back_hand_rounded;
  static const crueltyFree = Symbols.pets_rounded;
  static const ingredients = Symbols.science_rounded;
  static const howToUse = Symbols.format_list_numbered_rounded;
  static const materials = Symbols.texture_rounded;
  static const care = Symbols.local_laundry_service_rounded;
  static const ages = Symbols.child_care_rounded;
}

/// A Material Symbols icon with an optional filled style.
class AppIcon extends StatelessWidget {
  const AppIcon(
    this.icon, {
    super.key,
    this.size = 22,
    this.color,
    this.filled = false,
    this.semanticLabel,
  });

  final IconData icon;
  final double size;
  final Color? color;
  final bool filled;
  final String? semanticLabel;

  /// Icons that point along the reading direction: mirrored right to left.
  static const _directional = [
    AppIcons.back,
    AppIcons.forward,
    Symbols.arrow_forward_rounded,
    Symbols.arrow_back_rounded,
    Symbols.send_rounded,
    AppIcons.slide,
  ];

  /// Whether the icon already points the other way right to left (its own
  /// glyph, or [AppIcon] turning it): not to be turned again.
  static bool turnsRightToLeft(IconData icon) =>
      icon.matchTextDirection || _directional.contains(icon);

  @override
  Widget build(BuildContext context) {
    final glyph = Icon(
      icon,
      size: size,
      color: color,
      fill: filled ? 1 : 0,
      semanticLabel: semanticLabel,
    );
    final rtl = Directionality.maybeOf(context) == TextDirection.rtl;
    // 38 Material Symbols' arrows mirror themselves (matchTextDirection):
    // flipping them again pointed every Back and Next the wrong way.
    if (!rtl || icon.matchTextDirection || !_directional.contains(icon)) {
      return glyph;
    }
    return Transform.flip(flipX: true, child: glyph);
  }
}
