<?php
/**
 * One small HTTP helper for every outside service (WordPress HTTP API only).
 *
 * Errors never carry a key, a token or a request body: only the service's
 * name, the HTTP status and the service's own short reason, cleaned. Nothing
 * here writes to a log.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations;

use WP_Error;

defined( 'ABSPATH' ) || exit;

final class Http {

	/**
	 * A request whose answer is JSON.
	 *
	 * @param string $name    Service name, for messages ("Mailchimp").
	 * @param string $method  GET, POST, PUT, PATCH, DELETE.
	 * @param string $url     Full address (https only).
	 * @param array  $args    headers (array), json (array: sent as JSON), form (array: sent as a form), body (string), timeout.
	 * @return array|WP_Error Decoded answer (an empty array for an empty body), or why not.
	 */
	public static function json( $name, $method, $url, array $args = array() ) {
		if ( 0 !== strpos( (string) $url, 'https://' ) ) {
			/* translators: %s: service name */
			return new WP_Error( 'yalla_exams_http', sprintf( __( '%s: the address must start with https://.', 'yalla-exams' ), $name ) );
		}
		$req = array(
			'method'      => strtoupper( (string) $method ),
			'timeout'     => isset( $args['timeout'] ) ? (int) $args['timeout'] : 15,
			'redirection' => 2,
			'headers'     => array_merge( array( 'Accept' => 'application/json' ), (array) ( $args['headers'] ?? array() ) ),
		);
		if ( isset( $args['json'] ) ) {
			$req['headers']['Content-Type'] = 'application/json; charset=utf-8';
			$req['body']                    = wp_json_encode( $args['json'] );
		} elseif ( isset( $args['form'] ) ) {
			$req['body'] = (array) $args['form'];
		} elseif ( isset( $args['body'] ) ) {
			$req['body'] = (string) $args['body'];
		}
		$r = wp_remote_request( $url, $req );
		if ( is_wp_error( $r ) ) {
			/* translators: %s: service name */
			return new WP_Error( 'yalla_exams_http', sprintf( __( 'Could not reach %s. Try again in a minute.', 'yalla-exams' ), $name ), array( 'status' => 0 ) );
		}
		$code = (int) wp_remote_retrieve_response_code( $r );
		$raw  = (string) wp_remote_retrieve_body( $r );
		$data = '' === trim( $raw ) ? array() : json_decode( $raw, true );
		if ( $code < 200 || $code >= 300 ) {
			/* translators: 1: service name 2: HTTP status 3: the service's reason */
			$why = trim( sprintf( __( '%1$s answered %2$d. %3$s', 'yalla-exams' ), $name, $code, self::reason( $data ) ) );
			// Which part of the request the service refused, when it says so (Stripe).
			$param = $data['error']['param'] ?? '';
			return new WP_Error(
				'yalla_exams_api',
				$why,
				array(
					'status' => $code,
					'param'  => is_string( $param ) ? mb_substr( sanitize_text_field( $param ), 0, 100 ) : '',
				)
			);
		}
		return is_array( $data ) ? $data : array( 'raw' => mb_substr( sanitize_text_field( $raw ), 0, 200 ) );
	}

	/**
	 * A short, clean reason from an error answer (the usual fields services use).
	 *
	 * @param mixed $data Decoded answer.
	 * @return string
	 */
	public static function reason( $data ) {
		if ( ! is_array( $data ) ) {
			return '';
		}
		foreach ( array( 'detail', 'message', 'error_description', 'error', 'Message', 'title', 'msg' ) as $k ) {
			if ( isset( $data[ $k ] ) && is_string( $data[ $k ] ) && '' !== $data[ $k ] ) {
				return mb_substr( sanitize_text_field( $data[ $k ] ), 0, 200 );
			}
			if ( isset( $data[ $k ]['message'] ) && is_string( $data[ $k ]['message'] ) ) {
				return mb_substr( sanitize_text_field( $data[ $k ]['message'] ), 0, 200 );
			}
		}
		if ( isset( $data['errors'][0] ) ) {
			$e = $data['errors'][0];
			if ( is_string( $e ) ) {
				return mb_substr( sanitize_text_field( $e ), 0, 200 );
			}
			if ( is_array( $e ) ) {
				foreach ( array( 'detail', 'message', 'title' ) as $k ) {
					if ( isset( $e[ $k ] ) && is_string( $e[ $k ] ) ) {
						return mb_substr( sanitize_text_field( $e[ $k ] ), 0, 200 );
					}
				}
			}
		}
		return '';
	}

	/** HTTP Basic credentials header value. */
	public static function basic( $user, $pass ) {
		return 'Basic ' . base64_encode( $user . ':' . $pass ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions -- HTTP Basic credentials.
	}

	/**
	 * Is this a public https address on another host (not this site's network)?
	 * Used for addresses an admin pastes (webhooks), so requests don't reach
	 * private networks.
	 *
	 * @param string $url Address.
	 * @return bool
	 */
	public static function public_url( $url ) {
		$p = wp_parse_url( (string) $url );
		if ( ! is_array( $p ) || 'https' !== strtolower( (string) ( $p['scheme'] ?? '' ) ) || empty( $p['host'] ) ) {
			return false;
		}
		return (bool) wp_http_validate_url( (string) $url );
	}
}
