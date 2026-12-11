<?php
/**
 * Yalla Flora bootstrap.
 *
 * Everything the shop needs lives inside the theme: no plugin is required
 * besides WooCommerce (payments and orders) and, if the site owner wants it,
 * Elementor. Read docs/ARCHITECTURE.md before adding a module.
 *
 * @package YallaFlora
 */

defined( 'ABSPATH' ) || exit;

define( 'YF_VERSION', '1.1.0' );
define( 'YF_DIR', trailingslashit( get_template_directory() ) );
define( 'YF_URI', trailingslashit( get_template_directory_uri() ) );

/*
 * The Yalla Editor and the Yallapp licence are shared with the Yalla theme
 * (lms-theme). They read these names, so the flower theme provides them.
 */
if ( ! defined( 'YALLA_THEME_VERSION' ) ) {
	define( 'YALLA_THEME_VERSION', YF_VERSION );
}
if ( ! defined( 'YALLA_THEME_DIR' ) ) {
	define( 'YALLA_THEME_DIR', YF_DIR );
}
if ( ! defined( 'YALLA_THEME_URI' ) ) {
	define( 'YALLA_THEME_URI', YF_URI );
}

require YF_DIR . 'inc/core/helpers.php';
require YF_DIR . 'inc/core/options.php';
require YF_DIR . 'inc/core/i18n-base.php';
require YF_DIR . 'inc/core/setup.php';
require YF_DIR . 'inc/core/templates.php';
require YF_DIR . 'inc/core/image-tools.php';
require YF_DIR . 'inc/yalla/license.php';
require YF_DIR . 'inc/yalla/compat.php';
require YF_DIR . 'inc/admin/framework.php';
require YF_DIR . 'inc/admin/fields.php';
require YF_DIR . 'inc/admin/dashboard.php';
require YF_DIR . 'inc/admin/views-core.php';

/*
 * Feature modules: inc/modules/<name>/load.php, loaded in a fixed order so
 * that i18n and currency are ready before the modules that print prices or text.
 */
foreach ( yf_module_order() as $yf_module ) {
	$yf_module_file = YF_DIR . 'inc/modules/' . $yf_module . '/load.php';
	if ( is_readable( $yf_module_file ) ) {
		require $yf_module_file;
	}
}
unset( $yf_module, $yf_module_file );

require YF_DIR . 'yalla-editor/load.php';
