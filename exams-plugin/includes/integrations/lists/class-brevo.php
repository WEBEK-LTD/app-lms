<?php
/**
 * Brevo, formerly Sendinblue (API v3): contact lists, and adding contacts.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Lists;

use WP_Error;
use YallaExams\Core\Settings;
use YallaExams\Integrations\Http;

defined( 'ABSPATH' ) || exit;

final class Brevo extends Service {

	const KEY      = 'brevo';
	const ON       = 'brevo_on';
	const LIST_KEY = 'brevo_list_id';
	const BASE     = 'https://api.brevo.com/v3';

	public function name() {
		return 'Brevo';
	}

	public function about() {
		return __( 'Adds takers to a Brevo contact list.', 'yalla-exams' );
	}

	public function keys() {
		return array( 'brevo_api_key' );
	}

	private static function key() {
		return trim( (string) Settings::get( 'brevo_api_key', '' ) );
	}

	public function ready() {
		return '' !== self::key();
	}

	private function call( $method, $path, $body = null ) {
		if ( ! $this->ready() ) {
			return $this->not_ready();
		}
		$args = array( 'headers' => array( 'api-key' => self::key() ) );
		if ( null !== $body ) {
			$args['json'] = $body;
		}
		return Http::json( 'Brevo', $method, self::BASE . $path, $args );
	}

	public function lists() {
		$res = $this->call( 'GET', '/contacts/lists?limit=50' );
		return is_wp_error( $res ) ? $res : self::pairs( $res['lists'] ?? array(), 'id', 'name' );
	}

	public function subscribe( array $p, $list_id, array $o = array() ) {
		$list_id = (int) preg_replace( '/\D/', '', (string) $list_id );
		if ( ! $list_id ) {
			return new WP_Error( 'yalla_exams_list', __( 'Choose a Brevo list on the exam.', 'yalla-exams' ) );
		}
		$res = $this->call(
			'POST',
			'/contacts',
			array(
				'email'         => (string) $p['email'],
				'attributes'    => (object) array_filter(
					array(
						'FIRSTNAME' => (string) $p['first'],
						'LASTNAME'  => (string) $p['last'],
					),
					'strlen'
				),
				'listIds'       => array( $list_id ),
				'updateEnabled' => true,
			)
		);
		return is_wp_error( $res ) ? $res : true;
	}
}
