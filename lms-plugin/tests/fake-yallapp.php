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
	$body = is_array( $args['body'] ?? null ) ? $args['body'] : json_decode( (string) ( $args['body'] ?? '' ), true );
	if ( false !== strpos( $url, 'yallapp.com.tr/api/v1/plugin/yalla-lms/info' ) ) {
		update_option( 'yalla_test_last_update_url', $url );
		parse_str( (string) wp_parse_url( $url, PHP_URL_QUERY ), $q );
		if ( empty( $q['license_key'] ) || version_compare( $q['version'] ?? '0', '1.2.0', '>=' ) ) {
			return $json( 204, null );
		}
		return $json( 200, array( 'version' => '1.2.0', 'download_url' => 'https://yallapp.com.tr/dl/yalla-lms-1.2.0.zip?sig=test', 'requires' => '6.0', 'requires_php' => '7.4', 'tested' => '6.8', 'changelog_html' => '<p>Exam builder.</p>' ) );
	}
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
	if ( false !== strpos( $url, 'waabek.com/api/v1/instances' ) ) {
		return $json(
			200,
			array(
				'instances' => array(
					array( 'id' => '3f1c2a7e-0000-4000-8000-000000000001', 'display_name' => 'Academy support', 'phone_number' => '201001234567', 'status' => 'connected', 'instance_type' => 'wa_web', 'is_default' => true, 'created_at' => '2026-01-01T00:00:00Z' ),
					array( 'id' => '3f1c2a7e-0000-4000-8000-000000000002', 'display_name' => 'Codes', 'phone_number' => '201112345678', 'status' => 'connected', 'instance_type' => 'cloud_api', 'is_default' => false, 'created_at' => '2026-02-01T00:00:00Z' ),
					array( 'id' => '3f1c2a7e-0000-4000-8000-000000000003', 'display_name' => 'Old number', 'phone_number' => '201223456789', 'status' => 'disconnected', 'instance_type' => 'wa_web', 'is_default' => false, 'created_at' => '2025-12-01T00:00:00Z' ),
				),
			)
		);
	}
	if ( false !== strpos( $url, 'waabek.com/api/v1/otp-verify' ) ) {
		$ok = ( $body['otp'] ?? '' ) === '482913';
		return $json( 200, $ok ? array( 'valid' => true ) : array( 'valid' => false, 'reason' => 'Invalid OTP' ) );
	}
	if ( false !== strpos( $url, 'waabek.com/api/v1/otp' ) ) {
		if ( ( $body['phone'] ?? '' ) === '201000000000' ) {
			return $json( 403, array( 'success' => false, 'error' => 'Recipient has opted out', 'code' => 'opted_out' ) );
		}
		update_option( 'yalla_test_last_otp_request', $body, false );
		return $json( 200, array( 'success' => true, 'otpId' => '7c9e6679-7425-40de-944b-e07fc1f90ae7' ) );
	}
	if ( false !== strpos( $url, 'waabek.com/api/v1/send' ) ) {
		$log   = (array) get_option( 'yalla_test_whatsapp_log', array() );
		$log[] = $body;
		update_option( 'yalla_test_whatsapp_log', array_slice( $log, -20 ), false );
		return $json( 200, array( 'success' => true, 'id' => 'msg_1' ) );
	}
	return $pre;
}, 10, 3 );

// Test only: catch outgoing mail instead of sending it, keep the last one for inspection.
add_filter( 'pre_wp_mail', function ( $null, $atts ) {
	update_option( 'yalla_test_last_mail', array( 'to' => $atts['to'], 'subject' => $atts['subject'], 'message' => $atts['message'] ), false );
	return true;
}, 10, 2 );
