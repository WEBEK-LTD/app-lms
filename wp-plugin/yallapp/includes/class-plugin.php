<?php
/**
 * Plugin bootstrap and service container.
 *
 * @package Yallapp
 */

namespace Yallapp;

defined( 'ABSPATH' ) || exit;

use Yallapp\Auth\Devices;
use Yallapp\Auth\Request_Auth;
use Yallapp\Auth\Tokens;
use Yallapp\Content\Lesson_Renderer;
use Yallapp\Content\Magic_Links;
use Yallapp\Content\Media;
use Yallapp\Lms\Lms_Adapter;
use Yallapp\Lms\Tutor_Adapter;
use Yallapp\Otp\Adapter_Choice;
use Yallapp\Otp\Dev_Adapter;
use Yallapp\Otp\Email_Codes;
use Yallapp\Otp\Digits_Adapter;
use Yallapp\Otp\Otp_Adapter;
use Yallapp\Otp\Sign_In;
use Yallapp\Otp\Yallapp_Adapter;

/**
 * Creates the plugin's services once and wires them into WordPress.
 */
class Plugin {

	const REST_NAMESPACE = 'yallapp/v1';

	/**
	 * Adapter class for each LMS the detector reports.
	 */
	const LMS_ADAPTERS = array(
		'tutor'       => Tutor_Adapter::class,
		'learndash'   => Lms\LearnDash_Adapter::class,
		'learnpress'  => Lms\LearnPress_Adapter::class,
		'lifterlms'   => Lms\LifterLMS_Adapter::class,
		'masterstudy' => Lms\MasterStudy_Adapter::class,
		'sensei'      => Lms\Sensei_Adapter::class,
		'masteriyo'   => Lms\Masteriyo_Adapter::class,
	);

	/**
	 * Adapter class for each booking plugin the detector reports.
	 */
	const BOOKING_ADAPTERS = array(
		'amelia'       => Bookings\Amelia_Adapter::class,
		'bookingpress' => Bookings\BookingPress_Adapter::class,
		'latepoint'    => Bookings\LatePoint_Adapter::class,
	);

	/**
	 * The instance.
	 *
	 * @var Plugin|null
	 */
	private static $instance = null;

	/**
	 * Services, created on first use.
	 *
	 * @var array<string, object>
	 */
	private $services = array();

	/**
	 * The instance.
	 *
	 * @return Plugin
	 */
	public static function instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	/**
	 * Hooks everything into WordPress.
	 *
	 * @return void
	 */
	public function boot() {
		Installer::maybe_upgrade();
		$this->request_auth()->register();
		$this->magic_links()->register();
		$this->push()->register();
		$this->license()->register();
		( new App_Links( $this->license(), new Link_Paths( $this ) ) )->register();
		$this->layout_client()->register();
		$this->store_checkout()->register();
		// 131 Delivery slots, the gift checkout, card messages, flash sales and coupons shown in the app.
		$this->store_extras()->register();
		// 212 Customers waiting for a product are told once it's back in stock.
		( new Store\Shop_Features( $this ) )->register();
		// 91.2 Order updates in the app (WooCommerce).
		( new Commerce\Order_Updates( $this ) )->register();
		// 272 The site's WooCommerce orders in Yallapp Business and the dashboard.
		( new Commerce\Site_Orders( $this ) )->register();
		( new Commerce\Delivery_Stages() )->register();
		( new Commerce\Order_Returns( $this ) )->register();
		// 100.4 Courses and memberships bought in the app: the catalog Yallapp sells, and the access.
		( new Billing\Catalog_Sync( $this ) )->register();
		( new Billing\Store_Access( $this ) )->register();
		// 51 [yallapp_video] on the website.
		$this->yallapp_media()->register();
		( new Rest\Gatekeeper( $this ) )->register();
		// The app preview in the Yallapp dashboard runs in a browser.
		Rest\Cors::register();
		add_action( 'rest_api_init', array( $this, 'register_routes' ) );
		add_action( 'yallapp_daily', array( $this->tokens(), 'purge_expired' ) );
		add_action( 'yallapp_daily', array( $this->inbox(), 'purge_old' ) );
		// 77 A deleted account's chat goes too (from the app, the site or the admin).
		add_action( 'delete_user', array( $this->license(), 'forget_chat_member' ) );
		if ( is_admin() ) {
			( new Admin\Settings_Page( $this ) )->register();
			( new Admin\Lesson_Meta_Box() )->register();
			( new Admin\Post_Meta_Box( $this ) )->register();
			// 73 "Students can start this course again" on each course.
			( new Admin\Course_Meta_Box() )->register();
		}
	}

	/**
	 * Registers REST routes.
	 *
	 * @return void
	 */
	public function register_routes() {
		$this->media()->register_routes();
		( new Rest\App_Controller( $this ) )->register_routes();
		( new Rest\Pages_Controller( $this ) )->register_routes();
		( new Rest\Auth_Controller( $this ) )->register_routes();
		( new Rest\Account_Controller( $this ) )->register_routes();
		( new Rest\Catalog_Controller( $this ) )->register_routes();
		( new Rest\Learning_Controller( $this ) )->register_routes();
		( new Rest\Quiz_Controller( $this ) )->register_routes();
		( new Rest\Notifications_Controller( $this ) )->register_routes();
		( new Rest\Community_Controller( $this ) )->register_routes();
		( new Rest\Store_Controller( $this ) )->register_routes();
		// 212 The wishlist, writing a review, back in stock and the listing filters.
		( new Rest\Shop_Features_Controller( $this ) )->register_routes();
		// 123 Several courses in one checkout, with a saved card.
		( new Rest\Course_Cart_Controller( $this ) )->register_routes();
		( new Rest\Bookings_Controller( $this ) )->register_routes();
		( new Rest\News_Controller( $this ) )->register_routes();
		( new Rest\License_Controller( $this ) )->register_routes();
		( new Rest\Links_Controller( $this ) )->register_routes();
		// 77 The chat's token and Yallapp's pushes for it.
		( new Rest\Chat_Controller( $this ) )->register_routes();
		// 85.4 Campaigns from the Yallapp dashboard.
		( new Rest\Campaigns_Controller( $this ) )->register_routes();
		// 100.4 The store billing token and Yallapp's "give or take access".
		( new Rest\Billing_Controller( $this ) )->register_routes();
	}

	/**
	 * Settings.
	 *
	 * @return Settings
	 */
	public function settings() {
		return $this->service(
			'settings',
			static function () {
				return new Settings();
			}
		);
	}

	/**
	 * Plugin detection.
	 *
	 * @return Detector
	 */
	public function detector() {
		return $this->service(
			'detector',
			static function () {
				return new Detector();
			}
		);
	}

	/**
	 * The LMS adapter for this site, or null when no supported LMS is active.
	 *
	 * @return Lms_Adapter|null
	 */
	public function lms() {
		if ( ! array_key_exists( 'lms', $this->services ) ) {
			$lms     = $this->detector()->lms();
			$adapter = null;
			if ( $lms && $lms['supported'] && isset( self::LMS_ADAPTERS[ $lms['id'] ] ) && class_exists( self::LMS_ADAPTERS[ $lms['id'] ] ) ) {
				$class   = self::LMS_ADAPTERS[ $lms['id'] ];
				$adapter = new $class();
			}
			/**
			 * Filters the LMS adapter, so other LMS integrations can plug in.
			 *
			 * @param Lms_Adapter|null $adapter Adapter.
			 * @param array|null       $lms     Detected LMS.
			 */
			$this->services['lms'] = apply_filters( 'yallapp_lms_adapter', $adapter, $lms );
		}
		return $this->services['lms'];
	}

	/**
	 * 83.4 The versions of the adapters this site uses (its course, booking and shop plugins), for the
	 * license check: an adapter added through a filter without a version isn't listed.
	 *
	 * @return array<string, string>
	 */
	public function adapter_versions() {
		$versions = array();
		foreach (
			array(
				'lms'      => $this->lms(),
				'bookings' => $this->bookings(),
				'store'    => $this->detector()->woocommerce()['active'] ? Store\Catalog::class : null,
			) as $kind => $adapter
		) {
			$version = null === $adapter ? null : self::adapter_version( $adapter );
			if ( null !== $version ) {
				$versions[ $kind ] = $version;
			}
		}
		return $versions;
	}

	/**
	 * 83.4 An adapter's version (its ADAPTER_VERSION), or null when it has none. Pure.
	 *
	 * @param object|string $adapter Adapter or its class.
	 * @return string|null
	 */
	public static function adapter_version( $adapter ) {
		$name = ( is_object( $adapter ) ? get_class( $adapter ) : (string) $adapter ) . '::ADAPTER_VERSION';
		return defined( $name ) && is_string( constant( $name ) ) ? constant( $name ) : null;
	}

	/**
	 * 240 The `ADAPTER_ID` of an LMS adapter added through `yallapp_lms_adapter` that serves the
	 * app in place of the detected plugin's own adapter (Yalla LMS: `yalla_lms`), or ''. An id
	 * must be a plain slug of at most 64 characters (the platform's limit). Pure.
	 *
	 * @param array|null  $detected Detector::lms().
	 * @param object|null $adapter  Plugin::lms().
	 * @return string
	 */
	private static function serving_adapter_id( $detected, $adapter ) {
		if ( ! is_object( $adapter ) ) {
			return '';
		}
		$class = get_class( $adapter );
		if ( $detected && isset( self::LMS_ADAPTERS[ $detected['id'] ] ) && ltrim( self::LMS_ADAPTERS[ $detected['id'] ], '\\' ) === $class ) {
			return '';
		}
		$id = defined( $class . '::ADAPTER_ID' ) && is_string( constant( $class . '::ADAPTER_ID' ) ) ? constant( $class . '::ADAPTER_ID' ) : '';
		return preg_match( '/^[a-z0-9_-]{1,64}$/', $id ) ? $id : '';
	}

	/**
	 * 240 The site's LMS id for the license check: what serves the app. An adapter added through
	 * `yallapp_lms_adapter` that declares its ADAPTER_ID wins (Yalla LMS: `yalla_lms`, even beside
	 * a detected plugin it serves in place of); else the detected plugin's id; else ''. Pure.
	 *
	 * @param array|null  $detected Detector::lms().
	 * @param object|null $adapter  Plugin::lms().
	 * @return string
	 */
	public static function lms_id( $detected, $adapter ) {
		$id = self::serving_adapter_id( $detected, $adapter );
		if ( '' !== $id ) {
			return $id;
		}
		return $detected ? (string) $detected['id'] : '';
	}

	/**
	 * 240 The LMS the Compatibility card shows: what serves the app. An adapter added through
	 * `yallapp_lms_adapter` that declares its ADAPTER_ID (it works, so it's compatible), by its
	 * ADAPTER_NAME or its class's short name, with its ADAPTER_VERSION, and the detected plugin
	 * it serves in place of as `also`; else the detected plugin; else an adapter without an id
	 * when nothing is detected; else null. Pure.
	 *
	 * @param array|null  $detected Detector::lms().
	 * @param object|null $adapter  Plugin::lms().
	 * @return array|null { name, version, supported, pro, filtered, also }
	 */
	public static function lms_status( $detected, $adapter ) {
		$serves = '' !== self::serving_adapter_id( $detected, $adapter );
		if ( $detected && ! $serves ) {
			return $detected + array(
				'filtered' => false,
				'also'     => '',
			);
		}
		if ( ! is_object( $adapter ) ) {
			return null;
		}
		$class = get_class( $adapter );
		$named = defined( $class . '::ADAPTER_NAME' ) && is_string( constant( $class . '::ADAPTER_NAME' ) ) ? trim( constant( $class . '::ADAPTER_NAME' ) ) : '';
		$short = substr( (string) strrchr( '\\' . $class, '\\' ), 1 );
		return array(
			'name'      => '' !== $named ? $named : $short,
			'version'   => (string) self::adapter_version( $adapter ),
			'supported' => true,
			'pro'       => false,
			'filtered'  => true,
			'also'      => $detected ? trim( $detected['name'] . ' ' . $detected['version'] ) : '',
		);
	}

	/**
	 * The booking plugin adapter, or null when the site has no supported booking plugin.
	 *
	 * @return Bookings\Booking_Adapter|null
	 */
	public function bookings() {
		if ( ! array_key_exists( 'bookings', $this->services ) ) {
			$booking = $this->detector()->booking();
			$adapter = null;
			if ( $booking && $booking['supported'] && isset( self::BOOKING_ADAPTERS[ $booking['id'] ] ) && class_exists( self::BOOKING_ADAPTERS[ $booking['id'] ] ) ) {
				$class   = self::BOOKING_ADAPTERS[ $booking['id'] ];
				$adapter = new $class();
			}
			/**
			 * Filters the booking adapter, so other booking plugins can plug in.
			 *
			 * @param Bookings\Booking_Adapter|null $adapter Adapter.
			 * @param array|null                    $booking Detected booking plugin.
			 */
			$this->services['bookings'] = apply_filters( 'yallapp_booking_adapter', $adapter, $booking );
		}
		return $this->services['bookings'];
	}

	/**
	 * The one-time code provider: the one chosen in the settings ("Sent by Yallapp" by default),
	 * or another that works when the chosen one can't send codes on this site.
	 *
	 * @return Otp_Adapter
	 */
	public function otp() {
		return $this->service(
			'otp',
			function () {
				$adapters = $this->otp_adapters();
				$adapter  = $adapters[ $this->otp_choice()['id'] ];
				/**
				 * Filters the one-time code provider.
				 *
				 * @param Otp_Adapter $adapter Adapter.
				 */
				return apply_filters( 'yallapp_otp_adapter', $adapter );
			}
		);
	}

	/**
	 * Which provider sends codes, and whether it replaces the saved choice (see Adapter_Choice::resolve()).
	 *
	 * @return array{id: string, saved: string, fallback: bool, available: bool}
	 */
	public function otp_choice() {
		$available = array();
		foreach ( $this->otp_adapters() as $id => $adapter ) {
			$available[ $id ] = $adapter->is_available();
		}
		return Adapter_Choice::resolve( (string) $this->settings()->get( 'otp_provider' ), $available );
	}

	/**
	 * Every code provider, by ID.
	 *
	 * @return array<string, Otp_Adapter>
	 */
	public function otp_adapters() {
		return $this->service(
			'otp_adapters',
			function () {
				return array(
					Adapter_Choice::YALLAPP => new Yallapp_Adapter( $this->license() ),
					Adapter_Choice::DIGITS  => new Digits_Adapter(),
					Adapter_Choice::DEV     => new Dev_Adapter(),
				);
			}
		);
	}

	/**
	 * Devices.
	 *
	 * @return Devices
	 */
	public function devices() {
		return $this->service(
			'devices',
			function () {
				return new Devices( $this->settings() );
			}
		);
	}

	/**
	 * Tokens.
	 *
	 * @return Tokens
	 */
	public function tokens() {
		return $this->service(
			'tokens',
			function () {
				return new Tokens( $this->settings(), $this->devices() );
			}
		);
	}

	/**
	 * Bearer-token authentication.
	 *
	 * @return Request_Auth
	 */
	public function request_auth() {
		return $this->service(
			'request_auth',
			function () {
				return new Request_Auth( $this->tokens() );
			}
		);
	}

	/**
	 * Sign-in flow.
	 *
	 * @return Sign_In
	 */
	public function sign_in() {
		return $this->service(
			'sign_in',
			function () {
				// Email codes: development codes too where phone codes use them (a local site without a license).
				$email_codes = new Email_Codes( $this->license(), Adapter_Choice::DEV === $this->otp_choice()['id'] );
				return new Sign_In( $this->settings(), $this->otp(), $this->devices(), $this->tokens(), $this->license(), $email_codes );
			}
		);
	}

	/**
	 * Signed video links.
	 *
	 * @return Media
	 */
	public function media() {
		return $this->service(
			'media',
			function () {
				return new Media( $this->settings() );
			}
		);
	}

	/**
	 * 51 Videos from the app's Yallapp Media library.
	 *
	 * @return Content\Yallapp_Media
	 */
	public function yallapp_media() {
		return $this->service(
			'yallapp_media',
			function () {
				return new Content\Yallapp_Media( $this->license() );
			}
		);
	}

	/**
	 * 45 Lessons saved for offline viewing.
	 *
	 * @return Content\Downloads
	 */
	public function downloads() {
		return $this->service(
			'downloads',
			function () {
				return new Content\Downloads( $this->settings(), $this->license(), $this->media() );
			}
		);
	}

	/**
	 * Lesson renderer.
	 *
	 * @return Lesson_Renderer
	 */
	public function lesson_renderer() {
		return $this->service(
			'lesson_renderer',
			function () {
				return new Lesson_Renderer( $this->settings(), $this->media() );
			}
		);
	}

	/**
	 * The site's posts as articles (News & blog apps).
	 *
	 * @return News\Articles
	 */
	public function articles() {
		return $this->service(
			'articles',
			function () {
				// 242.9 With the articles written in the Yallapp dashboard.
				return new News\Articles( $this->settings(), $this->lesson_renderer(), new News\Site_Articles( $this->license() ) );
			}
		);
	}

	/**
	 * One-time sign-in links.
	 *
	 * @return Magic_Links
	 */
	public function magic_links() {
		return $this->service(
			'magic_links',
			static function () {
				return new Magic_Links();
			}
		);
	}

	/**
	 * Push notifications.
	 *
	 * @return Push\Push_Service
	 */
	public function push() {
		return $this->service(
			'push',
			function () {
				return new Push\Push_Service( $this );
			}
		);
	}

	/**
	 * Notifications inbox.
	 *
	 * @return Push\Inbox
	 */
	public function inbox() {
		return $this->service(
			'inbox',
			static function () {
				return new Push\Inbox();
			}
		);
	}

	/**
	 * The store's cart and checkout hand-off.
	 *
	 * @return Store\Checkout
	 */
	public function store_checkout() {
		return $this->service(
			'store_checkout',
			function () {
				return new Store\Checkout( $this->settings(), $this->store_extras(), new Store\In_App_Payment( $this->license() ) );
			}
		);
	}

	/**
	 * 131 The flower shop's extras of a WooCommerce store.
	 *
	 * @return Store\Store_Extras
	 */
	public function store_extras() {
		return $this->service(
			'store_extras',
			function () {
				return new Store\Store_Extras(
					$this->settings(),
					function () {
						return $this->license()->status();
					}
				);
			}
		);
	}

	/**
	 * License client.
	 *
	 * @return License\License_Client
	 */
	public function license() {
		return $this->service(
			'license',
			function () {
				return new License\License_Client( $this->settings(), $this->detector() );
			}
		);
	}

	/**
	 * The app layout from the platform.
	 *
	 * @return Pages\Layout_Client
	 */
	public function layout_client() {
		return $this->service(
			'layout_client',
			function () {
				return new Pages\Layout_Client( $this->settings(), $this->license() );
			}
		);
	}

	/**
	 * The app's pages, tabs, look and languages.
	 *
	 * @return Pages\Pages
	 */
	public function pages() {
		return $this->service(
			'pages',
			function () {
				return new Pages\Pages( $this );
			}
		);
	}

	/**
	 * Creates a service once.
	 *
	 * @param string   $name    Service name.
	 * @param callable $factory Factory.
	 * @return mixed
	 */
	private function service( $name, callable $factory ) {
		if ( ! isset( $this->services[ $name ] ) ) {
			$this->services[ $name ] = $factory();
		}
		return $this->services[ $name ];
	}
}
