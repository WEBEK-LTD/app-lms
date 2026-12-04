<?php
/**
 * Plugin Name:       Yalla LMS
 * Plugin URI:        https://yallapp.com.tr
 * Description:       Courses, exams, content protection, WhatsApp sign-in and a full admin for academies. Activated with a code from your Yallapp dashboard.
 * Version:           1.4.13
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

define( 'YALLA_LMS_VERSION', '1.4.13' );
define( 'YALLA_LMS_DB_VERSION', 6 );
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

// The certificate designer, shared with Yalla Exams: the newest copy runs once.
require_once YALLA_LMS_DIR . 'includes/cert-designer/load.php';
add_action(
	'plugins_loaded',
	static function () {
		yalla_cert_designer_offer(
			YALLA_LMS_DIR . 'includes/cert-designer',
			include YALLA_LMS_DIR . 'includes/cert-designer/version.php',
			static function () {
				return new \YallaLMS\Courses\Cert_Host();
			},
			10
		);
	},
	1
);

/**
 * Whether the site's content is read in several languages (Yalla Admin ›
 * Translations › Languages). The Yalla theme then leaves the language to Yalla LMS.
 *
 * @return bool
 */
function yalla_lms_languages_active() {
	return \YallaLMS\I18n\Languages::active();
}

/**
 * This site's own address, never with a language code (the site's identity
 * for licences and updates).
 *
 * @return string With a trailing slash.
 */
function yalla_lms_site_home() {
	return \YallaLMS\I18n\Languages::site_home();
}

/**
 * Fills a post's wording in a language with Yalla's own text (the theme's
 * pages and menus in the other language). Fields someone changed are kept.
 *
 * @param int    $post_id Post (a menu item too).
 * @param string $locale  Locale.
 * @param array  $data    title, content, excerpt, elementor (JSON), seo_title, seo_desc.
 * @return string[] Fields written.
 */
function yalla_lms_fill_translation( $post_id, $locale, array $data ) {
	return \YallaLMS\I18n\Content::fill( $post_id, $locale, $data );
}

/**
 * Fills the site's texts (theme settings, by setting name) in a language.
 *
 * @param string $locale Locale.
 * @param array  $data   Setting name => text.
 * @return int
 */
function yalla_lms_fill_site_translation( $locale, array $data ) {
	return \YallaLMS\I18n\Content::fill_site( $locale, $data );
}

/**
 * The site's texts (site name, theme settings by name) in a language.
 *
 * @param string $locale Locale.
 * @return array<string, string>
 */
function yalla_lms_site_translation( $locale ) {
	return \YallaLMS\I18n\Content::site( $locale );
}

/**
 * A person's name in the language the visitor reads.
 *
 * @param WP_User|int $user User.
 * @return string
 */
function yalla_lms_person_name( $user ) {
	return \YallaLMS\I18n\Content::person_name( $user );
}

/**
 * After pages or a template were set up: the site's other language (Arabic
 * for an English site, English for an Arabic one) is turned on when the
 * site's languages were never chosen, and everything Yalla knows is filled.
 *
 * @return int Items filled.
 */
function yalla_lms_fill_translations() {
	return \YallaLMS\I18n\Fill::after_setup();
}

/**
 * Runs a function with the interface texts in another language.
 *
 * @param string   $locale Locale.
 * @param callable $run    Function.
 * @return mixed
 */
function yalla_lms_in_locale( $locale, $run ) {
	return \YallaLMS\I18n\Fill::in_locale( $locale, $run );
}

/**
 * The locale the visitor reads the site in.
 *
 * @return string
 */
function yalla_lms_current_locale() {
	return \YallaLMS\I18n\Languages::current();
}

/**
 * The site's languages, the site's own first: locale => { slug, name, default }.
 *
 * @return array
 */
function yalla_lms_languages() {
	return \YallaLMS\I18n\Languages::all();
}
