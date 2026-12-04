<?php
/**
 * ActiveCampaign (API v3): lists, automations, and syncing a contact.
 *
 * A contact is created or updated (contact/sync), added to the exam's list
 * and, when the exam names one, to an automation. With Yalla LMS, an empty
 * address or key here uses its ActiveCampaign connection.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations\Lists;

use WP_Error;
use YallaExams\Integrations\Http;
use YallaExams\Integrations\Lms_Bridge;

defined( 'ABSPATH' ) || exit;

final class ActiveCampaign extends Service {

	const KEY      = 'activecampaign';
	const ON       = 'active_camp_on';
	const LIST_KEY = 'exam_active_camp_list';

	public function name() {
		return 'ActiveCampaign';
	}

	public function about() {
		return __( 'Adds takers to a list and, if the exam names one, starts an automation for them.', 'yalla-exams' );
	}

	public function keys() {
		return array( 'active_campaign_url', 'active_campaign_api_key' );
	}

	/** The API base from the account address (https://name.api-us1.com). */
	public static function base( $url ) {
		$p = wp_parse_url( trim( (string) $url ) );
		if ( ! is_array( $p ) || empty( $p['host'] ) || ! preg_match( '/^[a-z0-9-]+\.(api-us[0-9]+\.com|activehosted\.com)$/i', $p['host'] ) ) {
			return '';
		}
		return 'https://' . strtolower( $p['host'] ) . '/api/3';
	}

	public function ready() {
		return '' !== self::base( Lms_Bridge::credential( 'active_campaign_url' ) ) && '' !== Lms_Bridge::credential( 'active_campaign_api_key' );
	}

	public function missing() {
		return __( 'Add the ActiveCampaign API address and key in Exam settings › Integrations first.', 'yalla-exams' );
	}

	private function call( $method, $path, $body = null ) {
		$base = self::base( Lms_Bridge::credential( 'active_campaign_url' ) );
		if ( '' === $base ) {
			return $this->not_ready();
		}
		$args = array( 'headers' => array( 'Api-Token' => Lms_Bridge::credential( 'active_campaign_api_key' ) ) );
		if ( null !== $body ) {
			$args['json'] = $body;
		}
		return Http::json( 'ActiveCampaign', $method, $base . $path, $args );
	}

	public function lists() {
		$res = $this->call( 'GET', '/lists?limit=100' );
		return is_wp_error( $res ) ? $res : self::pairs( $res['lists'] ?? array(), 'id', 'name' );
	}

	/** Automations for the picker: id => name. */
	public function automations() {
		$res = $this->call( 'GET', '/automations?limit=100' );
		return is_wp_error( $res ) ? $res : self::pairs( $res['automations'] ?? array(), 'id', 'name' );
	}

	public function subscribe( array $p, $list_id, array $o = array() ) {
		$res = $this->call(
			'POST',
			'/contact/sync',
			array(
				'contact' => array_filter(
					array(
						'email'     => (string) $p['email'],
						'firstName' => (string) $p['first'],
						'lastName'  => (string) $p['last'],
						'phone'     => (string) $p['phone'],
					),
					'strlen'
				),
			)
		);
		if ( is_wp_error( $res ) ) {
			return $res;
		}
		$cid = isset( $res['contact']['id'] ) ? (string) $res['contact']['id'] : '';
		if ( '' === $cid ) {
			return new WP_Error( 'yalla_exams_api', __( 'ActiveCampaign didn’t return the contact.', 'yalla-exams' ) );
		}
		$list_id = self::id( $list_id );
		if ( '' !== $list_id ) {
			$res = $this->call(
				'POST',
				'/contactLists',
				array(
					'contactList' => array(
						'list'    => $list_id,
						'contact' => $cid,
						'status'  => 1,
					),
				)
			);
			if ( is_wp_error( $res ) ) {
				return $res;
			}
		}
		$auto = self::id( $o['automation'] ?? '' );
		if ( '' !== $auto ) {
			$res = $this->call(
				'POST',
				'/contactAutomations',
				array(
					'contactAutomation' => array(
						'contact'    => $cid,
						'automation' => $auto,
					),
				)
			);
			// Already in the automation: ActiveCampaign answers 422; that's fine.
			if ( is_wp_error( $res ) && 422 !== (int) ( $res->get_error_data()['status'] ?? 0 ) ) {
				return $res;
			}
		}
		return true;
	}
}
