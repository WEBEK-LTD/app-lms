<?php
/**
 * The notification bell (unread count and a dropdown of the latest ones) for the
 * student dashboard, the learning page, the Yalla theme header and Yalla Admin,
 * the full list (dashboard › Notifications, Yalla Admin › Notifications), and
 * the REST API behind them:
 *
 *   GET  /yalla-lms/v1/notifications?page=&per_page=&unread=1  { items, total, unread }
 *   POST /yalla-lms/v1/notifications/read  { ids: [..] } or { all: 1 }  { unread }
 *   POST /yalla-lms/v1/push/subscribe      { endpoint, keys: { p256dh, auth } }
 *   POST /yalla-lms/v1/push/unsubscribe    { endpoint }
 *
 * @package YallaLMS
 */

namespace YallaLMS\Notifications;

use WP_Error;
use WP_REST_Request;
use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Bell {

	const NS = 'yalla-lms/v1';

	/** Icons the list can show (names from includes/icons.php). */
	const ICONS = array( 'bell', 'book-open', 'trophy', 'clipboard-check', 'notebook-pen', 'award', 'megaphone', 'messages-square', 'receipt', 'repeat', 'calendar-days', 'video', 'lock', 'check', 'wallet', 'user-plus', 'graduation-cap' );

	public function register() {
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'enqueue' ), 30 );
		add_action( 'admin_enqueue_scripts', array( $this, 'admin_assets' ), 30 );
	}

	/** Whether the current person sees a bell. */
	public static function visible() {
		return is_user_logged_in() && Center::onsite_on();
	}

	/* ----------------------------------------------------------------- REST */

	public function routes() {
		$in = function () {
			return is_user_logged_in();
		};
		register_rest_route(
			self::NS,
			'/notifications',
			array(
				'methods'             => 'GET',
				'permission_callback' => $in,
				'callback'            => function ( WP_REST_Request $r ) {
					return Store::page( get_current_user_id(), max( 1, (int) $r['page'] ), min( 50, max( 1, (int) ( $r['per_page'] ? $r['per_page'] : 10 ) ) ), ! empty( $r['unread'] ) );
				},
			)
		);
		register_rest_route(
			self::NS,
			'/notifications/read',
			array(
				'methods'             => 'POST',
				'permission_callback' => $in,
				'callback'            => function ( WP_REST_Request $r ) {
					$uid = get_current_user_id();
					Store::mark_read( $uid, ! empty( $r['all'] ) ? null : (array) $r['ids'] );
					return array( 'unread' => Store::unread( $uid ) );
				},
			)
		);
		register_rest_route(
			self::NS,
			'/push/subscribe',
			array(
				'methods'             => 'POST',
				'permission_callback' => $in,
				'callback'            => array( $this, 'subscribe' ),
			)
		);
		register_rest_route(
			self::NS,
			'/push/unsubscribe',
			array(
				'methods'             => 'POST',
				'permission_callback' => $in,
				'callback'            => function ( WP_REST_Request $r ) {
					Store::unsubscribe( get_current_user_id(), (string) $r['endpoint'] );
					return array( 'ok' => true );
				},
			)
		);
	}

	public function subscribe( WP_REST_Request $r ) {
		if ( ! Web_Push::on() ) {
			return new WP_Error( 'off', __( 'Browser notifications are off on this site.', 'yalla-lms' ), array( 'status' => 403 ) );
		}
		$endpoint = esc_url_raw( (string) $r['endpoint'], array( 'https' ) );
		$keys     = (array) $r['keys'];
		$p256dh   = isset( $keys['p256dh'] ) ? preg_replace( '/[^A-Za-z0-9_-]/', '', (string) $keys['p256dh'] ) : '';
		$auth     = isset( $keys['auth'] ) ? preg_replace( '/[^A-Za-z0-9_-]/', '', (string) $keys['auth'] ) : '';
		if ( ! Web_Push::allowed_endpoint( $endpoint ) || 65 !== strlen( Push_Crypto::b64u_decode( $p256dh ) ) || strlen( Push_Crypto::b64u_decode( $auth ) ) < 16 ) {
			return new WP_Error( 'bad', __( 'This browser’s notification details could not be read. Try again.', 'yalla-lms' ), array( 'status' => 400 ) );
		}
		$agent = isset( $_SERVER['HTTP_USER_AGENT'] ) ? sanitize_text_field( wp_unslash( $_SERVER['HTTP_USER_AGENT'] ) ) : '';
		Store::subscribe( get_current_user_id(), $endpoint, $p256dh, $auth, $agent );
		return array(
			'ok'      => true,
			'message' => __( 'Browser notifications are on for this device.', 'yalla-lms' ),
		);
	}

	/* --------------------------------------------------------------- assets */

	/** Front end: the bell script and styles for signed-in people. */
	public static function enqueue() {
		if ( ! self::visible() && ! ( is_user_logged_in() && Web_Push::on() ) ) {
			return;
		}
		wp_enqueue_style( 'yalla-notify', UI::asset( 'css/notify.css' ), array(), YALLA_LMS_VERSION );
		wp_enqueue_script( 'yalla-notify', UI::asset( 'js/notify.js' ), array(), YALLA_LMS_VERSION, true );
		wp_localize_script( 'yalla-notify', 'yallaNotify', self::config() );
	}

	public function admin_assets() {
		if ( ! isset( $_GET['page'] ) || 'yalla' !== $_GET['page'] ) { // phpcs:ignore WordPress.Security.NonceVerification
			return;
		}
		self::enqueue();
	}

	/** Script settings: no secrets (the VAPID key is public by design). */
	public static function config() {
		$paths = array();
		$all   = require YALLA_LMS_DIR . 'includes/icons.php';
		foreach ( self::ICONS as $name ) {
			if ( isset( $all[ $name ] ) && preg_match( '/ d="([^"]+)"/', $all[ $name ], $m ) ) {
				$paths[ $name ] = $m[1];
			}
		}
		return array(
			'rest'  => esc_url_raw( rest_url( self::NS . '/' ) ),
			'nonce' => wp_create_nonce( 'wp_rest' ),
			'list'  => self::list_url(),
			'push'  => Web_Push::on() ? array(
				'key' => Web_Push::public_key(),
				'sw'  => Web_Push::sw_url(),
			) : null,
			'icons' => $paths,
			'i18n'  => array(
				'empty'      => __( 'No notifications yet.', 'yalla-lms' ),
				'failed'     => __( 'Could not load notifications.', 'yalla-lms' ),
				/* translators: %d: unread notifications */
				'unread'     => __( 'Notifications, %d unread', 'yalla-lms' ),
				'title'      => __( 'Notifications', 'yalla-lms' ),
				'pushOn'     => __( 'Browser notifications are on for this device.', 'yalla-lms' ),
				'pushOff'    => __( 'Browser notifications are off for this device.', 'yalla-lms' ),
				'pushDenied' => __( 'Your browser blocks notifications from this site. Allow them in the browser’s site settings, then try again.', 'yalla-lms' ),
				'pushNone'   => __( 'This browser can’t receive notifications.', 'yalla-lms' ),
				'pushFail'   => __( 'Your browser couldn’t turn on notifications. Try again later, or in another browser.', 'yalla-lms' ),
				'turnOn'     => __( 'Turn on browser notifications', 'yalla-lms' ),
				'turnOff'    => __( 'Turn off browser notifications', 'yalla-lms' ),
			),
		);
	}

	/** The full list: Yalla Admin for staff inside it, the student dashboard for everyone else. */
	public static function list_url() {
		if ( is_admin() && class_exists( '\YallaLMS\Admin\Yalla_Admin' ) ) {
			return \YallaLMS\Admin\Yalla_Admin::url( 'notifications' );
		}
		return \YallaLMS\Courses\Dashboard::url( 'notifications' );
	}

	/* ----------------------------------------------------------------- HTML */

	/**
	 * The bell button and its dropdown.
	 *
	 * @param string $btn_class Button classes of the surrounding header.
	 * @param int    $size      Icon size.
	 * @return string
	 */
	public static function html( $btn_class = '', $size = 18 ) {
		if ( ! self::visible() ) {
			return '';
		}
		self::enqueue();
		$n = Store::unread( get_current_user_id() );
		/* translators: %d: unread notifications */
		$label = sprintf( __( 'Notifications, %d unread', 'yalla-lms' ), $n );
		return '<div class="yl-bell" data-yl-bell>'
			. '<button class="yl-bell-btn ' . esc_attr( $btn_class ) . '" type="button" aria-haspopup="dialog" aria-expanded="false" aria-label="' . esc_attr( $label ) . '" data-yl-bell-btn>' . UI::icon( 'bell', $size ) . '<span class="yl-bell-n" data-yl-bell-n' . ( $n ? '' : ' hidden' ) . '>' . (int) min( 99, $n ) . '</span></button>'
			. '<div class="yl-bell-pop" role="dialog" aria-label="' . esc_attr__( 'Notifications', 'yalla-lms' ) . '" hidden data-yl-bell-pop>'
			. '<div class="yl-bell-hd"><b>' . esc_html__( 'Notifications', 'yalla-lms' ) . '</b><button type="button" class="yl-bell-link" data-yl-bell-all>' . esc_html__( 'Mark all as read', 'yalla-lms' ) . '</button></div>'
			. '<ul class="yl-bell-list" data-yl-bell-list aria-live="polite"></ul>'
			. '<a class="yl-bell-foot" href="' . esc_url( self::list_url() ) . '">' . esc_html__( 'See all notifications', 'yalla-lms' ) . '</a>'
			. '</div></div>';
	}

	/** Echoes the bell. */
	public static function e_html( $btn_class = '', $size = 18 ) {
		echo self::html( $btn_class, $size ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in html().
	}

	/** The opt-in button for browser notifications (never asks on page load). */
	public static function push_button() {
		if ( ! Web_Push::on() || ! is_user_logged_in() ) {
			return '';
		}
		self::enqueue();
		return '<div class="yl-push-opt" data-yl-push><button class="yl-lbtn" type="button" data-yl-push-btn hidden>' . UI::icon( 'bell-ring', 16 ) . '<span data-yl-push-label>' . esc_html__( 'Turn on browser notifications', 'yalla-lms' ) . '</span></button><span class="yl-push-msg" data-yl-push-msg role="status"></span></div>';
	}
}
