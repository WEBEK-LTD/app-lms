<?php
/**
 * Yalla theme bootstrap.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

define( 'YALLA_THEME_VERSION', '1.6.0' );
define( 'YALLA_THEME_DIR', trailingslashit( get_template_directory() ) );
define( 'YALLA_THEME_URI', trailingslashit( get_template_directory_uri() ) );

require YALLA_THEME_DIR . 'inc/helpers.php';
require YALLA_THEME_DIR . 'inc/license.php';
require YALLA_THEME_DIR . 'inc/options.php';
require YALLA_THEME_DIR . 'inc/features.php';
require YALLA_THEME_DIR . 'inc/language.php';
require YALLA_THEME_DIR . 'inc/setup.php';
require YALLA_THEME_DIR . 'inc/assets.php';
require YALLA_THEME_DIR . 'inc/customizer.php';
require YALLA_THEME_DIR . 'inc/template-tags.php';
require YALLA_THEME_DIR . 'inc/paths.php';
require YALLA_THEME_DIR . 'inc/lms.php';
require YALLA_THEME_DIR . 'inc/content.php';
require YALLA_THEME_DIR . 'inc/contact.php';
require YALLA_THEME_DIR . 'inc/home.php';
require YALLA_THEME_DIR . 'inc/starter-content.php';
require YALLA_THEME_DIR . 'inc/elementor-pages.php';
require YALLA_THEME_DIR . 'inc/starter.php';
require YALLA_THEME_DIR . 'inc/templates.php';
require YALLA_THEME_DIR . 'inc/translations-fill.php';
require YALLA_THEME_DIR . 'yalla-academy/load.php';
require YALLA_THEME_DIR . 'yalla-fluent/load.php';

if ( class_exists( 'WooCommerce' ) ) {
	require YALLA_THEME_DIR . 'inc/woocommerce.php';
	require YALLA_THEME_DIR . 'inc/store.php';
	require YALLA_THEME_DIR . 'inc/offers.php';
}

require YALLA_THEME_DIR . 'inc/elementor.php';
require YALLA_THEME_DIR . 'inc/builders.php';
require YALLA_THEME_DIR . 'yalla-editor/load.php';
