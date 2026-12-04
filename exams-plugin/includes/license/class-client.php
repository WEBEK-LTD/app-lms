<?php
/**
 * Yallapp licence for Yalla Exams. Same platform and shapes as Yalla LMS's
 * licence client, with `product: yalla_exams`.
 *
 * - Activation code: YLMS-XXXX-XXXX-XXXX from yallapp.com.tr › Your account › Downloads and codes
 *   (one code per Yallapp account; Yallapp says which products it owns: yalla_exams, yalla_lms, yalla_theme).
 * - Checked every 12 hours; on network failure the last answer stands for 72 hours.
 * - The code is this plugin's own (options yalla_exams_license*): Yalla LMS keeps
 *   only the products it knows, so it can't record that its code owns this one.
 *
 * @package YallaExams
 */

namespace YallaExams\License;

use WP_Error;
use YallaExams\Core\Lms;
use YallaExams\Core\Rest;

defined( 'ABSPATH' ) || exit;

final class Client {

	const OPTION      = 'yalla_exams_license';
	const KEY_OPTION  = 'yalla_exams_license_key';
	const CHECK_HOOK  = 'yalla_exams_license_check';
	const GRACE       = 259200; // 72 hours.
	const DEFAULT_URL = 'https://yallapp.com.tr/api/v1';
	const PRODUCT     = 'yalla_exams';
	const KEY_PATTERN = '/^YLMS(-[A-Z0-9]{4}){3}$/';

	/** Set when an administrator released the code here: the Yalla LMS code is then not taken by itself. */
	const RELEASED_OPTION = 'yalla_exams_license_released';

	/** Code prefixes: Yallapp issues one YLMS code per account for every product. */
	const PREFIXES = array( 'YLMS' );

	/** Products a code can own (kept from Yallapp's answer). */
	const PRODUCTS = array( 'yalla_exams', 'yalla_lms', 'yalla_theme' );

	public function register() {
		add_action( self::CHECK_HOOK, array( $this, 'check' ) );
		add_action( 'rest_api_init', array( $this, 'routes' ) );
		add_action( 'admin_init', array( $this, 'maybe_rebind' ) );
		add_action( 'admin_init', array( $this, 'maybe_adopt_lms' ), 20 );
	}

	/**
	 * Nothing to type twice: with no code of its own and an active Yalla LMS
	 * code on this site, Yalla Exams tries that code (Yallapp says whether it
	 * includes Yalla Exams). At most once a day per code, and never after an
	 * administrator released Yalla Exams' code here.
	 */
	public function maybe_adopt_lms() {
		$lms = self::lms_key();
		if ( $this->has_key() || '' === $lms || get_option( self::RELEASED_OPTION ) || wp_doing_ajax() || ! current_user_can( 'manage_options' ) ) {
			return;
		}
		$tried = 'yalla_exams_lms_adopt_' . substr( md5( $lms ), 0, 12 );
		if ( get_transient( $tried ) || ! Lms::licence_active() ) {
			return;
		}
		set_transient( $tried, 1, DAY_IN_SECONDS );
		$this->activate( $lms );
	}

	/** POST /yalla-exams/v1/core/license/refresh — Yallapp asks the site to check now (signed with the key). */
	public function routes() {
		register_rest_route(
			Rest::NS,
			'/core/license/refresh',
			array(
				'methods'             => 'POST',
				'permission_callback' => '__return_true',
				'callback'            => array( $this, 'handle_refresh' ),
			)
		);
	}

	public function handle_refresh( \WP_REST_Request $request ) {
		$key  = $this->key();
		$ts   = (int) $request->get_header( 'x-yallapp-timestamp' );
		$sig  = (string) $request->get_header( 'x-yallapp-signature' );
		$want = hash_hmac( 'sha256', 'yalla-exams-refresh:' . $ts, $key );
		if ( '' === $key || abs( time() - $ts ) > 300 || ! hash_equals( $want, $sig ) ) {
			return new WP_Error( 'forbidden', 'Bad signature.', array( 'status' => 403 ) );
		}
		$last = (int) get_transient( 'yalla_exams_refresh_at' );
		if ( $last && time() - $last < 60 ) {
			return rest_ensure_response( array( 'queued' => true ) );
		}
		set_transient( 'yalla_exams_refresh_at', time(), 120 );
		wp_schedule_single_event( time(), self::CHECK_HOOK );
		return rest_ensure_response( array( 'queued' => true ) );
	}

	/** The Yallapp website (dashboard, connect page): the platform URL without its /api/v1 path. */
	public static function site_url() {
		return trailingslashit( (string) preg_replace( '#/api/v\d+$#', '', self::base_url() ) );
	}

	public static function base_url() {
		if ( defined( 'YALLA_EXAMS_PLATFORM_URL' ) ) {
			$url = (string) YALLA_EXAMS_PLATFORM_URL;
		} else {
			$url = defined( 'YALLA_LMS_PLATFORM_URL' ) ? (string) YALLA_LMS_PLATFORM_URL : self::DEFAULT_URL;
		}
		return untrailingslashit( $url );
	}

	/**
	 * Local development only: YALLA_EXAMS_DEV_LICENSE on a development
	 * environment whose address is a local one (localhost, 127.0.0.1, *.test,
	 * *.local, *.localhost). A public website can never switch the licence off.
	 */
	public static function dev_override() {
		return defined( 'YALLA_EXAMS_DEV_LICENSE' ) && YALLA_EXAMS_DEV_LICENSE
			&& function_exists( 'wp_get_environment_type' )
			&& in_array( wp_get_environment_type(), array( 'local', 'development' ), true )
			&& self::is_local_host( (string) wp_parse_url( home_url(), PHP_URL_HOST ) );
	}

	/**
	 * Whether an address is only reachable on the developer's own computer.
	 *
	 * @param string $host Host.
	 * @return bool
	 */
	public static function is_local_host( $host ) {
		$host = strtolower( trim( (string) $host, '[]' ) );
		return in_array( $host, array( 'localhost', '127.0.0.1', '::1' ), true ) || (bool) preg_match( '/\.(test|local|localhost)$/', $host );
	}

	public function key() {
		return (string) get_option( self::KEY_OPTION, '' );
	}

	/** The site's address as Yallapp knows it (without a language prefix). */
	public static function site_home() {
		return Lms::site_home();
	}

	/** Yalla LMS's code on this site ('' without one): offered as a shortcut on the activation screen. */
	public static function lms_key() {
		return (string) get_option( 'yalla_lms_license_key', '' );
	}

	public function has_key() {
		return '' !== $this->key();
	}

	/**
	 * Tidies a pasted code (case, spaces, dashes). The code itself is Yallapp's:
	 * it is never derived from or converted into another key here.
	 *
	 * @param string $key Pasted code.
	 * @return string YLMS-XXXX-XXXX-XXXX, or '' when it is not one.
	 */
	public static function normalize_key( $key ) {
		$key = strtoupper( preg_replace( '/[^A-Za-z0-9]/', '', (string) $key ) );
		if ( 16 !== strlen( $key ) || ! in_array( substr( $key, 0, 4 ), self::PREFIXES, true ) ) {
			return '';
		}
		return substr( $key, 0, 4 ) . '-' . implode( '-', str_split( substr( $key, 4 ), 4 ) );
	}

	public function status() {
		$stored = get_option( self::OPTION, array() );
		return array_merge(
			array(
				'status'     => 'none',
				'plan'       => null,
				'features'   => array(),
				'products'   => array(),
				'source'     => null,
				'expires_at' => null,
				'checked_at' => 0,
				'message'    => null,
				'site_url'   => '',
			),
			is_array( $stored ) ? $stored : array()
		);
	}

	/**
	 * active | grace | expired | suspended | invalid | none
	 */
	public function state() {
		if ( self::dev_override() ) {
			return 'active';
		}
		$status = $this->status();
		// Activated for another address (a copy of this site, or the site moved): closed here until Yallapp says
		// this address holds the code (the next check) or an administrator activates it here.
		if ( 'none' !== $status['status'] && '' !== (string) $status['site_url'] && ! self::same_site( (string) $status['site_url'], self::site_home() ) ) {
			return 'invalid';
		}
		$state = self::state_of( $status, time() );
		// A code that answers for this site but doesn't include Yalla Exams.
		if ( in_array( $state, array( 'active', 'grace' ), true ) && ! self::products_in( $status, self::PRODUCT, $this->key() ) ) {
			return 'invalid';
		}
		return $state;
	}

	/**
	 * Whether two addresses are the same website (scheme and a leading www. aside).
	 *
	 * @param string $a Address.
	 * @param string $b Address.
	 * @return bool
	 */
	public static function same_site( $a, $b ) {
		$norm = function ( $u ) {
			$host = strtolower( (string) wp_parse_url( (string) $u, PHP_URL_HOST ) );
			$host = 0 === strpos( $host, 'www.' ) ? substr( $host, 4 ) : $host;
			$port = wp_parse_url( (string) $u, PHP_URL_PORT );
			return $host . ( $port ? ':' . $port : '' ) . untrailingslashit( strtolower( (string) wp_parse_url( (string) $u, PHP_URL_PATH ) ) );
		};
		return $norm( $a ) === $norm( $b );
	}

	public static function state_of( array $status, $now ) {
		$s = isset( $status['status'] ) ? $status['status'] : 'none';
		if ( 'active' === $s && ! empty( $status['unreachable_since'] ) && $now - (int) $status['unreachable_since'] > self::GRACE ) {
			return 'expired';
		}
		if ( 'active' === $s && ! empty( $status['unreachable_since'] ) ) {
			return 'grace';
		}
		return in_array( $s, array( 'active', 'expired', 'suspended', 'invalid' ), true ) ? $s : 'none';
	}

	public function is_active() {
		return in_array( $this->state(), array( 'active', 'grace' ), true );
	}

	/**
	 * Whether a licence status includes a feature. Yallapp's /licenses/check
	 * answers status and source (plan or add-on) but no `features` list yet:
	 * with no list, everything is included while the licence is active.
	 *
	 * @param array  $status  Stored status (status()).
	 * @param string $feature Feature name (docs/YALLAPP-INTEGRATION.md).
	 * @return bool
	 */
	public static function feature_in( array $status, $feature ) {
		$list = isset( $status['features'] ) ? array_filter( (array) $status['features'] ) : array();
		return ! $list || in_array( $feature, $list, true );
	}

	/**
	 * Whether a licence status owns a product. An answer without a products
	 * list (an older Yallapp) means the product of the code's prefix only.
	 *
	 * @param array  $status  Stored status.
	 * @param string $product yalla_exams | yalla_lms | yalla_theme.
	 * @param string $key     The code ('' = this product's).
	 * @return bool
	 */
	public static function products_in( array $status, $product, $key = '' ) {
		$list = isset( $status['products'] ) ? array_filter( (array) $status['products'] ) : array();
		if ( $list ) {
			return in_array( $product, $list, true );
		}
		return ( 0 === strpos( (string) $key, 'YLMS' ) ? 'yalla_lms' : self::PRODUCT ) === $product;
	}

	/**
	 * Whether this site's code owns a product right now (yalla_theme: the Yalla theme).
	 *
	 * @param string $product Product.
	 * @return bool
	 */
	public function owns( $product ) {
		return self::dev_override() || ( $this->is_active() && self::products_in( $this->status(), (string) $product, $this->key() ) );
	}

	public function has_feature( $feature ) {
		return self::dev_override() || ( $this->is_active() && self::feature_in( $this->status(), $feature ) );
	}

	public function activate( $key ) {
		$key = self::normalize_key( $key );
		if ( '' === $key ) {
			return new WP_Error( 'invalid_request', __( 'Enter the code exactly as it appears in Yallapp: YLMS-XXXX-XXXX-XXXX.', 'yalla-exams' ) );
		}
		$result = $this->call( 'POST', '/licenses/activate', $this->site_info( $key ) );
		if ( is_wp_error( $result ) ) {
			return $result;
		}
		if ( ! self::is_status( $result ) ) {
			return new WP_Error( 'platform_unreachable', __( 'Yallapp is not answering right now. Try again in a few minutes.', 'yalla-exams' ) );
		}
		$status = $this->save_status( $result );
		if ( 'active' === $status['status'] && ! self::products_in( $status, self::PRODUCT, $key ) ) {
			delete_option( self::OPTION );
			return new WP_Error( 'license_not_for_site', self::message_for( 'license_not_for_site' ) );
		}
		update_option( self::KEY_OPTION, $key, false );
		delete_option( self::RELEASED_OPTION );
		Offer::forget();
		do_action( 'yalla_exams_license_activated', $status );
		return $status;
	}

	public function check() {
		$key = $this->key();
		if ( '' === $key ) {
			return $this->status();
		}
		// One code, one website. A copy of the site on another address (or a site that moved) never takes the
		// code over by itself: Yallapp answers for this address, and anything but "active" closes it until an
		// administrator activates the code here (Yallapp refuses while it is bound to the other site).
		$result = $this->call( 'POST', '/licenses/check', $this->site_info( $key ) );
		if ( ! is_wp_error( $result ) && ! self::is_status( $result ) ) {
			$result = new WP_Error( 'platform_unreachable', __( 'Yallapp is not answering right now. Try again in a few minutes.', 'yalla-exams' ) );
		}
		if ( is_wp_error( $result ) ) {
			$status = $this->status();
			if ( in_array( $result->get_error_code(), array( 'license_not_found', 'license_in_use', 'license_not_for_site' ), true ) ) {
				$status['status']  = 'invalid';
				$status['message'] = $result->get_error_message();
				unset( $status['unreachable_since'] );
			} elseif ( 'platform_unreachable' === $result->get_error_code() && empty( $status['unreachable_since'] ) ) {
				$status['unreachable_since'] = time();
			}
			update_option( self::OPTION, $status, false );
			return $result;
		}
		$status = $this->save_status( $result );
		do_action( 'yalla_exams_license_checked', $status );
		return $status;
	}

	/**
	 * Releases this site on Yallapp but keeps the code here (the plugin was
	 * deactivated; activating it again binds the site again). Skipped while
	 * Yalla LMS uses the same code on this site.
	 */
	public function release_site() {
		$key = $this->key();
		if ( '' === $key || ( self::lms_key() === $key && Lms::installed() ) ) {
			return;
		}
		$this->call( 'POST', '/licenses/deactivate', $this->site_info( $key ), 5 );
		update_option( 'yalla_exams_license_rebind', 1, false );
	}

	/** Binds the site again after the plugin was reactivated (admin_init). */
	public function maybe_rebind() {
		if ( ! get_option( 'yalla_exams_license_rebind' ) || ! current_user_can( 'manage_options' ) ) {
			return;
		}
		delete_option( 'yalla_exams_license_rebind' );
		if ( $this->has_key() ) {
			$this->activate( $this->key() );
		}
	}

	/**
	 * Releases the code from this site and forgets it here. The code is kept
	 * (and the site keeps working) unless Yallapp confirms the release or no
	 * longer knows the code: after 3 releases in 30 days Yallapp answers 429,
	 * and while Yallapp is away nothing can be released.
	 *
	 * @return true|WP_Error
	 */
	public function deactivate() {
		$key = $this->key();
		if ( '' !== $key ) {
			$r = $this->call( 'POST', '/licenses/deactivate', $this->site_info( $key ) );
			if ( is_wp_error( $r ) && ! in_array( $r->get_error_code(), array( 'license_not_found', 'license_not_for_site' ), true ) ) {
				return self::release_error( $r );
			}
		}
		delete_option( self::KEY_OPTION );
		delete_option( self::OPTION );
		update_option( self::RELEASED_OPTION, 1, false );
		Offer::forget();
		do_action( 'yalla_exams_license_deactivated' );
		return true;
	}

	/**
	 * The message for a release Yallapp didn't make.
	 *
	 * @param WP_Error $r Answer.
	 * @return WP_Error
	 */
	public static function release_error( WP_Error $r ) {
		$data = (array) $r->get_error_data();
		if ( isset( $data['status'] ) && 429 === (int) $data['status'] ) {
			return new WP_Error( 'release_limit', __( 'This code was already released 3 times in the last 30 days, so Yallapp can’t release it again yet. It stays active on this site. After the wait, release it from your Yallapp dashboard.', 'yalla-exams' ) );
		}
		return new WP_Error( $r->get_error_code(), __( 'Yallapp could not release the code right now, so it stays active on this site. Try again in a few minutes.', 'yalla-exams' ) );
	}

	/**
	 * "Connect with my Yallapp account": where to send the owner, and the state to expect back.
	 */
	public function connect_url( $return_url ) {
		$state = wp_generate_password( 24, false );
		set_transient( 'yalla_exams_connect_state_' . get_current_user_id(), $state, 15 * MINUTE_IN_SECONDS );
		return add_query_arg(
			array(
				'site'   => rawurlencode( self::site_home() ),
				'return' => rawurlencode( $return_url ),
				'state'  => $state,
			),
			self::site_url() . 'connect/yalla-exams'
		);
	}

	/** Exchanges the one-time grant Yallapp redirected back with for the activation code. */
	public function claim( $grant, $state ) {
		$want = get_transient( 'yalla_exams_connect_state_' . get_current_user_id() );
		delete_transient( 'yalla_exams_connect_state_' . get_current_user_id() );
		if ( ! $want || ! hash_equals( (string) $want, (string) $state ) ) {
			return new WP_Error( 'bad_state', __( 'The connection link expired. Try “Connect with my Yallapp account” again.', 'yalla-exams' ) );
		}
		$result = $this->call(
			'POST',
			'/licenses/claim',
			array(
				'grant'    => (string) $grant,
				'product'  => self::PRODUCT,
				'site_url' => self::site_home(),
			)
		);
		if ( is_wp_error( $result ) ) {
			return $result;
		}
		return empty( $result['license_key'] ) ? new WP_Error( 'platform_error', __( 'Yallapp did not return a code.', 'yalla-exams' ) ) : $this->activate( $result['license_key'] );
	}

	public function site_info( $key ) {
		return array(
			'license_key'     => $key,
			'product'         => self::PRODUCT,
			'product_version' => YALLA_EXAMS_VERSION,
			'site_url'        => self::site_home(),
			'plugin_version'  => YALLA_EXAMS_VERSION,
			'wp_version'      => get_bloginfo( 'version' ),
			'lms'             => Lms::installed() ? 'yalla-lms' : '',
			'store'           => class_exists( 'WooCommerce' ) ? 'woocommerce' : '',
		);
	}

	private function save_status( array $result ) {
		$allowed = array( 'active', 'expired', 'suspended', 'invalid' );
		$status  = array(
			'status'     => in_array( isset( $result['status'] ) ? $result['status'] : '', $allowed, true ) ? $result['status'] : 'invalid',
			'plan'       => isset( $result['plan'] ) && is_string( $result['plan'] ) && '' !== sanitize_key( $result['plan'] ) ? substr( sanitize_key( $result['plan'] ), 0, 40 ) : null,
			'features'   => array_values( array_filter( array_map( 'sanitize_key', (array) ( isset( $result['features'] ) ? $result['features'] : array() ) ) ) ),
			// Included in the Yallapp plan, bought as an add-on to a plan, or bought on its own without a plan.
			'source'     => isset( $result['source'] ) && in_array( $result['source'], array( 'plan', 'addon', 'purchase' ), true ) ? $result['source'] : null,
			// What this code owns: yalla_exams (this plugin), yalla_lms, yalla_theme.
			'products'   => array_values( array_intersect( self::PRODUCTS, array_map( 'strval', (array) ( isset( $result['products'] ) ? $result['products'] : array() ) ) ) ),
			'expires_at' => isset( $result['expires_at'] ) ? sanitize_text_field( (string) $result['expires_at'] ) : null,
			'message'    => isset( $result['message'] ) ? sanitize_text_field( (string) $result['message'] ) : null,
			'checked_at' => time(),
			'site_url'   => self::site_home(),
		);
		update_option( self::OPTION, $status, false );
		return $status;
	}

	/**
	 * Whether an answer is a licence status. An empty or malformed answer says
	 * nothing about the code, so it counts as Yallapp being away (the last
	 * known state stays), never as "invalid".
	 *
	 * @param mixed $r Decoded answer.
	 * @return bool
	 */
	public static function is_status( $r ) {
		return is_array( $r ) && isset( $r['status'] ) && in_array( $r['status'], array( 'active', 'expired', 'suspended', 'invalid' ), true );
	}

	private function call( $method, $path, $body = null, $timeout = 15 ) {
		$response = wp_remote_request(
			self::base_url() . $path,
			array(
				'method'  => $method,
				'timeout' => (int) $timeout,
				'headers' => array(
					'Accept'       => 'application/json',
					'Content-Type' => 'application/json',
				),
				'body'    => null === $body ? null : wp_json_encode( $body ),
			)
		);
		if ( is_wp_error( $response ) ) {
			return new WP_Error( 'platform_unreachable', __( 'Could not reach yallapp.com.tr. Try again in a few minutes.', 'yalla-exams' ) );
		}
		$code = (int) wp_remote_retrieve_response_code( $response );
		$data = json_decode( (string) wp_remote_retrieve_body( $response ), true );
		if ( $code >= 200 && $code < 300 ) {
			return is_array( $data ) ? $data : array();
		}
		if ( $code >= 500 ) {
			return new WP_Error( 'platform_unreachable', __( 'Yallapp is not answering right now. Try again in a few minutes.', 'yalla-exams' ), array( 'status' => $code ) );
		}
		$error = self::error_code( $data );
		$msg   = is_array( $data ) && ! empty( $data['message'] ) ? (string) $data['message'] : self::message_for( $error );
		return new WP_Error( $error, sanitize_text_field( $msg ), array( 'status' => $code ) );
	}

	/**
	 * The error a refusal names. Only Yallapp's own answer names one: a bare
	 * 404 or any page without a "code" (a proxy or CDN error page, a wrong API
	 * address) says nothing about the code, so it counts as Yallapp being away.
	 *
	 * @param mixed $data Decoded body.
	 * @return string
	 */
	public static function error_code( $data ) {
		return is_array( $data ) && ! empty( $data['code'] ) && is_string( $data['code'] ) ? sanitize_key( $data['code'] ) : 'platform_error';
	}

	public static function message_for( $code ) {
		$messages = array(
			'license_not_found'    => __( 'This code was not found. Copy it again from your Yallapp dashboard.', 'yalla-exams' ),
			'license_in_use'       => __( 'This code is active on another website. Deactivate it there, or move it from your Yallapp dashboard.', 'yalla-exams' ),
			'license_not_for_site' => __( 'This code doesn’t include Yalla Exams. Check it in your Yallapp dashboard, or get Yalla Exams below.', 'yalla-exams' ),
			'platform_error'       => __( 'Yallapp could not activate this code. Try again, or contact Yallapp support.', 'yalla-exams' ),
		);
		return isset( $messages[ $code ] ) ? $messages[ $code ] : $messages['platform_error'];
	}
}
