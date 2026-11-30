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
		$r       = $this->post(
			'/otp',
			array(
				'phone'   => $phone,
				'purpose' => $purpose,
			)
		);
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
		$inst = (string) $this->settings->get( 'login.sending_number', 'Automatic' );
		if ( 'Automatic' !== $inst && preg_match( '/^[A-Za-z0-9_-]{3,64}$/', $inst ) ) {
			$body['instance_id'] = $inst;
		}
		$r = $this->post( '/send', $body );
		return is_wp_error( $r ) ? $r : true;
	}

	/** Plain notification (enrolment, results, reminders). */
	public function send_message( $phone, $text, array $extra = array() ) {
		$r = $this->post(
			'/send',
			array_merge(
				array(
					'to'      => $phone,
					'message' => $text,
				),
				$extra
			)
		);
		return is_wp_error( $r ) ? $r : true;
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
		if ( 429 === $status ) {
			return __( 'Too many requests to Waabek. The limit resets in a few minutes.', 'yalla-lms' );
		}
		if ( $status >= 500 ) {
			return __( 'Waabek had a problem sending (no connected number, or the WhatsApp template failed). Check your numbers in Waabek.', 'yalla-lms' );
		}
		return __( 'Waabek could not send the code.', 'yalla-lms' );
	}
}
