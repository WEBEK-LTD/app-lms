<?php
/**
 * Mailchimp (Marketing API 3.0): audiences, double opt-in and tags.
 *
 * The key ends in its data centre ("…-us21"). Members are added or updated
 * with PUT /lists/{list}/members/{md5(lowercase email)}; tags go through
 * POST …/tags. With Yalla LMS, an empty key here uses its Mailchimp key.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Lists;

use WP_Error;
use YallaExams\Integrations\Http;
use YallaExams\Integrations\Lms_Bridge;

defined( 'ABSPATH' ) || exit;

final class Mailchimp extends Service {

	const KEY      = 'mailchimp';
	const ON       = 'mailchimp_on';
	const LIST_KEY = 'exam_mailchimp_list';

	public function name() {
		return 'Mailchimp';
	}

	public function about() {
		return __( 'Adds takers to an audience, with double opt-in and tags by score range when the exam asks for them.', 'yalla-exams' );
	}

	public function keys() {
		return array( 'mailchimp_api_key' );
	}

	/** The data centre of a key ("us21"), or ''. */
	public static function dc( $key ) {
		$key = trim( (string) $key );
		$pos = strrpos( $key, '-' );
		if ( false === $pos ) {
			return '';
		}
		$dc = strtolower( substr( $key, $pos + 1 ) );
		return preg_match( '/^[a-z]{2,4}[0-9]{1,3}$/', $dc ) ? $dc : '';
	}

	/** Mailchimp's member id: md5 of the lower-case email. */
	public static function member_hash( $email ) {
		return md5( strtolower( trim( (string) $email ) ) );
	}

	private static function key() {
		return Lms_Bridge::credential( 'mailchimp_api_key' );
	}

	public function ready() {
		return '' !== self::dc( self::key() );
	}

	private function call( $method, $path, $body = null ) {
		$key = self::key();
		$dc  = self::dc( $key );
		if ( '' === $dc ) {
			return new WP_Error( 'yalla_exams_key', __( 'The Mailchimp API key should end with its data centre, like -us21.', 'yalla-exams' ) );
		}
		$args = array( 'headers' => array( 'Authorization' => Http::basic( 'yalla', $key ) ) );
		if ( null !== $body ) {
			$args['json'] = $body;
		}
		return Http::json( 'Mailchimp', $method, 'https://' . $dc . '.api.mailchimp.com/3.0' . $path, $args );
	}

	public function lists() {
		$res = $this->call( 'GET', '/lists?count=200&fields=lists.id,lists.name' );
		return is_wp_error( $res ) ? $res : self::pairs( $res['lists'] ?? array(), 'id', 'name' );
	}

	/**
	 * The member body.
	 *
	 * @param array $p      Person.
	 * @param bool  $double Double opt-in.
	 * @return array
	 */
	public static function member_body( array $p, $double ) {
		return array(
			'email_address' => (string) $p['email'],
			'status_if_new' => $double ? 'pending' : 'subscribed',
			'merge_fields'  => array(
				'FNAME' => (string) $p['first'],
				'LNAME' => (string) $p['last'],
			),
		);
	}

	public function subscribe( array $p, $list_id, array $o = array() ) {
		$list_id = self::id( $list_id );
		if ( '' === $list_id ) {
			return new WP_Error( 'yalla_exams_list', __( 'Choose a Mailchimp audience on the exam.', 'yalla-exams' ) );
		}
		$path = '/lists/' . rawurlencode( $list_id ) . '/members/' . self::member_hash( $p['email'] );
		$res  = $this->call( 'PUT', $path, self::member_body( $p, ! empty( $o['double_optin'] ) ) );
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$tags = array_values( array_filter( array_map( 'strval', (array) ( $o['tags'] ?? array() ) ), 'strlen' ) );
		if ( $tags ) {
			$res = $this->call(
				'POST',
				$path . '/tags',
				array(
					'tags' => array_map(
						function ( $t ) {
							return array(
								'name'   => mb_substr( $t, 0, 100 ),
								'status' => 'active',
							);
						},
						$tags
					),
				)
			);
			if ( is_wp_error( $res ) ) {
				return $res;
			}
		}
		return true;
	}
}
