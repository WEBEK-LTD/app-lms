<?php
/**
 * Certificate designer loader.
 *
 * Yalla LMS and Yalla Exams both ship this folder. Each offers its copy on
 * plugins_loaded (priority 1); on priority 2 the newest copy boots once and
 * every offering plugin becomes one of its hosts.
 *
 * @package YallaCertDesigner
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'yalla_cert_designer_offer' ) ) {

	/**
	 * Offer a copy of the designer.
	 *
	 * @param string   $dir     The copy's folder.
	 * @param string   $version The copy's version.
	 * @param callable $host    Returns the plugin's Yalla\CertDesigner\Host once the designer is loaded.
	 * @param int      $rank    Which copy wins when versions are equal (higher wins; Yalla LMS 10, Yalla Exams 5).
	 */
	function yalla_cert_designer_offer( $dir, $version, $host, $rank = 0 ) {
		$GLOBALS['yalla_cert_designer_offers'][] = array(
			'dir'     => untrailingslashit( (string) $dir ),
			'version' => (string) $version,
			'host'    => $host,
			'rank'    => (int) $rank,
		);
		if ( ! has_action( 'plugins_loaded', 'yalla_cert_designer_boot' ) && ! did_action( 'yalla_cert_designer_loaded' ) ) {
			add_action( 'plugins_loaded', 'yalla_cert_designer_boot', 2 );
		}
	}

	/** Load the newest offered copy and start it with every host. */
	function yalla_cert_designer_boot() {
		if ( did_action( 'yalla_cert_designer_loaded' ) || empty( $GLOBALS['yalla_cert_designer_offers'] ) ) {
			return;
		}
		$offers = (array) $GLOBALS['yalla_cert_designer_offers'];
		$best   = $offers[0];
		foreach ( $offers as $o ) {
			$cmp = version_compare( $o['version'], $best['version'] );
			if ( $cmp > 0 || ( 0 === $cmp && $o['rank'] > $best['rank'] ) ) {
				$best = $o;
			}
		}
		define( 'YALLA_CERT_DESIGNER_VERSION', $best['version'] );
		define( 'YALLA_CERT_DESIGNER_DIR', trailingslashit( $best['dir'] ) );
		require_once YALLA_CERT_DESIGNER_DIR . 'class-module.php';
		\Yalla\CertDesigner\Module::load();
		$hosts = array();
		foreach ( $offers as $o ) {
			$h = is_callable( $o['host'] ) ? call_user_func( $o['host'] ) : null;
			if ( $h instanceof \Yalla\CertDesigner\Host ) {
				$hosts[ $h->id() ] = $h;
			}
		}
		\Yalla\CertDesigner\Module::boot( $hosts );
		do_action( 'yalla_cert_designer_loaded' );
	}
}
