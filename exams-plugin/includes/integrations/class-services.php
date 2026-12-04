<?php
/**
 * The mailing-list services, and their lists kept for the pickers.
 *
 * Lists are fetched only when an admin asks (a picker's "Load" button or the
 * settings screen) and kept for a day, so building the settings never waits
 * on an outside service.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations;

use YallaExams\Integrations\Lists\Service;

defined( 'ABSPATH' ) || exit;

final class Services {

	const CACHE = 'yalla_exams_lists_';

	/** @var Service[]|null */
	private static $all = null;

	/**
	 * Every mailing-list service: key => object.
	 *
	 * @return Service[]
	 */
	public static function lists() {
		if ( null === self::$all ) {
			$all = array();
			foreach ( array( 'Mailchimp', 'Campaign_Monitor', 'ActiveCampaign', 'GetResponse', 'Kit', 'Mad_Mimi', 'Aweber', 'Klaviyo', 'MailerLite', 'Brevo', 'MailPoet' ) as $c ) {
				$cls            = '\\YallaExams\\Integrations\\Lists\\' . $c;
				$o              = new $cls();
				$all[ $o::KEY ] = $o;
			}
			/**
			 * Mailing-list services (objects extending Integrations\Lists\Service).
			 *
			 * @param Service[] $all key => service.
			 */
			self::$all = (array) apply_filters( 'yalla_exams_list_services', $all );
		}
		return self::$all;
	}

	/** One service, or null. */
	public static function get( $key ) {
		$all = self::lists();
		return isset( $all[ $key ] ) ? $all[ $key ] : null;
	}

	/**
	 * The kept lists of a source (a service key, or activecampaign_automations,
	 * slack_conversations): id => name, or array() before the first load.
	 *
	 * @param string $source Source.
	 * @return array
	 */
	public static function cached( $source ) {
		$v = get_transient( self::CACHE . sanitize_key( $source ) );
		return is_array( $v ) ? $v : array();
	}

	/**
	 * Loads a source's lists now and keeps them.
	 *
	 * @param string $source Source.
	 * @return array|\WP_Error id => name.
	 */
	public static function refresh( $source ) {
		$source = sanitize_key( $source );
		if ( 'activecampaign_automations' === $source ) {
			$res = self::get( 'activecampaign' )->automations();
		} elseif ( 'slack_conversations' === $source ) {
			$res = Slack::conversations();
		} else {
			$svc = self::get( $source );
			if ( ! $svc ) {
				return new \WP_Error( 'yalla_exams_source', __( 'Unknown service.', 'yalla-exams' ) );
			}
			$res = $svc->ready() ? $svc->lists() : new \WP_Error( 'yalla_exams_not_ready', $svc->missing() );
		}
		if ( ! is_wp_error( $res ) ) {
			set_transient( self::CACHE . $source, $res, DAY_IN_SECONDS );
		}
		return $res;
	}

	/** Forgets a source's kept lists. */
	public static function forget( $source ) {
		delete_transient( self::CACHE . sanitize_key( $source ) );
	}

	/** Sources a picker can load: source => per-exam key it fills. */
	public static function sources() {
		$out = array();
		foreach ( self::lists() as $k => $s ) {
			$out[ $k ] = $s::LIST_KEY;
		}
		$out['activecampaign_automations'] = 'exam_active_camp_automation';
		$out['slack_conversations']        = 'exam_slack_conversation';
		return $out;
	}
}
