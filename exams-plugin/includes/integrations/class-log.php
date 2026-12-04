<?php
/**
 * The last results of each outside service, for the settings screen.
 *
 * Only the service, what was sent (an exam title or "Test"), whether it
 * worked and the service's short reason are kept: never a key, a token, an
 * email address or a request body.
 *
 * @package YallaExams
 */

namespace YallaExams\Integrations;

defined( 'ABSPATH' ) || exit;

final class Log {

	const OPTION = 'yalla_exams_integration_log';
	const KEEP   = 60;

	/**
	 * Keeps one result.
	 *
	 * @param string             $service Service key.
	 * @param true|\WP_Error|mixed $res   Result.
	 * @param string             $what    What was sent.
	 */
	public static function add( $service, $res, $what ) {
		$log   = get_option( self::OPTION, array() );
		$log   = is_array( $log ) ? $log : array();
		$log[] = array(
			'service' => sanitize_key( (string) $service ),
			'ok'      => ! is_wp_error( $res ),
			'what'    => mb_substr( wp_strip_all_tags( (string) $what ), 0, 120 ),
			'error'   => is_wp_error( $res ) ? mb_substr( wp_strip_all_tags( $res->get_error_message() ), 0, 200 ) : '',
			'at'      => time(),
		);
		update_option( self::OPTION, array_slice( $log, -self::KEEP ), false );
	}

	/** The last result of a service, or null. */
	public static function last( $service ) {
		$log = get_option( self::OPTION, array() );
		foreach ( array_reverse( is_array( $log ) ? $log : array() ) as $row ) {
			if ( isset( $row['service'] ) && $row['service'] === $service ) {
				return $row;
			}
		}
		return null;
	}

	/** Every kept result, newest first. */
	public static function all() {
		$log = get_option( self::OPTION, array() );
		return array_reverse( is_array( $log ) ? $log : array() );
	}
}
