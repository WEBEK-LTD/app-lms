<?php
/**
 * AWeber (API 1.0, OAuth 2.0).
 *
 * Settings › Integrations › AWeber keeps the client ID and secret of an
 * AWeber developer app. "Connect" sends the admin to AWeber's consent screen;
 * the answer comes back to the REST route pay/connect/aweber, which keeps the
 * tokens (server side only, never sent to the browser) and refreshes them
 * when they expire.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Lists;

use WP_Error;
use YallaExams\Core\Rest;
use YallaExams\Core\Settings;
use YallaExams\Integrations\Http;

defined( 'ABSPATH' ) || exit;

final class Aweber extends Service {

	const KEY       = 'aweber';
	const ON        = 'aweber_on';
	const LIST_KEY  = 'exam_aweber_list_id';
	const OPTION    = 'yalla_exams_aweber_auth';
	const AUTH_URL  = 'https://auth.aweber.com/oauth2/authorize';
	const TOKEN_URL = 'https://auth.aweber.com/oauth2/token';
	const API       = 'https://api.aweber.com/1.0';
	const SCOPES    = 'account.read list.read subscriber.read subscriber.write';

	public function name() {
		return 'AWeber';
	}

	public function about() {
		return __( 'Adds takers to an AWeber list. Connect your AWeber account once here.', 'yalla-exams' );
	}

	public function keys() {
		return array( 'aweber_client_id', 'aweber_client_secret' );
	}

	private static function client() {
		return array(
			'id'     => trim( (string) Settings::get( 'aweber_client_id', '' ) ),
			'secret' => trim( (string) Settings::get( 'aweber_client_secret', '' ) ),
		);
	}

	/** The saved connection (server side only). */
	public static function auth() {
		$a = get_option( self::OPTION, array() );
		return is_array( $a ) ? $a : array();
	}

	/** Is an account connected? */
	public static function connected() {
		$a = self::auth();
		return ! empty( $a['refresh_token'] ) && ! empty( $a['account_id'] );
	}

	/** The connected account's name, for the screen. */
	public static function account_name() {
		$a = self::auth();
		return (string) ( $a['account_name'] ?? '' );
	}

	public function ready() {
		$c = self::client();
		return '' !== $c['id'] && '' !== $c['secret'] && self::connected();
	}

	public function missing() {
		$c = self::client();
		if ( '' === $c['id'] || '' === $c['secret'] ) {
			return __( 'Add the AWeber client ID and secret in Exam settings › Integrations, then connect your account.', 'yalla-exams' );
		}
		return __( 'Connect your AWeber account in Exam settings › Integrations.', 'yalla-exams' );
	}

	/** Where AWeber sends the admin back (add it to the AWeber app). */
	public static function redirect_uri() {
		return Rest::url( 'pay/connect/aweber' );
	}

	/**
	 * The consent screen address, with a one-time state tied to this admin.
	 *
	 * @param int $user_id Admin.
	 * @return string '' without a client ID.
	 */
	public static function connect_url( $user_id ) {
		$c = self::client();
		if ( '' === $c['id'] ) {
			return '';
		}
		$state = wp_generate_password( 32, false, false );
		set_transient( 'yalla_exams_aweber_state_' . $state, (int) $user_id, 15 * MINUTE_IN_SECONDS );
		return add_query_arg(
			array(
				'response_type' => 'code',
				'client_id'     => rawurlencode( $c['id'] ),
				'redirect_uri'  => rawurlencode( self::redirect_uri() ),
				'scope'         => rawurlencode( self::SCOPES ),
				'state'         => $state,
			),
			self::AUTH_URL
		);
	}

	/**
	 * Takes the one-time state back: the admin who started, or 0.
	 *
	 * @param string $state State.
	 * @return int
	 */
	public static function take_state( $state ) {
		$state = preg_replace( '/[^A-Za-z0-9]/', '', (string) $state );
		if ( '' === $state ) {
			return 0;
		}
		$uid = (int) get_transient( 'yalla_exams_aweber_state_' . $state );
		delete_transient( 'yalla_exams_aweber_state_' . $state );
		return $uid;
	}

	/** One token request (code or refresh). */
	private static function token( array $form ) {
		$c   = self::client();
		$res = Http::json(
			'AWeber',
			'POST',
			self::TOKEN_URL,
			array(
				'headers' => array( 'Authorization' => Http::basic( $c['id'], $c['secret'] ) ),
				'form'    => $form,
			)
		);
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		if ( empty( $res['access_token'] ) ) {
			return new WP_Error( 'yalla_exams_aweber', __( 'AWeber didn’t give an access token.', 'yalla-exams' ) );
		}
		return $res;
	}

	/**
	 * Finishes the connection with the code AWeber sent back.
	 *
	 * @param string $code Code.
	 * @return true|WP_Error
	 */
	public static function finish( $code ) {
		$res = self::token(
			array(
				'grant_type'   => 'authorization_code',
				'code'         => (string) $code,
				'redirect_uri' => self::redirect_uri(),
			)
		);
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$auth = array(
			'access_token'  => (string) $res['access_token'],
			'refresh_token' => (string) ( $res['refresh_token'] ?? '' ),
			'expires_at'    => time() + (int) ( $res['expires_in'] ?? 3600 ) - 60,
		);
		$acc  = Http::json( 'AWeber', 'GET', self::API . '/accounts', array( 'headers' => array( 'Authorization' => 'Bearer ' . $auth['access_token'] ) ) );
		if ( is_wp_error( $acc ) ) {
			return $acc;
		}
		$first = $acc['entries'][0] ?? null;
		if ( ! is_array( $first ) || empty( $first['id'] ) ) {
			return new WP_Error( 'yalla_exams_aweber', __( 'No AWeber account was found for this sign-in.', 'yalla-exams' ) );
		}
		$auth['account_id']   = (string) $first['id'];
		$auth['account_name'] = sanitize_text_field( (string) ( $first['company'] ?? $first['id'] ) );
		update_option( self::OPTION, $auth, false );
		return true;
	}

	/** Forgets the connection. */
	public static function disconnect() {
		delete_option( self::OPTION );
	}

	/** A valid access token (refreshed when needed). */
	private static function access() {
		$a = self::auth();
		if ( empty( $a['refresh_token'] ) ) {
			return new WP_Error( 'yalla_exams_aweber', __( 'Connect your AWeber account in Exam settings › Integrations.', 'yalla-exams' ) );
		}
		if ( ! empty( $a['access_token'] ) && (int) ( $a['expires_at'] ?? 0 ) > time() ) {
			return (string) $a['access_token'];
		}
		$res = self::token(
			array(
				'grant_type'    => 'refresh_token',
				'refresh_token' => (string) $a['refresh_token'],
			)
		);
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$a['access_token']  = (string) $res['access_token'];
		$a['refresh_token'] = ! empty( $res['refresh_token'] ) ? (string) $res['refresh_token'] : $a['refresh_token'];
		$a['expires_at']    = time() + (int) ( $res['expires_in'] ?? 3600 ) - 60;
		update_option( self::OPTION, $a, false );
		return $a['access_token'];
	}

	private function call( $method, $path, $body = null ) {
		$token = self::access();
		if ( is_wp_error( $token ) ) {
			return $token;
		}
		$args = array( 'headers' => array( 'Authorization' => 'Bearer ' . $token ) );
		if ( null !== $body ) {
			$args['json'] = $body;
		}
		return Http::json( 'AWeber', $method, self::API . $path, $args );
	}

	private static function account( array $o ) {
		$s   = isset( $o['s'] ) && is_array( $o['s'] ) ? $o['s'] : array();
		$own = self::id( $s['aweber_account_id'] ?? '' );
		return '' !== $own ? $own : self::id( self::auth()['account_id'] ?? '' );
	}

	public function lists() {
		if ( ! $this->ready() ) {
			return $this->not_ready();
		}
		$res = $this->call( 'GET', '/accounts/' . rawurlencode( self::account( array() ) ) . '/lists?ws.size=100' );
		return is_wp_error( $res ) ? $res : self::pairs( $res['entries'] ?? array(), 'id', 'name' );
	}

	public function subscribe( array $p, $list_id, array $o = array() ) {
		$list_id = self::id( $list_id );
		if ( '' === $list_id ) {
			return new WP_Error( 'yalla_exams_list', __( 'Choose an AWeber list on the exam.', 'yalla-exams' ) );
		}
		$body = array(
			'email' => (string) $p['email'],
			'name'  => (string) $p['name'],
		);
		$tags = array_values( array_filter( array_map( 'strval', (array) ( $o['tags'] ?? array() ) ), 'strlen' ) );
		if ( $tags ) {
			$body['tags'] = $tags;
		}
		$res = $this->call( 'POST', '/accounts/' . rawurlencode( self::account( $o ) ) . '/lists/' . rawurlencode( $list_id ) . '/subscribers', $body );
		// 400 "already subscribed" is fine.
		if ( is_wp_error( $res ) && ! ( 400 === (int) ( $res->get_error_data()['status'] ?? 0 ) && false !== stripos( $res->get_error_message(), 'already' ) ) ) {
			return $res;
		}
		return true;
	}
}
