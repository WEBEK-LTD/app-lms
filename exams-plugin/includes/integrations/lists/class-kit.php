<?php
/**
 * Kit, formerly ConvertKit: forms, and subscribing to a form.
 *
 * Keys made for API v4 (they start with "kit_") use api.kit.com/v4 with the
 * X-Kit-Api-Key header; older v3 API keys use api.convertkit.com/v3.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Lists;

use WP_Error;
use YallaExams\Core\Settings;
use YallaExams\Integrations\Http;

defined( 'ABSPATH' ) || exit;

final class Kit extends Service {

	const KEY      = 'convertkit';
	const ON       = 'convertkit_on';
	const LIST_KEY = 'convertkit_form_id';

	public function name() {
		return 'Kit (ConvertKit)';
	}

	public function about() {
		return __( 'Subscribes takers to a Kit form.', 'yalla-exams' );
	}

	public function keys() {
		return array( 'convertkit_api_key' );
	}

	private static function key() {
		return trim( (string) Settings::get( 'convertkit_api_key', '' ) );
	}

	/** Is it a v4 key? */
	public static function v4( $key ) {
		return 0 === strpos( (string) $key, 'kit_' );
	}

	public function ready() {
		return '' !== self::key();
	}

	public function lists() {
		if ( ! $this->ready() ) {
			return $this->not_ready();
		}
		$key = self::key();
		if ( self::v4( $key ) ) {
			$res = Http::json( 'Kit', 'GET', 'https://api.kit.com/v4/forms?per_page=500', array( 'headers' => array( 'X-Kit-Api-Key' => $key ) ) );
		} else {
			$res = Http::json( 'Kit', 'GET', add_query_arg( 'api_key', rawurlencode( $key ), 'https://api.convertkit.com/v3/forms' ) );
		}
		return is_wp_error( $res ) ? $res : self::pairs( $res['forms'] ?? array(), 'id', 'name' );
	}

	public function subscribe( array $p, $list_id, array $o = array() ) {
		$form = preg_replace( '/\D/', '', (string) $list_id );
		if ( '' === $form ) {
			return new WP_Error( 'yalla_exams_list', __( 'Choose a Kit form on the exam.', 'yalla-exams' ) );
		}
		$key = self::key();
		if ( self::v4( $key ) ) {
			$head = array( 'headers' => array( 'X-Kit-Api-Key' => $key ) );
			$res  = Http::json(
				'Kit',
				'POST',
				'https://api.kit.com/v4/subscribers',
				$head + array(
					'json' => array(
						'email_address' => (string) $p['email'],
						'first_name'    => (string) $p['first'],
					),
				)
			);
			if ( is_wp_error( $res ) ) {
				return $res;
			}
			$res = Http::json( 'Kit', 'POST', 'https://api.kit.com/v4/forms/' . $form . '/subscribers', $head + array( 'json' => array( 'email_address' => (string) $p['email'] ) ) );
		} else {
			$res = Http::json(
				'Kit',
				'POST',
				'https://api.convertkit.com/v3/forms/' . $form . '/subscribe',
				array(
					'json' => array(
						'api_key'    => $key,
						'email'      => (string) $p['email'],
						'first_name' => (string) $p['first'],
					),
				)
			);
		}
		return is_wp_error( $res ) ? $res : true;
	}
}
