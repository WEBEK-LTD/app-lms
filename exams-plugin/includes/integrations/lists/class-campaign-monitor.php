<?php
/**
 * Campaign Monitor (API v3.3): the client's lists, and adding subscribers.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Lists;

use WP_Error;
use YallaExams\Core\Settings;
use YallaExams\Integrations\Http;

defined( 'ABSPATH' ) || exit;

final class Campaign_Monitor extends Service {

	const KEY      = 'campaign_monitor';
	const ON       = 'monitor_on';
	const LIST_KEY = 'exam_monitor_list';
	const BASE     = 'https://api.createsend.com/api/v3.3';

	public function name() {
		return 'Campaign Monitor';
	}

	public function about() {
		return __( 'Adds takers to a list of your Campaign Monitor client.', 'yalla-exams' );
	}

	public function keys() {
		return array( 'campaign_monitor_client', 'campaign_monitor_api_key' );
	}

	private static function key() {
		return trim( (string) Settings::get( 'campaign_monitor_api_key', '' ) );
	}

	private static function client() {
		return self::id( Settings::get( 'campaign_monitor_client', '' ) );
	}

	public function ready() {
		return '' !== self::key() && '' !== self::client();
	}

	private function call( $method, $path, $body = null ) {
		$args = array( 'headers' => array( 'Authorization' => Http::basic( self::key(), 'x' ) ) );
		if ( null !== $body ) {
			$args['json'] = $body;
		}
		return Http::json( 'Campaign Monitor', $method, self::BASE . $path, $args );
	}

	public function lists() {
		if ( ! $this->ready() ) {
			return $this->not_ready();
		}
		$res = $this->call( 'GET', '/clients/' . rawurlencode( self::client() ) . '/lists.json' );
		return is_wp_error( $res ) ? $res : self::pairs( $res, 'ListID', 'Name' );
	}

	public function subscribe( array $p, $list_id, array $o = array() ) {
		$list_id = self::id( $list_id );
		if ( '' === $list_id ) {
			return new WP_Error( 'yalla_exams_list', __( 'Choose a Campaign Monitor list on the exam.', 'yalla-exams' ) );
		}
		$res = $this->call(
			'POST',
			'/subscribers/' . rawurlencode( $list_id ) . '.json',
			array(
				'EmailAddress'   => (string) $p['email'],
				'Name'           => (string) $p['name'],
				'Resubscribe'    => true,
				'ConsentToTrack' => 'Unchanged',
			)
		);
		return is_wp_error( $res ) ? $res : true;
	}
}
