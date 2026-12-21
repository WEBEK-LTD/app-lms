<?php
/**
 * Ruban — the fourth template of Yalla Flora (stage 0: groundwork).
 *
 * The home opens with a "send" sentence: "Flowers for [name] in [area] on
 * [day] to say [occasion]". Every blank is a live control, the catalogue
 * rearranges to what can arrive then (module send) and the answers carry
 * into checkout. Its look comes later, once the art direction is approved.
 *
 * Only the registration is always loaded; the rest of the module loads
 * when Ruban draws the request (yf_rb_active()), on init.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

define( 'YF_RB_DIR', __DIR__ . '/' );
define( 'YF_RB_PARTS', 'ruban/' );

require YF_RB_DIR . 'switch.php';
require YF_RB_DIR . 'demo.php';
require YF_RB_DIR . 'demo-modes.php'; // Flora Admin › Demo: the rb-* modes.
require YF_RB_DIR . 'editors.php'; // The home's sections in the builders, on every template (docs/RUBAN.md §12).
if ( is_admin() ) {
	require YF_RB_DIR . 'admin.php';
}

/**
 * Loads the rest of Ruban when it is the active template.
 */
function yf_rb_boot() {
	if ( ! yf_rb_active() ) {
		return;
	}
	require YF_RB_DIR . 'front.php';
	require YF_RB_DIR . 'pages.php'; // Every other page (docs/RUBAN.md §8).
	// Home sections: inc/modules/ruban/home-<id>.php when present.
	foreach ( array( 'moments', 'tags', 'flash', 'best', 'shop', 'reviews', 'app', 'footer' ) as $yf_rb_sec ) {
		if ( is_readable( YF_RB_DIR . 'home-' . $yf_rb_sec . '.php' ) ) {
			require YF_RB_DIR . 'home-' . $yf_rb_sec . '.php';
		}
	}
	/**
	 * Ruban has loaded for this request.
	 */
	do_action( 'yf_rb_loaded' );
}
add_action( 'init', 'yf_rb_boot', 1 );
