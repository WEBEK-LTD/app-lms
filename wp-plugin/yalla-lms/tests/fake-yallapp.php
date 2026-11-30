<?php
/**
 * Plugin Name: Yalla LMS test double — fake Yallapp and Waabek
 * Description: Development only. Answers yallapp.com.tr and waabek.com calls locally. Never install on a live site.
 */
defined( 'ABSPATH' ) || exit;
add_filter( 'pre_http_request', function ( $pre, $args, $url ) {
	$json = function ( $code, $body ) {
		return array( 'headers' => array(), 'body' => wp_json_encode( $body ), 'response' => array( 'code' => $code, 'message' => '' ), 'cookies' => array() );
	};
	$body = json_decode( (string) ( $args['body'] ?? '' ), true );
	if ( false !== strpos( $url, 'yallapp.com.tr/api/v1/licenses/' ) ) {
		$key = $body['license_key'] ?? '';
		if ( 'YLMS-TEST-0000-0000' === $key ) {
			return $json( 404, array( 'code' => 'license_not_found', 'message' => 'This code was not found.' ) );
		}
		if ( 'YLMS-DOWN-0000-0000' === $key ) {
			return new WP_Error( 'http_request_failed', 'timeout' );
		}
		return $json( 200, array( 'status' => 'YLMS-EXPD-0000-0000' === $key ? 'expired' : 'active', 'plan' => 'growth', 'features' => array( 'yalla_lms', 'push' ), 'expires_at' => '2027-11-30T00:00:00Z' ) );
	}
	if ( false !== strpos( $url, 'waabek.com/api/v1/otp-verify' ) ) {
		$ok = ( $body['otp'] ?? '' ) === '482913';
		return $json( 200, $ok ? array( 'valid' => true ) : array( 'valid' => false, 'reason' => 'Invalid OTP' ) );
	}
	if ( false !== strpos( $url, 'waabek.com/api/v1/otp' ) ) {
		if ( ( $body['phone'] ?? '' ) === '201000000000' ) {
			return $json( 403, array( 'success' => false, 'error' => 'Recipient has opted out', 'code' => 'opted_out' ) );
		}
		return $json( 200, array( 'success' => true, 'otpId' => '7c9e6679-7425-40de-944b-e07fc1f90ae7' ) );
	}
	if ( false !== strpos( $url, 'waabek.com/api/v1/send' ) ) {
		return $json( 200, array( 'success' => true, 'id' => 'msg_1' ) );
	}
	return $pre;
}, 10, 3 );

// Test only: catch outgoing mail instead of sending it, keep the last one for inspection.
add_filter( 'pre_wp_mail', function ( $null, $atts ) {
	update_option( 'yalla_test_last_mail', array( 'to' => $atts['to'], 'subject' => $atts['subject'], 'message' => $atts['message'] ), false );
	return true;
}, 10, 2 );
