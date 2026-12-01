<?php
/**
 * Settings › Integrations › WordPress plugins › Enable Compatibility: turns on
 * the code for each switch that is on. Every module also checks that its
 * plugin is active, so a switch on a site without that plugin does nothing.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Integrations\Compat;

defined( 'ABSPATH' ) || exit;

final class Loader {

	/** Switch key (after "integrations.enable_compatibility_") => module class. */
	const MODULES = array(
		'buddypress_groups'       => Buddypress::class,
		'h5p_interactive_content' => H5p::class,
		'google_classroom_import' => Classroom::class,
		'gamipress_points'        => Gamipress::class,
		'mycred_points'           => Mycred::class,
		'paid_memberships_pro'    => Memberships::class,
		'restrict_content_pro'    => Memberships::class,
		'wpml_weglot'             => Translation::class,
		'seo_plugins'             => Seo::class,
		'cache_plugins'           => Cache::class,
		'elementor_widgets'       => Elementor::class,
		'gutenberg_blocks'        => Blocks::class,
	);

	public static function on( $key ) {
		return (bool) yalla_lms()->settings()->get( 'integrations.enable_compatibility_' . $key, false );
	}

	public function register() {
		$done = array();
		foreach ( self::MODULES as $key => $class ) {
			if ( self::on( $key ) && ! isset( $done[ $class ] ) ) {
				$done[ $class ] = true;
				( new $class() )->register();
			}
		}
		// The import button works whenever the import switch is on (see Classroom).
		if ( ! self::on( 'google_classroom_import' ) ) {
			add_action( 'admin_post_yalla_classroom_import', array( Classroom::class, 'refuse' ) );
		}
	}
}
