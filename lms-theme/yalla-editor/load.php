<?php
/**
 * Yalla Editor: the Yalla theme's own visual page builder. Pages are built
 * on the page itself from containers and widgets (the basic ones and the
 * theme's own sections), with Content, Style and Advanced settings for each,
 * per device (desktop, tablet, mobile).
 *
 * It comes with the Yalla theme licence (the theme's own code, or the Yalla
 * LMS code when it owns the theme). Without the licence the pages stay on
 * the site as they are; only editing closes.
 *
 * @package Yalla
 */

defined( 'ABSPATH' ) || exit;

require YALLA_THEME_DIR . 'yalla-editor/inc/controls.php';
require YALLA_THEME_DIR . 'yalla-editor/inc/registry.php';
require YALLA_THEME_DIR . 'yalla-editor/inc/render.php';
require YALLA_THEME_DIR . 'yalla-editor/inc/store.php';
require YALLA_THEME_DIR . 'yalla-editor/inc/widgets-basic.php';
foreach ( array( 'widgets-yalla.php', 'widgets-academy.php' ) as $yalla_editor_file ) {
	if ( is_readable( YALLA_THEME_DIR . 'yalla-editor/inc/' . $yalla_editor_file ) ) {
		require YALLA_THEME_DIR . 'yalla-editor/inc/' . $yalla_editor_file;
	}
}
unset( $yalla_editor_file );
require YALLA_THEME_DIR . 'yalla-editor/inc/front.php';
require YALLA_THEME_DIR . 'yalla-editor/inc/rest.php';
require YALLA_THEME_DIR . 'yalla-editor/inc/import.php';
require YALLA_THEME_DIR . 'yalla-editor/inc/screen.php';
