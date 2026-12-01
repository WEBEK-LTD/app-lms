<?php
/**
 * Yallapp licence for Yalla LMS. Same platform and shapes as the Yallapp plugin's
 * licence client (docs/api/platform.yaml in WEBEK-LTD/app-lms), with
 * `product: yalla_lms`.
 *
 * - Activation code: YLMS-XXXX-XXXX-XXXX from yallapp.com.tr › Your app › Yalla LMS.
 * - Checked every 12 hours; on network failure the last answer stands for 72 hours.
 *
 * @package YallaLMS
 */

namespace YallaLMS\License;

use WP_Error;
use YallaLMS\Core\Settings;

defined( 'ABSPATH' ) || exit;

final class License_Client {

	const OPTION      = 'yalla_lms_license';
	const KEY_OPTION  = 'yalla_lms_license_key';
	const CHECK_HOOK  = 'yalla_lms_license_check';
	const GRACE       = 259200; // 72 hours.
	const DEFAULT_URL = 'https://yallapp.com.tr/api/v1';
	const PRODUCT     = 'yalla_lms';
	const KEY_PATTERN = '/^YLMS(-[A-Z0-9]{4}){3}$/';

	/** @var Settings */
	private $settings;

	public function __construct( Settings $settings ) {
		$this->settings = $settings;
	}

	public function register() {
		add_action( self::CHECK_HOOK, array( $this, 'check' ) );
		add_action( 'rest_api_init', array( $this, 'routes' ) );
	}

	/** POST /yalla-lms/v1/license/refresh — Yallapp asks the site to check now (signed with the key). */
	public function routes() {
		register_rest_route(
			'yalla-lms/v1',
			'/license/refresh',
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
		$want = hash_hmac( 'sha256', 'yalla-lms-refresh:' . $ts, $key );
		if ( '' === $key || abs( time() - $ts ) > 300 || ! hash_equals( $want, $sig ) ) {
			return new WP_Error( 'forbidden', 'Bad signature.', array( 'status' => 403 ) );
		}
		$last = (int) get_transient( 'yalla_lms_refresh_at' );
		if ( $last && time() - $last < 60 ) {
			return rest_ensure_response( array( 'queued' => true ) );
		}
		set_transient( 'yalla_lms_refresh_at', time(), 120 );
		wp_schedule_single_event( time(), self::CHECK_HOOK );
		return rest_ensure_response( array( 'queued' => true ) );
	}

	/** The Yallapp website (dashboard, connect page): the platform URL without its /api/v1 path. */
	public static function site_url() {
		return trailingslashit( (string) preg_replace( '#/api/v\d+$#', '', self::base_url() ) );
	}

	public static function base_url() {
		$url = defined( 'YALLA_LMS_PLATFORM_URL' ) ? (string) YALLA_LMS_PLATFORM_URL : self::DEFAULT_URL;
		return untrailingslashit( $url );
	}

	/** Local development only: define YALLA_LMS_DEV_LICENSE true on a development environment. */
	public static function dev_override() {
		return defined( 'YALLA_LMS_DEV_LICENSE' ) && YALLA_LMS_DEV_LICENSE
			&& function_exists( 'wp_get_environment_type' )
			&& in_array( wp_get_environment_type(), array( 'local', 'development' ), true );
	}

	public function key() {
		return (string) get_option( self::KEY_OPTION, '' );
	}

	public function has_key() {
		return '' !== $this->key();
	}

	public static function normalize_key( $key ) {
		$key = strtoupper( preg_replace( '/[^A-Za-z0-9]/', '', (string) $key ) );
		// The Yalla LMS code is the app's licence key with a YLMS- prefix, so a pasted YALL- key works too.
		if ( 0 === strpos( $key, 'YLMS' ) || ( 0 === strpos( $key, 'YALL' ) && 16 === strlen( $key ) ) ) {
			$key = substr( $key, 4 );
		}
		if ( 12 !== strlen( $key ) ) {
			return '';
		}
		return 'YLMS-' . implode( '-', str_split( $key, 4 ) );
	}

	public function status() {
		$stored = get_option( self::OPTION, array() );
		return array_merge(
			array(
				'status'     => 'none',
				'plan'       => null,
				'features'   => array(),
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
		return self::state_of( $this->status(), time() );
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

	public function has_feature( $feature ) {
		return self::dev_override() || ( $this->is_active() && self::feature_in( $this->status(), $feature ) );
	}

	public function activate( $key ) {
		$key = self::normalize_key( $key );
		if ( '' === $key ) {
			return new WP_Error( 'invalid_request', __( 'Enter the code exactly as it appears in Yallapp: YLMS-XXXX-XXXX-XXXX.', 'yalla-lms' ) );
		}
		$result = $this->call( 'POST', '/licenses/activate', $this->site_info( $key ) );
		if ( is_wp_error( $result ) ) {
			return $result;
		}
		update_option( self::KEY_OPTION, $key, false );
		$status = $this->save_status( $result );
		do_action( 'yalla_lms_license_activated', $status );
		return $status;
	}

	public function check() {
		$key = $this->key();
		if ( '' === $key ) {
			return $this->status();
		}
		$result = $this->call( 'POST', '/licenses/check', $this->site_info( $key ) );
		if ( is_wp_error( $result ) ) {
			$status = $this->status();
			if ( 'license_not_found' === $result->get_error_code() ) {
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
		do_action( 'yalla_lms_license_checked', $status );
		return $status;
	}

	public function deactivate() {
		$key = $this->key();
		if ( '' !== $key ) {
			$this->call( 'POST', '/licenses/deactivate', $this->site_info( $key ) );
		}
		delete_option( self::KEY_OPTION );
		delete_option( self::OPTION );
		do_action( 'yalla_lms_license_deactivated' );
	}

	/**
	 * "Connect with my Yallapp account": where to send the owner, and the state to expect back.
	 */
	public function connect_url( $return_url ) {
		$state = wp_generate_password( 24, false );
		set_transient( 'yalla_lms_connect_state_' . get_current_user_id(), $state, 15 * MINUTE_IN_SECONDS );
		return add_query_arg(
			array(
				'site'   => rawurlencode( home_url( '/' ) ),
				'return' => rawurlencode( $return_url ),
				'state'  => $state,
			),
			self::site_url() . 'connect/yalla-lms'
		);
	}

	/** Exchanges the one-time grant Yallapp redirected back with for the activation code. */
	public function claim( $grant, $state ) {
		$want = get_transient( 'yalla_lms_connect_state_' . get_current_user_id() );
		delete_transient( 'yalla_lms_connect_state_' . get_current_user_id() );
		if ( ! $want || ! hash_equals( (string) $want, (string) $state ) ) {
			return new WP_Error( 'bad_state', __( 'The connection link expired. Try “Connect with my Yallapp account” again.', 'yalla-lms' ) );
		}
		$result = $this->call(
			'POST',
			'/licenses/claim',
			array(
				'grant'    => (string) $grant,
				'product'  => self::PRODUCT,
				'site_url' => home_url( '/' ),
			)
		);
		if ( is_wp_error( $result ) ) {
			return $result;
		}
		return empty( $result['license_key'] ) ? new WP_Error( 'platform_error', __( 'Yallapp did not return a code.', 'yalla-lms' ) ) : $this->activate( $result['license_key'] );
	}

	public function site_info( $key ) {
		return array(
			'license_key'     => $key,
			'product'         => self::PRODUCT,
			'product_version' => YALLA_LMS_VERSION,
			'site_url'        => home_url( '/' ),
			'plugin_version'  => YALLA_LMS_VERSION,
			'wp_version'      => get_bloginfo( 'version' ),
			'lms'             => 'yalla-lms',
			'store'           => class_exists( 'WooCommerce' ) ? 'woocommerce' : '',
		);
	}

	private function save_status( array $result ) {
		$allowed = array( 'active', 'expired', 'suspended', 'invalid' );
		$status  = array(
			'status'     => in_array( isset( $result['status'] ) ? $result['status'] : '', $allowed, true ) ? $result['status'] : 'invalid',
			'plan'       => in_array( isset( $result['plan'] ) ? $result['plan'] : null, array( 'starter', 'growth', 'pro', 'business' ), true ) ? $result['plan'] : null,
			'features'   => array_values( array_filter( array_map( 'sanitize_key', (array) ( isset( $result['features'] ) ? $result['features'] : array() ) ) ) ),
			// Included in the Yallapp plan, or bought as a separate add-on (Yallapp decides per plan).
			'source'     => isset( $result['source'] ) && in_array( $result['source'], array( 'plan', 'addon' ), true ) ? $result['source'] : null,
			'expires_at' => isset( $result['expires_at'] ) ? sanitize_text_field( (string) $result['expires_at'] ) : null,
			'message'    => isset( $result['message'] ) ? sanitize_text_field( (string) $result['message'] ) : null,
			'checked_at' => time(),
			'site_url'   => home_url( '/' ),
		);
		update_option( self::OPTION, $status, false );
		return $status;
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
			return new WP_Error( 'platform_unreachable', __( 'Could not reach yallapp.com.tr. Try again in a few minutes.', 'yalla-lms' ) );
		}
		$code = (int) wp_remote_retrieve_response_code( $response );
		$data = json_decode( (string) wp_remote_retrieve_body( $response ), true );
		if ( $code >= 200 && $code < 300 ) {
			return is_array( $data ) ? $data : array();
		}
		if ( $code >= 500 ) {
			return new WP_Error( 'platform_unreachable', __( 'Yallapp is not answering right now. Try again in a few minutes.', 'yalla-lms' ), array( 'status' => $code ) );
		}
		$error = is_array( $data ) && ! empty( $data['code'] ) ? (string) $data['code'] : ( 404 === $code ? 'license_not_found' : 'platform_error' );
		$msg   = is_array( $data ) && ! empty( $data['message'] ) ? (string) $data['message'] : self::message_for( $error );
		return new WP_Error( $error, sanitize_text_field( $msg ), array( 'status' => $code ) );
	}

	public static function message_for( $code ) {
		$messages = array(
			'license_not_found'    => __( 'This code was not found. Copy it again from your Yallapp dashboard.', 'yalla-lms' ),
			'license_in_use'       => __( 'This code is active on another website. Deactivate it there, or move it from your Yallapp dashboard.', 'yalla-lms' ),
			'license_not_for_site' => __( 'Your Yallapp plan does not include Yalla LMS yet. Add it from your Yallapp dashboard.', 'yalla-lms' ),
			'platform_error'       => __( 'Yallapp could not activate this code. Try again, or contact Yallapp support.', 'yalla-lms' ),
		);
		return isset( $messages[ $code ] ) ? $messages[ $code ] : $messages['platform_error'];
	}
}
