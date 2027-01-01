import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_ar.dart';
import 'app_localizations_de.dart';
import 'app_localizations_en.dart';
import 'app_localizations_es.dart';
import 'app_localizations_fr.dart';
import 'app_localizations_hi.dart';
import 'app_localizations_ja.dart';
import 'app_localizations_ko.dart';
import 'app_localizations_ru.dart';
import 'app_localizations_tr.dart';
import 'app_localizations_uk.dart';
import 'app_localizations_ur.dart';
import 'app_localizations_zh.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations)!;
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('ar'),
    Locale('de'),
    Locale('en'),
    Locale('es'),
    Locale('fr'),
    Locale('hi'),
    Locale('ja'),
    Locale('ko'),
    Locale('ru'),
    Locale('tr'),
    Locale('uk'),
    Locale('ur'),
    Locale('zh'),
  ];

  /// No description provided for @appTitle.
  ///
  /// In en, this message translates to:
  /// **'Yallapp Business'**
  String get appTitle;

  /// No description provided for @signInTitle.
  ///
  /// In en, this message translates to:
  /// **'Sign in'**
  String get signInTitle;

  /// No description provided for @signInText.
  ///
  /// In en, this message translates to:
  /// **'Use the email and password of your Yallapp dashboard.'**
  String get signInText;

  /// No description provided for @email.
  ///
  /// In en, this message translates to:
  /// **'Email'**
  String get email;

  /// No description provided for @emailInvalid.
  ///
  /// In en, this message translates to:
  /// **'Enter your email address.'**
  String get emailInvalid;

  /// No description provided for @password.
  ///
  /// In en, this message translates to:
  /// **'Password'**
  String get password;

  /// No description provided for @passwordEmpty.
  ///
  /// In en, this message translates to:
  /// **'Enter your password.'**
  String get passwordEmpty;

  /// No description provided for @showPassword.
  ///
  /// In en, this message translates to:
  /// **'Show password'**
  String get showPassword;

  /// No description provided for @hidePassword.
  ///
  /// In en, this message translates to:
  /// **'Hide password'**
  String get hidePassword;

  /// No description provided for @forgotPassword.
  ///
  /// In en, this message translates to:
  /// **'Forgot password?'**
  String get forgotPassword;

  /// No description provided for @signIn.
  ///
  /// In en, this message translates to:
  /// **'Sign in'**
  String get signIn;

  /// No description provided for @signingIn.
  ///
  /// In en, this message translates to:
  /// **'Signing in'**
  String get signingIn;

  /// No description provided for @invalidCredentials.
  ///
  /// In en, this message translates to:
  /// **'The email or password is incorrect.'**
  String get invalidCredentials;

  /// No description provided for @useWebsiteButton.
  ///
  /// In en, this message translates to:
  /// **'Open yallapp.com.tr'**
  String get useWebsiteButton;

  /// No description provided for @signedOutNotice.
  ///
  /// In en, this message translates to:
  /// **'You were signed out. Sign in again to carry on.'**
  String get signedOutNotice;

  /// No description provided for @newToYallapp.
  ///
  /// In en, this message translates to:
  /// **'New to Yallapp? Create your app on the website.'**
  String get newToYallapp;

  /// No description provided for @openWebsite.
  ///
  /// In en, this message translates to:
  /// **'Go to yallapp.com.tr'**
  String get openWebsite;

  /// No description provided for @language.
  ///
  /// In en, this message translates to:
  /// **'Language'**
  String get language;

  /// No description provided for @lockTitle.
  ///
  /// In en, this message translates to:
  /// **'Yallapp Business is locked'**
  String get lockTitle;

  /// No description provided for @lockText.
  ///
  /// In en, this message translates to:
  /// **'Unlock with your fingerprint, face or phone lock.'**
  String get lockText;

  /// No description provided for @lockFailed.
  ///
  /// In en, this message translates to:
  /// **'That didn\'t work. Try again, or sign out and use your password.'**
  String get lockFailed;

  /// No description provided for @unlock.
  ///
  /// In en, this message translates to:
  /// **'Unlock'**
  String get unlock;

  /// No description provided for @unlockReason.
  ///
  /// In en, this message translates to:
  /// **'Unlock Yallapp Business'**
  String get unlockReason;

  /// No description provided for @signOutUsePassword.
  ///
  /// In en, this message translates to:
  /// **'Sign out and use my password'**
  String get signOutUsePassword;

  /// No description provided for @accountPendingTitle.
  ///
  /// In en, this message translates to:
  /// **'Your account is waiting for activation'**
  String get accountPendingTitle;

  /// No description provided for @accountPendingText.
  ///
  /// In en, this message translates to:
  /// **'We\'ll let you know as soon as it\'s active. You can follow it on yallapp.com.tr.'**
  String get accountPendingText;

  /// No description provided for @accountSuspendedTitle.
  ///
  /// In en, this message translates to:
  /// **'Your account is suspended'**
  String get accountSuspendedTitle;

  /// No description provided for @accountSuspendedText.
  ///
  /// In en, this message translates to:
  /// **'Talk to us to find out why and how to bring it back.'**
  String get accountSuspendedText;

  /// No description provided for @noAppTitle.
  ///
  /// In en, this message translates to:
  /// **'No app yet'**
  String get noAppTitle;

  /// No description provided for @noAppText.
  ///
  /// In en, this message translates to:
  /// **'Create your first app on yallapp.com.tr. It shows up here as soon as it\'s there.'**
  String get noAppText;

  /// No description provided for @openDashboard.
  ///
  /// In en, this message translates to:
  /// **'Open the dashboard'**
  String get openDashboard;

  /// No description provided for @chooseApp.
  ///
  /// In en, this message translates to:
  /// **'Choose an app'**
  String get chooseApp;

  /// No description provided for @yourApps.
  ///
  /// In en, this message translates to:
  /// **'Your apps'**
  String get yourApps;

  /// No description provided for @currentApp.
  ///
  /// In en, this message translates to:
  /// **'Current app'**
  String get currentApp;

  /// No description provided for @switchApp.
  ///
  /// In en, this message translates to:
  /// **'Switch'**
  String get switchApp;

  /// No description provided for @stateActive.
  ///
  /// In en, this message translates to:
  /// **'Active'**
  String get stateActive;

  /// No description provided for @statePending.
  ///
  /// In en, this message translates to:
  /// **'Pending activation'**
  String get statePending;

  /// No description provided for @stateExpired.
  ///
  /// In en, this message translates to:
  /// **'Plan ended'**
  String get stateExpired;

  /// No description provided for @stateSuspended.
  ///
  /// In en, this message translates to:
  /// **'Suspended'**
  String get stateSuspended;

  /// No description provided for @today.
  ///
  /// In en, this message translates to:
  /// **'Today'**
  String get today;

  /// No description provided for @orders.
  ///
  /// In en, this message translates to:
  /// **'Orders'**
  String get orders;

  /// No description provided for @order.
  ///
  /// In en, this message translates to:
  /// **'Order'**
  String get order;

  /// No description provided for @appointments.
  ///
  /// In en, this message translates to:
  /// **'Appointments'**
  String get appointments;

  /// No description provided for @events.
  ///
  /// In en, this message translates to:
  /// **'Events'**
  String get events;

  /// No description provided for @donations.
  ///
  /// In en, this message translates to:
  /// **'Donations'**
  String get donations;

  /// No description provided for @catalog.
  ///
  /// In en, this message translates to:
  /// **'Catalog'**
  String get catalog;

  /// No description provided for @menu.
  ///
  /// In en, this message translates to:
  /// **'Menu'**
  String get menu;

  /// No description provided for @products.
  ///
  /// In en, this message translates to:
  /// **'Products'**
  String get products;

  /// No description provided for @courses.
  ///
  /// In en, this message translates to:
  /// **'Courses'**
  String get courses;

  /// No description provided for @articles.
  ///
  /// In en, this message translates to:
  /// **'Articles'**
  String get articles;

  /// No description provided for @listings.
  ///
  /// In en, this message translates to:
  /// **'Listings'**
  String get listings;

  /// No description provided for @inbox.
  ///
  /// In en, this message translates to:
  /// **'Inbox'**
  String get inbox;

  /// No description provided for @stats.
  ///
  /// In en, this message translates to:
  /// **'Stats'**
  String get stats;

  /// No description provided for @more.
  ///
  /// In en, this message translates to:
  /// **'More'**
  String get more;

  /// No description provided for @media.
  ///
  /// In en, this message translates to:
  /// **'Media'**
  String get media;

  /// No description provided for @appUsers.
  ///
  /// In en, this message translates to:
  /// **'App users'**
  String get appUsers;

  /// No description provided for @loading.
  ///
  /// In en, this message translates to:
  /// **'Loading'**
  String get loading;

  /// No description provided for @tryAgain.
  ///
  /// In en, this message translates to:
  /// **'Try again'**
  String get tryAgain;

  /// No description provided for @offlineTitle.
  ///
  /// In en, this message translates to:
  /// **'You\'re offline'**
  String get offlineTitle;

  /// No description provided for @errorTitle.
  ///
  /// In en, this message translates to:
  /// **'Something went wrong'**
  String get errorTitle;

  /// No description provided for @errorOffline.
  ///
  /// In en, this message translates to:
  /// **'Check your connection and try again.'**
  String get errorOffline;

  /// No description provided for @errorTimeout.
  ///
  /// In en, this message translates to:
  /// **'Yallapp is taking too long to answer. Try again in a moment.'**
  String get errorTimeout;

  /// No description provided for @errorNotAvailable.
  ///
  /// In en, this message translates to:
  /// **'This app doesn\'t have this.'**
  String get errorNotAvailable;

  /// No description provided for @errorNotFound.
  ///
  /// In en, this message translates to:
  /// **'We couldn\'t find this. It may have been deleted.'**
  String get errorNotFound;

  /// No description provided for @errorRateLimited.
  ///
  /// In en, this message translates to:
  /// **'That\'s a lot at once. Wait a little and try again.'**
  String get errorRateLimited;

  /// No description provided for @errorAccount.
  ///
  /// In en, this message translates to:
  /// **'Your account isn\'t active right now.'**
  String get errorAccount;

  /// No description provided for @errorGeneric.
  ///
  /// In en, this message translates to:
  /// **'Something went wrong. Try again.'**
  String get errorGeneric;

  /// No description provided for @loadMore.
  ///
  /// In en, this message translates to:
  /// **'Load more'**
  String get loadMore;

  /// No description provided for @cancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get cancel;

  /// No description provided for @save.
  ///
  /// In en, this message translates to:
  /// **'Save'**
  String get save;

  /// No description provided for @saved.
  ///
  /// In en, this message translates to:
  /// **'Saved'**
  String get saved;

  /// No description provided for @delete.
  ///
  /// In en, this message translates to:
  /// **'Delete'**
  String get delete;

  /// No description provided for @refresh.
  ///
  /// In en, this message translates to:
  /// **'Refresh'**
  String get refresh;

  /// No description provided for @open.
  ///
  /// In en, this message translates to:
  /// **'Open'**
  String get open;

  /// No description provided for @send.
  ///
  /// In en, this message translates to:
  /// **'Send'**
  String get send;

  /// No description provided for @moreActions.
  ///
  /// In en, this message translates to:
  /// **'More actions'**
  String get moreActions;

  /// No description provided for @linkFailed.
  ///
  /// In en, this message translates to:
  /// **'This link couldn\'t be opened.'**
  String get linkFailed;

  /// No description provided for @justNow.
  ///
  /// In en, this message translates to:
  /// **'just now'**
  String get justNow;

  /// No description provided for @now.
  ///
  /// In en, this message translates to:
  /// **'now'**
  String get now;

  /// No description provided for @needsYouNow.
  ///
  /// In en, this message translates to:
  /// **'Needs you now'**
  String get needsYouNow;

  /// No description provided for @allCaughtUp.
  ///
  /// In en, this message translates to:
  /// **'All caught up. Nothing is waiting for you.'**
  String get allCaughtUp;

  /// No description provided for @quickActions.
  ///
  /// In en, this message translates to:
  /// **'Quick actions'**
  String get quickActions;

  /// No description provided for @actionNotify.
  ///
  /// In en, this message translates to:
  /// **'Notify'**
  String get actionNotify;

  /// No description provided for @actionScan.
  ///
  /// In en, this message translates to:
  /// **'Scan'**
  String get actionScan;

  /// No description provided for @actionUpload.
  ///
  /// In en, this message translates to:
  /// **'Upload'**
  String get actionUpload;

  /// No description provided for @actionPreview.
  ///
  /// In en, this message translates to:
  /// **'Preview'**
  String get actionPreview;

  /// No description provided for @salesToday.
  ///
  /// In en, this message translates to:
  /// **'Sales today'**
  String get salesToday;

  /// No description provided for @ordersToday.
  ///
  /// In en, this message translates to:
  /// **'Orders today'**
  String get ordersToday;

  /// No description provided for @appointmentsToday.
  ///
  /// In en, this message translates to:
  /// **'Appointments today'**
  String get appointmentsToday;

  /// No description provided for @ticketsToday.
  ///
  /// In en, this message translates to:
  /// **'Tickets sold today'**
  String get ticketsToday;

  /// No description provided for @checkInsToday.
  ///
  /// In en, this message translates to:
  /// **'Checked in today'**
  String get checkInsToday;

  /// No description provided for @donationsToday.
  ///
  /// In en, this message translates to:
  /// **'Donations today'**
  String get donationsToday;

  /// No description provided for @newUsers.
  ///
  /// In en, this message translates to:
  /// **'New users'**
  String get newUsers;

  /// No description provided for @appOpens.
  ///
  /// In en, this message translates to:
  /// **'App opens'**
  String get appOpens;

  /// No description provided for @bell.
  ///
  /// In en, this message translates to:
  /// **'Updates from Yallapp'**
  String get bell;

  /// No description provided for @planEndedTitle.
  ///
  /// In en, this message translates to:
  /// **'This app\'s plan has ended'**
  String get planEndedTitle;

  /// No description provided for @planEndedText.
  ///
  /// In en, this message translates to:
  /// **'The app is paused until the plan is renewed on yallapp.com.tr. You can still see and edit everything here.'**
  String get planEndedText;

  /// No description provided for @seePlan.
  ///
  /// In en, this message translates to:
  /// **'See the plan'**
  String get seePlan;

  /// No description provided for @updatesTitle.
  ///
  /// In en, this message translates to:
  /// **'Updates from Yallapp'**
  String get updatesTitle;

  /// No description provided for @markAllRead.
  ///
  /// In en, this message translates to:
  /// **'Mark all as read'**
  String get markAllRead;

  /// No description provided for @noUpdates.
  ///
  /// In en, this message translates to:
  /// **'Nothing from Yallapp yet'**
  String get noUpdates;

  /// No description provided for @noUpdatesText.
  ///
  /// In en, this message translates to:
  /// **'Updates, announcements, maintenance notices and offers from our team show up here, with news about your account.'**
  String get noUpdatesText;

  /// No description provided for @kindUpdate.
  ///
  /// In en, this message translates to:
  /// **'Update'**
  String get kindUpdate;

  /// No description provided for @kindAnnouncement.
  ///
  /// In en, this message translates to:
  /// **'Announcement'**
  String get kindAnnouncement;

  /// No description provided for @kindMaintenance.
  ///
  /// In en, this message translates to:
  /// **'Maintenance'**
  String get kindMaintenance;

  /// No description provided for @kindOffer.
  ///
  /// In en, this message translates to:
  /// **'Offer'**
  String get kindOffer;

  /// No description provided for @kindAccount.
  ///
  /// In en, this message translates to:
  /// **'Your account'**
  String get kindAccount;

  /// No description provided for @newLabel.
  ///
  /// In en, this message translates to:
  /// **'New'**
  String get newLabel;

  /// No description provided for @ended.
  ///
  /// In en, this message translates to:
  /// **'Ended'**
  String get ended;

  /// No description provided for @learnMore.
  ///
  /// In en, this message translates to:
  /// **'Learn more'**
  String get learnMore;

  /// No description provided for @kitchenMode.
  ///
  /// In en, this message translates to:
  /// **'Kitchen mode'**
  String get kitchenMode;

  /// No description provided for @kitchenEmpty.
  ///
  /// In en, this message translates to:
  /// **'No orders in the kitchen'**
  String get kitchenEmpty;

  /// No description provided for @kitchenEmptyText.
  ///
  /// In en, this message translates to:
  /// **'New orders appear here with a sound while this screen is open.'**
  String get kitchenEmptyText;

  /// No description provided for @soundOn.
  ///
  /// In en, this message translates to:
  /// **'Sound on for new orders'**
  String get soundOn;

  /// No description provided for @soundOff.
  ///
  /// In en, this message translates to:
  /// **'Sound off for new orders'**
  String get soundOff;

  /// No description provided for @tabInProgress.
  ///
  /// In en, this message translates to:
  /// **'In progress'**
  String get tabInProgress;

  /// No description provided for @statusProcessing.
  ///
  /// In en, this message translates to:
  /// **'In progress'**
  String get statusProcessing;

  /// No description provided for @statusCompleted.
  ///
  /// In en, this message translates to:
  /// **'Completed'**
  String get statusCompleted;

  /// No description provided for @statusCancelled.
  ///
  /// In en, this message translates to:
  /// **'Cancelled'**
  String get statusCancelled;

  /// No description provided for @statusRefunded.
  ///
  /// In en, this message translates to:
  /// **'Refunded'**
  String get statusRefunded;

  /// No description provided for @stepNew.
  ///
  /// In en, this message translates to:
  /// **'New'**
  String get stepNew;

  /// No description provided for @stepPreparing.
  ///
  /// In en, this message translates to:
  /// **'Preparing'**
  String get stepPreparing;

  /// No description provided for @stepReady.
  ///
  /// In en, this message translates to:
  /// **'Ready'**
  String get stepReady;

  /// No description provided for @outForDelivery.
  ///
  /// In en, this message translates to:
  /// **'Out for delivery'**
  String get outForDelivery;

  /// No description provided for @accept.
  ///
  /// In en, this message translates to:
  /// **'Accept'**
  String get accept;

  /// No description provided for @decline.
  ///
  /// In en, this message translates to:
  /// **'Decline'**
  String get decline;

  /// No description provided for @startPreparing.
  ///
  /// In en, this message translates to:
  /// **'Start preparing'**
  String get startPreparing;

  /// No description provided for @markReady.
  ///
  /// In en, this message translates to:
  /// **'Ready'**
  String get markReady;

  /// No description provided for @markCompleted.
  ///
  /// In en, this message translates to:
  /// **'Mark completed'**
  String get markCompleted;

  /// No description provided for @pickedUp.
  ///
  /// In en, this message translates to:
  /// **'Picked up'**
  String get pickedUp;

  /// No description provided for @delivered.
  ///
  /// In en, this message translates to:
  /// **'Delivered'**
  String get delivered;

  /// No description provided for @cancelOrder.
  ///
  /// In en, this message translates to:
  /// **'Cancel order'**
  String get cancelOrder;

  /// No description provided for @cancelOrderTitle.
  ///
  /// In en, this message translates to:
  /// **'Cancel order {number}?'**
  String cancelOrderTitle(String number);

  /// No description provided for @cancelOrderText.
  ///
  /// In en, this message translates to:
  /// **'The customer is told, and its items go back in stock.'**
  String get cancelOrderText;

  /// No description provided for @orderUpdated.
  ///
  /// In en, this message translates to:
  /// **'Order {number}: {status}'**
  String orderUpdated(String number, String status);

  /// No description provided for @noOrdersInProgress.
  ///
  /// In en, this message translates to:
  /// **'No orders in progress'**
  String get noOrdersInProgress;

  /// No description provided for @noOrders.
  ///
  /// In en, this message translates to:
  /// **'No orders here yet'**
  String get noOrders;

  /// No description provided for @delivery.
  ///
  /// In en, this message translates to:
  /// **'Delivery'**
  String get delivery;

  /// No description provided for @pickup.
  ///
  /// In en, this message translates to:
  /// **'Pickup'**
  String get pickup;

  /// No description provided for @paidAt.
  ///
  /// In en, this message translates to:
  /// **'Paid {date}'**
  String paidAt(String date);

  /// No description provided for @customer.
  ///
  /// In en, this message translates to:
  /// **'Customer'**
  String get customer;

  /// No description provided for @items.
  ///
  /// In en, this message translates to:
  /// **'Items'**
  String get items;

  /// No description provided for @total.
  ///
  /// In en, this message translates to:
  /// **'Total'**
  String get total;

  /// No description provided for @refunded.
  ///
  /// In en, this message translates to:
  /// **'Refunded'**
  String get refunded;

  /// No description provided for @refunds.
  ///
  /// In en, this message translates to:
  /// **'Refunds'**
  String get refunds;

  /// No description provided for @refund.
  ///
  /// In en, this message translates to:
  /// **'Refund'**
  String get refund;

  /// No description provided for @refundLeft.
  ///
  /// In en, this message translates to:
  /// **'Up to {amount} can be refunded.'**
  String refundLeft(String amount);

  /// No description provided for @refundButton.
  ///
  /// In en, this message translates to:
  /// **'Refund'**
  String get refundButton;

  /// No description provided for @refundRecord.
  ///
  /// In en, this message translates to:
  /// **'Record the refund'**
  String get refundRecord;

  /// No description provided for @refundTitle.
  ///
  /// In en, this message translates to:
  /// **'Refund order {number}'**
  String refundTitle(String number);

  /// No description provided for @refundAmount.
  ///
  /// In en, this message translates to:
  /// **'Amount ({currency})'**
  String refundAmount(String currency);

  /// No description provided for @refundReason.
  ///
  /// In en, this message translates to:
  /// **'Reason'**
  String get refundReason;

  /// No description provided for @refundNote.
  ///
  /// In en, this message translates to:
  /// **'Note (optional)'**
  String get refundNote;

  /// No description provided for @refundHow.
  ///
  /// In en, this message translates to:
  /// **'How'**
  String get refundHow;

  /// No description provided for @refundByProvider.
  ///
  /// In en, this message translates to:
  /// **'Through the payment provider'**
  String get refundByProvider;

  /// No description provided for @refundManual.
  ///
  /// In en, this message translates to:
  /// **'Already refunded in its panel'**
  String get refundManual;

  /// No description provided for @refundReference.
  ///
  /// In en, this message translates to:
  /// **'The provider\'s reference'**
  String get refundReference;

  /// No description provided for @refundTakeBack.
  ///
  /// In en, this message translates to:
  /// **'Also take back'**
  String get refundTakeBack;

  /// No description provided for @notRefundable.
  ///
  /// In en, this message translates to:
  /// **'This order can\'t be refunded here.'**
  String get notRefundable;

  /// No description provided for @scopeToday.
  ///
  /// In en, this message translates to:
  /// **'Today'**
  String get scopeToday;

  /// No description provided for @scopeUpcoming.
  ///
  /// In en, this message translates to:
  /// **'Upcoming'**
  String get scopeUpcoming;

  /// No description provided for @scopePast.
  ///
  /// In en, this message translates to:
  /// **'Past'**
  String get scopePast;

  /// No description provided for @noAppointmentsToday.
  ///
  /// In en, this message translates to:
  /// **'No appointments today'**
  String get noAppointmentsToday;

  /// No description provided for @noUpcomingAppointments.
  ///
  /// In en, this message translates to:
  /// **'No upcoming appointments'**
  String get noUpcomingAppointments;

  /// No description provided for @noPastAppointments.
  ///
  /// In en, this message translates to:
  /// **'No past appointments'**
  String get noPastAppointments;

  /// No description provided for @apptPending.
  ///
  /// In en, this message translates to:
  /// **'To confirm'**
  String get apptPending;

  /// No description provided for @apptApproved.
  ///
  /// In en, this message translates to:
  /// **'Confirmed'**
  String get apptApproved;

  /// No description provided for @apptRejected.
  ///
  /// In en, this message translates to:
  /// **'Declined'**
  String get apptRejected;

  /// No description provided for @apptNoShow.
  ///
  /// In en, this message translates to:
  /// **'No-show'**
  String get apptNoShow;

  /// No description provided for @confirmAction.
  ///
  /// In en, this message translates to:
  /// **'Confirm'**
  String get confirmAction;

  /// No description provided for @cancelAppointment.
  ///
  /// In en, this message translates to:
  /// **'Cancel'**
  String get cancelAppointment;

  /// No description provided for @markDone.
  ///
  /// In en, this message translates to:
  /// **'Done'**
  String get markDone;

  /// No description provided for @declineAppointmentTitle.
  ///
  /// In en, this message translates to:
  /// **'Decline this appointment?'**
  String get declineAppointmentTitle;

  /// No description provided for @cancelAppointmentTitle.
  ///
  /// In en, this message translates to:
  /// **'Cancel this appointment?'**
  String get cancelAppointmentTitle;

  /// No description provided for @appointmentChangeText.
  ///
  /// In en, this message translates to:
  /// **'{name}\'s appointment changes, and this can\'t be undone.'**
  String appointmentChangeText(String name);

  /// No description provided for @appointmentUpdated.
  ///
  /// In en, this message translates to:
  /// **'Appointment: {status}'**
  String appointmentUpdated(String status);

  /// No description provided for @notes.
  ///
  /// In en, this message translates to:
  /// **'Notes'**
  String get notes;

  /// No description provided for @eventsOpen.
  ///
  /// In en, this message translates to:
  /// **'Open'**
  String get eventsOpen;

  /// No description provided for @eventsAll.
  ///
  /// In en, this message translates to:
  /// **'All'**
  String get eventsAll;

  /// No description provided for @noEvents.
  ///
  /// In en, this message translates to:
  /// **'No events here'**
  String get noEvents;

  /// No description provided for @scanTickets.
  ///
  /// In en, this message translates to:
  /// **'Scan tickets'**
  String get scanTickets;

  /// No description provided for @scanForEvent.
  ///
  /// In en, this message translates to:
  /// **'Scan for this event'**
  String get scanForEvent;

  /// No description provided for @ticketCounts.
  ///
  /// In en, this message translates to:
  /// **'{used} in · {left} to come · capacity {capacity}'**
  String ticketCounts(String used, String left, String capacity);

  /// No description provided for @ticketsInLabel.
  ///
  /// In en, this message translates to:
  /// **'{used} of {issued} tickets checked in'**
  String ticketsInLabel(int used, int issued);

  /// No description provided for @statusDraft.
  ///
  /// In en, this message translates to:
  /// **'Draft'**
  String get statusDraft;

  /// No description provided for @flashOn.
  ///
  /// In en, this message translates to:
  /// **'Turn the flashlight on'**
  String get flashOn;

  /// No description provided for @flashOff.
  ///
  /// In en, this message translates to:
  /// **'Turn the flashlight off'**
  String get flashOff;

  /// No description provided for @cameraLabel.
  ///
  /// In en, this message translates to:
  /// **'Camera, point it at the ticket\'s QR code'**
  String get cameraLabel;

  /// No description provided for @cameraDenied.
  ///
  /// In en, this message translates to:
  /// **'The camera isn\'t available. Allow Yallapp Business to use it in the phone\'s settings, or type the code.'**
  String get cameraDenied;

  /// No description provided for @scanHint.
  ///
  /// In en, this message translates to:
  /// **'Hold the ticket\'s QR code inside the frame.'**
  String get scanHint;

  /// No description provided for @typeCode.
  ///
  /// In en, this message translates to:
  /// **'Type the code'**
  String get typeCode;

  /// No description provided for @typeCodeTitle.
  ///
  /// In en, this message translates to:
  /// **'Check a ticket by its code'**
  String get typeCodeTitle;

  /// No description provided for @ticketCode.
  ///
  /// In en, this message translates to:
  /// **'Ticket code'**
  String get ticketCode;

  /// No description provided for @checkTicket.
  ///
  /// In en, this message translates to:
  /// **'Check'**
  String get checkTicket;

  /// No description provided for @letIn.
  ///
  /// In en, this message translates to:
  /// **'Let in'**
  String get letIn;

  /// No description provided for @alreadyUsed.
  ///
  /// In en, this message translates to:
  /// **'Already used'**
  String get alreadyUsed;

  /// No description provided for @otherEvent.
  ///
  /// In en, this message translates to:
  /// **'Ticket for another event'**
  String get otherEvent;

  /// No description provided for @ticketCancelled.
  ///
  /// In en, this message translates to:
  /// **'Ticket cancelled'**
  String get ticketCancelled;

  /// No description provided for @ticketNotPaid.
  ///
  /// In en, this message translates to:
  /// **'Ticket not paid'**
  String get ticketNotPaid;

  /// No description provided for @notATicket.
  ///
  /// In en, this message translates to:
  /// **'Not a ticket of this app'**
  String get notATicket;

  /// No description provided for @ticketNotFound.
  ///
  /// In en, this message translates to:
  /// **'Ticket not found'**
  String get ticketNotFound;

  /// No description provided for @usedAt.
  ///
  /// In en, this message translates to:
  /// **'Used {date}'**
  String usedAt(String date);

  /// No description provided for @letInHere.
  ///
  /// In en, this message translates to:
  /// **'Let in on this phone'**
  String get letInHere;

  /// No description provided for @refusedHere.
  ///
  /// In en, this message translates to:
  /// **'Refused'**
  String get refusedHere;

  /// No description provided for @inOfIssued.
  ///
  /// In en, this message translates to:
  /// **'In / tickets'**
  String get inOfIssued;

  /// No description provided for @noDonations.
  ///
  /// In en, this message translates to:
  /// **'No donations yet'**
  String get noDonations;

  /// No description provided for @allCampaigns.
  ///
  /// In en, this message translates to:
  /// **'All campaigns'**
  String get allCampaigns;

  /// No description provided for @anonymous.
  ///
  /// In en, this message translates to:
  /// **'Anonymous'**
  String get anonymous;

  /// No description provided for @ofGoal.
  ///
  /// In en, this message translates to:
  /// **'of {goal}'**
  String ofGoal(String goal);

  /// No description provided for @noProducts.
  ///
  /// In en, this message translates to:
  /// **'No products yet'**
  String get noProducts;

  /// No description provided for @stockUnlimited.
  ///
  /// In en, this message translates to:
  /// **'No stock limit'**
  String get stockUnlimited;

  /// No description provided for @soldOut.
  ///
  /// In en, this message translates to:
  /// **'Sold out'**
  String get soldOut;

  /// No description provided for @hidden.
  ///
  /// In en, this message translates to:
  /// **'Hidden'**
  String get hidden;

  /// No description provided for @priceIn.
  ///
  /// In en, this message translates to:
  /// **'Price ({currency})'**
  String priceIn(String currency);

  /// No description provided for @salePriceIn.
  ///
  /// In en, this message translates to:
  /// **'Sale price ({currency})'**
  String salePriceIn(String currency);

  /// No description provided for @salePriceHelp.
  ///
  /// In en, this message translates to:
  /// **'Lower than the price. Leave it empty for no sale.'**
  String get salePriceHelp;

  /// No description provided for @stock.
  ///
  /// In en, this message translates to:
  /// **'Stock'**
  String get stock;

  /// No description provided for @stockHelp.
  ///
  /// In en, this message translates to:
  /// **'A whole number from 0 to 1,000,000. Leave it empty for no limit.'**
  String get stockHelp;

  /// No description provided for @stockInvalid.
  ///
  /// In en, this message translates to:
  /// **'Enter a whole number.'**
  String get stockInvalid;

  /// No description provided for @availableNotSoldOut.
  ///
  /// In en, this message translates to:
  /// **'Available to order (off: sold out)'**
  String get availableNotSoldOut;

  /// No description provided for @showInApp.
  ///
  /// In en, this message translates to:
  /// **'Shown in the app'**
  String get showInApp;

  /// No description provided for @availableToOrder.
  ///
  /// In en, this message translates to:
  /// **'{name} can be ordered'**
  String availableToOrder(String name);

  /// No description provided for @shownInApp.
  ///
  /// In en, this message translates to:
  /// **'{name} is shown in the app'**
  String shownInApp(String name);

  /// No description provided for @noCourses.
  ///
  /// In en, this message translates to:
  /// **'No courses yet'**
  String get noCourses;

  /// No description provided for @free.
  ///
  /// In en, this message translates to:
  /// **'Free'**
  String get free;

  /// No description provided for @publishedSwitch.
  ///
  /// In en, this message translates to:
  /// **'{title} is published'**
  String publishedSwitch(String title);

  /// No description provided for @statusPublished.
  ///
  /// In en, this message translates to:
  /// **'Published'**
  String get statusPublished;

  /// No description provided for @statusScheduled.
  ///
  /// In en, this message translates to:
  /// **'Scheduled'**
  String get statusScheduled;

  /// No description provided for @statusArchived.
  ///
  /// In en, this message translates to:
  /// **'Archived'**
  String get statusArchived;

  /// No description provided for @featured.
  ///
  /// In en, this message translates to:
  /// **'Featured'**
  String get featured;

  /// No description provided for @freePreview.
  ///
  /// In en, this message translates to:
  /// **'Free preview'**
  String get freePreview;

  /// No description provided for @freePreviewHelp.
  ///
  /// In en, this message translates to:
  /// **'Anyone can watch this lesson before buying the course.'**
  String get freePreviewHelp;

  /// No description provided for @lessonAdded.
  ///
  /// In en, this message translates to:
  /// **'“{title}” added'**
  String lessonAdded(String title);

  /// No description provided for @addLesson.
  ///
  /// In en, this message translates to:
  /// **'Add a lesson'**
  String get addLesson;

  /// No description provided for @lessonTitle.
  ///
  /// In en, this message translates to:
  /// **'Lesson title'**
  String get lessonTitle;

  /// No description provided for @lessonTitleRule.
  ///
  /// In en, this message translates to:
  /// **'Give the lesson a title of 2 to 120 characters.'**
  String get lessonTitleRule;

  /// No description provided for @lessonMinutes.
  ///
  /// In en, this message translates to:
  /// **'Minutes (optional)'**
  String get lessonMinutes;

  /// No description provided for @lessonMinutesRule.
  ///
  /// In en, this message translates to:
  /// **'From 1 to 600 minutes, or leave it empty.'**
  String get lessonMinutesRule;

  /// No description provided for @lessonText.
  ///
  /// In en, this message translates to:
  /// **'Text (optional)'**
  String get lessonText;

  /// No description provided for @lessonNeedsContent.
  ///
  /// In en, this message translates to:
  /// **'Add a video or some text.'**
  String get lessonNeedsContent;

  /// No description provided for @video.
  ///
  /// In en, this message translates to:
  /// **'Video'**
  String get video;

  /// No description provided for @noVideoChosen.
  ///
  /// In en, this message translates to:
  /// **'No video chosen.'**
  String get noVideoChosen;

  /// No description provided for @removeVideo.
  ///
  /// In en, this message translates to:
  /// **'Remove the video'**
  String get removeVideo;

  /// No description provided for @chooseFromMedia.
  ///
  /// In en, this message translates to:
  /// **'Choose from Media'**
  String get chooseFromMedia;

  /// No description provided for @recordOrUpload.
  ///
  /// In en, this message translates to:
  /// **'Record or upload'**
  String get recordOrUpload;

  /// No description provided for @noVideos.
  ///
  /// In en, this message translates to:
  /// **'No videos in Media yet'**
  String get noVideos;

  /// No description provided for @noArticles.
  ///
  /// In en, this message translates to:
  /// **'No articles yet'**
  String get noArticles;

  /// No description provided for @noListings.
  ///
  /// In en, this message translates to:
  /// **'No listings yet'**
  String get noListings;

  /// No description provided for @publish.
  ///
  /// In en, this message translates to:
  /// **'Publish'**
  String get publish;

  /// No description provided for @unpublish.
  ///
  /// In en, this message translates to:
  /// **'Unpublish'**
  String get unpublish;

  /// No description provided for @archive.
  ///
  /// In en, this message translates to:
  /// **'Archive'**
  String get archive;

  /// No description provided for @feature.
  ///
  /// In en, this message translates to:
  /// **'Feature'**
  String get feature;

  /// No description provided for @unfeature.
  ///
  /// In en, this message translates to:
  /// **'Stop featuring'**
  String get unfeature;

  /// No description provided for @manageOnWebsiteText.
  ///
  /// In en, this message translates to:
  /// **'Renewing, changing plans and adding storage are done on yallapp.com.tr.'**
  String get manageOnWebsiteText;

  /// No description provided for @upload.
  ///
  /// In en, this message translates to:
  /// **'Upload'**
  String get upload;

  /// No description provided for @uploading.
  ///
  /// In en, this message translates to:
  /// **'Uploading'**
  String get uploading;

  /// No description provided for @storage.
  ///
  /// In en, this message translates to:
  /// **'Storage'**
  String get storage;

  /// No description provided for @storageUsed.
  ///
  /// In en, this message translates to:
  /// **'{used} of {limit} used'**
  String storageUsed(String used, String limit);

  /// No description provided for @storageUsedNoPlan.
  ///
  /// In en, this message translates to:
  /// **'{used} used'**
  String storageUsedNoPlan(String used);

  /// No description provided for @storageFull.
  ///
  /// In en, this message translates to:
  /// **'The storage is full. New uploads wait until there\'s room: delete files, or add storage on yallapp.com.tr.'**
  String get storageFull;

  /// No description provided for @manageOnWebsite.
  ///
  /// In en, this message translates to:
  /// **'Manage on yallapp.com.tr'**
  String get manageOnWebsite;

  /// No description provided for @allFiles.
  ///
  /// In en, this message translates to:
  /// **'All'**
  String get allFiles;

  /// No description provided for @videos.
  ///
  /// In en, this message translates to:
  /// **'Videos'**
  String get videos;

  /// No description provided for @pictures.
  ///
  /// In en, this message translates to:
  /// **'Pictures'**
  String get pictures;

  /// No description provided for @pdfs.
  ///
  /// In en, this message translates to:
  /// **'PDFs'**
  String get pdfs;

  /// No description provided for @noMedia.
  ///
  /// In en, this message translates to:
  /// **'No files here yet.'**
  String get noMedia;

  /// No description provided for @takePhoto.
  ///
  /// In en, this message translates to:
  /// **'Take a photo'**
  String get takePhoto;

  /// No description provided for @recordVideo.
  ///
  /// In en, this message translates to:
  /// **'Record a video'**
  String get recordVideo;

  /// No description provided for @chooseFromGallery.
  ///
  /// In en, this message translates to:
  /// **'Choose from the gallery'**
  String get chooseFromGallery;

  /// No description provided for @fileTypeNotAllowed.
  ///
  /// In en, this message translates to:
  /// **'Media takes videos (MP4, MOV, WebM), pictures (JPG, PNG, WebP, GIF) and PDFs.'**
  String get fileTypeNotAllowed;

  /// No description provided for @uploaded.
  ///
  /// In en, this message translates to:
  /// **'{name} is in Media'**
  String uploaded(String name);

  /// No description provided for @uploadingFile.
  ///
  /// In en, this message translates to:
  /// **'Uploading {name}'**
  String uploadingFile(String name);

  /// No description provided for @uploadPaused.
  ///
  /// In en, this message translates to:
  /// **'Paused'**
  String get uploadPaused;

  /// No description provided for @uploadFailed.
  ///
  /// In en, this message translates to:
  /// **'The upload stopped.'**
  String get uploadFailed;

  /// No description provided for @pause.
  ///
  /// In en, this message translates to:
  /// **'Pause'**
  String get pause;

  /// No description provided for @resume.
  ///
  /// In en, this message translates to:
  /// **'Resume'**
  String get resume;

  /// No description provided for @cancelUpload.
  ///
  /// In en, this message translates to:
  /// **'Cancel the upload'**
  String get cancelUpload;

  /// No description provided for @unfinishedUpload.
  ///
  /// In en, this message translates to:
  /// **'Upload not finished'**
  String get unfinishedUpload;

  /// No description provided for @fileMissing.
  ///
  /// In en, this message translates to:
  /// **'The file isn\'t on this phone any more. Upload it again.'**
  String get fileMissing;

  /// No description provided for @deleteFileTitle.
  ///
  /// In en, this message translates to:
  /// **'Delete {name}?'**
  String deleteFileTitle(String name);

  /// No description provided for @deleteFileText.
  ///
  /// In en, this message translates to:
  /// **'Its space comes back. Lessons and pages that use it lose it.'**
  String get deleteFileText;

  /// No description provided for @copyLink.
  ///
  /// In en, this message translates to:
  /// **'Copy the link'**
  String get copyLink;

  /// No description provided for @linkCopied.
  ///
  /// In en, this message translates to:
  /// **'Link copied'**
  String get linkCopied;

  /// No description provided for @inboxOpen.
  ///
  /// In en, this message translates to:
  /// **'Open'**
  String get inboxOpen;

  /// No description provided for @inboxClosed.
  ///
  /// In en, this message translates to:
  /// **'Closed'**
  String get inboxClosed;

  /// No description provided for @noMessages.
  ///
  /// In en, this message translates to:
  /// **'No messages here'**
  String get noMessages;

  /// No description provided for @noMessagesText.
  ///
  /// In en, this message translates to:
  /// **'Questions about your listings arrive here.'**
  String get noMessagesText;

  /// No description provided for @message.
  ///
  /// In en, this message translates to:
  /// **'Message'**
  String get message;

  /// No description provided for @aboutListing.
  ///
  /// In en, this message translates to:
  /// **'About: {title}'**
  String aboutListing(String title);

  /// No description provided for @writeReply.
  ///
  /// In en, this message translates to:
  /// **'Write a reply'**
  String get writeReply;

  /// No description provided for @replySent.
  ///
  /// In en, this message translates to:
  /// **'Reply sent'**
  String get replySent;

  /// No description provided for @call.
  ///
  /// In en, this message translates to:
  /// **'Call'**
  String get call;

  /// No description provided for @sendEmail.
  ///
  /// In en, this message translates to:
  /// **'Send an email'**
  String get sendEmail;

  /// No description provided for @searchUsers.
  ///
  /// In en, this message translates to:
  /// **'Name, phone number or email'**
  String get searchUsers;

  /// No description provided for @noUsers.
  ///
  /// In en, this message translates to:
  /// **'No one has signed in to the app yet'**
  String get noUsers;

  /// No description provided for @noUsersFound.
  ///
  /// In en, this message translates to:
  /// **'No one matches this search'**
  String get noUsersFound;

  /// No description provided for @joined.
  ///
  /// In en, this message translates to:
  /// **'Joined {date}'**
  String joined(String date);

  /// No description provided for @days7.
  ///
  /// In en, this message translates to:
  /// **'7 days'**
  String get days7;

  /// No description provided for @days30.
  ///
  /// In en, this message translates to:
  /// **'30 days'**
  String get days30;

  /// No description provided for @days90.
  ///
  /// In en, this message translates to:
  /// **'90 days'**
  String get days90;

  /// No description provided for @customRange.
  ///
  /// In en, this message translates to:
  /// **'Choose dates'**
  String get customRange;

  /// No description provided for @noStats.
  ///
  /// In en, this message translates to:
  /// **'No numbers yet'**
  String get noStats;

  /// No description provided for @noStatsText.
  ///
  /// In en, this message translates to:
  /// **'Numbers show up once people use the latest build of your app.'**
  String get noStatsText;

  /// No description provided for @rangeDates.
  ///
  /// In en, this message translates to:
  /// **'{from} – {to} · {zone}'**
  String rangeDates(String from, String to, String zone);

  /// No description provided for @everyDay.
  ///
  /// In en, this message translates to:
  /// **'Every day'**
  String get everyDay;

  /// No description provided for @activeUsers.
  ///
  /// In en, this message translates to:
  /// **'Active users'**
  String get activeUsers;

  /// No description provided for @installs.
  ///
  /// In en, this message translates to:
  /// **'Installs'**
  String get installs;

  /// No description provided for @sessions.
  ///
  /// In en, this message translates to:
  /// **'Sessions'**
  String get sessions;

  /// No description provided for @activeAvg.
  ///
  /// In en, this message translates to:
  /// **'Active a day'**
  String get activeAvg;

  /// No description provided for @weeklyActive.
  ///
  /// In en, this message translates to:
  /// **'Active this week'**
  String get weeklyActive;

  /// No description provided for @monthlyActive.
  ///
  /// In en, this message translates to:
  /// **'Active this month'**
  String get monthlyActive;

  /// No description provided for @vsPrevious.
  ///
  /// In en, this message translates to:
  /// **'{change} vs before'**
  String vsPrevious(String change);

  /// No description provided for @retention.
  ///
  /// In en, this message translates to:
  /// **'Who comes back'**
  String get retention;

  /// No description provided for @platforms.
  ///
  /// In en, this message translates to:
  /// **'Platforms'**
  String get platforms;

  /// No description provided for @countries.
  ///
  /// In en, this message translates to:
  /// **'Countries'**
  String get countries;

  /// No description provided for @screens.
  ///
  /// In en, this message translates to:
  /// **'Screens'**
  String get screens;

  /// No description provided for @chartLabel.
  ///
  /// In en, this message translates to:
  /// **'{metric} every day: {total} in all, {highest} on the busiest day'**
  String chartLabel(String metric, String total, String highest);

  /// No description provided for @sendNotification.
  ///
  /// In en, this message translates to:
  /// **'Send a notification'**
  String get sendNotification;

  /// No description provided for @sendsToEveryone.
  ///
  /// In en, this message translates to:
  /// **'To everyone who uses {app}'**
  String sendsToEveryone(String app);

  /// No description provided for @inboxAndPush.
  ///
  /// In en, this message translates to:
  /// **'It lands in the app\'s inbox, and as a push on phones that allow it.'**
  String get inboxAndPush;

  /// No description provided for @inboxOnly.
  ///
  /// In en, this message translates to:
  /// **'It lands in the app\'s inbox. Pushes need a plan with push and the app\'s Firebase key, set on the dashboard.'**
  String get inboxOnly;

  /// No description provided for @notificationTitle.
  ///
  /// In en, this message translates to:
  /// **'Title'**
  String get notificationTitle;

  /// No description provided for @notificationMessage.
  ///
  /// In en, this message translates to:
  /// **'Message'**
  String get notificationMessage;

  /// No description provided for @previewOnPhone.
  ///
  /// In en, this message translates to:
  /// **'How it looks on a phone'**
  String get previewOnPhone;

  /// No description provided for @sendNow.
  ///
  /// In en, this message translates to:
  /// **'Send now'**
  String get sendNow;

  /// No description provided for @sendLimit.
  ///
  /// In en, this message translates to:
  /// **'Up to 10 an hour, with the ones sent from the dashboard.'**
  String get sendLimit;

  /// No description provided for @sendToEveryoneTitle.
  ///
  /// In en, this message translates to:
  /// **'Send to everyone?'**
  String get sendToEveryoneTitle;

  /// No description provided for @sendToEveryoneText.
  ///
  /// In en, this message translates to:
  /// **'Everyone who uses {app} gets it now. It can\'t be taken back.'**
  String sendToEveryoneText(String app);

  /// No description provided for @sentBefore.
  ///
  /// In en, this message translates to:
  /// **'Sent before'**
  String get sentBefore;

  /// No description provided for @nothingSent.
  ///
  /// In en, this message translates to:
  /// **'Nothing sent yet.'**
  String get nothingSent;

  /// No description provided for @previewApp.
  ///
  /// In en, this message translates to:
  /// **'Preview your app'**
  String get previewApp;

  /// No description provided for @openInBrowser.
  ///
  /// In en, this message translates to:
  /// **'Open in the browser'**
  String get openInBrowser;

  /// No description provided for @previewDraft.
  ///
  /// In en, this message translates to:
  /// **'Show unpublished pages'**
  String get previewDraft;

  /// No description provided for @previewDraftHelp.
  ///
  /// In en, this message translates to:
  /// **'See your changes before you publish them.'**
  String get previewDraftHelp;

  /// No description provided for @buildsTitle.
  ///
  /// In en, this message translates to:
  /// **'Builds & publishing'**
  String get buildsTitle;

  /// No description provided for @builds.
  ///
  /// In en, this message translates to:
  /// **'Builds & downloads'**
  String get builds;

  /// No description provided for @publishing.
  ///
  /// In en, this message translates to:
  /// **'Publishing'**
  String get publishing;

  /// No description provided for @publishManaged.
  ///
  /// In en, this message translates to:
  /// **'We publish for you'**
  String get publishManaged;

  /// No description provided for @publishSelf.
  ///
  /// In en, this message translates to:
  /// **'You publish on your own store accounts'**
  String get publishSelf;

  /// No description provided for @noBuilds.
  ///
  /// In en, this message translates to:
  /// **'No builds yet.'**
  String get noBuilds;

  /// No description provided for @startedAt.
  ///
  /// In en, this message translates to:
  /// **'Started {date}'**
  String startedAt(String date);

  /// No description provided for @finishedAt.
  ///
  /// In en, this message translates to:
  /// **'Finished {date}'**
  String finishedAt(String date);

  /// No description provided for @yourAppTools.
  ///
  /// In en, this message translates to:
  /// **'Your app'**
  String get yourAppTools;

  /// No description provided for @account.
  ///
  /// In en, this message translates to:
  /// **'Account'**
  String get account;

  /// No description provided for @planAndStorage.
  ///
  /// In en, this message translates to:
  /// **'Plan & storage'**
  String get planAndStorage;

  /// No description provided for @settings.
  ///
  /// In en, this message translates to:
  /// **'Settings'**
  String get settings;

  /// No description provided for @notificationSettings.
  ///
  /// In en, this message translates to:
  /// **'Notifications'**
  String get notificationSettings;

  /// No description provided for @signedInDevices.
  ///
  /// In en, this message translates to:
  /// **'Signed-in devices'**
  String get signedInDevices;

  /// No description provided for @biometricLock.
  ///
  /// In en, this message translates to:
  /// **'Unlock with fingerprint or face'**
  String get biometricLock;

  /// No description provided for @biometricUnavailable.
  ///
  /// In en, this message translates to:
  /// **'This phone has no fingerprint, face or screen lock set up.'**
  String get biometricUnavailable;

  /// No description provided for @help.
  ///
  /// In en, this message translates to:
  /// **'Help'**
  String get help;

  /// No description provided for @helpWhatsapp.
  ///
  /// In en, this message translates to:
  /// **'Talk to us on WhatsApp'**
  String get helpWhatsapp;

  /// No description provided for @helpEmail.
  ///
  /// In en, this message translates to:
  /// **'Email us'**
  String get helpEmail;

  /// No description provided for @helpCenter.
  ///
  /// In en, this message translates to:
  /// **'Guides'**
  String get helpCenter;

  /// No description provided for @legal.
  ///
  /// In en, this message translates to:
  /// **'Legal'**
  String get legal;

  /// No description provided for @terms.
  ///
  /// In en, this message translates to:
  /// **'Terms of service'**
  String get terms;

  /// No description provided for @privacy.
  ///
  /// In en, this message translates to:
  /// **'Privacy policy'**
  String get privacy;

  /// No description provided for @signOut.
  ///
  /// In en, this message translates to:
  /// **'Sign out'**
  String get signOut;

  /// No description provided for @signOutTitle.
  ///
  /// In en, this message translates to:
  /// **'Sign out of Yallapp Business?'**
  String get signOutTitle;

  /// No description provided for @signOutText.
  ///
  /// In en, this message translates to:
  /// **'This phone stops getting your notifications.'**
  String get signOutText;

  /// No description provided for @appVersion.
  ///
  /// In en, this message translates to:
  /// **'Version {version}'**
  String appVersion(String version);

  /// No description provided for @phoneLanguage.
  ///
  /// In en, this message translates to:
  /// **'The phone\'s language'**
  String get phoneLanguage;

  /// No description provided for @languageHelp.
  ///
  /// In en, this message translates to:
  /// **'The same choice as the dashboard\'s language. Your notifications follow it too.'**
  String get languageHelp;

  /// No description provided for @pushOff.
  ///
  /// In en, this message translates to:
  /// **'Notifications aren\'t set up in this build of the app.'**
  String get pushOff;

  /// No description provided for @pushSettingsHelp.
  ///
  /// In en, this message translates to:
  /// **'Choose what this phone tells you about.'**
  String get pushSettingsHelp;

  /// No description provided for @pushNewOrder.
  ///
  /// In en, this message translates to:
  /// **'New orders'**
  String get pushNewOrder;

  /// No description provided for @pushNewOrderHelp.
  ///
  /// In en, this message translates to:
  /// **'When an order is paid.'**
  String get pushNewOrderHelp;

  /// No description provided for @pushNewBooking.
  ///
  /// In en, this message translates to:
  /// **'New bookings'**
  String get pushNewBooking;

  /// No description provided for @pushNewBookingHelp.
  ///
  /// In en, this message translates to:
  /// **'When an appointment is booked.'**
  String get pushNewBookingHelp;

  /// No description provided for @pushNewMessage.
  ///
  /// In en, this message translates to:
  /// **'New messages'**
  String get pushNewMessage;

  /// No description provided for @pushNewMessageHelp.
  ///
  /// In en, this message translates to:
  /// **'When someone writes about a listing, or a student asks in a course.'**
  String get pushNewMessageHelp;

  /// No description provided for @pushPayment.
  ///
  /// In en, this message translates to:
  /// **'Payments'**
  String get pushPayment;

  /// No description provided for @pushPaymentHelp.
  ///
  /// In en, this message translates to:
  /// **'Donations, and your payments to Yallapp.'**
  String get pushPaymentHelp;

  /// No description provided for @pushBuild.
  ///
  /// In en, this message translates to:
  /// **'Builds'**
  String get pushBuild;

  /// No description provided for @pushBuildHelp.
  ///
  /// In en, this message translates to:
  /// **'When a build is ready or fails.'**
  String get pushBuildHelp;

  /// No description provided for @pushUpdates.
  ///
  /// In en, this message translates to:
  /// **'Updates from Yallapp'**
  String get pushUpdates;

  /// No description provided for @pushUpdatesHelp.
  ///
  /// In en, this message translates to:
  /// **'Our news, maintenance and offers.'**
  String get pushUpdatesHelp;

  /// No description provided for @pushNotices.
  ///
  /// In en, this message translates to:
  /// **'Account notices'**
  String get pushNotices;

  /// No description provided for @pushNoticesHelp.
  ///
  /// In en, this message translates to:
  /// **'The plan ending, storage, app users and your site.'**
  String get pushNoticesHelp;

  /// No description provided for @devicesHelp.
  ///
  /// In en, this message translates to:
  /// **'Phones signed in to Yallapp Business. They\'re also listed on the dashboard.'**
  String get devicesHelp;

  /// No description provided for @thisPhone.
  ///
  /// In en, this message translates to:
  /// **'This phone'**
  String get thisPhone;

  /// No description provided for @lastSeen.
  ///
  /// In en, this message translates to:
  /// **'last used {when}'**
  String lastSeen(String when);

  /// No description provided for @signOutDeviceTitle.
  ///
  /// In en, this message translates to:
  /// **'Sign out {name}?'**
  String signOutDeviceTitle(String name);

  /// No description provided for @signOutAll.
  ///
  /// In en, this message translates to:
  /// **'Sign out every phone'**
  String get signOutAll;

  /// No description provided for @signOutAllTitle.
  ///
  /// In en, this message translates to:
  /// **'Sign out every phone?'**
  String get signOutAllTitle;

  /// No description provided for @signOutAllText.
  ///
  /// In en, this message translates to:
  /// **'Every phone, this one too, has to sign in again. The website stays signed in.'**
  String get signOutAllText;

  /// No description provided for @noPlan.
  ///
  /// In en, this message translates to:
  /// **'No plan'**
  String get noPlan;

  /// No description provided for @planEnded.
  ///
  /// In en, this message translates to:
  /// **'Ended on {date}'**
  String planEnded(String date);

  /// No description provided for @nextPlan.
  ///
  /// In en, this message translates to:
  /// **'{plan} starts on {date}'**
  String nextPlan(String plan, String date);

  /// No description provided for @goodMorning.
  ///
  /// In en, this message translates to:
  /// **'Good morning, {name}'**
  String goodMorning(String name);

  /// No description provided for @goodAfternoon.
  ///
  /// In en, this message translates to:
  /// **'Good afternoon, {name}'**
  String goodAfternoon(String name);

  /// No description provided for @goodEvening.
  ///
  /// In en, this message translates to:
  /// **'Good evening, {name}'**
  String goodEvening(String name);

  /// No description provided for @switchAppLabel.
  ///
  /// In en, this message translates to:
  /// **'{name}. Switch app'**
  String switchAppLabel(String name);

  /// No description provided for @bellUnread.
  ///
  /// In en, this message translates to:
  /// **'Updates from Yallapp, {count} unread'**
  String bellUnread(int count);

  /// No description provided for @unreadCount.
  ///
  /// In en, this message translates to:
  /// **'{count} unread'**
  String unreadCount(int count);

  /// No description provided for @buildVersion.
  ///
  /// In en, this message translates to:
  /// **'Version {version} (build {number})'**
  String buildVersion(String version, int number);

  /// No description provided for @usersMatches.
  ///
  /// In en, this message translates to:
  /// **'{matches} of {total} users'**
  String usersMatches(int matches, int total);

  /// No description provided for @appearance.
  ///
  /// In en, this message translates to:
  /// **'Appearance'**
  String get appearance;

  /// No description provided for @themeSystem.
  ///
  /// In en, this message translates to:
  /// **'Same as the phone'**
  String get themeSystem;

  /// No description provided for @themeSystemHelp.
  ///
  /// In en, this message translates to:
  /// **'Light or dark as your phone is set.'**
  String get themeSystemHelp;

  /// No description provided for @themeLight.
  ///
  /// In en, this message translates to:
  /// **'Light'**
  String get themeLight;

  /// No description provided for @themeDark.
  ///
  /// In en, this message translates to:
  /// **'Dark'**
  String get themeDark;

  /// No description provided for @changeTime.
  ///
  /// In en, this message translates to:
  /// **'Change time'**
  String get changeTime;

  /// No description provided for @moveNow.
  ///
  /// In en, this message translates to:
  /// **'Now on {day} at {time}'**
  String moveNow(String day, String time);

  /// No description provided for @moveIntro.
  ///
  /// In en, this message translates to:
  /// **'The times your app offers for this service ({zone}). The customer is told in the app.'**
  String moveIntro(String zone);

  /// No description provided for @anyoneFree.
  ///
  /// In en, this message translates to:
  /// **'Anyone free'**
  String get anyoneFree;

  /// No description provided for @noFreeTimes.
  ///
  /// In en, this message translates to:
  /// **'No free times in these days. Try the next days.'**
  String get noFreeTimes;

  /// No description provided for @previousDays.
  ///
  /// In en, this message translates to:
  /// **'Previous days'**
  String get previousDays;

  /// No description provided for @nextDays.
  ///
  /// In en, this message translates to:
  /// **'Next days'**
  String get nextDays;

  /// No description provided for @moveWhen.
  ///
  /// In en, this message translates to:
  /// **'{day} at {time}'**
  String moveWhen(String day, String time);

  /// No description provided for @moveConfirmTitle.
  ///
  /// In en, this message translates to:
  /// **'Move to {when}?'**
  String moveConfirmTitle(String when);

  /// No description provided for @moveConfirmText.
  ///
  /// In en, this message translates to:
  /// **'{name} is told in the app.'**
  String moveConfirmText(String name);

  /// No description provided for @theCustomer.
  ///
  /// In en, this message translates to:
  /// **'The customer'**
  String get theCustomer;

  /// No description provided for @moveAction.
  ///
  /// In en, this message translates to:
  /// **'Move'**
  String get moveAction;

  /// No description provided for @movedTo.
  ///
  /// In en, this message translates to:
  /// **'Moved to {when}'**
  String movedTo(String when);

  /// No description provided for @sendNowShort.
  ///
  /// In en, this message translates to:
  /// **'Now'**
  String get sendNowShort;

  /// No description provided for @sendLater.
  ///
  /// In en, this message translates to:
  /// **'Later'**
  String get sendLater;

  /// No description provided for @laterZone.
  ///
  /// In en, this message translates to:
  /// **'In your app\'s time zone, {zone}. Yallapp sends it within 5 minutes of that time.'**
  String laterZone(String zone);

  /// No description provided for @sendOn.
  ///
  /// In en, this message translates to:
  /// **'Send on'**
  String get sendOn;

  /// No description provided for @sendAt.
  ///
  /// In en, this message translates to:
  /// **'Send at'**
  String get sendAt;

  /// No description provided for @schedule.
  ///
  /// In en, this message translates to:
  /// **'Schedule'**
  String get schedule;

  /// No description provided for @scheduledFor.
  ///
  /// In en, this message translates to:
  /// **'Scheduled for {day} at {time}'**
  String scheduledFor(String day, String time);

  /// No description provided for @scheduledTitle.
  ///
  /// In en, this message translates to:
  /// **'Scheduled'**
  String get scheduledTitle;

  /// No description provided for @nothingScheduled.
  ///
  /// In en, this message translates to:
  /// **'Nothing scheduled.'**
  String get nothingScheduled;

  /// No description provided for @goesOut.
  ///
  /// In en, this message translates to:
  /// **'Goes out {day} at {time}'**
  String goesOut(String day, String time);

  /// No description provided for @sending.
  ///
  /// In en, this message translates to:
  /// **'Sending'**
  String get sending;

  /// No description provided for @notSent.
  ///
  /// In en, this message translates to:
  /// **'Not sent'**
  String get notSent;

  /// No description provided for @edit.
  ///
  /// In en, this message translates to:
  /// **'Edit'**
  String get edit;

  /// No description provided for @editScheduled.
  ///
  /// In en, this message translates to:
  /// **'Change the notification'**
  String get editScheduled;

  /// No description provided for @saveChanges.
  ///
  /// In en, this message translates to:
  /// **'Save changes'**
  String get saveChanges;

  /// No description provided for @cancelScheduled.
  ///
  /// In en, this message translates to:
  /// **'Cancel it'**
  String get cancelScheduled;

  /// No description provided for @cancelScheduledTitle.
  ///
  /// In en, this message translates to:
  /// **'Cancel this notification?'**
  String get cancelScheduledTitle;

  /// No description provided for @scheduledCancelled.
  ///
  /// In en, this message translates to:
  /// **'Cancelled. It won\'t be sent.'**
  String get scheduledCancelled;

  /// No description provided for @askOwner.
  ///
  /// In en, this message translates to:
  /// **'Ask the owner'**
  String get askOwner;

  /// No description provided for @askOwnerText.
  ///
  /// In en, this message translates to:
  /// **'Your role on this team doesn\'t include this. Ask the owner of the business.'**
  String get askOwnerText;

  /// No description provided for @planOwnerOnly.
  ///
  /// In en, this message translates to:
  /// **'Only the owner of the business sees the plan, the storage and payments.'**
  String get planOwnerOnly;

  /// No description provided for @roleOwner.
  ///
  /// In en, this message translates to:
  /// **'Owner'**
  String get roleOwner;

  /// No description provided for @roleManager.
  ///
  /// In en, this message translates to:
  /// **'Manager'**
  String get roleManager;

  /// No description provided for @roleStaff.
  ///
  /// In en, this message translates to:
  /// **'Staff'**
  String get roleStaff;

  /// No description provided for @roleManagerHelp.
  ///
  /// In en, this message translates to:
  /// **'Everything except the plan, payments, the team, and changing an app\'s type or where its content comes from.'**
  String get roleManagerHelp;

  /// No description provided for @roleStaffHelp.
  ///
  /// In en, this message translates to:
  /// **'Only what you tick below.'**
  String get roleStaffHelp;

  /// No description provided for @areaOrders.
  ///
  /// In en, this message translates to:
  /// **'Orders & kitchen'**
  String get areaOrders;

  /// No description provided for @areaBookings.
  ///
  /// In en, this message translates to:
  /// **'Bookings & appointments'**
  String get areaBookings;

  /// No description provided for @areaEvents.
  ///
  /// In en, this message translates to:
  /// **'Events & check-in'**
  String get areaEvents;

  /// No description provided for @areaDonations.
  ///
  /// In en, this message translates to:
  /// **'Donations'**
  String get areaDonations;

  /// No description provided for @areaCatalog.
  ///
  /// In en, this message translates to:
  /// **'Catalog & content'**
  String get areaCatalog;

  /// No description provided for @areaMedia.
  ///
  /// In en, this message translates to:
  /// **'Media'**
  String get areaMedia;

  /// No description provided for @areaMessages.
  ///
  /// In en, this message translates to:
  /// **'Messages'**
  String get areaMessages;

  /// No description provided for @areaAppUsers.
  ///
  /// In en, this message translates to:
  /// **'App users'**
  String get areaAppUsers;

  /// No description provided for @areaAnalytics.
  ///
  /// In en, this message translates to:
  /// **'Analytics'**
  String get areaAnalytics;

  /// No description provided for @areaNotifications.
  ///
  /// In en, this message translates to:
  /// **'Notifications to app users'**
  String get areaNotifications;

  /// No description provided for @areaSalaries.
  ///
  /// In en, this message translates to:
  /// **'Salaries (schools)'**
  String get areaSalaries;

  /// No description provided for @everything.
  ///
  /// In en, this message translates to:
  /// **'Everything'**
  String get everything;

  /// No description provided for @allApps.
  ///
  /// In en, this message translates to:
  /// **'All apps'**
  String get allApps;

  /// No description provided for @switchBusiness.
  ///
  /// In en, this message translates to:
  /// **'Switch business'**
  String get switchBusiness;

  /// No description provided for @businessesTitle.
  ///
  /// In en, this message translates to:
  /// **'Your businesses'**
  String get businessesTitle;

  /// No description provided for @roleOn.
  ///
  /// In en, this message translates to:
  /// **'{role} on {business}'**
  String roleOn(String role, String business);

  /// No description provided for @team.
  ///
  /// In en, this message translates to:
  /// **'Team'**
  String get team;

  /// No description provided for @teamIntro.
  ///
  /// In en, this message translates to:
  /// **'The people who work with you. Each signs in with their own email and password and sees only what their role allows.'**
  String get teamIntro;

  /// No description provided for @you.
  ///
  /// In en, this message translates to:
  /// **'You'**
  String get you;

  /// No description provided for @invitationsWaiting.
  ///
  /// In en, this message translates to:
  /// **'Invitations waiting'**
  String get invitationsWaiting;

  /// No description provided for @invitationExpires.
  ///
  /// In en, this message translates to:
  /// **'The link works until {date}'**
  String invitationExpires(String date);

  /// No description provided for @invitationExpired.
  ///
  /// In en, this message translates to:
  /// **'Expired'**
  String get invitationExpired;

  /// No description provided for @resendInvite.
  ///
  /// In en, this message translates to:
  /// **'Send again'**
  String get resendInvite;

  /// No description provided for @cancelInvite.
  ///
  /// In en, this message translates to:
  /// **'Cancel invitation'**
  String get cancelInvite;

  /// No description provided for @inviteSentAgain.
  ///
  /// In en, this message translates to:
  /// **'Invitation sent again.'**
  String get inviteSentAgain;

  /// No description provided for @inviteCancelled.
  ///
  /// In en, this message translates to:
  /// **'Invitation cancelled.'**
  String get inviteCancelled;

  /// No description provided for @inviteSomeone.
  ///
  /// In en, this message translates to:
  /// **'Invite someone'**
  String get inviteSomeone;

  /// No description provided for @inviteHelp.
  ///
  /// In en, this message translates to:
  /// **'We email them a link to join. It works once, for 7 days.'**
  String get inviteHelp;

  /// No description provided for @personName.
  ///
  /// In en, this message translates to:
  /// **'Name'**
  String get personName;

  /// No description provided for @role.
  ///
  /// In en, this message translates to:
  /// **'Role'**
  String get role;

  /// No description provided for @whatStaff.
  ///
  /// In en, this message translates to:
  /// **'What Staff can work on'**
  String get whatStaff;

  /// No description provided for @sendInvite.
  ///
  /// In en, this message translates to:
  /// **'Send invitation'**
  String get sendInvite;

  /// No description provided for @inviteSent.
  ///
  /// In en, this message translates to:
  /// **'Invitation sent to {email}.'**
  String inviteSent(String email);

  /// No description provided for @changeAccess.
  ///
  /// In en, this message translates to:
  /// **'Change access'**
  String get changeAccess;

  /// No description provided for @accessSaved.
  ///
  /// In en, this message translates to:
  /// **'Saved. It applies at once.'**
  String get accessSaved;

  /// No description provided for @removeMember.
  ///
  /// In en, this message translates to:
  /// **'Remove from the team'**
  String get removeMember;

  /// No description provided for @removeMemberTitle.
  ///
  /// In en, this message translates to:
  /// **'Remove {name}?'**
  String removeMemberTitle(String name);

  /// No description provided for @removeMemberText.
  ///
  /// In en, this message translates to:
  /// **'They\'re signed out at once, on the website and on every phone.'**
  String get removeMemberText;

  /// No description provided for @memberRemoved.
  ///
  /// In en, this message translates to:
  /// **'{name} is off the team.'**
  String memberRemoved(String name);

  /// No description provided for @oneAreaAtLeast.
  ///
  /// In en, this message translates to:
  /// **'Choose at least one thing Staff can work on.'**
  String get oneAreaAtLeast;

  /// No description provided for @enterName.
  ///
  /// In en, this message translates to:
  /// **'Enter their name.'**
  String get enterName;

  /// No description provided for @enterEmail.
  ///
  /// In en, this message translates to:
  /// **'Enter their email.'**
  String get enterEmail;

  /// No description provided for @inboxMessages.
  ///
  /// In en, this message translates to:
  /// **'Messages'**
  String get inboxMessages;

  /// No description provided for @inboxQuestions.
  ///
  /// In en, this message translates to:
  /// **'Questions'**
  String get inboxQuestions;

  /// No description provided for @inboxReviews.
  ///
  /// In en, this message translates to:
  /// **'Reviews'**
  String get inboxReviews;

  /// No description provided for @questionsWaiting.
  ///
  /// In en, this message translates to:
  /// **'Waiting for you'**
  String get questionsWaiting;

  /// No description provided for @questionsAnswered.
  ///
  /// In en, this message translates to:
  /// **'Answered'**
  String get questionsAnswered;

  /// No description provided for @noQuestions.
  ///
  /// In en, this message translates to:
  /// **'No questions here'**
  String get noQuestions;

  /// No description provided for @noQuestionsText.
  ///
  /// In en, this message translates to:
  /// **'Questions students ask in your courses arrive here.'**
  String get noQuestionsText;

  /// No description provided for @inCourse.
  ///
  /// In en, this message translates to:
  /// **'in {course}'**
  String inCourse(String course);

  /// No description provided for @questionTitle.
  ///
  /// In en, this message translates to:
  /// **'Question'**
  String get questionTitle;

  /// No description provided for @writeAnswer.
  ///
  /// In en, this message translates to:
  /// **'Write your answer'**
  String get writeAnswer;

  /// No description provided for @answerSent.
  ///
  /// In en, this message translates to:
  /// **'Answer sent. The student is told.'**
  String get answerSent;

  /// No description provided for @reviewsAll.
  ///
  /// In en, this message translates to:
  /// **'All'**
  String get reviewsAll;

  /// No description provided for @reviewsUnreplied.
  ///
  /// In en, this message translates to:
  /// **'No reply'**
  String get reviewsUnreplied;

  /// No description provided for @noReviews.
  ///
  /// In en, this message translates to:
  /// **'No reviews here'**
  String get noReviews;

  /// No description provided for @noReviewsText.
  ///
  /// In en, this message translates to:
  /// **'Reviews students write about your courses arrive here.'**
  String get noReviewsText;

  /// No description provided for @ratingOutOf.
  ///
  /// In en, this message translates to:
  /// **'{rating} out of 5'**
  String ratingOutOf(String rating);

  /// No description provided for @noRatingYet.
  ///
  /// In en, this message translates to:
  /// **'No reviews shown in the app yet.'**
  String get noRatingYet;

  /// No description provided for @hiddenFromOthers.
  ///
  /// In en, this message translates to:
  /// **'Hidden from others'**
  String get hiddenFromOthers;

  /// No description provided for @hideReview.
  ///
  /// In en, this message translates to:
  /// **'Hide'**
  String get hideReview;

  /// No description provided for @showReview.
  ///
  /// In en, this message translates to:
  /// **'Show again'**
  String get showReview;

  /// No description provided for @reviewHiddenDone.
  ///
  /// In en, this message translates to:
  /// **'Hidden. Only its author sees it.'**
  String get reviewHiddenDone;

  /// No description provided for @reviewShownDone.
  ///
  /// In en, this message translates to:
  /// **'It shows in the app again.'**
  String get reviewShownDone;

  /// No description provided for @replyToReview.
  ///
  /// In en, this message translates to:
  /// **'Reply'**
  String get replyToReview;

  /// No description provided for @changeReply.
  ///
  /// In en, this message translates to:
  /// **'Change the reply'**
  String get changeReply;

  /// No description provided for @removeReply.
  ///
  /// In en, this message translates to:
  /// **'Remove the reply'**
  String get removeReply;

  /// No description provided for @yourReply.
  ///
  /// In en, this message translates to:
  /// **'Your reply'**
  String get yourReply;

  /// No description provided for @replyPublicHelp.
  ///
  /// In en, this message translates to:
  /// **'Everyone sees it under the review in your app.'**
  String get replyPublicHelp;

  /// No description provided for @replySaved.
  ///
  /// In en, this message translates to:
  /// **'Reply saved'**
  String get replySaved;

  /// No description provided for @replyRemoved.
  ///
  /// In en, this message translates to:
  /// **'Reply removed'**
  String get replyRemoved;

  /// No description provided for @pushNewReview.
  ///
  /// In en, this message translates to:
  /// **'New reviews'**
  String get pushNewReview;

  /// No description provided for @pushNewReviewHelp.
  ///
  /// In en, this message translates to:
  /// **'When a student reviews a course.'**
  String get pushNewReviewHelp;

  /// No description provided for @members.
  ///
  /// In en, this message translates to:
  /// **'Members'**
  String get members;

  /// No description provided for @scanMembers.
  ///
  /// In en, this message translates to:
  /// **'Scan members'**
  String get scanMembers;

  /// No description provided for @memberScanHint.
  ///
  /// In en, this message translates to:
  /// **'Hold the member\'s QR code inside the frame.'**
  String get memberScanHint;

  /// No description provided for @memberCameraLabel.
  ///
  /// In en, this message translates to:
  /// **'Camera, point it at the member\'s QR code'**
  String get memberCameraLabel;

  /// No description provided for @typeMemberCodeTitle.
  ///
  /// In en, this message translates to:
  /// **'Check a member by their code'**
  String get typeMemberCodeTitle;

  /// No description provided for @memberCodeLabel.
  ///
  /// In en, this message translates to:
  /// **'Member code'**
  String get memberCodeLabel;

  /// No description provided for @findByName.
  ///
  /// In en, this message translates to:
  /// **'Find by name'**
  String get findByName;

  /// No description provided for @welcomeIn.
  ///
  /// In en, this message translates to:
  /// **'Welcome in'**
  String get welcomeIn;

  /// No description provided for @alreadyInToday.
  ///
  /// In en, this message translates to:
  /// **'Already in today'**
  String get alreadyInToday;

  /// No description provided for @alreadyInAt.
  ///
  /// In en, this message translates to:
  /// **'Checked in today at {time}'**
  String alreadyInAt(String time);

  /// No description provided for @membershipEnded.
  ///
  /// In en, this message translates to:
  /// **'Membership ended'**
  String get membershipEnded;

  /// No description provided for @endedOn.
  ///
  /// In en, this message translates to:
  /// **'Ended on {date}'**
  String endedOn(String date);

  /// No description provided for @membershipCancelled.
  ///
  /// In en, this message translates to:
  /// **'Membership cancelled'**
  String get membershipCancelled;

  /// No description provided for @membershipNotStarted.
  ///
  /// In en, this message translates to:
  /// **'Membership not started yet'**
  String get membershipNotStarted;

  /// No description provided for @noClassesLeft.
  ///
  /// In en, this message translates to:
  /// **'No classes left'**
  String get noClassesLeft;

  /// No description provided for @notAMemberCode.
  ///
  /// In en, this message translates to:
  /// **'Not a member code of this app'**
  String get notAMemberCode;

  /// No description provided for @memberNotFound.
  ///
  /// In en, this message translates to:
  /// **'No membership has this code'**
  String get memberNotFound;

  /// No description provided for @checkInNamed.
  ///
  /// In en, this message translates to:
  /// **'Check in {name}'**
  String checkInNamed(String name);

  /// No description provided for @searchMembers.
  ///
  /// In en, this message translates to:
  /// **'Name or mobile number'**
  String get searchMembers;

  /// No description provided for @noMembersFound.
  ///
  /// In en, this message translates to:
  /// **'No members match this search'**
  String get noMembersFound;

  /// No description provided for @noMembers.
  ///
  /// In en, this message translates to:
  /// **'No members yet'**
  String get noMembers;

  /// No description provided for @cameInToday.
  ///
  /// In en, this message translates to:
  /// **'Came in today'**
  String get cameInToday;

  /// No description provided for @nobodyInYet.
  ///
  /// In en, this message translates to:
  /// **'Nobody has checked in today yet.'**
  String get nobodyInYet;

  /// No description provided for @checkedInBy.
  ///
  /// In en, this message translates to:
  /// **'{time} · by {name}'**
  String checkedInBy(String time, String name);

  /// No description provided for @inAt.
  ///
  /// In en, this message translates to:
  /// **'In at {time}'**
  String inAt(String time);

  /// No description provided for @memberUntil.
  ///
  /// In en, this message translates to:
  /// **'until {date}'**
  String memberUntil(String date);

  /// No description provided for @unlimitedClasses.
  ///
  /// In en, this message translates to:
  /// **'Unlimited classes'**
  String get unlimitedClasses;

  /// No description provided for @memberCheckInsToday.
  ///
  /// In en, this message translates to:
  /// **'Members in today'**
  String get memberCheckInsToday;

  /// No description provided for @ticketCountsNoLimit.
  ///
  /// In en, this message translates to:
  /// **'{used} in · {left} to come · no capacity limit'**
  String ticketCountsNoLimit(String used, String left);

  /// No description provided for @questionHiddenNote.
  ///
  /// In en, this message translates to:
  /// **'Hidden from others: only the student who asked sees it in the app. Hiding doesn\'t answer it.'**
  String get questionHiddenNote;

  /// No description provided for @hideQuestion.
  ///
  /// In en, this message translates to:
  /// **'Hide the question'**
  String get hideQuestion;

  /// No description provided for @showQuestion.
  ///
  /// In en, this message translates to:
  /// **'Show the question again'**
  String get showQuestion;

  /// No description provided for @hideAnswerOf.
  ///
  /// In en, this message translates to:
  /// **'Hide the answer of {name}'**
  String hideAnswerOf(String name);

  /// No description provided for @showAnswerOf.
  ///
  /// In en, this message translates to:
  /// **'Show again the answer of {name}'**
  String showAnswerOf(String name);

  /// No description provided for @frozen.
  ///
  /// In en, this message translates to:
  /// **'Frozen'**
  String get frozen;

  /// No description provided for @frozenUntil.
  ///
  /// In en, this message translates to:
  /// **'Frozen until {date}'**
  String frozenUntil(String date);

  /// No description provided for @frozenUntilUnfrozen.
  ///
  /// In en, this message translates to:
  /// **'Frozen until you unfreeze it'**
  String get frozenUntilUnfrozen;

  /// No description provided for @freezesOn.
  ///
  /// In en, this message translates to:
  /// **'Freezes on {date}'**
  String freezesOn(String date);

  /// No description provided for @freeze.
  ///
  /// In en, this message translates to:
  /// **'Freeze'**
  String get freeze;

  /// No description provided for @freezeNamed.
  ///
  /// In en, this message translates to:
  /// **'Freeze the membership of {name}'**
  String freezeNamed(String name);

  /// No description provided for @unfreeze.
  ///
  /// In en, this message translates to:
  /// **'Unfreeze'**
  String get unfreeze;

  /// No description provided for @removeFreeze.
  ///
  /// In en, this message translates to:
  /// **'Remove the freeze'**
  String get removeFreeze;

  /// No description provided for @freezeFrom.
  ///
  /// In en, this message translates to:
  /// **'First frozen day'**
  String get freezeFrom;

  /// No description provided for @freezeBackOn.
  ///
  /// In en, this message translates to:
  /// **'Back on'**
  String get freezeBackOn;

  /// No description provided for @freezeNoEnd.
  ///
  /// In en, this message translates to:
  /// **'Until you unfreeze it'**
  String get freezeNoEnd;

  /// No description provided for @freezeHelp.
  ///
  /// In en, this message translates to:
  /// **'While frozen, the door doesn\'t let them in and they can\'t book classes. The end date moves later by the days it\'s frozen.'**
  String get freezeHelp;

  /// No description provided for @frozenDone.
  ///
  /// In en, this message translates to:
  /// **'The membership is frozen.'**
  String get frozenDone;

  /// No description provided for @unfrozenDone.
  ///
  /// In en, this message translates to:
  /// **'The membership isn\'t frozen any more.'**
  String get unfrozenDone;

  /// No description provided for @switchedTo.
  ///
  /// In en, this message translates to:
  /// **'Now working on {business}'**
  String switchedTo(String business);

  /// No description provided for @uploadRefused.
  ///
  /// In en, this message translates to:
  /// **'The media server refused the upload (HTTP {status}). Its firewall may be blocking uploads. Try again later, or message us on WhatsApp if it keeps happening.'**
  String uploadRefused(String status);

  /// No description provided for @uploadStorageDown.
  ///
  /// In en, this message translates to:
  /// **'Media storage on the server isn\'t available right now (HTTP {status}). Nothing uploaded so far is lost. Try again later, or message us on WhatsApp.'**
  String uploadStorageDown(String status);

  /// No description provided for @uploadChunkTooBig.
  ///
  /// In en, this message translates to:
  /// **'The media server refused a part of this file as too big (HTTP {status}). Message us on WhatsApp.'**
  String uploadChunkTooBig(String status);

  /// No description provided for @deleteAccount.
  ///
  /// In en, this message translates to:
  /// **'Delete my account'**
  String get deleteAccount;

  /// No description provided for @planReadOnlyText.
  ///
  /// In en, this message translates to:
  /// **'Your plan and storage are shown here for your information.'**
  String get planReadOnlyText;

  /// No description provided for @notifyPlanEnded.
  ///
  /// In en, this message translates to:
  /// **'Nothing is sent while the plan has ended, to the app\'s inbox or to phones. Notifications can go out again once it\'s renewed.'**
  String get notifyPlanEnded;

  /// No description provided for @twoStepTitle.
  ///
  /// In en, this message translates to:
  /// **'Enter your code'**
  String get twoStepTitle;

  /// No description provided for @twoStepText.
  ///
  /// In en, this message translates to:
  /// **'Your account uses two-step sign-in. Open your authenticator app and enter the 6-digit code it shows for Yallapp.'**
  String get twoStepText;

  /// No description provided for @twoStepCode.
  ///
  /// In en, this message translates to:
  /// **'Code'**
  String get twoStepCode;

  /// No description provided for @twoStepHint.
  ///
  /// In en, this message translates to:
  /// **'Lost your phone? Enter one of your recovery codes instead.'**
  String get twoStepHint;

  /// No description provided for @twoStepEnter.
  ///
  /// In en, this message translates to:
  /// **'Enter the 6-digit code from your authenticator app, or a recovery code.'**
  String get twoStepEnter;

  /// No description provided for @twoStepWrong.
  ///
  /// In en, this message translates to:
  /// **'That code isn\'t right. Try again, or use a recovery code.'**
  String get twoStepWrong;

  /// No description provided for @twoStepVerify.
  ///
  /// In en, this message translates to:
  /// **'Verify and sign in'**
  String get twoStepVerify;

  /// No description provided for @twoStepOther.
  ///
  /// In en, this message translates to:
  /// **'Sign in with another account'**
  String get twoStepOther;

  /// No description provided for @whatsappInEgypt.
  ///
  /// In en, this message translates to:
  /// **'In Egypt'**
  String get whatsappInEgypt;

  /// No description provided for @whatsappInTurkiye.
  ///
  /// In en, this message translates to:
  /// **'In Türkiye'**
  String get whatsappInTurkiye;

  /// No description provided for @whatsappInternational.
  ///
  /// In en, this message translates to:
  /// **'International'**
  String get whatsappInternational;

  /// No description provided for @chat.
  ///
  /// In en, this message translates to:
  /// **'Chat'**
  String get chat;

  /// No description provided for @areaChat.
  ///
  /// In en, this message translates to:
  /// **'Chat'**
  String get areaChat;

  /// No description provided for @pushNewChat.
  ///
  /// In en, this message translates to:
  /// **'Chat messages'**
  String get pushNewChat;

  /// No description provided for @pushNewChatHelp.
  ///
  /// In en, this message translates to:
  /// **'When someone writes to you in your app\'s chat.'**
  String get pushNewChatHelp;

  /// No description provided for @chatAll.
  ///
  /// In en, this message translates to:
  /// **'All'**
  String get chatAll;

  /// No description provided for @chatUnread.
  ///
  /// In en, this message translates to:
  /// **'Unread'**
  String get chatUnread;

  /// No description provided for @chatGroups.
  ///
  /// In en, this message translates to:
  /// **'Course groups'**
  String get chatGroups;

  /// No description provided for @chatSearch.
  ///
  /// In en, this message translates to:
  /// **'Search by name'**
  String get chatSearch;

  /// No description provided for @chatEmpty.
  ///
  /// In en, this message translates to:
  /// **'No conversations yet'**
  String get chatEmpty;

  /// No description provided for @chatEmptyText.
  ///
  /// In en, this message translates to:
  /// **'When people write to you from your app, their messages show here.'**
  String get chatEmptyText;

  /// No description provided for @chatNoMatches.
  ///
  /// In en, this message translates to:
  /// **'Nothing matches'**
  String get chatNoMatches;

  /// No description provided for @chatExpiring.
  ///
  /// In en, this message translates to:
  /// **'Messages older than a year are deleted from {date}.'**
  String chatExpiring(String date);

  /// No description provided for @chatKeepYear.
  ///
  /// In en, this message translates to:
  /// **'Keep another year'**
  String get chatKeepYear;

  /// No description provided for @chatKept.
  ///
  /// In en, this message translates to:
  /// **'Kept for another year'**
  String get chatKept;

  /// No description provided for @chatKeptUntil.
  ///
  /// In en, this message translates to:
  /// **'Kept until {date}'**
  String chatKeptUntil(String date);

  /// No description provided for @chatExpiresOn.
  ///
  /// In en, this message translates to:
  /// **'Oldest messages deleted on {date}'**
  String chatExpiresOn(String date);

  /// No description provided for @chatCourseGroup.
  ///
  /// In en, this message translates to:
  /// **'Course group'**
  String get chatCourseGroup;

  /// No description provided for @chatYou.
  ///
  /// In en, this message translates to:
  /// **'You: {text}'**
  String chatYou(String text);

  /// No description provided for @chatSentBy.
  ///
  /// In en, this message translates to:
  /// **'Sent by {name}'**
  String chatSentBy(String name);

  /// No description provided for @chatPhoto.
  ///
  /// In en, this message translates to:
  /// **'Photo'**
  String get chatPhoto;

  /// No description provided for @chatVideo.
  ///
  /// In en, this message translates to:
  /// **'Video'**
  String get chatVideo;

  /// No description provided for @chatVoice.
  ///
  /// In en, this message translates to:
  /// **'Voice message'**
  String get chatVoice;

  /// No description provided for @chatFile.
  ///
  /// In en, this message translates to:
  /// **'File'**
  String get chatFile;

  /// No description provided for @chatDeleted.
  ///
  /// In en, this message translates to:
  /// **'Message deleted'**
  String get chatDeleted;

  /// No description provided for @chatReported.
  ///
  /// In en, this message translates to:
  /// **'Reported'**
  String get chatReported;

  /// No description provided for @chatNoMessages.
  ///
  /// In en, this message translates to:
  /// **'No messages yet'**
  String get chatNoMessages;

  /// No description provided for @chatReplyHint.
  ///
  /// In en, this message translates to:
  /// **'Reply as {business}'**
  String chatReplyHint(String business);

  /// No description provided for @chatAttachMedia.
  ///
  /// In en, this message translates to:
  /// **'Attach from Media'**
  String get chatAttachMedia;

  /// No description provided for @chatChooseFile.
  ///
  /// In en, this message translates to:
  /// **'Choose a file'**
  String get chatChooseFile;

  /// No description provided for @chatNoMediaFiles.
  ///
  /// In en, this message translates to:
  /// **'Your Media library is empty. Upload pictures and videos in Media first.'**
  String get chatNoMediaFiles;

  /// No description provided for @chatRemoveFile.
  ///
  /// In en, this message translates to:
  /// **'Remove file'**
  String get chatRemoveFile;

  /// No description provided for @chatNotSent.
  ///
  /// In en, this message translates to:
  /// **'Not sent. Tap to try again.'**
  String get chatNotSent;

  /// No description provided for @chatDeleteMessage.
  ///
  /// In en, this message translates to:
  /// **'Delete message'**
  String get chatDeleteMessage;

  /// No description provided for @chatDeleteMessageText.
  ///
  /// In en, this message translates to:
  /// **'It\'s deleted for everyone, with its file.'**
  String get chatDeleteMessageText;

  /// No description provided for @chatBlock.
  ///
  /// In en, this message translates to:
  /// **'Stop from sending'**
  String get chatBlock;

  /// No description provided for @chatBlockText.
  ///
  /// In en, this message translates to:
  /// **'{name} can still read the chat but can\'t send messages until you allow it again.'**
  String chatBlockText(String name);

  /// No description provided for @chatUnblock.
  ///
  /// In en, this message translates to:
  /// **'Allow to send again'**
  String get chatUnblock;

  /// No description provided for @chatBlocked.
  ///
  /// In en, this message translates to:
  /// **'Can\'t send'**
  String get chatBlocked;

  /// No description provided for @chatClear.
  ///
  /// In en, this message translates to:
  /// **'Delete all messages'**
  String get chatClear;

  /// No description provided for @chatClearText.
  ///
  /// In en, this message translates to:
  /// **'Every message and file in this conversation is deleted for everyone.'**
  String get chatClearText;

  /// No description provided for @chatReports.
  ///
  /// In en, this message translates to:
  /// **'Reports'**
  String get chatReports;

  /// No description provided for @chatReportsOpen.
  ///
  /// In en, this message translates to:
  /// **'Waiting'**
  String get chatReportsOpen;

  /// No description provided for @chatReportsClosed.
  ///
  /// In en, this message translates to:
  /// **'Dealt with'**
  String get chatReportsClosed;

  /// No description provided for @chatNoReports.
  ///
  /// In en, this message translates to:
  /// **'No reports'**
  String get chatNoReports;

  /// No description provided for @chatNoReportsText.
  ///
  /// In en, this message translates to:
  /// **'When someone reports a message in the chat, it shows here.'**
  String get chatNoReportsText;

  /// No description provided for @chatReportBy.
  ///
  /// In en, this message translates to:
  /// **'Reported by {name} · {reason}'**
  String chatReportBy(String name, String reason);

  /// No description provided for @chatReasonSpam.
  ///
  /// In en, this message translates to:
  /// **'Spam'**
  String get chatReasonSpam;

  /// No description provided for @chatReasonAbuse.
  ///
  /// In en, this message translates to:
  /// **'Abuse or harassment'**
  String get chatReasonAbuse;

  /// No description provided for @chatReasonInappropriate.
  ///
  /// In en, this message translates to:
  /// **'Inappropriate content'**
  String get chatReasonInappropriate;

  /// No description provided for @chatReasonOther.
  ///
  /// In en, this message translates to:
  /// **'Something else'**
  String get chatReasonOther;

  /// No description provided for @chatKeepMessage.
  ///
  /// In en, this message translates to:
  /// **'Keep the message'**
  String get chatKeepMessage;

  /// No description provided for @chatDeleteAndBlock.
  ///
  /// In en, this message translates to:
  /// **'Delete and stop the sender'**
  String get chatDeleteAndBlock;

  /// No description provided for @chatOutcomeDismissed.
  ///
  /// In en, this message translates to:
  /// **'Message kept'**
  String get chatOutcomeDismissed;

  /// No description provided for @chatOutcomeDeleted.
  ///
  /// In en, this message translates to:
  /// **'Message deleted'**
  String get chatOutcomeDeleted;

  /// No description provided for @chatOutcomeBlocked.
  ///
  /// In en, this message translates to:
  /// **'Deleted, sender stopped'**
  String get chatOutcomeBlocked;

  /// No description provided for @chatSettings.
  ///
  /// In en, this message translates to:
  /// **'Chat settings'**
  String get chatSettings;

  /// No description provided for @chatOn.
  ///
  /// In en, this message translates to:
  /// **'Chat in the app'**
  String get chatOn;

  /// No description provided for @chatOnHelp.
  ///
  /// In en, this message translates to:
  /// **'People using your app can write to you.'**
  String get chatOnHelp;

  /// No description provided for @chatGroupsHelp.
  ///
  /// In en, this message translates to:
  /// **'Each course has a group where its students talk.'**
  String get chatGroupsHelp;

  /// No description provided for @chatNoPlan.
  ///
  /// In en, this message translates to:
  /// **'Chat comes with the Pro and Business plans.'**
  String get chatNoPlan;

  /// No description provided for @chatOlder.
  ///
  /// In en, this message translates to:
  /// **'Show earlier messages'**
  String get chatOlder;

  /// No description provided for @markPaid.
  ///
  /// In en, this message translates to:
  /// **'Mark as paid'**
  String get markPaid;

  /// No description provided for @foodOrdersTitle.
  ///
  /// In en, this message translates to:
  /// **'Food orders'**
  String get foodOrdersTitle;

  /// No description provided for @shipmentsTitle.
  ///
  /// In en, this message translates to:
  /// **'Shipments'**
  String get shipmentsTitle;

  /// No description provided for @ridesTitle.
  ///
  /// In en, this message translates to:
  /// **'Rides'**
  String get ridesTitle;

  /// No description provided for @marketTab.
  ///
  /// In en, this message translates to:
  /// **'Market'**
  String get marketTab;

  /// No description provided for @marketplaceTitle.
  ///
  /// In en, this message translates to:
  /// **'Marketplace'**
  String get marketplaceTitle;

  /// No description provided for @schoolTitle.
  ///
  /// In en, this message translates to:
  /// **'School'**
  String get schoolTitle;

  /// No description provided for @restaurantsTitle.
  ///
  /// In en, this message translates to:
  /// **'Restaurants'**
  String get restaurantsTitle;

  /// No description provided for @couriersTitle.
  ///
  /// In en, this message translates to:
  /// **'Couriers'**
  String get couriersTitle;

  /// No description provided for @driversTitle.
  ///
  /// In en, this message translates to:
  /// **'Drivers'**
  String get driversTitle;

  /// No description provided for @searchAction.
  ///
  /// In en, this message translates to:
  /// **'Search'**
  String get searchAction;

  /// No description provided for @searchFoodHint.
  ///
  /// In en, this message translates to:
  /// **'Order number, customer or restaurant'**
  String get searchFoodHint;

  /// No description provided for @searchShipmentsHint.
  ///
  /// In en, this message translates to:
  /// **'Shipment number or address'**
  String get searchShipmentsHint;

  /// No description provided for @searchRidesHint.
  ///
  /// In en, this message translates to:
  /// **'Ride number or rider'**
  String get searchRidesHint;

  /// No description provided for @searchMarketHint.
  ///
  /// In en, this message translates to:
  /// **'Order number, customer or vendor'**
  String get searchMarketHint;

  /// No description provided for @closeSearch.
  ///
  /// In en, this message translates to:
  /// **'Close search'**
  String get closeSearch;

  /// No description provided for @filterNew.
  ///
  /// In en, this message translates to:
  /// **'New'**
  String get filterNew;

  /// No description provided for @filterActive.
  ///
  /// In en, this message translates to:
  /// **'Active'**
  String get filterActive;

  /// No description provided for @filterDone.
  ///
  /// In en, this message translates to:
  /// **'Done'**
  String get filterDone;

  /// No description provided for @filterProblems.
  ///
  /// In en, this message translates to:
  /// **'Problems'**
  String get filterProblems;

  /// No description provided for @filterWaiting.
  ///
  /// In en, this message translates to:
  /// **'Waiting'**
  String get filterWaiting;

  /// No description provided for @filterNow.
  ///
  /// In en, this message translates to:
  /// **'Now'**
  String get filterNow;

  /// No description provided for @filterScheduled.
  ///
  /// In en, this message translates to:
  /// **'Scheduled'**
  String get filterScheduled;

  /// No description provided for @busyUntil.
  ///
  /// In en, this message translates to:
  /// **'{name} is busy until {time}'**
  String busyUntil(String name, String time);

  /// No description provided for @endDelay.
  ///
  /// In en, this message translates to:
  /// **'End delay'**
  String get endDelay;

  /// No description provided for @openNow.
  ///
  /// In en, this message translates to:
  /// **'Open now'**
  String get openNow;

  /// No description provided for @foodRoute.
  ///
  /// In en, this message translates to:
  /// **'{restaurant} → {customer}'**
  String foodRoute(String restaurant, String customer);

  /// No description provided for @kmShort.
  ///
  /// In en, this message translates to:
  /// **'{km} km'**
  String kmShort(String km);

  /// No description provided for @kmAway.
  ///
  /// In en, this message translates to:
  /// **'{km} km away'**
  String kmAway(String km);

  /// No description provided for @rejectAction.
  ///
  /// In en, this message translates to:
  /// **'Reject'**
  String get rejectAction;

  /// No description provided for @rejectMore.
  ///
  /// In en, this message translates to:
  /// **'Reject…'**
  String get rejectMore;

  /// No description provided for @foodRaceNote.
  ///
  /// In en, this message translates to:
  /// **'The restaurant accepts too, from its own app. Whoever taps first wins.'**
  String get foodRaceNote;

  /// No description provided for @noFoodOrders.
  ///
  /// In en, this message translates to:
  /// **'No food orders here'**
  String get noFoodOrders;

  /// No description provided for @noFoodOrdersText.
  ///
  /// In en, this message translates to:
  /// **'New orders show here as customers place them.'**
  String get noFoodOrdersText;

  /// No description provided for @readyIn.
  ///
  /// In en, this message translates to:
  /// **'Ready in'**
  String get readyIn;

  /// No description provided for @acceptNote.
  ///
  /// In en, this message translates to:
  /// **'The customer sees the time. A courier job is made as soon as you accept.'**
  String get acceptNote;

  /// No description provided for @acceptWith.
  ///
  /// In en, this message translates to:
  /// **'Accept · {minutes}'**
  String acceptWith(String minutes);

  /// No description provided for @cashCollect.
  ///
  /// In en, this message translates to:
  /// **'Cash on delivery: the courier collects {amount}'**
  String cashCollect(String amount);

  /// No description provided for @placedWaiting.
  ///
  /// In en, this message translates to:
  /// **'Placed {time} · waiting for you or the restaurant'**
  String placedWaiting(String time);

  /// No description provided for @placedAt.
  ///
  /// In en, this message translates to:
  /// **'Placed {time}'**
  String placedAt(String time);

  /// No description provided for @readyAt.
  ///
  /// In en, this message translates to:
  /// **'Ready at {time}'**
  String readyAt(String time);

  /// No description provided for @totalLabel.
  ///
  /// In en, this message translates to:
  /// **'Total'**
  String get totalLabel;

  /// No description provided for @rejectTitle.
  ///
  /// In en, this message translates to:
  /// **'Reject {reference}?'**
  String rejectTitle(String reference);

  /// No description provided for @rejectWhy.
  ///
  /// In en, this message translates to:
  /// **'Why?'**
  String get rejectWhy;

  /// No description provided for @rejectText.
  ///
  /// In en, this message translates to:
  /// **'The customer is told, and a card payment is given back.'**
  String get rejectText;

  /// No description provided for @chooseWhy.
  ///
  /// In en, this message translates to:
  /// **'Choose why.'**
  String get chooseWhy;

  /// No description provided for @noteOptional.
  ///
  /// In en, this message translates to:
  /// **'Note (optional)'**
  String get noteOptional;

  /// No description provided for @rejectOrder.
  ///
  /// In en, this message translates to:
  /// **'Reject order'**
  String get rejectOrder;

  /// No description provided for @cancelFoodOrder.
  ///
  /// In en, this message translates to:
  /// **'Cancel order…'**
  String get cancelFoodOrder;

  /// No description provided for @cancelTitle.
  ///
  /// In en, this message translates to:
  /// **'Cancel {reference}?'**
  String cancelTitle(String reference);

  /// No description provided for @cancelFoodText.
  ///
  /// In en, this message translates to:
  /// **'The customer is told. If they paid by card, the refund is yours to make.'**
  String get cancelFoodText;

  /// No description provided for @cancelConfirm.
  ///
  /// In en, this message translates to:
  /// **'Cancel it'**
  String get cancelConfirm;

  /// No description provided for @keepIt.
  ///
  /// In en, this message translates to:
  /// **'Keep it'**
  String get keepIt;

  /// No description provided for @foodAccepted.
  ///
  /// In en, this message translates to:
  /// **'{reference} accepted · ready in {minutes}'**
  String foodAccepted(String reference, String minutes);

  /// No description provided for @foodRejected.
  ///
  /// In en, this message translates to:
  /// **'{reference} rejected'**
  String foodRejected(String reference);

  /// No description provided for @foodReadyDone.
  ///
  /// In en, this message translates to:
  /// **'{reference} is ready'**
  String foodReadyDone(String reference);

  /// No description provided for @foodCancelled.
  ///
  /// In en, this message translates to:
  /// **'{reference} cancelled'**
  String foodCancelled(String reference);

  /// No description provided for @historyTitle.
  ///
  /// In en, this message translates to:
  /// **'History'**
  String get historyTitle;

  /// No description provided for @delayEnded.
  ///
  /// In en, this message translates to:
  /// **'{name}: delay ended'**
  String delayEnded(String name);

  /// No description provided for @restaurantOpened.
  ///
  /// In en, this message translates to:
  /// **'{name} is open'**
  String restaurantOpened(String name);

  /// No description provided for @opensAt.
  ///
  /// In en, this message translates to:
  /// **'Opens {time}'**
  String opensAt(String time);

  /// No description provided for @noRestaurants.
  ///
  /// In en, this message translates to:
  /// **'No restaurants yet'**
  String get noRestaurants;

  /// No description provided for @refundDue.
  ///
  /// In en, this message translates to:
  /// **'A refund is due on this order.'**
  String get refundDue;

  /// No description provided for @courierLabel.
  ///
  /// In en, this message translates to:
  /// **'Courier'**
  String get courierLabel;

  /// No description provided for @onDuty.
  ///
  /// In en, this message translates to:
  /// **'On duty'**
  String get onDuty;

  /// No description provided for @onTheWay.
  ///
  /// In en, this message translates to:
  /// **'On the way'**
  String get onTheWay;

  /// No description provided for @needsCourier.
  ///
  /// In en, this message translates to:
  /// **'Needs a courier'**
  String get needsCourier;

  /// No description provided for @shipFoodOrder.
  ///
  /// In en, this message translates to:
  /// **'Food order {reference}'**
  String shipFoodOrder(String reference);

  /// No description provided for @shipCollect.
  ///
  /// In en, this message translates to:
  /// **'cash {amount} to collect'**
  String shipCollect(String amount);

  /// No description provided for @giveTo.
  ///
  /// In en, this message translates to:
  /// **'Give {reference} to'**
  String giveTo(String reference);

  /// No description provided for @closestFirst.
  ///
  /// In en, this message translates to:
  /// **'Closest first. Couriers on duty only.'**
  String get closestFirst;

  /// No description provided for @courierFree.
  ///
  /// In en, this message translates to:
  /// **'free'**
  String get courierFree;

  /// No description provided for @courierOff.
  ///
  /// In en, this message translates to:
  /// **'off duty'**
  String get courierOff;

  /// No description provided for @courierPaused.
  ///
  /// In en, this message translates to:
  /// **'paused'**
  String get courierPaused;

  /// No description provided for @giveItTo.
  ///
  /// In en, this message translates to:
  /// **'Give it to {name}'**
  String giveItTo(String name);

  /// No description provided for @noCouriersOnDuty.
  ///
  /// In en, this message translates to:
  /// **'No courier is on duty now.'**
  String get noCouriersOnDuty;

  /// No description provided for @shipmentGiven.
  ///
  /// In en, this message translates to:
  /// **'{reference} given to {name}'**
  String shipmentGiven(String reference, String name);

  /// No description provided for @pickupLabel.
  ///
  /// In en, this message translates to:
  /// **'Pickup'**
  String get pickupLabel;

  /// No description provided for @dropoffLabel.
  ///
  /// In en, this message translates to:
  /// **'Drop-off'**
  String get dropoffLabel;

  /// No description provided for @priceLabel.
  ///
  /// In en, this message translates to:
  /// **'Price'**
  String get priceLabel;

  /// No description provided for @paymentLabel.
  ///
  /// In en, this message translates to:
  /// **'Payment'**
  String get paymentLabel;

  /// No description provided for @recipientLabel.
  ///
  /// In en, this message translates to:
  /// **'Recipient'**
  String get recipientLabel;

  /// No description provided for @giveCourier.
  ///
  /// In en, this message translates to:
  /// **'Give to a courier'**
  String get giveCourier;

  /// No description provided for @giveAnotherCourier.
  ///
  /// In en, this message translates to:
  /// **'Give to another courier'**
  String get giveAnotherCourier;

  /// No description provided for @shipPickedUp.
  ///
  /// In en, this message translates to:
  /// **'Picked up'**
  String get shipPickedUp;

  /// No description provided for @shipDelivered.
  ///
  /// In en, this message translates to:
  /// **'Delivered'**
  String get shipDelivered;

  /// No description provided for @shipFailed.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t deliver'**
  String get shipFailed;

  /// No description provided for @shipCancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel shipment'**
  String get shipCancel;

  /// No description provided for @shipMoved.
  ///
  /// In en, this message translates to:
  /// **'{reference}: {status}'**
  String shipMoved(String reference, String status);

  /// No description provided for @noShipments.
  ///
  /// In en, this message translates to:
  /// **'No shipments here'**
  String get noShipments;

  /// No description provided for @noShipmentsText.
  ///
  /// In en, this message translates to:
  /// **'Courier jobs show here as they come.'**
  String get noShipmentsText;

  /// No description provided for @noCouriers.
  ///
  /// In en, this message translates to:
  /// **'No couriers yet'**
  String get noCouriers;

  /// No description provided for @noteLabel.
  ///
  /// In en, this message translates to:
  /// **'Note'**
  String get noteLabel;

  /// No description provided for @freeDrivers.
  ///
  /// In en, this message translates to:
  /// **'Free drivers'**
  String get freeDrivers;

  /// No description provided for @onARide.
  ///
  /// In en, this message translates to:
  /// **'On a ride'**
  String get onARide;

  /// No description provided for @searchingLabel.
  ///
  /// In en, this message translates to:
  /// **'Searching'**
  String get searchingLabel;

  /// No description provided for @rideQuoted.
  ///
  /// In en, this message translates to:
  /// **'quoted'**
  String get rideQuoted;

  /// No description provided for @cancelRide.
  ///
  /// In en, this message translates to:
  /// **'Cancel ride'**
  String get cancelRide;

  /// No description provided for @giveToDriver.
  ///
  /// In en, this message translates to:
  /// **'Give to a driver'**
  String get giveToDriver;

  /// No description provided for @callDriver.
  ///
  /// In en, this message translates to:
  /// **'Call driver'**
  String get callDriver;

  /// No description provided for @arrivesAt.
  ///
  /// In en, this message translates to:
  /// **'arrives {time}'**
  String arrivesAt(String time);

  /// No description provided for @rideScheduledFor.
  ///
  /// In en, this message translates to:
  /// **'For {time}'**
  String rideScheduledFor(String time);

  /// No description provided for @closestSameType.
  ///
  /// In en, this message translates to:
  /// **'Closest first. The same vehicle type first.'**
  String get closestSameType;

  /// No description provided for @driverFree.
  ///
  /// In en, this message translates to:
  /// **'free'**
  String get driverFree;

  /// No description provided for @driverOnRide.
  ///
  /// In en, this message translates to:
  /// **'on a ride'**
  String get driverOnRide;

  /// No description provided for @driverOffline.
  ///
  /// In en, this message translates to:
  /// **'offline'**
  String get driverOffline;

  /// No description provided for @driverSuspended.
  ///
  /// In en, this message translates to:
  /// **'suspended'**
  String get driverSuspended;

  /// No description provided for @cancelRideText.
  ///
  /// In en, this message translates to:
  /// **'The rider is told.'**
  String get cancelRideText;

  /// No description provided for @rideCancelled.
  ///
  /// In en, this message translates to:
  /// **'{reference} cancelled'**
  String rideCancelled(String reference);

  /// No description provided for @rideGiven.
  ///
  /// In en, this message translates to:
  /// **'{reference} given to {name}'**
  String rideGiven(String reference, String name);

  /// No description provided for @noRides.
  ///
  /// In en, this message translates to:
  /// **'No rides here'**
  String get noRides;

  /// No description provided for @noRidesText.
  ///
  /// In en, this message translates to:
  /// **'Rides show here as riders ask for them.'**
  String get noRidesText;

  /// No description provided for @noFreeDrivers.
  ///
  /// In en, this message translates to:
  /// **'No driver is free now.'**
  String get noFreeDrivers;

  /// No description provided for @noDrivers.
  ///
  /// In en, this message translates to:
  /// **'No drivers yet'**
  String get noDrivers;

  /// No description provided for @riderLabel.
  ///
  /// In en, this message translates to:
  /// **'Rider'**
  String get riderLabel;

  /// No description provided for @finalPrice.
  ///
  /// In en, this message translates to:
  /// **'Paid'**
  String get finalPrice;

  /// No description provided for @complaintsTab.
  ///
  /// In en, this message translates to:
  /// **'Complaints'**
  String get complaintsTab;

  /// No description provided for @vendorsTab.
  ///
  /// In en, this message translates to:
  /// **'Vendors'**
  String get vendorsTab;

  /// No description provided for @waitingForYou.
  ///
  /// In en, this message translates to:
  /// **'Waiting for you'**
  String get waitingForYou;

  /// No description provided for @withVendor.
  ///
  /// In en, this message translates to:
  /// **'With the vendor'**
  String get withVendor;

  /// No description provided for @waitingCustomer.
  ///
  /// In en, this message translates to:
  /// **'Waiting for the customer'**
  String get waitingCustomer;

  /// No description provided for @complaintReply.
  ///
  /// In en, this message translates to:
  /// **'Reply'**
  String get complaintReply;

  /// No description provided for @refundOf.
  ///
  /// In en, this message translates to:
  /// **'Refund {amount}'**
  String refundOf(String amount);

  /// No description provided for @marketInfo.
  ///
  /// In en, this message translates to:
  /// **'Vendors move their own orders. You see every order and settle complaints.'**
  String get marketInfo;

  /// No description provided for @noComplaints.
  ///
  /// In en, this message translates to:
  /// **'No complaints'**
  String get noComplaints;

  /// No description provided for @noComplaintsText.
  ///
  /// In en, this message translates to:
  /// **'When a customer complains about an order, it shows here.'**
  String get noComplaintsText;

  /// No description provided for @noMarketOrders.
  ///
  /// In en, this message translates to:
  /// **'No orders here'**
  String get noMarketOrders;

  /// No description provided for @noVendors.
  ///
  /// In en, this message translates to:
  /// **'No vendors yet'**
  String get noVendors;

  /// No description provided for @vendorOpen.
  ///
  /// In en, this message translates to:
  /// **'Open'**
  String get vendorOpen;

  /// No description provided for @vendorClosed.
  ///
  /// In en, this message translates to:
  /// **'Closed'**
  String get vendorClosed;

  /// No description provided for @vendorInactive.
  ///
  /// In en, this message translates to:
  /// **'Not selling'**
  String get vendorInactive;

  /// No description provided for @amountIn.
  ///
  /// In en, this message translates to:
  /// **'Amount ({currency})'**
  String amountIn(String currency);

  /// No description provided for @upToAmount.
  ///
  /// In en, this message translates to:
  /// **'Up to {amount}'**
  String upToAmount(String amount);

  /// No description provided for @enterAmountUpTo.
  ///
  /// In en, this message translates to:
  /// **'Enter an amount up to {amount}.'**
  String enterAmountUpTo(String amount);

  /// No description provided for @decidedAs.
  ///
  /// In en, this message translates to:
  /// **'Done: {label}'**
  String decidedAs(String label);

  /// No description provided for @replyToCustomer.
  ///
  /// In en, this message translates to:
  /// **'Write to the customer'**
  String get replyToCustomer;

  /// No description provided for @refundConfirmTitle.
  ///
  /// In en, this message translates to:
  /// **'Refund {amount}?'**
  String refundConfirmTitle(String amount);

  /// No description provided for @refundConfirmText.
  ///
  /// In en, this message translates to:
  /// **'The customer gets it back and is told. The complaint is closed.'**
  String get refundConfirmText;

  /// No description provided for @writeWhy.
  ///
  /// In en, this message translates to:
  /// **'Write why, for the customer.'**
  String get writeWhy;

  /// No description provided for @noteToCustomer.
  ///
  /// In en, this message translates to:
  /// **'Why (the customer reads it)'**
  String get noteToCustomer;

  /// No description provided for @moneyGoesTo.
  ///
  /// In en, this message translates to:
  /// **'The money goes to'**
  String get moneyGoesTo;

  /// No description provided for @toPayment.
  ///
  /// In en, this message translates to:
  /// **'The way they paid'**
  String get toPayment;

  /// No description provided for @toWallet.
  ///
  /// In en, this message translates to:
  /// **'Their app wallet'**
  String get toWallet;

  /// No description provided for @toCoupon.
  ///
  /// In en, this message translates to:
  /// **'A coupon'**
  String get toCoupon;

  /// No description provided for @fromCustomer.
  ///
  /// In en, this message translates to:
  /// **'Customer'**
  String get fromCustomer;

  /// No description provided for @fromVendor.
  ///
  /// In en, this message translates to:
  /// **'Vendor'**
  String get fromVendor;

  /// No description provided for @fromSupport.
  ///
  /// In en, this message translates to:
  /// **'You'**
  String get fromSupport;

  /// No description provided for @deliveryBy.
  ///
  /// In en, this message translates to:
  /// **'Delivered by {who}'**
  String deliveryBy(String who);

  /// No description provided for @fulfilmentDelivery.
  ///
  /// In en, this message translates to:
  /// **'Delivery'**
  String get fulfilmentDelivery;

  /// No description provided for @fulfilmentPickup.
  ///
  /// In en, this message translates to:
  /// **'Pickup'**
  String get fulfilmentPickup;

  /// No description provided for @schoolDateLine.
  ///
  /// In en, this message translates to:
  /// **'{date} · check-in closes {time}'**
  String schoolDateLine(String date, String time);

  /// No description provided for @studentsTitle.
  ///
  /// In en, this message translates to:
  /// **'Students'**
  String get studentsTitle;

  /// No description provided for @inAll.
  ///
  /// In en, this message translates to:
  /// **'{count} in all'**
  String inAll(String count);

  /// No description provided for @studentsIn.
  ///
  /// In en, this message translates to:
  /// **'In'**
  String get studentsIn;

  /// No description provided for @studentsLate.
  ///
  /// In en, this message translates to:
  /// **'Late'**
  String get studentsLate;

  /// No description provided for @studentsNotYet.
  ///
  /// In en, this message translates to:
  /// **'Not in yet'**
  String get studentsNotYet;

  /// No description provided for @studentsAbsent.
  ///
  /// In en, this message translates to:
  /// **'Absent'**
  String get studentsAbsent;

  /// No description provided for @teachersLabel.
  ///
  /// In en, this message translates to:
  /// **'Teachers'**
  String get teachersLabel;

  /// No description provided for @staffLabel.
  ///
  /// In en, this message translates to:
  /// **'Staff'**
  String get staffLabel;

  /// No description provided for @countOf.
  ///
  /// In en, this message translates to:
  /// **'{count} of {total}'**
  String countOf(String count, String total);

  /// No description provided for @busLate.
  ///
  /// In en, this message translates to:
  /// **'{route} is {minutes} late'**
  String busLate(String route, String minutes);

  /// No description provided for @busesOnTime.
  ///
  /// In en, this message translates to:
  /// **'All on time'**
  String get busesOnTime;

  /// No description provided for @pickupsText.
  ///
  /// In en, this message translates to:
  /// **'Someone else today'**
  String get pickupsText;

  /// No description provided for @slipLine.
  ///
  /// In en, this message translates to:
  /// **'{yes} yes · {no} no · {waiting} waiting'**
  String slipLine(String yes, String no, String waiting);

  /// No description provided for @feesDue.
  ///
  /// In en, this message translates to:
  /// **'{amount} due'**
  String feesDue(String amount);

  /// No description provided for @excuseTitle.
  ///
  /// In en, this message translates to:
  /// **'Absence excuse'**
  String get excuseTitle;

  /// No description provided for @reportTitle.
  ///
  /// In en, this message translates to:
  /// **'Teacher’s report'**
  String get reportTitle;

  /// No description provided for @leaveTitle.
  ///
  /// In en, this message translates to:
  /// **'Leave request'**
  String get leaveTitle;

  /// No description provided for @chipExcuses.
  ///
  /// In en, this message translates to:
  /// **'Excuses · {count}'**
  String chipExcuses(String count);

  /// No description provided for @chipReports.
  ///
  /// In en, this message translates to:
  /// **'Reports · {count}'**
  String chipReports(String count);

  /// No description provided for @chipLeave.
  ///
  /// In en, this message translates to:
  /// **'Leave · {count}'**
  String chipLeave(String count);

  /// No description provided for @daysLabel.
  ///
  /// In en, this message translates to:
  /// **'Days'**
  String get daysLabel;

  /// No description provided for @reasonLabel.
  ///
  /// In en, this message translates to:
  /// **'Reason'**
  String get reasonLabel;

  /// No description provided for @sentByLine.
  ///
  /// In en, this message translates to:
  /// **'Sent by {name} ({relation}) · {when}'**
  String sentByLine(String name, String relation, String when);

  /// No description provided for @sentByOnly.
  ///
  /// In en, this message translates to:
  /// **'Sent by {name} · {when}'**
  String sentByOnly(String name, String when);

  /// No description provided for @sentWhen.
  ///
  /// In en, this message translates to:
  /// **'Sent {when}'**
  String sentWhen(String when);

  /// No description provided for @commentsTitle.
  ///
  /// In en, this message translates to:
  /// **'Comments'**
  String get commentsTitle;

  /// No description provided for @noteToParents.
  ///
  /// In en, this message translates to:
  /// **'Note to the parents'**
  String get noteToParents;

  /// No description provided for @noteNeededDecline.
  ///
  /// In en, this message translates to:
  /// **'Needed only when you decline'**
  String get noteNeededDecline;

  /// No description provided for @declineNeedsNote.
  ///
  /// In en, this message translates to:
  /// **'Write a note to the parents to decline.'**
  String get declineNeedsNote;

  /// No description provided for @excuseAccepted.
  ///
  /// In en, this message translates to:
  /// **'Excuse accepted. The parents are told.'**
  String get excuseAccepted;

  /// No description provided for @excuseDeclined.
  ///
  /// In en, this message translates to:
  /// **'Excuse declined. The parents are told.'**
  String get excuseDeclined;

  /// No description provided for @noExcuses.
  ///
  /// In en, this message translates to:
  /// **'No excuses waiting'**
  String get noExcuses;

  /// No description provided for @noReports.
  ///
  /// In en, this message translates to:
  /// **'No reports to read'**
  String get noReports;

  /// No description provided for @noLeave.
  ///
  /// In en, this message translates to:
  /// **'No leave requests waiting'**
  String get noLeave;

  /// No description provided for @allAnsweredText.
  ///
  /// In en, this message translates to:
  /// **'Everything here is answered.'**
  String get allAnsweredText;

  /// No description provided for @openFile.
  ///
  /// In en, this message translates to:
  /// **'Open {name}'**
  String openFile(String name);

  /// No description provided for @aboutLabel.
  ///
  /// In en, this message translates to:
  /// **'About'**
  String get aboutLabel;

  /// No description provided for @reportCommentHint.
  ///
  /// In en, this message translates to:
  /// **'A comment, or what to change'**
  String get reportCommentHint;

  /// No description provided for @returnReport.
  ///
  /// In en, this message translates to:
  /// **'Return'**
  String get returnReport;

  /// No description provided for @approveReport.
  ///
  /// In en, this message translates to:
  /// **'Approve'**
  String get approveReport;

  /// No description provided for @sendComment.
  ///
  /// In en, this message translates to:
  /// **'Comment'**
  String get sendComment;

  /// No description provided for @reportApproved.
  ///
  /// In en, this message translates to:
  /// **'Report approved'**
  String get reportApproved;

  /// No description provided for @reportReturned.
  ///
  /// In en, this message translates to:
  /// **'Report returned to {name}'**
  String reportReturned(String name);

  /// No description provided for @commentSent.
  ///
  /// In en, this message translates to:
  /// **'Comment sent'**
  String get commentSent;

  /// No description provided for @writeFirst.
  ///
  /// In en, this message translates to:
  /// **'Write what to change first.'**
  String get writeFirst;

  /// No description provided for @refuseLeave.
  ///
  /// In en, this message translates to:
  /// **'Refuse'**
  String get refuseLeave;

  /// No description provided for @approveLeave.
  ///
  /// In en, this message translates to:
  /// **'Approve'**
  String get approveLeave;

  /// No description provided for @leaveApproved.
  ///
  /// In en, this message translates to:
  /// **'Leave approved'**
  String get leaveApproved;

  /// No description provided for @leaveRefused.
  ///
  /// In en, this message translates to:
  /// **'Leave refused'**
  String get leaveRefused;

  /// No description provided for @noteToPerson.
  ///
  /// In en, this message translates to:
  /// **'Note (optional)'**
  String get noteToPerson;

  /// No description provided for @kindClass.
  ///
  /// In en, this message translates to:
  /// **'Class'**
  String get kindClass;

  /// No description provided for @kindStudent.
  ///
  /// In en, this message translates to:
  /// **'Student'**
  String get kindStudent;

  /// No description provided for @primeBadge.
  ///
  /// In en, this message translates to:
  /// **'Prime'**
  String get primeBadge;

  /// No description provided for @changeUp.
  ///
  /// In en, this message translates to:
  /// **'▲ {pct} {label}'**
  String changeUp(String pct, String label);

  /// No description provided for @changeDown.
  ///
  /// In en, this message translates to:
  /// **'▼ {pct} {label}'**
  String changeDown(String pct, String label);

  /// No description provided for @changeSame.
  ///
  /// In en, this message translates to:
  /// **'Same {label}'**
  String changeSame(String label);

  /// No description provided for @morningBrief.
  ///
  /// In en, this message translates to:
  /// **'Morning brief'**
  String get morningBrief;

  /// No description provided for @insightsTitle.
  ///
  /// In en, this message translates to:
  /// **'Insights'**
  String get insightsTitle;

  /// No description provided for @insightsTileText.
  ///
  /// In en, this message translates to:
  /// **'Peak hours, best sellers'**
  String get insightsTileText;

  /// No description provided for @smartAlerts.
  ///
  /// In en, this message translates to:
  /// **'Smart alerts'**
  String get smartAlerts;

  /// No description provided for @accountManagerTitle.
  ///
  /// In en, this message translates to:
  /// **'Your account manager'**
  String get accountManagerTitle;

  /// No description provided for @vipRepliesFirst.
  ///
  /// In en, this message translates to:
  /// **'VIP · replies first'**
  String get vipRepliesFirst;

  /// No description provided for @messageAction.
  ///
  /// In en, this message translates to:
  /// **'Message'**
  String get messageAction;

  /// No description provided for @thisWeek.
  ///
  /// In en, this message translates to:
  /// **'This week'**
  String get thisWeek;

  /// No description provided for @thisMonth.
  ///
  /// In en, this message translates to:
  /// **'This month'**
  String get thisMonth;

  /// No description provided for @vsLastWeek.
  ///
  /// In en, this message translates to:
  /// **'vs last week'**
  String get vsLastWeek;

  /// No description provided for @vsLastMonth.
  ///
  /// In en, this message translates to:
  /// **'vs last month'**
  String get vsLastMonth;

  /// No description provided for @lastWeek.
  ///
  /// In en, this message translates to:
  /// **'Last week'**
  String get lastWeek;

  /// No description provided for @lastMonth.
  ///
  /// In en, this message translates to:
  /// **'Last month'**
  String get lastMonth;

  /// No description provided for @peakHours.
  ///
  /// In en, this message translates to:
  /// **'Peak hours'**
  String get peakHours;

  /// No description provided for @busiestLine.
  ///
  /// In en, this message translates to:
  /// **'Busiest: {label}'**
  String busiestLine(String label);

  /// No description provided for @returningTitle.
  ///
  /// In en, this message translates to:
  /// **'Customers who came back'**
  String get returningTitle;

  /// No description provided for @averageOrder.
  ///
  /// In en, this message translates to:
  /// **'Average order'**
  String get averageOrder;

  /// No description provided for @sameAsLastWeek.
  ///
  /// In en, this message translates to:
  /// **'same as last week'**
  String get sameAsLastWeek;

  /// No description provided for @sameAsLastMonth.
  ///
  /// In en, this message translates to:
  /// **'same as last month'**
  String get sameAsLastMonth;

  /// No description provided for @bestSellers.
  ///
  /// In en, this message translates to:
  /// **'Best sellers'**
  String get bestSellers;

  /// No description provided for @noInsights.
  ///
  /// In en, this message translates to:
  /// **'Not enough orders yet'**
  String get noInsights;

  /// No description provided for @noInsightsText.
  ///
  /// In en, this message translates to:
  /// **'Insights show once the app has orders.'**
  String get noInsightsText;

  /// No description provided for @percentValue.
  ///
  /// In en, this message translates to:
  /// **'{value}%'**
  String percentValue(String value);

  /// No description provided for @alertsIntro.
  ///
  /// In en, this message translates to:
  /// **'A notification on this phone when something needs you. You choose when.'**
  String get alertsIntro;

  /// No description provided for @alertOrderWaiting.
  ///
  /// In en, this message translates to:
  /// **'An order waits to be accepted'**
  String get alertOrderWaiting;

  /// No description provided for @alertShipment.
  ///
  /// In en, this message translates to:
  /// **'A shipment has no courier'**
  String get alertShipment;

  /// No description provided for @alertSalesLow.
  ///
  /// In en, this message translates to:
  /// **'Sales are low today'**
  String get alertSalesLow;

  /// No description provided for @alertMessage.
  ///
  /// In en, this message translates to:
  /// **'A message has no answer'**
  String get alertMessage;

  /// No description provided for @alertLowRating.
  ///
  /// In en, this message translates to:
  /// **'A low rating'**
  String get alertLowRating;

  /// No description provided for @alertNoDriver.
  ///
  /// In en, this message translates to:
  /// **'A ride finds no driver'**
  String get alertNoDriver;

  /// No description provided for @belowBy.
  ///
  /// In en, this message translates to:
  /// **'Below {amount} by {time}'**
  String belowBy(String amount, String time);

  /// No description provided for @briefWhen.
  ///
  /// In en, this message translates to:
  /// **'Yesterday in one notification, every day at {time}'**
  String briefWhen(String time);

  /// No description provided for @alertsFooter.
  ///
  /// In en, this message translates to:
  /// **'Tap an alert to change its number or time. Each person on the team sets their own.'**
  String get alertsFooter;

  /// No description provided for @minutesField.
  ///
  /// In en, this message translates to:
  /// **'Minutes'**
  String get minutesField;

  /// No description provided for @amountField.
  ///
  /// In en, this message translates to:
  /// **'Amount ({currency})'**
  String amountField(String currency);

  /// No description provided for @byTimeField.
  ///
  /// In en, this message translates to:
  /// **'By'**
  String get byTimeField;

  /// No description provided for @starsField.
  ///
  /// In en, this message translates to:
  /// **'Stars'**
  String get starsField;

  /// No description provided for @chooseTime.
  ///
  /// In en, this message translates to:
  /// **'Choose the time'**
  String get chooseTime;

  /// No description provided for @lookTitle.
  ///
  /// In en, this message translates to:
  /// **'Look'**
  String get lookTitle;

  /// No description provided for @lookClassic.
  ///
  /// In en, this message translates to:
  /// **'Classic'**
  String get lookClassic;

  /// No description provided for @lookMidnightGold.
  ///
  /// In en, this message translates to:
  /// **'Midnight gold'**
  String get lookMidnightGold;

  /// No description provided for @lookEmber.
  ///
  /// In en, this message translates to:
  /// **'Ember'**
  String get lookEmber;

  /// No description provided for @lookSage.
  ///
  /// In en, this message translates to:
  /// **'Sage'**
  String get lookSage;

  /// No description provided for @primeHeaderOnToday.
  ///
  /// In en, this message translates to:
  /// **'Prime header on Today'**
  String get primeHeaderOnToday;

  /// No description provided for @primeHeaderHelp.
  ///
  /// In en, this message translates to:
  /// **'Sales and the comparison at the top'**
  String get primeHeaderHelp;

  /// No description provided for @lightOrDark.
  ///
  /// In en, this message translates to:
  /// **'Light or dark'**
  String get lightOrDark;

  /// No description provided for @lightOrDarkHelp.
  ///
  /// In en, this message translates to:
  /// **'Every look has both · {mode}'**
  String lightOrDarkHelp(String mode);

  /// No description provided for @lookFooter.
  ///
  /// In en, this message translates to:
  /// **'The look is kept on this phone and changes nothing in your customers’ app.'**
  String get lookFooter;

  /// No description provided for @lookChosen.
  ///
  /// In en, this message translates to:
  /// **'{name}, chosen'**
  String lookChosen(String name);

  /// No description provided for @vipTitle.
  ///
  /// In en, this message translates to:
  /// **'VIP service'**
  String get vipTitle;

  /// No description provided for @vipManagerAt.
  ///
  /// In en, this message translates to:
  /// **'Your account manager at Yallapp'**
  String get vipManagerAt;

  /// No description provided for @whatsappAction.
  ///
  /// In en, this message translates to:
  /// **'WhatsApp'**
  String get whatsappAction;

  /// No description provided for @priorityLine.
  ///
  /// In en, this message translates to:
  /// **'Priority line'**
  String get priorityLine;

  /// No description provided for @priorityFirst.
  ///
  /// In en, this message translates to:
  /// **'you go first in the queue'**
  String get priorityFirst;

  /// No description provided for @bookCall.
  ///
  /// In en, this message translates to:
  /// **'Book a call'**
  String get bookCall;

  /// No description provided for @bookOn.
  ///
  /// In en, this message translates to:
  /// **'Book {day} {time}'**
  String bookOn(String day, String time);

  /// No description provided for @vipFooter.
  ///
  /// In en, this message translates to:
  /// **'For the Business plan and Studio’s Business plan. Your manager sees the call in their calendar.'**
  String get vipFooter;

  /// No description provided for @callRequested.
  ///
  /// In en, this message translates to:
  /// **'Call asked for {day} {time}. Your manager confirms it.'**
  String callRequested(String day, String time);

  /// No description provided for @noSlots.
  ///
  /// In en, this message translates to:
  /// **'No free times in the next days. Write on WhatsApp.'**
  String get noSlots;

  /// No description provided for @vipPlan.
  ///
  /// In en, this message translates to:
  /// **'VIP'**
  String get vipPlan;

  /// No description provided for @primeTitle.
  ///
  /// In en, this message translates to:
  /// **'Prime'**
  String get primeTitle;

  /// No description provided for @primeComes.
  ///
  /// In en, this message translates to:
  /// **'Prime comes with every Yallapp Studio app'**
  String get primeComes;

  /// No description provided for @primeRegular.
  ///
  /// In en, this message translates to:
  /// **'Your app “{name}” is on the regular editor. Apps made in Studio get Prime in Yallapp Business.'**
  String primeRegular(String name);

  /// No description provided for @insightsHelp.
  ///
  /// In en, this message translates to:
  /// **'This week against last, peak hours, best sellers'**
  String get insightsHelp;

  /// No description provided for @alertsHelp.
  ///
  /// In en, this message translates to:
  /// **'Told when something waits too long'**
  String get alertsHelp;

  /// No description provided for @briefHelp.
  ///
  /// In en, this message translates to:
  /// **'Yesterday in one notification'**
  String get briefHelp;

  /// No description provided for @primeLooks.
  ///
  /// In en, this message translates to:
  /// **'Prime looks'**
  String get primeLooks;

  /// No description provided for @primeLooksHelp.
  ///
  /// In en, this message translates to:
  /// **'Four looks for this app, light and dark'**
  String get primeLooksHelp;

  /// No description provided for @learnMoreWebsite.
  ///
  /// In en, this message translates to:
  /// **'Learn more on the website'**
  String get learnMoreWebsite;

  /// No description provided for @nothingSold.
  ///
  /// In en, this message translates to:
  /// **'Nothing is sold in this app.'**
  String get nothingSold;

  /// No description provided for @launchTagline.
  ///
  /// In en, this message translates to:
  /// **'Every order, booking and message. One place.'**
  String get launchTagline;

  /// No description provided for @launchOpening.
  ///
  /// In en, this message translates to:
  /// **'Opening {app}.'**
  String launchOpening(String app);

  /// No description provided for @launchLoading.
  ///
  /// In en, this message translates to:
  /// **'Opening Yallapp Business'**
  String get launchLoading;

  /// No description provided for @pushFoodOrder.
  ///
  /// In en, this message translates to:
  /// **'New food orders'**
  String get pushFoodOrder;

  /// No description provided for @pushFoodOrderHelp.
  ///
  /// In en, this message translates to:
  /// **'When a customer places a food order.'**
  String get pushFoodOrderHelp;

  /// No description provided for @pushShipment.
  ///
  /// In en, this message translates to:
  /// **'Shipments without a courier'**
  String get pushShipment;

  /// No description provided for @pushShipmentHelp.
  ///
  /// In en, this message translates to:
  /// **'When a courier job waits for someone to take it.'**
  String get pushShipmentHelp;

  /// No description provided for @pushComplaint.
  ///
  /// In en, this message translates to:
  /// **'Marketplace complaints'**
  String get pushComplaint;

  /// No description provided for @pushComplaintHelp.
  ///
  /// In en, this message translates to:
  /// **'When a customer complains about an order.'**
  String get pushComplaintHelp;

  /// No description provided for @pushPrimeAlert.
  ///
  /// In en, this message translates to:
  /// **'Smart alerts'**
  String get pushPrimeAlert;

  /// No description provided for @pushPrimeAlertHelp.
  ///
  /// In en, this message translates to:
  /// **'Prime: when something waits too long.'**
  String get pushPrimeAlertHelp;

  /// No description provided for @pushBrief.
  ///
  /// In en, this message translates to:
  /// **'Morning brief'**
  String get pushBrief;

  /// No description provided for @pushBriefHelp.
  ///
  /// In en, this message translates to:
  /// **'Prime: yesterday in one notification.'**
  String get pushBriefHelp;

  /// No description provided for @deliverTo.
  ///
  /// In en, this message translates to:
  /// **'Deliver to'**
  String get deliverTo;

  /// No description provided for @whenTitle.
  ///
  /// In en, this message translates to:
  /// **'When'**
  String get whenTitle;

  /// No description provided for @giftCardTitle.
  ///
  /// In en, this message translates to:
  /// **'Gift card message'**
  String get giftCardTitle;

  /// No description provided for @giftOrder.
  ///
  /// In en, this message translates to:
  /// **'Gift'**
  String get giftOrder;

  /// No description provided for @giftSender.
  ///
  /// In en, this message translates to:
  /// **'Sender'**
  String get giftSender;

  /// No description provided for @giftFor.
  ///
  /// In en, this message translates to:
  /// **'For {name}'**
  String giftFor(String name);

  /// No description provided for @fromAccount.
  ///
  /// In en, this message translates to:
  /// **'From their account in the app'**
  String get fromAccount;

  /// No description provided for @noName.
  ///
  /// In en, this message translates to:
  /// **'No name given'**
  String get noName;

  /// No description provided for @asSoonAsPossible.
  ///
  /// In en, this message translates to:
  /// **'As soon as possible'**
  String get asSoonAsPossible;

  /// No description provided for @signedBy.
  ///
  /// In en, this message translates to:
  /// **'Signed: {name}'**
  String signedBy(String name);

  /// No description provided for @sentAnonymously.
  ///
  /// In en, this message translates to:
  /// **'Send anonymously: the card doesn\'t show the sender\'s name.'**
  String get sentAnonymously;

  /// No description provided for @zoneLabel.
  ///
  /// In en, this message translates to:
  /// **'Zone: {zone}'**
  String zoneLabel(String zone);

  /// No description provided for @pinnedOnMap.
  ///
  /// In en, this message translates to:
  /// **'Pinned on the map'**
  String get pinnedOnMap;

  /// No description provided for @openInMaps.
  ///
  /// In en, this message translates to:
  /// **'Open in Maps'**
  String get openInMaps;

  /// No description provided for @copyAddress.
  ///
  /// In en, this message translates to:
  /// **'Copy address'**
  String get copyAddress;

  /// No description provided for @addressCopied.
  ///
  /// In en, this message translates to:
  /// **'Address copied'**
  String get addressCopied;

  /// No description provided for @addonLine.
  ///
  /// In en, this message translates to:
  /// **'Add-on'**
  String get addonLine;

  /// No description provided for @flashSaleTag.
  ///
  /// In en, this message translates to:
  /// **'Flash sale'**
  String get flashSaleTag;

  /// No description provided for @subtotalLabel.
  ///
  /// In en, this message translates to:
  /// **'Subtotal'**
  String get subtotalLabel;

  /// No description provided for @discountLabel.
  ///
  /// In en, this message translates to:
  /// **'Discount'**
  String get discountLabel;

  /// No description provided for @couponLabel.
  ///
  /// In en, this message translates to:
  /// **'Coupon {code}'**
  String couponLabel(String code);

  /// No description provided for @pointsLabel.
  ///
  /// In en, this message translates to:
  /// **'Points ({points})'**
  String pointsLabel(String points);

  /// No description provided for @deliveryFeeLabel.
  ///
  /// In en, this message translates to:
  /// **'Delivery fee'**
  String get deliveryFeeLabel;

  /// No description provided for @feeBase.
  ///
  /// In en, this message translates to:
  /// **'Base fee'**
  String get feeBase;

  /// No description provided for @feeMinimum.
  ///
  /// In en, this message translates to:
  /// **'Minimum fee'**
  String get feeMinimum;

  /// No description provided for @feeFree.
  ///
  /// In en, this message translates to:
  /// **'Free delivery'**
  String get feeFree;

  /// No description provided for @slotFeeLabel.
  ///
  /// In en, this message translates to:
  /// **'Delivery time'**
  String get slotFeeLabel;

  /// No description provided for @taxIncludedLabel.
  ///
  /// In en, this message translates to:
  /// **'{label} (included)'**
  String taxIncludedLabel(String label);

  /// No description provided for @payOutsideWaiting.
  ///
  /// In en, this message translates to:
  /// **'Waiting for payment: {method}'**
  String payOutsideWaiting(String method);

  /// No description provided for @payOutsideDue.
  ///
  /// In en, this message translates to:
  /// **'Waiting for payment: {method}, by {date}'**
  String payOutsideDue(String method, String date);

  /// No description provided for @shippedTitle.
  ///
  /// In en, this message translates to:
  /// **'Shipped'**
  String get shippedTitle;

  /// No description provided for @trackShipment.
  ///
  /// In en, this message translates to:
  /// **'Track the shipment'**
  String get trackShipment;

  /// No description provided for @senderLabel.
  ///
  /// In en, this message translates to:
  /// **'Sender'**
  String get senderLabel;

  /// No description provided for @packageLabel.
  ///
  /// In en, this message translates to:
  /// **'Package'**
  String get packageLabel;

  /// No description provided for @packageSmall.
  ///
  /// In en, this message translates to:
  /// **'Small'**
  String get packageSmall;

  /// No description provided for @packageMedium.
  ///
  /// In en, this message translates to:
  /// **'Medium'**
  String get packageMedium;

  /// No description provided for @packageLarge.
  ///
  /// In en, this message translates to:
  /// **'Large'**
  String get packageLarge;

  /// No description provided for @serviceLabel.
  ///
  /// In en, this message translates to:
  /// **'Service: {name}'**
  String serviceLabel(String name);

  /// No description provided for @payCash.
  ///
  /// In en, this message translates to:
  /// **'Cash on delivery'**
  String get payCash;

  /// No description provided for @payCard.
  ///
  /// In en, this message translates to:
  /// **'Card'**
  String get payCard;

  /// No description provided for @payWallet.
  ///
  /// In en, this message translates to:
  /// **'Wallet'**
  String get payWallet;

  /// No description provided for @payApplePay.
  ///
  /// In en, this message translates to:
  /// **'Apple Pay'**
  String get payApplePay;

  /// No description provided for @payGooglePay.
  ///
  /// In en, this message translates to:
  /// **'Google Pay'**
  String get payGooglePay;

  /// No description provided for @payUnpaid.
  ///
  /// In en, this message translates to:
  /// **'Not paid yet'**
  String get payUnpaid;

  /// No description provided for @payPaid.
  ///
  /// In en, this message translates to:
  /// **'Paid'**
  String get payPaid;

  /// No description provided for @payRefunded.
  ///
  /// In en, this message translates to:
  /// **'Refunded'**
  String get payRefunded;

  /// No description provided for @payPartlyRefunded.
  ///
  /// In en, this message translates to:
  /// **'Partly refunded'**
  String get payPartlyRefunded;

  /// No description provided for @lineItems.
  ///
  /// In en, this message translates to:
  /// **'Items'**
  String get lineItems;

  /// No description provided for @lineItemDiscounts.
  ///
  /// In en, this message translates to:
  /// **'Item discounts'**
  String get lineItemDiscounts;

  /// No description provided for @lineCoupon.
  ///
  /// In en, this message translates to:
  /// **'Coupon'**
  String get lineCoupon;

  /// No description provided for @lineClub.
  ///
  /// In en, this message translates to:
  /// **'Club discount'**
  String get lineClub;

  /// No description provided for @lineDelivery.
  ///
  /// In en, this message translates to:
  /// **'Delivery'**
  String get lineDelivery;

  /// No description provided for @lineDeliveryDiscount.
  ///
  /// In en, this message translates to:
  /// **'Delivery discount'**
  String get lineDeliveryDiscount;

  /// No description provided for @lineTax.
  ///
  /// In en, this message translates to:
  /// **'Tax'**
  String get lineTax;

  /// No description provided for @lineTip.
  ///
  /// In en, this message translates to:
  /// **'Tip'**
  String get lineTip;

  /// No description provided for @lineWallet.
  ///
  /// In en, this message translates to:
  /// **'Paid from the wallet'**
  String get lineWallet;

  /// No description provided for @scheduledAt.
  ///
  /// In en, this message translates to:
  /// **'Scheduled: {time}'**
  String scheduledAt(String time);

  /// No description provided for @couponUsed.
  ///
  /// In en, this message translates to:
  /// **'Coupon: {code}'**
  String couponUsed(String code);

  /// No description provided for @ratingCardTitle.
  ///
  /// In en, this message translates to:
  /// **'Customer\'s rating'**
  String get ratingCardTitle;

  /// No description provided for @ratingReplyHelp.
  ///
  /// In en, this message translates to:
  /// **'The customer sees it under their rating in the app, in your business\'s name, and is told the first time.'**
  String get ratingReplyHelp;

  /// No description provided for @ratingCourierLine.
  ///
  /// In en, this message translates to:
  /// **'Courier: {stars}/5'**
  String ratingCourierLine(String stars);

  /// No description provided for @replyEdited.
  ///
  /// In en, this message translates to:
  /// **'Edited'**
  String get replyEdited;

  /// No description provided for @removeReplyTitle.
  ///
  /// In en, this message translates to:
  /// **'Remove your reply?'**
  String get removeReplyTitle;

  /// No description provided for @removeReplyText.
  ///
  /// In en, this message translates to:
  /// **'The customer won\'t see it under their rating any more.'**
  String get removeReplyText;

  /// No description provided for @stageTitle.
  ///
  /// In en, this message translates to:
  /// **'Delivery'**
  String get stageTitle;

  /// No description provided for @stageNotStarted.
  ///
  /// In en, this message translates to:
  /// **'Not on its way yet. Mark it as shipped when it leaves: the customer is told.'**
  String get stageNotStarted;

  /// No description provided for @stagePreparing.
  ///
  /// In en, this message translates to:
  /// **'Preparing'**
  String get stagePreparing;

  /// No description provided for @stageShipped.
  ///
  /// In en, this message translates to:
  /// **'Out for delivery'**
  String get stageShipped;

  /// No description provided for @stagePostponed.
  ///
  /// In en, this message translates to:
  /// **'Postponed'**
  String get stagePostponed;

  /// No description provided for @stageFailed.
  ///
  /// In en, this message translates to:
  /// **'Delivery failed'**
  String get stageFailed;

  /// No description provided for @stageReturned.
  ///
  /// In en, this message translates to:
  /// **'Returned to shop'**
  String get stageReturned;

  /// No description provided for @stageDelivered.
  ///
  /// In en, this message translates to:
  /// **'Delivered'**
  String get stageDelivered;

  /// No description provided for @doPreparing.
  ///
  /// In en, this message translates to:
  /// **'Preparing'**
  String get doPreparing;

  /// No description provided for @doShipped.
  ///
  /// In en, this message translates to:
  /// **'Mark as shipped'**
  String get doShipped;

  /// No description provided for @doPostpone.
  ///
  /// In en, this message translates to:
  /// **'Postpone'**
  String get doPostpone;

  /// No description provided for @doFailed.
  ///
  /// In en, this message translates to:
  /// **'Delivery failed'**
  String get doFailed;

  /// No description provided for @doReturned.
  ///
  /// In en, this message translates to:
  /// **'Returned to shop'**
  String get doReturned;

  /// No description provided for @doDelivered.
  ///
  /// In en, this message translates to:
  /// **'Mark delivered'**
  String get doDelivered;

  /// No description provided for @shipSheetTitle.
  ///
  /// In en, this message translates to:
  /// **'Mark {order} as shipped'**
  String shipSheetTitle(String order);

  /// No description provided for @postponeSheetTitle.
  ///
  /// In en, this message translates to:
  /// **'Postpone {order}'**
  String postponeSheetTitle(String order);

  /// No description provided for @failedSheetTitle.
  ///
  /// In en, this message translates to:
  /// **'Delivery of {order} failed'**
  String failedSheetTitle(String order);

  /// No description provided for @courierNameField.
  ///
  /// In en, this message translates to:
  /// **'Courier\'s name (optional)'**
  String get courierNameField;

  /// No description provided for @courierPhoneField.
  ///
  /// In en, this message translates to:
  /// **'Courier\'s phone (optional)'**
  String get courierPhoneField;

  /// No description provided for @trackingLinkField.
  ///
  /// In en, this message translates to:
  /// **'Tracking link (optional)'**
  String get trackingLinkField;

  /// No description provided for @stageWhy.
  ///
  /// In en, this message translates to:
  /// **'Why'**
  String get stageWhy;

  /// No description provided for @stageNewDay.
  ///
  /// In en, this message translates to:
  /// **'New day'**
  String get stageNewDay;

  /// No description provided for @stageTime.
  ///
  /// In en, this message translates to:
  /// **'Time'**
  String get stageTime;

  /// No description provided for @stageAnotherDay.
  ///
  /// In en, this message translates to:
  /// **'Another day'**
  String get stageAnotherDay;

  /// No description provided for @stageSlotFull.
  ///
  /// In en, this message translates to:
  /// **'{slot} · full'**
  String stageSlotFull(String slot);

  /// No description provided for @stageNextStep.
  ///
  /// In en, this message translates to:
  /// **'What\'s next'**
  String get stageNextStep;

  /// No description provided for @stageTeamNote.
  ///
  /// In en, this message translates to:
  /// **'Note for your team'**
  String get stageTeamNote;

  /// No description provided for @stageTeamNoteHint.
  ///
  /// In en, this message translates to:
  /// **'The customer doesn\'t see it.'**
  String get stageTeamNoteHint;

  /// No description provided for @reasonCustomerAsked.
  ///
  /// In en, this message translates to:
  /// **'Customer asked'**
  String get reasonCustomerAsked;

  /// No description provided for @reasonRecipientAway.
  ///
  /// In en, this message translates to:
  /// **'Recipient not available'**
  String get reasonRecipientAway;

  /// No description provided for @reasonShopAsked.
  ///
  /// In en, this message translates to:
  /// **'Shop asked'**
  String get reasonShopAsked;

  /// No description provided for @reasonWeather.
  ///
  /// In en, this message translates to:
  /// **'Weather'**
  String get reasonWeather;

  /// No description provided for @reasonWrongAddress.
  ///
  /// In en, this message translates to:
  /// **'Wrong or incomplete address'**
  String get reasonWrongAddress;

  /// No description provided for @reasonRefused.
  ///
  /// In en, this message translates to:
  /// **'Recipient refused'**
  String get reasonRefused;

  /// No description provided for @reasonUnreachable.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t reach by phone'**
  String get reasonUnreachable;

  /// No description provided for @reasonOther.
  ///
  /// In en, this message translates to:
  /// **'Other'**
  String get reasonOther;

  /// No description provided for @nextRetry.
  ///
  /// In en, this message translates to:
  /// **'Try again on another day'**
  String get nextRetry;

  /// No description provided for @nextReturn.
  ///
  /// In en, this message translates to:
  /// **'Return to shop'**
  String get nextReturn;

  /// No description provided for @nextCancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel the order'**
  String get nextCancel;

  /// No description provided for @stageCancelRefundsNow.
  ///
  /// In en, this message translates to:
  /// **'Cancelling refunds {amount} to the customer now.'**
  String stageCancelRefundsNow(String amount);

  /// No description provided for @stageCancelRefundYou.
  ///
  /// In en, this message translates to:
  /// **'Cancelling marks the order Needs a refund: pay back {amount} yourself, then mark it refunded.'**
  String stageCancelRefundYou(String amount);

  /// No description provided for @needsRefund.
  ///
  /// In en, this message translates to:
  /// **'Needs a refund'**
  String get needsRefund;

  /// No description provided for @refundWhyOutside.
  ///
  /// In en, this message translates to:
  /// **'It was paid outside the app: pay it back the same way.'**
  String get refundWhyOutside;

  /// No description provided for @refundWhyProvider.
  ///
  /// In en, this message translates to:
  /// **'Its payment provider can\'t refund it from here: refund it in the provider\'s panel.'**
  String get refundWhyProvider;

  /// No description provided for @needsRefundText.
  ///
  /// In en, this message translates to:
  /// **'Pay back {amount} to the customer, then mark it refunded.'**
  String needsRefundText(String amount);

  /// No description provided for @refundedAutoText.
  ///
  /// In en, this message translates to:
  /// **'{amount} went back to the customer when the order was cancelled.'**
  String refundedAutoText(String amount);

  /// No description provided for @refundRecordedText.
  ///
  /// In en, this message translates to:
  /// **'Marked refunded by {name}.'**
  String refundRecordedText(String name);

  /// No description provided for @markRefundedButton.
  ///
  /// In en, this message translates to:
  /// **'I refunded it'**
  String get markRefundedButton;

  /// No description provided for @markRefundedTitle.
  ///
  /// In en, this message translates to:
  /// **'Mark {order} refunded?'**
  String markRefundedTitle(String order);

  /// No description provided for @markRefundedText.
  ///
  /// In en, this message translates to:
  /// **'Only if you paid the {amount} back yourself. The customer is told.'**
  String markRefundedText(String amount);

  /// No description provided for @refundMarkedDone.
  ///
  /// In en, this message translates to:
  /// **'{order}: marked refunded. The customer was told.'**
  String refundMarkedDone(String order);

  /// No description provided for @deliveredConfirmTitle.
  ///
  /// In en, this message translates to:
  /// **'Mark {order} delivered?'**
  String deliveredConfirmTitle(String order);

  /// No description provided for @deliveredConfirmText.
  ///
  /// In en, this message translates to:
  /// **'It completes the order and tells the customer.'**
  String get deliveredConfirmText;

  /// No description provided for @stageToldCustomer.
  ///
  /// In en, this message translates to:
  /// **'{order}: {stage}. The customer was told.'**
  String stageToldCustomer(String order, String stage);

  /// No description provided for @stageSaved.
  ///
  /// In en, this message translates to:
  /// **'{order}: {stage}.'**
  String stageSaved(String order, String stage);

  /// No description provided for @stageNewDayLine.
  ///
  /// In en, this message translates to:
  /// **'New day: {day}'**
  String stageNewDayLine(String day);

  /// No description provided for @stageNextLine.
  ///
  /// In en, this message translates to:
  /// **'Next: {step}'**
  String stageNextLine(String step);

  /// No description provided for @stageCourierLine.
  ///
  /// In en, this message translates to:
  /// **'Courier: {name}'**
  String stageCourierLine(String name);

  /// No description provided for @stageChooseDay.
  ///
  /// In en, this message translates to:
  /// **'Choose the new day.'**
  String get stageChooseDay;

  /// No description provided for @stageChooseWhy.
  ///
  /// In en, this message translates to:
  /// **'Choose why.'**
  String get stageChooseWhy;

  /// No description provided for @stageChooseNext.
  ///
  /// In en, this message translates to:
  /// **'Choose what happens next.'**
  String get stageChooseNext;

  /// No description provided for @stageWriteNote.
  ///
  /// In en, this message translates to:
  /// **'Write the reason in the note.'**
  String get stageWriteNote;

  /// No description provided for @stAwaitingPayment.
  ///
  /// In en, this message translates to:
  /// **'Waiting for payment'**
  String get stAwaitingPayment;

  /// No description provided for @stAccepted.
  ///
  /// In en, this message translates to:
  /// **'Accepted'**
  String get stAccepted;

  /// No description provided for @stReadyForCourier.
  ///
  /// In en, this message translates to:
  /// **'Ready for the courier'**
  String get stReadyForCourier;

  /// No description provided for @stPicking.
  ///
  /// In en, this message translates to:
  /// **'Being picked'**
  String get stPicking;

  /// No description provided for @stPickedUp.
  ///
  /// In en, this message translates to:
  /// **'Picked up'**
  String get stPickedUp;

  /// No description provided for @stOnTheWay.
  ///
  /// In en, this message translates to:
  /// **'On the way'**
  String get stOnTheWay;

  /// No description provided for @stDelivered.
  ///
  /// In en, this message translates to:
  /// **'Delivered'**
  String get stDelivered;

  /// No description provided for @stTurnedDown.
  ///
  /// In en, this message translates to:
  /// **'Turned down'**
  String get stTurnedDown;

  /// No description provided for @stNotDelivered.
  ///
  /// In en, this message translates to:
  /// **'Couldn\'t be delivered'**
  String get stNotDelivered;

  /// No description provided for @stWaitingCourier.
  ///
  /// In en, this message translates to:
  /// **'Waiting for a courier'**
  String get stWaitingCourier;

  /// No description provided for @stCourierToPickup.
  ///
  /// In en, this message translates to:
  /// **'Courier on the way to pick up'**
  String get stCourierToPickup;

  /// No description provided for @stForLater.
  ///
  /// In en, this message translates to:
  /// **'For later'**
  String get stForLater;

  /// No description provided for @stBookedLater.
  ///
  /// In en, this message translates to:
  /// **'Booked for later'**
  String get stBookedLater;

  /// No description provided for @stSearching.
  ///
  /// In en, this message translates to:
  /// **'Looking for a driver'**
  String get stSearching;

  /// No description provided for @stDriverComing.
  ///
  /// In en, this message translates to:
  /// **'Driver on the way'**
  String get stDriverComing;

  /// No description provided for @stDriverAtPickup.
  ///
  /// In en, this message translates to:
  /// **'Driver at the pickup'**
  String get stDriverAtPickup;

  /// No description provided for @stOnRide.
  ///
  /// In en, this message translates to:
  /// **'On the way'**
  String get stOnRide;

  /// No description provided for @stNoDriver.
  ///
  /// In en, this message translates to:
  /// **'No driver found'**
  String get stNoDriver;

  /// No description provided for @csOpen.
  ///
  /// In en, this message translates to:
  /// **'New'**
  String get csOpen;

  /// No description provided for @csInReview.
  ///
  /// In en, this message translates to:
  /// **'In review'**
  String get csInReview;

  /// No description provided for @csResolved.
  ///
  /// In en, this message translates to:
  /// **'Resolved'**
  String get csResolved;

  /// No description provided for @csRejected.
  ///
  /// In en, this message translates to:
  /// **'Closed without refund'**
  String get csRejected;

  /// No description provided for @feeDistance.
  ///
  /// In en, this message translates to:
  /// **'Distance {km} km'**
  String feeDistance(String km);

  /// No description provided for @feeWeight.
  ///
  /// In en, this message translates to:
  /// **'Weight {kg} kg'**
  String feeWeight(String kg);

  /// No description provided for @feeWeightIncluded.
  ///
  /// In en, this message translates to:
  /// **'Weight {kg} kg ({included} kg included)'**
  String feeWeightIncluded(String kg, String included);

  /// No description provided for @unlockWithFaceId.
  ///
  /// In en, this message translates to:
  /// **'Unlock with Face ID'**
  String get unlockWithFaceId;

  /// No description provided for @unlockWithFace.
  ///
  /// In en, this message translates to:
  /// **'Unlock with your face'**
  String get unlockWithFace;

  /// No description provided for @unlockWithFingerprint.
  ///
  /// In en, this message translates to:
  /// **'Unlock with fingerprint'**
  String get unlockWithFingerprint;

  /// No description provided for @unlockWithPin.
  ///
  /// In en, this message translates to:
  /// **'Unlock with the phone\'s PIN'**
  String get unlockWithPin;

  /// No description provided for @usePhonePin.
  ///
  /// In en, this message translates to:
  /// **'Use phone PIN'**
  String get usePhonePin;

  /// No description provided for @lockLockedOut.
  ///
  /// In en, this message translates to:
  /// **'Too many tries. Use your phone\'s PIN, or wait a little and try again.'**
  String get lockLockedOut;

  /// No description provided for @lockUsePin.
  ///
  /// In en, this message translates to:
  /// **'Face and fingerprint are blocked for now. Use your phone\'s PIN.'**
  String get lockUsePin;

  /// No description provided for @lockNotEnrolled.
  ///
  /// In en, this message translates to:
  /// **'No face or fingerprint is set up on this phone. Use your phone\'s PIN, or set one up in the phone\'s settings.'**
  String get lockNotEnrolled;

  /// No description provided for @lockNoScreenLock.
  ///
  /// In en, this message translates to:
  /// **'This phone has no screen lock. Set a PIN, pattern or password in the phone\'s settings, or sign out and use your password.'**
  String get lockNoScreenLock;

  /// No description provided for @lockUnavailable.
  ///
  /// In en, this message translates to:
  /// **'The phone can\'t unlock the app right now. Try again, or sign out and use your password.'**
  String get lockUnavailable;

  /// No description provided for @lockHelp.
  ///
  /// In en, this message translates to:
  /// **'Asked when the app opens and when you come back to it. The app is hidden in the app switcher.'**
  String get lockHelp;

  /// No description provided for @lockTurnOnReason.
  ///
  /// In en, this message translates to:
  /// **'Turn on the app lock'**
  String get lockTurnOnReason;

  /// No description provided for @lockTurnOffReason.
  ///
  /// In en, this message translates to:
  /// **'Turn off the app lock'**
  String get lockTurnOffReason;

  /// No description provided for @lockTurnedOn.
  ///
  /// In en, this message translates to:
  /// **'The app lock is on.'**
  String get lockTurnedOn;

  /// No description provided for @lockTurnedOff.
  ///
  /// In en, this message translates to:
  /// **'The app lock is off.'**
  String get lockTurnedOff;

  /// No description provided for @lockNotChanged.
  ///
  /// In en, this message translates to:
  /// **'That didn\'t match, so the app lock wasn\'t changed.'**
  String get lockNotChanged;

  /// No description provided for @lockAfterTitle.
  ///
  /// In en, this message translates to:
  /// **'Lock again'**
  String get lockAfterTitle;

  /// No description provided for @lockImmediately.
  ///
  /// In en, this message translates to:
  /// **'Immediately'**
  String get lockImmediately;

  /// No description provided for @customersInsights.
  ///
  /// In en, this message translates to:
  /// **'Customers'**
  String get customersInsights;

  /// No description provided for @productsInsights.
  ///
  /// In en, this message translates to:
  /// **'Products'**
  String get productsInsights;

  /// No description provided for @reviewsRatings.
  ///
  /// In en, this message translates to:
  /// **'Ratings and reviews'**
  String get reviewsRatings;

  /// No description provided for @aCustomer.
  ///
  /// In en, this message translates to:
  /// **'A customer'**
  String get aCustomer;

  /// No description provided for @lastOrder.
  ///
  /// In en, this message translates to:
  /// **'last order {when}'**
  String lastOrder(String when);

  /// No description provided for @customersLabel.
  ///
  /// In en, this message translates to:
  /// **'Customers'**
  String get customersLabel;

  /// No description provided for @newCustomers.
  ///
  /// In en, this message translates to:
  /// **'New'**
  String get newCustomers;

  /// No description provided for @cameBack.
  ///
  /// In en, this message translates to:
  /// **'Came back'**
  String get cameBack;

  /// No description provided for @topCustomers.
  ///
  /// In en, this message translates to:
  /// **'Best customers'**
  String get topCustomers;

  /// No description provided for @noCustomersYet.
  ///
  /// In en, this message translates to:
  /// **'No customers in this period yet.'**
  String get noCustomersYet;

  /// No description provided for @nobodyAway.
  ///
  /// In en, this message translates to:
  /// **'Nobody here: they keep coming back.'**
  String get nobodyAway;

  /// No description provided for @namesHidden.
  ///
  /// In en, this message translates to:
  /// **'Names show to the team members who may see orders.'**
  String get namesHidden;

  /// No description provided for @soldOutTag.
  ///
  /// In en, this message translates to:
  /// **'Sold out'**
  String get soldOutTag;

  /// No description provided for @nothingSoldYet.
  ///
  /// In en, this message translates to:
  /// **'Nothing sold in this period yet.'**
  String get nothingSoldYet;

  /// No description provided for @slowMovers.
  ///
  /// In en, this message translates to:
  /// **'Slow movers'**
  String get slowMovers;

  /// No description provided for @nothingSlow.
  ///
  /// In en, this message translates to:
  /// **'Every product is selling.'**
  String get nothingSlow;

  /// No description provided for @runningLow.
  ///
  /// In en, this message translates to:
  /// **'Running low or sold out'**
  String get runningLow;

  /// No description provided for @stockFine.
  ///
  /// In en, this message translates to:
  /// **'Stock is fine for everything.'**
  String get stockFine;

  /// No description provided for @priceAndStock.
  ///
  /// In en, this message translates to:
  /// **'Prices, stock and what shows'**
  String get priceAndStock;

  /// No description provided for @priceAndStockHelp.
  ///
  /// In en, this message translates to:
  /// **'Change a product in Catalog'**
  String get priceAndStockHelp;

  /// No description provided for @averageRating.
  ///
  /// In en, this message translates to:
  /// **'Average rating'**
  String get averageRating;

  /// No description provided for @ratingsCount.
  ///
  /// In en, this message translates to:
  /// **'Ratings'**
  String get ratingsCount;

  /// No description provided for @noReviewsYet.
  ///
  /// In en, this message translates to:
  /// **'No ratings yet'**
  String get noReviewsYet;

  /// No description provided for @replyInInbox.
  ///
  /// In en, this message translates to:
  /// **'Reply in Inbox'**
  String get replyInInbox;

  /// No description provided for @repliedInInbox.
  ///
  /// In en, this message translates to:
  /// **'Replied · open in Inbox'**
  String get repliedInInbox;

  /// No description provided for @newCoupon.
  ///
  /// In en, this message translates to:
  /// **'New coupon'**
  String get newCoupon;

  /// No description provided for @newCouponHelp.
  ///
  /// In en, this message translates to:
  /// **'A code for a share or an amount off'**
  String get newCouponHelp;

  /// No description provided for @couponSaved.
  ///
  /// In en, this message translates to:
  /// **'Coupon {code} is ready.'**
  String couponSaved(String code);

  /// No description provided for @couponCode.
  ///
  /// In en, this message translates to:
  /// **'Code'**
  String get couponCode;

  /// No description provided for @percentOff.
  ///
  /// In en, this message translates to:
  /// **'Percent off'**
  String get percentOff;

  /// No description provided for @amountOff.
  ///
  /// In en, this message translates to:
  /// **'Amount off'**
  String get amountOff;

  /// No description provided for @percentValueField.
  ///
  /// In en, this message translates to:
  /// **'Percent off (1–100)'**
  String get percentValueField;

  /// No description provided for @amountValueField.
  ///
  /// In en, this message translates to:
  /// **'Amount off'**
  String get amountValueField;

  /// No description provided for @newFlashSale.
  ///
  /// In en, this message translates to:
  /// **'New flash sale'**
  String get newFlashSale;

  /// No description provided for @newFlashSaleHelp.
  ///
  /// In en, this message translates to:
  /// **'A share off some products, starting now'**
  String get newFlashSaleHelp;

  /// No description provided for @flashSaleSaved.
  ///
  /// In en, this message translates to:
  /// **'{title} is on.'**
  String flashSaleSaved(String title);

  /// No description provided for @saleName.
  ///
  /// In en, this message translates to:
  /// **'Name'**
  String get saleName;

  /// No description provided for @saleLasts.
  ///
  /// In en, this message translates to:
  /// **'It lasts'**
  String get saleLasts;

  /// No description provided for @saleProducts.
  ///
  /// In en, this message translates to:
  /// **'Products on sale'**
  String get saleProducts;

  /// No description provided for @deliveryToday.
  ///
  /// In en, this message translates to:
  /// **'Today\'s delivery times'**
  String get deliveryToday;

  /// No description provided for @slotOpen.
  ///
  /// In en, this message translates to:
  /// **'Open'**
  String get slotOpen;

  /// No description provided for @slotClosedToday.
  ///
  /// In en, this message translates to:
  /// **'Closed today'**
  String get slotClosedToday;

  /// No description provided for @slotClosed.
  ///
  /// In en, this message translates to:
  /// **'Closed for today: the app no longer offers it.'**
  String get slotClosed;

  /// No description provided for @slotOpened.
  ///
  /// In en, this message translates to:
  /// **'Open again.'**
  String get slotOpened;

  /// No description provided for @busyMode.
  ///
  /// In en, this message translates to:
  /// **'Busy mode'**
  String get busyMode;

  /// No description provided for @busyFor.
  ///
  /// In en, this message translates to:
  /// **'{name} is busy'**
  String busyFor(String name);

  /// No description provided for @busyHelp.
  ///
  /// In en, this message translates to:
  /// **'It takes no new orders for a while; the customers see when it opens again.'**
  String get busyHelp;

  /// No description provided for @takeOrdersNow.
  ///
  /// In en, this message translates to:
  /// **'Take orders now'**
  String get takeOrdersNow;

  /// No description provided for @takingOrders.
  ///
  /// In en, this message translates to:
  /// **'{name} takes orders again.'**
  String takingOrders(String name);

  /// No description provided for @takingOrdersShort.
  ///
  /// In en, this message translates to:
  /// **'Taking orders'**
  String get takingOrdersShort;

  /// No description provided for @busyUntilShort.
  ///
  /// In en, this message translates to:
  /// **'Busy until {time}'**
  String busyUntilShort(String time);

  /// No description provided for @noQuickActions.
  ///
  /// In en, this message translates to:
  /// **'Your app has no quick actions.'**
  String get noQuickActions;

  /// No description provided for @goalReached.
  ///
  /// In en, this message translates to:
  /// **'Goal reached!'**
  String get goalReached;

  /// No description provided for @goalProgress.
  ///
  /// In en, this message translates to:
  /// **'{current} of {target}'**
  String goalProgress(String current, String target);

  /// No description provided for @primeGift.
  ///
  /// In en, this message translates to:
  /// **'Prime · Gift from Yallapp'**
  String get primeGift;

  /// No description provided for @primeGiftUntil.
  ///
  /// In en, this message translates to:
  /// **'Prime · Gift from Yallapp until {date}'**
  String primeGiftUntil(String date);

  /// No description provided for @alertLowStock.
  ///
  /// In en, this message translates to:
  /// **'Low stock'**
  String get alertLowStock;

  /// No description provided for @alertSalesGoal.
  ///
  /// In en, this message translates to:
  /// **'Sales goal'**
  String get alertSalesGoal;

  /// No description provided for @goalWhen.
  ///
  /// In en, this message translates to:
  /// **'{amount} a {period}'**
  String goalWhen(String amount, String period);

  /// No description provided for @periodDay.
  ///
  /// In en, this message translates to:
  /// **'day'**
  String get periodDay;

  /// No description provided for @periodWeek.
  ///
  /// In en, this message translates to:
  /// **'week'**
  String get periodWeek;

  /// No description provided for @periodMonth.
  ///
  /// In en, this message translates to:
  /// **'month'**
  String get periodMonth;

  /// No description provided for @goalNotSet.
  ///
  /// In en, this message translates to:
  /// **'Set an amount for the day, week or month'**
  String get goalNotSet;

  /// No description provided for @goalPeriodField.
  ///
  /// In en, this message translates to:
  /// **'Each'**
  String get goalPeriodField;

  /// No description provided for @thresholdField.
  ///
  /// In en, this message translates to:
  /// **'Tell me at this many left'**
  String get thresholdField;

  /// No description provided for @weeklyReport.
  ///
  /// In en, this message translates to:
  /// **'Weekly report by email'**
  String get weeklyReport;

  /// No description provided for @weeklyReportHelp.
  ///
  /// In en, this message translates to:
  /// **'Every Monday to {email}: sales, orders, best sellers and customers.'**
  String weeklyReportHelp(String email);

  /// No description provided for @primeMoreCustomersHelp.
  ///
  /// In en, this message translates to:
  /// **'New and returning, the best, the ones who stopped coming'**
  String get primeMoreCustomersHelp;

  /// No description provided for @primeMoreProductsHelp.
  ///
  /// In en, this message translates to:
  /// **'Best sellers, slow movers, low stock'**
  String get primeMoreProductsHelp;

  /// No description provided for @primeMoreReviewsHelp.
  ///
  /// In en, this message translates to:
  /// **'Every rating, and replies'**
  String get primeMoreReviewsHelp;

  /// No description provided for @primeMoreActionsHelp.
  ///
  /// In en, this message translates to:
  /// **'Coupons, flash sales, delivery times, busy mode'**
  String get primeMoreActionsHelp;

  /// No description provided for @primeGoalsHelp.
  ///
  /// In en, this message translates to:
  /// **'A goal for the day, week or month, with a ring on Today'**
  String get primeGoalsHelp;

  /// No description provided for @primeWeeklyHelp.
  ///
  /// In en, this message translates to:
  /// **'A summary by email every Monday'**
  String get primeWeeklyHelp;

  /// No description provided for @bouquetWrap.
  ///
  /// In en, this message translates to:
  /// **'Wrap'**
  String get bouquetWrap;

  /// No description provided for @bouquetCard.
  ///
  /// In en, this message translates to:
  /// **'Card'**
  String get bouquetCard;

  /// No description provided for @bouquetMessage.
  ///
  /// In en, this message translates to:
  /// **'Card message: {message}'**
  String bouquetMessage(String message);

  /// No description provided for @cancelPaidText.
  ///
  /// In en, this message translates to:
  /// **'The customer is told, and its items go back in stock. Choose what happens to the payment.'**
  String get cancelPaidText;

  /// No description provided for @cancelAndRefund.
  ///
  /// In en, this message translates to:
  /// **'Cancel and refund {amount}'**
  String cancelAndRefund(String amount);

  /// No description provided for @cancelRefundNow.
  ///
  /// In en, this message translates to:
  /// **'Refunded now through the order\'s payment gateway. The customer is told.'**
  String get cancelRefundNow;

  /// No description provided for @cancelRefundYourself.
  ///
  /// In en, this message translates to:
  /// **'This payment can\'t go back by itself: the order shows Needs a refund until you pay it back.'**
  String get cancelRefundYourself;

  /// No description provided for @cancelRefundEither.
  ///
  /// In en, this message translates to:
  /// **'Refunded through the order\'s payment gateway when it can; otherwise the order shows Needs a refund until you pay it back.'**
  String get cancelRefundEither;

  /// No description provided for @cancelWithoutRefund.
  ///
  /// In en, this message translates to:
  /// **'Cancel without refund'**
  String get cancelWithoutRefund;

  /// No description provided for @cancelWithoutRefundHint.
  ///
  /// In en, this message translates to:
  /// **'You keep the payment. You can still refund it later.'**
  String get cancelWithoutRefundHint;

  /// No description provided for @keepOrder.
  ///
  /// In en, this message translates to:
  /// **'Keep the order'**
  String get keepOrder;

  /// No description provided for @signedNoName.
  ///
  /// In en, this message translates to:
  /// **'Signed, with no name given'**
  String get signedNoName;

  /// No description provided for @ringtones.
  ///
  /// In en, this message translates to:
  /// **'Ringtones'**
  String get ringtones;

  /// No description provided for @ringtonesSubtitle.
  ///
  /// In en, this message translates to:
  /// **'New orders: {sound}'**
  String ringtonesSubtitle(String sound);

  /// No description provided for @ringtonesHelp.
  ///
  /// In en, this message translates to:
  /// **'Choose how each kind of notification sounds on this phone. New orders can keep ringing until you open them, like a phone call.'**
  String get ringtonesHelp;

  /// No description provided for @ringSoundsTitle.
  ///
  /// In en, this message translates to:
  /// **'Sounds'**
  String get ringSoundsTitle;

  /// No description provided for @ringGroupOrders.
  ///
  /// In en, this message translates to:
  /// **'New orders'**
  String get ringGroupOrders;

  /// No description provided for @ringGroupOrdersHelp.
  ///
  /// In en, this message translates to:
  /// **'Shop, restaurant and market orders, and deliveries waiting for a courier'**
  String get ringGroupOrdersHelp;

  /// No description provided for @ringGroupBookings.
  ///
  /// In en, this message translates to:
  /// **'New bookings'**
  String get ringGroupBookings;

  /// No description provided for @ringGroupBookingsHelp.
  ///
  /// In en, this message translates to:
  /// **'Appointments booked in your app'**
  String get ringGroupBookingsHelp;

  /// No description provided for @ringGroupCancelled.
  ///
  /// In en, this message translates to:
  /// **'Cancelled orders'**
  String get ringGroupCancelled;

  /// No description provided for @ringGroupCancelledHelp.
  ///
  /// In en, this message translates to:
  /// **'An order the customer cancelled'**
  String get ringGroupCancelledHelp;

  /// No description provided for @ringGroupMessages.
  ///
  /// In en, this message translates to:
  /// **'Messages and reviews'**
  String get ringGroupMessages;

  /// No description provided for @ringGroupMessagesHelp.
  ///
  /// In en, this message translates to:
  /// **'Chat, questions, reviews and complaints'**
  String get ringGroupMessagesHelp;

  /// No description provided for @ringGroupOther.
  ///
  /// In en, this message translates to:
  /// **'Everything else'**
  String get ringGroupOther;

  /// No description provided for @ringGroupOtherHelp.
  ///
  /// In en, this message translates to:
  /// **'Payments, builds, alerts and news from Yallapp'**
  String get ringGroupOtherHelp;

  /// No description provided for @ringtonePlay.
  ///
  /// In en, this message translates to:
  /// **'Play {name}'**
  String ringtonePlay(String name);

  /// No description provided for @ringtoneStop.
  ///
  /// In en, this message translates to:
  /// **'Stop'**
  String get ringtoneStop;

  /// No description provided for @ringtoneChosen.
  ///
  /// In en, this message translates to:
  /// **'Chosen'**
  String get ringtoneChosen;

  /// No description provided for @ringtonesYours.
  ///
  /// In en, this message translates to:
  /// **'Yallapp\'s ringtones'**
  String get ringtonesYours;

  /// No description provided for @ringtonesOther.
  ///
  /// In en, this message translates to:
  /// **'Other'**
  String get ringtonesOther;

  /// No description provided for @ringRingingTitle.
  ///
  /// In en, this message translates to:
  /// **'Ringing'**
  String get ringRingingTitle;

  /// No description provided for @ringUntilOpenedOrders.
  ///
  /// In en, this message translates to:
  /// **'New orders ring until opened'**
  String get ringUntilOpenedOrders;

  /// No description provided for @ringUntilOpenedBookings.
  ///
  /// In en, this message translates to:
  /// **'New bookings ring until opened'**
  String get ringUntilOpenedBookings;

  /// No description provided for @ringUntilOpenedHelp.
  ///
  /// In en, this message translates to:
  /// **'The sound repeats until you open the notification or the app.'**
  String get ringUntilOpenedHelp;

  /// No description provided for @ringForAtMost.
  ///
  /// In en, this message translates to:
  /// **'Ring for at most'**
  String get ringForAtMost;

  /// No description provided for @ringMinutes.
  ///
  /// In en, this message translates to:
  /// **'{minutes} min'**
  String ringMinutes(String minutes);

  /// No description provided for @ringSoundTitle.
  ///
  /// In en, this message translates to:
  /// **'Sound and vibration'**
  String get ringSoundTitle;

  /// No description provided for @ringVibrate.
  ///
  /// In en, this message translates to:
  /// **'Vibrate'**
  String get ringVibrate;

  /// No description provided for @ringAlarmVolume.
  ///
  /// In en, this message translates to:
  /// **'Ring at alarm volume'**
  String get ringAlarmVolume;

  /// No description provided for @ringAlarmVolumeHelp.
  ///
  /// In en, this message translates to:
  /// **'Orders are loud even when the notification volume is low.'**
  String get ringAlarmVolumeHelp;

  /// No description provided for @ringVolume.
  ///
  /// In en, this message translates to:
  /// **'Volume in the app'**
  String get ringVolume;

  /// No description provided for @ringQuietTitle.
  ///
  /// In en, this message translates to:
  /// **'Quiet hours'**
  String get ringQuietTitle;

  /// No description provided for @ringQuietOn.
  ///
  /// In en, this message translates to:
  /// **'Quiet hours'**
  String get ringQuietOn;

  /// No description provided for @ringQuietHelp.
  ///
  /// In en, this message translates to:
  /// **'Messages and other notifications arrive without a sound. New orders still ring.'**
  String get ringQuietHelp;

  /// No description provided for @ringQuietFrom.
  ///
  /// In en, this message translates to:
  /// **'From'**
  String get ringQuietFrom;

  /// No description provided for @ringQuietTo.
  ///
  /// In en, this message translates to:
  /// **'To'**
  String get ringQuietTo;

  /// No description provided for @ringTest.
  ///
  /// In en, this message translates to:
  /// **'Test ring'**
  String get ringTest;

  /// No description provided for @ringTestHelp.
  ///
  /// In en, this message translates to:
  /// **'Rings like a new order does, with the sound and time you chose.'**
  String get ringTestHelp;

  /// No description provided for @ringTestNotification.
  ///
  /// In en, this message translates to:
  /// **'Send a test notification'**
  String get ringTestNotification;

  /// No description provided for @ringTestNotificationTitle.
  ///
  /// In en, this message translates to:
  /// **'Test order'**
  String get ringTestNotificationTitle;

  /// No description provided for @ringTestNotificationBody.
  ///
  /// In en, this message translates to:
  /// **'This is how a new order sounds on this phone.'**
  String get ringTestNotificationBody;

  /// No description provided for @ringTestSent.
  ///
  /// In en, this message translates to:
  /// **'Sent. Lock the phone to hear it as it comes.'**
  String get ringTestSent;

  /// No description provided for @ringIphoneNote.
  ///
  /// In en, this message translates to:
  /// **'On iPhone, when the app is closed an order rings for up to 25 seconds; open, it rings until you open it. Your phone\'s silent switch and Focus still apply.'**
  String get ringIphoneNote;

  /// No description provided for @ringAndroidNote.
  ///
  /// In en, this message translates to:
  /// **'If a sound doesn\'t play, check that notifications for Yallapp Business are allowed and the phone isn\'t on Do Not Disturb.'**
  String get ringAndroidNote;

  /// No description provided for @ringBannerOrder.
  ///
  /// In en, this message translates to:
  /// **'New order'**
  String get ringBannerOrder;

  /// No description provided for @ringBannerBooking.
  ///
  /// In en, this message translates to:
  /// **'New booking'**
  String get ringBannerBooking;

  /// No description provided for @ringSilence.
  ///
  /// In en, this message translates to:
  /// **'Silence'**
  String get ringSilence;

  /// No description provided for @ringQuietChannel.
  ///
  /// In en, this message translates to:
  /// **'Rang'**
  String get ringQuietChannel;

  /// No description provided for @soundChime.
  ///
  /// In en, this message translates to:
  /// **'Yallapp chime'**
  String get soundChime;

  /// No description provided for @soundCounterBell.
  ///
  /// In en, this message translates to:
  /// **'Counter bell'**
  String get soundCounterBell;

  /// No description provided for @soundKitchenTicket.
  ///
  /// In en, this message translates to:
  /// **'Kitchen ticket'**
  String get soundKitchenTicket;

  /// No description provided for @soundMarimba.
  ///
  /// In en, this message translates to:
  /// **'Marimba'**
  String get soundMarimba;

  /// No description provided for @soundHarp.
  ///
  /// In en, this message translates to:
  /// **'Harp'**
  String get soundHarp;

  /// No description provided for @soundDigital.
  ///
  /// In en, this message translates to:
  /// **'Digital beep'**
  String get soundDigital;

  /// No description provided for @soundRushHour.
  ///
  /// In en, this message translates to:
  /// **'Rush hour'**
  String get soundRushHour;

  /// No description provided for @soundCashDrawer.
  ///
  /// In en, this message translates to:
  /// **'Cash drawer'**
  String get soundCashDrawer;

  /// No description provided for @soundDoorbell.
  ///
  /// In en, this message translates to:
  /// **'Doorbell'**
  String get soundDoorbell;

  /// No description provided for @soundXylophone.
  ///
  /// In en, this message translates to:
  /// **'Xylophone'**
  String get soundXylophone;

  /// No description provided for @soundSoftPulse.
  ///
  /// In en, this message translates to:
  /// **'Soft pulse'**
  String get soundSoftPulse;

  /// No description provided for @soundChirp.
  ///
  /// In en, this message translates to:
  /// **'Chirp'**
  String get soundChirp;

  /// No description provided for @soundSunrise.
  ///
  /// In en, this message translates to:
  /// **'Sunrise'**
  String get soundSunrise;

  /// No description provided for @soundArcade.
  ///
  /// In en, this message translates to:
  /// **'Arcade'**
  String get soundArcade;

  /// No description provided for @soundDrop.
  ///
  /// In en, this message translates to:
  /// **'Drop'**
  String get soundDrop;

  /// No description provided for @soundPop.
  ///
  /// In en, this message translates to:
  /// **'Pop'**
  String get soundPop;

  /// No description provided for @soundKnock.
  ///
  /// In en, this message translates to:
  /// **'Knock'**
  String get soundKnock;

  /// No description provided for @soundDefault.
  ///
  /// In en, this message translates to:
  /// **'Phone\'s sound'**
  String get soundDefault;

  /// No description provided for @soundSilent.
  ///
  /// In en, this message translates to:
  /// **'Silent'**
  String get soundSilent;

  /// No description provided for @searchOrdersHint.
  ///
  /// In en, this message translates to:
  /// **'Order number, name, phone or email'**
  String get searchOrdersHint;

  /// No description provided for @noOrdersFound.
  ///
  /// In en, this message translates to:
  /// **'No orders match your search'**
  String get noOrdersFound;

  /// No description provided for @shippingTitle.
  ///
  /// In en, this message translates to:
  /// **'Shipping'**
  String get shippingTitle;

  /// No description provided for @shipWithTracking.
  ///
  /// In en, this message translates to:
  /// **'Mark as shipped'**
  String get shipWithTracking;

  /// No description provided for @shipWithTrackingHelp.
  ///
  /// In en, this message translates to:
  /// **'Add the carrier and the tracking. The customer gets an email with it.'**
  String get shipWithTrackingHelp;

  /// No description provided for @carrierField.
  ///
  /// In en, this message translates to:
  /// **'Carrier'**
  String get carrierField;

  /// No description provided for @trackingNumberField.
  ///
  /// In en, this message translates to:
  /// **'Tracking number or waybill'**
  String get trackingNumberField;

  /// No description provided for @shipNeedsTracking.
  ///
  /// In en, this message translates to:
  /// **'Enter the tracking number or the tracking link.'**
  String get shipNeedsTracking;

  /// No description provided for @markShipped.
  ///
  /// In en, this message translates to:
  /// **'Mark as shipped'**
  String get markShipped;

  /// No description provided for @saveTracking.
  ///
  /// In en, this message translates to:
  /// **'Save tracking'**
  String get saveTracking;

  /// No description provided for @changeTracking.
  ///
  /// In en, this message translates to:
  /// **'Change tracking'**
  String get changeTracking;

  /// No description provided for @shippedDone.
  ///
  /// In en, this message translates to:
  /// **'Marked as shipped. The customer was emailed.'**
  String get shippedDone;

  /// No description provided for @searchProductsHint.
  ///
  /// In en, this message translates to:
  /// **'Find a product'**
  String get searchProductsHint;

  /// No description provided for @noProductsFound.
  ///
  /// In en, this message translates to:
  /// **'No products match your search'**
  String get noProductsFound;

  /// No description provided for @shareOrder.
  ///
  /// In en, this message translates to:
  /// **'Share the order'**
  String get shareOrder;

  /// No description provided for @copyOrder.
  ///
  /// In en, this message translates to:
  /// **'Copy the details'**
  String get copyOrder;

  /// No description provided for @sendOrderWhatsapp.
  ///
  /// In en, this message translates to:
  /// **'Send on WhatsApp'**
  String get sendOrderWhatsapp;

  /// No description provided for @orderCopied.
  ///
  /// In en, this message translates to:
  /// **'The order\'s details were copied'**
  String get orderCopied;

  /// No description provided for @orderTextTitle.
  ///
  /// In en, this message translates to:
  /// **'Order {number}'**
  String orderTextTitle(String number);

  /// No description provided for @orderTextTotal.
  ///
  /// In en, this message translates to:
  /// **'Total: {amount}'**
  String orderTextTotal(String amount);

  /// No description provided for @orderTextName.
  ///
  /// In en, this message translates to:
  /// **'Name: {name}'**
  String orderTextName(String name);

  /// No description provided for @orderTextPhone.
  ///
  /// In en, this message translates to:
  /// **'Phone: {phone}'**
  String orderTextPhone(String phone);

  /// No description provided for @orderTextAddress.
  ///
  /// In en, this message translates to:
  /// **'Address: {address}'**
  String orderTextAddress(String address);

  /// No description provided for @orderTextNotes.
  ///
  /// In en, this message translates to:
  /// **'Notes: {notes}'**
  String orderTextNotes(String notes);

  /// No description provided for @pushMarketOrder.
  ///
  /// In en, this message translates to:
  /// **'New marketplace orders'**
  String get pushMarketOrder;

  /// No description provided for @pushMarketOrderHelp.
  ///
  /// In en, this message translates to:
  /// **'When an order reaches one of your vendors'**
  String get pushMarketOrderHelp;

  /// No description provided for @pushCancelled.
  ///
  /// In en, this message translates to:
  /// **'Cancelled orders'**
  String get pushCancelled;

  /// No description provided for @pushCancelledHelp.
  ///
  /// In en, this message translates to:
  /// **'When a customer cancels a food or marketplace order'**
  String get pushCancelledHelp;

  /// No description provided for @pushRingtonesLink.
  ///
  /// In en, this message translates to:
  /// **'Ringtones'**
  String get pushRingtonesLink;

  /// No description provided for @pushRingtonesLinkHelp.
  ///
  /// In en, this message translates to:
  /// **'Choose the sound of each kind, and let new orders ring until opened'**
  String get pushRingtonesLinkHelp;

  /// No description provided for @customOrders.
  ///
  /// In en, this message translates to:
  /// **'Custom orders'**
  String get customOrders;

  /// No description provided for @customOrdersText.
  ///
  /// In en, this message translates to:
  /// **'Requests sent from your app\'s custom-order form'**
  String get customOrdersText;

  /// No description provided for @requestStatusNew.
  ///
  /// In en, this message translates to:
  /// **'New'**
  String get requestStatusNew;

  /// No description provided for @requestStatusQuoted.
  ///
  /// In en, this message translates to:
  /// **'Quoted'**
  String get requestStatusQuoted;

  /// No description provided for @requestStatusAccepted.
  ///
  /// In en, this message translates to:
  /// **'Accepted'**
  String get requestStatusAccepted;

  /// No description provided for @requestStatusDeclined.
  ///
  /// In en, this message translates to:
  /// **'Declined'**
  String get requestStatusDeclined;

  /// No description provided for @requestStatusDone.
  ///
  /// In en, this message translates to:
  /// **'Done'**
  String get requestStatusDone;

  /// No description provided for @requestsOpen.
  ///
  /// In en, this message translates to:
  /// **'Open'**
  String get requestsOpen;

  /// No description provided for @requestsAll.
  ///
  /// In en, this message translates to:
  /// **'All'**
  String get requestsAll;

  /// No description provided for @noRequests.
  ///
  /// In en, this message translates to:
  /// **'No custom orders yet'**
  String get noRequests;

  /// No description provided for @noRequestsText.
  ///
  /// In en, this message translates to:
  /// **'Add the custom-order page or form to your app in Studio, and the requests your customers send show here.'**
  String get noRequestsText;

  /// No description provided for @noOpenRequests.
  ///
  /// In en, this message translates to:
  /// **'No requests waiting for you'**
  String get noOpenRequests;

  /// No description provided for @requestSomeone.
  ///
  /// In en, this message translates to:
  /// **'A customer'**
  String get requestSomeone;

  /// No description provided for @requestQuote.
  ///
  /// In en, this message translates to:
  /// **'Quoted {price}'**
  String requestQuote(String price);

  /// No description provided for @requestAsked.
  ///
  /// In en, this message translates to:
  /// **'What they asked for'**
  String get requestAsked;

  /// No description provided for @requestCustomer.
  ///
  /// In en, this message translates to:
  /// **'Customer'**
  String get requestCustomer;

  /// No description provided for @requestAnswerTitle.
  ///
  /// In en, this message translates to:
  /// **'Your answer'**
  String get requestAnswerTitle;

  /// No description provided for @requestStatusLabel.
  ///
  /// In en, this message translates to:
  /// **'Where it is'**
  String get requestStatusLabel;

  /// No description provided for @requestPrice.
  ///
  /// In en, this message translates to:
  /// **'Price ({currency})'**
  String requestPrice(String currency);

  /// No description provided for @requestPriceHint.
  ///
  /// In en, this message translates to:
  /// **'Like 450 or 450.50'**
  String get requestPriceHint;

  /// No description provided for @requestReply.
  ///
  /// In en, this message translates to:
  /// **'Your reply'**
  String get requestReply;

  /// No description provided for @requestReplyHint.
  ///
  /// In en, this message translates to:
  /// **'The price, the time, a question'**
  String get requestReplyHint;

  /// No description provided for @requestSave.
  ///
  /// In en, this message translates to:
  /// **'Save the answer'**
  String get requestSave;

  /// No description provided for @requestSaved.
  ///
  /// In en, this message translates to:
  /// **'Saved the answer.'**
  String get requestSaved;

  /// No description provided for @requestSentOn.
  ///
  /// In en, this message translates to:
  /// **'{title} · {date}'**
  String requestSentOn(String title, String date);

  /// No description provided for @inboxProductReviews.
  ///
  /// In en, this message translates to:
  /// **'Product reviews'**
  String get inboxProductReviews;

  /// No description provided for @onProduct.
  ///
  /// In en, this message translates to:
  /// **'on {product}'**
  String onProduct(String product);

  /// No description provided for @reviewsWithPhotos.
  ///
  /// In en, this message translates to:
  /// **'With photos'**
  String get reviewsWithPhotos;

  /// No description provided for @reviewPhotos.
  ///
  /// In en, this message translates to:
  /// **'Photos with the review'**
  String get reviewPhotos;

  /// No description provided for @photoNumber.
  ///
  /// In en, this message translates to:
  /// **'Photo {n}'**
  String photoNumber(int n);

  /// No description provided for @noProductReviewsText.
  ///
  /// In en, this message translates to:
  /// **'Customers who bought a product can review it in your app, with photos.'**
  String get noProductReviewsText;

  /// No description provided for @shopWishes.
  ///
  /// In en, this message translates to:
  /// **'Waiting & saved'**
  String get shopWishes;

  /// No description provided for @shopWaiting.
  ///
  /// In en, this message translates to:
  /// **'Waiting for stock'**
  String get shopWaiting;

  /// No description provided for @shopWaitingHint.
  ///
  /// In en, this message translates to:
  /// **'When it\'s back, each of them gets a notification once.'**
  String get shopWaitingHint;

  /// No description provided for @shopWaitingNone.
  ///
  /// In en, this message translates to:
  /// **'Nobody is waiting for a product right now.'**
  String get shopWaitingNone;

  /// No description provided for @shopSaved.
  ///
  /// In en, this message translates to:
  /// **'Saved to wishlists'**
  String get shopSaved;

  /// No description provided for @shopSavedNone.
  ///
  /// In en, this message translates to:
  /// **'No customer saved a product yet.'**
  String get shopSavedNone;

  /// No description provided for @variationNumber.
  ///
  /// In en, this message translates to:
  /// **'Choice #{id}'**
  String variationNumber(int id);

  /// No description provided for @productNoLongerSold.
  ///
  /// In en, this message translates to:
  /// **'A product no longer sold'**
  String get productNoLongerSold;

  /// No description provided for @ringtonesMoney.
  ///
  /// In en, this message translates to:
  /// **'Money and sales'**
  String get ringtonesMoney;

  /// No description provided for @soundChaChing.
  ///
  /// In en, this message translates to:
  /// **'Cha-ching'**
  String get soundChaChing;

  /// No description provided for @soundCoinDrop.
  ///
  /// In en, this message translates to:
  /// **'Coins dropping'**
  String get soundCoinDrop;

  /// No description provided for @soundTillBell.
  ///
  /// In en, this message translates to:
  /// **'Till and bell'**
  String get soundTillBell;

  /// No description provided for @soundCoinChime.
  ///
  /// In en, this message translates to:
  /// **'Coin chime'**
  String get soundCoinChime;

  /// No description provided for @soundSaleJingle.
  ///
  /// In en, this message translates to:
  /// **'Sale made'**
  String get soundSaleJingle;

  /// No description provided for @soundPiggyBank.
  ///
  /// In en, this message translates to:
  /// **'Piggy bank'**
  String get soundPiggyBank;

  /// No description provided for @soundReceiptPrinter.
  ///
  /// In en, this message translates to:
  /// **'Receipt printer'**
  String get soundReceiptPrinter;

  /// No description provided for @ringByValueTitle.
  ///
  /// In en, this message translates to:
  /// **'New orders\' sound'**
  String get ringByValueTitle;

  /// No description provided for @ringSameForEvery.
  ///
  /// In en, this message translates to:
  /// **'Same sound for every order'**
  String get ringSameForEvery;

  /// No description provided for @ringByValue.
  ///
  /// In en, this message translates to:
  /// **'By order value'**
  String get ringByValue;

  /// No description provided for @ringByValueHelp.
  ///
  /// In en, this message translates to:
  /// **'Up to 3 bands, each with its own sound, so a big order sounds different.'**
  String get ringByValueHelp;

  /// No description provided for @ringBandUnder.
  ///
  /// In en, this message translates to:
  /// **'Under {amount}'**
  String ringBandUnder(String amount);

  /// No description provided for @ringBandBetween.
  ///
  /// In en, this message translates to:
  /// **'{from} to under {to}'**
  String ringBandBetween(String from, String to);

  /// No description provided for @ringBandFrom.
  ///
  /// In en, this message translates to:
  /// **'{amount} and more'**
  String ringBandFrom(String amount);

  /// No description provided for @ringBandSound.
  ///
  /// In en, this message translates to:
  /// **'Sound for this band'**
  String get ringBandSound;

  /// No description provided for @ringBandFromTitle.
  ///
  /// In en, this message translates to:
  /// **'Where this band starts'**
  String get ringBandFromTitle;

  /// No description provided for @ringBandFromHelp.
  ///
  /// In en, this message translates to:
  /// **'In your shop\'s currency, the order\'s total'**
  String get ringBandFromHelp;

  /// No description provided for @ringBandFromInvalid.
  ///
  /// In en, this message translates to:
  /// **'Enter an amount between the bands before and after it.'**
  String get ringBandFromInvalid;

  /// No description provided for @ringBandAdd.
  ///
  /// In en, this message translates to:
  /// **'Add a band'**
  String get ringBandAdd;

  /// No description provided for @ringBandRemove.
  ///
  /// In en, this message translates to:
  /// **'Remove the last band'**
  String get ringBandRemove;

  /// No description provided for @summarySetting.
  ///
  /// In en, this message translates to:
  /// **'End-of-day summary'**
  String get summarySetting;

  /// No description provided for @summarySettingOn.
  ///
  /// In en, this message translates to:
  /// **'Every day at {time}, in your shop\'s time zone, when there were orders'**
  String summarySettingOn(String time);

  /// No description provided for @summarySettingHelp.
  ///
  /// In en, this message translates to:
  /// **'Today\'s sales, orders and best seller, against the same day last week'**
  String get summarySettingHelp;

  /// No description provided for @summaryTime.
  ///
  /// In en, this message translates to:
  /// **'At {time}'**
  String summaryTime(String time);

  /// No description provided for @daySummaryTitle.
  ///
  /// In en, this message translates to:
  /// **'Day summary'**
  String get daySummaryTitle;

  /// No description provided for @daySummarySales.
  ///
  /// In en, this message translates to:
  /// **'Sales'**
  String get daySummarySales;

  /// No description provided for @daySummaryOrders.
  ///
  /// In en, this message translates to:
  /// **'Orders'**
  String get daySummaryOrders;

  /// No description provided for @daySummaryAverage.
  ///
  /// In en, this message translates to:
  /// **'Average order'**
  String get daySummaryAverage;

  /// No description provided for @daySummaryBest.
  ///
  /// In en, this message translates to:
  /// **'Best seller'**
  String get daySummaryBest;

  /// No description provided for @daySummaryNoBest.
  ///
  /// In en, this message translates to:
  /// **'None yet'**
  String get daySummaryNoBest;

  /// No description provided for @daySummaryUp.
  ///
  /// In en, this message translates to:
  /// **'{pct}% more than last {day}'**
  String daySummaryUp(String pct, String day);

  /// No description provided for @daySummaryDown.
  ///
  /// In en, this message translates to:
  /// **'{pct}% less than last {day}'**
  String daySummaryDown(String pct, String day);

  /// No description provided for @daySummarySame.
  ///
  /// In en, this message translates to:
  /// **'The same as last {day}'**
  String daySummarySame(String day);

  /// No description provided for @daySummaryNoCompare.
  ///
  /// In en, this message translates to:
  /// **'No sales last {day} to compare with'**
  String daySummaryNoCompare(String day);

  /// No description provided for @daySummaryLastWeek.
  ///
  /// In en, this message translates to:
  /// **'Last {day}: {sales}, {orders} orders'**
  String daySummaryLastWeek(String day, String sales, String orders);

  /// No description provided for @daySummaryBefore.
  ///
  /// In en, this message translates to:
  /// **'The day before'**
  String get daySummaryBefore;

  /// No description provided for @daySummaryAfter.
  ///
  /// In en, this message translates to:
  /// **'The day after'**
  String get daySummaryAfter;

  /// No description provided for @pauseShop.
  ///
  /// In en, this message translates to:
  /// **'Pause new orders'**
  String get pauseShop;

  /// No description provided for @pauseHelp.
  ///
  /// In en, this message translates to:
  /// **'Customers see you\'re not taking orders for now, and when you\'re back. Orders already placed stay.'**
  String get pauseHelp;

  /// No description provided for @pauseWhich.
  ///
  /// In en, this message translates to:
  /// **'Which place'**
  String get pauseWhich;

  /// No description provided for @pauseAllPlaces.
  ///
  /// In en, this message translates to:
  /// **'All of them'**
  String get pauseAllPlaces;

  /// No description provided for @pauseHowLong.
  ///
  /// In en, this message translates to:
  /// **'For how long'**
  String get pauseHowLong;

  /// No description provided for @pauseFor15.
  ///
  /// In en, this message translates to:
  /// **'15 min'**
  String get pauseFor15;

  /// No description provided for @pauseFor30.
  ///
  /// In en, this message translates to:
  /// **'30 min'**
  String get pauseFor30;

  /// No description provided for @pauseFor60.
  ///
  /// In en, this message translates to:
  /// **'1 hour'**
  String get pauseFor60;

  /// No description provided for @pauseUntilReopen.
  ///
  /// In en, this message translates to:
  /// **'Until I reopen'**
  String get pauseUntilReopen;

  /// No description provided for @pauseReason.
  ///
  /// In en, this message translates to:
  /// **'Reason (optional)'**
  String get pauseReason;

  /// No description provided for @pauseReasonHelp.
  ///
  /// In en, this message translates to:
  /// **'Customers read it, e.g. Back after prayers'**
  String get pauseReasonHelp;

  /// No description provided for @pauseConfirm.
  ///
  /// In en, this message translates to:
  /// **'Pause'**
  String get pauseConfirm;

  /// No description provided for @pausedNow.
  ///
  /// In en, this message translates to:
  /// **'New orders are paused'**
  String get pausedNow;

  /// No description provided for @pausedShopNow.
  ///
  /// In en, this message translates to:
  /// **'Not taking new orders'**
  String get pausedShopNow;

  /// No description provided for @pausedPlacesNow.
  ///
  /// In en, this message translates to:
  /// **'{count} paused'**
  String pausedPlacesNow(String count);

  /// No description provided for @pausedUntil.
  ///
  /// In en, this message translates to:
  /// **'Until {time}'**
  String pausedUntil(String time);

  /// No description provided for @pausedUntilReopen.
  ///
  /// In en, this message translates to:
  /// **'Until you reopen'**
  String get pausedUntilReopen;

  /// No description provided for @pauseReasonShown.
  ///
  /// In en, this message translates to:
  /// **'Customers read: {reason}'**
  String pauseReasonShown(String reason);

  /// No description provided for @pauseMore.
  ///
  /// In en, this message translates to:
  /// **'Pause another place'**
  String get pauseMore;

  /// No description provided for @reopenNow.
  ///
  /// In en, this message translates to:
  /// **'Reopen now'**
  String get reopenNow;

  /// No description provided for @reopenedNow.
  ///
  /// In en, this message translates to:
  /// **'Taking orders again'**
  String get reopenedNow;

  /// No description provided for @newOrderMore.
  ///
  /// In en, this message translates to:
  /// **'+{count} more'**
  String newOrderMore(String count);

  /// No description provided for @ringFocusTitle.
  ///
  /// In en, this message translates to:
  /// **'Order alerts through Focus'**
  String get ringFocusTitle;

  /// No description provided for @ringFocusHelp.
  ///
  /// In en, this message translates to:
  /// **'On iPhone, new order alerts are Time Sensitive. To hear them during Focus or Do Not Disturb, turn on Time Sensitive Notifications for Yallapp Business in its notification settings, and allow it in your Focus.'**
  String get ringFocusHelp;

  /// No description provided for @ringFocusOpen.
  ///
  /// In en, this message translates to:
  /// **'Open notification settings'**
  String get ringFocusOpen;

  /// No description provided for @themeTitle.
  ///
  /// In en, this message translates to:
  /// **'Theme'**
  String get themeTitle;

  /// No description provided for @themeDefaultBadge.
  ///
  /// In en, this message translates to:
  /// **'Default'**
  String get themeDefaultBadge;

  /// No description provided for @themeDefaultHelp.
  ///
  /// In en, this message translates to:
  /// **'The app\'s current look'**
  String get themeDefaultHelp;

  /// No description provided for @themePharaonic.
  ///
  /// In en, this message translates to:
  /// **'Pharaonic'**
  String get themePharaonic;

  /// No description provided for @themePharaonicHelp.
  ///
  /// In en, this message translates to:
  /// **'Night and gold, with ancient Egyptian ornaments'**
  String get themePharaonicHelp;

  /// No description provided for @themeModeTitle.
  ///
  /// In en, this message translates to:
  /// **'Light or dark'**
  String get themeModeTitle;

  /// No description provided for @themeModeHelp.
  ///
  /// In en, this message translates to:
  /// **'Each theme has its own light and dark; both follow this setting.'**
  String get themeModeHelp;

  /// No description provided for @websiteOrderBadge.
  ///
  /// In en, this message translates to:
  /// **'Website'**
  String get websiteOrderBadge;

  /// No description provided for @websiteOrderTitle.
  ///
  /// In en, this message translates to:
  /// **'Website order {number}'**
  String websiteOrderTitle(String number);

  /// No description provided for @websiteOrderHelp.
  ///
  /// In en, this message translates to:
  /// **'This order was placed on your website. Change it in WordPress.'**
  String get websiteOrderHelp;

  /// No description provided for @websiteOrderInApp.
  ///
  /// In en, this message translates to:
  /// **'Placed in the app'**
  String get websiteOrderInApp;

  /// No description provided for @websitePaymentMethod.
  ///
  /// In en, this message translates to:
  /// **'Paid with {method}'**
  String websitePaymentMethod(String method);

  /// No description provided for @openInWordPress.
  ///
  /// In en, this message translates to:
  /// **'Open in Website'**
  String get openInWordPress;

  /// No description provided for @websiteOrderHelpStatus.
  ///
  /// In en, this message translates to:
  /// **'This order was placed on your website. Change its status here, and anything else in WordPress.'**
  String get websiteOrderHelpStatus;

  /// No description provided for @markProcessing.
  ///
  /// In en, this message translates to:
  /// **'Mark processing'**
  String get markProcessing;

  /// No description provided for @putOnHold.
  ///
  /// In en, this message translates to:
  /// **'Put on hold'**
  String get putOnHold;

  /// No description provided for @websiteCancelText.
  ///
  /// In en, this message translates to:
  /// **'It\'s cancelled on your website too, as in WordPress, and its items go back in stock. Refunds are made in WordPress.'**
  String get websiteCancelText;

  /// No description provided for @boutiquesTitle.
  ///
  /// In en, this message translates to:
  /// **'Boutiques'**
  String get boutiquesTitle;

  /// No description provided for @boutiquesCardText.
  ///
  /// In en, this message translates to:
  /// **'Other shops selling in your app'**
  String get boutiquesCardText;

  /// No description provided for @boutiquesIntro.
  ///
  /// In en, this message translates to:
  /// **'Other shops selling in your app. Each one manages its own products and orders from the partner panel; you keep your commission on its sales.'**
  String get boutiquesIntro;

  /// No description provided for @boutiqueAdd.
  ///
  /// In en, this message translates to:
  /// **'Add a boutique'**
  String get boutiqueAdd;

  /// No description provided for @boutiquesNone.
  ///
  /// In en, this message translates to:
  /// **'No boutiques yet'**
  String get boutiquesNone;

  /// No description provided for @boutiquesNoneText.
  ///
  /// In en, this message translates to:
  /// **'Add the shops that sell in your app. Their products show with their name, and customers can browse each boutique.'**
  String get boutiquesNoneText;

  /// No description provided for @boutiqueOpen.
  ///
  /// In en, this message translates to:
  /// **'Open'**
  String get boutiqueOpen;

  /// No description provided for @boutiquePaused.
  ///
  /// In en, this message translates to:
  /// **'Paused'**
  String get boutiquePaused;

  /// No description provided for @boutiqueHidden.
  ///
  /// In en, this message translates to:
  /// **'Hidden'**
  String get boutiqueHidden;

  /// No description provided for @boutiqueShare.
  ///
  /// In en, this message translates to:
  /// **'Your share: {percent}%'**
  String boutiqueShare(String percent);

  /// No description provided for @boutiqueShareFixed.
  ///
  /// In en, this message translates to:
  /// **'Your share: {percent}% + {fixed}'**
  String boutiqueShareFixed(String percent, String fixed);

  /// No description provided for @boutiqueStaffNote.
  ///
  /// In en, this message translates to:
  /// **'Its staff sign in to the partner panel with their email and see only this boutique\'s products and orders. Add them on the dashboard, in Products › Boutiques.'**
  String get boutiqueStaffNote;

  /// No description provided for @boutiqueStatement.
  ///
  /// In en, this message translates to:
  /// **'Monthly statement'**
  String get boutiqueStatement;

  /// No description provided for @boutiqueStatementHint.
  ///
  /// In en, this message translates to:
  /// **'Its parts of the orders paid in the month, not cancelled. What you owe the boutique is its sales less your commission.'**
  String get boutiqueStatementHint;

  /// No description provided for @boutiqueMonthPrevious.
  ///
  /// In en, this message translates to:
  /// **'Previous month'**
  String get boutiqueMonthPrevious;

  /// No description provided for @boutiqueMonthNext.
  ///
  /// In en, this message translates to:
  /// **'Next month'**
  String get boutiqueMonthNext;

  /// No description provided for @boutiqueMonthChoose.
  ///
  /// In en, this message translates to:
  /// **'Choose a month'**
  String get boutiqueMonthChoose;

  /// No description provided for @boutiqueSales.
  ///
  /// In en, this message translates to:
  /// **'Sales'**
  String get boutiqueSales;

  /// No description provided for @boutiqueCommission.
  ///
  /// In en, this message translates to:
  /// **'Your commission'**
  String get boutiqueCommission;

  /// No description provided for @boutiqueNet.
  ///
  /// In en, this message translates to:
  /// **'Owed to the boutique'**
  String get boutiqueNet;

  /// No description provided for @boutiqueNoOrders.
  ///
  /// In en, this message translates to:
  /// **'No paid orders this month.'**
  String get boutiqueNoOrders;

  /// No description provided for @boutiqueLineAmounts.
  ///
  /// In en, this message translates to:
  /// **'Sales {sales} · Your commission {commission}'**
  String boutiqueLineAmounts(String sales, String commission);

  /// No description provided for @boutiqueNew.
  ///
  /// In en, this message translates to:
  /// **'New boutique'**
  String get boutiqueNew;

  /// No description provided for @boutiqueEdit.
  ///
  /// In en, this message translates to:
  /// **'Edit the boutique'**
  String get boutiqueEdit;

  /// No description provided for @boutiqueFormAbout.
  ///
  /// In en, this message translates to:
  /// **'About the boutique'**
  String get boutiqueFormAbout;

  /// No description provided for @boutiqueFormAboutHint.
  ///
  /// In en, this message translates to:
  /// **'What customers see on its page in the app.'**
  String get boutiqueFormAboutHint;

  /// No description provided for @boutiqueName.
  ///
  /// In en, this message translates to:
  /// **'Name'**
  String get boutiqueName;

  /// No description provided for @boutiqueAbout.
  ///
  /// In en, this message translates to:
  /// **'About'**
  String get boutiqueAbout;

  /// No description provided for @boutiquePhone.
  ///
  /// In en, this message translates to:
  /// **'Phone'**
  String get boutiquePhone;

  /// No description provided for @boutiquePhoneHint.
  ///
  /// In en, this message translates to:
  /// **'For you and your team; customers don\'t see it.'**
  String get boutiquePhoneHint;

  /// No description provided for @boutiqueArea.
  ///
  /// In en, this message translates to:
  /// **'Area'**
  String get boutiqueArea;

  /// No description provided for @boutiqueAreaHint.
  ///
  /// In en, this message translates to:
  /// **'Its district or city, shown under its name.'**
  String get boutiqueAreaHint;

  /// No description provided for @boutiquePictures.
  ///
  /// In en, this message translates to:
  /// **'Pictures'**
  String get boutiquePictures;

  /// No description provided for @boutiqueLogo.
  ///
  /// In en, this message translates to:
  /// **'Logo'**
  String get boutiqueLogo;

  /// No description provided for @boutiqueCover.
  ///
  /// In en, this message translates to:
  /// **'Cover'**
  String get boutiqueCover;

  /// No description provided for @boutiqueNoPicture.
  ///
  /// In en, this message translates to:
  /// **'None yet'**
  String get boutiqueNoPicture;

  /// No description provided for @boutiquePicturesNote.
  ///
  /// In en, this message translates to:
  /// **'Add or change the logo and the cover on the dashboard, in Products › Boutiques.'**
  String get boutiquePicturesNote;

  /// No description provided for @boutiqueCommissionHint.
  ///
  /// In en, this message translates to:
  /// **'Taken from each order\'s part of this boutique, never more than the part. Settle with the boutique outside the app.'**
  String get boutiqueCommissionHint;

  /// No description provided for @boutiqueShareField.
  ///
  /// In en, this message translates to:
  /// **'Your share (%)'**
  String get boutiqueShareField;

  /// No description provided for @boutiqueShareFieldHint.
  ///
  /// In en, this message translates to:
  /// **'From 0 to 50.'**
  String get boutiqueShareFieldHint;

  /// No description provided for @boutiqueFixed.
  ///
  /// In en, this message translates to:
  /// **'Fixed amount per order'**
  String get boutiqueFixed;

  /// No description provided for @boutiqueFixedIn.
  ///
  /// In en, this message translates to:
  /// **'Fixed amount per order ({currency})'**
  String boutiqueFixedIn(String currency);

  /// No description provided for @boutiqueFixedHint.
  ///
  /// In en, this message translates to:
  /// **'Added to the share. Empty: none.'**
  String get boutiqueFixedHint;

  /// No description provided for @boutiqueInTheApp.
  ///
  /// In en, this message translates to:
  /// **'In the app'**
  String get boutiqueInTheApp;

  /// No description provided for @boutiqueActive.
  ///
  /// In en, this message translates to:
  /// **'Show it in the app'**
  String get boutiqueActive;

  /// No description provided for @boutiqueActiveHint.
  ///
  /// In en, this message translates to:
  /// **'Hidden: its page and products are hidden, and its staff can\'t sign in.'**
  String get boutiqueActiveHint;

  /// No description provided for @boutiquePauseIt.
  ///
  /// In en, this message translates to:
  /// **'Pause it'**
  String get boutiquePauseIt;

  /// No description provided for @boutiquePauseHint.
  ///
  /// In en, this message translates to:
  /// **'Its products aren\'t sold until you turn it back on.'**
  String get boutiquePauseHint;

  /// No description provided for @boutiquePosition.
  ///
  /// In en, this message translates to:
  /// **'Place in the list'**
  String get boutiquePosition;

  /// No description provided for @boutiquePositionHint.
  ///
  /// In en, this message translates to:
  /// **'Smaller numbers come first. Empty: last.'**
  String get boutiquePositionHint;

  /// No description provided for @boutiqueSave.
  ///
  /// In en, this message translates to:
  /// **'Save the boutique'**
  String get boutiqueSave;

  /// No description provided for @boutiqueAdded.
  ///
  /// In en, this message translates to:
  /// **'The boutique is added. Add its staff on the dashboard so they can sign in to the partner panel.'**
  String get boutiqueAdded;

  /// No description provided for @boutiquePlanNeeded.
  ///
  /// In en, this message translates to:
  /// **'Boutiques come with the marketplace plans.'**
  String get boutiquePlanNeeded;

  /// No description provided for @boutiqueNameRequired.
  ///
  /// In en, this message translates to:
  /// **'Enter the boutique\'s name.'**
  String get boutiqueNameRequired;

  /// No description provided for @boutiqueShareInvalid.
  ///
  /// In en, this message translates to:
  /// **'Enter your share from 0 to 50%.'**
  String get boutiqueShareInvalid;

  /// No description provided for @boutiqueFixedInvalid.
  ///
  /// In en, this message translates to:
  /// **'Enter an amount like 10 or 10.50.'**
  String get boutiqueFixedInvalid;

  /// No description provided for @boutiquePhoneInvalid.
  ///
  /// In en, this message translates to:
  /// **'Enter a phone number, or leave it empty.'**
  String get boutiquePhoneInvalid;

  /// No description provided for @boutiquePositionInvalid.
  ///
  /// In en, this message translates to:
  /// **'Enter a whole number from 0.'**
  String get boutiquePositionInvalid;

  /// No description provided for @tmTeam.
  ///
  /// In en, this message translates to:
  /// **'Yallapp team'**
  String get tmTeam;

  /// No description provided for @tmTeamText.
  ///
  /// In en, this message translates to:
  /// **'Clients, payments, builds and email'**
  String get tmTeamText;

  /// No description provided for @tmMyApp.
  ///
  /// In en, this message translates to:
  /// **'My own app'**
  String get tmMyApp;

  /// No description provided for @tmMyAppText.
  ///
  /// In en, this message translates to:
  /// **'Go to the side of your app'**
  String get tmMyAppText;

  /// No description provided for @tmRole_owner.
  ///
  /// In en, this message translates to:
  /// **'Owner'**
  String get tmRole_owner;

  /// No description provided for @tmRole_admin.
  ///
  /// In en, this message translates to:
  /// **'Admin'**
  String get tmRole_admin;

  /// No description provided for @tmRole_support.
  ///
  /// In en, this message translates to:
  /// **'Support'**
  String get tmRole_support;

  /// No description provided for @tmRole_viewer.
  ///
  /// In en, this message translates to:
  /// **'Viewer'**
  String get tmRole_viewer;

  /// No description provided for @tmHome.
  ///
  /// In en, this message translates to:
  /// **'Home'**
  String get tmHome;

  /// No description provided for @tmMail.
  ///
  /// In en, this message translates to:
  /// **'Email'**
  String get tmMail;

  /// No description provided for @tmClients.
  ///
  /// In en, this message translates to:
  /// **'Clients'**
  String get tmClients;

  /// No description provided for @tmWork.
  ///
  /// In en, this message translates to:
  /// **'Work'**
  String get tmWork;

  /// No description provided for @tmHello.
  ///
  /// In en, this message translates to:
  /// **'Hello, {name}'**
  String tmHello(String name);

  /// No description provided for @tmPaidToday.
  ///
  /// In en, this message translates to:
  /// **'Paid today'**
  String get tmPaidToday;

  /// No description provided for @tmPaidNothing.
  ///
  /// In en, this message translates to:
  /// **'Nothing yet'**
  String get tmPaidNothing;

  /// No description provided for @tmMonthTotal.
  ///
  /// In en, this message translates to:
  /// **'This month: {amount}'**
  String tmMonthTotal(String amount);

  /// No description provided for @tmLastMonths.
  ///
  /// In en, this message translates to:
  /// **'Paid in the last 12 months, in {currency}'**
  String tmLastMonths(String currency);

  /// No description provided for @tmNewToday.
  ///
  /// In en, this message translates to:
  /// **'New clients today'**
  String get tmNewToday;

  /// No description provided for @tmThisWeek.
  ///
  /// In en, this message translates to:
  /// **'{count} this week'**
  String tmThisWeek(String count);

  /// No description provided for @tmBuildsWeek.
  ///
  /// In en, this message translates to:
  /// **'Builds this week'**
  String get tmBuildsWeek;

  /// No description provided for @tmBuildsFailedCount.
  ///
  /// In en, this message translates to:
  /// **'{count} didn\'t finish'**
  String tmBuildsFailedCount(String count);

  /// No description provided for @tmBuildsAllGood.
  ///
  /// In en, this message translates to:
  /// **'None failed'**
  String get tmBuildsAllGood;

  /// No description provided for @tmWaiting.
  ///
  /// In en, this message translates to:
  /// **'Waiting for the team'**
  String get tmWaiting;

  /// No description provided for @tmNothingWaits.
  ///
  /// In en, this message translates to:
  /// **'Nothing is waiting'**
  String get tmNothingWaits;

  /// No description provided for @tmWait_clients.
  ///
  /// In en, this message translates to:
  /// **'Clients to activate'**
  String get tmWait_clients;

  /// No description provided for @tmWait_alerts.
  ///
  /// In en, this message translates to:
  /// **'Open alerts'**
  String get tmWait_alerts;

  /// No description provided for @tmWait_publishing.
  ///
  /// In en, this message translates to:
  /// **'Apps to publish'**
  String get tmWait_publishing;

  /// No description provided for @tmWait_calls.
  ///
  /// In en, this message translates to:
  /// **'Calls to confirm'**
  String get tmWait_calls;

  /// No description provided for @tmWait_failed_builds.
  ///
  /// In en, this message translates to:
  /// **'Builds that didn\'t finish'**
  String get tmWait_failed_builds;

  /// No description provided for @tmWait_contracts.
  ///
  /// In en, this message translates to:
  /// **'Contracts to be signed'**
  String get tmWait_contracts;

  /// No description provided for @tmWait_addon_tasks.
  ///
  /// In en, this message translates to:
  /// **'Add-on services to do'**
  String get tmWait_addon_tasks;

  /// No description provided for @tmWait_market_reviews.
  ///
  /// In en, this message translates to:
  /// **'Templates to review'**
  String get tmWait_market_reviews;

  /// No description provided for @tmWait_payouts.
  ///
  /// In en, this message translates to:
  /// **'Payouts and checks'**
  String get tmWait_payouts;

  /// No description provided for @tmWait_deletions.
  ///
  /// In en, this message translates to:
  /// **'Account deletion requests'**
  String get tmWait_deletions;

  /// No description provided for @tmWait_deleted_apps.
  ///
  /// In en, this message translates to:
  /// **'Deleted apps'**
  String get tmWait_deleted_apps;

  /// No description provided for @tmLatest.
  ///
  /// In en, this message translates to:
  /// **'Latest'**
  String get tmLatest;

  /// No description provided for @tmNews_client.
  ///
  /// In en, this message translates to:
  /// **'New client'**
  String get tmNews_client;

  /// No description provided for @tmNews_payment.
  ///
  /// In en, this message translates to:
  /// **'Payment'**
  String get tmNews_payment;

  /// No description provided for @tmNews_build_ready.
  ///
  /// In en, this message translates to:
  /// **'Build ready'**
  String get tmNews_build_ready;

  /// No description provided for @tmNews_build_failed.
  ///
  /// In en, this message translates to:
  /// **'Build didn\'t finish'**
  String get tmNews_build_failed;

  /// No description provided for @tmClientSearch.
  ///
  /// In en, this message translates to:
  /// **'Name, phone, email, website or app'**
  String get tmClientSearch;

  /// No description provided for @tmAll.
  ///
  /// In en, this message translates to:
  /// **'All'**
  String get tmAll;

  /// No description provided for @tmGroup_waiting.
  ///
  /// In en, this message translates to:
  /// **'To activate'**
  String get tmGroup_waiting;

  /// No description provided for @tmGroup_renew.
  ///
  /// In en, this message translates to:
  /// **'Renew soon'**
  String get tmGroup_renew;

  /// No description provided for @tmGroup_expired.
  ///
  /// In en, this message translates to:
  /// **'Ended'**
  String get tmGroup_expired;

  /// No description provided for @tmGroup_suspended.
  ///
  /// In en, this message translates to:
  /// **'Suspended'**
  String get tmGroup_suspended;

  /// No description provided for @tmGroup_live.
  ///
  /// In en, this message translates to:
  /// **'Live'**
  String get tmGroup_live;

  /// No description provided for @tmNoClients.
  ///
  /// In en, this message translates to:
  /// **'No clients here'**
  String get tmNoClients;

  /// No description provided for @tmClientSince.
  ///
  /// In en, this message translates to:
  /// **'Since {date}'**
  String tmClientSince(String date);

  /// No description provided for @tmLifetime.
  ///
  /// In en, this message translates to:
  /// **'For life'**
  String get tmLifetime;

  /// No description provided for @tmEndedOn.
  ///
  /// In en, this message translates to:
  /// **'Ended {date}'**
  String tmEndedOn(String date);

  /// No description provided for @tmEndsOn.
  ///
  /// In en, this message translates to:
  /// **'Until {date}'**
  String tmEndsOn(String date);

  /// No description provided for @tmNoPlan.
  ///
  /// In en, this message translates to:
  /// **'No plan yet'**
  String get tmNoPlan;

  /// No description provided for @tmSeen.
  ///
  /// In en, this message translates to:
  /// **'Last seen {when}'**
  String tmSeen(String when);

  /// No description provided for @tmNeverSeen.
  ///
  /// In en, this message translates to:
  /// **'Hasn\'t signed in yet'**
  String get tmNeverSeen;

  /// No description provided for @tmClientApps.
  ///
  /// In en, this message translates to:
  /// **'Apps'**
  String get tmClientApps;

  /// No description provided for @tmClientNoApps.
  ///
  /// In en, this message translates to:
  /// **'No apps yet.'**
  String get tmClientNoApps;

  /// No description provided for @tmPayments.
  ///
  /// In en, this message translates to:
  /// **'Payments'**
  String get tmPayments;

  /// No description provided for @tmNoPayments.
  ///
  /// In en, this message translates to:
  /// **'No payments'**
  String get tmNoPayments;

  /// No description provided for @tmHappened.
  ///
  /// In en, this message translates to:
  /// **'What happened'**
  String get tmHappened;

  /// No description provided for @tmTeamNote.
  ///
  /// In en, this message translates to:
  /// **'The team\'s note'**
  String get tmTeamNote;

  /// No description provided for @tmOpenSite.
  ///
  /// In en, this message translates to:
  /// **'Website'**
  String get tmOpenSite;

  /// No description provided for @tmPay_paid.
  ///
  /// In en, this message translates to:
  /// **'Paid'**
  String get tmPay_paid;

  /// No description provided for @tmPay_pending.
  ///
  /// In en, this message translates to:
  /// **'Not finished'**
  String get tmPay_pending;

  /// No description provided for @tmPay_failed.
  ///
  /// In en, this message translates to:
  /// **'Failed'**
  String get tmPay_failed;

  /// No description provided for @tmRenewal.
  ///
  /// In en, this message translates to:
  /// **'Renewal'**
  String get tmRenewal;

  /// No description provided for @tmBankTransfer.
  ///
  /// In en, this message translates to:
  /// **'Bank transfer'**
  String get tmBankTransfer;

  /// No description provided for @tmBuilds.
  ///
  /// In en, this message translates to:
  /// **'Builds'**
  String get tmBuilds;

  /// No description provided for @tmBuild_queued.
  ///
  /// In en, this message translates to:
  /// **'Waiting'**
  String get tmBuild_queued;

  /// No description provided for @tmBuild_building.
  ///
  /// In en, this message translates to:
  /// **'Building'**
  String get tmBuild_building;

  /// No description provided for @tmBuild_ready.
  ///
  /// In en, this message translates to:
  /// **'Ready'**
  String get tmBuild_ready;

  /// No description provided for @tmBuild_failed.
  ///
  /// In en, this message translates to:
  /// **'Didn\'t finish'**
  String get tmBuild_failed;

  /// No description provided for @tmNoBuilds.
  ///
  /// In en, this message translates to:
  /// **'No builds here'**
  String get tmNoBuilds;

  /// No description provided for @tmBuildStopped.
  ///
  /// In en, this message translates to:
  /// **'It stopped: nothing for hours.'**
  String get tmBuildStopped;

  /// No description provided for @tmBuildClose.
  ///
  /// In en, this message translates to:
  /// **'Mark as not finished'**
  String get tmBuildClose;

  /// No description provided for @tmBuildCloseText.
  ///
  /// In en, this message translates to:
  /// **'The client gets an email and can start it again.'**
  String get tmBuildCloseText;

  /// No description provided for @tmPublishing.
  ///
  /// In en, this message translates to:
  /// **'Publishing'**
  String get tmPublishing;

  /// No description provided for @tmInProgress.
  ///
  /// In en, this message translates to:
  /// **'In progress'**
  String get tmInProgress;

  /// No description provided for @tmLiveEverywhere.
  ///
  /// In en, this message translates to:
  /// **'Live'**
  String get tmLiveEverywhere;

  /// No description provided for @tmNoPublishing.
  ///
  /// In en, this message translates to:
  /// **'No apps here'**
  String get tmNoPublishing;

  /// No description provided for @tmPub_waiting_client.
  ///
  /// In en, this message translates to:
  /// **'Waiting for the client'**
  String get tmPub_waiting_client;

  /// No description provided for @tmPub_accounts_ready.
  ///
  /// In en, this message translates to:
  /// **'Ready to send'**
  String get tmPub_accounts_ready;

  /// No description provided for @tmPub_submitted.
  ///
  /// In en, this message translates to:
  /// **'Sent'**
  String get tmPub_submitted;

  /// No description provided for @tmPub_in_review.
  ///
  /// In en, this message translates to:
  /// **'In review'**
  String get tmPub_in_review;

  /// No description provided for @tmPub_live.
  ///
  /// In en, this message translates to:
  /// **'Live'**
  String get tmPub_live;

  /// No description provided for @tmPub_rejected.
  ///
  /// In en, this message translates to:
  /// **'Rejected'**
  String get tmPub_rejected;

  /// No description provided for @tmTeamNotes.
  ///
  /// In en, this message translates to:
  /// **'The team\'s notes'**
  String get tmTeamNotes;

  /// No description provided for @tmTeamNotesHelp.
  ///
  /// In en, this message translates to:
  /// **'The client never sees them.'**
  String get tmTeamNotesHelp;

  /// No description provided for @tmHistory.
  ///
  /// In en, this message translates to:
  /// **'History'**
  String get tmHistory;

  /// No description provided for @tmPubChangeOnWebsite.
  ///
  /// In en, this message translates to:
  /// **'Statuses are changed in the admin on the website: each change emails the client.'**
  String get tmPubChangeOnWebsite;

  /// No description provided for @tmAlerts.
  ///
  /// In en, this message translates to:
  /// **'Alerts'**
  String get tmAlerts;

  /// No description provided for @tmNoAlerts.
  ///
  /// In en, this message translates to:
  /// **'Nothing to look at'**
  String get tmNoAlerts;

  /// No description provided for @tmAlertDone.
  ///
  /// In en, this message translates to:
  /// **'Done'**
  String get tmAlertDone;

  /// No description provided for @tmAlertClosed.
  ///
  /// In en, this message translates to:
  /// **'Closed lately'**
  String get tmAlertClosed;

  /// No description provided for @tmCalls.
  ///
  /// In en, this message translates to:
  /// **'Calls'**
  String get tmCalls;

  /// No description provided for @tmNoCalls.
  ///
  /// In en, this message translates to:
  /// **'No calls asked for'**
  String get tmNoCalls;

  /// No description provided for @tmCall_requested.
  ///
  /// In en, this message translates to:
  /// **'To confirm'**
  String get tmCall_requested;

  /// No description provided for @tmCall_confirmed.
  ///
  /// In en, this message translates to:
  /// **'Confirmed'**
  String get tmCall_confirmed;

  /// No description provided for @tmCall_moved.
  ///
  /// In en, this message translates to:
  /// **'Moved'**
  String get tmCall_moved;

  /// No description provided for @tmCallWith.
  ///
  /// In en, this message translates to:
  /// **'With {name}'**
  String tmCallWith(String name);

  /// No description provided for @tmCallConfirm.
  ///
  /// In en, this message translates to:
  /// **'Confirm'**
  String get tmCallConfirm;

  /// No description provided for @tmCallMove.
  ///
  /// In en, this message translates to:
  /// **'Another time'**
  String get tmCallMove;

  /// No description provided for @tmCallCancel.
  ///
  /// In en, this message translates to:
  /// **'Cancel the call'**
  String get tmCallCancel;

  /// No description provided for @tmReviews.
  ///
  /// In en, this message translates to:
  /// **'Reviews'**
  String get tmReviews;

  /// No description provided for @tmReviewsHelp.
  ///
  /// In en, this message translates to:
  /// **'Customers\' reviews on the website\'s home page.'**
  String get tmReviewsHelp;

  /// No description provided for @tmNoReviews.
  ///
  /// In en, this message translates to:
  /// **'No reviews yet'**
  String get tmNoReviews;

  /// No description provided for @tmShown.
  ///
  /// In en, this message translates to:
  /// **'On the home page'**
  String get tmShown;

  /// No description provided for @tmInbox.
  ///
  /// In en, this message translates to:
  /// **'Inbox'**
  String get tmInbox;

  /// No description provided for @tmFolder_archive.
  ///
  /// In en, this message translates to:
  /// **'Archive'**
  String get tmFolder_archive;

  /// No description provided for @tmFolder_sent.
  ///
  /// In en, this message translates to:
  /// **'Sent'**
  String get tmFolder_sent;

  /// No description provided for @tmFolder_trash.
  ///
  /// In en, this message translates to:
  /// **'Deleted'**
  String get tmFolder_trash;

  /// No description provided for @tmDrafts.
  ///
  /// In en, this message translates to:
  /// **'Drafts'**
  String get tmDrafts;

  /// No description provided for @tmAllMailboxes.
  ///
  /// In en, this message translates to:
  /// **'All mailboxes'**
  String get tmAllMailboxes;

  /// No description provided for @tmUnreadOnly.
  ///
  /// In en, this message translates to:
  /// **'Unread'**
  String get tmUnreadOnly;

  /// No description provided for @tmMineOnly.
  ///
  /// In en, this message translates to:
  /// **'Mine'**
  String get tmMineOnly;

  /// No description provided for @tmMailSearch.
  ///
  /// In en, this message translates to:
  /// **'Search the last {days} days'**
  String tmMailSearch(String days);

  /// No description provided for @tmNoMail.
  ///
  /// In en, this message translates to:
  /// **'No email here'**
  String get tmNoMail;

  /// No description provided for @tmNoMailText.
  ///
  /// In en, this message translates to:
  /// **'New email shows here a minute or two after it arrives.'**
  String get tmNoMailText;

  /// No description provided for @tmNoMailboxes.
  ///
  /// In en, this message translates to:
  /// **'No mailbox yet'**
  String get tmNoMailboxes;

  /// No description provided for @tmNoMailboxesText.
  ///
  /// In en, this message translates to:
  /// **'Connect a mailbox of your own, or ask an owner of the team to give you one of the team\'s.'**
  String get tmNoMailboxesText;

  /// No description provided for @tmConnectMailbox.
  ///
  /// In en, this message translates to:
  /// **'Connect a mailbox'**
  String get tmConnectMailbox;

  /// No description provided for @tmMailboxNeedsPassword.
  ///
  /// In en, this message translates to:
  /// **'{name} needs its password'**
  String tmMailboxNeedsPassword(String name);

  /// No description provided for @tmMailboxTrying.
  ///
  /// In en, this message translates to:
  /// **'{name} can\'t be reached. It\'s tried again by itself.'**
  String tmMailboxTrying(String name);

  /// No description provided for @tmFix.
  ///
  /// In en, this message translates to:
  /// **'Fix'**
  String get tmFix;

  /// No description provided for @tmNewEmail.
  ///
  /// In en, this message translates to:
  /// **'New email'**
  String get tmNewEmail;

  /// No description provided for @tmNoSubject.
  ///
  /// In en, this message translates to:
  /// **'(no subject)'**
  String get tmNoSubject;

  /// No description provided for @tmArchived.
  ///
  /// In en, this message translates to:
  /// **'Archived'**
  String get tmArchived;

  /// No description provided for @tmTrashed.
  ///
  /// In en, this message translates to:
  /// **'Deleted'**
  String get tmTrashed;

  /// No description provided for @tmMovedBack.
  ///
  /// In en, this message translates to:
  /// **'Back in the inbox'**
  String get tmMovedBack;

  /// No description provided for @tmUndo.
  ///
  /// In en, this message translates to:
  /// **'Undo'**
  String get tmUndo;

  /// No description provided for @tmAssignedTo.
  ///
  /// In en, this message translates to:
  /// **'For {name}'**
  String tmAssignedTo(String name);

  /// No description provided for @tmAnsweredBy.
  ///
  /// In en, this message translates to:
  /// **'Answered by {name}'**
  String tmAnsweredBy(String name);

  /// No description provided for @tmMarkUnread.
  ///
  /// In en, this message translates to:
  /// **'Mark as unread'**
  String get tmMarkUnread;

  /// No description provided for @tmToInbox.
  ///
  /// In en, this message translates to:
  /// **'Move to the inbox'**
  String get tmToInbox;

  /// No description provided for @tmAssign.
  ///
  /// In en, this message translates to:
  /// **'Who takes it'**
  String get tmAssign;

  /// No description provided for @tmAssignNobody.
  ///
  /// In en, this message translates to:
  /// **'Nobody'**
  String get tmAssignNobody;

  /// No description provided for @tmReply.
  ///
  /// In en, this message translates to:
  /// **'Reply'**
  String get tmReply;

  /// No description provided for @tmReplyAll.
  ///
  /// In en, this message translates to:
  /// **'Reply all'**
  String get tmReplyAll;

  /// No description provided for @tmForward.
  ///
  /// In en, this message translates to:
  /// **'Forward'**
  String get tmForward;

  /// No description provided for @tmContinueDraft.
  ///
  /// In en, this message translates to:
  /// **'Continue your answer'**
  String get tmContinueDraft;

  /// No description provided for @tmWriting.
  ///
  /// In en, this message translates to:
  /// **'{name} is writing an answer'**
  String tmWriting(String name);

  /// No description provided for @tmTo.
  ///
  /// In en, this message translates to:
  /// **'To: {names}'**
  String tmTo(String names);

  /// No description provided for @tmCopy.
  ///
  /// In en, this message translates to:
  /// **'Copy: {names}'**
  String tmCopy(String names);

  /// No description provided for @tmSentFrom.
  ///
  /// In en, this message translates to:
  /// **'{person} from {mailbox}'**
  String tmSentFrom(String person, String mailbox);

  /// No description provided for @tmSending.
  ///
  /// In en, this message translates to:
  /// **'Sending'**
  String get tmSending;

  /// No description provided for @tmNotSent.
  ///
  /// In en, this message translates to:
  /// **'Not sent'**
  String get tmNotSent;

  /// No description provided for @tmAsDesigned.
  ///
  /// In en, this message translates to:
  /// **'See as designed'**
  String get tmAsDesigned;

  /// No description provided for @tmLongCut.
  ///
  /// In en, this message translates to:
  /// **'It\'s longer than what we keep. The rest is in your webmail.'**
  String get tmLongCut;

  /// No description provided for @tmPicturesBlocked.
  ///
  /// In en, this message translates to:
  /// **'Pictures are hidden: loading them tells the sender you opened it.'**
  String get tmPicturesBlocked;

  /// No description provided for @tmShowPictures.
  ///
  /// In en, this message translates to:
  /// **'Show pictures'**
  String get tmShowPictures;

  /// No description provided for @tmAttachmentGone.
  ///
  /// In en, this message translates to:
  /// **'It\'s in your mailbox\'s Sent folder.'**
  String get tmAttachmentGone;

  /// No description provided for @tmFrom.
  ///
  /// In en, this message translates to:
  /// **'From'**
  String get tmFrom;

  /// No description provided for @tmToField.
  ///
  /// In en, this message translates to:
  /// **'To'**
  String get tmToField;

  /// No description provided for @tmCc.
  ///
  /// In en, this message translates to:
  /// **'Copy'**
  String get tmCc;

  /// No description provided for @tmHiddenCopy.
  ///
  /// In en, this message translates to:
  /// **'Hidden copy: {names}'**
  String tmHiddenCopy(String names);

  /// No description provided for @tmBcc.
  ///
  /// In en, this message translates to:
  /// **'Hidden copy'**
  String get tmBcc;

  /// No description provided for @tmAddCopy.
  ///
  /// In en, this message translates to:
  /// **'Add Cc'**
  String get tmAddCopy;

  /// No description provided for @tmAddressesHint.
  ///
  /// In en, this message translates to:
  /// **'Several: put a comma between them'**
  String get tmAddressesHint;

  /// No description provided for @tmSubject.
  ///
  /// In en, this message translates to:
  /// **'Subject'**
  String get tmSubject;

  /// No description provided for @tmBody.
  ///
  /// In en, this message translates to:
  /// **'Write your email'**
  String get tmBody;

  /// No description provided for @tmSignature.
  ///
  /// In en, this message translates to:
  /// **'Signature'**
  String get tmSignature;

  /// No description provided for @tmReadyAnswers.
  ///
  /// In en, this message translates to:
  /// **'Ready answers'**
  String get tmReadyAnswers;

  /// No description provided for @tmAttachPhoto.
  ///
  /// In en, this message translates to:
  /// **'Attach a photo'**
  String get tmAttachPhoto;

  /// No description provided for @tmAttachLimit.
  ///
  /// In en, this message translates to:
  /// **'The attachments are too large: 4 MB together at most.'**
  String get tmAttachLimit;

  /// No description provided for @tmForwardFiles.
  ///
  /// In en, this message translates to:
  /// **'With its attachments'**
  String get tmForwardFiles;

  /// No description provided for @tmDraftSaved.
  ///
  /// In en, this message translates to:
  /// **'Draft saved'**
  String get tmDraftSaved;

  /// No description provided for @tmSent.
  ///
  /// In en, this message translates to:
  /// **'Sent'**
  String get tmSent;

  /// No description provided for @tmAddressWrong.
  ///
  /// In en, this message translates to:
  /// **'Check this address: {address}'**
  String tmAddressWrong(String address);

  /// No description provided for @tmAddressMissing.
  ///
  /// In en, this message translates to:
  /// **'Enter who it goes to.'**
  String get tmAddressMissing;

  /// No description provided for @tmBodyMissing.
  ///
  /// In en, this message translates to:
  /// **'Write the email first.'**
  String get tmBodyMissing;

  /// No description provided for @tmAnsweredMeanwhile.
  ///
  /// In en, this message translates to:
  /// **'Someone answered already'**
  String get tmAnsweredMeanwhile;

  /// No description provided for @tmAnsweredMeanwhileText.
  ///
  /// In en, this message translates to:
  /// **'Someone on the team answered this conversation while you were writing. Read it first, or send yours too.'**
  String get tmAnsweredMeanwhileText;

  /// No description provided for @tmReadFirst.
  ///
  /// In en, this message translates to:
  /// **'Read it'**
  String get tmReadFirst;

  /// No description provided for @tmSendAnyway.
  ///
  /// In en, this message translates to:
  /// **'Send mine too'**
  String get tmSendAnyway;

  /// No description provided for @tmNoDrafts.
  ///
  /// In en, this message translates to:
  /// **'No drafts'**
  String get tmNoDrafts;

  /// No description provided for @tmDeleteDraft.
  ///
  /// In en, this message translates to:
  /// **'Delete this draft?'**
  String get tmDeleteDraft;

  /// No description provided for @tmNoTemplates.
  ///
  /// In en, this message translates to:
  /// **'No ready answers yet'**
  String get tmNoTemplates;

  /// No description provided for @tmNoTemplatesText.
  ///
  /// In en, this message translates to:
  /// **'Texts the team sends often, one tap away while writing.'**
  String get tmNoTemplatesText;

  /// No description provided for @tmTemplateNew.
  ///
  /// In en, this message translates to:
  /// **'New ready answer'**
  String get tmTemplateNew;

  /// No description provided for @tmTemplateName.
  ///
  /// In en, this message translates to:
  /// **'Name'**
  String get tmTemplateName;

  /// No description provided for @tmTemplateText.
  ///
  /// In en, this message translates to:
  /// **'Text'**
  String get tmTemplateText;

  /// No description provided for @tmTemplateDelete.
  ///
  /// In en, this message translates to:
  /// **'Delete this ready answer?'**
  String get tmTemplateDelete;

  /// No description provided for @tmMailboxes.
  ///
  /// In en, this message translates to:
  /// **'Mailboxes'**
  String get tmMailboxes;

  /// No description provided for @tmMailboxesHelp.
  ///
  /// In en, this message translates to:
  /// **'We keep the text of the last {days} days; everything stays on the mail server.'**
  String tmMailboxesHelp(String days);

  /// No description provided for @tmTeamBoxes.
  ///
  /// In en, this message translates to:
  /// **'The team\'s'**
  String get tmTeamBoxes;

  /// No description provided for @tmOwnBoxes.
  ///
  /// In en, this message translates to:
  /// **'Your own'**
  String get tmOwnBoxes;

  /// No description provided for @tmOwnBoxesHelp.
  ///
  /// In en, this message translates to:
  /// **'Only you read them. The team\'s owners see that they\'re connected.'**
  String get tmOwnBoxesHelp;

  /// No description provided for @tmOtherBoxes.
  ///
  /// In en, this message translates to:
  /// **'Other people\'s own'**
  String get tmOtherBoxes;

  /// No description provided for @tmOtherBoxesHelp.
  ///
  /// In en, this message translates to:
  /// **'Read only by them. You can remove one.'**
  String get tmOtherBoxesHelp;

  /// No description provided for @tmAddTeamBox.
  ///
  /// In en, this message translates to:
  /// **'Add a team mailbox'**
  String get tmAddTeamBox;

  /// No description provided for @tmAddOwnBox.
  ///
  /// In en, this message translates to:
  /// **'Sign in to a mailbox of yours'**
  String get tmAddOwnBox;

  /// No description provided for @tmBoxConnected.
  ///
  /// In en, this message translates to:
  /// **'Connected'**
  String get tmBoxConnected;

  /// No description provided for @tmBoxFirstCheck.
  ///
  /// In en, this message translates to:
  /// **'First check'**
  String get tmBoxFirstCheck;

  /// No description provided for @tmBoxOff.
  ///
  /// In en, this message translates to:
  /// **'Off'**
  String get tmBoxOff;

  /// No description provided for @tmBoxNeedsPassword.
  ///
  /// In en, this message translates to:
  /// **'Needs its password'**
  String get tmBoxNeedsPassword;

  /// No description provided for @tmBoxTrying.
  ///
  /// In en, this message translates to:
  /// **'Trying again'**
  String get tmBoxTrying;

  /// No description provided for @tmBoxUsers.
  ///
  /// In en, this message translates to:
  /// **'Who uses it'**
  String get tmBoxUsers;

  /// No description provided for @tmBoxOwnersOnly.
  ///
  /// In en, this message translates to:
  /// **'The owners only'**
  String get tmBoxOwnersOnly;

  /// No description provided for @tmBoxOwnersAlways.
  ///
  /// In en, this message translates to:
  /// **'The team\'s owners use every team mailbox.'**
  String get tmBoxOwnersAlways;

  /// No description provided for @tmBoxEdit.
  ///
  /// In en, this message translates to:
  /// **'Mailbox'**
  String get tmBoxEdit;

  /// No description provided for @tmBoxHost.
  ///
  /// In en, this message translates to:
  /// **'Where it\'s hosted'**
  String get tmBoxHost;

  /// No description provided for @tmBoxHost_cpanel.
  ///
  /// In en, this message translates to:
  /// **'cPanel host'**
  String get tmBoxHost_cpanel;

  /// No description provided for @tmBoxHost_other.
  ///
  /// In en, this message translates to:
  /// **'Other'**
  String get tmBoxHost_other;

  /// No description provided for @tmBoxHint_cpanel.
  ///
  /// In en, this message translates to:
  /// **'The server\'s name is in cPanel › Email Accounts › Connect Devices.'**
  String get tmBoxHint_cpanel;

  /// No description provided for @tmBoxHint_app.
  ///
  /// In en, this message translates to:
  /// **'It needs an app password, not your usual one.'**
  String get tmBoxHint_app;

  /// No description provided for @tmBoxHint_other.
  ///
  /// In en, this message translates to:
  /// **'Microsoft 365 and Outlook.com can\'t be connected: they don\'t take a password here any more.'**
  String get tmBoxHint_other;

  /// No description provided for @tmBoxAddress.
  ///
  /// In en, this message translates to:
  /// **'Email address'**
  String get tmBoxAddress;

  /// No description provided for @tmBoxName.
  ///
  /// In en, this message translates to:
  /// **'Name people see'**
  String get tmBoxName;

  /// No description provided for @tmBoxPasswordKeep.
  ///
  /// In en, this message translates to:
  /// **'Leave it empty to keep the saved one.'**
  String get tmBoxPasswordKeep;

  /// No description provided for @tmBoxPasswordSafe.
  ///
  /// In en, this message translates to:
  /// **'Kept encrypted. Nobody can read it back.'**
  String get tmBoxPasswordSafe;

  /// No description provided for @tmBoxServers.
  ///
  /// In en, this message translates to:
  /// **'Servers'**
  String get tmBoxServers;

  /// No description provided for @tmBoxIncoming.
  ///
  /// In en, this message translates to:
  /// **'Incoming server (IMAP)'**
  String get tmBoxIncoming;

  /// No description provided for @tmBoxOutgoing.
  ///
  /// In en, this message translates to:
  /// **'Outgoing server (SMTP)'**
  String get tmBoxOutgoing;

  /// No description provided for @tmBoxOutgoingHint.
  ///
  /// In en, this message translates to:
  /// **'Empty: the same as incoming.'**
  String get tmBoxOutgoingHint;

  /// No description provided for @tmBoxPort.
  ///
  /// In en, this message translates to:
  /// **'Port'**
  String get tmBoxPort;

  /// No description provided for @tmBoxUsername.
  ///
  /// In en, this message translates to:
  /// **'Username'**
  String get tmBoxUsername;

  /// No description provided for @tmBoxUsernameHint.
  ///
  /// In en, this message translates to:
  /// **'Empty: the whole address.'**
  String get tmBoxUsernameHint;

  /// No description provided for @tmBoxColour.
  ///
  /// In en, this message translates to:
  /// **'Colour'**
  String get tmBoxColour;

  /// No description provided for @tmBoxColourNumber.
  ///
  /// In en, this message translates to:
  /// **'Colour {number}'**
  String tmBoxColourNumber(String number);

  /// No description provided for @tmBoxTest.
  ///
  /// In en, this message translates to:
  /// **'Test connection'**
  String get tmBoxTest;

  /// No description provided for @tmBoxTestOk.
  ///
  /// In en, this message translates to:
  /// **'Both servers let it in.'**
  String get tmBoxTestOk;

  /// No description provided for @tmBoxReading.
  ///
  /// In en, this message translates to:
  /// **'Reading: {result}'**
  String tmBoxReading(String result);

  /// No description provided for @tmBoxSendingResult.
  ///
  /// In en, this message translates to:
  /// **'Sending: {result}'**
  String tmBoxSendingResult(String result);

  /// No description provided for @tmBoxConnect.
  ///
  /// In en, this message translates to:
  /// **'Connect'**
  String get tmBoxConnect;

  /// No description provided for @tmBoxMade.
  ///
  /// In en, this message translates to:
  /// **'Connected. Its email is on its way.'**
  String get tmBoxMade;

  /// No description provided for @tmBoxTryAgain.
  ///
  /// In en, this message translates to:
  /// **'Try again now'**
  String get tmBoxTryAgain;

  /// No description provided for @tmBoxTurnOff.
  ///
  /// In en, this message translates to:
  /// **'Turn off'**
  String get tmBoxTurnOff;

  /// No description provided for @tmBoxTurnOn.
  ///
  /// In en, this message translates to:
  /// **'Turn on'**
  String get tmBoxTurnOn;

  /// No description provided for @tmBoxRemove.
  ///
  /// In en, this message translates to:
  /// **'Remove from Yallapp'**
  String get tmBoxRemove;

  /// No description provided for @tmBoxRemoveTitle.
  ///
  /// In en, this message translates to:
  /// **'Remove {address}?'**
  String tmBoxRemoveTitle(String address);

  /// No description provided for @tmBoxRemoveText.
  ///
  /// In en, this message translates to:
  /// **'Its email stays on its own server. The drafts and who answered what are deleted here.'**
  String get tmBoxRemoveText;

  /// No description provided for @tmFilter.
  ///
  /// In en, this message translates to:
  /// **'Filter'**
  String get tmFilter;

  /// No description provided for @tmNext.
  ///
  /// In en, this message translates to:
  /// **'Next'**
  String get tmNext;

  /// No description provided for @tmNotifications.
  ///
  /// In en, this message translates to:
  /// **'Notifications'**
  String get tmNotifications;

  /// No description provided for @tmNotifyKinds.
  ///
  /// In en, this message translates to:
  /// **'Tell me about'**
  String get tmNotifyKinds;

  /// No description provided for @tmKind_mail.
  ///
  /// In en, this message translates to:
  /// **'New email'**
  String get tmKind_mail;

  /// No description provided for @tmKind_new_client.
  ///
  /// In en, this message translates to:
  /// **'New clients'**
  String get tmKind_new_client;

  /// No description provided for @tmKind_payment.
  ///
  /// In en, this message translates to:
  /// **'Payments'**
  String get tmKind_payment;

  /// No description provided for @tmKind_build_failed.
  ///
  /// In en, this message translates to:
  /// **'Builds that didn\'t finish'**
  String get tmKind_build_failed;

  /// No description provided for @tmKind_publishing.
  ///
  /// In en, this message translates to:
  /// **'Apps to publish'**
  String get tmKind_publishing;

  /// No description provided for @tmKind_alert.
  ///
  /// In en, this message translates to:
  /// **'Alerts'**
  String get tmKind_alert;

  /// No description provided for @tmKind_call.
  ///
  /// In en, this message translates to:
  /// **'Calls clients ask for'**
  String get tmKind_call;

  /// No description provided for @tmNotifyBoxes.
  ///
  /// In en, this message translates to:
  /// **'Email from'**
  String get tmNotifyBoxes;

  /// No description provided for @tmQuiet.
  ///
  /// In en, this message translates to:
  /// **'Quiet hours'**
  String get tmQuiet;

  /// No description provided for @tmQuietText.
  ///
  /// In en, this message translates to:
  /// **'No notifications from {from} to {to}.'**
  String tmQuietText(String from, String to);

  /// No description provided for @tmQuietOff.
  ///
  /// In en, this message translates to:
  /// **'Notifications at any hour.'**
  String get tmQuietOff;

  /// No description provided for @tmQuietFrom.
  ///
  /// In en, this message translates to:
  /// **'From'**
  String get tmQuietFrom;

  /// No description provided for @tmQuietTo.
  ///
  /// In en, this message translates to:
  /// **'To'**
  String get tmQuietTo;

  /// No description provided for @copyNumber.
  ///
  /// In en, this message translates to:
  /// **'Copy number'**
  String get copyNumber;

  /// No description provided for @numberCopied.
  ///
  /// In en, this message translates to:
  /// **'Number copied'**
  String get numberCopied;

  /// No description provided for @copyAll.
  ///
  /// In en, this message translates to:
  /// **'Copy all'**
  String get copyAll;

  /// No description provided for @allCopied.
  ///
  /// In en, this message translates to:
  /// **'Name, number and address copied'**
  String get allCopied;

  /// No description provided for @printOrder.
  ///
  /// In en, this message translates to:
  /// **'Print the order'**
  String get printOrder;

  /// No description provided for @printCard.
  ///
  /// In en, this message translates to:
  /// **'Print the gift card'**
  String get printCard;

  /// No description provided for @chooseCard.
  ///
  /// In en, this message translates to:
  /// **'Choose the card'**
  String get chooseCard;

  /// No description provided for @cardOccasions.
  ///
  /// In en, this message translates to:
  /// **'The occasion'**
  String get cardOccasions;

  /// No description provided for @printThisCard.
  ///
  /// In en, this message translates to:
  /// **'Print this card'**
  String get printThisCard;

  /// No description provided for @printUnavailable.
  ///
  /// In en, this message translates to:
  /// **'This phone can\'t print right now.'**
  String get printUnavailable;

  /// No description provided for @openProduct.
  ///
  /// In en, this message translates to:
  /// **'Open the product'**
  String get openProduct;

  /// No description provided for @showEverything.
  ///
  /// In en, this message translates to:
  /// **'Show everything'**
  String get showEverything;

  /// No description provided for @showLess.
  ///
  /// In en, this message translates to:
  /// **'Show less'**
  String get showLess;

  /// No description provided for @copyCard.
  ///
  /// In en, this message translates to:
  /// **'Copy the message'**
  String get copyCard;

  /// No description provided for @cardCopied.
  ///
  /// In en, this message translates to:
  /// **'The message was copied'**
  String get cardCopied;

  /// No description provided for @orderTextCard.
  ///
  /// In en, this message translates to:
  /// **'Gift card message: {message}'**
  String orderTextCard(String message);

  /// No description provided for @realtyClients.
  ///
  /// In en, this message translates to:
  /// **'Clients'**
  String get realtyClients;

  /// No description provided for @realtyNewToday.
  ///
  /// In en, this message translates to:
  /// **'New clients today'**
  String get realtyNewToday;

  /// No description provided for @realtyDay.
  ///
  /// In en, this message translates to:
  /// **'The day'**
  String get realtyDay;

  /// No description provided for @realtyAll.
  ///
  /// In en, this message translates to:
  /// **'All clients'**
  String get realtyAll;

  /// No description provided for @realtyLate.
  ///
  /// In en, this message translates to:
  /// **'Nobody has called'**
  String get realtyLate;

  /// No description provided for @realtyVisits.
  ///
  /// In en, this message translates to:
  /// **'Visits'**
  String get realtyVisits;

  /// No description provided for @realtyDue.
  ///
  /// In en, this message translates to:
  /// **'To contact today'**
  String get realtyDue;

  /// No description provided for @realtyNothing.
  ///
  /// In en, this message translates to:
  /// **'Nothing is waiting for you'**
  String get realtyNothing;

  /// No description provided for @realtyNothingText.
  ///
  /// In en, this message translates to:
  /// **'New clients, visits and whoever is due a call today appear here.'**
  String get realtyNothingText;

  /// No description provided for @realtyNoClients.
  ///
  /// In en, this message translates to:
  /// **'No clients here'**
  String get realtyNoClients;

  /// No description provided for @realtyOpen.
  ///
  /// In en, this message translates to:
  /// **'Open'**
  String get realtyOpen;

  /// No description provided for @realtyStageNew.
  ///
  /// In en, this message translates to:
  /// **'New'**
  String get realtyStageNew;

  /// No description provided for @realtyStageContacted.
  ///
  /// In en, this message translates to:
  /// **'Contacted'**
  String get realtyStageContacted;

  /// No description provided for @realtyStageViewing.
  ///
  /// In en, this message translates to:
  /// **'Viewing'**
  String get realtyStageViewing;

  /// No description provided for @realtyStageNegotiation.
  ///
  /// In en, this message translates to:
  /// **'Negotiation'**
  String get realtyStageNegotiation;

  /// No description provided for @realtyStageWon.
  ///
  /// In en, this message translates to:
  /// **'Sold'**
  String get realtyStageWon;

  /// No description provided for @realtyStageLost.
  ///
  /// In en, this message translates to:
  /// **'Lost'**
  String get realtyStageLost;

  /// No description provided for @realtyAdd.
  ///
  /// In en, this message translates to:
  /// **'Add a client'**
  String get realtyAdd;

  /// No description provided for @realtyName.
  ///
  /// In en, this message translates to:
  /// **'Name'**
  String get realtyName;

  /// No description provided for @realtyPhone.
  ///
  /// In en, this message translates to:
  /// **'Phone'**
  String get realtyPhone;

  /// No description provided for @realtyFrom.
  ///
  /// In en, this message translates to:
  /// **'How they came'**
  String get realtyFrom;

  /// No description provided for @realtyFromPhone.
  ///
  /// In en, this message translates to:
  /// **'A call'**
  String get realtyFromPhone;

  /// No description provided for @realtyFromWalkIn.
  ///
  /// In en, this message translates to:
  /// **'Came to the office'**
  String get realtyFromWalkIn;

  /// No description provided for @realtyFromReferral.
  ///
  /// In en, this message translates to:
  /// **'Recommended'**
  String get realtyFromReferral;

  /// No description provided for @realtyFromAd.
  ///
  /// In en, this message translates to:
  /// **'An ad'**
  String get realtyFromAd;

  /// No description provided for @realtyFromOther.
  ///
  /// In en, this message translates to:
  /// **'Other'**
  String get realtyFromOther;

  /// No description provided for @realtyAsks.
  ///
  /// In en, this message translates to:
  /// **'What they ask for'**
  String get realtyAsks;

  /// No description provided for @realtyAdded.
  ///
  /// In en, this message translates to:
  /// **'{name} was added'**
  String realtyAdded(String name);

  /// No description provided for @realtySaid.
  ///
  /// In en, this message translates to:
  /// **'What happened'**
  String get realtySaid;

  /// No description provided for @realtyHow.
  ///
  /// In en, this message translates to:
  /// **'How did it go?'**
  String get realtyHow;

  /// No description provided for @realtyInterested.
  ///
  /// In en, this message translates to:
  /// **'Interested'**
  String get realtyInterested;

  /// No description provided for @realtyThinking.
  ///
  /// In en, this message translates to:
  /// **'Thinking'**
  String get realtyThinking;

  /// No description provided for @realtyNoAnswer.
  ///
  /// In en, this message translates to:
  /// **'No answer'**
  String get realtyNoAnswer;

  /// No description provided for @realtyNotInterested.
  ///
  /// In en, this message translates to:
  /// **'Not interested'**
  String get realtyNotInterested;

  /// No description provided for @realtyWhatSaid.
  ///
  /// In en, this message translates to:
  /// **'What was said'**
  String get realtyWhatSaid;

  /// No description provided for @realtyNext.
  ///
  /// In en, this message translates to:
  /// **'Contact them next'**
  String get realtyNext;

  /// No description provided for @realtyInHour.
  ///
  /// In en, this message translates to:
  /// **'In an hour'**
  String get realtyInHour;

  /// No description provided for @realtyTomorrow.
  ///
  /// In en, this message translates to:
  /// **'Tomorrow'**
  String get realtyTomorrow;

  /// No description provided for @realtyIn3Days.
  ///
  /// In en, this message translates to:
  /// **'In 3 days'**
  String get realtyIn3Days;

  /// No description provided for @realtyInWeek.
  ///
  /// In en, this message translates to:
  /// **'In a week'**
  String get realtyInWeek;

  /// No description provided for @realtyPickTime.
  ///
  /// In en, this message translates to:
  /// **'Another time'**
  String get realtyPickTime;

  /// No description provided for @realtyKept.
  ///
  /// In en, this message translates to:
  /// **'Saved to their history'**
  String get realtyKept;

  /// No description provided for @realtyMoved.
  ///
  /// In en, this message translates to:
  /// **'{name}: {stage}'**
  String realtyMoved(String name, String stage);

  /// No description provided for @realtyWonTitle.
  ///
  /// In en, this message translates to:
  /// **'Did {name} buy?'**
  String realtyWonTitle(String name);

  /// No description provided for @realtyWonText.
  ///
  /// In en, this message translates to:
  /// **'Their unit is marked as sold.'**
  String get realtyWonText;

  /// No description provided for @realtyLostTitle.
  ///
  /// In en, this message translates to:
  /// **'{name} won\'t go on?'**
  String realtyLostTitle(String name);

  /// No description provided for @realtyLostWhy.
  ///
  /// In en, this message translates to:
  /// **'Why? (optional)'**
  String get realtyLostWhy;

  /// No description provided for @realtyTheirUnit.
  ///
  /// In en, this message translates to:
  /// **'Their unit'**
  String get realtyTheirUnit;

  /// No description provided for @realtyDropUnit.
  ///
  /// In en, this message translates to:
  /// **'Choose another'**
  String get realtyDropUnit;

  /// No description provided for @realtySuits.
  ///
  /// In en, this message translates to:
  /// **'Units that suit them'**
  String get realtySuits;

  /// No description provided for @realtyPick.
  ///
  /// In en, this message translates to:
  /// **'Choose'**
  String get realtyPick;

  /// No description provided for @realtyOver.
  ///
  /// In en, this message translates to:
  /// **'a little over the budget'**
  String get realtyOver;

  /// No description provided for @realtyAddVisit.
  ///
  /// In en, this message translates to:
  /// **'Add a visit'**
  String get realtyAddVisit;

  /// No description provided for @realtyVisitWhat.
  ///
  /// In en, this message translates to:
  /// **'What they will see'**
  String get realtyVisitWhat;

  /// No description provided for @realtyVisitWhen.
  ///
  /// In en, this message translates to:
  /// **'When'**
  String get realtyVisitWhen;

  /// No description provided for @realtyVisitSave.
  ///
  /// In en, this message translates to:
  /// **'Confirm the visit'**
  String get realtyVisitSave;

  /// No description provided for @realtyVisitSaved.
  ///
  /// In en, this message translates to:
  /// **'The visit is confirmed'**
  String get realtyVisitSaved;

  /// No description provided for @realtyConfirm.
  ///
  /// In en, this message translates to:
  /// **'Confirm'**
  String get realtyConfirm;

  /// No description provided for @realtyCame.
  ///
  /// In en, this message translates to:
  /// **'They came'**
  String get realtyCame;

  /// No description provided for @realtyMissed.
  ///
  /// In en, this message translates to:
  /// **'Didn\'t come'**
  String get realtyMissed;

  /// No description provided for @realtyCancelVisit.
  ///
  /// In en, this message translates to:
  /// **'Cancel the visit'**
  String get realtyCancelVisit;

  /// No description provided for @realtyCancelVisitText.
  ///
  /// In en, this message translates to:
  /// **'The client is told in the app.'**
  String get realtyCancelVisitText;

  /// No description provided for @realtyWish.
  ///
  /// In en, this message translates to:
  /// **'What they look for'**
  String get realtyWish;

  /// No description provided for @realtyContracts.
  ///
  /// In en, this message translates to:
  /// **'Contracts'**
  String get realtyContracts;

  /// No description provided for @realtyAgent.
  ///
  /// In en, this message translates to:
  /// **'Followed up by'**
  String get realtyAgent;

  /// No description provided for @realtyGive.
  ///
  /// In en, this message translates to:
  /// **'Give to someone else'**
  String get realtyGive;

  /// No description provided for @realtyNote.
  ///
  /// In en, this message translates to:
  /// **'Write a note'**
  String get realtyNote;

  /// No description provided for @realtyOffice.
  ///
  /// In en, this message translates to:
  /// **'The office'**
  String get realtyOffice;

  /// No description provided for @realtyProjects.
  ///
  /// In en, this message translates to:
  /// **'Projects'**
  String get realtyProjects;

  /// No description provided for @realtyProperties.
  ///
  /// In en, this message translates to:
  /// **'Separate properties'**
  String get realtyProperties;

  /// No description provided for @realtyEverything.
  ///
  /// In en, this message translates to:
  /// **'All'**
  String get realtyEverything;

  /// No description provided for @realtyFree.
  ///
  /// In en, this message translates to:
  /// **'Available'**
  String get realtyFree;

  /// No description provided for @realtyHeld.
  ///
  /// In en, this message translates to:
  /// **'On hold'**
  String get realtyHeld;

  /// No description provided for @realtyReserved.
  ///
  /// In en, this message translates to:
  /// **'Reserved'**
  String get realtyReserved;

  /// No description provided for @realtySoldUnits.
  ///
  /// In en, this message translates to:
  /// **'Sold'**
  String get realtySoldUnits;

  /// No description provided for @realtyNoUnits.
  ///
  /// In en, this message translates to:
  /// **'No units here'**
  String get realtyNoUnits;

  /// No description provided for @realtyFindUnit.
  ///
  /// In en, this message translates to:
  /// **'Unit number or title'**
  String get realtyFindUnit;

  /// No description provided for @realtyNoContracts.
  ///
  /// In en, this message translates to:
  /// **'No contracts here'**
  String get realtyNoContracts;

  /// No description provided for @realtyDraft.
  ///
  /// In en, this message translates to:
  /// **'Draft'**
  String get realtyDraft;

  /// No description provided for @realtySent.
  ///
  /// In en, this message translates to:
  /// **'Sent'**
  String get realtySent;

  /// No description provided for @realtySigned.
  ///
  /// In en, this message translates to:
  /// **'Signed'**
  String get realtySigned;

  /// No description provided for @realtyCancelled.
  ///
  /// In en, this message translates to:
  /// **'Cancelled'**
  String get realtyCancelled;

  /// No description provided for @realtyDueSoon.
  ///
  /// In en, this message translates to:
  /// **'Due in {days} days'**
  String realtyDueSoon(String days);

  /// No description provided for @realtyLateMoney.
  ///
  /// In en, this message translates to:
  /// **'Late'**
  String get realtyLateMoney;

  /// No description provided for @realtyPaymentsDue.
  ///
  /// In en, this message translates to:
  /// **'Payments due'**
  String get realtyPaymentsDue;

  /// No description provided for @realtyPayments.
  ///
  /// In en, this message translates to:
  /// **'Payments'**
  String get realtyPayments;

  /// No description provided for @realtyPaid.
  ///
  /// In en, this message translates to:
  /// **'Paid'**
  String get realtyPaid;

  /// No description provided for @realtyLeft.
  ///
  /// In en, this message translates to:
  /// **'Left'**
  String get realtyLeft;

  /// No description provided for @realtyCommission.
  ///
  /// In en, this message translates to:
  /// **'Commission'**
  String get realtyCommission;

  /// No description provided for @realtyCommissionsDue.
  ///
  /// In en, this message translates to:
  /// **'Commissions to pay'**
  String get realtyCommissionsDue;

  /// No description provided for @realtyClientPage.
  ///
  /// In en, this message translates to:
  /// **'Open the client'**
  String get realtyClientPage;

  /// No description provided for @realtyTerms.
  ///
  /// In en, this message translates to:
  /// **'Terms'**
  String get realtyTerms;

  /// No description provided for @realtyReport.
  ///
  /// In en, this message translates to:
  /// **'Reports'**
  String get realtyReport;

  /// No description provided for @realtyReportHelp.
  ///
  /// In en, this message translates to:
  /// **'Sales, the team and where clients come from'**
  String get realtyReportHelp;

  /// No description provided for @realtySeeApp.
  ///
  /// In en, this message translates to:
  /// **'See the app'**
  String get realtySeeApp;

  /// No description provided for @realtyThisMonth.
  ///
  /// In en, this message translates to:
  /// **'This month'**
  String get realtyThisMonth;

  /// No description provided for @realtyLastMonth.
  ///
  /// In en, this message translates to:
  /// **'Last month'**
  String get realtyLastMonth;

  /// No description provided for @realtyQuarter.
  ///
  /// In en, this message translates to:
  /// **'3 months'**
  String get realtyQuarter;

  /// No description provided for @realtyYear.
  ///
  /// In en, this message translates to:
  /// **'This year'**
  String get realtyYear;

  /// No description provided for @realtyNewClients.
  ///
  /// In en, this message translates to:
  /// **'New clients'**
  String get realtyNewClients;

  /// No description provided for @realtySoldFor.
  ///
  /// In en, this message translates to:
  /// **'Sold for'**
  String get realtySoldFor;

  /// No description provided for @realtyTeam.
  ///
  /// In en, this message translates to:
  /// **'The team'**
  String get realtyTeam;

  /// No description provided for @realtySources.
  ///
  /// In en, this message translates to:
  /// **'Where clients came from'**
  String get realtySources;

  /// No description provided for @realtyBought.
  ///
  /// In en, this message translates to:
  /// **'{count} bought'**
  String realtyBought(String count);

  /// No description provided for @realtyNoReport.
  ///
  /// In en, this message translates to:
  /// **'Nothing in this time yet'**
  String get realtyNoReport;

  /// No description provided for @realtyAddProject.
  ///
  /// In en, this message translates to:
  /// **'Add a project'**
  String get realtyAddProject;

  /// No description provided for @realtyAddProperty.
  ///
  /// In en, this message translates to:
  /// **'Add a property'**
  String get realtyAddProperty;

  /// No description provided for @realtyAddUnit.
  ///
  /// In en, this message translates to:
  /// **'Add a unit'**
  String get realtyAddUnit;

  /// No description provided for @realtyEditProject.
  ///
  /// In en, this message translates to:
  /// **'Change the project'**
  String get realtyEditProject;

  /// No description provided for @realtyDetails.
  ///
  /// In en, this message translates to:
  /// **'Details and photos'**
  String get realtyDetails;

  /// No description provided for @realtyPrices.
  ///
  /// In en, this message translates to:
  /// **'Prices and payment'**
  String get realtyPrices;

  /// No description provided for @realtyModels.
  ///
  /// In en, this message translates to:
  /// **'Models'**
  String get realtyModels;

  /// No description provided for @realtyUnits.
  ///
  /// In en, this message translates to:
  /// **'Units'**
  String get realtyUnits;

  /// No description provided for @realtyInApp.
  ///
  /// In en, this message translates to:
  /// **'Shown in the app'**
  String get realtyInApp;

  /// No description provided for @realtyInAppText.
  ///
  /// In en, this message translates to:
  /// **'People see it as soon as you turn this on.'**
  String get realtyInAppText;

  /// No description provided for @realtyProjectName.
  ///
  /// In en, this message translates to:
  /// **'Project name'**
  String get realtyProjectName;

  /// No description provided for @realtyCity.
  ///
  /// In en, this message translates to:
  /// **'City or district'**
  String get realtyCity;

  /// No description provided for @realtyAddress.
  ///
  /// In en, this message translates to:
  /// **'Address'**
  String get realtyAddress;

  /// No description provided for @realtyHandover.
  ///
  /// In en, this message translates to:
  /// **'Handover'**
  String get realtyHandover;

  /// No description provided for @realtyReadyNow.
  ///
  /// In en, this message translates to:
  /// **'Ready now'**
  String get realtyReadyNow;

  /// No description provided for @realtyPickMonth.
  ///
  /// In en, this message translates to:
  /// **'Choose the month'**
  String get realtyPickMonth;

  /// No description provided for @realtyAbout.
  ///
  /// In en, this message translates to:
  /// **'Description'**
  String get realtyAbout;

  /// No description provided for @realtyFeatures.
  ///
  /// In en, this message translates to:
  /// **'Features'**
  String get realtyFeatures;

  /// No description provided for @realtyFeaturesHint.
  ///
  /// In en, this message translates to:
  /// **'One on each line.'**
  String get realtyFeaturesHint;

  /// No description provided for @realtyPhotos.
  ///
  /// In en, this message translates to:
  /// **'Photos'**
  String get realtyPhotos;

  /// No description provided for @realtyCover.
  ///
  /// In en, this message translates to:
  /// **'Cover'**
  String get realtyCover;

  /// No description provided for @realtyAddPhotos.
  ///
  /// In en, this message translates to:
  /// **'Add photos'**
  String get realtyAddPhotos;

  /// No description provided for @realtyMakeCover.
  ///
  /// In en, this message translates to:
  /// **'Make it the cover'**
  String get realtyMakeCover;

  /// No description provided for @realtyRemove.
  ///
  /// In en, this message translates to:
  /// **'Remove'**
  String get realtyRemove;

  /// No description provided for @realtyPerMetre.
  ///
  /// In en, this message translates to:
  /// **'Price of a metre ({currency})'**
  String realtyPerMetre(String currency);

  /// No description provided for @realtyPerFoot.
  ///
  /// In en, this message translates to:
  /// **'Price of a square foot ({currency})'**
  String realtyPerFoot(String currency);

  /// No description provided for @realtyFloorPercent.
  ///
  /// In en, this message translates to:
  /// **'Raise for each floor (%)'**
  String get realtyFloorPercent;

  /// No description provided for @realtyPriceHelp.
  ///
  /// In en, this message translates to:
  /// **'Each unit is priced from its area and floor when you make the units. Leave it empty to write the prices yourself.'**
  String get realtyPriceHelp;

  /// No description provided for @realtyInstalments.
  ///
  /// In en, this message translates to:
  /// **'In instalments'**
  String get realtyInstalments;

  /// No description provided for @realtyCash.
  ///
  /// In en, this message translates to:
  /// **'All at once'**
  String get realtyCash;

  /// No description provided for @realtyDownPercent.
  ///
  /// In en, this message translates to:
  /// **'Down payment (%)'**
  String get realtyDownPercent;

  /// No description provided for @realtyYears.
  ///
  /// In en, this message translates to:
  /// **'Over how many years'**
  String get realtyYears;

  /// No description provided for @realtyEvery.
  ///
  /// In en, this message translates to:
  /// **'An instalment every'**
  String get realtyEvery;

  /// No description provided for @realtyMonth1.
  ///
  /// In en, this message translates to:
  /// **'Month'**
  String get realtyMonth1;

  /// No description provided for @realtyMonths6.
  ///
  /// In en, this message translates to:
  /// **'6 months'**
  String get realtyMonths6;

  /// No description provided for @realtyMonths12.
  ///
  /// In en, this message translates to:
  /// **'Year'**
  String get realtyMonths12;

  /// No description provided for @realtyAddModel.
  ///
  /// In en, this message translates to:
  /// **'Add a model'**
  String get realtyAddModel;

  /// No description provided for @realtyModelsHelp.
  ///
  /// In en, this message translates to:
  /// **'A model is a home that repeats in the project: its area, rooms and photos, described once.'**
  String get realtyModelsHelp;

  /// No description provided for @realtyBedrooms.
  ///
  /// In en, this message translates to:
  /// **'Bedrooms'**
  String get realtyBedrooms;

  /// No description provided for @realtyBathrooms.
  ///
  /// In en, this message translates to:
  /// **'Bathrooms'**
  String get realtyBathrooms;

  /// No description provided for @realtyArea.
  ///
  /// In en, this message translates to:
  /// **'Area ({unit})'**
  String realtyArea(String unit);

  /// No description provided for @realtyMakeUnits.
  ///
  /// In en, this message translates to:
  /// **'Make the units'**
  String get realtyMakeUnits;

  /// No description provided for @realtyMakeText.
  ///
  /// In en, this message translates to:
  /// **'Say how many floors and homes, and every unit is made with its number and price.'**
  String get realtyMakeText;

  /// No description provided for @realtyBuildings.
  ///
  /// In en, this message translates to:
  /// **'Buildings'**
  String get realtyBuildings;

  /// No description provided for @realtyBuildingN.
  ///
  /// In en, this message translates to:
  /// **'Building {letter}'**
  String realtyBuildingN(String letter);

  /// No description provided for @realtyAddBuilding.
  ///
  /// In en, this message translates to:
  /// **'Another building'**
  String get realtyAddBuilding;

  /// No description provided for @realtyFloors.
  ///
  /// In en, this message translates to:
  /// **'Floors'**
  String get realtyFloors;

  /// No description provided for @realtyPerFloor.
  ///
  /// In en, this message translates to:
  /// **'Homes on each floor'**
  String get realtyPerFloor;

  /// No description provided for @realtyHomeN.
  ///
  /// In en, this message translates to:
  /// **'Home {n}'**
  String realtyHomeN(String n);

  /// No description provided for @realtyAddHome.
  ///
  /// In en, this message translates to:
  /// **'Another home'**
  String get realtyAddHome;

  /// No description provided for @realtyNoModel.
  ///
  /// In en, this message translates to:
  /// **'No model'**
  String get realtyNoModel;

  /// No description provided for @realtyGroundHomes.
  ///
  /// In en, this message translates to:
  /// **'There are homes on the ground floor'**
  String get realtyGroundHomes;

  /// No description provided for @realtyRemake.
  ///
  /// In en, this message translates to:
  /// **'Make them again'**
  String get realtyRemake;

  /// No description provided for @realtyRemakeText.
  ///
  /// In en, this message translates to:
  /// **'The units it has are replaced, with whatever you changed on each.'**
  String get realtyRemakeText;

  /// No description provided for @realtyRemakeTaken.
  ///
  /// In en, this message translates to:
  /// **'Some units are reserved or sold, so they can\'t be made again. Change a unit from its page.'**
  String get realtyRemakeTaken;

  /// No description provided for @realtyDeleteProject.
  ///
  /// In en, this message translates to:
  /// **'Delete the project'**
  String get realtyDeleteProject;

  /// No description provided for @realtyDeleteProjectText.
  ///
  /// In en, this message translates to:
  /// **'All its units are deleted with it. This can\'t be undone.'**
  String get realtyDeleteProjectText;

  /// No description provided for @realtyDeleteTitle.
  ///
  /// In en, this message translates to:
  /// **'Delete {name}?'**
  String realtyDeleteTitle(String name);

  /// No description provided for @realtyNoUndo.
  ///
  /// In en, this message translates to:
  /// **'This can\'t be undone.'**
  String get realtyNoUndo;

  /// No description provided for @realtyDelete.
  ///
  /// In en, this message translates to:
  /// **'Delete'**
  String get realtyDelete;

  /// No description provided for @realtyUnitCode.
  ///
  /// In en, this message translates to:
  /// **'Unit number'**
  String get realtyUnitCode;

  /// No description provided for @realtyReference.
  ///
  /// In en, this message translates to:
  /// **'Reference'**
  String get realtyReference;

  /// No description provided for @realtyTitle.
  ///
  /// In en, this message translates to:
  /// **'Title'**
  String get realtyTitle;

  /// No description provided for @realtyType.
  ///
  /// In en, this message translates to:
  /// **'Type'**
  String get realtyType;

  /// No description provided for @realtyPrice.
  ///
  /// In en, this message translates to:
  /// **'Price ({currency})'**
  String realtyPrice(String currency);

  /// No description provided for @realtyAskPrice.
  ///
  /// In en, this message translates to:
  /// **'Leave it empty to show “Ask for the price”.'**
  String get realtyAskPrice;

  /// No description provided for @realtyFloor.
  ///
  /// In en, this message translates to:
  /// **'Floor'**
  String get realtyFloor;

  /// No description provided for @realtyForSale.
  ///
  /// In en, this message translates to:
  /// **'For sale'**
  String get realtyForSale;

  /// No description provided for @realtyForRent.
  ///
  /// In en, this message translates to:
  /// **'For rent'**
  String get realtyForRent;

  /// No description provided for @realtyOfficeNote.
  ///
  /// In en, this message translates to:
  /// **'Your note'**
  String get realtyOfficeNote;

  /// No description provided for @realtyOfficeNoteHint.
  ///
  /// In en, this message translates to:
  /// **'Only your team sees it.'**
  String get realtyOfficeNoteHint;

  /// No description provided for @realtyHoldUnit.
  ///
  /// In en, this message translates to:
  /// **'Put on hold'**
  String get realtyHoldUnit;

  /// No description provided for @realtyFromModel.
  ///
  /// In en, this message translates to:
  /// **'What you leave empty is taken from the unit\'s model.'**
  String get realtyFromModel;

  /// No description provided for @realtyEditClient.
  ///
  /// In en, this message translates to:
  /// **'Change their details'**
  String get realtyEditClient;

  /// No description provided for @realtyEmail.
  ///
  /// In en, this message translates to:
  /// **'Email'**
  String get realtyEmail;

  /// No description provided for @realtyWants.
  ///
  /// In en, this message translates to:
  /// **'Wants to'**
  String get realtyWants;

  /// No description provided for @realtyBuy.
  ///
  /// In en, this message translates to:
  /// **'Buy'**
  String get realtyBuy;

  /// No description provided for @realtyRent.
  ///
  /// In en, this message translates to:
  /// **'Rent'**
  String get realtyRent;

  /// No description provided for @realtyBudgetFrom.
  ///
  /// In en, this message translates to:
  /// **'Budget from ({currency})'**
  String realtyBudgetFrom(String currency);

  /// No description provided for @realtyBudgetTo.
  ///
  /// In en, this message translates to:
  /// **'Budget up to ({currency})'**
  String realtyBudgetTo(String currency);

  /// No description provided for @realtyBedroomsLeast.
  ///
  /// In en, this message translates to:
  /// **'Bedrooms, at least'**
  String get realtyBedroomsLeast;

  /// No description provided for @realtyAreaLeast.
  ///
  /// In en, this message translates to:
  /// **'Area, at least ({unit})'**
  String realtyAreaLeast(String unit);

  /// No description provided for @realtyAnythingElse.
  ///
  /// In en, this message translates to:
  /// **'Anything else'**
  String get realtyAnythingElse;

  /// No description provided for @realtyDeleteClient.
  ///
  /// In en, this message translates to:
  /// **'Delete the client'**
  String get realtyDeleteClient;

  /// No description provided for @realtyDeleteClientText.
  ///
  /// In en, this message translates to:
  /// **'Their whole history is deleted too. This can\'t be undone.'**
  String get realtyDeleteClientText;

  /// No description provided for @realtyWriteContract.
  ///
  /// In en, this message translates to:
  /// **'Write a contract'**
  String get realtyWriteContract;

  /// No description provided for @realtyAgreedPrice.
  ///
  /// In en, this message translates to:
  /// **'Price agreed ({currency})'**
  String realtyAgreedPrice(String currency);

  /// No description provided for @realtyDown.
  ///
  /// In en, this message translates to:
  /// **'Down payment ({currency})'**
  String realtyDown(String currency);

  /// No description provided for @realtyYearsHint.
  ///
  /// In en, this message translates to:
  /// **'0 when it is all paid at once.'**
  String get realtyYearsHint;

  /// No description provided for @realtyStarts.
  ///
  /// In en, this message translates to:
  /// **'First payment on'**
  String get realtyStarts;

  /// No description provided for @realtyCommissionPercent.
  ///
  /// In en, this message translates to:
  /// **'Commission (%)'**
  String get realtyCommissionPercent;

  /// No description provided for @realtyContractHelp.
  ///
  /// In en, this message translates to:
  /// **'The payments are worked out for you. Nobody sees it until you send it.'**
  String get realtyContractHelp;

  /// No description provided for @realtySendContract.
  ///
  /// In en, this message translates to:
  /// **'Send to the client\'s app'**
  String get realtySendContract;

  /// No description provided for @realtyContractSent.
  ///
  /// In en, this message translates to:
  /// **'Sent to the client'**
  String get realtyContractSent;

  /// No description provided for @realtyNoApp.
  ///
  /// In en, this message translates to:
  /// **'This client hasn\'t signed in to your app, so it can\'t be sent to them. Have them sign on paper, or sign in with their phone number.'**
  String get realtyNoApp;

  /// No description provided for @realtySignPaper.
  ///
  /// In en, this message translates to:
  /// **'Signed on paper'**
  String get realtySignPaper;

  /// No description provided for @realtySignText.
  ///
  /// In en, this message translates to:
  /// **'The unit becomes sold.'**
  String get realtySignText;

  /// No description provided for @realtyEditContract.
  ///
  /// In en, this message translates to:
  /// **'Change the contract'**
  String get realtyEditContract;

  /// No description provided for @realtyEditSent.
  ///
  /// In en, this message translates to:
  /// **'The client has this one. Once you change it, send it again.'**
  String get realtyEditSent;

  /// No description provided for @realtyCancelContract.
  ///
  /// In en, this message translates to:
  /// **'Cancel the contract'**
  String get realtyCancelContract;

  /// No description provided for @realtyCancelContractTitle.
  ///
  /// In en, this message translates to:
  /// **'Cancel contract {number}?'**
  String realtyCancelContractTitle(String number);

  /// No description provided for @realtyGotIt.
  ///
  /// In en, this message translates to:
  /// **'Mark as received'**
  String get realtyGotIt;

  /// No description provided for @realtyNotGot.
  ///
  /// In en, this message translates to:
  /// **'It wasn\'t received'**
  String get realtyNotGot;

  /// No description provided for @realtyPaidToThem.
  ///
  /// In en, this message translates to:
  /// **'Mark as paid to them'**
  String get realtyPaidToThem;

  /// No description provided for @realtyNotPaid.
  ///
  /// In en, this message translates to:
  /// **'It wasn\'t paid'**
  String get realtyNotPaid;

  /// No description provided for @realtyLeaveTitle.
  ///
  /// In en, this message translates to:
  /// **'Leave without saving?'**
  String get realtyLeaveTitle;

  /// No description provided for @realtyLeave.
  ///
  /// In en, this message translates to:
  /// **'Leave'**
  String get realtyLeave;

  /// No description provided for @contractTitle.
  ///
  /// In en, this message translates to:
  /// **'Contract with Yallapp'**
  String get contractTitle;

  /// No description provided for @contractCard.
  ///
  /// In en, this message translates to:
  /// **'Read your contract and agree to it'**
  String get contractCard;

  /// No description provided for @contractOverdue.
  ///
  /// In en, this message translates to:
  /// **'The week is over'**
  String get contractOverdue;

  /// No description provided for @contractWeekText.
  ///
  /// In en, this message translates to:
  /// **'Everything works as usual for a week. After that, the app opens once you agree to the contract.'**
  String get contractWeekText;

  /// No description provided for @contractBlockedText.
  ///
  /// In en, this message translates to:
  /// **'Agree to the contract to go on using the app. Your own app and your customers aren\'t affected.'**
  String get contractBlockedText;

  /// No description provided for @contractLater.
  ///
  /// In en, this message translates to:
  /// **'Later'**
  String get contractLater;

  /// No description provided for @contractAgree.
  ///
  /// In en, this message translates to:
  /// **'Agree and sign'**
  String get contractAgree;

  /// No description provided for @contractNone.
  ///
  /// In en, this message translates to:
  /// **'No contract yet'**
  String get contractNone;

  /// No description provided for @contractSigned.
  ///
  /// In en, this message translates to:
  /// **'Signed'**
  String get contractSigned;

  /// No description provided for @contractOpenCopy.
  ///
  /// In en, this message translates to:
  /// **'Open the signed copy'**
  String get contractOpenCopy;

  /// No description provided for @contractCodeText.
  ///
  /// In en, this message translates to:
  /// **'To confirm it\'s you, a 6-digit code goes to {email}.'**
  String contractCodeText(String email);

  /// No description provided for @contractSendCode.
  ///
  /// In en, this message translates to:
  /// **'Send the code'**
  String get contractSendCode;

  /// No description provided for @contractCode.
  ///
  /// In en, this message translates to:
  /// **'The code'**
  String get contractCode;

  /// No description provided for @contractCodeAgain.
  ///
  /// In en, this message translates to:
  /// **'Send another code'**
  String get contractCodeAgain;

  /// No description provided for @contractConfirm.
  ///
  /// In en, this message translates to:
  /// **'Confirm'**
  String get contractConfirm;

  /// No description provided for @contractName.
  ///
  /// In en, this message translates to:
  /// **'Your full name'**
  String get contractName;

  /// No description provided for @contractRole.
  ///
  /// In en, this message translates to:
  /// **'Your role in the business'**
  String get contractRole;

  /// No description provided for @contractRoleHint.
  ///
  /// In en, this message translates to:
  /// **'Like owner or manager.'**
  String get contractRoleHint;

  /// No description provided for @contractSignature.
  ///
  /// In en, this message translates to:
  /// **'Your signature'**
  String get contractSignature;

  /// No description provided for @contractSignHere.
  ///
  /// In en, this message translates to:
  /// **'Sign here with your finger.'**
  String get contractSignHere;

  /// No description provided for @contractRead.
  ///
  /// In en, this message translates to:
  /// **'I have read the contract and agree to it'**
  String get contractRead;

  /// No description provided for @contractNameMissing.
  ///
  /// In en, this message translates to:
  /// **'Write your full name.'**
  String get contractNameMissing;

  /// No description provided for @contractRoleMissing.
  ///
  /// In en, this message translates to:
  /// **'Write your role.'**
  String get contractRoleMissing;

  /// No description provided for @contractAgreeMissing.
  ///
  /// In en, this message translates to:
  /// **'Tick this to agree.'**
  String get contractAgreeMissing;

  /// No description provided for @contractSignatureMissing.
  ///
  /// In en, this message translates to:
  /// **'Draw your signature.'**
  String get contractSignatureMissing;

  /// No description provided for @contractThanks.
  ///
  /// In en, this message translates to:
  /// **'Signed. A copy is on its way to your email.'**
  String get contractThanks;

  /// No description provided for @tmContracts.
  ///
  /// In en, this message translates to:
  /// **'Contracts'**
  String get tmContracts;

  /// No description provided for @tmContractLate.
  ///
  /// In en, this message translates to:
  /// **'Late'**
  String get tmContractLate;

  /// No description provided for @tmContractShown.
  ///
  /// In en, this message translates to:
  /// **'In their week'**
  String get tmContractShown;

  /// No description provided for @tmContractNotShown.
  ///
  /// In en, this message translates to:
  /// **'Not seen yet'**
  String get tmContractNotShown;

  /// No description provided for @tmContractNone.
  ///
  /// In en, this message translates to:
  /// **'No contract yet'**
  String get tmContractNone;

  /// No description provided for @tmContractSigned.
  ///
  /// In en, this message translates to:
  /// **'Agreed'**
  String get tmContractSigned;

  /// No description provided for @tmContractSignedOn.
  ///
  /// In en, this message translates to:
  /// **'Signed on {date}'**
  String tmContractSignedOn(String date);

  /// No description provided for @tmContractUntil.
  ///
  /// In en, this message translates to:
  /// **'Due {date}'**
  String tmContractUntil(String date);

  /// No description provided for @allDetails.
  ///
  /// In en, this message translates to:
  /// **'All details'**
  String get allDetails;

  /// No description provided for @allSettings.
  ///
  /// In en, this message translates to:
  /// **'All settings'**
  String get allSettings;

  /// No description provided for @allSettingsText.
  ///
  /// In en, this message translates to:
  /// **'Every page of your dashboard, here in the app.'**
  String get allSettingsText;

  /// No description provided for @adminPages.
  ///
  /// In en, this message translates to:
  /// **'The whole admin'**
  String get adminPages;

  /// No description provided for @adminPagesText.
  ///
  /// In en, this message translates to:
  /// **'Clients, money, content and settings, as your role allows.'**
  String get adminPagesText;

  /// No description provided for @viewOnly.
  ///
  /// In en, this message translates to:
  /// **'View only'**
  String get viewOnly;

  /// No description provided for @okAction.
  ///
  /// In en, this message translates to:
  /// **'OK'**
  String get okAction;

  /// No description provided for @manageText.
  ///
  /// In en, this message translates to:
  /// **'Add, change and delete what your app shows, and its settings.'**
  String get manageText;

  /// No description provided for @manageTitle.
  ///
  /// In en, this message translates to:
  /// **'Manage'**
  String get manageTitle;

  /// No description provided for @manageEmpty.
  ///
  /// In en, this message translates to:
  /// **'There is nothing to manage here yet.'**
  String get manageEmpty;

  /// No description provided for @manageContent.
  ///
  /// In en, this message translates to:
  /// **'In your app'**
  String get manageContent;

  /// No description provided for @manageRequests.
  ///
  /// In en, this message translates to:
  /// **'From your customers'**
  String get manageRequests;

  /// No description provided for @addNew.
  ///
  /// In en, this message translates to:
  /// **'Add'**
  String get addNew;

  /// No description provided for @changeOrder.
  ///
  /// In en, this message translates to:
  /// **'Change the order'**
  String get changeOrder;

  /// No description provided for @orderDone.
  ///
  /// In en, this message translates to:
  /// **'Done'**
  String get orderDone;

  /// No description provided for @moveUp.
  ///
  /// In en, this message translates to:
  /// **'Move up'**
  String get moveUp;

  /// No description provided for @moveDown.
  ///
  /// In en, this message translates to:
  /// **'Move down'**
  String get moveDown;

  /// No description provided for @chooseFromList.
  ///
  /// In en, this message translates to:
  /// **'Choose one from the list to see it here.'**
  String get chooseFromList;

  /// No description provided for @nothingFound.
  ///
  /// In en, this message translates to:
  /// **'Nothing found'**
  String get nothingFound;

  /// No description provided for @nothingYet.
  ///
  /// In en, this message translates to:
  /// **'Nothing here yet'**
  String get nothingYet;

  /// No description provided for @filterAll.
  ///
  /// In en, this message translates to:
  /// **'All'**
  String get filterAll;

  /// No description provided for @deleteEntryTitle.
  ///
  /// In en, this message translates to:
  /// **'Delete {name}?'**
  String deleteEntryTitle(String name);

  /// No description provided for @deleteEntryText.
  ///
  /// In en, this message translates to:
  /// **'It goes from your app at once and can\'t be brought back.'**
  String get deleteEntryText;

  /// No description provided for @entryDeleted.
  ///
  /// In en, this message translates to:
  /// **'Deleted'**
  String get entryDeleted;

  /// No description provided for @webLink.
  ///
  /// In en, this message translates to:
  /// **'Its link'**
  String get webLink;

  /// No description provided for @openLinkAction.
  ///
  /// In en, this message translates to:
  /// **'Open'**
  String get openLinkAction;

  /// No description provided for @emailAction.
  ///
  /// In en, this message translates to:
  /// **'Send an email'**
  String get emailAction;

  /// No description provided for @copyValue.
  ///
  /// In en, this message translates to:
  /// **'Copy'**
  String get copyValue;

  /// No description provided for @valueCopied.
  ///
  /// In en, this message translates to:
  /// **'Copied'**
  String get valueCopied;

  /// No description provided for @photoOf.
  ///
  /// In en, this message translates to:
  /// **'Photo {n} of {total}'**
  String photoOf(String n, String total);

  /// No description provided for @photosStillSending.
  ///
  /// In en, this message translates to:
  /// **'Wait a moment: the photos are still being sent.'**
  String get photosStillSending;

  /// No description provided for @photoNotSent.
  ///
  /// In en, this message translates to:
  /// **'A photo wasn\'t sent. Try it again or remove it.'**
  String get photoNotSent;

  /// No description provided for @checkFields.
  ///
  /// In en, this message translates to:
  /// **'Check the fields marked in red.'**
  String get checkFields;

  /// No description provided for @leaveFormTitle.
  ///
  /// In en, this message translates to:
  /// **'Leave without saving?'**
  String get leaveFormTitle;

  /// No description provided for @leaveFormText.
  ///
  /// In en, this message translates to:
  /// **'What you changed here will be lost.'**
  String get leaveFormText;

  /// No description provided for @leaveForm.
  ///
  /// In en, this message translates to:
  /// **'Leave'**
  String get leaveForm;

  /// No description provided for @clearValue.
  ///
  /// In en, this message translates to:
  /// **'Clear'**
  String get clearValue;

  /// No description provided for @placeNotRead.
  ///
  /// In en, this message translates to:
  /// **'There is no location in this. Paste the numbers or a full Google Maps link.'**
  String get placeNotRead;

  /// No description provided for @placeHint.
  ///
  /// In en, this message translates to:
  /// **'In your maps app, press and hold the place, copy its numbers (like 30.0444, 31.2357) and paste them here.'**
  String get placeHint;

  /// No description provided for @openMaps.
  ///
  /// In en, this message translates to:
  /// **'Open the maps app'**
  String get openMaps;

  /// No description provided for @seeOnMap.
  ///
  /// In en, this message translates to:
  /// **'See it on the map'**
  String get seeOnMap;

  /// No description provided for @addRow.
  ///
  /// In en, this message translates to:
  /// **'Add another'**
  String get addRow;

  /// No description provided for @removeRow.
  ///
  /// In en, this message translates to:
  /// **'Remove'**
  String get removeRow;

  /// No description provided for @addPhotos.
  ///
  /// In en, this message translates to:
  /// **'Add photos'**
  String get addPhotos;

  /// No description provided for @removePhoto.
  ///
  /// In en, this message translates to:
  /// **'Remove the photo'**
  String get removePhoto;

  /// No description provided for @mainPhoto.
  ///
  /// In en, this message translates to:
  /// **'Main photo'**
  String get mainPhoto;

  /// No description provided for @makeMainPhoto.
  ///
  /// In en, this message translates to:
  /// **'Make it the main photo'**
  String get makeMainPhoto;

  /// No description provided for @moreNotLoaded.
  ///
  /// In en, this message translates to:
  /// **'The other details didn\'t load. Try again'**
  String get moreNotLoaded;

  /// No description provided for @waybillField.
  ///
  /// In en, this message translates to:
  /// **'Waybill (number or link)'**
  String get waybillField;

  /// No description provided for @openWaybill.
  ///
  /// In en, this message translates to:
  /// **'Open the waybill'**
  String get openWaybill;

  /// No description provided for @waybillLine.
  ///
  /// In en, this message translates to:
  /// **'Waybill: {waybill}'**
  String waybillLine(String waybill);

  /// No description provided for @paymentOverdue.
  ///
  /// In en, this message translates to:
  /// **'Not paid for more than a day'**
  String get paymentOverdue;

  /// No description provided for @refundOutsideText.
  ///
  /// In en, this message translates to:
  /// **'Paid outside the app ({method}). Give the money back yourself, then note it here.'**
  String refundOutsideText(String method);

  /// No description provided for @refundThrough.
  ///
  /// In en, this message translates to:
  /// **'Send it back through {provider}'**
  String refundThrough(String provider);

  /// No description provided for @refundInPanel.
  ///
  /// In en, this message translates to:
  /// **'I already refunded it in {provider}'**
  String refundInPanel(String provider);

  /// No description provided for @whyOptional.
  ///
  /// In en, this message translates to:
  /// **'Why (optional)'**
  String get whyOptional;

  /// No description provided for @whyCustomerSees.
  ///
  /// In en, this message translates to:
  /// **'The customer sees it.'**
  String get whyCustomerSees;

  /// No description provided for @openCourierJob.
  ///
  /// In en, this message translates to:
  /// **'The courier\'s delivery'**
  String get openCourierJob;

  /// No description provided for @shipOnTheWay.
  ///
  /// In en, this message translates to:
  /// **'On the way'**
  String get shipOnTheWay;

  /// No description provided for @shipBackToWaiting.
  ///
  /// In en, this message translates to:
  /// **'Back to waiting'**
  String get shipBackToWaiting;

  /// No description provided for @deliveredByApp.
  ///
  /// In en, this message translates to:
  /// **'Delivered by your couriers'**
  String get deliveredByApp;

  /// No description provided for @deliveredByPlace.
  ///
  /// In en, this message translates to:
  /// **'Delivered by the place itself'**
  String get deliveredByPlace;

  /// No description provided for @decisionTitle.
  ///
  /// In en, this message translates to:
  /// **'The decision'**
  String get decisionTitle;

  /// No description provided for @whoPaysForIt.
  ///
  /// In en, this message translates to:
  /// **'Who pays for it'**
  String get whoPaysForIt;

  /// No description provided for @thePlace.
  ///
  /// In en, this message translates to:
  /// **'The place'**
  String get thePlace;

  /// No description provided for @shareWithPlace.
  ///
  /// In en, this message translates to:
  /// **'Show the place your note'**
  String get shareWithPlace;

  /// No description provided for @openTheOrder.
  ///
  /// In en, this message translates to:
  /// **'Open the order'**
  String get openTheOrder;

  /// No description provided for @freezesBetween.
  ///
  /// In en, this message translates to:
  /// **'Freezes on {from}, back on {back}'**
  String freezesBetween(String from, String back);

  /// No description provided for @memberFrom.
  ///
  /// In en, this message translates to:
  /// **'from {date}'**
  String memberFrom(String date);

  /// No description provided for @schoolAnswer.
  ///
  /// In en, this message translates to:
  /// **'Your answer'**
  String get schoolAnswer;

  /// No description provided for @reportPeriod.
  ///
  /// In en, this message translates to:
  /// **'Period'**
  String get reportPeriod;

  /// No description provided for @refuseNeedsNote.
  ///
  /// In en, this message translates to:
  /// **'Write why you refuse it.'**
  String get refuseNeedsNote;

  /// No description provided for @noteNeededRefuse.
  ///
  /// In en, this message translates to:
  /// **'Needed only when you refuse'**
  String get noteNeededRefuse;

  /// No description provided for @roleTeacher.
  ///
  /// In en, this message translates to:
  /// **'Teacher'**
  String get roleTeacher;

  /// No description provided for @manageBuilds.
  ///
  /// In en, this message translates to:
  /// **'Start and manage builds'**
  String get manageBuilds;

  /// No description provided for @manageStores.
  ///
  /// In en, this message translates to:
  /// **'Google Play and App Store'**
  String get manageStores;

  /// No description provided for @seeEmail.
  ///
  /// In en, this message translates to:
  /// **'Open the preview'**
  String get seeEmail;

  /// No description provided for @resetHint.
  ///
  /// In en, this message translates to:
  /// **'We\'ll email you a link to choose a new password.'**
  String get resetHint;

  /// No description provided for @resetSend.
  ///
  /// In en, this message translates to:
  /// **'Send the link'**
  String get resetSend;

  /// No description provided for @chooseSeveral.
  ///
  /// In en, this message translates to:
  /// **'Choose several'**
  String get chooseSeveral;

  /// No description provided for @chooseAll.
  ///
  /// In en, this message translates to:
  /// **'Choose all'**
  String get chooseAll;

  /// No description provided for @chooseNone.
  ///
  /// In en, this message translates to:
  /// **'Choose none'**
  String get chooseNone;

  /// No description provided for @chosenCount.
  ///
  /// In en, this message translates to:
  /// **'Chosen: {n}'**
  String chosenCount(String n);

  /// No description provided for @viewOnlyText.
  ///
  /// In en, this message translates to:
  /// **'Your role sees this and can\'t change it.'**
  String get viewOnlyText;

  /// No description provided for @chooseFile.
  ///
  /// In en, this message translates to:
  /// **'Choose a file'**
  String get chooseFile;

  /// No description provided for @fileEndings.
  ///
  /// In en, this message translates to:
  /// **'The file must be one of these: {kinds}'**
  String fileEndings(String kinds);

  /// No description provided for @fileTooLarge.
  ///
  /// In en, this message translates to:
  /// **'The file is too large: {size} MB at most.'**
  String fileTooLarge(String size);

  /// No description provided for @minutesAgo.
  ///
  /// In en, this message translates to:
  /// **'{count} min ago'**
  String minutesAgo(int count);

  /// No description provided for @hoursAgo.
  ///
  /// In en, this message translates to:
  /// **'{count} h ago'**
  String hoursAgo(int count);

  /// No description provided for @donorsCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 donor} other{{count} donors}}'**
  String donorsCount(int count);

  /// No description provided for @lessonsCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 lesson} other{{count} lessons}}'**
  String lessonsCount(int count);

  /// No description provided for @studentsCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 student} other{{count} students}}'**
  String studentsCount(int count);

  /// No description provided for @stockLeft.
  ///
  /// In en, this message translates to:
  /// **'{count} in stock'**
  String stockLeft(int count);

  /// No description provided for @minutes.
  ///
  /// In en, this message translates to:
  /// **'{count} min'**
  String minutes(int count);

  /// No description provided for @pushedTo.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{The push went to 1 phone.} other{The push went to {count} phones.}}'**
  String pushedTo(int count);

  /// No description provided for @retentionDay.
  ///
  /// In en, this message translates to:
  /// **'{days, plural, =1{Came back the next day} other{Came back after {days} days}}'**
  String retentionDay(int days);

  /// No description provided for @usersTotal.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 user} other{{count} users}}'**
  String usersTotal(int count);

  /// No description provided for @planEnds.
  ///
  /// In en, this message translates to:
  /// **'{days, plural, =0{Ends today} =1{Ends tomorrow} other{Ends in {days} days}} ({date})'**
  String planEnds(String date, int days);

  /// No description provided for @classesLeftCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 class left} other{{count} classes left}}'**
  String classesLeftCount(int count);

  /// No description provided for @answersCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =0{No answers yet} =1{1 answer} other{{count} answers}}'**
  String answersCount(int count);

  /// No description provided for @membersInCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 member came in today} other{{count} members came in today}}'**
  String membersInCount(int count);

  /// No description provided for @reviewsAverage.
  ///
  /// In en, this message translates to:
  /// **'{rating} out of 5 from {count, plural, =1{1 review} other{{count} reviews}}'**
  String reviewsAverage(String rating, int count);

  /// No description provided for @needsOrdersInProgress.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 order in progress} other{{count} orders in progress}}'**
  String needsOrdersInProgress(int count);

  /// No description provided for @needsToConfirm.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 appointment to confirm} other{{count} appointments to confirm}}'**
  String needsToConfirm(int count);

  /// No description provided for @needsUnanswered.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 conversation waiting for your reply} other{{count} conversations waiting for your reply}}'**
  String needsUnanswered(int count);

  /// No description provided for @needsQuestions.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 course question to answer} other{{count} course questions to answer}}'**
  String needsQuestions(int count);

  /// No description provided for @chatReportsWaiting.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 report waiting} other{{count} reports waiting}}'**
  String chatReportsWaiting(int count);

  /// No description provided for @chatMembers.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 member} other{{count} members}}'**
  String chatMembers(int count);

  /// No description provided for @minutesShort.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 min} other{{count} min}}'**
  String minutesShort(int count);

  /// No description provided for @jobsNow.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 job now} other{{count} jobs now}}'**
  String jobsNow(int count);

  /// No description provided for @ordersTodayCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =0{No orders today} =1{1 order today} other{{count} orders today}}'**
  String ordersTodayCount(int count);

  /// No description provided for @needsFoodNew.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 new food order} other{{count} new food orders}}'**
  String needsFoodNew(int count);

  /// No description provided for @needsShipments.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 shipment needs a courier} other{{count} shipments need a courier}}'**
  String needsShipments(int count);

  /// No description provided for @needsRides.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 ride needs a driver} other{{count} rides need a driver}}'**
  String needsRides(int count);

  /// No description provided for @needsComplaints.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 complaint waiting for you} other{{count} complaints waiting for you}}'**
  String needsComplaints(int count);

  /// No description provided for @needsExcuses.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 absence excuse} other{{count} absence excuses}}'**
  String needsExcuses(int count);

  /// No description provided for @needsReports.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 teacher’s report to read} other{{count} teachers’ reports to read}}'**
  String needsReports(int count);

  /// No description provided for @needsLeave.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 leave request} other{{count} leave requests}}'**
  String needsLeave(int count);

  /// No description provided for @busesRunning.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =0{No buses running} =1{1 bus running} other{{count} buses running}}'**
  String busesRunning(int count);

  /// No description provided for @pickupsCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =0{No pick-ups} =1{1 pick-up} other{{count} pick-ups}}'**
  String pickupsCount(int count);

  /// No description provided for @feesNotPaid.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 fee not paid} other{{count} fees not paid}}'**
  String feesNotPaid(int count);

  /// No description provided for @excuseExplain.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{Accepting marks the day excused in the register and tells the parents.} =2{Accepting marks both days excused in the register and tells the parents.} other{Accepting marks the {count} days excused in the register and tells the parents.}}'**
  String excuseExplain(int count);

  /// No description provided for @alertsOnCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =0{All off} =1{1 on} other{{count} on}}'**
  String alertsOnCount(int count);

  /// No description provided for @afterMinutes.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{After 1 minute} other{After {count} minutes}}'**
  String afterMinutes(int count);

  /// No description provided for @starsOrLess.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 star or less} other{{count} stars or less}}'**
  String starsOrLess(int count);

  /// No description provided for @pointsChange.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 point} other{{count} points}}'**
  String pointsChange(int count);

  /// No description provided for @ordersCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 order} other{{count} orders}}'**
  String ordersCount(int count);

  /// No description provided for @away30.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =0{Away 30 to 60 days} =1{1 away 30 to 60 days} other{{count} away 30 to 60 days}}'**
  String away30(int count);

  /// No description provided for @away60.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =0{Away more than 60 days} =1{1 away more than 60 days} other{{count} away more than 60 days}}'**
  String away60(int count);

  /// No description provided for @leftCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 left} other{{count} left}}'**
  String leftCount(int count);

  /// No description provided for @unitsSold.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =0{None sold} =1{1 sold} other{{count} sold}}'**
  String unitsSold(int count);

  /// No description provided for @starsOf.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 star out of 5} other{{count} stars out of 5}}'**
  String starsOf(int count);

  /// No description provided for @hoursShort.
  ///
  /// In en, this message translates to:
  /// **'{hours, plural, =1{1 hour} other{{hours} hours}}'**
  String hoursShort(int hours);

  /// No description provided for @lowStockAlertHint.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =0{Turn on Low stock in Smart alerts to hear when something sells out.} =1{Low stock in Smart alerts tells you at 1 left.} other{Low stock in Smart alerts tells you at {count} left.}}'**
  String lowStockAlertHint(int count);

  /// No description provided for @lockAfterMinutes.
  ///
  /// In en, this message translates to:
  /// **'{minutes, plural, =1{After 1 minute away} other{After {minutes} minutes away}}'**
  String lockAfterMinutes(int minutes);

  /// No description provided for @needsAwaitingPayment.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 order waiting for its payment} other{{count} orders waiting for their payment}}'**
  String needsAwaitingPayment(int count);

  /// No description provided for @bouquetGroup.
  ///
  /// In en, this message translates to:
  /// **'Bouquet · {stems, plural, =1{1 stem} other{{stems} stems}}'**
  String bouquetGroup(int stems);

  /// No description provided for @requestsNewCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 new request} other{{count} new requests}}'**
  String requestsNewCount(int count);

  /// No description provided for @shopWaitingCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 waits} other{{count} wait}}'**
  String shopWaitingCount(int count);

  /// No description provided for @shopSavedCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{Saved by 1} other{Saved by {count}}}'**
  String shopSavedCount(int count);

  /// No description provided for @boutiquesCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 boutique} other{{count} boutiques}}'**
  String boutiquesCount(int count);

  /// No description provided for @boutiquesOpenCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, other{{count} open}}'**
  String boutiquesOpenCount(int count);

  /// No description provided for @boutiqueProducts.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =0{No products} =1{1 product} other{{count} products}}'**
  String boutiqueProducts(int count);

  /// No description provided for @boutiqueStaff.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =0{No staff yet} =1{1 staff member} other{{count} staff}}'**
  String boutiqueStaff(int count);

  /// No description provided for @tmDaysLeft.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 day left} other{{count} days left}}'**
  String tmDaysLeft(int count);

  /// No description provided for @tmAppsCount.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =0{No apps yet} =1{1 app} other{{count} apps}}'**
  String tmAppsCount(int count);

  /// No description provided for @tmFiles.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 attachment} other{{count} attachments}}'**
  String tmFiles(int count);

  /// No description provided for @tmAlertTimes.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{Seen once} other{Seen {count} times}}'**
  String tmAlertTimes(int count);

  /// No description provided for @needsRealtyLate.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 client nobody has called} other{{count} clients nobody has called}}'**
  String needsRealtyLate(int count);

  /// No description provided for @needsRealtyVisits.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 visit waiting for your answer} other{{count} visits waiting for your answer}}'**
  String needsRealtyVisits(int count);

  /// No description provided for @needsRealtyDue.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 client to contact today} other{{count} clients to contact today}}'**
  String needsRealtyDue(int count);

  /// No description provided for @realtyWillMake.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, one{{count} unit will be made} other{{count} units will be made}}'**
  String realtyWillMake(int count);

  /// No description provided for @realtySendingPhotos.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, one{Uploading {count} photo…} other{Uploading {count} photos…}}'**
  String realtySendingPhotos(int count);

  /// No description provided for @daysInAll.
  ///
  /// In en, this message translates to:
  /// **'{count, plural, =1{1 day} other{{count} days}}'**
  String daysInAll(int count);
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) => <String>[
    'ar',
    'de',
    'en',
    'es',
    'fr',
    'hi',
    'ja',
    'ko',
    'ru',
    'tr',
    'uk',
    'ur',
    'zh',
  ].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'ar':
      return AppLocalizationsAr();
    case 'de':
      return AppLocalizationsDe();
    case 'en':
      return AppLocalizationsEn();
    case 'es':
      return AppLocalizationsEs();
    case 'fr':
      return AppLocalizationsFr();
    case 'hi':
      return AppLocalizationsHi();
    case 'ja':
      return AppLocalizationsJa();
    case 'ko':
      return AppLocalizationsKo();
    case 'ru':
      return AppLocalizationsRu();
    case 'tr':
      return AppLocalizationsTr();
    case 'uk':
      return AppLocalizationsUk();
    case 'ur':
      return AppLocalizationsUr();
    case 'zh':
      return AppLocalizationsZh();
  }

  throw FlutterError(
    'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
