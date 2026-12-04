<?php
/**
 * GetResponse (API v3): campaigns (lists) and adding contacts.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Lists;

use WP_Error;
use YallaExams\Core\Settings;
use YallaExams\Integrations\Http;

defined( 'ABSPATH' ) || exit;

final class GetResponse extends Service {

	const KEY      = 'getresponse';
	const ON       = 'getresponse_on';
	const LIST_KEY = 'getresponse_list';
	const BASE     = 'https://api.getresponse.com/v3';

	public function name() {
		return 'GetResponse';
	}

	public function about() {
		return __( 'Adds takers to a GetResponse list.', 'yalla-exams' );
	}

	public function keys() {
		return array( 'getresponse_api_key' );
	}

	private static function key() {
		return trim( (string) Settings::get( 'getresponse_api_key', '' ) );
	}

	public function ready() {
		return '' !== self::key();
	}

	private function call( $method, $path, $body = null ) {
		if ( ! $this->ready() ) {
			return $this->not_ready();
		}
		$args = array( 'headers' => array( 'X-Auth-Token' => 'api-key ' . self::key() ) );
		if ( null !== $body ) {
			$args['json'] = $body;
		}
		return Http::json( 'GetResponse', $method, self::BASE . $path, $args );
	}

	public function lists() {
		$res = $this->call( 'GET', '/campaigns?perPage=100' );
		return is_wp_error( $res ) ? $res : self::pairs( $res, 'campaignId', 'name' );
	}

	public function subscribe( array $p, $list_id, array $o = array() ) {
		$list_id = self::id( $list_id );
		if ( '' === $list_id ) {
			return new WP_Error( 'yalla_exams_list', __( 'Choose a GetResponse list on the exam.', 'yalla-exams' ) );
		}
		$body = array(
			'email'    => (string) $p['email'],
			'campaign' => array( 'campaignId' => $list_id ),
		);
		if ( '' !== (string) $p['name'] ) {
			$body['name'] = mb_substr( (string) $p['name'], 0, 128 );
		}
		$res = $this->call( 'POST', '/contacts', $body );
		// 409: already on the list.
		if ( is_wp_error( $res ) && 409 !== (int) ( $res->get_error_data()['status'] ?? 0 ) ) {
			return $res;
		}
		return true;
	}
}
