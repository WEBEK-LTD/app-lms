<?php
/**
 * Boots every service. Nothing but the activation screen runs until the
 * Yallapp licence is active.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Core;

use YallaLMS\License\License_Client;
use YallaLMS\License\Gate;
use YallaLMS\Auth\Auth_Service;
use YallaLMS\Auth\Waabek_Client;
use YallaLMS\Auth\Auth_Rest;
use YallaLMS\Auth\Login_Page;
use YallaLMS\Protection\Protection;
use YallaLMS\Admin\Yalla_Admin;
use YallaLMS\Courses\Courses;

defined( 'ABSPATH' ) || exit;

final class Plugin {

	/** @var Plugin|null */
	private static $instance = null;

	/** @var array<string,object> */
	private $services = array();

	public static function instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	public function boot() {
		// The language of the request, before anything is translated.
		\YallaLMS\I18n\Languages::boot();
		load_plugin_textdomain( 'yalla-lms', false, dirname( plugin_basename( YALLA_LMS_FILE ) ) . '/languages' );
		// A number and its unit never break across lines ("24 h", "%d min").
		\YallaLMS\UI::keep_units_for( 'yalla-lms' );
		Installer::maybe_upgrade();

		// Monetization › Currency reads WooCommerce's currency: hooked before the settings are first read.
		\YallaLMS\Payments\Currency::early();
		$this->services['settings'] = new Settings();
		$this->services['settings']->maybe_migrate();
		// Settings › Theme & Store read and write the Yalla theme's mods (the Customizer's options), so this goes first.
		( new \YallaLMS\Integrations\Theme_Bridge() )->register();
		$this->services['license'] = new License_Client( $this->settings() );
		( new \YallaLMS\License\Updater( $this->services['license'] ) )->register();
		$this->services['license']->register();

		$gate = new Gate( $this->license() );
		$gate->register();
		$this->services['gate'] = $gate;

		// The admin shell always loads: it shows the activation screen when locked.
		$this->services['admin'] = new Yalla_Admin( $this->settings(), $this->license() );
		$this->services['admin']->register();

		if ( defined( 'WP_CLI' ) && WP_CLI ) {
			\WP_CLI::add_command( 'yalla demo', \YallaLMS\Demo\Demo_Cli::class );
		}

		if ( ! $gate->is_open() ) {
			return;
		}

		$this->services['waabek']     = new Waabek_Client( $this->settings(), $this->license() );
		$this->services['auth']       = new Auth_Service( $this->settings(), $this->waabek() );
		$this->services['protection'] = new Protection( $this->settings() );

		( new Auth_Rest( $this->auth() ) )->register();
		$this->services['login_page'] = new Login_Page( $this->settings(), $this->auth() );
		$this->services['login_page']->register();
		( new \YallaLMS\Auth\WP_Login_Guard( $this->settings(), $this->auth() ) )->register();
		$this->services['account'] = new \YallaLMS\Auth\Account( $this->settings(), $this->auth() );
		$this->services['account']->register();
		// Social sign-in, consents and the branded wp-login.php (Settings › Login, Legal Consents, Yalla Admin).
		$this->services['social'] = new \YallaLMS\Auth\Social_Login( $this->settings(), $this->auth() );
		$this->services['social']->register();
		( new \YallaLMS\Auth\Consents() )->register();
		( new \YallaLMS\Auth\Admin_Login_Brand( $this->settings() ) )->register();
		$this->protection()->register();

		( new Mailer( $this->settings() ) )->register();

		$this->services['courses'] = new Courses();
		$this->services['courses']->register();
		// Yalla SEO (Yalla Admin › SEO): titles, structured data, sitemaps, robots, redirects, indexing, analytics.
		( new \YallaLMS\Seo\Seo() )->register();
		( new \YallaLMS\Admin\Access() )->register();
		( new \YallaLMS\Admin\Team() )->register();
		( new \YallaLMS\Admin\Bulk_Enrol() )->register();
		// Yalla Admin › Import: courses, students and progress from Tutor LMS, and its old addresses.
		( new \YallaLMS\Admin\Importer() )->register();
		( new \YallaLMS\Import\Tutor() )->register();
		( new \YallaLMS\I18n\Overrides() )->register();
		( new \YallaLMS\I18n\Translations_Admin() )->register();
		( new \YallaLMS\I18n\Content() )->register();
		( new \YallaLMS\I18n\Content_Admin() )->register();
		\YallaLMS\I18n\Fill::register();
		\YallaLMS\Demo\Demo_Fill::register();
		if ( class_exists( '\\YallaLMS\\Marketing\\Campaigns' ) ) {
			( new \YallaLMS\Marketing\Campaigns() )->register();
		}
		// Exams: the Yalla Exams plugin runs them when it is active (YallaLMS\Exams\* then point to it).
		if ( ! defined( 'YALLA_EXAMS_VERSION' ) ) {
			( new \YallaLMS\Exams\Exams() )->register();
		}
		( new \YallaLMS\Integrations\Yallapp_Bridge() )->register();
		( new Notifier() )->register();
		( new Emails() )->register();
		( new \YallaLMS\Notifications\Center() )->register();
		( new \YallaLMS\Integrations\Connect() )->register();
		( new \YallaLMS\Payments\WooCommerce() )->register();
		\YallaLMS\Payments\Money_Store::maybe_install();
		( new \YallaLMS\Payments\Currency() )->register();
		( new \YallaLMS\Payments\Marketplace() )->register();
		( new \YallaLMS\Payments\Memberships() )->register();
		( new \YallaLMS\Payments\Order_Notice() )->register();
		( new \YallaLMS\Live\Live() )->register();
		( new \YallaLMS\Courses\Instructors() )->register();
		( new \YallaLMS\Admin\Reports() )->register();
		( new \YallaLMS\Admin\Certificates_Admin() )->register();
		( new Site_Options( $this->settings() ) )->register();

		/**
		 * Fires after Yalla LMS loaded with an active licence.
		 *
		 * @param Plugin $plugin The container.
		 */
		do_action( 'yalla_lms_loaded', $this );
	}

	/** @return Settings */
	public function settings() {
		return $this->services['settings'];
	}

	/** @return License_Client */
	public function license() {
		return $this->services['license'];
	}

	/** @return Gate */
	public function gate() {
		return $this->services['gate'];
	}

	/** @return Waabek_Client|null */
	public function waabek() {
		return isset( $this->services['waabek'] ) ? $this->services['waabek'] : null;
	}

	/** @return Auth_Service|null */
	public function auth() {
		return isset( $this->services['auth'] ) ? $this->services['auth'] : null;
	}

	/** @return Login_Page|null */
	public function login_page() {
		return isset( $this->services['login_page'] ) ? $this->services['login_page'] : null;
	}

	/** @return \YallaLMS\Auth\Account|null */
	public function account() {
		return isset( $this->services['account'] ) ? $this->services['account'] : null;
	}

	/** @return Courses|null */
	public function courses() {
		return isset( $this->services['courses'] ) ? $this->services['courses'] : null;
	}

	/** @return Protection|null */
	public function protection() {
		return isset( $this->services['protection'] ) ? $this->services['protection'] : null;
	}
}
