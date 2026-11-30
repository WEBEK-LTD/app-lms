<?php
/**
 * Unit test bootstrap: loads Yalla LMS's pure classes without WordPress.
 *
 * @package YallaLMS
 */

define( 'ABSPATH', __DIR__ . '/' );
define( 'YALLA_LMS_DIR', dirname( __DIR__, 2 ) . '/' );
define( 'YALLA_LMS_VERSION', '0.0.0-test' );

require_once YALLA_LMS_DIR . 'includes/class-autoloader.php';
\YallaLMS\Autoloader::register();
