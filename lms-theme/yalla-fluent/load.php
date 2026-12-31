<?php
/**
 * Fluent: a complete look of the Yalla theme for language schools and English
 * courses, chosen as the style "Fluent" (Customizer › Yalla theme › Style, or
 * Appearance › Yalla Templates › Fluent). It has its own header, front page,
 * course tickets, footer and three pages (Levels, Placement test, Pricing);
 * every other screen is the theme's own, in Fluent's type and colours.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

define( 'YALLA_FL_DIR', YALLA_THEME_DIR . 'yalla-fluent' );
define( 'YALLA_FL_URI', YALLA_THEME_URI . 'yalla-fluent' );

/**
 * Is the Fluent look active on this request?
 *
 * @return bool
 */
function yalla_fl_active() {
	return function_exists( 'yalla_theme_style' ) && 'fluent' === yalla_theme_style();
}

require YALLA_FL_DIR . '/inc/content.php';
require YALLA_FL_DIR . '/inc/customizer.php';
require YALLA_FL_DIR . '/inc/helpers.php';
require YALLA_FL_DIR . '/inc/fields.php';
require YALLA_FL_DIR . '/inc/setup.php';
require YALLA_FL_DIR . '/inc/import.php';
