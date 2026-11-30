<?php
/**
 * Plugin Name:       Yalla LMS
 * Plugin URI:        https://yallapp.com.tr
 * Description:       Courses, exams, content protection, WhatsApp sign-in and a full admin for academies. Activated with a code from your Yallapp dashboard.
 * Version:           1.0.0-alpha.1
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            Yallapp
 * Author URI:        https://yallapp.com.tr
 * Text Domain:       yalla-lms
 * Domain Path:       /languages
 * License:           Proprietary
 *
 * @package YallaLMS
 */

defined( 'ABSPATH' ) || exit;

define( 'YALLA_LMS_VERSION', '1.0.0-alpha.1' );
define( 'YALLA_LMS_DB_VERSION', 2 );
define( 'YALLA_LMS_FILE', __FILE__ );
define( 'YALLA_LMS_DIR', plugin_dir_path( __FILE__ ) );
define( 'YALLA_LMS_URL', plugin_dir_url( __FILE__ ) );

require_once YALLA_LMS_DIR . 'includes/class-autoloader.php';
\YallaLMS\Autoloader::register();

register_activation_hook( __FILE__, array( '\YallaLMS\Core\Installer', 'activate' ) );
register_deactivation_hook( __FILE__, array( '\YallaLMS\Core\Installer', 'deactivate' ) );

/**
 * The plugin's service container.
 *
 * @return \YallaLMS\Core\Plugin
 */
function yalla_lms() {
	return \YallaLMS\Core\Plugin::instance();
}

add_action( 'plugins_loaded', array( yalla_lms(), 'boot' ) );
