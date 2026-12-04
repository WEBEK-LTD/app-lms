<?php
/**
 * MailerLite (connect.mailerlite.com API): groups, and adding subscribers.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Lists;

use WP_Error;
use YallaExams\Core\Settings;
use YallaExams\Integrations\Http;

defined( 'ABSPATH' ) || exit;

final class MailerLite extends Service {

	const KEY      = 'mailerlite';
	const ON       = 'mailer_lite_on';
	const LIST_KEY = 'mailer_lite_group_id';
	const BASE     = 'https://connect.mailerlite.com/api';

	public function name() {
		return 'MailerLite';
	}

	public function about() {
		return __( 'Adds takers to a MailerLite group.', 'yalla-exams' );
	}

	public function keys() {
		return array( 'mailer_lite_api_key' );
	}

	private static function key() {
		return trim( (string) Settings::get( 'mailer_lite_api_key', '' ) );
	}

	public function ready() {
		return '' !== self::key();
	}

	private function call( $method, $path, $body = null ) {
		if ( ! $this->ready() ) {
			return $this->not_ready();
		}
		$args = array( 'headers' => array( 'Authorization' => 'Bearer ' . self::key() ) );
		if ( null !== $body ) {
			$args['json'] = $body;
		}
		return Http::json( 'MailerLite', $method, self::BASE . $path, $args );
	}

	public function lists() {
		$res = $this->call( 'GET', '/groups?limit=100' );
		return is_wp_error( $res ) ? $res : self::pairs( $res['data'] ?? array(), 'id', 'name' );
	}

	public function subscribe( array $p, $list_id, array $o = array() ) {
		$list_id = self::id( $list_id );
		if ( '' === $list_id ) {
			return new WP_Error( 'yalla_exams_list', __( 'Choose a MailerLite group on the exam.', 'yalla-exams' ) );
		}
		$res = $this->call(
			'POST',
			'/subscribers',
			array(
				'email'  => (string) $p['email'],
				'fields' => array_filter(
					array(
						'name'      => (string) $p['first'],
						'last_name' => (string) $p['last'],
					),
					'strlen'
				),
				'groups' => array( $list_id ),
			)
		);
		return is_wp_error( $res ) ? $res : true;
	}
}
