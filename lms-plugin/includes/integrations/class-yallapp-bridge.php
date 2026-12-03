<?php
/**
 * Connects Yalla LMS to the Yallapp plugin when both are active: registers the
 * LMS adapter the app's API reads through, and signs protected media for the app.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations;

use YallaLMS\Protection\Signed_Url;

defined( 'ABSPATH' ) || exit;

/**
 * Yallapp bridge.
 */
final class Yallapp_Bridge {

	/** The Yallapp plugin's filter for the active LMS adapter. */
	const ADAPTER_FILTER = 'yallapp_lms_adapter';

	/** How long a media link for the app works (the app fetches the lesson again for a new one). */
	const MEDIA_TTL = 4 * HOUR_IN_SECONDS;

	/**
	 * The adapter, once made.
	 *
	 * @var Yallapp_Adapter|null
	 */
	private static $adapter = null;

	public function register() {
		add_filter( 'yalla_lms_app_media_url', array( $this, 'media_url' ), 10, 4 );
		// Offered at once, not on a later hook: the Yallapp plugin asks for the adapter while it boots
		// (plugins_loaded, priority 20), which can run before a callback Yalla LMS adds during plugins_loaded.
		add_filter( self::ADAPTER_FILTER, array( __CLASS__, 'offer' ), 5 );
	}

	/**
	 * Whether Yalla LMS offers its adapter: the Yallapp plugin's LMS classes are
	 * there and Settings › Mobile App › Allow Yallapp to Connect is on.
	 *
	 * @return bool
	 */
	public static function can_offer() {
		return interface_exists( '\Yallapp\Lms\Lms_Adapter' ) && class_exists( '\Yallapp\Lms\Base_Adapter' )
			&& function_exists( 'yalla_lms' ) && yalla_lms()->settings()->enabled( 'yallapp.allow_yallapp_to_connect' );
	}

	/**
	 * The yallapp_lms_adapter filter.
	 *
	 * @param mixed $current Adapter chosen so far, or null.
	 * @return mixed
	 */
	public static function offer( $current = null ) {
		return self::can_offer() ? self::adapter( $current ) : $current;
	}

	/**
	 * The Yalla LMS adapter. Another adapter already chosen (a site that runs a
	 * second LMS) wins only when Yalla LMS has no courses.
	 *
	 * @param mixed $current Adapter chosen so far, or null.
	 * @return mixed
	 */
	public static function adapter( $current = null ) {
		if ( $current && ! wp_count_posts( \YallaLMS\Courses\Post_Types::COURSE )->publish ) {
			return $current;
		}
		if ( null === self::$adapter ) {
			self::$adapter = new Yallapp_Adapter();
		}
		return self::$adapter;
	}

	/**
	 * A signed link to a protected file for the app, valid for MEDIA_TTL and named for
	 * the student (Media_Server checks the course rules for them).
	 *
	 * @param array $link          Link so far.
	 * @param int   $attachment_id File.
	 * @param int   $user_id       Student, or 0.
	 * @param bool  $is_public     Course intro video, open to visitors.
	 * @return array{url?: string, expires_at?: string}
	 */
	public function media_url( $link, $attachment_id, $user_id, $is_public ) {
		if ( ! $attachment_id || ( ! $user_id && ! $is_public ) ) {
			return (array) $link;
		}
		return array(
			'url'        => Signed_Url::make( $attachment_id, $user_id, self::MEDIA_TTL, 'app-view' ),
			'expires_at' => gmdate( 'Y-m-d\TH:i:s\Z', Signed_Url::expiry( self::MEDIA_TTL ) ),
		);
	}
}
