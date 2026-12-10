<?php
/**
 * Waabek (waabek.com) client for WhatsApp sign-in codes.
 *
 * Waabek makes, sends and checks the code (6 digits, 10 minutes, 5 tries).
 * The API key and the otpId never reach the browser: the browser only holds
 * a random token that points at server-side state (see service.php).
 * The key can also be set in wp-config.php with YF_WAABEK_KEY.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

const YF_WAABEK_BASE = 'https://waabek.com';

/**
 * The API key.
 *
 * @return string
 */
function yf_auth_waabek_key() {
	if ( defined( 'YF_WAABEK_KEY' ) && YF_WAABEK_KEY ) {
		return (string) YF_WAABEK_KEY;
	}
	$stored = (string) yf_opt( 'auth.waabek_key', '' );
	if ( '' === $stored ) {
		return '';
	}
	if ( function_exists( 'yf_mail_decrypt' ) ) {
		return trim( yf_mail_decrypt( $stored ) );
	}
	return ( 0 === strpos( $stored, 'yfenc1:' ) || 0 === strpos( $stored, 'yfb64:' ) ) ? '' : trim( $stored );
}

/**
 * Is WhatsApp sign-in usable (switched on and a key saved)?
 *
 * @return bool
 */
function yf_auth_whatsapp_ready() {
	return yf_on( 'auth.whatsapp' ) && '' !== yf_auth_waabek_key();
}

/**
 * The Waabek number codes are sent from ('' = the account's default).
 *
 * @return string
 */
function yf_auth_waabek_instance() {
	$id = trim( (string) yf_opt( 'auth.instance_manual', '' ) );
	if ( '' === $id ) {
		$id = trim( (string) yf_opt( 'auth.instance', '' ) );
	}
	return preg_match( '/^[A-Za-z0-9_-]{3,64}$/', $id ) ? $id : '';
}

/**
 * The name shown at the top of the WhatsApp message (40 characters at most).
 *
 * @return string
 */
function yf_auth_waabek_brand() {
	$brand = trim( (string) yf_opt( 'auth.brand', '' ) );
	if ( '' === $brand ) {
		$brand = function_exists( 'yf_mail_site_name' ) ? yf_mail_site_name() : (string) get_bloginfo( 'name' );
	}
	$brand = wp_strip_all_tags( html_entity_decode( $brand, ENT_QUOTES, 'UTF-8' ) );
	return function_exists( 'mb_substr' ) ? mb_substr( $brand, 0, 40 ) : substr( $brand, 0, 40 );
}

/**
 * Calls the API.
 *
 * @param string     $method GET|POST.
 * @param string     $path   Path, e.g. "/api/v1/otp".
 * @param array|null $body   JSON body.
 * @return array{ok:bool,status:int,data:array,code:string,retry_after:int}
 */
function yf_auth_waabek_request( $method, $path, $body = null ) {
	$key = yf_auth_waabek_key();
	if ( '' === $key ) {
		return array(
			'ok'          => false,
			'status'      => 0,
			'data'        => array(),
			'code'        => 'not_configured',
			'retry_after' => 0,
		);
	}
	$args = array(
		'method'      => $method,
		'timeout'     => 15,
		'redirection' => 0,
		'sslverify'   => true,
		'user-agent'  => 'YallaFlora/' . ( defined( 'YF_VERSION' ) ? YF_VERSION : '1' ) . '; WordPress',
		'headers'     => array(
			'X-API-Key' => $key,
			'Accept'    => 'application/json',
		),
	);
	if ( null !== $body ) {
		$args['headers']['Content-Type'] = 'application/json';
		$args['body']                    = wp_json_encode( $body );
	}
	$res = wp_remote_request( YF_WAABEK_BASE . $path, $args );
	if ( is_wp_error( $res ) ) {
		return array(
			'ok'          => false,
			'status'      => 0,
			'data'        => array(),
			'code'        => 'unreachable',
			'retry_after' => 0,
		);
	}
	$status = (int) wp_remote_retrieve_response_code( $res );
	$data   = json_decode( (string) wp_remote_retrieve_body( $res ), true );
	$data   = is_array( $data ) ? $data : array();
	$code   = '';
	if ( $status < 200 || $status >= 300 ) {
		$code = isset( $data['code'] ) && is_string( $data['code'] ) ? $data['code'] : ( isset( $data['error'] ) && is_string( $data['error'] ) ? $data['error'] : 'http_' . $status );
		$code = sanitize_key( str_replace( ' ', '_', strtolower( $code ) ) );
	}
	return array(
		'ok'          => $status >= 200 && $status < 300,
		'status'      => $status,
		'data'        => $data,
		'code'        => $code,
		'retry_after' => (int) wp_remote_retrieve_header( $res, 'retry-after' ),
	);
}

/**
 * Sends a WhatsApp code.
 *
 * @param string $e164    Phone "+2126…".
 * @param string $purpose login|verification.
 * @return array{ok:bool,otp_id:string,status:int,code:string,retry_after:int}
 */
function yf_auth_waabek_send( $e164, $purpose = 'login' ) {
	$body     = array(
		'phone'      => ltrim( $e164, '+' ),
		'purpose'    => 'verification' === $purpose ? 'verification' : 'login',
		'brand_name' => yf_auth_waabek_brand(),
	);
	$instance = yf_auth_waabek_instance();
	if ( '' !== $instance ) {
		$body['instance_id'] = $instance;
	}
	$r     = yf_auth_waabek_request( 'POST', '/api/v1/otp', $body );
	$otpid = $r['ok'] && ! empty( $r['data']['otpId'] ) && is_scalar( $r['data']['otpId'] ) ? substr( (string) $r['data']['otpId'], 0, 128 ) : '';
	if ( $r['ok'] && '' === $otpid ) {
		$r['ok']   = false;
		$r['code'] = 'no_otp_id';
	}
	$r['otp_id'] = $otpid;
	unset( $r['data'] );
	return $r;
}

/**
 * Checks a code.
 *
 * @param string $otp_id Waabek's id.
 * @param string $code   Six digits.
 * @return array{ok:bool,valid:bool,reason:string,status:int,code:string}
 */
function yf_auth_waabek_verify( $otp_id, $code ) {
	$r = yf_auth_waabek_request(
		'POST',
		'/api/v1/otp-verify',
		array(
			'otp_id' => $otp_id,
			'otp'    => $code,
		)
	);
	$valid  = $r['ok'] && ! empty( $r['data']['valid'] );
	$reason = '';
	if ( ! $valid ) {
		$raw    = isset( $r['data']['reason'] ) && is_string( $r['data']['reason'] ) ? strtolower( $r['data']['reason'] ) : '';
		$reason = 'invalid';
		if ( false !== strpos( $raw, 'expired' ) || false !== strpos( $raw, 'not found' ) ) {
			$reason = 'expired';
		} elseif ( false !== strpos( $raw, 'attempt' ) ) {
			$reason = 'too_many';
		} elseif ( false !== strpos( $raw, 'used' ) ) {
			$reason = 'used';
		} elseif ( ! $r['ok'] ) {
			$reason = 'error';
		}
	}
	return array(
		'ok'     => $r['ok'],
		'valid'  => $valid,
		'reason' => $reason,
		'status' => $r['status'],
		'code'   => $r['code'],
	);
}

/**
 * The WhatsApp numbers of the Waabek account, cached in an option (so the
 * settings screen never calls the API while it draws).
 *
 * @param bool $refresh Ask Waabek again.
 * @return array|WP_Error List of { id, name, phone, status, default }.
 */
function yf_auth_waabek_instances( $refresh = false ) {
	$cache = get_option( 'yf_auth_instances', null );
	if ( ! $refresh ) {
		return is_array( $cache ) ? $cache : array();
	}
	$r = yf_auth_waabek_request( 'GET', '/api/v1/instances' );
	if ( ! $r['ok'] || ! isset( $r['data']['instances'] ) || ! is_array( $r['data']['instances'] ) ) {
		return new WP_Error( $r['code'] ? $r['code'] : 'error', yf_auth_waabek_explain( $r['status'], $r['code'] ) );
	}
	$list = array();
	foreach ( $r['data']['instances'] as $i ) {
		if ( ! is_array( $i ) || empty( $i['id'] ) || ! preg_match( '/^[A-Za-z0-9_-]{3,64}$/', (string) $i['id'] ) ) {
			continue;
		}
		$list[] = array(
			'id'      => (string) $i['id'],
			'name'    => sanitize_text_field( (string) ( $i['display_name'] ?? ( $i['name'] ?? '' ) ) ),
			'phone'   => preg_replace( '/[^0-9+]/', '', (string) ( $i['phone_number'] ?? '' ) ),
			'status'  => sanitize_key( (string) ( $i['status'] ?? '' ) ),
			'default' => ! empty( $i['is_default'] ),
		);
	}
	update_option( 'yf_auth_instances', $list, false );
	return $list;
}

/**
 * Plain-English reason for the admin (settings, test, log).
 *
 * @param int    $status HTTP status (0 = no answer).
 * @param string $code   Error code.
 * @return string
 */
function yf_auth_waabek_explain( $status, $code ) {
	$status = (int) $status;
	switch ( $code ) {
		case 'not_configured':
			return __( 'No Waabek API key is saved. Add it in Sign-in › WhatsApp.', 'yalla-flora' );
		case 'unreachable':
			return __( 'The site could not reach waabek.com. Check the server’s internet connection and try again.', 'yalla-flora' );
		case 'invalid_phone':
			return __( 'Waabek says the number is not a valid WhatsApp number.', 'yalla-flora' );
		case 'opted_out':
			return __( 'This person opted out of WhatsApp messages from your number, or is blocked in Waabek.', 'yalla-flora' );
		case 'plan_no_api':
			return __( 'Your Waabek plan does not include API access. Upgrade the plan in Waabek.', 'yalla-flora' );
		case 'permission_denied':
			return __( 'The Waabek key does not have the “otp” permission. Create a key with it in Waabek › API keys.', 'yalla-flora' );
		case 'no_instance':
			return __( 'The sending number is not connected in Waabek. Reconnect it, or choose another number in Sign-in › WhatsApp.', 'yalla-flora' );
		case 'template_failed':
			return __( 'WhatsApp refused the code message template. Check the authentication template of your number in Waabek.', 'yalla-flora' );
		case 'outside_window':
			return __( 'WhatsApp would not deliver outside its 24-hour window and no approved template was available.', 'yalla-flora' );
		case 'send_failed':
			return __( 'WhatsApp did not accept the message. The number may not use WhatsApp.', 'yalla-flora' );
		case 'no_otp_id':
			return __( 'Waabek answered without a code id. Try again; if it repeats, contact Waabek support.', 'yalla-flora' );
		case 'rate_limited':
			return __( 'Blocked by the shop’s own limits (too many codes for this number or this visitor).', 'yalla-flora' );
		case 'honeypot':
			return __( 'Blocked: the request looked automated (hidden field filled).', 'yalla-flora' );
	}
	if ( 401 === $status ) {
		return __( 'Waabek rejected the API key. Copy a fresh key from waabek.com › API keys.', 'yalla-flora' );
	}
	if ( 403 === $status ) {
		return __( 'Waabek refused the request (plan or key permissions).', 'yalla-flora' );
	}
	if ( 409 === $status ) {
		return __( 'No connected WhatsApp number in Waabek.', 'yalla-flora' );
	}
	if ( 429 === $status ) {
		return __( 'Too many requests to Waabek. The limit resets in a few minutes.', 'yalla-flora' );
	}
	if ( $status >= 500 ) {
		return __( 'Waabek could not send the message (template or WhatsApp delivery problem).', 'yalla-flora' );
	}
	/* translators: %s: error code */
	return sprintf( __( 'Waabek could not send the code (%s).', 'yalla-flora' ), $code ? $code : (string) $status );
}
