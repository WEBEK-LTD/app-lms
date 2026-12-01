<?php
/**
 * The Yalla LMS sign-in page. On by default: it replaces the WordPress and theme
 * sign-in everywhere unless turned off in Settings › Login & Registration.
 *
 * Pages: Settings › Login & Registration › Login Page (the same value as the
 * option yalla_lms_login_page_id), and Settings › Advanced › Student and
 * Instructor Registration Page. Each shows the sign-in card through the
 * [yalla_login] shortcode or the "Yalla LMS sign-in" block:
 *
 *   [yalla_login]                              sign in first
 *   [yalla_login tab="register"]               create account first
 *   [yalla_login tab="register" as="instructor"] sign-up + "become an instructor" in one step
 *
 * A page that holds only the card gets the full-screen sign-in layout.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Auth;

use YallaLMS\Core\Settings;
use YallaLMS\UI;

defined( 'ABSPATH' ) || exit;

final class Login_Page {

	const OPTION_PAGE = 'yalla_lms_login_page_id';
	const BLOCK       = 'yalla-lms/login';

	/** @var Settings */
	private $settings;

	/** @var Auth_Service */
	private $auth;

	/** @var array Card options of the page being shown: tab, as. */
	private $card = array();

	public function __construct( Settings $settings, Auth_Service $auth ) {
		$this->settings = $settings;
		$this->auth     = $auth;
	}

	public function register() {
		add_shortcode( 'yalla_login', array( $this, 'shortcode' ) );
		add_action( 'init', array( $this, 'register_block' ) );
		add_action( 'template_redirect', array( $this, 'force_sign_in' ), 5 );
		add_action( 'yalla_lms_settings_saved', array( $this, 'settings_saved' ) );
		add_action( 'init', array( $this, 'ensure_registration_pages' ), 20 );
		add_action( 'admin_post_yalla_apply_teach', array( __CLASS__, 'handle_apply' ) );
		if ( ! $this->settings->enabled( 'login.use_the_yalla_lms_login_and_registration_page' ) ) {
			return;
		}
		add_action( 'init', array( $this, 'ensure_page' ) );
		add_filter( 'template_include', array( $this, 'template' ), 99 );
		add_action( 'login_init', array( $this, 'redirect_wp_login' ) );
		add_filter( 'login_url', array( $this, 'login_url' ), 10, 3 );
		add_filter( 'register_url', array( $this, 'register_url' ) );
		add_filter( 'lostpassword_url', array( $this, 'lostpassword_url' ), 10, 2 );
		add_action( 'template_redirect', array( $this, 'confirm_gate' ), 6 );
		add_action( 'woocommerce_checkout_process', array( $this, 'confirm_gate_checkout' ) );
	}

	/**
	 * Settings › Also Ask for a Code Before › Checkout: signed-in students confirm
	 * with a code before the checkout page. (Proctored exams have their own
	 * WhatsApp check in Settings › Exams.)
	 */
	public function confirm_gate() {
		if ( ! is_user_logged_in() ) {
			return;
		}
		if ( function_exists( 'is_checkout' ) && is_checkout() && ! is_wc_endpoint_url( 'order-received' ) && $this->auth->needs_confirm( 'Checkout' ) ) {
			wp_safe_redirect( $this->auth->confirm_url( home_url( add_query_arg( array() ) ) ) );
			exit;
		}
	}

	/** Classic checkout form posted without the code (e.g. the page stayed open past 30 minutes). */
	public function confirm_gate_checkout() {
		if ( $this->auth->needs_confirm( 'Checkout' ) && function_exists( 'wc_add_notice' ) ) {
			/* translators: %s: link */
			wc_add_notice( sprintf( __( 'For your security, confirm it’s you before paying: %s', 'yalla-lms' ), esc_url( $this->auth->confirm_url( wc_get_checkout_url() ) ) ), 'error' );
		}
	}

	public static function page_id() {
		return (int) get_option( self::OPTION_PAGE, 0 );
	}

	public static function url( array $args = array() ) {
		$id  = self::page_id();
		$url = $id && 'publish' === get_post_status( $id ) ? get_permalink( $id ) : home_url( '/sign-in/' );
		return $args ? add_query_arg( $args, $url ) : $url;
	}

	/** A registration page (Settings › Advanced), or ''. */
	public static function registration_url( $who = 'student' ) {
		$id = (int) yalla_lms()->settings()->get( 'instructor' === $who ? 'advanced.instructor_registration_page' : 'advanced.student_registration_page', 0 );
		return $id && 'publish' === get_post_status( $id ) ? (string) get_permalink( $id ) : '';
	}

	/** Whether a page shows the sign-in card (shortcode or block). */
	public static function has_card( $content ) {
		return has_shortcode( (string) $content, 'yalla_login' ) || false !== strpos( (string) $content, '<!-- wp:' . self::BLOCK );
	}

	/**
	 * The card options a page asks for, read from its shortcode or block.
	 *
	 * @param string $content Page content.
	 * @return array { tab, as }
	 */
	public static function card_args( $content ) {
		$content = (string) $content;
		if ( preg_match( '/\[yalla_login([^\]]*)\]/', $content, $m ) ) {
			$a = shortcode_parse_atts( $m[1] );
			return self::clean_args( is_array( $a ) ? $a : array() );
		}
		if ( preg_match( '/<!-- wp:' . preg_quote( self::BLOCK, '/' ) . '\s*(\{.*?\})?\s*\/?-->/', $content, $m ) ) {
			$a = isset( $m[1] ) ? json_decode( $m[1], true ) : array();
			return self::clean_args( is_array( $a ) ? $a : array() );
		}
		return self::clean_args( array() );
	}

	public static function clean_args( array $a ) {
		return array(
			'tab' => isset( $a['tab'] ) && 'register' === $a['tab'] ? 'register' : '',
			'as'  => isset( $a['as'] ) && 'instructor' === $a['as'] ? 'instructor' : '',
		);
	}

	/** Whether a page holds nothing but the card: it then gets the full-screen layout. */
	public static function only_card( $content ) {
		$rest = preg_replace( array( '/\[yalla_login[^\]]*\]/', '/<!-- wp:' . preg_quote( self::BLOCK, '/' ) . '.*?\/?-->/s', '/<!--.*?-->/s' ), '', (string) $content );
		return self::has_card( $content ) && '' === trim( wp_strip_all_tags( (string) $rest ) );
	}

	/** Finds a published page that already shows the card, or makes "Sign in". */
	public function ensure_page() {
		$id = self::page_id();
		if ( $id && 'publish' === get_post_status( $id ) ) {
			return;
		}
		$found = get_posts(
			array(
				'post_type'      => 'page',
				'post_status'    => 'publish',
				'name'           => 'sign-in',
				'posts_per_page' => 1,
				'fields'         => 'ids',
			)
		);
		if ( $found && self::has_card( get_post_field( 'post_content', $found[0] ) ) ) {
			update_option( self::OPTION_PAGE, (int) $found[0] );
			return;
		}
		$id = wp_insert_post(
			array(
				'post_type'    => 'page',
				'post_status'  => 'publish',
				'post_title'   => __( 'Sign in', 'yalla-lms' ),
				'post_name'    => 'sign-in',
				'post_content' => '[yalla_login]',
			)
		);
		if ( $id && ! is_wp_error( $id ) ) {
			update_option( self::OPTION_PAGE, $id );
		}
	}

	/**
	 * Makes the Student and Instructor Registration pages once (Settings ›
	 * Advanced). Clearing a setting afterwards is respected: they are not made again.
	 */
	public function ensure_registration_pages() {
		if ( get_option( 'yalla_lms_reg_pages_made' ) || ! current_user_can( 'manage_options' ) ) {
			return;
		}
		update_option( 'yalla_lms_reg_pages_made', 1, false );
		$pages = array(
			'advanced.student_registration_page'    => array( __( 'Student Registration', 'yalla-lms' ), 'student-registration', '[yalla_login tab="register"]' ),
			'advanced.instructor_registration_page' => array( __( 'Instructor Registration', 'yalla-lms' ), 'instructor-registration', '[yalla_login tab="register" as="instructor"]' ),
		);
		$save  = array();
		foreach ( $pages as $key => $p ) {
			if ( (int) $this->settings->get( $key, 0 ) ) {
				continue;
			}
			$id = wp_insert_post(
				array(
					'post_type'    => 'page',
					'post_status'  => 'publish',
					'post_title'   => $p[0],
					'post_name'    => $p[1],
					'post_content' => $p[2],
				)
			);
			if ( $id && ! is_wp_error( $id ) ) {
				$save[ $key ] = (int) $id;
			}
		}
		if ( $save ) {
			$this->settings->update( $save );
		}
	}

	/**
	 * Settings saved: a page chosen for the card that doesn't show it yet gets the
	 * shortcode added at the end; "Proctored exams" is kept in step with Exams.
	 *
	 * @param string $tab Tab.
	 */
	public function settings_saved( $tab ) {
		$want = array();
		if ( 'login' === $tab ) {
			$want[ self::page_id() ] = '[yalla_login]';
		}
		if ( 'advanced' === $tab ) {
			$want[ (int) $this->settings->get( 'advanced.student_registration_page', 0 ) ]    = '[yalla_login tab="register"]';
			$want[ (int) $this->settings->get( 'advanced.instructor_registration_page', 0 ) ] = '[yalla_login tab="register" as="instructor"]';
		}
		foreach ( $want as $id => $code ) {
			if ( ! $id || 'page' !== get_post_type( $id ) ) {
				continue;
			}
			$content = (string) get_post_field( 'post_content', $id );
			if ( ! self::has_card( $content ) ) {
				wp_update_post(
					array(
						'ID'           => $id,
						'post_content' => trim( $content . "\n\n" . $code ),
					)
				);
			}
		}
		// Settings › Also Ask for a Code Before › Proctored exams = Exams › Verify Identity by WhatsApp.
		$asks  = (array) $this->settings->get( 'login.also_ask_for_a_code_before', array() );
		$exams = $this->settings->enabled( 'exams.verify_identity_by_whatsapp_before_proctored_exams' );
		if ( 'login' === $tab ) {
			$this->settings->update( array( 'exams.verify_identity_by_whatsapp_before_proctored_exams' => in_array( 'Proctored exams', $asks, true ) ) );
		} elseif ( 'exams' === $tab && in_array( 'Proctored exams', $asks, true ) !== $exams ) {
			$asks = $exams ? array_values( array_unique( array_merge( $asks, array( 'Proctored exams' ) ) ) ) : array_values( array_diff( $asks, array( 'Proctored exams' ) ) );
			$this->settings->update( array( 'login.also_ask_for_a_code_before' => $asks ) );
		}
	}

	public function login_url( $url, $redirect, $force ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- the login_url filter's arguments.
		if ( did_action( 'login_init' ) && ! empty( $_REQUEST['wp'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
			return $url;
		}
		return self::url( $redirect ? array( 'redirect_to' => rawurlencode( $redirect ) ) : array() );
	}

	public function register_url() {
		$page = self::registration_url( 'student' );
		return $page ? $page : self::url( array( 'tab' => 'register' ) );
	}

	public function lostpassword_url( $url, $redirect ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- the lostpassword_url filter's arguments.
		return self::url( array( 'tab' => 'reset' ) );
	}

	/** GET wp-login.php → our page. Posts, logout, admin “?wp=1” and interim logins keep working. */
	public function redirect_wp_login() {
		// phpcs:disable WordPress.Security.NonceVerification
		$action = isset( $_REQUEST['action'] ) ? sanitize_key( $_REQUEST['action'] ) : 'login';
		if ( 'GET' !== ( isset( $_SERVER['REQUEST_METHOD'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REQUEST_METHOD'] ) ) : 'GET' ) || ! empty( $_REQUEST['wp'] ) || ! empty( $_REQUEST['interim-login'] ) ) {
			return;
		}
		if ( ! in_array( $action, array( 'login', 'register', 'lostpassword', 'retrievepassword' ), true ) ) {
			return;
		}
		$args = array();
		if ( ! empty( $_GET['redirect_to'] ) ) {
			$args['redirect_to'] = rawurlencode( esc_url_raw( wp_unslash( $_GET['redirect_to'] ) ) );
		}
		if ( 'register' === $action ) {
			$args['tab'] = 'register';
		} elseif ( 'login' !== $action ) {
			$args['tab'] = 'reset';
		}
		// phpcs:enable
		wp_safe_redirect( 'register' === $action && self::registration_url() ? self::registration_url() : self::url( $args ) );
		exit;
	}

	/** Settings › Login & Registration › Who Must Sign In. */
	public static function mode() {
		$m = (string) yalla_lms()->settings()->get( 'login.who_must_sign_in', 'Course content only' );
		return in_array( $m, array( 'Whole site', 'Course content only', 'Nobody' ), true ) ? $m : 'Course content only';
	}

	/**
	 * Who Must Sign In = Nobody: lessons of free courses (and previews) open
	 * without an account. Paid courses still need one.
	 *
	 * @param int $course_id Course.
	 * @return bool
	 */
	public static function guest_can_learn( $course_id ) {
		return 'Nobody' === self::mode() && class_exists( '\\YallaLMS\\Courses\\Course' ) && \YallaLMS\Courses\Course::is_free( (int) $course_id );
	}

	/** Previews open without an account only when Who Must Sign In = Nobody. */
	public static function guest_can_preview() {
		return 'Nobody' === self::mode();
	}

	/** Settings › Who Must Sign In = Whole site. ("Course content only" and "Nobody" are applied by the course pages.) */
	public function force_sign_in() {
		if ( 'Whole site' !== self::mode() || is_user_logged_in() ) {
			return;
		}
		if ( is_page( self::page_id() ) || is_feed() || is_robots() ) {
			return;
		}
		$open = array_filter(
			array(
				(int) get_option( 'wp_page_for_privacy_policy' ),
				(int) $this->settings->get( 'general.terms_and_conditions_page', 0 ),
				(int) get_option( 'yalla_lms_delete_page_id', 0 ),
				(int) $this->settings->get( 'advanced.student_registration_page', 0 ),
				(int) $this->settings->get( 'advanced.instructor_registration_page', 0 ),
			)
		);
		if ( $open && is_page( $open ) ) {
			return;
		}
		wp_safe_redirect( wp_login_url( home_url( add_query_arg( array() ) ) ) );
		exit;
	}

	/** Pages that show the card: the sign-in page and the two registration pages. */
	private function card_pages() {
		return array_filter(
			array(
				self::page_id(),
				(int) $this->settings->get( 'advanced.student_registration_page', 0 ),
				(int) $this->settings->get( 'advanced.instructor_registration_page', 0 ),
			)
		);
	}

	/** The card pages use their own full-screen layout, whatever the theme, when they hold only the card. */
	public function template( $template ) {
		$id = get_queried_object_id();
		if ( ! $id || ! is_page() || ! in_array( $id, $this->card_pages(), true ) ) {
			return $template;
		}
		$content = (string) get_post_field( 'post_content', $id );
		$tab     = isset( $_GET['tab'] ) ? sanitize_key( $_GET['tab'] ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
		$args    = self::card_args( $content );
		if ( is_user_logged_in() && 'confirm' !== $tab && 'instructor' !== $args['as'] ) {
			$to = isset( $_GET['redirect_to'] ) ? wp_validate_redirect( esc_url_raw( wp_unslash( $_GET['redirect_to'] ) ), '' ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
			wp_safe_redirect( $to ? $to : $this->auth->redirect_for( wp_get_current_user() ) );
			exit;
		}
		$this->remember_last_page();
		if ( self::only_card( $content ) || ( self::page_id() === $id && ! self::has_card( $content ) ) ) {
			$this->card = $args;
			return YALLA_LMS_DIR . 'templates/auth/page.php';
		}
		return $template;
	}

	/**
	 * Settings › After Sign-in Go To = Last visited page: keep the page the
	 * student came from (same site, not the sign-in page) for ten minutes.
	 */
	private function remember_last_page() {
		if ( 'Last visited page' !== $this->settings->get( 'login.after_sign_in_go_to' ) || headers_sent() ) {
			return;
		}
		$from = wp_get_raw_referer();
		$from = $from ? wp_validate_redirect( esc_url_raw( $from ), '' ) : '';
		if ( ! $from || false !== strpos( $from, (string) wp_parse_url( self::url(), PHP_URL_PATH ) ) || false !== strpos( $from, 'wp-login.php' ) ) {
			return;
		}
		setcookie( 'yalla_last_page', $from, time() + 10 * MINUTE_IN_SECONDS, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), true );
	}

	/**
	 * [yalla_login tab="register" as="instructor"].
	 *
	 * @param array|string $atts Attributes.
	 * @return string
	 */
	public function shortcode( $atts = array() ) {
		$args = self::clean_args( is_array( $atts ) ? $atts : array() );
		ob_start();
		if ( is_user_logged_in() && 'instructor' === $args['as'] ) {
			$this->render_apply();
		} elseif ( is_user_logged_in() && ! isset( $_GET['tab'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
			$this->render_signed_in();
		} else {
			$this->render_card( $args );
		}
		return ob_get_clean();
	}

	/** The block: the same card, with the "open first" and "instructor" choices. */
	public function register_block() {
		if ( ! function_exists( 'register_block_type' ) ) {
			return;
		}
		wp_register_script( 'yalla-login-block', UI::asset( 'js/login-block.js' ), array( 'wp-blocks', 'wp-element', 'wp-components', 'wp-block-editor', 'wp-i18n' ), YALLA_LMS_VERSION, true );
		wp_localize_script(
			'yalla-login-block',
			'yallaLoginBlock',
			array(
				'title'      => __( 'Yalla LMS sign-in', 'yalla-lms' ),
				'desc'       => __( 'The sign-in and create-account card.', 'yalla-lms' ),
				'open'       => __( 'Open first', 'yalla-lms' ),
				'signIn'     => __( 'Sign in', 'yalla-lms' ),
				'register'   => __( 'Create account', 'yalla-lms' ),
				'instructor' => __( 'Also apply to teach (instructor sign-up)', 'yalla-lms' ),
				'preview'    => __( 'The sign-in card shows here on the site.', 'yalla-lms' ),
			)
		);
		register_block_type(
			self::BLOCK,
			array(
				'api_version'     => 2,
				'title'           => __( 'Yalla LMS sign-in', 'yalla-lms' ),
				'category'        => 'widgets',
				'icon'            => 'lock',
				'editor_script'   => 'yalla-login-block',
				'attributes'      => array(
					'tab' => array(
						'type'    => 'string',
						'default' => '',
					),
					'as'  => array(
						'type'    => 'string',
						'default' => '',
					),
				),
				'render_callback' => array( $this, 'shortcode' ),
			)
		);
	}

	/** Signed in, on a page with the card: say so instead of a form. */
	private function render_signed_in() {
		echo '<div class="yl-signed-in"><p>' . esc_html__( 'You’re signed in.', 'yalla-lms' ) . ' <a href="' . esc_url( $this->auth->redirect_for( wp_get_current_user() ) ) . '">' . esc_html__( 'Continue', 'yalla-lms' ) . '</a></p></div>';
	}

	/** Instructor Registration Page, signed in: the application on its own. */
	private function render_apply() {
		$this->assets();
		$uid    = get_current_user_id();
		$status = class_exists( '\\YallaLMS\\Courses\\Instructors' ) ? \YallaLMS\Courses\Instructors::status( $uid ) : '';
		echo '<div class="yl-card yl-apply">';
		if ( user_can( $uid, 'teach_yalla_lms' ) ) {
			echo '<h2 class="yl-h">' . esc_html__( 'You already teach on this site', 'yalla-lms' ) . '</h2><p class="yl-hint"><a href="' . esc_url( \YallaLMS\Courses\Dashboard::url() ) . '">' . esc_html__( 'Go to your dashboard', 'yalla-lms' ) . '</a></p>';
		} elseif ( 'pending' === $status ) {
			echo '<h2 class="yl-h">' . esc_html__( 'Application sent', 'yalla-lms' ) . '</h2><p class="yl-hint">' . esc_html__( 'We’ll email you when the team has looked at it.', 'yalla-lms' ) . '</p>';
		} else {
			echo '<h2 class="yl-h">' . esc_html__( 'Apply to teach', 'yalla-lms' ) . '</h2>';
			echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '"><input type="hidden" name="action" value="yalla_apply_teach">';
			wp_nonce_field( 'yalla_apply_teach' );
			echo '<div class="yl-fld"><label for="yl-note">' . esc_html__( 'What would you like to teach?', 'yalla-lms' ) . ' <span class="yl-opt">' . esc_html__( '(optional)', 'yalla-lms' ) . '</span></label><textarea id="yl-note" name="note" rows="4" class="yl-ta"></textarea></div>';
			echo '<button class="yl-primary" type="submit">' . esc_html__( 'Send application', 'yalla-lms' ) . '</button></form>';
		}
		echo '</div>';
	}

	/** admin-post.php?action=yalla_apply_teach (Instructor Registration Page, signed in). */
	public static function handle_apply() {
		check_admin_referer( 'yalla_apply_teach' );
		if ( ! is_user_logged_in() || ! class_exists( '\\YallaLMS\\Courses\\Instructors' ) ) {
			wp_die( esc_html__( 'Sign in to apply.', 'yalla-lms' ), 403 );
		}
		$res = \YallaLMS\Courses\Instructors::apply( get_current_user_id(), isset( $_POST['note'] ) ? sanitize_textarea_field( wp_unslash( $_POST['note'] ) ) : '' );
		if ( is_wp_error( $res ) ) {
			wp_die( esc_html( $res->get_error_message() ), 400 );
		}
		wp_safe_redirect( add_query_arg( 'yl_applied', $res, \YallaLMS\Courses\Dashboard::url() ) );
		exit;
	}

	public function assets() {
		\YallaLMS\Core\Design::enqueue_fonts();
		wp_enqueue_style( 'yalla-auth', UI::asset( 'css/auth.css' ), array(), YALLA_LMS_VERSION );
		Captcha::instance()->enqueue();
		wp_enqueue_script( 'yalla-auth', UI::asset( 'js/auth.js' ), array(), YALLA_LMS_VERSION, true );
		// phpcs:disable WordPress.Security.NonceVerification -- display only.
		$redirect = isset( $_GET['redirect_to'] ) ? wp_validate_redirect( esc_url_raw( wp_unslash( $_GET['redirect_to'] ) ), '' ) : '';
		$tab      = isset( $_GET['tab'] ) ? sanitize_key( $_GET['tab'] ) : '';
		$extra    = array();
		if ( 'twostep' === $tab && isset( $_GET['c'] ) ) {
			$view = get_transient( 'yalla_2fa_view_' . preg_replace( '/[^a-f0-9]/', '', sanitize_key( $_GET['c'] ) ) );
			if ( is_array( $view ) ) {
				$extra['twostep'] = array_intersect_key( $view, array_flip( array( 'challenge', 'channel', 'sent_to', 'resend_in', 'length' ) ) );
			}
		}
		if ( 'social' === $tab && isset( $_GET['token'] ) ) {
			$p = Social_Login::pending( sanitize_key( $_GET['token'] ) );
			if ( $p ) {
				$extra['socialNew'] = array_merge( $p, array( 'token' => sanitize_key( $_GET['token'] ) ) );
			}
		}
		if ( 'newpass' === $tab && isset( $_GET['key'], $_GET['login'] ) ) {
			$extra['resetKey'] = array(
				'key'   => sanitize_text_field( wp_unslash( $_GET['key'] ) ),
				'login' => sanitize_user( wp_unslash( $_GET['login'] ) ),
			);
		}
		if ( isset( $_GET['yl_social'] ) ) {
			list( $text, $ok ) = Social_Login::message( sanitize_key( $_GET['yl_social'] ) );
			if ( $text ) {
				$extra['notice'] = array(
					'text' => $text,
					'ok'   => $ok,
				);
			}
		}
		// phpcs:enable
		wp_localize_script(
			'yalla-auth',
			'yallaAuth',
			array_merge(
				$this->auth->public_config(),
				$extra,
				array(
					'rest'     => esc_url_raw( rest_url( Auth_Rest::NS . '/auth/' ) ),
					'social'   => esc_url_raw( rest_url( Auth_Rest::NS . '/social/' ) ),
					'nonce'    => wp_create_nonce( 'wp_rest' ),
					'redirect' => $redirect,
					'signedIn' => is_user_logged_in(),
					'i18n'     => array(
						'sendWa'     => __( 'Send code on WhatsApp', 'yalla-lms' ),
						'emailCode'  => __( 'Email code', 'yalla-lms' ),
						'hintWa'     => __( 'We’ll send a 6-digit code to this number on WhatsApp.', 'yalla-lms' ),
						/* translators: %d: number of digits */
						'hintEmail'  => sprintf( __( 'We’ll email you a %d-digit code.', 'yalla-lms' ), $this->auth->email_code_length() ),
						'needPhone'  => __( 'Enter your mobile number.', 'yalla-lms' ),
						'needEmail'  => __( 'Enter a valid email address.', 'yalla-lms' ),
						'notSentWa'  => __( 'We couldn’t send the code on WhatsApp to', 'yalla-lms' ),
						'confirmBtn' => __( 'Confirm', 'yalla-lms' ),
						'resetHint'  => __( 'Enter your email or number and we’ll send a code to reset your password.', 'yalla-lms' ),
						'linkHint'   => __( 'Enter your email or number and we’ll email you a link to choose a new password.', 'yalla-lms' ),
						'sendLink'   => __( 'Email me a reset link', 'yalla-lms' ),
						'sendEmail'  => __( 'Send code by email', 'yalla-lms' ),
						'signIn'     => __( 'Sign in', 'yalla-lms' ),
						'resendIn'   => __( 'Resend code in', 'yalla-lms' ),
						'resend'     => __( 'Resend code', 'yalla-lms' ),
						'sentWa'     => __( 'We sent a 6-digit code on WhatsApp to', 'yalla-lms' ),
						'sentEmail'  => __( 'We emailed a code to', 'yalla-lms' ),
						'emailMe'    => __( 'Email me the code instead', 'yalla-lms' ),
						'network'    => __( 'Couldn’t reach the site. Check your connection and try again.', 'yalla-lms' ),
						'agree'      => __( 'Please accept the terms to continue.', 'yalla-lms' ),
						'tick'       => __( 'Please tick the required boxes to continue.', 'yalla-lms' ),
						'working'    => __( 'Please wait…', 'yalla-lms' ),
						'saved'      => __( 'Password updated. Signing you in…', 'yalla-lms' ),
					),
				)
			)
		);
	}

	/**
	 * The card.
	 *
	 * @param array $args tab (register), as (instructor). Defaults: the page's own.
	 */
	public function render_card( array $args = array() ) {
		$args = $args ? self::clean_args( $args ) : ( $this->card ? $this->card : self::clean_args( array() ) );
		if ( is_user_logged_in() && 'instructor' === $args['as'] ) {
			$this->render_apply();
			return;
		}
		$this->assets();
		UI::template(
			'auth/card',
			array(
				'config'   => $this->auth->public_config(),
				'settings' => $this->settings,
				'args'     => $args,
			)
		);
	}
}
