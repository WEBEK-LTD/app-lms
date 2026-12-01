<?php
/**
 * Settings › Integrations › ActiveCampaign (API v3).
 *
 * Requests go to {API URL}/api/3/… with the "Api-Token" header. A person is
 * created or updated with POST /contact/sync, added to the chosen list with
 * POST /contactLists (status 1), and tagged with each course name (the tag is
 * found with GET /tags?search= or made with POST /tags, then POST /contactTags).
 * People who turned marketing messages off are never added, and are
 * unsubscribed from the list (status 2) when they turn them off later.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations;

use WP_Error;

defined( 'ABSPATH' ) || exit;

final class ActiveCampaign {

	/**
	 * The account's API base, from what the admin pasted ("https://acme.api-us1.com", with or without /api/3).
	 *
	 * @param string $url Pasted address.
	 * @return string '' when it isn't an https address.
	 */
	public static function base( $url ) {
		$url = trim( (string) $url );
		$p   = wp_parse_url( $url );
		if ( empty( $p['host'] ) || 'https' !== strtolower( (string) ( $p['scheme'] ?? '' ) ) ) {
			return '';
		}
		return 'https://' . strtolower( $p['host'] ) . '/api/3';
	}

	private static function settings() {
		$s = yalla_lms()->settings();
		return array(
			'base' => self::base( (string) $s->get( 'integrations.activecampaign.api_url', '' ) ),
			'key'  => trim( (string) $s->get( 'integrations.activecampaign.api_key', '' ) ),
			'list' => (int) $s->get( 'integrations.activecampaign.list', 0 ),
		);
	}

	public static function ready() {
		$c = self::settings();
		return yalla_lms()->settings()->enabled( 'integrations.activecampaign.enabled' ) && '' !== $c['base'] && '' !== $c['key'];
	}

	/**
	 * One API call.
	 *
	 * @param string     $method HTTP method.
	 * @param string     $path   Path after /api/3.
	 * @param array|null $body   JSON body.
	 * @return array|WP_Error
	 */
	public static function call( $method, $path, $body = null ) {
		$c = self::settings();
		if ( '' === $c['base'] || '' === $c['key'] ) {
			return new WP_Error( 'ac_settings', __( 'Add the ActiveCampaign API URL and key, then save.', 'yalla-lms' ) );
		}
		$args = array(
			'method'  => $method,
			'timeout' => 15,
			'headers' => array(
				'Api-Token' => $c['key'],
				'Accept'    => 'application/json',
			),
		);
		if ( null !== $body ) {
			$args['headers']['Content-Type'] = 'application/json';
			$args['body']                    = wp_json_encode( $body );
		}
		$r = wp_remote_request( $c['base'] . $path, $args );
		if ( is_wp_error( $r ) ) {
			return new WP_Error( 'ac_http', __( 'Could not reach ActiveCampaign.', 'yalla-lms' ) );
		}
		$code = (int) wp_remote_retrieve_response_code( $r );
		$data = json_decode( (string) wp_remote_retrieve_body( $r ), true );
		if ( $code < 200 || $code >= 300 ) {
			$why = is_array( $data ) && ! empty( $data['message'] ) ? sanitize_text_field( (string) $data['message'] ) : ( is_array( $data ) && ! empty( $data['errors'][0]['title'] ) ? sanitize_text_field( (string) $data['errors'][0]['title'] ) : '' );
			/* translators: 1: HTTP status 2: ActiveCampaign's reason */
			return new WP_Error( 'ac_api', trim( sprintf( __( 'ActiveCampaign answered %1$d. %2$s', 'yalla-lms' ), $code, $why ) ), array( 'status' => $code ) );
		}
		return is_array( $data ) ? $data : array();
	}

	/**
	 * Lists for the picker.
	 *
	 * @return array|WP_Error [ { id, name } ]
	 */
	public static function lists() {
		$res = self::call( 'GET', '/lists?limit=100' );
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
	 * Creates or updates a contact, adds them to the list, and tags them.
	 *
	 * @param array    $person email, first, last, phone.
	 * @param string[] $tags   Tag names.
	 * @return true|WP_Error
	 */
	public static function sync( array $person, array $tags = array() ) {
		$res = self::call(
			'POST',
			'/contact/sync',
			array(
				'contact' => array(
					'email'     => $person['email'],
					'firstName' => $person['first'],
					'lastName'  => $person['last'],
					'phone'     => $person['phone'],
				),
			)
		);
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$contact = (int) ( $res['contact']['id'] ?? 0 );
		if ( ! $contact ) {
			return new WP_Error( 'ac_api', __( 'ActiveCampaign didn’t return the contact.', 'yalla-lms' ) );
		}
		$list = self::settings()['list'];
		if ( $list ) {
			$res = self::call(
				'POST',
				'/contactLists',
				array(
					'contactList' => array(
						'list'    => $list,
						'contact' => $contact,
						'status'  => 1,
					),
				)
			);
			if ( is_wp_error( $res ) ) {
				return $res;
			}
		}
		foreach ( $tags as $name ) {
			$tag = self::tag_id( (string) $name );
			if ( is_wp_error( $tag ) ) {
				return $tag;
			}
			$res = self::call(
				'POST',
				'/contactTags',
				array(
					'contactTag' => array(
						'contact' => $contact,
						'tag'     => $tag,
					),
				)
			);
			if ( is_wp_error( $res ) && 422 !== (int) ( $res->get_error_data()['status'] ?? 0 ) ) {
				return $res;
			}
		}
		return true;
	}

	/**
	 * The id of a contact tag, made when missing.
	 *
	 * @param string $name Tag.
	 * @return int|WP_Error
	 */
	private static function tag_id( $name ) {
		$name = mb_substr( $name, 0, 200 );
		$res  = self::call( 'GET', '/tags?search=' . rawurlencode( $name ) );
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		foreach ( (array) ( $res['tags'] ?? array() ) as $t ) {
			if ( isset( $t['tag'] ) && 0 === strcasecmp( (string) $t['tag'], $name ) ) {
				return (int) $t['id'];
			}
		}
		$res = self::call(
			'POST',
			'/tags',
			array(
				'tag' => array(
					'tag'         => $name,
					'tagType'     => 'contact',
					'description' => __( 'Course in Yalla LMS', 'yalla-lms' ),
				),
			)
		);
		return is_wp_error( $res ) ? $res : (int) ( $res['tag']['id'] ?? 0 );
	}

	/**
	 * Unsubscribes a person from the list (marketing messages turned off).
	 *
	 * @param string $email Email.
	 * @return true|WP_Error
	 */
	public static function unsubscribe( $email ) {
		$list = self::settings()['list'];
		if ( ! $list ) {
			return true;
		}
		$res = self::call( 'GET', '/contacts?email=' . rawurlencode( (string) $email ) );
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$contact = (int) ( $res['contacts'][0]['id'] ?? 0 );
		if ( ! $contact ) {
			return true;
		}
		$res = self::call(
			'POST',
			'/contactLists',
			array(
				'contactList' => array(
					'list'    => $list,
					'contact' => $contact,
					'status'  => 2,
				),
			)
		);
		return is_wp_error( $res ) ? $res : true;
	}
}
