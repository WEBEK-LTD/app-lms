<?php
/**
 * MailPoet (the WordPress plugin, through its own PHP API): lists and
 * subscribing. Works only while MailPoet is active.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Lists;

use WP_Error;

defined( 'ABSPATH' ) || exit;

final class MailPoet extends Service {

	const KEY      = 'mailpoet';
	const ON       = 'mailpoet_on';
	const LIST_KEY = 'exam_mailpoet_list';

	public function name() {
		return 'MailPoet';
	}

	public function about() {
		return __( 'Adds takers to a MailPoet list on this site.', 'yalla-exams' );
	}

	public function is_plugin() {
		return true;
	}

	public function missing() {
		return __( 'Install and activate the MailPoet plugin to use it.', 'yalla-exams' );
	}

	public function ready() {
		return class_exists( '\\MailPoet\\API\\API' );
	}

	/** MailPoet's API object, or null. */
	private static function api() {
		if ( ! class_exists( '\\MailPoet\\API\\API' ) ) {
			return null;
		}
		try {
			return \MailPoet\API\API::MP( 'v1' );
		} catch ( \Throwable $e ) {
			return null;
		}
	}

	public function lists() {
		$api = self::api();
		if ( ! $api ) {
			return $this->not_ready();
		}
		try {
			return self::pairs( $api->getLists(), 'id', 'name' );
		} catch ( \Throwable $e ) {
			return new WP_Error( 'yalla_exams_mailpoet', __( 'MailPoet couldn’t list its lists.', 'yalla-exams' ) );
		}
	}

	public function subscribe( array $p, $list_id, array $o = array() ) {
		$api     = self::api();
		$list_id = (int) $list_id;
		if ( ! $api ) {
			return $this->not_ready();
		}
		if ( ! $list_id ) {
			return new WP_Error( 'yalla_exams_list', __( 'Choose a MailPoet list on the exam.', 'yalla-exams' ) );
		}
		try {
			$sub = null;
			try {
				$sub = $api->getSubscriber( (string) $p['email'] );
			} catch ( \Throwable $e ) {
				$sub = null;
			}
			if ( ! $sub ) {
				$api->addSubscriber(
					array(
						'email'      => (string) $p['email'],
						'first_name' => (string) $p['first'],
						'last_name'  => (string) $p['last'],
					),
					array( $list_id )
				);
			} else {
				$api->subscribeToList( $sub['id'], $list_id );
			}
		} catch ( \Throwable $e ) {
			return new WP_Error( 'yalla_exams_mailpoet', mb_substr( sanitize_text_field( $e->getMessage() ), 0, 200 ) );
		}
		return true;
	}
}
