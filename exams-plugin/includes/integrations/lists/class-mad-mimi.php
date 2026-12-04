<?php
/**
 * Mad Mimi: audience lists (by name) and adding members.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Lists;

use WP_Error;
use YallaExams\Core\Settings;
use YallaExams\Integrations\Http;

defined( 'ABSPATH' ) || exit;

final class Mad_Mimi extends Service {

	const KEY      = 'mad_mimi';
	const ON       = 'mad_mimi_on';
	const LIST_KEY = 'exam_mad_mimi_list';
	const BASE     = 'https://api.madmimi.com';

	public function name() {
		return 'Mad Mimi';
	}

	public function about() {
		return __( 'Adds takers to a Mad Mimi audience list.', 'yalla-exams' );
	}

	public function keys() {
		return array( 'mad_mimi_user', 'mad_mimi_api_key' );
	}

	private static function auth() {
		return array(
			'username' => trim( (string) Settings::get( 'mad_mimi_user', '' ) ),
			'api_key'  => trim( (string) Settings::get( 'mad_mimi_api_key', '' ) ),
		);
	}

	public function ready() {
		$a = self::auth();
		return '' !== $a['username'] && '' !== $a['api_key'];
	}

	public function missing() {
		return __( 'Add the Mad Mimi user name (your account email) and API key in Exam settings › Integrations first.', 'yalla-exams' );
	}

	public function lists() {
		if ( ! $this->ready() ) {
			return $this->not_ready();
		}
		$res = Http::json( 'Mad Mimi', 'GET', add_query_arg( array_map( 'rawurlencode', self::auth() ), self::BASE . '/audience_lists/lists.json' ) );
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$out = array();
		foreach ( $res as $l ) {
			if ( is_array( $l ) && isset( $l['name'] ) ) {
				$out[ (string) $l['name'] ] = sanitize_text_field( (string) $l['name'] );
			}
		}
		return $out;
	}

	public function subscribe( array $p, $list_id, array $o = array() ) {
		$list_id = sanitize_text_field( (string) $list_id );
		if ( '' === $list_id ) {
			return new WP_Error( 'yalla_exams_list', __( 'Choose a Mad Mimi list on the exam.', 'yalla-exams' ) );
		}
		$res = Http::json(
			'Mad Mimi',
			'POST',
			self::BASE . '/audience_lists/' . rawurlencode( $list_id ) . '/add',
			array(
				'form' => array_merge(
					self::auth(),
					array(
						'email'      => (string) $p['email'],
						'first_name' => (string) $p['first'],
						'last_name'  => (string) $p['last'],
					)
				),
			)
		);
		return is_wp_error( $res ) ? $res : true;
	}
}
