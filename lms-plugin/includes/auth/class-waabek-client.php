<?php
/**
 * Waabek (waabek.com) client: WhatsApp verification codes and messages.
 * Docs: WEBEK-LTD/my-wabek content/docs/en/api/{send-otp,verify-otp,send-message}.md
 *
 * The API key stays on the server. It can also be set with the
 * YALLA_LMS_WAABEK_KEY constant in wp-config.php.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Auth;

use WP_Error;
use YallaLMS\Core\Settings;
use YallaLMS\License\License_Client;

defined( 'ABSPATH' ) || exit;

final class Waabek_Client {

	/** @var Settings */
	private $settings;

	/** @var License_Client */
	private $license;

	public function __construct( Settings $settings, License_Client $license ) {
		$this->settings = $settings;
		$this->license  = $license;
	}

	public function key() {
		if ( defined( 'YALLA_LMS_WAABEK_KEY' ) && YALLA_LMS_WAABEK_KEY ) {
			return (string) YALLA_LMS_WAABEK_KEY;
		}
		return (string) $this->settings->get( 'login.waabek_api_key', '' );
	}

	public function is_configured() {
		return '' !== $this->key();
	}

	private function base() {
		$url = (string) $this->settings->get( 'login.api_address', 'https://waabek.com/api/v1' );
		return 0 === strpos( $url, 'https://' ) ? untrailingslashit( $url ) : 'https://waabek.com/api/v1';
	}

	/** Waabek generates, sends and later verifies the code. Returns otpId. */
	public function send_otp( $phone, $purpose = 'login' ) {
		$purpose = in_array( $purpose, array( 'verification', 'login', 'transaction' ), true ) ? $purpose : 'verification';
		$body    = array(
			'phone'      => $phone,
			'purpose'    => $purpose,
			'brand_name' => $this->brand(),
		);
		if ( '' !== $this->instance_id() ) {
			$body['instance_id'] = $this->instance_id();
		}
		$r = $this->post( '/otp', $body );
		if ( is_wp_error( $r ) ) {
			return $r;
		}
		return empty( $r['otpId'] ) ? new WP_Error( 'provider_error', 'Waabek did not return an otpId.', array( 'status' => 502 ) ) : (string) $r['otpId'];
	}

	/** @return true|WP_Error */
	public function verify_otp( $otp_id, $code ) {
		$r = $this->post(
			'/otp-verify',
			array(
				'otp_id' => $otp_id,
				'otp'    => $code,
			)
		);
		if ( is_wp_error( $r ) ) {
			return $r;
		}
		if ( ! empty( $r['valid'] ) ) {
			return true;
		}
		$reason = isset( $r['reason'] ) ? (string) $r['reason'] : 'Invalid OTP';
		$map    = array(
			'Invalid OTP'       => 'invalid_code',
			'OTP expired'       => 'expired',
			'OTP already used'  => 'used',
			'Too many attempts' => 'too_many_attempts',
			'OTP not found'     => 'expired',
		);
		return new WP_Error( isset( $map[ $reason ] ) ? $map[ $reason ] : 'invalid_code', $reason );
	}

	/** Site-made code with the site's own text, sent through an Authentication template. */
	public function send_code_message( $phone, $code, $text ) {
		$body = array(
			'to'      => $phone,
			'message' => $text,
			'code'    => (string) $code,
		);
		if ( '' !== $this->instance_id() ) {
			$body['instance_id'] = $this->instance_id();
		}
		$r = $this->post( '/send', $body );
		return is_wp_error( $r ) ? $r : true;
	}

	/** Plain notification (enrolment, results, reminders). */
	public function send_message( $phone, $text, array $extra = array() ) {
		$body = array(
			'to'      => $phone,
			'message' => $text,
		);
		if ( '' !== $this->instance_id() ) {
			$body['instance_id'] = $this->instance_id();
		}
		$r = $this->post( '/send', array_merge( $body, $extra ) );
		return is_wp_error( $r ) ? $r : true;
	}

	/**
	 * The Waabek number chosen in Settings › Login & Registration › Sending Number,
	 * or '' for the account's default connected number.
	 *
	 * @return string
	 */
	public function instance_id() {
		$id = trim( (string) $this->settings->get( 'login.sending_number', '' ) );
		return preg_match( '/^[A-Za-z0-9_-]{3,64}$/', $id ) && 'Automatic' !== $id ? $id : '';
	}

	/** The name shown at the top of Waabek's code message: the site's name. */
	private function brand() {
		return wp_strip_all_tags( html_entity_decode( (string) get_bloginfo( 'name' ), ENT_QUOTES, 'UTF-8' ) );
	}

	/**
	 * The WhatsApp numbers on the Waabek account (GET /instances), cached for
	 * ten minutes. Each: id, name, phone, status, type, default.
	 *
	 * @param bool $refresh Skip the cache.
	 * @return array|WP_Error
	 */
	public function instances( $refresh = false ) {
		if ( ! $this->is_configured() ) {
			return new WP_Error( 'not_configured', __( 'Save your Waabek API key first.', 'yalla-lms' ) );
		}
		$cache = 'yalla_lms_waabek_numbers_' . substr( md5( $this->key() . $this->base() ), 0, 12 );
		$list  = $refresh ? false : get_transient( $cache );
		if ( is_array( $list ) ) {
			return $list;
		}
		$res = wp_remote_get(
			$this->base() . '/instances',
			array(
				'timeout' => 15,
				'headers' => array(
					'X-API-Key' => $this->key(),
					'Accept'    => 'application/json',
				),
			)
		);
		if ( is_wp_error( $res ) ) {
			return new WP_Error( 'unreachable', __( 'The site could not reach waabek.com. Check the server’s internet connection or try again.', 'yalla-lms' ) );
		}
		$code = (int) wp_remote_retrieve_response_code( $res );
		$data = json_decode( (string) wp_remote_retrieve_body( $res ), true );
		if ( $code < 200 || $code >= 300 || ! is_array( $data ) || ! isset( $data['instances'] ) || ! is_array( $data['instances'] ) ) {
			$err = is_array( $data ) && isset( $data['code'] ) ? (string) $data['code'] : ( is_array( $data ) && isset( $data['error'] ) ? (string) $data['error'] : 'http_' . $code );
			return new WP_Error( 'provider_error', self::explain( $code, $err ) );
		}
		$list = array();
		foreach ( $data['instances'] as $i ) {
			if ( ! is_array( $i ) || empty( $i['id'] ) || ! preg_match( '/^[A-Za-z0-9_-]{3,64}$/', (string) $i['id'] ) ) {
				continue;
			}
			$list[] = array(
				'id'      => (string) $i['id'],
				'name'    => isset( $i['display_name'] ) ? sanitize_text_field( (string) $i['display_name'] ) : '',
				'phone'   => isset( $i['phone_number'] ) ? preg_replace( '/[^0-9+]/', '', (string) $i['phone_number'] ) : '',
				'status'  => isset( $i['status'] ) ? sanitize_key( (string) $i['status'] ) : '',
				'type'    => isset( $i['instance_type'] ) ? sanitize_key( (string) $i['instance_type'] ) : '',
				'default' => ! empty( $i['is_default'] ),
			);
		}
		set_transient( $cache, $list, 10 * MINUTE_IN_SECONDS );
		return $list;
	}

	/** Forget the cached number list (after the key changes, or on "Refresh"). */
	public function forget_instances() {
		if ( $this->is_configured() ) {
			delete_transient( 'yalla_lms_waabek_numbers_' . substr( md5( $this->key() . $this->base() ), 0, 12 ) );
		}
	}

	private function post( $path, array $body ) {
		if ( ! $this->is_configured() ) {
			return new WP_Error(
				'not_configured',
				'No Waabek API key is set.',
				array(
					'status'      => 0,
					'explanation' => __( 'Add your Waabek API key in Settings › Login & Registration.', 'yalla-lms' ),
				)
			);
		}
		$res = wp_remote_post(
			$this->base() . $path,
			array(
				'timeout' => 20,
				'headers' => array(
					'X-API-Key'    => $this->key(),
					'Content-Type' => 'application/json',
					'Accept'       => 'application/json',
				),
				'body'    => wp_json_encode( $body ),
			)
		);
		if ( is_wp_error( $res ) ) {
			return new WP_Error(
				'unreachable',
				$res->get_error_message(),
				array(
					'status'      => 0,
					'explanation' => __( 'The site could not reach waabek.com. Check the server’s internet connection or try again.', 'yalla-lms' ),
				)
			);
		}
		$code = (int) wp_remote_retrieve_response_code( $res );
		$data = json_decode( (string) wp_remote_retrieve_body( $res ), true );
		$data = is_array( $data ) ? $data : array();
		if ( $code >= 200 && $code < 300 ) {
			return $data;
		}
		$err = isset( $data['code'] ) ? (string) $data['code'] : ( isset( $data['error'] ) ? (string) $data['error'] : 'http_' . $code );
		return new WP_Error(
			'provider_error',
			$err,
			array(
				'status'      => $code,
				'explanation' => self::explain( $code, $err ),
				'retry_after' => (int) wp_remote_retrieve_header( $res, 'retry-after' ),
			)
		);
	}

	/** Plain-English reason for the failure log. */
	public static function explain( $status, $error ) {
		if ( 401 === $status ) {
			return __( 'Waabek rejected the API key. Copy a new key from waabek.com › API keys.', 'yalla-lms' );
		}
		if ( 'opted_out' === $error ) {
			return __( 'This person opted out of WhatsApp messages from your number, or is blocked in Waabek.', 'yalla-lms' );
		}
		if ( 'plan_no_api' === $error ) {
			return __( 'Your Waabek plan does not include API access.', 'yalla-lms' );
		}
		if ( 'permission_denied' === $error ) {
			return __( 'The Waabek key is missing the “otp” or “send” permission.', 'yalla-lms' );
		}
		if ( 409 === $status || 404 === $status || 'no_instance' === $error ) {
			return __( 'The chosen WhatsApp number is not connected in Waabek. Reconnect it, or pick another one in Settings › Login & Registration › Sending Number.', 'yalla-lms' );
		}
		if ( 429 === $status ) {
			return __( 'Too many requests to Waabek. The limit resets in a few minutes.', 'yalla-lms' );
		}
		if ( $status >= 500 ) {
			return __( 'Waabek had a problem sending (no connected number, or the WhatsApp template failed). Check your numbers in Waabek.', 'yalla-lms' );
		}
		return __( 'Waabek could not send the code.', 'yalla-lms' );
	}
}
