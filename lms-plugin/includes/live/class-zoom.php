<?php
/**
 * Zoom through a Server-to-Server OAuth app (Settings › Zoom & Meet).
 *
 * Token:   POST https://zoom.us/oauth/token?grant_type=account_credentials&account_id={id}
 *          Authorization: Basic base64(client_id:client_secret)
 *          200 { access_token, token_type: "bearer", expires_in: 3599, scope, api_url }
 * Create:  POST https://api.zoom.us/v2/users/me/meetings (201: id, join_url, password, start_time, …)
 * Update:  PATCH https://api.zoom.us/v2/meetings/{id} (204)
 * Delete:  DELETE https://api.zoom.us/v2/meetings/{id} (204)
 * Records: GET https://api.zoom.us/v2/meetings/{id}/recordings (200: share_url, recording_files)
 *
 * The client secret and the access token stay on the server: they are never
 * printed, logged or sent to the browser.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Live;

use WP_Error;

defined( 'ABSPATH' ) || exit;

final class Zoom {

	const TOKEN_URL = 'https://zoom.us/oauth/token';
	const API       = 'https://api.zoom.us/v2';
	const CACHE     = 'yalla_lms_zoom_token';

	/** Settings › Zoom & Meet › Meeting defaults → Zoom meeting settings. */
	const DEFAULTS = array(
		'join_before_host'      => 'join_before_host',
		'host_video_on'         => 'host_video',
		'participants_video_on' => 'participant_video',
		'mute_on_entry'         => 'mute_upon_entry',
		'waiting_room'          => 'waiting_room',
	);

	/** @var \YallaLMS\Core\Settings */
	private $settings;

	public function __construct( $settings ) {
		$this->settings = $settings;
	}

	/** All three Server-to-Server OAuth values are set. */
	public function connected() {
		foreach ( array( 'account_id', 'client_id', 'client_secret' ) as $k ) {
			if ( '' === trim( (string) $this->settings->get( 'live.' . $k, '' ) ) ) {
				return false;
			}
		}
		return true;
	}

	/* ------------------------------------------------------------ pure parts */

	/**
	 * The body of "Create a meeting" (scheduled meeting, type 2).
	 *
	 * @param array $session  title, starts_at (UTC timestamp), duration (minutes), timezone, agenda.
	 * @param array $defaults Settings › Meeting defaults: key => bool (live.meeting_defaults_*).
	 * @return array
	 */
	public static function meeting_body( array $session, array $defaults ) {
		$settings = array();
		foreach ( self::DEFAULTS as $ours => $theirs ) {
			$settings[ $theirs ] = ! empty( $defaults[ $ours ] );
		}
		$settings['auto_recording'] = ! empty( $defaults['record_to_cloud'] ) ? 'cloud' : 'none';
		$body                       = array(
			'topic'      => self::clip( isset( $session['title'] ) ? (string) $session['title'] : '', 200 ),
			'type'       => 2,
			'start_time' => gmdate( 'Y-m-d\TH:i:s\Z', (int) $session['starts_at'] ),
			'duration'   => max( 1, (int) $session['duration'] ),
			'timezone'   => Schedule::valid_timezone( isset( $session['timezone'] ) ? $session['timezone'] : '' ) ? $session['timezone'] : 'UTC',
			'settings'   => $settings,
		);
		if ( ! empty( $session['agenda'] ) ) {
			$body['agenda'] = self::clip( (string) $session['agenda'], 2000 );
		}
		return $body;
	}

	/**
	 * What we keep from a "Create a meeting" response.
	 *
	 * @param array $res Decoded JSON.
	 * @return array|null id (string, Zoom ids are 64-bit), join_url, password; null when the shape is wrong.
	 */
	public static function meeting_from( array $res ) {
		if ( empty( $res['id'] ) || empty( $res['join_url'] ) || ! is_string( $res['join_url'] ) || 0 !== strpos( $res['join_url'], 'https://' ) ) {
			return null;
		}
		return array(
			'id'       => preg_replace( '/\D/', '', (string) $res['id'] ),
			'join_url' => $res['join_url'],
			'password' => isset( $res['password'] ) ? (string) $res['password'] : '',
		);
	}

	/** The recording link from a "List recordings of a meeting" response, or ''. */
	public static function recording_from( array $res ) {
		if ( ! empty( $res['share_url'] ) && is_string( $res['share_url'] ) && 0 === strpos( $res['share_url'], 'https://' ) ) {
			return $res['share_url'];
		}
		foreach ( isset( $res['recording_files'] ) && is_array( $res['recording_files'] ) ? $res['recording_files'] : array() as $f ) {
			if ( isset( $f['file_type'], $f['play_url'] ) && 'MP4' === $f['file_type'] && is_string( $f['play_url'] ) && 0 === strpos( $f['play_url'], 'https://' ) ) {
				return $f['play_url'];
			}
		}
		return '';
	}

	/** Zoom's error body ({code, message} or {reason, error}) as one line without secrets. */
	public static function error_text( $status, array $body ) {
		$msg = '';
		if ( isset( $body['message'] ) && is_string( $body['message'] ) ) {
			$msg = $body['message'];
		} elseif ( isset( $body['reason'] ) && is_string( $body['reason'] ) ) {
			$msg = $body['reason'];
		} elseif ( isset( $body['error'] ) && is_string( $body['error'] ) ) {
			$msg = $body['error'];
		}
		$msg = self::clip( preg_replace( '/\s+/', ' ', $msg ), 160 );
		return trim( 'Zoom ' . (int) $status . ( '' !== $msg ? ': ' . $msg : '' ) );
	}

	private static function clip( $s, $n ) {
		return function_exists( 'mb_substr' ) ? mb_substr( $s, 0, $n ) : substr( $s, 0, $n );
	}

	/* --------------------------------------------------------------- the API */

	/** @return string|WP_Error */
	private function token() {
		$cached = get_transient( self::CACHE );
		if ( is_array( $cached ) && ! empty( $cached['t'] ) && ! empty( $cached['for'] ) && $cached['for'] === $this->fingerprint() ) {
			return $cached['t'];
		}
		if ( ! $this->connected() ) {
			return new WP_Error( 'zoom_not_connected', __( 'Add the Zoom Account ID, Client ID and Client Secret in Settings › Zoom & Meet first.', 'yalla-lms' ) );
		}
		$res = wp_remote_post(
			add_query_arg(
				array(
					'grant_type' => 'account_credentials',
					'account_id' => rawurlencode( trim( (string) $this->settings->get( 'live.account_id' ) ) ),
				),
				self::TOKEN_URL
			),
			array(
				'timeout' => 15,
				'headers' => array(
					'Authorization' => 'Basic ' . base64_encode( trim( (string) $this->settings->get( 'live.client_id' ) ) . ':' . trim( (string) $this->settings->get( 'live.client_secret' ) ) ), // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode -- HTTP Basic auth.
					'Accept'        => 'application/json',
				),
			)
		);
		if ( is_wp_error( $res ) ) {
			return new WP_Error( 'zoom_unreachable', __( 'The site could not reach Zoom. Try again in a moment.', 'yalla-lms' ) );
		}
		$code = (int) wp_remote_retrieve_response_code( $res );
		$body = json_decode( (string) wp_remote_retrieve_body( $res ), true );
		$body = is_array( $body ) ? $body : array();
		if ( 200 !== $code || empty( $body['access_token'] ) ) {
			return new WP_Error( 'zoom_auth', __( 'Zoom refused the credentials. Check the Account ID, Client ID and Client Secret, and that the app is activated with the meeting:write scope.', 'yalla-lms' ), array( 'detail' => self::error_text( $code, $body ) ) );
		}
		$ttl = max( 60, (int) ( isset( $body['expires_in'] ) ? $body['expires_in'] : 3599 ) - 120 );
		set_transient(
			self::CACHE,
			array(
				't'   => (string) $body['access_token'],
				'for' => $this->fingerprint(),
			),
			$ttl
		);
		return (string) $body['access_token'];
	}

	/** Changes when the credentials change, so a new key never uses an old token. */
	private function fingerprint() {
		return hash( 'sha256', trim( (string) $this->settings->get( 'live.account_id' ) ) . '|' . trim( (string) $this->settings->get( 'live.client_id' ) ) . '|' . trim( (string) $this->settings->get( 'live.client_secret' ) ) );
	}

	/**
	 * One API call.
	 *
	 * @return array|WP_Error Decoded body ([] for 204).
	 */
	private function call( $method, $path, $body = null, $retry = true ) {
		$token = $this->token();
		if ( is_wp_error( $token ) ) {
			return $token;
		}
		$args = array(
			'method'  => $method,
			'timeout' => 20,
			'headers' => array(
				'Authorization' => 'Bearer ' . $token,
				'Accept'        => 'application/json',
			),
		);
		if ( null !== $body ) {
			$args['headers']['Content-Type'] = 'application/json';
			$args['body']                    = wp_json_encode( $body );
		}
		$res = wp_remote_request( self::API . $path, $args );
		if ( is_wp_error( $res ) ) {
			return new WP_Error( 'zoom_unreachable', __( 'The site could not reach Zoom. Try again in a moment.', 'yalla-lms' ) );
		}
		$code = (int) wp_remote_retrieve_response_code( $res );
		$data = json_decode( (string) wp_remote_retrieve_body( $res ), true );
		$data = is_array( $data ) ? $data : array();
		if ( 401 === $code && $retry ) {
			delete_transient( self::CACHE );
			return $this->call( $method, $path, $body, false );
		}
		if ( $code < 200 || $code >= 300 ) {
			return new WP_Error( 'zoom_error', self::error_text( $code, $data ), array( 'status' => $code ) );
		}
		return $data;
	}

	/** Meeting defaults from the settings, as key => bool. */
	private function defaults() {
		$out = array();
		foreach ( array_merge( array_keys( self::DEFAULTS ), array( 'record_to_cloud' ) ) as $k ) {
			$out[ $k ] = $this->settings->enabled( 'live.meeting_defaults_' . $k );
		}
		return $out;
	}

	/** @return array|WP_Error id, join_url, password */
	public function create( array $session ) {
		$res = $this->call( 'POST', '/users/me/meetings', self::meeting_body( $session, $this->defaults() ) );
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$m = self::meeting_from( $res );
		return $m ? $m : new WP_Error( 'zoom_shape', __( 'Zoom answered without a meeting link. Try again.', 'yalla-lms' ) );
	}

	/** @return true|WP_Error */
	public function update( $meeting_id, array $session ) {
		$body = self::meeting_body( $session, $this->defaults() );
		unset( $body['type'] );
		$res = $this->call( 'PATCH', '/meetings/' . rawurlencode( (string) $meeting_id ), $body );
		return is_wp_error( $res ) ? $res : true;
	}

	/** @return true|WP_Error */
	public function delete( $meeting_id ) {
		$res = $this->call( 'DELETE', '/meetings/' . rawurlencode( (string) $meeting_id ) );
		return is_wp_error( $res ) ? $res : true;
	}

	/** @return string|WP_Error Recording link, '' when Zoom has none yet. */
	public function recording( $meeting_id ) {
		$res = $this->call( 'GET', '/meetings/' . rawurlencode( (string) $meeting_id ) . '/recordings' );
		if ( is_wp_error( $res ) ) {
			$data = $res->get_error_data();
			return isset( $data['status'] ) && 404 === (int) $data['status'] ? '' : $res;
		}
		return self::recording_from( $res );
	}
}
