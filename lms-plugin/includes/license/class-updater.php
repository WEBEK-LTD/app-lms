<?php
/**
 * Plugin updates from Yallapp: GET /plugin/yalla-lms/info with the licence key.
 * Same answer as the Yallapp plugin's /plugin/update; 204 when there is nothing
 * newer or no active licence. The key is sent to Yallapp only, never logged.
 *
 * @package YallaLMS
 */

namespace YallaLMS\License;

defined( 'ABSPATH' ) || exit;

/**
 * Updater.
 */
final class Updater {

	const SLUG      = 'yalla-lms';
	const TRANSIENT = 'yalla_lms_release';
	const TTL       = 43200; // 12 hours.

	/**
	 * Licence.
	 *
	 * @var License_Client
	 */
	private $license;

	public function __construct( License_Client $license ) {
		$this->license = $license;
	}

	public function register() {
		add_filter( 'pre_set_site_transient_update_plugins', array( $this, 'inject_update' ) );
		add_filter( 'plugins_api', array( $this, 'plugin_info' ), 10, 3 );
		// A new licence status can change whether an update is offered.
		add_action( 'update_option_' . License_Client::OPTION, array( __CLASS__, 'forget' ) );
		add_action( 'add_option_' . License_Client::OPTION, array( __CLASS__, 'forget' ) );
	}

	public static function forget() {
		delete_transient( self::TRANSIENT );
	}

	/**
	 * Adds a newer Yalla LMS to WordPress's update list.
	 *
	 * @param object $transient Update transient.
	 * @return object
	 */
	public function inject_update( $transient ) {
		if ( ! is_object( $transient ) || empty( $transient->checked ) ) {
			return $transient;
		}
		$release = $this->release();
		if ( $release && version_compare( $release['version'], self::installed_version(), '>' ) ) {
			$basename = plugin_basename( YALLA_LMS_FILE );
			if ( ! isset( $transient->response ) || ! is_array( $transient->response ) ) {
				$transient->response = array();
			}
			$transient->response[ $basename ] = (object) array(
				'slug'         => self::SLUG,
				'plugin'       => $basename,
				'new_version'  => $release['version'],
				'package'      => $release['download_url'],
				'url'          => 'https://yallapp.com.tr',
				'requires'     => $release['requires'] ?? '',
				'requires_php' => $release['requires_php'] ?? '',
				'tested'       => $release['tested'] ?? '',
			);
		}
		return $transient;
	}

	/**
	 * Details for the "View version details" screen.
	 *
	 * @param false|object|array $result Result so far.
	 * @param string             $action API action.
	 * @param object             $args   Arguments.
	 * @return false|object|array
	 */
	public function plugin_info( $result, $action, $args ) {
		if ( 'plugin_information' !== $action || ! is_object( $args ) || self::SLUG !== ( $args->slug ?? '' ) ) {
			return $result;
		}
		$release = $this->release();
		if ( ! $release ) {
			return $result;
		}
		return (object) array(
			'name'          => 'Yalla LMS',
			'slug'          => self::SLUG,
			'version'       => $release['version'],
			'author'        => '<a href="https://yallapp.com.tr">Yallapp</a>',
			'homepage'      => 'https://yallapp.com.tr',
			'requires'      => $release['requires'] ?? '',
			'requires_php'  => $release['requires_php'] ?? '',
			'tested'        => $release['tested'] ?? '',
			'download_link' => $release['download_url'],
			'sections'      => array( 'changelog' => wp_kses_post( (string) ( $release['changelog_html'] ?? '' ) ) ),
		);
	}

	/**
	 * The installed version as Yallapp compares it: a pre-release suffix is ignored.
	 *
	 * @return string
	 */
	public static function installed_version() {
		return preg_match( '/^\d+\.\d+\.\d+/', YALLA_LMS_VERSION, $m ) ? $m[0] : YALLA_LMS_VERSION;
	}

	/**
	 * Whether an answer is a usable release.
	 *
	 * @param mixed $data Decoded answer.
	 * @return bool
	 */
	public static function is_release( $data ) {
		return is_array( $data )
			&& ! empty( $data['version'] ) && preg_match( '/^\d+\.\d+\.\d+$/', (string) $data['version'] )
			&& ! empty( $data['download_url'] ) && 0 === strpos( (string) $data['download_url'], 'https://' );
	}

	/**
	 * The latest release, cached for 12 hours. Only asked for with an active licence.
	 *
	 * @return array|null
	 */
	private function release() {
		$key = $this->license->key();
		if ( '' === $key || ! $this->license->is_active() ) {
			return null;
		}
		$cached = get_transient( self::TRANSIENT );
		if ( is_array( $cached ) ) {
			return $cached ? $cached : null;
		}
		$response = wp_remote_get(
			License_Client::base_url() . '/plugin/' . self::SLUG . '/info?' . http_build_query(
				array(
					'license_key' => $key,
					'site_url'    => \YallaLMS\I18n\Languages::site_home(),
					'version'     => YALLA_LMS_VERSION,
				)
			),
			array(
				'timeout' => 15,
				'headers' => array( 'Accept' => 'application/json' ),
			)
		);
		$data     = null;
		if ( ! is_wp_error( $response ) && 200 === (int) wp_remote_retrieve_response_code( $response ) ) {
			$data = json_decode( (string) wp_remote_retrieve_body( $response ), true );
		}
		$release = self::is_release( $data ) ? $data : array();
		// 204 and errors are cached too, so a site doesn't ask on every page load.
		set_transient( self::TRANSIENT, $release, is_wp_error( $response ) ? HOUR_IN_SECONDS : self::TTL );
		return $release ? $release : null;
	}
}
