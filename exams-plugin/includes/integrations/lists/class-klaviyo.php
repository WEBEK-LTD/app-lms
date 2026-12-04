<?php
/**
 * Klaviyo (2024 API with a revision header): lists, and adding a profile to
 * a list (the profile is created or updated first).
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Lists;

use WP_Error;
use YallaExams\Core\Settings;
use YallaExams\Integrations\Http;

defined( 'ABSPATH' ) || exit;

final class Klaviyo extends Service {

	const KEY      = 'klaviyo';
	const ON       = 'klaviyo_on';
	const LIST_KEY = 'exam_klaviyo_list';
	const BASE     = 'https://a.klaviyo.com/api';
	const REVISION = '2024-10-15';

	public function name() {
		return 'Klaviyo';
	}

	public function about() {
		return __( 'Adds takers to a Klaviyo list. Use a private API key with list and profile access.', 'yalla-exams' );
	}

	public function keys() {
		return array( 'klaviyo_api_key' );
	}

	private static function key() {
		return trim( (string) Settings::get( 'klaviyo_api_key', '' ) );
	}

	public function ready() {
		return '' !== self::key();
	}

	private function call( $method, $path, $body = null ) {
		if ( ! $this->ready() ) {
			return $this->not_ready();
		}
		$args = array(
			'headers' => array(
				'Authorization' => 'Klaviyo-API-Key ' . self::key(),
				'revision'      => self::REVISION,
				'Accept'        => 'application/vnd.api+json',
			),
		);
		if ( null !== $body ) {
			$args['json'] = $body;
		}
		return Http::json( 'Klaviyo', $method, self::BASE . $path, $args );
	}

	public function lists() {
		$res = $this->call( 'GET', '/lists' );
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$out = array();
		foreach ( (array) ( $res['data'] ?? array() ) as $l ) {
			if ( is_array( $l ) && isset( $l['id'] ) ) {
				$out[ (string) $l['id'] ] = sanitize_text_field( (string) ( $l['attributes']['name'] ?? $l['id'] ) );
			}
		}
		return $out;
	}

	public function subscribe( array $p, $list_id, array $o = array() ) {
		$list_id = self::id( $list_id );
		if ( '' === $list_id ) {
			return new WP_Error( 'yalla_exams_list', __( 'Choose a Klaviyo list on the exam.', 'yalla-exams' ) );
		}
		$res = $this->call(
			'POST',
			'/profile-import',
			array(
				'data' => array(
					'type'       => 'profile',
					'attributes' => array_filter(
						array(
							'email'      => (string) $p['email'],
							'first_name' => (string) $p['first'],
							'last_name'  => (string) $p['last'],
						),
						'strlen'
					),
				),
			)
		);
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$pid = (string) ( $res['data']['id'] ?? '' );
		if ( '' === $pid ) {
			return new WP_Error( 'yalla_exams_api', __( 'Klaviyo didn’t return the profile.', 'yalla-exams' ) );
		}
		$res = $this->call(
			'POST',
			'/lists/' . rawurlencode( $list_id ) . '/relationships/profiles',
			array(
				'data' => array(
					array(
						'type' => 'profile',
						'id'   => $pid,
					),
				),
			)
		);
		return is_wp_error( $res ) ? $res : true;
	}
}
