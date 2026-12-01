<?php
/**
 * Settings › Integrations › Mailchimp (Marketing API 3.0).
 *
 * The API key ends in its data centre ("…-us21"), which names the host
 * https://us21.api.mailchimp.com/3.0. Members are added or updated with
 * PUT /lists/{list}/members/{md5(lowercase email)} and tagged with the course
 * name through POST …/tags. A student who turned marketing messages off is
 * never added, and is unsubscribed when they turn them off later.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations;

use WP_Error;

defined( 'ABSPATH' ) || exit;

final class Mailchimp {

	/**
	 * The data centre of an API key ("us21"), or '' when the key has none.
	 *
	 * @param string $key API key.
	 * @return string
	 */
	public static function dc( $key ) {
		$key = trim( (string) $key );
		$pos = strrpos( $key, '-' );
		if ( false === $pos ) {
			return '';
		}
		$dc = strtolower( substr( $key, $pos + 1 ) );
		return preg_match( '/^[a-z]{2,4}[0-9]{1,3}$/', $dc ) ? $dc : '';
	}

	/** The member id Mailchimp uses: md5 of the lower-case email. */
	public static function member_hash( $email ) {
		return md5( strtolower( trim( (string) $email ) ) );
	}

	/**
	 * The member body for PUT /lists/{id}/members/{hash}.
	 *
	 * @param string $email Email.
	 * @param string $first First name.
	 * @param string $last  Last name.
	 * @param string $phone Phone with country code, or ''.
	 * @return array
	 */
	public static function member_body( $email, $first, $last, $phone = '' ) {
		$merge = array(
			'FNAME' => (string) $first,
			'LNAME' => (string) $last,
		);
		if ( '' !== $phone ) {
			$merge['PHONE'] = (string) $phone;
		}
		return array(
			'email_address' => (string) $email,
			'status_if_new' => 'subscribed',
			'merge_fields'  => $merge,
		);
	}

	private static function key() {
		return trim( (string) yalla_lms()->settings()->get( 'integrations.mailchimp.api_key', '' ) );
	}

	public static function ready() {
		$s = yalla_lms()->settings();
		return $s->enabled( 'integrations.mailchimp.enabled' ) && '' !== self::dc( self::key() ) && '' !== trim( (string) $s->get( 'integrations.mailchimp.audience', '' ) );
	}

	/**
	 * One API call.
	 *
	 * @param string     $method HTTP method.
	 * @param string     $path   Path after /3.0.
	 * @param array|null $body   JSON body.
	 * @param string     $key    API key (the saved one by default).
	 * @return array|WP_Error
	 */
	public static function call( $method, $path, $body = null, $key = null ) {
		$key = null === $key ? self::key() : $key;
		$dc  = self::dc( $key );
		if ( '' === $dc ) {
			return new WP_Error( 'mailchimp_key', __( 'The Mailchimp API key should end with its data centre, like -us21.', 'yalla-lms' ) );
		}
		$args = array(
			'method'  => $method,
			'timeout' => 15,
			'headers' => array(
				'Authorization' => 'Basic ' . base64_encode( 'yalla:' . $key ), // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions
				'Accept'        => 'application/json',
			),
		);
		if ( null !== $body ) {
			$args['headers']['Content-Type'] = 'application/json';
			$args['body']                    = wp_json_encode( $body );
		}
		$r = wp_remote_request( 'https://' . $dc . '.api.mailchimp.com/3.0' . $path, $args );
		if ( is_wp_error( $r ) ) {
			return new WP_Error( 'mailchimp_http', __( 'Could not reach Mailchimp.', 'yalla-lms' ) );
		}
		$code = (int) wp_remote_retrieve_response_code( $r );
		$data = json_decode( (string) wp_remote_retrieve_body( $r ), true );
		if ( $code < 200 || $code >= 300 ) {
			$why = is_array( $data ) && ! empty( $data['detail'] ) ? sanitize_text_field( (string) $data['detail'] ) : '';
			/* translators: 1: HTTP status 2: Mailchimp's reason */
			return new WP_Error( 'mailchimp_api', trim( sprintf( __( 'Mailchimp answered %1$d. %2$s', 'yalla-lms' ), $code, $why ) ), array( 'status' => $code ) );
		}
		return is_array( $data ) ? $data : array();
	}

	/**
	 * Audiences for the picker.
	 *
	 * @return array|WP_Error [ { id, name } ]
	 */
	public static function lists() {
		$res = self::call( 'GET', '/lists?count=100&fields=lists.id,lists.name' );
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$out = array();
		foreach ( (array) ( $res['lists'] ?? array() ) as $l ) {
			$out[] = array(
				'id'   => (string) $l['id'],
				'name' => (string) $l['name'],
			);
		}
		return $out;
	}

	/**
	 * Adds or updates a person, and tags them.
	 *
	 * @param array    $person email, first, last, phone.
	 * @param string[] $tags   Tag names.
	 * @return true|WP_Error
	 */
	public static function upsert( array $person, array $tags = array() ) {
		$list = rawurlencode( trim( (string) yalla_lms()->settings()->get( 'integrations.mailchimp.audience', '' ) ) );
		$hash = self::member_hash( $person['email'] );
		$res  = self::call( 'PUT', '/lists/' . $list . '/members/' . $hash, self::member_body( $person['email'], $person['first'], $person['last'], $person['phone'] ) );
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		if ( $tags ) {
			$res = self::call(
				'POST',
				'/lists/' . $list . '/members/' . $hash . '/tags',
				array(
					'tags' => array_map(
						function ( $t ) {
							return array(
								'name'   => mb_substr( (string) $t, 0, 100 ),
								'status' => 'active',
							);
						},
						array_values( $tags )
					),
				)
			);
		}
		return is_wp_error( $res ) ? $res : true;
	}

	/**
	 * Marks a person unsubscribed (they turned marketing messages off).
	 *
	 * @param string $email Email.
	 * @return true|WP_Error
	 */
	public static function unsubscribe( $email ) {
		$list = rawurlencode( trim( (string) yalla_lms()->settings()->get( 'integrations.mailchimp.audience', '' ) ) );
		$res  = self::call( 'PATCH', '/lists/' . $list . '/members/' . self::member_hash( $email ), array( 'status' => 'unsubscribed' ) );
		return is_wp_error( $res ) && 404 !== (int) ( $res->get_error_data()['status'] ?? 0 ) ? $res : true;
	}
}
