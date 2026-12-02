<?php
/**
 * Tables, roles and schedules.
 *
 * @package YallaLMS
 */

namespace YallaLMS\Core;

defined( 'ABSPATH' ) || exit;

final class Installer {

	public static function activate() {
		self::create_tables();
		self::create_roles();
		update_option( 'yalla_lms_db_version', YALLA_LMS_DB_VERSION );
		\YallaLMS\Protection\Vault::ensure_dir();
		// An update runs this on plugins_loaded; scheduling reads the cron schedules, which
		// WooCommerce translates, so it waits for init there.
		if ( did_action( 'init' ) ) {
			self::schedule();
		} else {
			add_action( 'init', array( __CLASS__, 'schedule' ) );
		}
	}

	public static function schedule() {
		if ( ! wp_next_scheduled( 'yalla_lms_license_check' ) ) {
			wp_schedule_event( time() + 300, 'twicedaily', 'yalla_lms_license_check' );
		}
		if ( ! wp_next_scheduled( 'yalla_lms_cleanup' ) ) {
			wp_schedule_event( time() + 600, 'daily', 'yalla_lms_cleanup' );
		}
	}

	public static function deactivate() {
		// Release this site on Yallapp (kept while the Yalla theme uses the same code here).
		if ( function_exists( 'yalla_lms' ) && yalla_lms()->license() ) {
			yalla_lms()->license()->release_site();
		}
		wp_clear_scheduled_hook( 'yalla_lms_license_check' );
		wp_clear_scheduled_hook( 'yalla_lms_cleanup' );
		wp_clear_scheduled_hook( 'yalla_lms_exam_sweep' );
		// Daily and hourly jobs; they are scheduled again when the plugin runs.
		wp_clear_scheduled_hook( 'yalla_lms_account_tasks' );
		wp_clear_scheduled_hook( 'yalla_lms_membership_tasks' );
		wp_clear_scheduled_hook( 'yalla_lms_drip_notices' );
		wp_clear_scheduled_hook( 'yalla_lms_campaigns_tick' );
		wp_clear_scheduled_hook( 'yalla_lms_seo_daily' );
	}

	public static function maybe_upgrade() {
		if ( (int) get_option( 'yalla_lms_db_version' ) < YALLA_LMS_DB_VERSION ) {
			self::activate();
		}
	}

	public static function table( $name ) {
		global $wpdb;
		return $wpdb->prefix . 'yalla_' . $name;
	}

	public static function create_tables() {
		global $wpdb;
		require_once ABSPATH . 'wp-admin/includes/upgrade.php';
		$c = $wpdb->get_charset_collate();

		// On-site notifications and browser push subscriptions (DB version 6).
		\YallaLMS\Notifications\Store::create_tables( $c );

		// Email campaigns: the send queue (its own version, see Marketing\Queue).
		\YallaLMS\Marketing\Queue::create_table( $c );

		// Sign-in codes made by the site (email codes and custom-text WhatsApp codes). Waabek-made codes live at Waabek.
		dbDelta(
			'CREATE TABLE ' . self::table( 'codes' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			challenge char(32) NOT NULL,
			channel varchar(12) NOT NULL,
			target varchar(191) NOT NULL,
			purpose varchar(24) NOT NULL,
			code_hash char(64) NULL,
			provider_ref varchar(64) NULL,
			attempts tinyint(3) unsigned NOT NULL DEFAULT 0,
			used tinyint(1) NOT NULL DEFAULT 0,
			created_at datetime NOT NULL,
			expires_at datetime NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY challenge (challenge),
			KEY target (target)
		) $c;"
		);

		// Every sign-in event: sent, verified, failed. Never stores a code or a key.
		dbDelta(
			'CREATE TABLE ' . self::table( 'auth_log' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			created_at datetime NOT NULL,
			event varchar(32) NOT NULL,
			channel varchar(12) NOT NULL DEFAULT '',
			target_masked varchar(64) NOT NULL DEFAULT '',
			user_id bigint(20) unsigned NOT NULL DEFAULT 0,
			ip varchar(64) NOT NULL DEFAULT '',
			ok tinyint(1) NOT NULL DEFAULT 0,
			http_status smallint(5) NOT NULL DEFAULT 0,
			provider_error varchar(191) NOT NULL DEFAULT '',
			explanation varchar(255) NOT NULL DEFAULT '',
			PRIMARY KEY  (id),
			KEY created_at (created_at),
			KEY event (event)
		) $c;"
		);

		// Signed-in devices, for the device limit and the Devices & activity page.
		dbDelta(
			'CREATE TABLE ' . self::table( 'devices' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			user_id bigint(20) unsigned NOT NULL,
			token_hash char(64) NOT NULL,
			device_key char(64) NOT NULL DEFAULT '',
			user_agent varchar(255) NOT NULL DEFAULT '',
			label varchar(120) NOT NULL DEFAULT '',
			ip varchar(64) NOT NULL DEFAULT '',
			city varchar(80) NOT NULL DEFAULT '',
			country char(2) NOT NULL DEFAULT '',
			created_at datetime NOT NULL,
			last_seen datetime NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY token_hash (token_hash),
			KEY user_id (user_id),
			KEY device_key (device_key)
		) $c;"
		);

		// Course curriculum: topics (item_type = topic) and the items inside them, in order.
		dbDelta(
			'CREATE TABLE ' . self::table( 'curriculum' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			course_id bigint(20) unsigned NOT NULL,
			topic_id bigint(20) unsigned NOT NULL DEFAULT 0,
			item_type varchar(20) NOT NULL,
			item_id bigint(20) unsigned NOT NULL DEFAULT 0,
			title varchar(255) NOT NULL DEFAULT '',
			summary text NULL,
			sort int(11) NOT NULL DEFAULT 0,
			PRIMARY KEY  (id),
			KEY course_sort (course_id, sort),
			KEY item (item_type, item_id)
		) $c;"
		);

		// One row per student per course.
		dbDelta(
			'CREATE TABLE ' . self::table( 'enrolments' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			user_id bigint(20) unsigned NOT NULL,
			course_id bigint(20) unsigned NOT NULL,
			status varchar(20) NOT NULL DEFAULT 'active',
			source varchar(20) NOT NULL DEFAULT 'free',
			order_id bigint(20) unsigned NOT NULL DEFAULT 0,
			progress tinyint(3) unsigned NOT NULL DEFAULT 0,
			last_item_id bigint(20) unsigned NOT NULL DEFAULT 0,
			enrolled_at datetime NOT NULL,
			expires_at datetime NULL,
			completed_at datetime NULL,
			last_activity datetime NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY user_course (user_id, course_id),
			KEY course_status (course_id, status)
		) $c;"
		);

		// Progress per lesson / exam / assignment.
		dbDelta(
			'CREATE TABLE ' . self::table( 'progress' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			user_id bigint(20) unsigned NOT NULL,
			course_id bigint(20) unsigned NOT NULL,
			item_type varchar(20) NOT NULL,
			item_id bigint(20) unsigned NOT NULL,
			status varchar(20) NOT NULL DEFAULT 'started',
			seconds int(10) unsigned NOT NULL DEFAULT 0,
			position int(10) unsigned NOT NULL DEFAULT 0,
			completed_at datetime NULL,
			updated_at datetime NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY user_item (user_id, item_type, item_id),
			KEY user_course (user_id, course_id)
		) $c;"
		);

		// Assignment submissions (one row per attempt).
		dbDelta(
			'CREATE TABLE ' . self::table( 'submissions' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			assignment_id bigint(20) unsigned NOT NULL,
			course_id bigint(20) unsigned NOT NULL,
			user_id bigint(20) unsigned NOT NULL,
			attempt smallint(5) unsigned NOT NULL DEFAULT 1,
			status varchar(20) NOT NULL DEFAULT 'started',
			answer longtext NULL,
			files text NULL,
			points decimal(8,2) NULL,
			passed tinyint(1) NULL,
			feedback text NULL,
			graded_by bigint(20) unsigned NOT NULL DEFAULT 0,
			started_at datetime NOT NULL,
			submitted_at datetime NULL,
			graded_at datetime NULL,
			PRIMARY KEY  (id),
			KEY user_assignment (user_id, assignment_id),
			KEY course_status (course_id, status)
		) $c;"
		);

		// Certificates issued on course completion.
		dbDelta(
			'CREATE TABLE ' . self::table( 'certificates' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			code varchar(40) NOT NULL,
			user_id bigint(20) unsigned NOT NULL,
			course_id bigint(20) unsigned NOT NULL,
			template varchar(40) NOT NULL DEFAULT '',
			name varchar(190) NOT NULL DEFAULT '',
			issued_at datetime NOT NULL,
			PRIMARY KEY  (id),
			UNIQUE KEY code (code),
			UNIQUE KEY user_course (user_id, course_id)
		) $c;"
		);

		// Q&A threads and replies, per course (optionally per lesson).
		dbDelta(
			'CREATE TABLE ' . self::table( 'qa' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			course_id bigint(20) unsigned NOT NULL,
			item_id bigint(20) unsigned NOT NULL DEFAULT 0,
			parent_id bigint(20) unsigned NOT NULL DEFAULT 0,
			user_id bigint(20) unsigned NOT NULL,
			body text NOT NULL,
			status varchar(20) NOT NULL DEFAULT 'open',
			created_at datetime NOT NULL,
			PRIMARY KEY  (id),
			KEY course_parent (course_id, parent_id),
			KEY user_id (user_id)
		) $c;"
		);

		// Question bank: every question lives here and can be used by many exams.
		dbDelta(
			'CREATE TABLE ' . self::table( 'questions' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			type varchar(30) NOT NULL,
			title varchar(255) NOT NULL DEFAULT '',
			content longtext NULL,
			answers longtext NULL,
			settings longtext NULL,
			points decimal(8,2) NOT NULL DEFAULT 1,
			category_id bigint(20) unsigned NOT NULL DEFAULT 0,
			tags varchar(255) NOT NULL DEFAULT '',
			status varchar(20) NOT NULL DEFAULT 'publish',
			author bigint(20) unsigned NOT NULL DEFAULT 0,
			created_at datetime NOT NULL,
			updated_at datetime NOT NULL,
			PRIMARY KEY  (id),
			KEY category_id (category_id),
			KEY type (type),
			KEY author (author)
		) $c;"
		);

		// Question categories (nested), used for filters and random pools.
		dbDelta(
			'CREATE TABLE ' . self::table( 'question_cats' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			parent_id bigint(20) unsigned NOT NULL DEFAULT 0,
			name varchar(190) NOT NULL,
			description text NULL,
			PRIMARY KEY  (id),
			KEY parent_id (parent_id)
		) $c;"
		);

		// Exam attempts: the questions served, the answers given and the result.
		dbDelta(
			'CREATE TABLE ' . self::table( 'attempts' ) . " (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			exam_id bigint(20) unsigned NOT NULL,
			course_id bigint(20) unsigned NOT NULL DEFAULT 0,
			user_id bigint(20) unsigned NOT NULL DEFAULT 0,
			token char(32) NOT NULL,
			attempt smallint(5) unsigned NOT NULL DEFAULT 1,
			status varchar(20) NOT NULL DEFAULT 'in_progress',
			questions longtext NULL,
			responses longtext NULL,
			score decimal(10,2) NULL,
			max_score decimal(10,2) NULL,
			percent decimal(6,2) NULL,
			passed tinyint(1) NULL,
			pending smallint(5) unsigned NOT NULL DEFAULT 0,
			violations smallint(5) unsigned NOT NULL DEFAULT 0,
			guest text NULL,
			ip varchar(64) NOT NULL DEFAULT '',
			note text NULL,
			started_at datetime NOT NULL,
			deadline_at datetime NULL,
			finished_at datetime NULL,
			time_spent int(10) unsigned NOT NULL DEFAULT 0,
			PRIMARY KEY  (id),
			UNIQUE KEY token (token),
			KEY exam_user (exam_id, user_id),
			KEY status (status)
		) $c;"
		);
	}

	public static function create_roles() {
		$admin = get_role( 'administrator' );
		if ( $admin ) {
			$admin->add_cap( 'manage_yalla_lms' );
			$admin->add_cap( 'teach_yalla_lms' );
		}
		if ( ! get_role( 'yalla_instructor' ) ) {
			add_role(
				'yalla_instructor',
				__( 'Instructor', 'yalla-lms' ),
				array(
					'read'            => true,
					'upload_files'    => true,
					'teach_yalla_lms' => true,
				)
			);
		}
		$editor = get_role( 'editor' );
		if ( $editor ) {
			$editor->add_cap( 'teach_yalla_lms' );
		}
		// Course capabilities: everything for admins and editors, own courses for instructors.
		foreach ( array( 'administrator', 'editor' ) as $role_name ) {
			$role = get_role( $role_name );
			foreach ( $role ? \YallaLMS\Courses\Post_Types::caps( true ) : array() as $cap ) {
				$role->add_cap( $cap );
			}
		}
		$instructor = get_role( 'yalla_instructor' );
		foreach ( $instructor ? \YallaLMS\Courses\Post_Types::caps( false ) : array() as $cap ) {
			$instructor->add_cap( $cap );
		}
	}
}
