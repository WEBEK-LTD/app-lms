<?php
/**
 * The plugin's container: boots every package and hands out the shared
 * services (licence client and gate).
 *
 * Packages register here, each with its own register() method. A package
 * that only adds behaviour can also hook yalla_exams_loaded (fired once
 * everything is registered) instead of being listed below.
 *
 * @package YallaExams
 */

namespace YallaExams\Core;

use YallaExams\License\Client;
use YallaExams\License\Gate;

defined( 'ABSPATH' ) || exit;

final class Plugin {

	/** @var Plugin|null */
	private static $instance = null;

	/** @var Client|null */
	private $license = null;

	/** @var Gate|null */
	private $gate = null;

	/** @var bool */
	private $booted = false;

	public static function instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	/** The Yallapp licence client. */
	public function license() {
		if ( null === $this->license ) {
			$this->license = new Client();
		}
		return $this->license;
	}

	/** What the licence allows (can_write, can_take…). */
	public function gate() {
		if ( null === $this->gate ) {
			$this->gate = new Gate( $this->license() );
		}
		return $this->gate;
	}

	/** Runs on plugins_loaded (priority 20, after Yalla LMS). */
	public function boot() {
		if ( $this->booted ) {
			return;
		}
		$this->booted = true;
		Lms::active(); // Decided once, now.

		add_action( 'init', array( $this, 'textdomain' ), 1 );
		add_action( 'init', array( $this, 'maybe_flush' ), 99 );
		add_action( 'admin_init', array( Installer::class, 'maybe_upgrade' ), 1 );
		add_action( 'init', array( Installer::class, 'maybe_upgrade' ), 2 );

		$packages = array(
			new Post_Types(),
			new Access(),
			new Admin(),
			$this->license(),
			new \YallaExams\License\Updater( $this->license() ),
			new \YallaExams\License\Screen(),
			new \YallaExams\Player\Player(),
			new \YallaExams\Admin\Builder_Rest(),
			new \YallaExams\Admin\Builder(),
			new \YallaExams\Results\Results(),
			new \YallaExams\Results\Question_Reports(),
			new \YallaExams\Mail\Result_Mail(),
			new \YallaExams\Import\Screen(),
			new \YallaExams\Payments\Module(),
			new \YallaExams\Integrations\Module(),
			new \YallaExams\Frontend\Frontend(),
			new \YallaExams\Certificates\Designer(),
			new Rest_Core(),
		);
		if ( Lms::active() ) {
			$packages[] = new \YallaExams\Lms\Bridge();
		}
		/**
		 * The packages this plugin registers (objects with a register() method).
		 *
		 * @param object[] $packages Packages.
		 */
		foreach ( (array) apply_filters( 'yalla_exams_packages', $packages ) as $p ) {
			if ( is_object( $p ) && method_exists( $p, 'register' ) ) {
				$p->register();
			}
		}

		/**
		 * Everything is registered. Packages that need the rest hook here.
		 *
		 * @param Plugin $plugin This plugin.
		 */
		do_action( 'yalla_exams_loaded', $this );
	}

	public function textdomain() {
		load_plugin_textdomain( 'yalla-exams', false, dirname( plugin_basename( YALLA_EXAMS_FILE ) ) . '/languages' );
	}

	/** Rebuilds the address rules once after activation or an upgrade. */
	public function maybe_flush() {
		if ( get_option( 'yalla_exams_flush_rewrites' ) ) {
			delete_option( 'yalla_exams_flush_rewrites' );
			flush_rewrite_rules( false );
		}
	}
}
