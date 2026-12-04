<?php
/**
 * Plugin Name:       Yalla Exams
 * Plugin URI:        https://yallapp.com.tr
 * Description:       Exams, quizzes and tests: a question bank, a full exam builder, timed exams, grading, results, certificates and reports. Works on its own and inside Yalla LMS. Activated with a code from your Yallapp dashboard.
 * Version:           1.0.2
 * Requires at least: 6.3
 * Requires PHP:      7.4
 * Author:            Yallapp
 * Author URI:        https://yallapp.com.tr
 * Text Domain:       yalla-exams
 * Domain Path:       /languages
 * License:           Proprietary
 *
 * @package YallaExams
 */

defined( 'ABSPATH' ) || exit;

define( 'YALLA_EXAMS_VERSION', '1.0.2' );
define( 'YALLA_EXAMS_DB_VERSION', 1 );
define( 'YALLA_EXAMS_FILE', __FILE__ );
define( 'YALLA_EXAMS_DIR', plugin_dir_path( __FILE__ ) );
define( 'YALLA_EXAMS_URL', plugin_dir_url( __FILE__ ) );

require_once YALLA_EXAMS_DIR . 'includes/class-autoloader.php';
\YallaExams\Autoloader::register();

register_activation_hook( __FILE__, array( '\YallaExams\Core\Installer', 'activate' ) );
register_deactivation_hook( __FILE__, array( '\YallaExams\Core\Installer', 'deactivate' ) );

/**
 * The plugin's service container.
 *
 * @return \YallaExams\Core\Plugin
 */
function yalla_exams() {
	return \YallaExams\Core\Plugin::instance();
}

// After Yalla LMS (priority 10), so the bridge knows whether it runs.
add_action( 'plugins_loaded', array( yalla_exams(), 'boot' ), 20 );

// The certificate designer, shared with Yalla LMS: the newest copy runs once.
require_once YALLA_EXAMS_DIR . 'includes/cert-designer/load.php';
add_action(
	'plugins_loaded',
	static function () {
		yalla_cert_designer_offer(
			YALLA_EXAMS_DIR . 'includes/cert-designer',
			include YALLA_EXAMS_DIR . 'includes/cert-designer/version.php',
			static function () {
				return new \YallaExams\Certificates\Cert_Host();
			},
			5
		);
	},
	1
);
